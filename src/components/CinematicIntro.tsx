import React, { useEffect, useState, useRef } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import {
  isAudioUnlocked,
  unlockIntroAudio,
  playKeyThock,
  playEnterKey,
  playRevealChord,
} from '../lib/introAudio';

interface CinematicIntroProps {
  name: string;
  handle: string;
  onComplete: () => void;
}

const LINE_1 = 'En medio de tanto ruido,';
const LINE_2 = 'busco orden, calma y sentido.';
const SOUND_PREF_KEY = 'tintero_intro_sound';

export const CinematicIntro: React.FC<CinematicIntroProps> = ({
  name,
  handle,
  onComplete,
}) => {
  const [phase, setPhase] = useState<'typing' | 'reveal' | 'exit'>('typing');
  const [typedLine1, setTypedLine1] = useState('');
  const [typedLine2, setTypedLine2] = useState('');
  const [showLine2, setShowLine2] = useState(false);

  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    const saved = localStorage.getItem(SOUND_PREF_KEY);
    return saved !== 'off';
  });
  const [audioReady, setAudioReady] = useState<boolean>(() => isAudioUnlocked());

  const soundEnabledRef = useRef(soundEnabled);
  soundEnabledRef.current = soundEnabled;

  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const exitingRef = useRef(false);

  // Sync whether audio context is already unlocked on mount
  useEffect(() => {
    setAudioReady(isAudioUnlocked());
    const tryUnlock = async () => {
      if (soundEnabledRef.current && !isAudioUnlocked()) {
        const ok = await unlockIntroAudio();
        setAudioReady(ok);
      }
    };
    window.addEventListener('pointerdown', tryUnlock, { once: true });
    return () => window.removeEventListener('pointerdown', tryUnlock);
  }, []);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setTypedLine1(LINE_1);
      setTypedLine2(LINE_2);
      setShowLine2(true);
      setPhase('reveal');
      const done = window.setTimeout(() => onCompleteRef.current(), 1800);
      return () => window.clearTimeout(done);
    }

    const timers: number[] = [];

    // Calm atmospheric opening silence before first keypress
    let cursor = 900;

    // Act 1a: Slow, organic mechanical typewriter for Line 1 (~102ms/char)
    LINE_1.split('').forEach((char, i) => {
      const jitter = ((i * 17) % 26) - 10; // -10..15ms organic feel
      cursor += char === ',' ? 360 : char === ' ' ? 115 : 102 + jitter;
      const at = cursor;
      timers.push(
        window.setTimeout(() => {
          setTypedLine1(LINE_1.slice(0, i + 1));
          if (soundEnabledRef.current) {
            playKeyThock(char);
          }
        }, at)
      );
    });

    // Breathing pause + soft Enter key before Line 2
    cursor += 700;
    timers.push(
      window.setTimeout(() => {
        if (soundEnabledRef.current) {
          playEnterKey();
        }
        setShowLine2(true);
      }, cursor)
    );

    cursor += 460;

    // Act 1b: Slow, organic mechanical typewriter for Line 2 (~98ms/char)
    LINE_2.split('').forEach((char, i) => {
      const jitter = ((i * 23) % 24) - 9;
      cursor += char === ',' ? 360 : char === '.' ? 260 : char === ' ' ? 112 : 98 + jitter;
      const at = cursor;
      timers.push(
        window.setTimeout(() => {
          setTypedLine2(LINE_2.slice(0, i + 1));
          if (soundEnabledRef.current) {
            playKeyThock(char);
          }
        }, at)
      );
    });

    // Long calm pause to absorb both lines before Act 2
    const revealStart = cursor + 1750;
    timers.push(
      window.setTimeout(() => {
        if (!exitingRef.current) {
          setPhase('reveal');
          if (soundEnabledRef.current) {
            playRevealChord();
          }
        }
      }, revealStart)
    );

    // Hold poetic statement gracefully (~3.6s)
    const exitStart = revealStart + 3600;
    timers.push(
      window.setTimeout(() => {
        if (!exitingRef.current) {
          exitingRef.current = true;
          setPhase('exit');
        }
      }, exitStart)
    );

    // Smooth velvety dissolve out
    timers.push(
      window.setTimeout(() => {
        onCompleteRef.current();
      }, exitStart + 1150)
    );

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const handleToggleSound = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!soundEnabled || !audioReady) {
      const ok = await unlockIntroAudio();
      setAudioReady(ok);
      setSoundEnabled(true);
      localStorage.setItem(SOUND_PREF_KEY, 'on');
      if (ok) {
        playKeyThock('a');
      }
    } else {
      setSoundEnabled(false);
      localStorage.setItem(SOUND_PREF_KEY, 'off');
    }
  };

  const handleSkip = () => {
    if (exitingRef.current) return;
    exitingRef.current = true;
    setPhase('exit');
    window.setTimeout(() => onCompleteRef.current(), 700);
  };

  const line1Complete = typedLine1.length === LINE_1.length;
  const isAudible = soundEnabled && audioReady;

  return (
    <div
      onClick={handleSkip}
      role="button"
      tabIndex={0}
      aria-label={`Saltar presentación de ${name}`}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') {
          e.preventDefault();
          handleSkip();
        }
      }}
      className={`fixed inset-0 z-[100] flex items-center justify-center bg-[#060609] text-white overflow-hidden select-none cursor-pointer ${
        phase === 'exit' ? 'animate-cinema-exit-slow' : ''
      }`}
    >
      {/* Calm warm theater vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 68% 55% at 50% 50%, rgba(249,115,22,0.14) 0%, rgba(225,29,72,0.06) 42%, rgba(6,6,9,0) 76%)',
        }}
      />

      {/* Subtle breathing dot field */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 animate-intro-grid"
        style={{
          backgroundImage:
            'radial-gradient(rgba(251, 146, 60, 0.24) 1px, transparent 1px)',
          backgroundSize: '32px 32px',
          maskImage:
            'radial-gradient(ellipse 58% 48% at 50% 50%, black 20%, transparent 78%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 58% 48% at 50% 50%, black 20%, transparent 78%)',
        }}
      />

      {/* Slow ambient light curtain */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 h-44 bg-gradient-to-b from-transparent via-amber-200/[0.045] to-transparent animate-intro-scan-slow"
      />

      {/* Velvety horizontal cinema flare on Act 2 */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute left-0 right-0 top-1/2 -translate-y-1/2 h-[1.5px] bg-gradient-to-r from-transparent via-amber-200/90 to-transparent blur-[1px] ${
          phase === 'reveal' ? 'animate-cinema-flare-slow' : 'opacity-0'
        }`}
      />

      {/* Deep warm bloom behind typography */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute w-[560px] max-w-[92vw] h-[260px] rounded-full blur-3xl transition-all duration-[1600ms] ease-out ${
          phase === 'reveal'
            ? 'opacity-70 scale-105'
            : phase === 'exit'
            ? 'opacity-0 scale-150'
            : 'opacity-35 scale-90'
        }`}
        style={{
          background:
            'radial-gradient(circle, rgba(251,146,60,0.38) 0%, rgba(244,63,94,0.2) 48%, transparent 76%)',
        }}
      />

      {/* ACT 1: Slow Organic Typewriter Lines */}
      <div
        className={`absolute inset-0 flex flex-col items-center justify-center px-6 transition-all duration-[1200ms] ease-out ${
          phase === 'typing'
            ? 'opacity-100 scale-100 translate-y-0'
            : 'opacity-0 scale-105 -translate-y-2 pointer-events-none blur-[3px]'
        }`}
      >
        <div className="w-full max-w-lg text-center space-y-5">
          {/* Line 1 */}
          <p className="font-code text-lg sm:text-2xl md:text-[26px] font-normal tracking-tight text-stone-200/95 min-h-[2rem] sm:min-h-[2.4rem]">
            <span>{typedLine1}</span>
            {(!line1Complete || !showLine2) && (
              <span
                aria-hidden="true"
                className="inline-block w-[3px] h-[1.05em] align-middle ml-1.5 rounded-full bg-amber-300 shadow-[0_0_12px_rgba(252,211,77,0.8)] animate-caret-glow"
              />
            )}
          </p>

          {/* Line 2 */}
          <p
            className={`font-code text-lg sm:text-2xl md:text-[26px] font-medium tracking-tight min-h-[2rem] sm:min-h-[2.4rem] transition-opacity duration-700 ${
              showLine2 ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-orange-300 to-rose-300">
              {typedLine2}
            </span>
            {showLine2 && (
              <span
                aria-hidden="true"
                className="inline-block w-[3px] h-[1.05em] align-middle ml-1.5 rounded-full bg-orange-400 shadow-[0_0_12px_rgba(251,146,60,0.85)] animate-caret-glow"
              />
            )}
          </p>

          {/* Subtle minimal horizon line that quietly breathes underneath */}
          <div className="pt-4 flex justify-center">
            <div
              className={`h-[1px] rounded-full bg-gradient-to-r from-transparent via-orange-300/60 to-transparent transition-all duration-[1800ms] ease-out ${
                showLine2 ? 'w-36 opacity-100' : 'w-12 opacity-40'
              }`}
            />
          </div>
        </div>
      </div>

      {/* ACT 2: Poetic Closing Statement */}
      <div
        className={`relative z-10 flex flex-col items-center text-center px-6 transition-all duration-[1200ms] ease-out ${
          phase === 'reveal'
            ? 'opacity-100 scale-100'
            : phase === 'exit'
            ? 'opacity-0 scale-105'
            : 'opacity-0 scale-95 pointer-events-none'
        }`}
      >
        <p
          className={`mb-5 font-code text-[11px] sm:text-xs tracking-[0.3em] uppercase text-orange-200/75 ${
            phase === 'reveal' ? 'animate-word-reveal-slow' : 'opacity-0'
          }`}
        >
          ideas · sistemas · vida
        </p>

        <h1
          className={`font-bricolage text-4xl sm:text-6xl md:text-7xl font-extrabold leading-[1.08] ${
            phase === 'reveal' ? 'animate-title-track-slow' : ''
          }`}
        >
          <span className="block text-stone-100">Hacer lo complejo,</span>
          <span className="block text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-orange-400 to-rose-400">
            simple.
          </span>
        </h1>

        <div
          aria-hidden="true"
          className={`mt-6 h-[2px] rounded-full bg-gradient-to-r from-transparent via-orange-400/90 to-transparent ${
            phase === 'reveal' ? 'animate-underline-grow-slow' : 'w-0 opacity-0'
          }`}
        />

        <p
          className={`mt-5 font-code text-xs text-stone-400/90 tracking-[0.22em] ${
            phase === 'reveal' ? 'animate-word-reveal-delay-slow' : 'opacity-0'
          }`}
        >
          @{handle}
        </p>
      </div>

      {/* Top-right discrete controls: Sound toggle + Skip */}
      <div className="absolute top-6 right-6 z-20 flex items-center gap-2">
        <button
          type="button"
          onClick={handleToggleSound}
          title={isAudible ? 'Silenciar teclado' : 'Activar sonido'}
          aria-label={isAudible ? 'Silenciar sonido' : 'Activar sonido'}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-code font-medium border transition-colors cursor-pointer ${
            isAudible
              ? 'text-amber-200 bg-orange-500/15 border-orange-400/40 hover:bg-orange-500/25'
              : 'text-stone-300 bg-white/8 border-white/15 hover:bg-white/15 hover:text-white'
          }`}
        >
          {isAudible ? (
            <Volume2 className="w-3.5 h-3.5" />
          ) : (
            <VolumeX className="w-3.5 h-3.5" />
          )}
          <span className="hidden sm:inline">{isAudible ? 'Sonido' : 'Activar sonido'}</span>
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleSkip();
          }}
          className="px-3.5 py-1.5 rounded-full text-[11px] font-code font-medium text-stone-300/90 hover:text-white bg-white/8 hover:bg-white/15 border border-white/15 transition-colors cursor-pointer"
        >
          Saltar
        </button>
      </div>

      {/* Whisper-thin bottom progress line synced with ~14.7s intro */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 right-0 h-[2px] bg-white/[0.06]"
      >
        <div className="h-full bg-gradient-to-r from-amber-300/70 via-orange-400/80 to-rose-400/70 animate-intro-progress" />
      </div>
    </div>
  );
};
