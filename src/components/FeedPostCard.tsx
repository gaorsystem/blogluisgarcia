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
    <article className="p-4 sm:p-5 rounded-3xl bg-[#FFFDF9] dark:bg-[#131E2E] border border-[#DFD8CB] dark:border-[#24364F] shadow-xs hover:border-[#8FA8C3] dark:hover:border-[#3D5778] transition-all space-y-3">
      {/* Header: User Avatar + Name + Time + Category tag */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-2xl overflow-hidden shrink-0 border border-[#D8D1C4] dark:border-[#2A3F5B] bg-[#EFEAE0] dark:bg-[#1B2A3E]">
            <img
              src={profile.avatar}
              alt={profile.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="font-sans font-bold text-sm text-[#16243B] dark:text-[#EDF2F7]">
                {profile.name}
              </span>
              <span className="text-xs text-[#6B8098] dark:text-[#7E96B0] font-code">
                @{profile.handle}
              </span>
              <span aria-hidden="true" className="text-[#C8C0B2] dark:text-[#334A69]">·</span>
              <span className="text-xs text-[#546E89] dark:text-[#86A0BA] font-code">
                {formatTimeAgo(post.createdAt)}
              </span>
            </div>

            <div className="text-[11px] font-code font-medium tracking-wide text-[#4F6A85] dark:text-[#8FA8C3] mt-0.5">
              #{categoryLabel}
            </div>
          </div>
        </div>

        {/* Options: Edit & Delete ONLY for ADMIN */}
        {isAdmin && (
          <div className="flex items-center gap-1 shrink-0">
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
              className="p-1.5 text-[#6B8098] hover:text-[#16243B] dark:hover:text-[#E9EFF6] rounded-lg hover:bg-[#EFEAE0] dark:hover:bg-[#1B2A3E] transition-colors active:scale-90 cursor-pointer"
            >
              <Edit2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(post.id)}
              title="Eliminar publicación (solo autor)"
              className="p-1.5 text-[#6B8098] hover:text-[#16243B] dark:hover:text-[#E9EFF6] rounded-lg hover:bg-[#EFEAE0] dark:hover:bg-[#1B2A3E] transition-colors active:scale-90 cursor-pointer"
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
            className="w-full p-3 text-sm bg-[#F7F3EB] dark:bg-[#19273B] rounded-2xl border border-[#DFD8CB] dark:border-[#273B56] text-[#16243B] dark:text-[#E9EFF6] focus:outline-none focus:ring-2 focus:ring-[#4F6A85] leading-relaxed font-sans"
          />

          <div className="grid grid-cols-1 gap-2">
            <input
              type="url"
              value={editImage}
              onChange={(e) => setEditImage(e.target.value)}
              placeholder="URL de imagen (opcional)"
              className="w-full px-3 py-1.5 text-xs bg-[#F7F3EB] dark:bg-[#19273B] rounded-xl border border-[#DFD8CB] dark:border-[#273B56] text-[#16243B] dark:text-[#E9EFF6] font-code focus:outline-none focus:ring-1 focus:ring-[#4F6A85]"
            />
            <input
              type="url"
              value={editVideoUrl}
              onChange={(e) => setEditVideoUrl(e.target.value)}
              placeholder="URL de video YouTube / MP4 autoplay (opcional)"
              className="w-full px-3 py-1.5 text-xs bg-[#F7F3EB] dark:bg-[#19273B] rounded-xl border border-[#DFD8CB] dark:border-[#273B56] text-[#16243B] dark:text-[#E9EFF6] font-code focus:outline-none focus:ring-1 focus:ring-[#4F6A85]"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="url"
                value={editLinkUrl}
                onChange={(e) => setEditLinkUrl(e.target.value)}
                placeholder="Link complemento (TikTok, IG...)"
                className="w-full px-3 py-1.5 text-xs bg-[#F7F3EB] dark:bg-[#19273B] rounded-xl border border-[#DFD8CB] dark:border-[#273B56] text-[#16243B] dark:text-[#E9EFF6] font-code focus:outline-none focus:ring-1 focus:ring-[#4F6A85]"
              />
              <input
                type="text"
                value={editLinkLabel}
                onChange={(e) => setEditLinkLabel(e.target.value)}
                placeholder="Texto del link (opcional)"
                className="w-full px-3 py-1.5 text-xs bg-[#F7F3EB] dark:bg-[#19273B] rounded-xl border border-[#DFD8CB] dark:border-[#273B56] text-[#16243B] dark:text-[#E9EFF6] font-sans focus:outline-none focus:ring-1 focus:ring-[#4F6A85]"
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 flex-wrap pt-1">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-xs text-[#546E89] dark:text-[#8FA8C3] font-code mr-1">Cat:</span>
              {categories.map((cat) => (
                <button
                  type="button"
                  key={cat.id}
                  onClick={() => setEditCategory(cat.id)}
                  className={`px-2.5 py-0.5 text-xs rounded-full font-code transition-colors cursor-pointer ${
                    editCategory === cat.id
                      ? 'bg-[#16243B] dark:bg-[#DCE6F0] text-[#F7F3EB] dark:text-[#0D1522] font-semibold'
                      : 'text-[#3B526B] dark:text-[#A8BCCD] bg-[#EFEAE0] dark:bg-[#1B2A3E]'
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
                className="px-2.5 py-1 text-xs text-[#546E89] hover:text-[#16243B] dark:hover:text-[#E9EFF6] cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleSaveEdit}
                className="flex items-center gap-1 px-3 py-1 text-xs font-bold text-[#F7F3EB] dark:text-[#0D1522] bg-[#16243B] dark:bg-[#DCE6F0] hover:opacity-90 rounded-xl shadow-xs active:scale-95 cursor-pointer"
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
            <div className="text-sm sm:text-[15px] text-[#22344D] dark:text-[#D9E3ED] leading-relaxed whitespace-pre-line pl-0.5 font-sans break-words">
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
        <div className="flex items-center gap-2 flex-wrap text-xs font-code text-[#5B7692] dark:text-[#86A0BA] pt-1">
          {post.tags.map((tag) => (
            <span key={tag} className="hover:text-[#16243B] dark:hover:text-[#E9EFF6]">
              #{tag}
            </span>
          ))}
        </div>
      )}

      {/* Footer Reactions / Action buttons */}
      <div className="pt-2 border-t border-[#EBE5DA] dark:border-[#21324B] flex items-center justify-between text-[#546E89] dark:text-[#8FA8C3] text-xs font-code">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => onToggleLike(post.id)}
            className={`flex items-center gap-1.5 transition-all active:scale-125 cursor-pointer ${
              post.isLiked
                ? 'text-[#16243B] dark:text-[#E9EFF6] font-bold'
                : 'hover:text-[#16243B] dark:hover:text-[#E9EFF6]'
            }`}
          >
            <Heart
              className={`w-4 h-4 transition-transform ${
                post.isLiked
                  ? 'fill-[#3B5570] text-[#3B5570] dark:fill-[#9BB5CE] dark:text-[#9BB5CE] scale-110'
                  : ''
              }`}
            />
            <span className="tabular-nums font-bold">{post.likes}</span>
          </button>

          <button
            type="button"
            onClick={() => onToggleSave(post.id)}
            className={`flex items-center gap-1 transition-all active:scale-110 cursor-pointer ${
              post.isSaved
                ? 'text-[#16243B] dark:text-[#E9EFF6] font-bold'
                : 'hover:text-[#16243B] dark:hover:text-[#E9EFF6]'
            }`}
          >
            <Bookmark
              className={`w-4 h-4 transition-transform ${
                post.isSaved
                  ? 'fill-[#4F6A85] text-[#4F6A85] dark:fill-[#93ABC4] dark:text-[#93ABC4] scale-105'
                  : ''
              }`}
            />
            <span className="hidden sm:inline">{post.isSaved ? 'Guardado' : 'Guardar'}</span>
          </button>
        </div>

        <button
          type="button"
          onClick={handleShare}
          title="Copiar texto de la publicación"
          className="flex items-center gap-1 hover:text-[#16243B] dark:hover:text-[#E9EFF6] transition-colors active:scale-95 cursor-pointer"
        >
          {copied ? (
            <Check className="w-3.5 h-3.5 text-[#3B6D5C] dark:text-[#8FD1B8]" />
          ) : (
            <Share2 className="w-3.5 h-3.5" />
          )}
          <span>{copied ? '¡Copiado!' : 'Compartir'}</span>
        </button>
      </div>
    </article>
  );
};
