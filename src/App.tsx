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
  removeRealtimeChannel,
} from './lib/supabase';
import { ProfileHeader } from './components/ProfileHeader';
import { FeedComposer, ComposerPayload } from './components/FeedComposer';
import { FeedPostCard, PostUpdateFields } from './components/FeedPostCard';
import { PostReaderModal } from './components/PostReaderModal';
import { CategoryManagerModal } from './components/CategoryManagerModal';
import { AdminLoginModal } from './components/AdminLoginModal';
import { MobileBottomNav } from './components/MobileBottomNav';
import { OfflineIndicator } from './components/OfflineIndicator';
import { EditProfileModal } from './components/EditProfileModal';
import { WelcomePortal } from './components/WelcomePortal';
import { CinematicIntro } from './components/CinematicIntro';
import { unlockIntroAudio } from './lib/introAudio';
import { clearPostParamFromUrl } from './lib/share';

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
  const initialSharedPostId =
    typeof window !== 'undefined'
      ? new URLSearchParams(window.location.search).get('post')
      : null;

  const [showPortal, setShowPortal] = useState(!initialSharedPostId);
  const [showIntro, setShowIntro] = useState(!initialSharedPostId);
  const [selectedPostId, setSelectedPostId] = useState<string | null>(initialSharedPostId);
  const [autoEditPostId, setAutoEditPostId] = useState<string | null>(null);

  const composerRef = useRef<HTMLDivElement>(null);
  const isSavingProfileRef = useRef(false);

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
    if (remote.profile && !isSavingProfileRef.current) {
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

      const handleFocusSync = () => {
        if (document.visibilityState === 'visible') {
          void syncFromSupabase();
        }
      };
      window.addEventListener('focus', handleFocusSync);
      document.addEventListener('visibilitychange', handleFocusSync);

      return () => {
        window.removeEventListener('focus', handleFocusSync);
        document.removeEventListener('visibilitychange', handleFocusSync);
        removeRealtimeChannel(channel);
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

  const handleUpdateProfile = async (
    newProfile: UserProfile
  ): Promise<{ ok: boolean; error?: string }> => {
    if (isSupabaseConfigured) {
      isSavingProfileRef.current = true;
      try {
        const result = await upsertProfileRemote(newProfile);
        if (!result.ok) {
          return {
            ok: false,
            error: `Error al guardar en Supabase: ${result.error || 'revisa tus tablas y permisos.'}`,
          };
        }
        setProfile(newProfile);
        saveStoredProfile(newProfile);
        return { ok: true };
      } finally {
        isSavingProfileRef.current = false;
      }
    }

    setProfile(newProfile);
    const savedLocally = saveStoredProfile(newProfile);
    if (!savedLocally) {
      return {
        ok: false,
        error: 'No se pudo guardar localmente (imagen muy pesada o almacenamiento lleno).',
      };
    }
    return { ok: true };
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

  const selectedPost = useMemo(
    () => (selectedPostId ? posts.find((p) => p.id === selectedPostId) || null : null),
    [posts, selectedPostId]
  );

  const handleEnterFromPortal = (category?: string) => {
    if (category) {
      setActiveTab(category);
    }
    setShowPortal(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  return (
    <div className="min-h-screen bg-calm-canvas text-[#0F2340] dark:text-[#EEF4FA] flex flex-col transition-colors selection:bg-[#CBE4F2] selection:text-[#0F2340] dark:selection:bg-[#1E4F73] dark:selection:text-[#F0F7FC] pb-20 sm:pb-8">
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
        <div className="bg-[#E6EDF4] dark:bg-[#19273B] text-[#16243B] dark:text-[#D9E4EE] border-b border-[#CDD9E5] dark:border-[#273B56] text-xs py-1.5 px-4 font-code">
          <div className="max-w-xl mx-auto flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 font-semibold truncate">
              <ShieldCheck className="w-3.5 h-3.5 text-[#3A536D] dark:text-[#9BB5CE] shrink-0" />
              <span className="truncate">Modo Autor · Puedes escribir y editar</span>
            </div>
            <button
              type="button"
              onClick={() => {
                setAdminSession(false);
                setIsAdmin(false);
              }}
              className="text-[11px] underline hover:opacity-80 font-bold cursor-pointer whitespace-nowrap shrink-0"
            >
              Salir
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
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#6B8098]" />
              <input
                type="text"
                placeholder="Buscar pensamientos, ideas..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 text-xs sm:text-sm bg-[#FFFDF9] dark:bg-[#131E2E] border border-[#DFD8CB] dark:border-[#24364F] rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#4F6A85]/40 text-[#16243B] dark:text-[#E9EFF6] placeholder:text-[#7B8FA6] shadow-xs font-sans"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[#6B8098] hover:text-[#16243B] dark:hover:text-[#E9EFF6] cursor-pointer"
                >
                  ✕
                </button>
              )}
            </div>

            {isAdmin && (
              <button
                type="button"
                onClick={() => setIsCategoryModalOpen(true)}
                title="Personalizar títulos y categorías"
                className="flex items-center gap-1.5 px-3 py-2.5 text-xs font-semibold text-[#2C425B] dark:text-[#C5D5E6] bg-[#EDF2F6] dark:bg-[#1A293D] border border-[#CDD9E5] dark:border-[#2A3F5B] hover:bg-[#E1E9F1] dark:hover:bg-[#22354E] rounded-2xl transition-all shrink-0 shadow-xs active:scale-95 font-code cursor-pointer"
              >
                <Tags className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Títulos</span>
              </button>
            )}
          </div>

          {/* Dynamic Tab Filters */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs font-code">
            <button
              type="button"
              onClick={() => setActiveTab('all')}
              className={`px-3.5 py-1.5 rounded-full whitespace-nowrap transition-all active:scale-95 cursor-pointer ${
                activeTab === 'all'
                  ? 'cta-ocean text-[#F6F2E9] dark:text-[#0B1626] font-bold shadow-sm shadow-[#1C5D88]/20'
                  : 'text-[#2C455F] dark:text-[#B5CEE3] bg-[#FFFDF9]/85 dark:bg-[#131F32]/90 border border-[#D4E1EA] dark:border-[#243955] hover:border-[#2274A5] dark:hover:border-[#64B5D6]'
              }`}
            >
              #todo ({posts.length})
            </button>

            {categories.map((cat) => {
              const count = posts.filter((p) => p.category === cat.id).length;
              return (
                <button
                  type="button"
                  key={cat.id}
                  onClick={() => setActiveTab(cat.id)}
                  className={`px-3.5 py-1.5 rounded-full whitespace-nowrap transition-all active:scale-95 cursor-pointer ${
                    activeTab === cat.id
                      ? 'cta-ocean text-[#F6F2E9] dark:text-[#0B1626] font-bold shadow-sm shadow-[#1C5D88]/20'
                      : 'text-[#2C455F] dark:text-[#B5CEE3] bg-[#FFFDF9]/85 dark:bg-[#131F32]/90 border border-[#D4E1EA] dark:border-[#243955] hover:border-[#2274A5] dark:hover:border-[#64B5D6]'
                  }`}
                >
                  #{cat.label.toLowerCase()} ({count})
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => setActiveTab('saved')}
              className={`px-3.5 py-1.5 rounded-full whitespace-nowrap transition-all flex items-center gap-1 active:scale-95 cursor-pointer ${
                activeTab === 'saved'
                  ? 'bg-gradient-to-r from-[#1A5D6C] to-[#1F7A6B] dark:from-[#80D0DF] dark:to-[#7CD5C5] text-[#F6F2E9] dark:text-[#0B1626] font-bold shadow-sm'
                  : 'text-[#2C455F] dark:text-[#B5CEE3] bg-[#FFFDF9]/85 dark:bg-[#131F32]/90 border border-[#D4E1EA] dark:border-[#243955] hover:border-[#1F7A6B] dark:hover:border-[#7CD5C5]'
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
            <div className="text-center py-12 px-4 rounded-3xl border border-dashed border-[#D5CEC2] dark:border-[#273B56] text-[#546E89] dark:text-[#8FA8C3] text-xs space-y-2 font-code">
              <p className="font-semibold text-[#16243B] dark:text-[#E9EFF6]">
                // sin publicaciones aquí todavía
              </p>
              {isAdmin ? (
                <p>Escribe arriba en el cajón para publicar tu primera entrada.</p>
              ) : (
                <p>El autor aún no ha compartido notas en esta categoría.</p>
              )}
            </div>
          ) : (
            filteredPosts.map((post, idx) => (
              <FeedPostCard
                key={post.id}
                index={idx}
                post={post}
                profile={profile}
                categories={categories}
                isAdmin={isAdmin}
                onToggleLike={handleToggleLike}
                onToggleSave={handleToggleSave}
                onDelete={handleDeletePost}
                onUpdatePost={handleUpdatePost}
                onOpenReader={(target) => setSelectedPostId(target.id)}
                autoEdit={autoEditPostId === post.id}
                onAutoEditConsumed={() => setAutoEditPostId(null)}
              />
            ))
          )}
        </div>
      </main>

      {/* Simple Quiet Footer */}
      <footer className="py-8 text-center text-xs text-[#546E89] dark:text-[#86A0BA] border-t border-[#E0D9CD] dark:border-[#21324B] mt-12 font-code">
        <div className="max-w-xl mx-auto px-4 flex items-center justify-between gap-2">
          <span className="flex items-center gap-1.5">
            <Terminal className="w-3.5 h-3.5 text-[#4F6A85] dark:text-[#8FA8C3]" />
            <span>status: escampando ☔</span>
          </span>
          <div className="flex items-center gap-3">
            {isAdmin ? (
              <>
                <button
                  type="button"
                  onClick={() => setIsCategoryModalOpen(true)}
                  className="hover:text-[#16243B] dark:hover:text-[#E9EFF6] transition-colors cursor-pointer"
                >
                  categorías
                </button>
                <span>·</span>
                <button
                  type="button"
                  onClick={handleExportBackup}
                  className="hover:text-[#16243B] dark:hover:text-[#E9EFF6] flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <Download className="w-3 h-3" />
                  <span>json</span>
                </button>
                <span>·</span>
                <button
                  type="button"
                  onClick={() => {
                    setAdminSession(false);
                    setIsAdmin(false);
                  }}
                  className="font-bold transition-colors text-[#2C425B] dark:text-[#C5D5E6] hover:underline cursor-pointer"
                >
                  cerrar sesión
                </button>
              </>
            ) : (
              <span className="text-[#6B8098] dark:text-[#7E96B0]">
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

      {/* Full Post Reader Modal */}
      <PostReaderModal
        post={selectedPost}
        profile={profile}
        categories={categories}
        isAdmin={isAdmin}
        onClose={() => {
          setSelectedPostId(null);
          clearPostParamFromUrl();
        }}
        onToggleLike={handleToggleLike}
        onToggleSave={handleToggleSave}
        onEdit={(target) => {
          setSelectedPostId(null);
          clearPostParamFromUrl();
          setAutoEditPostId(target.id);
        }}
        onDelete={handleDeletePost}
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
