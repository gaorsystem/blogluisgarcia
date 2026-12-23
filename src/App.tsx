import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Search, Download, Bookmark, Tags, ShieldCheck, Terminal } from 'lucide-react';
import { BlogPost, UserProfile, BlogCategory } from './types/journal';
import {
  getStoredPosts,
  saveStoredPosts,
  getStoredProfile,
  saveStoredProfile,
  getStoredCategories,
  saveStoredCategories,
  getAdminSession,
  setAdminSession,
  DEFAULT_PROFILE,
  getLocalIdSet,
  saveLocalIdSet,
} from './lib/storage';
import {
  isSupabaseConfigured,
  fetchAllRemoteData,
  upsertPostRemote,
  deletePostRemote,
  adjustPostLikeRemote,
  upsertProfileRemote,
  syncCategoriesRemote,
  subscribeToRealtime,
} from './lib/supabase';
import { ProfileHeader } from './components/ProfileHeader';
import { FeedComposer, ComposerPayload } from './components/FeedComposer';
import { FeedPostCard, PostUpdateFields } from './components/FeedPostCard';
import { CategoryManagerModal } from './components/CategoryManagerModal';
import { AdminLoginModal } from './components/AdminLoginModal';
import { MobileBottomNav } from './components/MobileBottomNav';
import { OfflineIndicator } from './components/OfflineIndicator';
import { EditProfileModal } from './components/EditProfileModal';
import { WelcomePortal } from './components/WelcomePortal';
import { CinematicIntro } from './components/CinematicIntro';
import { unlockIntroAudio } from './lib/introAudio';

export default function App() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [profile, setProfile] = useState<UserProfile>(getStoredProfile());
  const [categories, setCategories] = useState<BlogCategory[]>(getStoredCategories());
  const [isDarkMode, setIsDarkMode] = useState<boolean>(false);
  const [isAdmin, setIsAdmin] = useState<boolean>(getAdminSession());
  const [activeTab, setActiveTab] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);
  const [isEditProfileModalOpen, setIsEditProfileModalOpen] = useState(false);
  const [showPortal, setShowPortal] = useState(true);
  const [showIntro, setShowIntro] = useState(true);

  const composerRef = useRef<HTMLDivElement>(null);

  const syncFromSupabase = async () => {
    if (!isSupabaseConfigured) return;
    const likedIds = getLocalIdSet('liked');
    const savedIds = getLocalIdSet('saved');
    const remote = await fetchAllRemoteData(DEFAULT_PROFILE.avatar, likedIds, savedIds);
    if (remote.posts) {
      setPosts(remote.posts);
      saveStoredPosts(remote.posts);
    }
    if (remote.categories) {
      setCategories(remote.categories);
      saveStoredCategories(remote.categories);
    }
    if (remote.profile) {
      setProfile(remote.profile);
      saveStoredProfile(remote.profile);
    }
  };

  // Initial load + Supabase Realtime subscription
  useEffect(() => {
    setPosts(getStoredPosts());
    setProfile(getStoredProfile());
    setCategories(getStoredCategories());
    setIsAdmin(getAdminSession());

    const isDark =
      localStorage.getItem('tintero_theme') === 'dark' ||
      (!localStorage.getItem('tintero_theme') && window.matchMedia('(prefers-color-scheme: dark)').matches);
    setIsDarkMode(isDark);
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }

    if (isSupabaseConfigured) {
      void syncFromSupabase();
      const channel = subscribeToRealtime({
        onPostsChange: () => void syncFromSupabase(),
        onCategoriesChange: () => void syncFromSupabase(),
        onProfileChange: () => void syncFromSupabase(),
      });
      return () => {
        if (channel) {
          void channel.unsubscribe();
        }
      };
    }
  }, []);

  const handleToggleDarkMode = () => {
    setIsDarkMode((prev) => {
      const next = !prev;
      if (next) {
        document.documentElement.classList.add('dark');
        localStorage.setItem('tintero_theme', 'dark');
      } else {
        document.documentElement.classList.remove('dark');
        localStorage.setItem('tintero_theme', 'light');
      }
      return next;
    });
  };

  const updatePosts = (newPosts: BlogPost[]) => {
    setPosts(newPosts);
    saveStoredPosts(newPosts);
  };

  const handleUpdateProfile = (newProfile: UserProfile) => {
    setProfile(newProfile);
    saveStoredProfile(newProfile);
    if (isSupabaseConfigured) {
      void upsertProfileRemote(newProfile);
    }
  };

  const handleSaveCategories = (updatedCategories: BlogCategory[]) => {
    setCategories(updatedCategories);
    saveStoredCategories(updatedCategories);
    if (isSupabaseConfigured) {
      void syncCategoriesRemote(updatedCategories);
    }
  };

  const handleAdminStateChange = (newAdminState: boolean) => {
    setIsAdmin(newAdminState);
  };

  // Publish new post (Admin only)
  const handlePublish = (payload: ComposerPayload) => {
    if (!isAdmin) return;
    const newPost: BlogPost = {
      id: `post-${Date.now()}`,
      content: payload.content,
      category: payload.category,
      image: payload.image,
      videoUrl: payload.videoUrl,
      linkUrl: payload.linkUrl,
      linkLabel: payload.linkLabel,
      tags: payload.tags || [],
      createdAt: new Date().toISOString(),
      likes: 0,
      isLiked: false,
      isSaved: false,
    };
    updatePosts([newPost, ...posts]);
    if (isSupabaseConfigured) {
      void upsertPostRemote(newPost);
    }
  };

  // Update existing post content, category & media links (Admin only)
  const handleUpdatePost = (id: string, fields: PostUpdateFields) => {
    if (!isAdmin) return;
    let updatedTarget: BlogPost | null = null;
    const updated = posts.map((p) => {
      if (p.id !== id) return p;
      updatedTarget = {
        ...p,
        content: fields.content,
        category: fields.category,
        image: fields.image,
        videoUrl: fields.videoUrl,
        linkUrl: fields.linkUrl,
        linkLabel: fields.linkLabel,
      };
      return updatedTarget;
    });
    updatePosts(updated);
    if (isSupabaseConfigured && updatedTarget) {
      void upsertPostRemote(updatedTarget);
    }
  };

  // Toggle like (Any visitor can like — synced atomically when Supabase is active)
  const handleToggleLike = (id: string) => {
    const likedIds = getLocalIdSet('liked');
    const wasLiked = likedIds.has(id);
    const delta = wasLiked ? -1 : 1;

    if (wasLiked) {
      likedIds.delete(id);
    } else {
      likedIds.add(id);
    }
    saveLocalIdSet('liked', likedIds);

    const updated = posts.map((p) => {
      if (p.id === id) {
        return {
          ...p,
          isLiked: !wasLiked,
          likes: Math.max(0, (p.likes || 0) + delta),
        };
      }
      return p;
    });
    updatePosts(updated);

    if (isSupabaseConfigured) {
      void adjustPostLikeRemote(id, delta).then((remoteCount) => {
        if (typeof remoteCount === 'number') {
          setPosts((prev) => {
            const synced = prev.map((p) => (p.id === id ? { ...p, likes: remoteCount } : p));
            saveStoredPosts(synced);
            return synced;
          });
        }
      });
    }
  };

  // Toggle save / bookmark (per-visitor local storage)
  const handleToggleSave = (id: string) => {
    const savedIds = getLocalIdSet('saved');
    const wasSaved = savedIds.has(id);
    if (wasSaved) {
      savedIds.delete(id);
    } else {
      savedIds.add(id);
    }
    saveLocalIdSet('saved', savedIds);

    const updated = posts.map((p) =>
      p.id === id ? { ...p, isSaved: !wasSaved } : p
    );
    updatePosts(updated);
  };

  // Delete post (Admin only)
  const handleDeletePost = (id: string) => {
    if (!isAdmin) return;
    if (window.confirm('¿Deseas borrar esta publicación?')) {
      const updated = posts.filter((p) => p.id !== id);
      updatePosts(updated);
      if (isSupabaseConfigured) {
        void deletePostRemote(id);
      }
    }
  };

  // Download simple backup
  const handleExportBackup = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(posts, null, 2));
    const a = document.createElement('a');
    a.href = dataStr;
    a.download = `mis-publicaciones-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const handleOpenComposerOnMobile = () => {
    if (isAdmin) {
      composerRef.current?.scrollIntoView({ behavior: 'smooth' });
    } else {
      setIsAdminModalOpen(true);
    }
  };

  // Filter posts
  const filteredPosts = useMemo(() => {
    return posts.filter((post) => {
      if (activeTab === 'saved') {
        if (!post.isSaved) return false;
      } else if (activeTab !== 'all') {
        if (post.category !== activeTab) return false;
      }

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const inContent = post.content.toLowerCase().includes(q);
        const inTags = post.tags?.some((t) => t.toLowerCase().includes(q));
        if (!inContent && !inTags) return false;
      }

      return true;
    });
  }, [posts, activeTab, searchQuery]);

  const totalLikes = useMemo(
    () => posts.reduce((acc, curr) => acc + (curr.likes || 0), 0),
    [posts]
  );

  const handleEnterFromPortal = (category?: string) => {
    if (category) {
      setActiveTab(category);
    }
    setShowPortal(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  return (
    <div className="min-h-screen bg-[#FDFBF7] dark:bg-[#0B0B0F] text-[#1A1715] dark:text-[#F4F1EC] flex flex-col transition-colors selection:bg-orange-200 selection:text-orange-950 dark:selection:bg-orange-950 dark:selection:text-orange-200 pb-20 sm:pb-8">
      {/* Streaming-style Cinematic Intro */}
      {showIntro && (
        <CinematicIntro
          name={profile.name}
          handle={profile.handle}
          onComplete={() => setShowIntro(false)}
        />
      )}

      {/* Animated Entry Welcome Portal */}
      {!showIntro && showPortal && (
        <WelcomePortal
          profile={profile}
          categories={categories}
          postsCount={posts.length}
          totalLikes={totalLikes}
          isDarkMode={isDarkMode}
          onToggleDarkMode={handleToggleDarkMode}
          onEnter={handleEnterFromPortal}
          onOpenAdminModal={() => setIsAdminModalOpen(true)}
          onReplayIntro={() => {
            void unlockIntroAudio();
            setShowIntro(true);
          }}
        />
      )}

      {/* Main Blog Feed Wrapper */}
      {!showIntro && !showPortal && (
        <div className="flex-1 flex flex-col animate-feed-enter">
      {/* Top Admin Notice Bar (Only shown when author is logged in) */}
      {isAdmin && (
        <div className="bg-gradient-to-r from-orange-500/15 via-rose-500/15 to-amber-500/15 text-orange-900 dark:text-orange-200 border-b border-orange-200/80 dark:border-orange-800/80 text-xs py-1.5 px-4 font-code">
          <div className="max-w-xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-1.5 font-semibold">
              <ShieldCheck className="w-3.5 h-3.5 text-orange-600 dark:text-orange-400" />
              <span>Modo Administrador · Puedes escribir y editar</span>
            </div>
            <button
              onClick={() => {
                setAdminSession(false);
                setIsAdmin(false);
              }}
              className="text-[11px] underline hover:text-orange-950 dark:hover:text-orange-100 font-bold cursor-pointer"
            >
              Salir a Vista Pública
            </button>
          </div>
        </div>
      )}

      {/* Profile Header (Edit pencil only visible for admin) */}
      <ProfileHeader
        profile={profile}
        onOpenEditProfile={() => setIsEditProfileModalOpen(true)}
        postsCount={posts.length}
        totalLikes={totalLikes}
        isDarkMode={isDarkMode}
        onToggleDarkMode={handleToggleDarkMode}
        isAdmin={isAdmin}
        onOpenAdminModal={() => setIsAdminModalOpen(true)}
        onOpenPortal={() => setShowPortal(true)}
      />

      {/* Main Single Feed Column */}
      <main className="flex-1 max-w-xl w-full mx-auto px-4 py-5 space-y-5">
        {/* Quick Post Composer (RENDERED ONLY FOR ADMIN/AUTHOR) */}
        {isAdmin && (
          <div ref={composerRef}>
            <FeedComposer
              profile={profile}
              categories={categories}
              onPublish={handlePublish}
              onOpenCategoryManager={() => setIsCategoryModalOpen(true)}
            />
          </div>
        )}

        {/* Clean Filter Bar & Search */}
        <div className="space-y-3 pt-1">
          {/* Search Input + Manage Categories Action */}
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-stone-400" />
              <input
                type="text"
                placeholder="Buscar pensamientos, ideas..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 text-xs sm:text-sm bg-white dark:bg-[#14141A] border border-[#EAE4DC] dark:border-[#262630] rounded-2xl focus:outline-none focus:ring-2 focus:ring-orange-500/40 text-[#1A1715] dark:text-[#F4F1EC] placeholder:text-stone-400 shadow-xs font-sans"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-stone-400 hover:text-stone-600"
                >
                  ✕
                </button>
              )}
            </div>

            {isAdmin && (
              <button
                onClick={() => setIsCategoryModalOpen(true)}
                title="Personalizar títulos y categorías"
                className="flex items-center gap-1.5 px-3 py-2.5 text-xs font-semibold text-orange-700 dark:text-orange-300 bg-orange-50 dark:bg-orange-950/40 border border-orange-200/80 dark:border-orange-800/80 hover:bg-orange-100 rounded-2xl transition-all shrink-0 shadow-xs active:scale-95 font-code cursor-pointer"
              >
                <Tags className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Títulos</span>
              </button>
            )}
          </div>

          {/* Dynamic Tab Filters with playful chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs font-code">
            <button
              onClick={() => setActiveTab('all')}
              className={`px-3 py-1.5 rounded-full whitespace-nowrap transition-all active:scale-95 cursor-pointer ${
                activeTab === 'all'
                  ? 'bg-gradient-to-r from-orange-500 to-rose-500 text-white font-bold shadow-xs'
                  : 'text-stone-600 dark:text-stone-300 bg-[#F3EEE7] dark:bg-[#1C1C24] border border-transparent dark:border-[#262630] hover:bg-[#EAE3D9] dark:hover:bg-[#252530]'
              }`}
            >
              #todo ({posts.length})
            </button>

            {categories.map((cat) => {
              const count = posts.filter((p) => p.category === cat.id).length;
              return (
                <button
                  key={cat.id}
                  onClick={() => setActiveTab(cat.id)}
                  className={`px-3 py-1.5 rounded-full whitespace-nowrap transition-all active:scale-95 cursor-pointer ${
                    activeTab === cat.id
                      ? 'bg-gradient-to-r from-orange-500 to-rose-500 text-white font-bold shadow-xs'
                      : 'text-stone-600 dark:text-stone-300 bg-[#F3EEE7] dark:bg-[#1C1C24] border border-transparent dark:border-[#262630] hover:bg-[#EAE3D9] dark:hover:bg-[#252530]'
                  }`}
                >
                  #{cat.label.toLowerCase()} ({count})
                </button>
              );
            })}

            <button
              onClick={() => setActiveTab('saved')}
              className={`px-3 py-1.5 rounded-full whitespace-nowrap transition-all flex items-center gap-1 active:scale-95 cursor-pointer ${
                activeTab === 'saved'
                  ? 'bg-amber-600 text-white font-bold shadow-xs'
                  : 'text-stone-600 dark:text-stone-300 bg-[#F3EEE7] dark:bg-[#1C1C24] border border-transparent dark:border-[#262630] hover:bg-[#EAE3D9] dark:hover:bg-[#252530]'
              }`}
            >
              <Bookmark className="w-3 h-3" />
              <span>guardados</span>
            </button>
          </div>
        </div>

        {/* The Post Feed */}
        <div className="space-y-4 pt-1">
          {filteredPosts.length === 0 ? (
            <div className="text-center py-12 px-4 rounded-3xl border border-dashed border-stone-200 dark:border-stone-800 text-stone-500 text-xs space-y-2 font-code">
              <p className="font-semibold text-stone-800 dark:text-stone-200">
                [// sin publicaciones aquí todavía]
              </p>
              {isAdmin ? (
                <p>Escribe arriba en el cajón para publicar tu primera entrada.</p>
              ) : (
                <p>El autor aún no ha compartido notas en esta categoría.</p>
              )}
            </div>
          ) : (
            filteredPosts.map((post) => (
              <FeedPostCard
                key={post.id}
                post={post}
                profile={profile}
                categories={categories}
                isAdmin={isAdmin}
                onToggleLike={handleToggleLike}
                onToggleSave={handleToggleSave}
                onDelete={handleDeletePost}
                onUpdatePost={handleUpdatePost}
              />
            ))
          )}
        </div>
      </main>

      {/* Simple Quiet Footer */}
      <footer className="py-8 text-center text-xs text-stone-400 dark:text-stone-500 border-t border-stone-200/60 dark:border-stone-800/60 mt-12 font-code">
        <div className="max-w-xl mx-auto px-4 flex items-center justify-between">
          <span className="flex items-center gap-1">
            <Terminal className="w-3.5 h-3.5 text-orange-500" />
            <span>{profile.name} · pwa feed</span>
          </span>
          <div className="flex items-center gap-3">
            {isAdmin ? (
              <>
                <button
                  onClick={() => setIsCategoryModalOpen(true)}
                  className="hover:text-stone-700 dark:text-stone-300 transition-colors"
                >
                  categorías
                </button>
                <span>·</span>
                <button
                  onClick={handleExportBackup}
                  className="hover:text-stone-700 dark:text-stone-300 flex items-center gap-1 transition-colors"
                >
                  <Download className="w-3 h-3" />
                  <span>json</span>
                </button>
                <span>·</span>
                <button
                  onClick={() => {
                    setAdminSession(false);
                    setIsAdmin(false);
                  }}
                  className="hover:text-orange-600 font-bold transition-colors text-orange-600 dark:text-orange-400"
                >
                  cerrar sesión
                </button>
              </>
            ) : (
              <span className="text-stone-400 dark:text-stone-500">
                @{profile.handle}
              </span>
            )}
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Navigation Bar */}
      <MobileBottomNav
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        isAdmin={isAdmin}
        onOpenComposer={handleOpenComposerOnMobile}
        onOpenAdminModal={() => setIsAdminModalOpen(true)}
        onScrollToTop={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      />
        </div>
      )}

      {/* Offline Toast Indicator */}
      <OfflineIndicator />

      {/* Edit Profile Modal (Name, bio, and photo upload) */}
      <EditProfileModal
        isOpen={isEditProfileModalOpen && isAdmin}
        onClose={() => setIsEditProfileModalOpen(false)}
        profile={profile}
        onSaveProfile={handleUpdateProfile}
      />

      {/* Category Manager Modal (Only for Admin) */}
      <CategoryManagerModal
        isOpen={isCategoryModalOpen && isAdmin}
        onClose={() => setIsCategoryModalOpen(false)}
        categories={categories}
        onSaveCategories={handleSaveCategories}
      />

      {/* Admin Login / Session Modal */}
      <AdminLoginModal
        isOpen={isAdminModalOpen}
        onClose={() => setIsAdminModalOpen(false)}
        isAdmin={isAdmin}
        onAdminStateChange={handleAdminStateChange}
      />
    </div>
  );
}
