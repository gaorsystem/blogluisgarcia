import React from 'react';
import { UserProfile } from '../types/journal';
import { Edit2, Moon, Sun, Shield, ShieldCheck, Terminal, Camera } from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton';

interface ProfileHeaderProps {
  profile: UserProfile;
  onOpenEditProfile: () => void;
  postsCount: number;
  totalLikes: number;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  isAdmin: boolean;
  onOpenAdminModal: () => void;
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
}) => {
  return (
    <div className="pt-4 sm:pt-6 pb-5 px-4 sm:px-6 bg-white dark:bg-[#16161A] border-b border-stone-200/90 dark:border-stone-800 transition-colors shadow-xs">
      <div className="max-w-xl mx-auto flex items-start justify-between gap-4">
        {/* Left: Avatar + Details */}
        <div className="flex items-start gap-3.5 sm:gap-4 flex-1">
          <div
            onClick={isAdmin ? onOpenEditProfile : undefined}
            className={`relative group shrink-0 ${isAdmin ? 'cursor-pointer' : ''}`}
            title={isAdmin ? 'Toca para cambiar foto y presentación' : undefined}
          >
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl overflow-hidden ring-2 ring-orange-400/40 dark:ring-orange-500/30 p-0.5 bg-gradient-to-tr from-orange-400 via-rose-400 to-amber-300">
              <img
                src={profile.avatar}
                alt={profile.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover rounded-[14px]"
              />
            </div>

            {isAdmin && (
              <div className="absolute inset-0 bg-stone-900/30 rounded-2xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <Camera className="w-4 h-4 text-white drop-shadow" />
              </div>
            )}

            <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-emerald-500 border-2 border-white dark:border-stone-900 flex items-center justify-center text-[10px] text-white">
              ⚡
            </div>
          </div>

          <div className="flex-1 min-w-0">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="font-bricolage text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-100 tracking-tight">
                  {profile.name}
                </h1>
                <span className="text-xs text-orange-600 dark:text-orange-400 font-code font-medium bg-orange-50 dark:bg-orange-950/60 px-1.5 py-0.5 rounded-md border border-orange-200/60 dark:border-orange-800/60">
                  @{profile.handle}
                </span>
              </div>

              {/* Bio / Presentation text */}
              <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-300 mt-1.5 leading-relaxed font-sans">
                {profile.bio}
              </p>

              {/* Developer Stats bar with JetBrains Mono */}
              <div className="flex items-center gap-3 text-xs text-stone-500 dark:text-stone-400 mt-2.5 font-code">
                <span className="flex items-center gap-1">
                  <span className="font-bold text-stone-800 dark:text-stone-200">{postsCount}</span>
                  <span className="text-[11px]">posts</span>
                </span>
                <span>·</span>
                <span className="flex items-center gap-1">
                  <span className="font-bold text-rose-600 dark:text-rose-400">{totalLikes}</span>
                  <span className="text-[11px]">likes</span>
                </span>
                <span>·</span>
                <span className="text-[11px] text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                  <Terminal className="w-3 h-3" />
                  <span>pwa online</span>
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: PWA Install + Theme toggle + Admin Trigger */}
        <div className="flex items-center gap-1.5 shrink-0">
          <PWAInstallButton />

          {/* Admin badge / login button */}
          <button
            onClick={onOpenAdminModal}
            title={isAdmin ? 'Modo autor activo' : 'Acceso autor / admin'}
            className={`p-1.5 rounded-xl transition-colors flex items-center gap-1 text-xs cursor-pointer active:scale-95 ${
              isAdmin
                ? 'bg-amber-100 text-amber-900 dark:bg-amber-950/80 dark:text-amber-300 px-2'
                : 'text-stone-400 hover:text-stone-700 dark:hover:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800'
            }`}
          >
            {isAdmin ? <ShieldCheck className="w-4 h-4 text-amber-600" /> : <Shield className="w-4 h-4" />}
            {isAdmin && <span className="font-code text-[11px] font-bold hidden sm:inline">ADMIN</span>}
          </button>

          {/* Edit Profile pencil ONLY if admin */}
          {isAdmin && (
            <button
              onClick={onOpenEditProfile}
              title="Editar foto, nombre y presentación"
              className="p-1.5 text-stone-500 hover:text-orange-600 dark:text-stone-400 dark:hover:text-orange-400 rounded-xl hover:bg-orange-50 dark:hover:bg-stone-800 transition-colors active:scale-95 cursor-pointer"
            >
              <Edit2 className="w-4 h-4" />
            </button>
          )}

          {/* Day / Night Theme Switch */}
          <button
            onClick={onToggleDarkMode}
            title={isDarkMode ? 'Cambiar a modo día' : 'Cambiar a modo noche'}
            className="p-1.5 text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100 rounded-xl hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors active:scale-95 cursor-pointer"
          >
            {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-400" />}
          </button>
        </div>
      </div>
    </div>
  );
};
