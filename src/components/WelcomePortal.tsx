import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowRight,
  RotateCw,
  Moon,
  Sun,
  BookOpen,
  Heart,
  Layers,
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

const TYPED_PHRASES = [
  'hola, bienvenido',
  'baja el ritmo un momento',
  'pensamientos sencillos',
  'notas de vida e ideas',
];

export const WelcomePortal: React.FC<WelcomePortalProps> = ({
  profile,
  categories,
  postsCount,
  totalLikes,
  isDarkMode,
  onToggleDarkMode,
  onEnter,
  onOpenAdminModal,
  onReplayIntro,
}) => {
  const [isFlipped, setIsFlipped] = useState(false);
  const [isExiting, setIsExiting] = useState(false);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0, glareX: 50, glareY: 50, active: false });

  // Typewriter animation state
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [displayedText, setDisplayedText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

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

  useEffect(() => {
    const currentPhrase = TYPED_PHRASES[phraseIndex];
    let timeout: number;

    if (!isDeleting && displayedText.length < currentPhrase.length) {
      timeout = window.setTimeout(() => {
        setDisplayedText(currentPhrase.slice(0, displayedText.length + 1));
      }, 68);
    } else if (!isDeleting && displayedText.length === currentPhrase.length) {
      timeout = window.setTimeout(() => setIsDeleting(true), 2000);
    } else if (isDeleting && displayedText.length > 0) {
      timeout = window.setTimeout(() => {
        setDisplayedText(currentPhrase.slice(0, displayedText.length - 1));
      }, 36);
    } else if (isDeleting && displayedText.length === 0) {
      setIsDeleting(false);
      setPhraseIndex((prev) => (prev + 1) % TYPED_PHRASES.length);
    }

    return () => window.clearTimeout(timeout);
  }, [displayedText, isDeleting, phraseIndex]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardWrapRef.current) return;
    const rect = cardWrapRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    const rotateY = (px - 0.5) * 14; // max +/- 7deg
    const rotateX = (0.5 - py) * 14;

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
      className={`fixed inset-0 z-50 min-h-[100dvh] w-full overflow-y-auto overflow-x-hidden bg-[#FDFBF7] dark:bg-[#0B0B0F] text-[#1A1715] dark:text-[#F4F1EC] bg-dev-dots flex flex-col justify-between transition-colors ${
        isExiting ? 'animate-portal-exit pointer-events-none' : ''
      }`}
    >
      {/* Floating ambient warm gradient orbs */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        <div className="animate-orb-a absolute -top-24 -left-20 h-72 w-72 sm:h-96 sm:w-96 rounded-full bg-gradient-to-br from-orange-300/45 via-amber-200/35 to-rose-300/30 dark:from-orange-600/20 dark:via-amber-500/10 dark:to-rose-600/15 blur-3xl" />
        <div className="animate-orb-b absolute -bottom-24 -right-20 h-72 w-72 sm:h-96 sm:w-96 rounded-full bg-gradient-to-tl from-rose-300/40 via-orange-200/35 to-yellow-200/30 dark:from-rose-600/20 dark:via-orange-600/15 dark:to-amber-600/10 blur-3xl" />
      </div>

      {/* Top Portal Bar (minimal, airy, single row) */}
      <div className="relative z-10 w-full max-w-4xl mx-auto px-5 pt-5 pb-2 flex items-center justify-between gap-4">
        {onReplayIntro ? (
          <button
            type="button"
            onClick={onReplayIntro}
            title="Ver intro"
            className="flex items-center gap-2 font-code text-xs font-semibold text-stone-700 dark:text-stone-300 hover:text-orange-600 dark:hover:text-orange-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer active:scale-95"
          >
            <Terminal className="w-4 h-4 text-orange-500" />
            <span>{profile.handle}.blog</span>
          </button>
        ) : (
          <div className="flex items-center gap-2 font-code text-xs font-semibold text-stone-700 dark:text-stone-300 whitespace-nowrap shrink-0">
            <Terminal className="w-4 h-4 text-orange-500" />
            <span>{profile.handle}.blog</span>
          </div>
        )}

        <div className="flex items-center gap-2 shrink-0">
          <PWAInstallButton />
          <button
            onClick={onToggleDarkMode}
            title={isDarkMode ? 'Modo día' : 'Modo nocturno'}
            className="p-2 rounded-xl bg-white/85 dark:bg-[#14141A]/90 border border-[#EAE4DC] dark:border-[#262630] text-stone-600 dark:text-stone-300 hover:border-orange-300 dark:hover:border-orange-700 transition-colors cursor-pointer active:scale-95"
          >
            {isDarkMode ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-orange-600" />
            )}
          </button>
        </div>
      </div>

      {/* Center Stage: Interactive 3D Tilting & Flippable Presentation Card */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 py-8 sm:py-10">
        <div
          className={`w-full max-w-[440px] perspective-1200 animate-card-enter ${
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
                aria-label="Tarjeta de presentación de Luis Garcia"
                className="backface-hidden col-start-1 row-start-1 relative rounded-[28px] bg-white/95 dark:bg-[#14141A]/95 backdrop-blur-xl border border-[#EAE4DC] dark:border-[#262630] shadow-[0_24px_70px_-20px_rgba(234,88,12,0.20)] dark:shadow-[0_24px_70px_-20px_rgba(0,0,0,0.82)] p-6 sm:p-8 overflow-hidden"
              >
                {/* Specular glare overlay following pointer */}
                {tilt.active && !isFlipped && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-[28px]"
                    style={{
                      background: `radial-gradient(circle at ${tilt.glareX}% ${tilt.glareY}%, rgba(255,255,255,0.45), transparent 55%)`,
                      opacity: isDarkMode ? 0.14 : 0.65,
                    }}
                  />
                )}

                {/* Subtle top warm accent ribbon inside card */}
                <div
                  aria-hidden="true"
                  className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-orange-500 via-rose-500 to-amber-400"
                />

                <div className="relative z-10 flex flex-col items-center text-center space-y-5 pt-2">
                  {/* Typewriter Greeting Line (clean unboxed mono) */}
                  <div className="font-code text-xs sm:text-[13px] text-orange-600 dark:text-orange-400 h-5 flex items-center justify-center font-medium">
                    <span className="mr-1 text-stone-400 dark:text-stone-500">$</span>
                    <span>{displayedText}</span>
                    <span
                      aria-hidden="true"
                      className="inline-block w-[7px] h-3.5 bg-orange-500 ml-0.5 animate-caret rounded-[1px]"
                    />
                  </div>

                  {/* Avatar Frame with warm gradient ring (triple-click for admin) */}
                  <div className="relative">
                    <div
                      onClick={handleAvatarTap}
                      className="w-24 h-24 sm:w-28 sm:h-28 rounded-[26px] p-1 bg-gradient-to-tr from-orange-500 via-rose-500 to-amber-300 shadow-lg shadow-orange-500/20 rotate-[-2deg] hover:rotate-0 transition-transform duration-300 cursor-pointer select-none"
                    >
                      <img
                        src={profile.avatar}
                        alt={profile.name}
                        referrerPolicy="no-referrer"
                        draggable={false}
                        className="w-full h-full object-cover rounded-[22px] bg-stone-100 dark:bg-stone-800"
                      />
                    </div>
                  </div>

                  {/* Name & Handle */}
                  <div className="space-y-1">
                    <h1
                      className="font-bricolage text-3xl sm:text-4xl font-extrabold tracking-tight text-stone-900 dark:text-stone-50 leading-tight"
                      style={{ textWrap: 'balance' }}
                    >
                      {profile.name}
                    </h1>
                    <p className="font-code text-xs text-stone-500 dark:text-stone-400">
                      @{profile.handle} · espacio personal
                    </p>
                  </div>

                  {/* Exact Heartfelt Bio */}
                  <p className="text-sm sm:text-[15px] leading-relaxed text-stone-600 dark:text-stone-300 font-sans max-w-[36ch]">
                    {profile.bio}
                  </p>

                  {/* Clean Unboxed Stats Strip */}
                  <div className="w-full pt-4 border-t border-stone-200/80 dark:border-stone-800 flex items-center justify-center gap-6 text-xs font-code tabular-nums">
                    <div className="flex items-center gap-1.5 text-stone-700 dark:text-stone-300">
                      <BookOpen className="w-3.5 h-3.5 text-orange-500" />
                      <span className="font-bold text-stone-900 dark:text-stone-100">{postsCount}</span>
                      <span className="text-stone-500 dark:text-stone-400">posts</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-stone-700 dark:text-stone-300">
                      <Heart className="w-3.5 h-3.5 text-rose-500" />
                      <span className="font-bold text-stone-900 dark:text-stone-100">{totalLikes}</span>
                      <span className="text-stone-500 dark:text-stone-400">likes</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-stone-700 dark:text-stone-300">
                      <Layers className="w-3.5 h-3.5 text-amber-500" />
                      <span className="font-bold text-stone-900 dark:text-stone-100">{categories.length}</span>
                      <span className="text-stone-500 dark:text-stone-400">temas</span>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="w-full flex flex-col gap-2.5 pt-1">
                    <button
                      onClick={() => triggerEnter('all')}
                      className="btn-shimmer w-full flex items-center justify-center gap-2 py-3.5 px-6 rounded-2xl bg-gradient-to-r from-orange-500 via-rose-500 to-amber-500 text-white font-bricolage font-bold text-base shadow-lg shadow-orange-500/25 hover:shadow-orange-500/40 hover:scale-[1.015] active:scale-[0.98] transition-all cursor-pointer"
                    >
                      <span>Entrar al blog</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setIsFlipped(true)}
                      className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-code font-medium text-stone-600 dark:text-stone-300 hover:text-orange-600 dark:hover:text-orange-400 hover:bg-stone-100/80 dark:hover:bg-stone-800/70 transition-colors cursor-pointer"
                    >
                      <RotateCw className="w-3.5 h-3.5" />
                      <span>Girar tarjeta · ver temas</span>
                    </button>
                  </div>
                </div>
              </section>

              {/* BACK FACE */}
              <section
                aria-label="Reverso de la tarjeta con accesos rápidos"
                className="backface-hidden rotate-y-180 col-start-1 row-start-1 relative rounded-[28px] bg-white/95 dark:bg-[#14141A]/95 backdrop-blur-xl border border-[#EAE4DC] dark:border-[#262630] shadow-[0_24px_70px_-20px_rgba(234,88,12,0.20)] dark:shadow-[0_24px_70px_-20px_rgba(0,0,0,0.82)] p-6 sm:p-8 flex flex-col justify-between overflow-hidden"
              >
                <div
                  aria-hidden="true"
                  className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500"
                />

                <div className="space-y-5 pt-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-code text-xs font-semibold text-orange-600 dark:text-orange-400">
                      explorar por tema
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsFlipped(false)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-code text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors cursor-pointer"
                    >
                      <RotateCw className="w-3 h-3" />
                      <span>Frente</span>
                    </button>
                  </div>

                  {/* Friendly Quote Block */}
                  <div className="rounded-2xl bg-orange-50/75 dark:bg-[#1C1C24] border border-orange-200/70 dark:border-[#2C2C38] p-4 space-y-1.5">
                    <p className="font-bricolage text-lg font-bold text-[#1A1715] dark:text-[#F4F1EC] leading-snug">
                      "Leer y escribir despacio también es una forma de cuidarse."
                    </p>
                    <p className="font-code text-[11px] text-stone-500 dark:text-stone-400">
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
                        className="group flex items-center justify-between px-3.5 py-3 rounded-2xl bg-[#FAF7F2] dark:bg-[#1C1C24] border border-[#EAE4DC] dark:border-[#2C2C38] hover:border-orange-400 dark:hover:border-orange-500 hover:bg-orange-50/60 dark:hover:bg-orange-950/30 text-left transition-all active:scale-95 cursor-pointer"
                      >
                        <span className="font-code text-xs font-semibold text-stone-800 dark:text-[#F4F1EC] group-hover:text-orange-700 dark:group-hover:text-orange-300 truncate">
                          #{cat.label.toLowerCase()}
                        </span>
                        <ArrowRight className="w-3.5 h-3.5 text-stone-400 group-hover:text-orange-500 group-hover:translate-x-0.5 transition-all shrink-0" />
                      </button>
                    ))}
                  </div>

                  {/* Social Links & WhatsApp (shown only if configured) */}
                  <SocialLinksBar socials={profile.socials} compact />
                </div>

                {/* Bottom Back Face Actions */}
                <div className="pt-5 mt-5 border-t border-stone-200/80 dark:border-stone-800 flex flex-col gap-2">
                  <button
                    onClick={() => triggerEnter('all')}
                    className="btn-shimmer w-full flex items-center justify-center gap-2 py-3 px-5 rounded-2xl bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 font-bricolage font-bold text-sm hover:opacity-95 active:scale-[0.98] transition-all cursor-pointer"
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

      {/* Bottom quiet signature */}
      <footer className="relative z-10 pb-5 pt-2 px-4 text-center font-code text-[11px] text-stone-500 dark:text-stone-400">
        {profile.name} · @{profile.handle}
      </footer>
    </div>
  );
};
