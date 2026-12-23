// Synthesized soft "thocky" mechanical keyboard & subtle cinema reveal audio
// Pure Web Audio API — zero external files, works offline in PWA.

let audioCtx: AudioContext | null = null;
let noiseBuffer: AudioBuffer | null = null;

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioContextClass =
    window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioContextClass) return null;
  if (!audioCtx) {
    audioCtx = new AudioContextClass();
  }
  return audioCtx;
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) {
    return noiseBuffer;
  }
  const length = Math.floor(ctx.sampleRate * 0.045);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (length * 0.28));
  }
  noiseBuffer = buffer;
  return buffer;
}

export function isAudioUnlocked(): boolean {
  return Boolean(audioCtx && audioCtx.state === 'running');
}

export async function unlockIntroAudio(): Promise<boolean> {
  const ctx = getContext();
  if (!ctx) return false;
  if (ctx.state === 'suspended') {
    try {
      await ctx.resume();
    } catch {
      return false;
    }
  }
  return ctx.state === 'running';
}

export function playKeyThock(char?: string): void {
  const ctx = getContext();
  if (!ctx || ctx.state !== 'running') return;

  const now = ctx.currentTime;
  const isSpace = char === ' ';
  const isPunct = char === ',' || char === '.';
  const rand = (Math.random() - 0.5) * 2; // -1..1

  // 1) Warm PBT "thock" body (short pitch-dropping low-mid sine/triangle)
  const osc = ctx.createOscillator();
  const bodyGain = ctx.createGain();
  osc.type = isSpace ? 'sine' : 'triangle';

  const startFreq = isSpace
    ? 145 + rand * 10
    : isPunct
    ? 175 + rand * 10
    : 210 + rand * 18;
  const endFreq = isSpace ? 56 : 74;

  osc.frequency.setValueAtTime(startFreq, now);
  osc.frequency.exponentialRampToValueAtTime(endFreq, now + (isSpace ? 0.058 : 0.042));

  const bodyPeak = isSpace ? 0.14 : 0.095;
  bodyGain.gain.setValueAtTime(0.0001, now);
  bodyGain.gain.linearRampToValueAtTime(bodyPeak, now + 0.003);
  bodyGain.gain.exponentialRampToValueAtTime(0.0001, now + (isSpace ? 0.075 : 0.055));

  // Gentle low-pass to keep it creamy and never harsh
  const bodyFilter = ctx.createBiquadFilter();
  bodyFilter.type = 'lowpass';
  bodyFilter.frequency.setValueAtTime(isSpace ? 420 : 680, now);

  osc.connect(bodyFilter);
  bodyFilter.connect(bodyGain);
  bodyGain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.085);

  // 2) Muted tactile switch tap (bandpassed micro noise burst)
  const src = ctx.createBufferSource();
  src.buffer = getNoiseBuffer(ctx);

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(isSpace ? 820 : 1550 + rand * 240, now);
  filter.Q.setValueAtTime(2.2, now);

  const clickGain = ctx.createGain();
  clickGain.gain.setValueAtTime(0.0001, now);
  clickGain.gain.linearRampToValueAtTime(isSpace ? 0.05 : 0.06, now + 0.0015);
  clickGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.022);

  src.connect(filter);
  filter.connect(clickGain);
  clickGain.connect(ctx.destination);
  src.start(now);
  src.stop(now + 0.032);
}

export function playEnterKey(): void {
  const ctx = getContext();
  if (!ctx || ctx.state !== 'running') return;

  const now = ctx.currentTime;

  // Slightly deeper, firmer warm stabilizer thock for Enter
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(162, now);
  osc.frequency.exponentialRampToValueAtTime(48, now + 0.085);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.16, now + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);

  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(520, now);

  osc.connect(lp);
  lp.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.12);

  // Crisp subtle keycap release click ~35ms later
  const src = ctx.createBufferSource();
  src.buffer = getNoiseBuffer(ctx);
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.setValueAtTime(1120, now + 0.004);
  bp.Q.setValueAtTime(1.8, now + 0.004);

  const clickGain = ctx.createGain();
  clickGain.gain.setValueAtTime(0.0001, now);
  clickGain.gain.linearRampToValueAtTime(0.075, now + 0.004);
  clickGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.035);

  src.connect(bp);
  bp.connect(clickGain);
  clickGain.connect(ctx.destination);
  src.start(now);
  src.stop(now + 0.042);
}

export function playRevealChord(): void {
  const ctx = getContext();
  if (!ctx || ctx.state !== 'running') return;

  const now = ctx.currentTime;
  // Warm major-9th cinema bloom chord (C3, G3, D4, E4)
  const freqs = [130.81, 196.0, 293.66, 329.63];

  const masterFilter = ctx.createBiquadFilter();
  masterFilter.type = 'lowpass';
  masterFilter.frequency.setValueAtTime(420, now);
  masterFilter.frequency.exponentialRampToValueAtTime(1150, now + 1.1);
  masterFilter.frequency.exponentialRampToValueAtTime(460, now + 3.4);

  const masterGain = ctx.createGain();
  masterGain.gain.setValueAtTime(0.0001, now);
  masterGain.gain.linearRampToValueAtTime(0.065, now + 0.9);
  masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 3.6);

  masterFilter.connect(masterGain);
  masterGain.connect(ctx.destination);

  freqs.forEach((f, idx) => {
    const osc = ctx.createOscillator();
    osc.type = idx === 0 ? 'sine' : 'triangle';
    osc.frequency.setValueAtTime(f, now);
    osc.detune.setValueAtTime((idx - 1.5) * 4, now);
    osc.connect(masterFilter);
    osc.start(now);
    osc.stop(now + 3.7);
  });
}
