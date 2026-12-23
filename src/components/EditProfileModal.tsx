import React, { useState, useRef } from 'react';
import { X, Camera, Save, User, Check, AlertCircle } from 'lucide-react';
import { UserProfile } from '../types/journal';

interface EditProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: UserProfile;
  onSaveProfile: (updated: UserProfile) => void;
}

const PRESET_AVATARS = [
  { url: '/src/assets/images/author_profile_avatar_1798051975080.jpg', label: 'Retrato cálido' },
  { url: '/src/assets/images/journal_desk_atmosphere_1798051545574.jpg', label: 'Tinta y pluma' },
  { url: '/src/assets/images/reading_sanctuary_corner_1798051546707.jpg', label: 'Biblioteca' },
];

export const EditProfileModal: React.FC<EditProfileModalProps> = ({
  isOpen,
  onClose,
  profile,
  onSaveProfile,
}) => {
  const [name, setName] = useState(profile.name);
  const [handle, setHandle] = useState(profile.handle);
  const [bio, setBio] = useState(profile.bio);
  const [avatar, setAvatar] = useState(profile.avatar);
  const [errorMsg, setErrorMsg] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  // Handle native photo upload from mobile phone camera/gallery or desktop
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setErrorMsg('Por favor selecciona un archivo de imagen (PNG, JPG, WEBP).');
      return;
    }

    // Read and compress image via canvas to keep it lightweight in localStorage (<200KB)
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxDim = 320; // Perfect high-DPI avatar size
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > maxDim) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          }
        } else {
          if (height > maxDim) {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.88);
          setAvatar(dataUrl);
          setErrorMsg('');
        }
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMsg('El nombre no puede estar vacío.');
      return;
    }

    onSaveProfile({
      name: name.trim(),
      handle: handle.trim().replace(/^@/, '') || 'luis',
      bio: bio.trim(),
      avatar: avatar || profile.avatar,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-950/60 backdrop-blur-xs p-4 flex items-center justify-center">
      <div className="w-full max-w-md bg-white dark:bg-[#16161A] border border-stone-200 dark:border-stone-800 rounded-3xl shadow-xl p-5 sm:p-6 space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-stone-100 dark:border-stone-800 pb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-orange-50 dark:bg-orange-950/40 text-orange-600 dark:text-orange-400">
              <User className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-stone-900 dark:text-stone-100 font-bricolage">
                Editar Perfil & Foto de Autor
              </h2>
              <p className="text-xs text-stone-500 font-code">
                Personaliza tu nombre, presentación y foto
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 rounded-lg cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          {/* Avatar Upload Preview */}
          <div className="flex items-center gap-4 p-3 rounded-2xl bg-stone-50 dark:bg-[#1E1E26] border border-stone-200/80 dark:border-[#2C2C36]">
            <div className="relative group shrink-0">
              <div className="w-16 h-16 rounded-2xl overflow-hidden ring-2 ring-orange-500/30 p-0.5 bg-gradient-to-tr from-orange-500 to-rose-400">
                <img
                  src={avatar}
                  alt={name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover rounded-[14px]"
                />
              </div>

              {/* Upload trigger overlay button */}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                title="Subir foto desde tu dispositivo"
                className="absolute inset-0 bg-stone-950/40 text-white rounded-2xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
              >
                <Camera className="w-5 h-5 drop-shadow" />
              </button>
            </div>

            <div className="flex-1 space-y-1">
              <div className="text-xs font-bold text-stone-800 dark:text-stone-200 font-sans">
                Foto de perfil
              </div>
              <p className="text-[11px] text-stone-500 dark:text-stone-400">
                Sube una imagen desde tu móvil o computadora
              </p>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold text-orange-700 dark:text-orange-300 bg-orange-100/80 dark:bg-orange-950/60 rounded-lg hover:bg-orange-200/70 transition-colors cursor-pointer active:scale-95"
              >
                <Camera className="w-3.5 h-3.5" />
                <span>Subir foto nueva</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>
          </div>

          {/* Preset Avatars Selector */}
          <div className="space-y-1.5">
            <span className="text-[11px] font-code text-stone-500">O elige un avatar sugerido:</span>
            <div className="flex items-center gap-2">
              {PRESET_AVATARS.map((av, idx) => (
                <button
                  type="button"
                  key={idx}
                  onClick={() => setAvatar(av.url)}
                  className={`w-10 h-10 rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                    avatar === av.url ? 'border-orange-500 scale-105 shadow-xs' : 'border-stone-200 dark:border-stone-700 opacity-60 hover:opacity-100'
                  }`}
                >
                  <img src={av.url} alt={av.label} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          {/* Name & Handle */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1">
                Nombre de autor:
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Luis Garcia"
                className="w-full text-xs sm:text-sm px-3.5 py-2 bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-orange-500 font-sans"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1">
                Usuario / Handle:
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-stone-400 font-code">@</span>
                <input
                  type="text"
                  value={handle}
                  onChange={(e) => setHandle(e.target.value)}
                  placeholder="luisgarcia"
                  className="w-full text-xs sm:text-sm pl-7 pr-3 py-2 bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-orange-500 font-code"
                />
              </div>
            </div>
          </div>

          {/* Bio / Presentation text */}
          <div>
            <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1">
              Presentación / Biografía:
            </label>
            <textarea
              rows={4}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Escribe tu presentación..."
              className="w-full text-xs sm:text-sm p-3 bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-orange-500 font-sans leading-relaxed resize-none"
            />
          </div>

          {errorMsg && (
            <div className="text-xs text-rose-600 bg-rose-50 dark:bg-rose-950/40 p-2.5 rounded-xl flex items-center gap-1.5 font-medium">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Footer buttons */}
          <div className="flex items-center justify-end gap-2 pt-2 border-t border-stone-100 dark:border-stone-800">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 text-xs text-stone-500 hover:text-stone-800 dark:hover:text-stone-200 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-gradient-to-r from-orange-500 to-rose-500 hover:opacity-95 rounded-xl transition-all shadow-sm active:scale-95 cursor-pointer font-code"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Guardar Perfil</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
