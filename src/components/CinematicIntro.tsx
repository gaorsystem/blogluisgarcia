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

    // Act 1a: Slow, organic mechanical typewriter for Line 1
    LINE_1.split('').forEach((char, i) => {
      const jitter = ((i * 17) % 26) - 10;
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

    // Act 1b: Slow, organic mechanical typewriter for Line 2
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

    // Hold poetic statement gracefully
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
      className={`fixed inset-0 z-[100] flex items-center justify-center bg-[#F6F2E9] dark:bg-[#0B1626] text-[#0F2340] dark:text-[#EEF4FA] overflow-hidden select-none cursor-pointer transition-colors ${
        phase === 'exit' ? 'animate-cinema-exit-slow' : ''
      }`}
    >
      {/* Luminous rain-clearing radial atmosphere */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 68% 55% at 28% 24%, rgba(34,116,165,0.20) 0%, transparent 60%), radial-gradient(ellipse 62% 52% at 76% 74%, rgba(33,138,122,0.16) 0%, transparent 62%)',
        }}
      />

      {/* Subtle breathing cerulean dot matrix */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 animate-intro-grid bg-calm-dots"
        style={{
          maskImage:
            'radial-gradient(ellipse 62% 52% at 50% 50%, black 22%, transparent 80%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 62% 52% at 50% 50%, black 22%, transparent 80%)',
        }}
      />

      {/* Slow ambient light curtain */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 h-44 bg-gradient-to-b from-transparent via-[#2274A5]/[0.11] dark:via-[#64B5D6]/[0.09] to-transparent animate-intro-scan-slow"
      />

      {/* Velvety horizontal flare on Act 2 */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute left-0 right-0 top-1/2 -translate-y-1/2 h-[2px] bg-gradient-to-r from-transparent via-[#2274A5]/80 dark:via-[#7AC7E0]/85 to-transparent blur-[1px] ${
          phase === 'reveal' ? 'animate-cinema-flare-slow' : 'opacity-0'
        }`}
      />

      {/* Deep luminous bloom behind typography */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute w-[580px] max-w-[92vw] h-[280px] rounded-full blur-3xl transition-all duration-[1600ms] ease-out ${
          phase === 'reveal'
            ? 'opacity-75 scale-105'
            : phase === 'exit'
            ? 'opacity-0 scale-150'
            : 'opacity-40 scale-90'
        }`}
        style={{
          background:
            'radial-gradient(circle, rgba(34,116,165,0.28) 0%, rgba(33,138,122,0.16) 46%, transparent 76%)',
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
          <p className="font-code text-base sm:text-2xl md:text-[25px] font-normal tracking-tight text-[#2A3F5A] dark:text-[#D9E4EE] min-h-[2rem] sm:min-h-[2.4rem]">
            <span>{typedLine1}</span>
            {(!line1Complete || !showLine2) && (
              <span
                aria-hidden="true"
                className="inline-block w-[3px] h-[1.05em] align-middle ml-1.5 rounded-full bg-[#1D6A96] dark:bg-[#72C2DF] animate-caret-glow"
              />
            )}
          </p>

          {/* Line 2 */}
          <p
            className={`font-code text-base sm:text-2xl md:text-[25px] font-medium tracking-tight min-h-[2rem] sm:min-h-[2.4rem] transition-opacity duration-700 ${
              showLine2 ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <span className="text-[#0F2340] dark:text-[#F2F7FC]">
              {typedLine2}
            </span>
            {showLine2 && (
              <span
                aria-hidden="true"
                className="inline-block w-[3px] h-[1.05em] align-middle ml-1.5 rounded-full bg-[#1F7A6B] dark:bg-[#7CD5C5] animate-caret-glow"
              />
            )}
          </p>

          {/* Subtle minimal horizon line */}
          <div className="pt-4 flex justify-center">
            <div
              className={`h-[1.5px] rounded-full bg-gradient-to-r from-transparent via-[#2274A5]/70 dark:via-[#7AC7E0]/65 to-transparent transition-all duration-[1800ms] ease-out ${
                showLine2 ? 'w-40 opacity-100' : 'w-14 opacity-45'
              }`}
            />
          </div>
        </div>
      </div>

      {/* ACT 2: Poetic Closing Statement in Lora */}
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
          className={`mb-5 font-code text-[11px] sm:text-xs tracking-[0.28em] uppercase text-[#546E89] dark:text-[#8FA8C3] ${
            phase === 'reveal' ? 'animate-word-reveal-slow' : 'opacity-0'
          }`}
        >
          ideas · sistemas · vida
        </p>

        <h1
          className={`font-lora text-3xl sm:text-5xl md:text-6xl font-semibold leading-[1.12] ${
            phase === 'reveal' ? 'animate-title-track-slow' : ''
          }`}
        >
          <span className="block text-[#0F2340] dark:text-[#EEF4FA]">
            Hacer lo complejo,
          </span>
          <span className="block bg-gradient-to-r from-[#1D5F8A] to-[#1F8273] dark:from-[#82C9E5] dark:to-[#7CD5C5] bg-clip-text text-transparent italic">
            simple.
          </span>
        </h1>

        <div
          aria-hidden="true"
          className={`mt-6 h-[2px] rounded-full bg-gradient-to-r from-transparent via-[#2274A5]/85 dark:via-[#7AC7E0]/85 to-transparent ${
            phase === 'reveal' ? 'animate-underline-grow-slow' : 'w-0 opacity-0'
          }`}
        />

        <p
          className={`mt-5 font-code text-xs text-[#5B7692] dark:text-[#86A0BA] tracking-[0.22em] ${
            phase === 'reveal' ? 'animate-word-reveal-delay-slow' : 'opacity-0'
          }`}
        >
          @{handle}
        </p>
      </div>

      {/* Top-right discrete controls: Sound toggle + Skip */}
      <div className="absolute top-6 right-5 sm:right-6 z-20 flex items-center gap-2">
        <button
          type="button"
          onClick={handleToggleSound}
          title={isAudible ? 'Silenciar teclado' : 'Activar sonido'}
          aria-label={isAudible ? 'Silenciar sonido' : 'Activar sonido'}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-code font-medium border transition-colors cursor-pointer ${
            isAudible
              ? 'text-[#16243B] dark:text-[#E9EFF6] bg-[#E3EBF3] dark:bg-[#1E314A] border-[#8FA8C3]/60 dark:border-[#5D7A96]/60'
              : 'text-[#3B526B] dark:text-[#A8BCCD] bg-[#FFFDF9]/80 dark:bg-[#131E2E]/80 border-[#D8D1C4] dark:border-[#263852] hover:text-[#16243B] dark:hover:text-white'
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
          className="px-3.5 py-1.5 rounded-full text-[11px] font-code font-medium text-[#3B526B] dark:text-[#A8BCCD] bg-[#FFFDF9]/80 dark:bg-[#131E2E]/80 hover:bg-[#EAE4D9] dark:hover:bg-[#1E314A] hover:text-[#16243B] dark:hover:text-white border border-[#D8D1C4] dark:border-[#263852] transition-colors cursor-pointer"
        >
          Saltar
        </button>
      </div>

      {/* Whisper-thin bottom progress line synced with ~14.7s intro */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 right-0 h-[2px] bg-[#16243B]/[0.08] dark:bg-white/[0.08]"
      >
        <div className="h-full bg-gradient-to-r from-[#102A49] via-[#2274A5] to-[#2B9382] animate-intro-progress" />
      </div>
    </div>
  );
};
