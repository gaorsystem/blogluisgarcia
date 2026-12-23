import React, { useState } from 'react';
import { Heart, Bookmark, Share2, Trash2, Check, Edit2, Save } from 'lucide-react';
import { BlogPost, UserProfile, BlogCategory } from '../types/journal';
import { formatTimeAgo } from '../lib/storage';
import { PostMediaEmbed } from './PostMediaEmbed';

export interface PostUpdateFields {
  content: string;
  category: string;
  image?: string;
  videoUrl?: string;
  linkUrl?: string;
  linkLabel?: string;
}

interface FeedPostCardProps {
  post: BlogPost;
  profile: UserProfile;
  categories: BlogCategory[];
  isAdmin: boolean;
  onToggleLike: (id: string) => void;
  onToggleSave: (id: string) => void;
  onDelete: (id: string) => void;
  onUpdatePost: (id: string, fields: PostUpdateFields) => void;
}

export const FeedPostCard: React.FC<FeedPostCardProps> = ({
  post,
  profile,
  categories,
  isAdmin,
  onToggleLike,
  onToggleSave,
  onDelete,
  onUpdatePost,
}) => {
  const [copied, setCopied] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(post.content);
  const [editCategory, setEditCategory] = useState(post.category);
  const [editImage, setEditImage] = useState(post.image || '');
  const [editVideoUrl, setEditVideoUrl] = useState(post.videoUrl || '');
  const [editLinkUrl, setEditLinkUrl] = useState(post.linkUrl || '');
  const [editLinkLabel, setEditLinkLabel] = useState(post.linkLabel || '');

  const handleShare = () => {
    const shareText = [post.content, post.videoUrl || '', post.linkUrl || '']
      .filter(Boolean)
      .join('\n');
    navigator.clipboard.writeText(shareText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSaveEdit = () => {
    if (!editContent.trim() && !editImage.trim() && !editVideoUrl.trim() && !editLinkUrl.trim()) {
      return;
    }
    onUpdatePost(post.id, {
      content: editContent.trim(),
      category: editCategory,
      image: editImage.trim() || undefined,
      videoUrl: editVideoUrl.trim() || undefined,
      linkUrl: editLinkUrl.trim() || undefined,
      linkLabel: editLinkLabel.trim() || undefined,
    });
    setIsEditing(false);
  };

  const categoryLabel =
    categories.find((c) => c.id === post.category)?.label || post.category;

  return (
    <article className="p-4 sm:p-5 rounded-3xl bg-white dark:bg-[#14141A] border border-[#EAE4DC] dark:border-[#262630] shadow-xs hover:border-orange-300/80 dark:hover:border-[#3A3A4A] transition-all space-y-3">
      {/* Header: User Avatar + Name + Time + Category tag */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl overflow-hidden shrink-0 border border-stone-200 dark:border-stone-700 bg-stone-100">
            <img
              src={profile.avatar}
              alt={profile.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>

          <div>
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="font-bricolage font-bold text-sm text-[#1A1715] dark:text-[#F4F1EC]">
                {profile.name}
              </span>
              <span className="text-xs text-stone-400 font-code">@{profile.handle}</span>
              <span aria-hidden="true" className="text-stone-300 dark:text-stone-700">·</span>
              <span className="text-xs text-stone-500 font-code">
                {formatTimeAgo(post.createdAt)}
              </span>
            </div>

            <div className="text-[11px] font-code font-semibold tracking-wide text-orange-600 dark:text-orange-400 mt-0.5">
              #{categoryLabel}
            </div>
          </div>
        </div>

        {/* Options: Edit & Delete ONLY for ADMIN */}
        {isAdmin && (
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => {
                setIsEditing(!isEditing);
                setEditContent(post.content);
                setEditCategory(post.category);
                setEditImage(post.image || '');
                setEditVideoUrl(post.videoUrl || '');
                setEditLinkUrl(post.linkUrl || '');
                setEditLinkLabel(post.linkLabel || '');
              }}
              title="Editar publicación (solo autor)"
              className="p-1.5 text-stone-400 hover:text-orange-600 dark:hover:text-orange-400 rounded-lg hover:bg-orange-50 dark:hover:bg-[#1E1E26] transition-colors active:scale-90 cursor-pointer"
            >
              <Edit2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(post.id)}
              title="Eliminar publicación (solo autor)"
              className="p-1.5 text-stone-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-lg hover:bg-rose-50 dark:hover:bg-[#1E1E26] transition-colors active:scale-90 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Main Post Content or Inline Edit form */}
      {isEditing && isAdmin ? (
        <div className="space-y-2.5 pt-1">
          <textarea
            rows={4}
            value={editContent}
            onChange={(e) => setEditContent(e.target.value)}
            className="w-full p-3 text-sm bg-[#FAF7F2] dark:bg-[#1C1C24] rounded-2xl border border-[#EAE4DC] dark:border-[#2E2E3A] text-[#1A1715] dark:text-[#F4F1EC] focus:outline-none focus:ring-2 focus:ring-orange-500 leading-relaxed font-sans"
          />

          <div className="grid grid-cols-1 gap-2">
            <input
              type="url"
              value={editImage}
              onChange={(e) => setEditImage(e.target.value)}
              placeholder="URL de imagen (opcional)"
              className="w-full px-3 py-1.5 text-xs bg-[#FAF7F2] dark:bg-[#1C1C24] rounded-xl border border-[#EAE4DC] dark:border-[#2E2E3A] text-[#1A1715] dark:text-[#F4F1EC] font-code focus:outline-none focus:ring-1 focus:ring-orange-500"
            />
            <input
              type="url"
              value={editVideoUrl}
              onChange={(e) => setEditVideoUrl(e.target.value)}
              placeholder="URL de video YouTube / MP4 autoplay (opcional)"
              className="w-full px-3 py-1.5 text-xs bg-[#FAF7F2] dark:bg-[#1C1C24] rounded-xl border border-[#EAE4DC] dark:border-[#2E2E3A] text-[#1A1715] dark:text-[#F4F1EC] font-code focus:outline-none focus:ring-1 focus:ring-orange-500"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="url"
                value={editLinkUrl}
                onChange={(e) => setEditLinkUrl(e.target.value)}
                placeholder="Link complemento (TikTok, IG...)"
                className="w-full px-3 py-1.5 text-xs bg-[#FAF7F2] dark:bg-[#1C1C24] rounded-xl border border-[#EAE4DC] dark:border-[#2E2E3A] text-[#1A1715] dark:text-[#F4F1EC] font-code focus:outline-none focus:ring-1 focus:ring-orange-500"
              />
              <input
                type="text"
                value={editLinkLabel}
                onChange={(e) => setEditLinkLabel(e.target.value)}
                placeholder="Texto del link (opcional)"
                className="w-full px-3 py-1.5 text-xs bg-[#FAF7F2] dark:bg-[#1C1C24] rounded-xl border border-[#EAE4DC] dark:border-[#2E2E3A] text-[#1A1715] dark:text-[#F4F1EC] font-sans focus:outline-none focus:ring-1 focus:ring-orange-500"
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 flex-wrap pt-1">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-xs text-stone-500 font-code mr-1">Cat:</span>
              {categories.map((cat) => (
                <button
                  type="button"
                  key={cat.id}
                  onClick={() => setEditCategory(cat.id)}
                  className={`px-2.5 py-0.5 text-xs rounded-full font-code transition-colors cursor-pointer ${
                    editCategory === cat.id
                      ? 'bg-orange-600 text-white font-semibold'
                      : 'text-stone-600 dark:text-stone-400 bg-stone-100 dark:bg-[#1E1E26]'
                  }`}
                >
                  #{cat.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 ml-auto">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="px-2.5 py-1 text-xs text-stone-500 hover:text-stone-800 dark:hover:text-stone-200 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleSaveEdit}
                className="flex items-center gap-1 px-3 py-1 text-xs font-bold text-white bg-orange-600 hover:bg-orange-700 rounded-xl shadow-xs active:scale-95 cursor-pointer"
              >
                <Save className="w-3 h-3" />
                <span>Guardar</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        <>
          {post.content && (
            <div className="text-sm sm:text-[15px] text-[#2A2521] dark:text-[#E5E1DA] leading-relaxed whitespace-pre-line pl-1 font-sans">
              {post.content}
            </div>
          )}

          {/* Media: Image + Autoplay Video + Companion Social Link */}
          <PostMediaEmbed
            image={post.image}
            videoUrl={post.videoUrl}
            linkUrl={post.linkUrl}
            linkLabel={post.linkLabel}
          />
        </>
      )}

      {/* Tags if present */}
      {post.tags && post.tags.length > 0 && (
        <div className="flex items-center gap-2 flex-wrap text-xs font-code text-stone-500 pt-1">
          {post.tags.map((tag) => (
            <span key={tag} className="hover:text-orange-600 dark:hover:text-orange-400">
              #{tag}
            </span>
          ))}
        </div>
      )}

      {/* Footer Reactions / Action buttons */}
      <div className="pt-2 border-t border-[#F0EAE2] dark:border-[#23232D] flex items-center justify-between text-stone-500 dark:text-stone-400 text-xs font-code">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => onToggleLike(post.id)}
            className={`flex items-center gap-1.5 transition-all active:scale-125 cursor-pointer ${
              post.isLiked ? 'text-rose-500 font-bold' : 'hover:text-rose-500'
            }`}
          >
            <Heart
              className={`w-4 h-4 transition-transform ${
                post.isLiked ? 'fill-rose-500 text-rose-500 scale-110' : ''
              }`}
            />
            <span className="tabular-nums font-bold">{post.likes}</span>
          </button>

          <button
            type="button"
            onClick={() => onToggleSave(post.id)}
            className={`flex items-center gap-1 transition-all active:scale-110 cursor-pointer ${
              post.isSaved
                ? 'text-amber-600 dark:text-amber-400 font-bold'
                : 'hover:text-amber-600'
            }`}
          >
            <Bookmark
              className={`w-4 h-4 transition-transform ${
                post.isSaved ? 'fill-amber-500 text-amber-500 scale-105' : ''
              }`}
            />
            <span className="hidden sm:inline">{post.isSaved ? 'Guardado' : 'Guardar'}</span>
          </button>
        </div>

        <button
          type="button"
          onClick={handleShare}
          title="Copiar texto de la publicación"
          className="flex items-center gap-1 hover:text-stone-900 dark:hover:text-stone-100 transition-colors active:scale-95 cursor-pointer"
        >
          {copied ? (
            <Check className="w-3.5 h-3.5 text-emerald-500" />
          ) : (
            <Share2 className="w-3.5 h-3.5" />
          )}
          <span>{copied ? '¡Copiado!' : 'Compartir'}</span>
        </button>
      </div>
    </article>
  );
};
