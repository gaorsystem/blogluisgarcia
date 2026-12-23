import React, { useState, useRef, useEffect } from 'react';
import { X, Camera, Save, User, AlertCircle, Share2, Loader2 } from 'lucide-react';
import { UserProfile, SocialLinks } from '../types/journal';
import { uploadMediaImage } from '../lib/supabase';

interface EditProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: UserProfile;
  onSaveProfile: (updated: UserProfile) => Promise<{ ok: boolean; error?: string }> | void;
}

const PRESET_AVATARS = [
  { url: '/src/assets/images/rain_window_calm_1798058301105.jpg', label: 'Lluvia en ventana' },
  { url: '/src/assets/images/author_profile_avatar_1798051975080.jpg', label: 'Retrato' },
  { url: '/src/assets/images/reading_sanctuary_corner_1798051546707.jpg', label: 'Biblioteca' },
];

const SOCIAL_FIELDS: { key: keyof SocialLinks; label: string; placeholder: string }[] = [
  { key: 'whatsapp', label: 'WhatsApp', placeholder: '+51 999 888 777 o link wa.me' },
  { key: 'instagram', label: 'Instagram', placeholder: 'https://instagram.com/tuusuario' },
  { key: 'tiktok', label: 'TikTok', placeholder: 'https://tiktok.com/@tuusuario' },
  { key: 'youtube', label: 'YouTube', placeholder: 'https://youtube.com/@tucanal' },
  { key: 'x', label: 'X / Twitter', placeholder: 'https://x.com/tuusuario' },
  { key: 'linkedin', label: 'LinkedIn', placeholder: 'https://linkedin.com/in/tuperfil' },
  { key: 'github', label: 'GitHub', placeholder: 'https://github.com/tuusuario' },
  { key: 'website', label: 'Sitio web', placeholder: 'https://tusitio.com' },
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
  const [socials, setSocials] = useState<SocialLinks>(profile.socials || {});
  const [showSocials, setShowSocials] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setName(profile.name);
      setHandle(profile.handle);
      setBio(profile.bio);
      setAvatar(profile.avatar);
      setSocials(profile.socials || {});
      setErrorMsg('');
    }
  }, [isOpen, profile]);

  if (!isOpen) return null;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setErrorMsg('');
    setIsUploadingAvatar(true);
    try {
      const { url } = await uploadMediaImage(file, 'avatars');
      setAvatar(url);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Por favor selecciona un archivo de imagen (JPG, PNG, WEBP o GIF).'
      );
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  const handleSocialChange = (key: keyof SocialLinks, value: string) => {
    setSocials((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMsg('El nombre no puede estar vacío.');
      return;
    }

    const cleanedSocials: SocialLinks = {};
    SOCIAL_FIELDS.forEach(({ key }) => {
      const val = socials[key]?.trim();
      if (val) cleanedSocials[key] = val;
    });

    setErrorMsg('');
    setIsSaving(true);
    try {
      const result = await onSaveProfile({
        name: name.trim(),
        handle: handle.trim().replace(/^@/, '') || 'luisgarcia',
        bio: bio.trim(),
        avatar: avatar || profile.avatar,
        socials: cleanedSocials,
      });
      if (result && !result.ok) {
        setErrorMsg(
          result.error || 'No se pudo guardar el perfil en Supabase. Revisa las tablas y políticas RLS.'
        );
        return;
      }
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'No se pudo guardar el perfil.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[#0D1522]/65 backdrop-blur-xs p-4 flex items-center justify-center">
      <div className="w-full max-w-md max-h-[90vh] overflow-y-auto bg-[#FFFDF9] dark:bg-[#131E2E] border border-[#DFD8CB] dark:border-[#24364F] rounded-3xl shadow-xl p-5 sm:p-6 space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#EBE5DA] dark:border-[#21324B] pb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-[#EDF2F6] dark:bg-[#1A293D] text-[#2C425B] dark:text-[#C5D5E6]">
              <User className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#16243B] dark:text-[#EDF2F7] font-lora">
                Editar Perfil & Redes
              </h2>
              <p className="text-xs text-[#546E89] dark:text-[#8FA8C3] font-code">
                Foto, bio, WhatsApp y redes sociales
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-[#6B8098] hover:text-[#16243B] dark:hover:text-[#E9EFF6] rounded-lg cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          {/* Avatar Upload Preview */}
          <div className="flex items-center gap-4 p-3 rounded-2xl bg-[#F7F3EB] dark:bg-[#19273B] border border-[#DFD8CB] dark:border-[#273B56]">
            <div className="relative group shrink-0">
              <div className="w-16 h-16 rounded-2xl overflow-hidden p-0.5 bg-gradient-to-br from-[#3B5570] via-[#7A94AE] to-[#C8D4E0]">
                <img
                  src={avatar}
                  alt={name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover rounded-[14px]"
                />
              </div>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                title="Subir foto desde tu dispositivo"
                className="absolute inset-0 bg-[#0D1522]/45 text-white rounded-2xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
              >
                <Camera className="w-5 h-5 drop-shadow" />
              </button>
            </div>

            <div className="flex-1 space-y-1">
              <div className="text-xs font-bold text-[#16243B] dark:text-[#E9EFF6] font-sans">
                Foto de perfil
              </div>
              <p className="text-[11px] text-[#546E89] dark:text-[#8FA8C3]">
                Sube una imagen desde tu móvil o PC
              </p>
              <button
                type="button"
                disabled={isUploadingAvatar}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold text-[#2C425B] dark:text-[#C5D5E6] bg-[#EDF2F6] dark:bg-[#1A293D] border border-[#CDD9E5] dark:border-[#2A3F5B] rounded-lg hover:bg-[#E1E9F1] dark:hover:bg-[#22354E] transition-colors cursor-pointer active:scale-95 disabled:opacity-60 disabled:cursor-wait"
              >
                {isUploadingAvatar ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Camera className="w-3.5 h-3.5" />
                )}
                <span>{isUploadingAvatar ? 'Subiendo...' : 'Subir foto nueva'}</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>
          </div>

          {/* Preset Avatars Selector */}
          <div className="space-y-1.5">
            <span className="text-[11px] font-code text-[#546E89] dark:text-[#8FA8C3]">
              O elige un avatar sugerido:
            </span>
            <div className="flex items-center gap-2">
              {PRESET_AVATARS.map((av, idx) => (
                <button
                  type="button"
                  key={idx}
                  onClick={() => setAvatar(av.url)}
                  className={`w-10 h-10 rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                    avatar === av.url
                      ? 'border-[#3B5570] dark:border-[#93ABC4] scale-105 shadow-xs'
                      : 'border-[#DFD8CB] dark:border-[#273B56] opacity-65 hover:opacity-100'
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
              <label className="block text-xs font-semibold text-[#334861] dark:text-[#B5C6D8] mb-1">
                Nombre de autor:
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Luis Garcia"
                className="w-full text-xs sm:text-sm px-3.5 py-2 bg-[#F7F3EB] dark:bg-[#19273B] border border-[#DFD8CB] dark:border-[#273B56] rounded-xl text-[#16243B] dark:text-[#E9EFF6] focus:outline-none focus:ring-2 focus:ring-[#4F6A85] font-sans"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#334861] dark:text-[#B5C6D8] mb-1">
                Usuario / Handle:
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-[#6B8098] font-code">
                  @
                </span>
                <input
                  type="text"
                  value={handle}
                  onChange={(e) => setHandle(e.target.value)}
                  placeholder="luisgarcia"
                  className="w-full text-xs sm:text-sm pl-7 pr-3 py-2 bg-[#F7F3EB] dark:bg-[#19273B] border border-[#DFD8CB] dark:border-[#273B56] rounded-xl text-[#16243B] dark:text-[#E9EFF6] focus:outline-none focus:ring-2 focus:ring-[#4F6A85] font-code"
                />
              </div>
            </div>
          </div>

          {/* Bio / Presentation text */}
          <div>
            <label className="block text-xs font-semibold text-[#334861] dark:text-[#B5C6D8] mb-1">
              Presentación / Biografía:
            </label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Escribe tu presentación..."
              className="w-full text-xs sm:text-sm p-3 bg-[#F7F3EB] dark:bg-[#19273B] border border-[#DFD8CB] dark:border-[#273B56] rounded-xl text-[#16243B] dark:text-[#E9EFF6] focus:outline-none focus:ring-2 focus:ring-[#4F6A85] font-sans leading-relaxed resize-none"
            />
          </div>

          {/* Toggleable Social Networks & WhatsApp Section */}
          <div className="border border-[#DFD8CB] dark:border-[#24364F] rounded-2xl overflow-hidden">
            <button
              type="button"
              onClick={() => setShowSocials((prev) => !prev)}
              className="w-full flex items-center justify-between px-3.5 py-2.5 bg-[#F7F3EB] dark:bg-[#19273B] text-xs font-code font-semibold text-[#16243B] dark:text-[#E9EFF6] cursor-pointer hover:bg-[#EDF2F6] dark:hover:bg-[#21334B] transition-colors"
            >
              <span className="inline-flex items-center gap-2">
                <Share2 className="w-3.5 h-3.5 text-[#4F6A85] dark:text-[#93ABC4]" />
                <span>Redes sociales y WhatsApp</span>
              </span>
              <span className="text-[11px] text-[#4F6A85] dark:text-[#8FA8C3]">
                {showSocials ? 'Ocultar' : 'Editar'}
              </span>
            </button>

            {showSocials && (
              <div className="p-3.5 space-y-2.5 bg-[#FFFDF9] dark:bg-[#131E2E] border-t border-[#DFD8CB] dark:border-[#24364F]">
                <p className="text-[11px] text-[#546E89] dark:text-[#8FA8C3] font-sans">
                  Deja en blanco las que no quieras mostrar en tu perfil.
                </p>
                <div className="grid grid-cols-1 gap-2.5">
                  {SOCIAL_FIELDS.map(({ key, label, placeholder }) => (
                    <div key={key} className="space-y-1">
                      <label className="text-[11px] font-code font-medium text-[#334861] dark:text-[#B5C6D8]">
                        {label}
                      </label>
                      <input
                        type="text"
                        value={socials[key] || ''}
                        onChange={(e) => handleSocialChange(key, e.target.value)}
                        placeholder={placeholder}
                        className="w-full text-xs px-3 py-2 bg-[#F7F3EB] dark:bg-[#19273B] border border-[#DFD8CB] dark:border-[#273B56] rounded-xl text-[#16243B] dark:text-[#E9EFF6] focus:outline-none focus:ring-2 focus:ring-[#4F6A85] font-code placeholder:text-[#7B8FA6]"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {errorMsg && (
            <div className="text-xs text-[#2C425B] dark:text-[#D9E4EE] bg-[#EDF2F6] dark:bg-[#1A293D] border border-[#CBD8E4] dark:border-[#2A405C] p-2.5 rounded-xl flex items-center gap-1.5 font-medium">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Footer buttons */}
          <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#EBE5DA] dark:border-[#21324B]">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 text-xs text-[#546E89] hover:text-[#16243B] dark:hover:text-[#E9EFF6] cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isUploadingAvatar || isSaving}
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-[#F7F3EB] dark:text-[#0D1522] bg-[#16243B] dark:bg-[#DCE6F0] hover:opacity-90 rounded-xl transition-opacity shadow-sm active:scale-95 cursor-pointer font-code disabled:opacity-50 disabled:cursor-wait"
            >
              {isSaving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
              <span>{isSaving ? 'Guardando...' : 'Guardar Perfil'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
