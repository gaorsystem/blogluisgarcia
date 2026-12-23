import React, { useRef } from 'react';
import { UserProfile } from '../types/journal';
import { Edit2, Moon, Sun, ShieldCheck, Sparkles, Camera, BookOpen, Heart } from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton';
import { SocialLinksBar } from './SocialLinksBar';

interface ProfileHeaderProps {
  profile: UserProfile;
  onOpenEditProfile: () => void;
  postsCount: number;
  totalLikes: number;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  isAdmin: boolean;
  onOpenAdminModal: () => void;
  onOpenPortal: () => void;
}

export const ProfileHeader: React.FC<ProfileHeaderProps> = ({
  profile,
  onOpenEditProfile,
  postsCount,
  totalLikes,
  isDarkMode,
  onToggleDarkMode,
  isAdmin,
  onOpenAdminModal,
  onOpenPortal,
}) => {
  const tapCountRef = useRef(0);
  const tapTimerRef = useRef<number | null>(null);

  const handleAvatarClick = () => {
    if (isAdmin) {
      onOpenEditProfile();
      return;
    }

    tapCountRef.current += 1;
    if (tapTimerRef.current) {
      window.clearTimeout(tapTimerRef.current);
    }

    if (tapCountRef.current >= 3) {
      tapCountRef.current = 0;
      onOpenAdminModal();
      return;
    }

    tapTimerRef.current = window.setTimeout(() => {
      tapCountRef.current = 0;
    }, 1200);
  };

  return (
    <header className="pt-4 sm:pt-6 pb-3 px-4">
      <div className="max-w-xl mx-auto rounded-[26px] bg-white dark:bg-[#14141A] border border-[#EAE4DC] dark:border-[#262630] shadow-[0_12px_40px_-18px_rgba(234,88,12,0.16)] dark:shadow-[0_12px_40px_-18px_rgba(0,0,0,0.72)] overflow-hidden transition-colors">
        {/* Warm thin top ribbon matching WelcomePortal */}
        <div
          aria-hidden="true"
          className="h-1 w-full bg-gradient-to-r from-orange-500 via-rose-500 to-amber-400"
        />

        {/* Compact top utility row inside the presentation card */}
        <div className="px-4 sm:px-5 pt-3 flex items-center justify-between gap-2">
          <button
            onClick={onOpenPortal}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-orange-50 dark:bg-orange-950/50 border border-orange-200/70 dark:border-orange-800/70 text-[11px] font-code font-semibold text-orange-700 dark:text-orange-300 hover:bg-orange-100 dark:hover:bg-orange-950/80 transition-all active:scale-95 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Sparkles className="w-3 h-3" />
            <span>Portada</span>
          </button>

          <div className="flex items-center gap-1.5 shrink-0">
            <PWAInstallButton />

            {isAdmin && (
              <button
                onClick={onOpenAdminModal}
                title="Modo autor activo"
                className="p-1.5 rounded-xl transition-colors flex items-center gap-1 text-xs cursor-pointer active:scale-95 whitespace-nowrap shrink-0 bg-amber-100 text-amber-900 dark:bg-amber-950/80 dark:text-amber-300 px-2"
              >
                <ShieldCheck className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <span className="font-code text-[11px] font-bold hidden sm:inline">admin</span>
              </button>
            )}

            {isAdmin && (
              <button
                onClick={onOpenEditProfile}
                title="Editar foto, nombre y presentación"
                className="p-1.5 text-stone-500 hover:text-orange-600 dark:text-stone-400 dark:hover:text-orange-400 rounded-xl hover:bg-orange-50 dark:hover:bg-stone-800 transition-colors active:scale-95 cursor-pointer"
              >
                <Edit2 className="w-4 h-4" />
              </button>
            )}

            <button
              onClick={onToggleDarkMode}
              title={isDarkMode ? 'Cambiar a modo día' : 'Cambiar a modo noche'}
              className="p-1.5 text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100 rounded-xl hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors active:scale-95 cursor-pointer"
            >
              {isDarkMode ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-orange-600" />
              )}
            </button>
          </div>
        </div>

        {/* Main Identity Block */}
        <div className="px-4 sm:px-5 pt-4 pb-5 flex items-start gap-4">
          <div
            onClick={handleAvatarClick}
            className="relative group shrink-0 cursor-pointer select-none"
            title={isAdmin ? 'Cambiar foto y presentación' : profile.name}
          >
            <div className="w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-2xl p-[3px] bg-gradient-to-tr from-orange-500 via-rose-500 to-amber-300 shadow-md shadow-orange-500/15 transition-transform duration-300 group-hover:scale-105 group-hover:rotate-[-2deg]">
              <img
                src={profile.avatar}
                alt={profile.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover rounded-[13px] bg-stone-100 dark:bg-stone-800"
              />
            </div>

            {isAdmin && (
              <div className="absolute inset-0 bg-stone-950/40 rounded-2xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <Camera className="w-4 h-4 text-white drop-shadow" />
              </div>
            )}
          </div>

          <div className="flex-1 min-w-0 space-y-1.5">
            <div className="flex items-baseline gap-2 flex-wrap">
              <h1 className="font-bricolage text-xl sm:text-2xl font-extrabold text-stone-900 dark:text-stone-50 tracking-tight">
                {profile.name}
              </h1>
              <span className="text-xs text-orange-600 dark:text-orange-400 font-code font-medium">
                @{profile.handle}
              </span>
            </div>

            <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-300 leading-relaxed font-sans">
              {profile.bio}
            </p>

            {/* Clean unboxed stats row */}
            <div className="pt-1 flex items-center gap-4 text-xs text-stone-500 dark:text-stone-400 font-code tabular-nums">
              <span className="flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-orange-500" />
                <strong className="text-stone-900 dark:text-stone-100">{postsCount}</strong>
                <span>posts</span>
              </span>
              <span aria-hidden="true">·</span>
              <span className="flex items-center gap-1.5">
                <Heart className="w-3.5 h-3.5 text-rose-500" />
                <strong className="text-stone-900 dark:text-stone-100">{totalLikes}</strong>
                <span>likes</span>
              </span>
            </div>

            <div className="pt-1.5">
              <SocialLinksBar socials={profile.socials} />
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
