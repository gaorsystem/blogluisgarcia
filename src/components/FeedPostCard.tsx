import React, { useState } from 'react';
import {
  Heart,
  Bookmark,
  Share2,
  Trash2,
  Check,
  Edit2,
  Save,
  Play,
  Link2,
  ArrowRight,
  Feather,
} from 'lucide-react';
import { BlogPost, UserProfile, BlogCategory } from '../types/journal';
import { formatTimeAgo } from '../lib/storage';
import {
  sanitizeHttpUrl,
  parseYouTubeId,
  isDirectVideoUrl,
  detectSocialPlatform,
} from '../lib/media';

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
  onOpenReader: (post: BlogPost) => void;
  autoEdit?: boolean;
  onAutoEditConsumed?: () => void;
}

function estimateReadingMinutes(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 180));
}

export const FeedPostCard: React.FC<FeedPostCardProps> = ({
  post,
  categories,
  isAdmin,
  onToggleLike,
  onToggleSave,
  onDelete,
  onUpdatePost,
  onOpenReader,
  autoEdit = false,
  onAutoEditConsumed,
}) => {
  const [copied, setCopied] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(post.content);
  const [editCategory, setEditCategory] = useState(post.category);
  const [editImage, setEditImage] = useState(post.image || '');
  const [editVideoUrl, setEditVideoUrl] = useState(post.videoUrl || '');
  const [editLinkUrl, setEditLinkUrl] = useState(post.linkUrl || '');
  const [editLinkLabel, setEditLinkLabel] = useState(post.linkLabel || '');

  React.useEffect(() => {
    if (autoEdit && isAdmin) {
      setIsEditing(true);
      setEditContent(post.content);
      setEditCategory(post.category);
      setEditImage(post.image || '');
      setEditVideoUrl(post.videoUrl || '');
      setEditLinkUrl(post.linkUrl || '');
      setEditLinkLabel(post.linkLabel || '');
      onAutoEditConsumed?.();
    }
  }, [autoEdit, isAdmin, post, onAutoEditConsumed]);

  const handleShare = (e: React.MouseEvent) => {
    e.stopPropagation();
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

  // Determine compact thumbnail visual
  const isDataOrLocalImage = Boolean(
    post.image && (post.image.startsWith('data:image/') || post.image.startsWith('/'))
  );
  const safeImage = isDataOrLocalImage ? post.image : sanitizeHttpUrl(post.image);
  const safeVideo = sanitizeHttpUrl(post.videoUrl);
  const ytId = parseYouTubeId(safeVideo || undefined);
  const hasDirectVideo = !ytId && isDirectVideoUrl(safeVideo || undefined);
  const safeLink = sanitizeHttpUrl(post.linkUrl);
  const linkPlatform = safeLink ? detectSocialPlatform(safeLink) : null;

  const thumbnailSrc =
    safeImage || (ytId ? `https://img.youtube.com/vi/${ytId}/hqdefault.jpg` : null);

  const readMins = estimateReadingMinutes(post.content || '');
  const hasMediaAttachment = Boolean(ytId || safeVideo || safeLink);

  const fallbackExcerpt = (() => {
    if (post.content?.trim()) return post.content.trim();
    if (ytId) return 'Video compartido — toca para reproducirlo.';
    if (safeVideo) return 'Clip compartido — toca para verlo.';
    if (linkPlatform) return post.linkLabel?.trim() || linkPlatform.badgeText;
    return 'Publicación sin texto.';
  })();

  return (
    <article className="rounded-3xl bg-[#FFFDF9] dark:bg-[#131E2E] border border-[#DFD8CB] dark:border-[#24364F] shadow-xs hover:border-[#8FA8C3] dark:hover:border-[#3D5778] transition-all overflow-hidden">
      {isEditing && isAdmin ? (
        <div className="p-4 sm:p-5 space-y-2.5">
          <div className="flex items-center justify-between text-xs font-code text-[#4F6A85] dark:text-[#8FA8C3] pb-1">
            <span>editando #{categoryLabel}</span>
            <span>{formatTimeAgo(post.createdAt)}</span>
          </div>

          <textarea
            rows={5}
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
        <div className="p-3.5 sm:p-4 space-y-3">
          {/* Compact Clickable Preview Row: Thumbnail + Short Excerpt */}
          <div
            role="button"
            tabIndex={0}
            onClick={() => onOpenReader(post)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onOpenReader(post);
              }
            }}
            className="group flex items-start gap-3.5 text-left cursor-pointer focus:outline-none"
          >
            {/* Square Thumbnail */}
            <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden shrink-0 border border-[#DFD8CB] dark:border-[#24364F] bg-[#EFEAE0] dark:bg-[#19273B]">
              {thumbnailSrc ? (
                <>
                  <img
                    src={thumbnailSrc}
                    alt={fallbackExcerpt.slice(0, 60)}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  {ytId && (
                    <div className="absolute inset-0 bg-[#0D1522]/25 flex items-center justify-center">
                      <span className="w-9 h-9 rounded-full bg-[#16243B]/85 text-[#F7F3EB] flex items-center justify-center shadow-md">
                        <Play className="w-4 h-4 fill-current ml-0.5" />
                      </span>
                    </div>
                  )}
                </>
              ) : hasDirectVideo || (safeVideo && !ytId) ? (
                <div className="w-full h-full flex flex-col items-center justify-center gap-1.5 bg-[#E6EDF4] dark:bg-[#1A293D] text-[#2C425B] dark:text-[#B5C6D8]">
                  <Play className="w-6 h-6 fill-current opacity-85" />
                  <span className="font-code text-[10px] uppercase tracking-wider opacity-80">
                    video
                  </span>
                </div>
              ) : linkPlatform ? (
                <div className="w-full h-full flex flex-col items-center justify-center gap-1.5 bg-[#E6EDF4] dark:bg-[#1A293D] text-[#2C425B] dark:text-[#B5C6D8] px-2 text-center">
                  <Link2 className="w-5 h-5 opacity-85" />
                  <span className="font-code text-[10px] font-medium truncate max-w-full">
                    {linkPlatform.name}
                  </span>
                </div>
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#F3EEE5] to-[#E5ECF2] dark:from-[#1B2B40] dark:to-[#132032] text-[#4F6A85] dark:text-[#8FA8C3]">
                  <Feather className="w-6 h-6 opacity-70" />
                </div>
              )}
            </div>

            {/* Metadata + Clamped Excerpt */}
            <div className="flex-1 min-w-0 flex flex-col justify-between min-h-[96px] sm:min-h-[112px]">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-[11px] font-code text-[#4F6A85] dark:text-[#8FA8C3] min-w-0 truncate">
                    <span className="font-semibold text-[#2C425B] dark:text-[#C5D5E6] truncate">
                      #{categoryLabel}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="shrink-0">{formatTimeAgo(post.createdAt)}</span>
                    {readMins > 1 && (
                      <>
                        <span aria-hidden="true" className="hidden sm:inline">·</span>
                        <span className="hidden sm:inline shrink-0">{readMins} min</span>
                      </>
                    )}
                  </div>

                  {/* Admin quick actions */}
                  {isAdmin && (
                    <div
                      className="flex items-center gap-0.5 shrink-0"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setIsEditing(true);
                          setEditContent(post.content);
                          setEditCategory(post.category);
                          setEditImage(post.image || '');
                          setEditVideoUrl(post.videoUrl || '');
                          setEditLinkUrl(post.linkUrl || '');
                          setEditLinkLabel(post.linkLabel || '');
                        }}
                        title="Editar publicación"
                        className="p-1 text-[#6B8098] hover:text-[#16243B] dark:hover:text-[#E9EFF6] rounded-lg hover:bg-[#EFEAE0] dark:hover:bg-[#1B2A3E] cursor-pointer"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(post.id)}
                        title="Eliminar publicación"
                        className="p-1 text-[#6B8098] hover:text-[#16243B] dark:hover:text-[#E9EFF6] rounded-lg hover:bg-[#EFEAE0] dark:hover:bg-[#1B2A3E] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>

                <p className="text-sm text-[#1F3147] dark:text-[#DCE6F0] leading-snug font-sans line-clamp-3 break-words">
                  {fallbackExcerpt}
                </p>
              </div>

              <div className="pt-2 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 text-xs font-code font-semibold text-[#16243B] dark:text-[#C5D5E6] group-hover:text-[#4F6A85] dark:group-hover:text-white transition-colors">
                  <span>Leer completo</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>

                {hasMediaAttachment && (
                  <span className="text-[10px] font-code text-[#5B7692] dark:text-[#86A0BA] shrink-0">
                    {ytId || safeVideo ? 'con video' : 'con enlace'}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Compact Footer Actions */}
          <div className="pt-2.5 border-t border-[#EBE5DA] dark:border-[#21324B] flex items-center justify-between text-[#546E89] dark:text-[#8FA8C3] text-xs font-code">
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
                      ? 'fill-[#3B5570] text-[#3B5570] dark:fill-[#9BB5CE] dark:text-[#9BB5CE]'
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
                  className={`w-4 h-4 ${
                    post.isSaved
                      ? 'fill-[#4F6A85] text-[#4F6A85] dark:fill-[#93ABC4] dark:text-[#93ABC4]'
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
        </div>
      )}
    </article>
  );
};
