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
      <div className="max-w-xl mx-auto rounded-[26px] bg-[#FFFDF9] dark:bg-[#131E2E] border border-[#DFD8CB] dark:border-[#24364F] shadow-[0_12px_40px_-18px_rgba(22,36,59,0.16)] dark:shadow-[0_12px_40px_-18px_rgba(0,0,0,0.72)] overflow-hidden transition-colors">
        {/* Vivid ocean-to-seafoam top ribbon matching WelcomePortal */}
        <div
          aria-hidden="true"
          className="h-1.5 w-full bg-gradient-to-r from-[#102A49] via-[#2274A5] to-[#2B9382]"
        />

        {/* Compact top utility row inside the presentation card */}
        <div className="px-4 sm:px-5 pt-3 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onOpenPortal}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#E8F3F8] dark:bg-[#162C42] border border-[#BDD8E8] dark:border-[#244663] text-[11px] font-code font-semibold text-[#1D5F8A] dark:text-[#82C9E5] hover:bg-[#DAECF5] dark:hover:bg-[#1C3854] transition-all active:scale-95 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Sparkles className="w-3 h-3 text-[#1F7A6B] dark:text-[#7CD5C5]" />
            <span>Portada</span>
          </button>

          <div className="flex items-center gap-1.5 shrink-0">
            <PWAInstallButton tone="calm" />

            {isAdmin && (
              <button
                type="button"
                onClick={onOpenAdminModal}
                title="Modo autor activo"
                className="p-1.5 rounded-xl transition-colors flex items-center gap-1 text-xs cursor-pointer active:scale-95 whitespace-nowrap shrink-0 bg-[#E6EDF4] text-[#16243B] dark:bg-[#1E314A] dark:text-[#D9E4EE] px-2"
              >
                <ShieldCheck className="w-4 h-4 text-[#3A536D] dark:text-[#9BB5CE]" />
                <span className="font-code text-[11px] font-bold hidden sm:inline">admin</span>
              </button>
            )}

            {isAdmin && (
              <button
                type="button"
                onClick={onOpenEditProfile}
                title="Editar foto, nombre y presentación"
                className="p-1.5 text-[#546E89] hover:text-[#16243B] dark:text-[#8FA8C3] dark:hover:text-[#E9EFF6] rounded-xl hover:bg-[#EFEAE0] dark:hover:bg-[#1B2A3E] transition-colors active:scale-95 cursor-pointer"
              >
                <Edit2 className="w-4 h-4" />
              </button>
            )}

            <button
              type="button"
              onClick={onToggleDarkMode}
              title={isDarkMode ? 'Cambiar a modo día' : 'Cambiar a modo noche'}
              aria-label={isDarkMode ? 'Cambiar a modo día' : 'Cambiar a modo noche'}
              className="p-1.5 text-[#546E89] hover:text-[#16243B] dark:text-[#8FA8C3] dark:hover:text-[#E9EFF6] rounded-xl hover:bg-[#EFEAE0] dark:hover:bg-[#1B2A3E] transition-colors active:scale-95 cursor-pointer"
            >
              {isDarkMode ? (
                <Sun className="w-4 h-4 text-[#D9E4EE]" />
              ) : (
                <Moon className="w-4 h-4 text-[#354C67]" />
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
            <div className="w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-2xl p-[3px] bg-gradient-to-br from-[#102A49] via-[#2274A5] to-[#2B9382] shadow-md shadow-[#1D5F8A]/20 transition-transform duration-300 group-hover:scale-105 group-hover:rotate-[-2deg]">
              <img
                src={profile.avatar}
                alt={profile.name}
                referrerPolicy="no-referrer"
                draggable={false}
                className="w-full h-full object-cover rounded-[13px] bg-[#E8E2D7] dark:bg-[#1B2A3E]"
              />
            </div>

            {isAdmin && (
              <div className="absolute inset-0 bg-[#0D1522]/45 rounded-2xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <Camera className="w-4 h-4 text-white drop-shadow" />
              </div>
            )}
          </div>

          <div className="flex-1 min-w-0 space-y-1.5">
            <div className="flex items-baseline gap-2 flex-wrap">
              <h1 className="font-lora text-xl sm:text-2xl font-semibold text-[#0F2340] dark:text-[#EEF4FA] tracking-tight">
                {profile.name}
              </h1>
              <span className="text-xs text-[#1D5F8A] dark:text-[#7AC7E0] font-code font-medium">
                @{profile.handle}
              </span>
            </div>

            <p className="text-xs sm:text-sm text-[#2C455F] dark:text-[#C5D6E6] leading-relaxed font-sans">
              {profile.bio}
            </p>

            {/* Clean unboxed stats row */}
            <div className="pt-1 flex items-center gap-4 text-xs text-[#4C6883] dark:text-[#8FB0C9] font-code tabular-nums">
              <span className="flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-[#1D5F8A] dark:text-[#7AC7E0]" />
                <strong className="text-[#0F2340] dark:text-[#EEF4FA]">{postsCount}</strong>
                <span>posts</span>
              </span>
              <span aria-hidden="true">·</span>
              <span className="flex items-center gap-1.5">
                <Heart className="w-3.5 h-3.5 text-[#1F7A6B] dark:text-[#7CD5C5]" />
                <strong className="text-[#0F2340] dark:text-[#EEF4FA]">{totalLikes}</strong>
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
