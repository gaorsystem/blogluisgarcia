import React, { useEffect, useState } from 'react';
import { X, Heart, Bookmark, Share2, Check, Edit2, Trash2 } from 'lucide-react';
import { BlogCategory, BlogPost, UserProfile } from '../types/journal';
import { formatTimeAgo } from '../lib/storage';
import { PostMediaEmbed } from './PostMediaEmbed';
import { sharePostUrl } from '../lib/share';

interface PostReaderModalProps {
  post: BlogPost | null;
  profile: UserProfile;
  categories: BlogCategory[];
  isAdmin: boolean;
  onClose: () => void;
  onToggleLike: (id: string) => void;
  onToggleSave: (id: string) => void;
  onEdit?: (post: BlogPost) => void;
  onDelete?: (id: string) => void;
}

function formatFullDate(isoString: string): string {
  try {
    return new Intl.DateTimeFormat('es-ES', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(new Date(isoString));
  } catch {
    return '';
  }
}

export const PostReaderModal: React.FC<PostReaderModalProps> = ({
  post,
  profile,
  categories,
  isAdmin,
  onClose,
  onToggleLike,
  onToggleSave,
  onEdit,
  onDelete,
}) => {
  const [copied, setCopied] = useState(false);
  const [readProgress, setReadProgress] = useState(0);

  useEffect(() => {
    setReadProgress(0);
  }, [post?.id]);

  useEffect(() => {
    if (!post) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [post, onClose]);

  if (!post) return null;

  const categoryLabel =
    categories.find((c) => c.id === post.category)?.label || post.category;

  const handleShare = async () => {
    const result = await sharePostUrl(post.id, 'Adentro escampa');
    if (result === 'copied') {
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0D1522]/70 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Publicación de ${profile.name}`}
    >
      <div
        className="w-full sm:max-w-xl max-h-[92dvh] sm:max-h-[88vh] flex flex-col bg-[#FFFDF9] dark:bg-[#131E2E] border-t sm:border border-[#DFD8CB] dark:border-[#24364F] rounded-t-[28px] sm:rounded-[28px] shadow-2xl overflow-hidden animate-feed-enter"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top reading progress ribbon */}
        <div
          aria-hidden="true"
          className="h-1.5 w-full bg-[#E6EFF5] dark:bg-[#192A40] shrink-0 overflow-hidden"
        >
          <div
            className="h-full bg-gradient-to-r from-[#102A49] via-[#2274A5] to-[#2B9382] transition-[width] duration-150 ease-out"
            style={{ width: `${Math.max(12, readProgress)}%` }}
          />
        </div>

        {/* Modal Header */}
        <div className="px-4 sm:px-6 py-3.5 border-b border-[#EBE5DA] dark:border-[#21324B] flex items-center justify-between gap-3 shrink-0">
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
                <span className="font-sans font-bold text-sm text-[#16243B] dark:text-[#EDF2F7] truncate">
                  {profile.name}
                </span>
                <span className="text-xs text-[#6B8098] dark:text-[#7E96B0] font-code">
                  @{profile.handle}
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-[11px] font-code text-[#4F6A85] dark:text-[#8FA8C3]">
                <span>#{categoryLabel}</span>
                <span aria-hidden="true">·</span>
                <span>{formatFullDate(post.createdAt) || formatTimeAgo(post.createdAt)}</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar lectura"
            className="p-2 rounded-xl text-[#546E89] hover:text-[#16243B] dark:text-[#8FA8C3] dark:hover:text-[#E9EFF6] hover:bg-[#EFEAE0] dark:hover:bg-[#1B2A3E] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Full Article Body */}
        <div
          onScroll={(e) => {
            const el = e.currentTarget;
            const max = el.scrollHeight - el.clientHeight;
            if (max <= 0) {
              setReadProgress(100);
            } else {
              setReadProgress(Math.min(100, Math.round((el.scrollTop / max) * 100)));
            }
          }}
          className="flex-1 overflow-y-auto px-5 sm:px-6 py-5 space-y-5"
        >
          {post.content && (
            <div className="text-[15px] sm:text-base text-[#1F3147] dark:text-[#DCE6F0] leading-[1.78] whitespace-pre-line font-sans break-words">
              {post.content}
            </div>
          )}

          <PostMediaEmbed
            image={post.image}
            videoUrl={post.videoUrl}
            linkUrl={post.linkUrl}
            linkLabel={post.linkLabel}
          />

          {post.tags && post.tags.length > 0 && (
            <div className="flex items-center gap-2 flex-wrap text-xs font-code text-[#5B7692] dark:text-[#86A0BA] pt-1">
              {post.tags.map((tag) => (
                <span key={tag}>#{tag}</span>
              ))}
            </div>
          )}
        </div>

        {/* Sticky Footer Actions */}
        <div className="px-5 sm:px-6 py-3.5 border-t border-[#EBE5DA] dark:border-[#21324B] bg-[#FAF6EE] dark:bg-[#101A28] flex items-center justify-between gap-3 text-xs font-code text-[#546E89] dark:text-[#8FA8C3] shrink-0">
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
                className={`w-4 h-4 ${
                  post.isLiked
                    ? 'fill-[#1F7A6B] text-[#1F7A6B] dark:fill-[#7CD5C5] dark:text-[#7CD5C5] animate-heart-pop'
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
                  ? 'text-[#0F2340] dark:text-[#EEF4FA] font-bold'
                  : 'hover:text-[#0F2340] dark:hover:text-[#EEF4FA]'
              }`}
            >
              <Bookmark
                className={`w-4 h-4 ${
                  post.isSaved
                    ? 'fill-[#1D5F8A] text-[#1D5F8A] dark:fill-[#7AC7E0] dark:text-[#7AC7E0]'
                    : ''
                }`}
              />
              <span className="hidden sm:inline">{post.isSaved ? 'Guardado' : 'Guardar'}</span>
            </button>

            <button
              type="button"
              onClick={handleShare}
              title="Copiar enlace directo de la publicación"
              className="flex items-center gap-1 hover:text-[#0F2340] dark:hover:text-[#EEF4FA] transition-colors active:scale-95 cursor-pointer"
            >
              {copied ? (
                <Check className="w-3.5 h-3.5 text-[#1F7A6B] dark:text-[#7CD5C5]" />
              ) : (
                <Share2 className="w-3.5 h-3.5" />
              )}
              <span>{copied ? '¡Link copiado!' : 'Compartir'}</span>
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            {isAdmin && onEdit && (
              <button
                type="button"
                onClick={() => onEdit(post)}
                title="Editar publicación"
                className="p-1.5 rounded-lg text-[#546E89] hover:text-[#16243B] dark:hover:text-[#E9EFF6] hover:bg-[#EFEAE0] dark:hover:bg-[#1B2A3E] cursor-pointer"
              >
                <Edit2 className="w-3.5 h-3.5" />
              </button>
            )}
            {isAdmin && onDelete && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onDelete(post.id);
                }}
                title="Eliminar publicación"
                className="p-1.5 rounded-lg text-[#546E89] hover:text-[#16243B] dark:hover:text-[#E9EFF6] hover:bg-[#EFEAE0] dark:hover:bg-[#1B2A3E] cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
