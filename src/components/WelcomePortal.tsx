import React, { useState, useRef } from 'react';
import {
  ArrowRight,
  RotateCw,
  Moon,
  Sun,
  Terminal,
} from 'lucide-react';
import { UserProfile, BlogCategory } from '../types/journal';
import { PWAInstallButton } from './PWAInstallButton';
import { SocialLinksBar } from './SocialLinksBar';

interface WelcomePortalProps {
  profile: UserProfile;
  categories: BlogCategory[];
  postsCount: number;
  totalLikes: number;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  onEnter: (category?: string) => void;
  onOpenAdminModal: () => void;
  onReplayIntro?: () => void;
}

const PORTAL_IMAGE = '/src/assets/images/rain_window_calm_1798058301105.jpg';

export const WelcomePortal: React.FC<WelcomePortalProps> = ({
  profile,
  categories,
  isDarkMode,
  onToggleDarkMode,
  onEnter,
  onOpenAdminModal,
  onReplayIntro,
}) => {
  const [isFlipped, setIsFlipped] = useState(false);
  const [isExiting, setIsExiting] = useState(false);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0, glareX: 50, glareY: 50, active: false });

  const cardWrapRef = useRef<HTMLDivElement>(null);
  const avatarTapCountRef = useRef(0);
  const avatarTapTimerRef = useRef<number | null>(null);

  const handleAvatarTap = (e: React.MouseEvent) => {
    e.stopPropagation();
    avatarTapCountRef.current += 1;
    if (avatarTapTimerRef.current) {
      window.clearTimeout(avatarTapTimerRef.current);
    }
    if (avatarTapCountRef.current >= 3) {
      avatarTapCountRef.current = 0;
      onOpenAdminModal();
      return;
    }
    avatarTapTimerRef.current = window.setTimeout(() => {
      avatarTapCountRef.current = 0;
    }, 1200);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardWrapRef.current) return;
    const rect = cardWrapRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    const rotateY = (px - 0.5) * 12;
    const rotateX = (0.5 - py) * 12;

    setTilt({
      rotateX,
      rotateY,
      glareX: px * 100,
      glareY: py * 100,
      active: true,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rotateX: 0, rotateY: 0, glareX: 50, glareY: 50, active: false });
  };

  const triggerEnter = (category?: string) => {
    setIsExiting(true);
    window.setTimeout(() => {
      onEnter(category);
    }, 340);
  };

  return (
    <div
      className={`fixed inset-0 z-50 min-h-[100dvh] w-full overflow-y-auto overflow-x-hidden bg-calm-canvas text-[#0F2340] dark:text-[#EEF4FA] flex flex-col justify-between transition-colors ${
        isExiting ? 'animate-portal-exit pointer-events-none' : ''
      }`}
    >
      {/* Luminous rain-clearing ambient orbs */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        <div className="animate-orb-a absolute -top-28 -left-24 h-80 w-80 sm:h-[26rem] sm:w-[26rem] rounded-full bg-gradient-to-br from-[#64B5D6]/40 via-[#9ED2E6]/28 to-transparent dark:from-[#1E6A98]/35 dark:via-[#143D5C]/25 dark:to-transparent blur-3xl" />
        <div className="animate-orb-b absolute -bottom-28 -right-24 h-80 w-80 sm:h-[26rem] sm:w-[26rem] rounded-full bg-gradient-to-tl from-[#55B3A4]/35 via-[#A6DDD4]/25 to-transparent dark:from-[#1E756B]/32 dark:via-[#123D3B]/22 dark:to-transparent blur-3xl" />
      </div>

      {/* Top Portal Bar */}
      <div className="relative z-10 w-full max-w-4xl mx-auto px-4 sm:px-6 pt-5 pb-2 flex items-center justify-between gap-3">
        {onReplayIntro ? (
          <button
            type="button"
            onClick={onReplayIntro}
            title="Ver intro"
            className="flex items-center gap-2 font-code text-xs font-medium text-[#354C67] dark:text-[#A8BCCD] hover:text-[#16243B] dark:hover:text-[#E9EFF6] transition-colors whitespace-nowrap shrink-0 cursor-pointer active:scale-95"
          >
            <Terminal className="w-4 h-4 text-[#56718D] dark:text-[#7E9BB8]" />
            <span>{profile.handle}.blog</span>
          </button>
        ) : (
          <div className="flex items-center gap-2 font-code text-xs font-medium text-[#354C67] dark:text-[#A8BCCD] whitespace-nowrap shrink-0">
            <Terminal className="w-4 h-4 text-[#56718D] dark:text-[#7E9BB8]" />
            <span>{profile.handle}.blog</span>
          </div>
        )}

        <div className="flex items-center gap-2 shrink-0">
          <PWAInstallButton tone="calm" />
          <button
            type="button"
            onClick={onToggleDarkMode}
            title={isDarkMode ? 'Modo día' : 'Modo nocturno'}
            aria-label={isDarkMode ? 'Modo día' : 'Modo nocturno'}
            className="p-2 rounded-xl bg-[#FFFDF9]/90 dark:bg-[#131E2E]/90 border border-[#DDD6C9] dark:border-[#263852] text-[#354C67] dark:text-[#A8BCCD] hover:border-[#6F8AA3] dark:hover:border-[#5D7A96] transition-colors cursor-pointer active:scale-95"
          >
            {isDarkMode ? (
              <Sun className="w-4 h-4 text-[#D9E4EE]" />
            ) : (
              <Moon className="w-4 h-4 text-[#354C67]" />
            )}
          </button>
        </div>
      </div>

      {/* Center Stage: Interactive 3D Tilting & Flippable Presentation Card */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 py-6 sm:py-10 w-full">
        <div
          className={`w-full max-w-[420px] min-w-0 perspective-1200 animate-card-enter ${
            !tilt.active && !isFlipped ? 'animate-card-float' : ''
          }`}
        >
          <div
            ref={cardWrapRef}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            style={{
              transform: `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
              transition: tilt.active
                ? 'transform 0.08s linear'
                : 'transform 0.55s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
            className="preserve-3d w-full"
          >
            {/* Flip Wrapper */}
            <div
              style={{
                transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
                transition: 'transform 0.7s cubic-bezier(0.16, 1, 0.3, 1)',
              }}
              className="preserve-3d relative w-full grid"
            >
              {/* FRONT FACE */}
              <section
                aria-label="Portada — Adentro escampa"
                className="backface-hidden col-start-1 row-start-1 relative rounded-[28px] bg-[#FFFDF9]/95 dark:bg-[#131E2E]/95 backdrop-blur-xl border border-[#DFD8CB] dark:border-[#24364F] shadow-[0_22px_60px_-22px_rgba(22,36,59,0.22)] dark:shadow-[0_24px_70px_-22px_rgba(0,0,0,0.75)] px-5 py-7 sm:p-8 overflow-hidden w-full min-w-0"
              >
                {/* Specular subtle cool light overlay following pointer */}
                {tilt.active && !isFlipped && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-[28px]"
                    style={{
                      background: `radial-gradient(circle at ${tilt.glareX}% ${tilt.glareY}%, rgba(255,255,255,0.45), transparent 55%)`,
                      opacity: isDarkMode ? 0.09 : 0.45,
                    }}
                  />
                )}

                {/* Vivid ocean-to-seafoam top ribbon */}
                <div
                  aria-hidden="true"
                  className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#102A49] via-[#2274A5] to-[#2B9382]"
                />

                <div className="relative z-10 flex flex-col items-center text-center space-y-5 pt-1 min-w-0">
                  {/* 3. Lema superior con cursor parpadeando */}
                  <div className="font-code text-xs text-[#1D5F8A] dark:text-[#82C9E5] flex items-center justify-center max-w-full tracking-tight font-medium">
                    <span>$ adentro --escampa</span>
                    <span
                      aria-hidden="true"
                      className="inline-block w-[6px] h-3.5 bg-[#1F7A6B] dark:bg-[#7CD5C5] ml-1 animate-caret rounded-[1px] shrink-0"
                    />
                  </div>

                  {/* Profile photo synced in real time (falls back to rain-on-window image) */}
                  <div className="relative">
                    <div
                      aria-hidden="true"
                      className="absolute -inset-2 rounded-[30px] bg-gradient-to-br from-[#2274A5]/25 via-[#2B9382]/20 to-transparent blur-xl pointer-events-none"
                    />
                    <div
                      onClick={handleAvatarTap}
                      className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-[24px] p-[3px] bg-gradient-to-br from-[#102A49] via-[#2274A5] to-[#2B9382] shadow-lg shadow-[#1D5F8A]/22 dark:shadow-black/50 cursor-pointer select-none transition-transform duration-300 hover:scale-[1.05]"
                    >
                      <img
                        src={profile.avatar || PORTAL_IMAGE}
                        alt={profile.name}
                        referrerPolicy="no-referrer"
                        draggable={false}
                        className="w-full h-full object-cover rounded-[21px] bg-[#E8E2D7] dark:bg-[#1B2A3E]"
                      />
                    </div>
                  </div>

                  {/* 1 & 2. Título principal (Lora) + autor + línea de código */}
                  <div className="space-y-1.5 w-full min-w-0">
                    <h1
                      className="font-lora text-[2rem] sm:text-[2.45rem] font-semibold tracking-tight text-[#0F2340] dark:text-[#EEF4FA] leading-[1.12] break-words"
                      style={{ textWrap: 'balance' }}
                    >
                      Adentro escampa
                    </h1>
                    <p className="font-sans text-sm sm:text-[15px] font-medium text-[#2A4A69] dark:text-[#B5CEE3]">
                      por {profile.name}
                    </p>
                    <p className="font-code text-[11px] sm:text-xs text-[#1D5F8A] dark:text-[#7BC1DD] pt-0.5 break-words">
                      // desarrollador que también escribe
                    </p>
                  </div>

                  {/* 4. Texto descriptivo legible en sans */}
                  <p className="font-sans text-sm sm:text-[15px] leading-relaxed text-[#2C455F] dark:text-[#C8D9E8] max-w-[32ch] break-words">
                    Pensamientos sencillos para cuando necesitas bajar el ritmo.
                  </p>

                  {/* 5. Botón principal (con gradiente océano y brillo suave) */}
                  <div className="w-full flex flex-col gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={() => triggerEnter('all')}
                      className="cta-ocean btn-shimmer w-full flex items-center justify-center gap-2 py-3.5 px-6 rounded-2xl text-[#F6F2E9] dark:text-[#0B1626] font-sans font-semibold text-sm sm:text-[15px] shadow-lg shadow-[#1C5D88]/25 dark:shadow-[#000]/45 active:scale-[0.98] cursor-pointer"
                    >
                      <span>Leer con calma →</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setIsFlipped(true)}
                      className="w-full flex items-center justify-center gap-2 py-2 px-4 rounded-xl text-xs font-code text-[#546E89] dark:text-[#8FA8C3] hover:text-[#16243B] dark:hover:text-[#E9EFF6] hover:bg-[#EFEAE0] dark:hover:bg-[#1B2A3E] transition-colors cursor-pointer"
                    >
                      <RotateCw className="w-3.5 h-3.5 shrink-0" />
                      <span>Ver temas</span>
                    </button>
                  </div>
                </div>
              </section>

              {/* BACK FACE */}
              <section
                aria-label="Explorar por tema"
                className="backface-hidden rotate-y-180 col-start-1 row-start-1 relative rounded-[28px] bg-[#FFFDF9]/95 dark:bg-[#131E2E]/95 backdrop-blur-xl border border-[#DFD8CB] dark:border-[#24364F] shadow-[0_22px_60px_-22px_rgba(22,36,59,0.22)] dark:shadow-[0_24px_70px_-22px_rgba(0,0,0,0.75)] px-5 py-7 sm:p-8 flex flex-col justify-between overflow-hidden w-full min-w-0"
              >
                <div
                  aria-hidden="true"
                  className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#2B9382] via-[#2274A5] to-[#102A49]"
                />

                <div className="space-y-5 pt-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-code text-xs font-semibold text-[#1D5F8A] dark:text-[#82C9E5]">
                      explorar por tema
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsFlipped(false)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-code text-[#2C455F] dark:text-[#B5CEE3] hover:bg-[#E6F1F7] dark:hover:bg-[#1B2F47] transition-colors cursor-pointer"
                    >
                      <RotateCw className="w-3 h-3" />
                      <span>Frente</span>
                    </button>
                  </div>

                  {/* Quiet Quote Block with luminous border */}
                  <div className="rounded-2xl bg-gradient-to-br from-[#EEF6FA] via-[#F4F1EA] to-[#EAF5F2] dark:from-[#162A42] dark:via-[#152438] dark:to-[#132E34] border border-[#C7DCE8] dark:border-[#24445F] p-4 space-y-1.5">
                    <p className="font-lora text-base sm:text-lg font-medium text-[#0F2340] dark:text-[#EEF4FA] leading-snug">
                      "Leer y escribir despacio también es una forma de cuidarse."
                    </p>
                    <p className="font-code text-[11px] text-[#1D5F8A] dark:text-[#82C9E5]">
                      — {profile.name}
                    </p>
                  </div>

                  {/* Direct Category Portal Shortcuts */}
                  <div className="grid grid-cols-2 gap-2.5">
                    {categories.map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => triggerEnter(cat.id)}
                        className="group flex items-center justify-between gap-2 px-3 py-3 rounded-2xl bg-[#F4F7F9] dark:bg-[#17283D] border border-[#D4E1EA] dark:border-[#253D5A] hover:border-[#2274A5] dark:hover:border-[#64B5D6] hover:bg-[#E8F3F8] dark:hover:bg-[#1E3550] text-left transition-all active:scale-95 cursor-pointer min-w-0"
                      >
                        <span className="font-code text-xs font-medium text-[#0F2340] dark:text-[#EEF4FA] truncate">
                          #{cat.label.toLowerCase()}
                        </span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#1D5F8A] dark:text-[#7AC7E0] group-hover:translate-x-0.5 transition-all shrink-0" />
                      </button>
                    ))}
                  </div>

                  <SocialLinksBar socials={profile.socials} compact />
                </div>

                <div className="pt-5 mt-5 border-t border-[#E4DDD1] dark:border-[#24364F]">
                  <button
                    type="button"
                    onClick={() => triggerEnter('all')}
                    className="cta-ocean btn-shimmer w-full flex items-center justify-center gap-2 py-3 px-5 rounded-2xl text-[#F6F2E9] dark:text-[#0B1626] font-sans font-semibold text-sm shadow-md shadow-[#1C5D88]/20 active:scale-[0.98] cursor-pointer"
                  >
                    <span>Ver todas las publicaciones</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </section>
            </div>
          </div>
        </div>
      </main>

      {/* 10. Pie de página */}
      <footer className="relative z-10 pb-6 pt-2 px-4 text-center font-code text-xs text-[#546E89] dark:text-[#86A0BA]">
        status: escampando ☔
      </footer>
    </div>
  );
};
