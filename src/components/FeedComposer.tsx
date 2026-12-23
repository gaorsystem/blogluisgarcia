import React, { useState } from 'react';
import { Image as ImageIcon, Send, X, Settings2, Sparkles, Code2 } from 'lucide-react';
import { BlogCategory, UserProfile } from '../types/journal';

interface FeedComposerProps {
  profile: UserProfile;
  categories: BlogCategory[];
  onPublish: (content: string, category: string, image?: string, tags?: string[]) => void;
  onOpenCategoryManager: () => void;
}

const PRESET_IMAGES = [
  { url: '/src/assets/images/journal_desk_atmosphere_1798051545574.jpg', label: 'Cuaderno y pluma' },
  { url: '/src/assets/images/reading_sanctuary_corner_1798051546707.jpg', label: 'Rincón de lectura' },
];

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
  const [showImagePicker, setShowImagePicker] = useState(false);
  const [tagInput, setTagInput] = useState('');

  React.useEffect(() => {
    if (categories.length > 0 && !categories.some((c) => c.id === selectedCategory)) {
      setSelectedCategory(categories[0].id);
    }
  }, [categories, selectedCategory]);

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    const tags = tagInput
      .split(',')
      .map((t) => t.trim().replace(/^#/, ''))
      .filter(Boolean);

    onPublish(content.trim(), selectedCategory, selectedImage || undefined, tags);
    setContent('');
    setSelectedImage('');
    setTagInput('');
    setShowImagePicker(false);
  };

  return (
    <div className="bg-white dark:bg-[#16161A] border border-stone-200/90 dark:border-stone-800 rounded-3xl p-4 sm:p-5 shadow-xs transition-colors">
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

          <div className="flex-1 min-w-0">
            <textarea
              rows={3}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="¿Qué estás pensando, programando o reflexionando hoy? Escribe aquí..."
              className="w-full bg-transparent text-sm sm:text-base text-stone-900 dark:text-stone-100 placeholder:text-stone-400 dark:placeholder:text-stone-500 focus:outline-none resize-none leading-relaxed font-sans"
            />

            {/* Selected Image Preview if attached */}
            {selectedImage && (
              <div className="relative mt-2 mb-2 rounded-2xl overflow-hidden border border-stone-200 dark:border-stone-700 max-h-48 group">
                <img
                  src={selectedImage}
                  alt="Imagen adjunta"
                  referrerPolicy="no-referrer"
                  className="w-full h-48 object-cover"
                />
                <button
                  type="button"
                  onClick={() => setSelectedImage('')}
                  className="absolute top-2 right-2 p-1.5 bg-stone-900/80 text-white rounded-full hover:bg-stone-900 transition-colors active:scale-90"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Image Picker Dropdown */}
        {showImagePicker && (
          <div className="pt-2 pb-1 border-t border-stone-100 dark:border-stone-800 flex items-center gap-2 flex-wrap text-xs font-code">
            <span className="text-stone-500 text-xs">Foto:</span>
            {PRESET_IMAGES.map((img, i) => (
              <button
                type="button"
                key={i}
                onClick={() => {
                  setSelectedImage(img.url);
                  setShowImagePicker(false);
                }}
                className={`px-3 py-1 rounded-xl border text-xs transition-all active:scale-95 ${
                  selectedImage === img.url
                    ? 'border-orange-500 bg-orange-50 text-orange-950 dark:bg-orange-950/60 dark:text-orange-200 font-bold'
                    : 'border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-300'
                }`}
              >
                {img.label}
              </button>
            ))}
          </div>
        )}

        {/* Bottom Bar: Dynamic Category selectors + image attach + Publish button */}
        <div className="pt-3 border-t border-stone-100 dark:border-stone-800/80 flex items-center justify-between gap-2 flex-wrap">
          {/* Dynamic Category Chips */}
          <div className="flex items-center gap-1.5 flex-wrap">
            {categories.map((cat) => (
              <button
                type="button"
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1 text-xs rounded-full transition-all font-code cursor-pointer active:scale-95 ${
                  selectedCategory === cat.id
                    ? 'bg-gradient-to-r from-orange-500 to-rose-500 text-white font-semibold shadow-xs'
                    : 'text-stone-600 dark:text-stone-400 bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700'
                }`}
              >
                #{cat.label}
              </button>
            ))}

            <button
              type="button"
              onClick={onOpenCategoryManager}
              title="Personalizar títulos de categorías"
              className="p-1.5 text-stone-400 hover:text-orange-600 dark:hover:text-orange-400 rounded-full hover:bg-orange-50 dark:hover:bg-orange-950/40 transition-colors ml-0.5 active:scale-90"
            >
              <Settings2 className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex items-center gap-2 ml-auto">
            {/* Image Toggle */}
            <button
              type="button"
              onClick={() => setShowImagePicker(!showImagePicker)}
              title="Añadir una imagen"
              className={`p-2 rounded-xl border transition-all active:scale-90 ${
                selectedImage
                  ? 'border-orange-500 text-orange-600 dark:text-orange-400 bg-orange-50 dark:bg-orange-950/40'
                  : 'border-transparent text-stone-500 hover:text-stone-800 dark:text-stone-400 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800'
              }`}
            >
              <ImageIcon className="w-4 h-4" />
            </button>

            {/* Publish Button */}
            <button
              type="submit"
              disabled={!content.trim()}
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-gradient-to-r from-orange-500 via-rose-500 to-amber-500 hover:opacity-95 rounded-full transition-all shadow-sm active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed font-code"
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
