import React, { useState, useRef } from 'react';
import {
  Image as ImageIcon,
  Send,
  X,
  Settings2,
  Video,
  Link2,
  Upload,
  Loader2,
} from 'lucide-react';
import { BlogCategory, UserProfile } from '../types/journal';
import { PostMediaEmbed } from './PostMediaEmbed';
import { uploadMediaImage } from '../lib/supabase';

export interface ComposerPayload {
  content: string;
  category: string;
  image?: string;
  videoUrl?: string;
  linkUrl?: string;
  linkLabel?: string;
  tags?: string[];
}

interface FeedComposerProps {
  profile: UserProfile;
  categories: BlogCategory[];
  onPublish: (payload: ComposerPayload) => void;
  onOpenCategoryManager: () => void;
}

const PRESET_IMAGES = [
  { url: '/src/assets/images/rain_window_calm_1798058301105.jpg', label: 'Lluvia' },
  { url: '/src/assets/images/journal_desk_atmosphere_1798051545574.jpg', label: 'Cuaderno' },
  { url: '/src/assets/images/reading_sanctuary_corner_1798051546707.jpg', label: 'Lectura' },
];

type AttachmentPanel = 'none' | 'image' | 'video' | 'link';

export const FeedComposer: React.FC<FeedComposerProps> = ({
  profile,
  categories,
  onPublish,
  onOpenCategoryManager,
}) => {
  const [content, setContent] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>(
    categories[0]?.id || 'pensamiento'
  );
  const [selectedImage, setSelectedImage] = useState<string>('');
  const [imageUrlInput, setImageUrlInput] = useState<string>('');
  const [videoUrl, setVideoUrl] = useState<string>('');
  const [linkUrl, setLinkUrl] = useState<string>('');
  const [linkLabel, setLinkLabel] = useState<string>('');
  const [activePanel, setActivePanel] = useState<AttachmentPanel>('none');
  const [tagInput, setTagInput] = useState('');
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (categories.length > 0 && !categories.some((c) => c.id === selectedCategory)) {
      setSelectedCategory(categories[0].id);
    }
  }, [categories, selectedCategory]);

  const togglePanel = (panel: AttachmentPanel) => {
    setActivePanel((prev) => (prev === panel ? 'none' : panel));
  };

  const handleImageFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadError('');
    setIsUploadingImage(true);
    try {
      const { url } = await uploadMediaImage(file, 'posts');
      setSelectedImage(url);
      setImageUrlInput('');
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'No se pudo subir la imagen.');
    } finally {
      setIsUploadingImage(false);
    }
  };

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    const hasContent =
      content.trim() || selectedImage.trim() || videoUrl.trim() || linkUrl.trim();
    if (!hasContent) return;

    const tags = tagInput
      .split(',')
      .map((t) => t.trim().replace(/^#/, ''))
      .filter(Boolean);

    onPublish({
      content: content.trim(),
      category: selectedCategory,
      image: selectedImage.trim() || undefined,
      videoUrl: videoUrl.trim() || undefined,
      linkUrl: linkUrl.trim() || undefined,
      linkLabel: linkLabel.trim() || undefined,
      tags,
    });

    setContent('');
    setSelectedImage('');
    setImageUrlInput('');
    setVideoUrl('');
    setLinkUrl('');
    setLinkLabel('');
    setTagInput('');
    setActivePanel('none');
  };

  const hasAnyAttachment = Boolean(selectedImage || videoUrl || linkUrl);

  return (
    <div className="bg-[#FFFDF9] dark:bg-[#131E2E] border border-[#DFD8CB] dark:border-[#24364F] rounded-3xl p-4 sm:p-5 shadow-xs transition-colors">
      <form onSubmit={handlePublish} className="space-y-3">
        <div className="flex gap-3 items-start">
          <div className="w-10 h-10 rounded-2xl overflow-hidden shrink-0 border border-[#C8D4E0] dark:border-[#2A3F5B] bg-[#EFEAE0] dark:bg-[#1B2A3E]">
            <img
              src={profile.avatar}
              alt={profile.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="flex-1 min-w-0 space-y-2.5">
            <textarea
              rows={3}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="¿Qué estás pensando hoy? Puedes adjuntar imagen, video o link de otra red..."
              className="w-full bg-transparent text-sm sm:text-base text-[#16243B] dark:text-[#E9EFF6] placeholder:text-[#7B8FA6] dark:placeholder:text-[#667F9B] focus:outline-none resize-none leading-relaxed font-sans"
            />

            {/* Live Preview of attached media */}
            {hasAnyAttachment && (
              <div className="relative space-y-2 pt-1">
                <PostMediaEmbed
                  image={selectedImage || undefined}
                  videoUrl={videoUrl || undefined}
                  linkUrl={linkUrl || undefined}
                  linkLabel={linkLabel || undefined}
                />
                <div className="flex items-center gap-2 flex-wrap text-[11px] font-code">
                  {selectedImage && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedImage('');
                        setImageUrlInput('');
                      }}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#EFEAE0] dark:bg-[#1B2A3E] text-[#3B526B] dark:text-[#A8BCCD] hover:text-[#16243B] cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                      <span>Quitar imagen</span>
                    </button>
                  )}
                  {videoUrl && (
                    <button
                      type="button"
                      onClick={() => setVideoUrl('')}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#EFEAE0] dark:bg-[#1B2A3E] text-[#3B526B] dark:text-[#A8BCCD] hover:text-[#16243B] cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                      <span>Quitar video</span>
                    </button>
                  )}
                  {linkUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        setLinkUrl('');
                        setLinkLabel('');
                      }}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#EFEAE0] dark:bg-[#1B2A3E] text-[#3B526B] dark:text-[#A8BCCD] hover:text-[#16243B] cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                      <span>Quitar enlace</span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* IMAGE PANEL */}
        {activePanel === 'image' && (
          <div className="p-3 rounded-2xl bg-[#F7F3EB] dark:bg-[#19273B] border border-[#DFD8CB] dark:border-[#273B56] space-y-2.5 text-xs">
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                disabled={isUploadingImage}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FFFDF9] dark:bg-[#131E2E] border border-[#DFD8CB] dark:border-[#2A3F5B] text-[#16243B] dark:text-[#E9EFF6] font-code font-medium hover:border-[#6B86A1] transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-wait"
              >
                {isUploadingImage ? (
                  <Loader2 className="w-3.5 h-3.5 text-[#4F6A85] dark:text-[#93ABC4] animate-spin" />
                ) : (
                  <Upload className="w-3.5 h-3.5 text-[#4F6A85] dark:text-[#93ABC4]" />
                )}
                <span>{isUploadingImage ? 'Subiendo...' : 'Subir foto'}</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handleImageFileUpload}
                className="hidden"
              />
              {PRESET_IMAGES.map((img, i) => (
                <button
                  type="button"
                  key={i}
                  onClick={() => {
                    setSelectedImage(img.url);
                    setImageUrlInput('');
                    setUploadError('');
                  }}
                  className={`px-2.5 py-1.5 rounded-xl border font-code transition-colors cursor-pointer ${
                    selectedImage === img.url
                      ? 'border-[#3B5570] bg-[#E3EBF3] dark:bg-[#233752] text-[#16243B] dark:text-[#E9EFF6] font-semibold'
                      : 'border-[#DFD8CB] dark:border-[#2A3F5B] bg-[#FFFDF9] dark:bg-[#131E2E] text-[#3B526B] dark:text-[#A8BCCD]'
                  }`}
                >
                  {img.label}
                </button>
              ))}
            </div>
            {uploadError && (
              <p className="text-[11px] font-medium text-[#2C425B] dark:text-[#C5D5E6]">
                {uploadError}
              </p>
            )}
            <input
              type="url"
              value={imageUrlInput}
              onChange={(e) => {
                setImageUrlInput(e.target.value);
                setSelectedImage(e.target.value.trim());
                setUploadError('');
              }}
              placeholder="O pega la URL de una imagen (https://...)"
              className="w-full px-3 py-2 rounded-xl bg-[#FFFDF9] dark:bg-[#131E2E] border border-[#DFD8CB] dark:border-[#2A3F5B] text-xs font-code text-[#16243B] dark:text-[#E9EFF6] focus:outline-none focus:ring-2 focus:ring-[#4F6A85]/40"
            />
          </div>
        )}

        {/* VIDEO AUTOPLAY PANEL */}
        {activePanel === 'video' && (
          <div className="p-3 rounded-2xl bg-[#F7F3EB] dark:bg-[#19273B] border border-[#DFD8CB] dark:border-[#273B56] space-y-1.5 text-xs">
            <label className="block font-code font-medium text-[#2C425B] dark:text-[#C5D5E6]">
              URL de video (YouTube, Shorts o MP4 con reproducción automática)
            </label>
            <input
              type="url"
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              placeholder="https://youtube.com/watch?v=... o https://.../video.mp4"
              className="w-full px-3 py-2 rounded-xl bg-[#FFFDF9] dark:bg-[#131E2E] border border-[#DFD8CB] dark:border-[#2A3F5B] text-xs font-code text-[#16243B] dark:text-[#E9EFF6] focus:outline-none focus:ring-2 focus:ring-[#4F6A85]/40"
            />
            <p className="text-[11px] text-[#5B7692] dark:text-[#86A0BA]">
              YouTube y MP4 se reproducen automáticamente en silencio y en bucle.
            </p>
          </div>
        )}

        {/* COMPANION SOCIAL LINK PANEL */}
        {activePanel === 'link' && (
          <div className="p-3 rounded-2xl bg-[#F7F3EB] dark:bg-[#19273B] border border-[#DFD8CB] dark:border-[#273B56] space-y-2 text-xs">
            <label className="block font-code font-medium text-[#2C425B] dark:text-[#C5D5E6]">
              Link complemento (TikTok, Instagram, Facebook, Spotify, X...)
            </label>
            <input
              type="url"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              placeholder="https://www.tiktok.com/@usuario/video/..."
              className="w-full px-3 py-2 rounded-xl bg-[#FFFDF9] dark:bg-[#131E2E] border border-[#DFD8CB] dark:border-[#2A3F5B] text-xs font-code text-[#16243B] dark:text-[#E9EFF6] focus:outline-none focus:ring-2 focus:ring-[#4F6A85]/40"
            />
            <input
              type="text"
              value={linkLabel}
              onChange={(e) => setLinkLabel(e.target.value)}
              placeholder="Texto del botón (opcional, ej: Ver reel completo)"
              className="w-full px-3 py-2 rounded-xl bg-[#FFFDF9] dark:bg-[#131E2E] border border-[#DFD8CB] dark:border-[#2A3F5B] text-xs font-sans text-[#16243B] dark:text-[#E9EFF6] focus:outline-none focus:ring-2 focus:ring-[#4F6A85]/40"
            />
          </div>
        )}

        {/* Bottom Bar */}
        <div className="pt-3 border-t border-[#EBE5DA] dark:border-[#21324B] flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 flex-wrap">
            {categories.map((cat) => (
              <button
                type="button"
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1 text-xs rounded-full transition-all font-code cursor-pointer active:scale-95 ${
                  selectedCategory === cat.id
                    ? 'bg-[#16243B] dark:bg-[#DCE6F0] text-[#F7F3EB] dark:text-[#0D1522] font-semibold shadow-xs'
                    : 'text-[#3B526B] dark:text-[#A8BCCD] bg-[#EFEAE0] dark:bg-[#1B2A3E] hover:bg-[#E4DDD0] dark:hover:bg-[#23354E]'
                }`}
              >
                #{cat.label}
              </button>
            ))}

            <button
              type="button"
              onClick={onOpenCategoryManager}
              title="Personalizar títulos de categorías"
              className="p-1.5 text-[#6B8098] hover:text-[#16243B] dark:hover:text-[#E9EFF6] rounded-full hover:bg-[#EFEAE0] dark:hover:bg-[#1B2A3E] transition-colors ml-0.5 active:scale-90 cursor-pointer"
            >
              <Settings2 className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex items-center gap-1 ml-auto">
            <button
              type="button"
              onClick={() => togglePanel('image')}
              title="Añadir imagen"
              className={`p-2 rounded-xl border transition-all active:scale-90 cursor-pointer ${
                activePanel === 'image' || selectedImage
                  ? 'border-[#4F6A85] text-[#16243B] dark:text-[#E9EFF6] bg-[#E3EBF3] dark:bg-[#22354E]'
                  : 'border-transparent text-[#5B7692] hover:text-[#16243B] dark:text-[#8FA8C3] dark:hover:text-[#E9EFF6] hover:bg-[#EFEAE0] dark:hover:bg-[#1B2A3E]'
              }`}
            >
              <ImageIcon className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => togglePanel('video')}
              title="Añadir video (YouTube o MP4 autoplay)"
              className={`p-2 rounded-xl border transition-all active:scale-90 cursor-pointer ${
                activePanel === 'video' || videoUrl
                  ? 'border-[#4F6A85] text-[#16243B] dark:text-[#E9EFF6] bg-[#E3EBF3] dark:bg-[#22354E]'
                  : 'border-transparent text-[#5B7692] hover:text-[#16243B] dark:text-[#8FA8C3] dark:hover:text-[#E9EFF6] hover:bg-[#EFEAE0] dark:hover:bg-[#1B2A3E]'
              }`}
            >
              <Video className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => togglePanel('link')}
              title="Añadir enlace complemento (TikTok, Instagram, etc.)"
              className={`p-2 rounded-xl border transition-all active:scale-90 cursor-pointer ${
                activePanel === 'link' || linkUrl
                  ? 'border-[#4F6A85] text-[#16243B] dark:text-[#E9EFF6] bg-[#E3EBF3] dark:bg-[#22354E]'
                  : 'border-transparent text-[#5B7692] hover:text-[#16243B] dark:text-[#8FA8C3] dark:hover:text-[#E9EFF6] hover:bg-[#EFEAE0] dark:hover:bg-[#1B2A3E]'
              }`}
            >
              <Link2 className="w-4 h-4" />
            </button>

            <button
              type="submit"
              disabled={isUploadingImage || (!content.trim() && !hasAnyAttachment)}
              className="ml-1 flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-[#F7F3EB] dark:text-[#0D1522] bg-[#16243B] dark:bg-[#DCE6F0] hover:opacity-90 rounded-full transition-all shadow-sm active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed font-code cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>POST</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
