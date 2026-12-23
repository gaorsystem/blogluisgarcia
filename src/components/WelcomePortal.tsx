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
      className={`fixed inset-0 z-50 min-h-[100dvh] w-full overflow-y-auto overflow-x-hidden bg-[#F7F3EB] dark:bg-[#0D1522] text-[#16243B] dark:text-[#E9EFF6] bg-calm-dots flex flex-col justify-between transition-colors ${
        isExiting ? 'animate-portal-exit pointer-events-none' : ''
      }`}
    >
      {/* Soft misty slate-blue & cream ambient orbs */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        <div className="animate-orb-a absolute -top-28 -left-24 h-72 w-72 sm:h-96 sm:w-96 rounded-full bg-gradient-to-br from-[#9FB4C9]/35 via-[#C8D6E3]/25 to-[#EAE3D5]/20 dark:from-[#2C4766]/30 dark:via-[#1E314A]/20 dark:to-transparent blur-3xl" />
        <div className="animate-orb-b absolute -bottom-28 -right-24 h-72 w-72 sm:h-96 sm:w-96 rounded-full bg-gradient-to-tl from-[#7E99B4]/30 via-[#B7C7D8]/25 to-[#EDE7DC]/25 dark:from-[#243B55]/30 dark:via-[#1A2B42]/20 dark:to-transparent blur-3xl" />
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

                {/* Calm slate-blue top ribbon */}
                <div
                  aria-hidden="true"
                  className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#2D445E] via-[#6B86A1] to-[#98AEC2]"
                />

                <div className="relative z-10 flex flex-col items-center text-center space-y-5 pt-1 min-w-0">
                  {/* 3. Lema superior con cursor parpadeando */}
                  <div className="font-code text-xs text-[#4F6A85] dark:text-[#8FA8C3] flex items-center justify-center max-w-full tracking-tight">
                    <span>$ adentro --escampa</span>
                    <span
                      aria-hidden="true"
                      className="inline-block w-[6px] h-3.5 bg-[#4F6A85] dark:bg-[#8FA8C3] ml-1 animate-caret rounded-[1px] shrink-0"
                    />
                  </div>

                  {/* Profile photo synced in real time (falls back to rain-on-window image) */}
                  <div className="relative">
                    <div
                      onClick={handleAvatarTap}
                      className="w-24 h-24 sm:w-28 sm:h-28 rounded-[24px] p-1 bg-gradient-to-br from-[#3B5570] via-[#7A94AE] to-[#C8D4E0] shadow-lg shadow-[#16243B]/12 dark:shadow-black/40 cursor-pointer select-none transition-transform duration-300 hover:scale-[1.03]"
                    >
                      <img
                        src={profile.avatar || PORTAL_IMAGE}
                        alt={profile.name}
                        referrerPolicy="no-referrer"
                        draggable={false}
                        className="w-full h-full object-cover rounded-[20px] bg-[#E8E2D7] dark:bg-[#1B2A3E]"
                      />
                    </div>
                  </div>

                  {/* 1 & 2. Título principal (Lora) + autor + línea de código */}
                  <div className="space-y-1.5 w-full min-w-0">
                    <h1
                      className="font-lora text-[2rem] sm:text-[2.45rem] font-semibold tracking-tight text-[#16243B] dark:text-[#EDF2F7] leading-[1.12] break-words"
                      style={{ textWrap: 'balance' }}
                    >
                      Adentro escampa
                    </h1>
                    <p className="font-sans text-sm sm:text-[15px] font-medium text-[#3B526B] dark:text-[#B5C6D8]">
                      por {profile.name}
                    </p>
                    <p className="font-code text-[11px] sm:text-xs text-[#5B7692] dark:text-[#86A0BA] pt-0.5 break-words">
                      // desarrollador que también escribe
                    </p>
                  </div>

                  {/* 4. Texto descriptivo legible en sans */}
                  <p className="font-sans text-sm sm:text-[15px] leading-relaxed text-[#334861] dark:text-[#C5D2DF] max-w-[32ch] break-words">
                    Pensamientos sencillos para cuando necesitas bajar el ritmo.
                  </p>

                  {/* 5. Botón principal (sin contadores de posts, likes ni temas) */}
                  <div className="w-full flex flex-col gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={() => triggerEnter('all')}
                      className="w-full flex items-center justify-center gap-2 py-3.5 px-6 rounded-2xl bg-[#16243B] hover:bg-[#243958] dark:bg-[#DCE6F0] dark:hover:bg-[#EBF1F7] text-[#F7F3EB] dark:text-[#0D1522] font-sans font-semibold text-sm sm:text-[15px] shadow-md shadow-[#16243B]/15 active:scale-[0.98] transition-all cursor-pointer"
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
                  className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#98AEC2] via-[#6B86A1] to-[#2D445E]"
                />

                <div className="space-y-5 pt-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-code text-xs font-medium text-[#4F6A85] dark:text-[#8FA8C3]">
                      explorar por tema
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsFlipped(false)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-code text-[#3B526B] dark:text-[#B5C6D8] hover:bg-[#EFEAE0] dark:hover:bg-[#1B2A3E] transition-colors cursor-pointer"
                    >
                      <RotateCw className="w-3 h-3" />
                      <span>Frente</span>
                    </button>
                  </div>

                  {/* Quiet Quote Block */}
                  <div className="rounded-2xl bg-[#F3EEE5] dark:bg-[#19273B] border border-[#E0D9CD] dark:border-[#273B56] p-4 space-y-1.5">
                    <p className="font-lora text-base sm:text-lg font-medium text-[#16243B] dark:text-[#E9EFF6] leading-snug">
                      "Leer y escribir despacio también es una forma de cuidarse."
                    </p>
                    <p className="font-code text-[11px] text-[#5B7692] dark:text-[#8FA8C3]">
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
                        className="group flex items-center justify-between gap-2 px-3 py-3 rounded-2xl bg-[#F7F3EB] dark:bg-[#19273B] border border-[#DFD8CB] dark:border-[#273B56] hover:border-[#6B86A1] dark:hover:border-[#7E9BB8] hover:bg-[#EEF2F6] dark:hover:bg-[#21334B] text-left transition-all active:scale-95 cursor-pointer min-w-0"
                      >
                        <span className="font-code text-xs font-medium text-[#16243B] dark:text-[#E9EFF6] truncate">
                          #{cat.label.toLowerCase()}
                        </span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#6B86A1] group-hover:translate-x-0.5 transition-all shrink-0" />
                      </button>
                    ))}
                  </div>

                  <SocialLinksBar socials={profile.socials} compact />
                </div>

                <div className="pt-5 mt-5 border-t border-[#E4DDD1] dark:border-[#24364F]">
                  <button
                    type="button"
                    onClick={() => triggerEnter('all')}
                    className="w-full flex items-center justify-center gap-2 py-3 px-5 rounded-2xl bg-[#16243B] hover:bg-[#243958] dark:bg-[#DCE6F0] dark:hover:bg-[#EBF1F7] text-[#F7F3EB] dark:text-[#0D1522] font-sans font-semibold text-sm active:scale-[0.98] transition-all cursor-pointer"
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
