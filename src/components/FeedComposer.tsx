import React, { useState, useRef } from 'react';
import {
  Image as ImageIcon,
  Send,
  X,
  Settings2,
  Video,
  Link2,
  Upload,
} from 'lucide-react';
import { BlogCategory, UserProfile } from '../types/journal';
import { PostMediaEmbed } from './PostMediaEmbed';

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
  { url: '/src/assets/images/journal_desk_atmosphere_1798051545574.jpg', label: 'Cuaderno y pluma' },
  { url: '/src/assets/images/reading_sanctuary_corner_1798051546707.jpg', label: 'Rincón de lectura' },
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

  const fileInputRef = useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (categories.length > 0 && !categories.some((c) => c.id === selectedCategory)) {
      setSelectedCategory(categories[0].id);
    }
  }, [categories, selectedCategory]);

  const togglePanel = (panel: AttachmentPanel) => {
    setActivePanel((prev) => (prev === panel ? 'none' : panel));
  };

  const handleImageFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxWidth = 960;
        let { width, height } = img;
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          setSelectedImage(canvas.toDataURL('image/jpeg', 0.84));
          setImageUrlInput('');
        }
      };
      img.src = ev.target?.result as string;
    };
    reader.readAsDataURL(file);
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
    <div className="bg-white dark:bg-[#14141A] border border-[#EAE4DC] dark:border-[#262630] rounded-3xl p-4 sm:p-5 shadow-xs transition-colors">
      <form onSubmit={handlePublish} className="space-y-3">
        <div className="flex gap-3 items-start">
          <div className="w-10 h-10 rounded-2xl overflow-hidden shrink-0 border border-orange-200 dark:border-stone-700 bg-stone-100 ring-2 ring-orange-400/20">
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
              className="w-full bg-transparent text-sm sm:text-base text-[#1A1715] dark:text-[#F4F1EC] placeholder:text-stone-400 dark:placeholder:text-stone-500 focus:outline-none resize-none leading-relaxed font-sans"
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
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-stone-100 dark:bg-[#1E1E26] text-stone-600 dark:text-stone-300 hover:text-rose-500 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                      <span>Quitar imagen</span>
                    </button>
                  )}
                  {videoUrl && (
                    <button
                      type="button"
                      onClick={() => setVideoUrl('')}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-stone-100 dark:bg-[#1E1E26] text-stone-600 dark:text-stone-300 hover:text-rose-500 cursor-pointer"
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
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-stone-100 dark:bg-[#1E1E26] text-stone-600 dark:text-stone-300 hover:text-rose-500 cursor-pointer"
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
          <div className="p-3 rounded-2xl bg-[#FAF7F2] dark:bg-[#1C1C24] border border-[#EAE4DC] dark:border-[#2C2C38] space-y-2.5 text-xs">
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-[#14141A] border border-[#EAE4DC] dark:border-[#2E2E3A] text-stone-800 dark:text-stone-200 font-code font-medium hover:border-orange-400 transition-colors cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5 text-orange-500" />
                <span>Subir foto</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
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
                  }}
                  className={`px-2.5 py-1.5 rounded-xl border font-code transition-colors cursor-pointer ${
                    selectedImage === img.url
                      ? 'border-orange-500 bg-orange-50 dark:bg-orange-950/50 text-orange-700 dark:text-orange-300 font-semibold'
                      : 'border-[#EAE4DC] dark:border-[#2E2E3A] bg-white dark:bg-[#14141A] text-stone-600 dark:text-stone-300'
                  }`}
                >
                  {img.label}
                </button>
              ))}
            </div>
            <input
              type="url"
              value={imageUrlInput}
              onChange={(e) => {
                setImageUrlInput(e.target.value);
                setSelectedImage(e.target.value.trim());
              }}
              placeholder="O pega la URL de una imagen (https://...)"
              className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#14141A] border border-[#EAE4DC] dark:border-[#2E2E3A] text-xs font-code text-[#1A1715] dark:text-[#F4F1EC] focus:outline-none focus:ring-2 focus:ring-orange-500/50"
            />
          </div>
        )}

        {/* VIDEO AUTOPLAY PANEL */}
        {activePanel === 'video' && (
          <div className="p-3 rounded-2xl bg-[#FAF7F2] dark:bg-[#1C1C24] border border-[#EAE4DC] dark:border-[#2C2C38] space-y-1.5 text-xs">
            <label className="block font-code font-medium text-stone-700 dark:text-stone-300">
              URL de video (YouTube, Shorts o MP4 con reproducción automática)
            </label>
            <input
              type="url"
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              placeholder="https://youtube.com/watch?v=... o https://.../video.mp4"
              className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#14141A] border border-[#EAE4DC] dark:border-[#2E2E3A] text-xs font-code text-[#1A1715] dark:text-[#F4F1EC] focus:outline-none focus:ring-2 focus:ring-orange-500/50"
            />
            <p className="text-[11px] text-stone-500 dark:text-stone-400">
              YouTube y MP4 se reproducen automáticamente en silencio y en bucle.
            </p>
          </div>
        )}

        {/* COMPANION SOCIAL LINK PANEL */}
        {activePanel === 'link' && (
          <div className="p-3 rounded-2xl bg-[#FAF7F2] dark:bg-[#1C1C24] border border-[#EAE4DC] dark:border-[#2C2C38] space-y-2 text-xs">
            <label className="block font-code font-medium text-stone-700 dark:text-stone-300">
              Link complemento (TikTok, Instagram, Facebook, Spotify, X...)
            </label>
            <input
              type="url"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              placeholder="https://www.tiktok.com/@usuario/video/..."
              className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#14141A] border border-[#EAE4DC] dark:border-[#2E2E3A] text-xs font-code text-[#1A1715] dark:text-[#F4F1EC] focus:outline-none focus:ring-2 focus:ring-orange-500/50"
            />
            <input
              type="text"
              value={linkLabel}
              onChange={(e) => setLinkLabel(e.target.value)}
              placeholder="Texto del botón (opcional, ej: Ver reel completo)"
              className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#14141A] border border-[#EAE4DC] dark:border-[#2E2E3A] text-xs font-sans text-[#1A1715] dark:text-[#F4F1EC] focus:outline-none focus:ring-2 focus:ring-orange-500/50"
            />
          </div>
        )}

        {/* Bottom Bar: Dynamic Category selectors + media buttons + Publish */}
        <div className="pt-3 border-t border-[#F0EAE2] dark:border-[#23232D] flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 flex-wrap">
            {categories.map((cat) => (
              <button
                type="button"
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1 text-xs rounded-full transition-all font-code cursor-pointer active:scale-95 ${
                  selectedCategory === cat.id
                    ? 'bg-gradient-to-r from-orange-500 to-rose-500 text-white font-semibold shadow-xs'
                    : 'text-stone-600 dark:text-stone-300 bg-stone-100 dark:bg-[#1E1E26] hover:bg-stone-200 dark:hover:bg-[#282834]'
                }`}
              >
                #{cat.label}
              </button>
            ))}

            <button
              type="button"
              onClick={onOpenCategoryManager}
              title="Personalizar títulos de categorías"
              className="p-1.5 text-stone-400 hover:text-orange-600 dark:hover:text-orange-400 rounded-full hover:bg-orange-50 dark:hover:bg-orange-950/40 transition-colors ml-0.5 active:scale-90 cursor-pointer"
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
                  ? 'border-orange-500 text-orange-600 dark:text-orange-400 bg-orange-50 dark:bg-orange-950/40'
                  : 'border-transparent text-stone-500 hover:text-stone-800 dark:text-stone-400 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-[#1E1E26]'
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
                  ? 'border-rose-500 text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40'
                  : 'border-transparent text-stone-500 hover:text-stone-800 dark:text-stone-400 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-[#1E1E26]'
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
                  ? 'border-amber-500 text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40'
                  : 'border-transparent text-stone-500 hover:text-stone-800 dark:text-stone-400 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-[#1E1E26]'
              }`}
            >
              <Link2 className="w-4 h-4" />
            </button>

            <button
              type="submit"
              disabled={!content.trim() && !hasAnyAttachment}
              className="ml-1 flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-gradient-to-r from-orange-500 via-rose-500 to-amber-500 hover:opacity-95 rounded-full transition-all shadow-sm active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed font-code cursor-pointer"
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
