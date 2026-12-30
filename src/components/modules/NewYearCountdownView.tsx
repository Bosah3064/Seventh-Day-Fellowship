import type * as React from 'react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Clock,
  Maximize2,
  Mic,
  Minimize2,
  PartyPopper,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Square,
  Upload,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { usePortal } from '../../context/PortalContext';

type VoicePresetId = 'male' | 'female' | 'kid';
type VoiceMode = VoicePresetId | 'both' | 'all';
type CalloutStart = 30 | 20 | 15 | 10 | 5 | 3;
type AudioTriggerSec = 0 | 5 | 10 | 20 | 30;

const VOICE_MODE_CARDS: Array<{
  id: VoiceMode;
  label: string;
  desc: string;
}> = [
  { id: 'male', label: 'Male Voice', desc: 'Warm deep announcer' },
  { id: 'female', label: 'Female Voice', desc: 'Warm joyful host' },
  { id: 'kid', label: 'Kid Voice', desc: 'Bright cheerful child' },
  { id: 'both', label: 'Both (M + F)', desc: 'Male & Female alternating turns' },
  { id: 'all', label: 'All Voices (3)', desc: 'Male, Female & Kid taking turns' },
];

interface CountdownTheme {
  id: string;
  label: string;
  swatch: string;
  bg: string;
  accent: string;
}

const COUNTDOWN_THEMES: CountdownTheme[] = [
  {
    id: 'purple',
    label: 'Purple Reign',
    swatch: '#6B21A8',
    bg: 'radial-gradient(ellipse at 50% 25%, rgba(250, 204, 21, 0.25) 0%, rgba(107, 33, 168, 0.55) 36%, #16052E 78%, #070112 100%)',
    accent: '#FACC15',
  },
  {
    id: 'emerald',
    label: 'Emerald Rays',
    swatch: '#047857',
    bg: 'radial-gradient(ellipse at 50% 25%, rgba(250, 204, 21, 0.24) 0%, rgba(5, 94, 30, 0.58) 38%, #012B10 78%, #001207 100%)',
    accent: '#FACC15',
  },
  {
    id: 'fire',
    label: 'Fire Amber',
    swatch: '#C2410C',
    bg: 'radial-gradient(ellipse at 50% 28%, rgba(251, 191, 36, 0.32) 0%, rgba(154, 52, 18, 0.62) 38%, #280700 78%, #0A0200 100%)',
    accent: '#FACC15',
  },
  {
    id: 'cobalt',
    label: 'Royal Cobalt',
    swatch: '#1D4ED8',
    bg: 'radial-gradient(ellipse at 50% 25%, rgba(250, 204, 21, 0.22) 0%, rgba(29, 78, 216, 0.58) 38%, #041A54 78%, #020B24 100%)',
    accent: '#FACC15',
  },
  {
    id: 'obsidian',
    label: 'Midnight Gold',
    swatch: '#1C1917',
    bg: 'radial-gradient(ellipse at 50% 28%, rgba(251, 191, 36, 0.28) 0%, rgba(68, 64, 60, 0.38) 40%, #0C0A09 78%, #000000 100%)',
    accent: '#FACC15',
  },
];

const QUICK_PRESETS: Array<{ label: string; seconds: number }> = [
  { label: '3 hr', seconds: 10800 },
  { label: '1 hr', seconds: 3600 },
  { label: '30 min', seconds: 1800 },
  { label: '15 min', seconds: 900 },
  { label: '5 min', seconds: 300 },
  { label: '3 min', seconds: 180 },
  { label: '1 min', seconds: 60 },
  { label: '30 sec', seconds: 30 },
  { label: '20 sec', seconds: 20 },
  { label: '10 sec', seconds: 10 },
  { label: '5 sec', seconds: 5 },
  { label: '3 sec', seconds: 3 },
];

const VOICE_PRESETS: Array<{
  id: VoicePresetId;
  label: string;
  desc: string;
  pitch: number;
  realChildPitch?: number;
  rate: number;
  celebrationRate: number;
  naturalKeywords: string[];
  fallbackKeywords: string[];
}> = [
  {
    id: 'male',
    label: 'Male Voice',
    desc: 'Warm deep announcer',
    pitch: 0.94,
    rate: 1.0,
    celebrationRate: 0.93,
    naturalKeywords: [
      'guy online',
      'andrew',
      'brian',
      'christopher',
      'ryan',
      'davis',
      'eric',
      'steffan',
      'roger',
      'thomas',
      'google uk english male',
      'daniel',
      'oliver',
      'arthur',
      'liam',
      'william',
      'connor',
      'male',
    ],
    fallbackKeywords: ['daniel', 'george', 'james', 'alex', 'fred', 'david', 'mark', 'male'],
  },
  {
    id: 'female',
    label: 'Female Voice',
    desc: 'Warm joyful host',
    pitch: 1.03,
    rate: 1.0,
    celebrationRate: 0.95,
    naturalKeywords: [
      'aria',
      'jenny',
      'emma',
      'ava',
      'sonia',
      'libby',
      'clara',
      'natasha',
      'michelle',
      'google us english',
      'google uk english female',
      'samantha',
      'karen',
      'moira',
      'tessa',
      'victoria',
      'female',
    ],
    fallbackKeywords: ['samantha', 'karen', 'moira', 'victoria', 'hazel', 'susan', 'zira', 'female'],
  },
  {
    id: 'kid',
    label: 'Kid Voice',
    desc: 'Bright cheerful child',
    pitch: 1.32,
    realChildPitch: 1.06,
    rate: 1.04,
    celebrationRate: 0.98,
    naturalKeywords: [
      'ana',
      'maisie',
      'kid',
      'child',
      'junior',
      'amber',
      'ashley',
      'ava',
      'jenny',
      'aria',
      'google uk english female',
    ],
    fallbackKeywords: ['ana', 'maisie', 'kid', 'child', 'samantha', 'zira'],
  },
];

const COUNT_WORDS: Record<number, string> = {
  30: 'Thirty',
  29: 'Twenty-nine',
  28: 'Twenty-eight',
  27: 'Twenty-seven',
  26: 'Twenty-six',
  25: 'Twenty-five',
  24: 'Twenty-four',
  23: 'Twenty-three',
  22: 'Twenty-two',
  21: 'Twenty-one',
  20: 'Twenty',
  19: 'Nineteen',
  18: 'Eighteen',
  17: 'Seventeen',
  16: 'Sixteen',
  15: 'Fifteen',
  14: 'Fourteen',
  13: 'Thirteen',
  12: 'Twelve',
  11: 'Eleven',
  10: 'Ten',
  9: 'Nine',
  8: 'Eight',
  7: 'Seven',
  6: 'Six',
  5: 'Five',
  4: 'Four',
  3: 'Three',
  2: 'Two',
  1: 'One',
};

function spokenNumberText(n: number): string {
  // Plain whole digits pronounce smoothly in Windows/Chrome/Edge TTS without clipped exclamation shouting
  return String(Math.max(0, Math.floor(n)));
}

function formatStartAnnouncement(totalSec: number): string {
  if (totalSec >= 3600) {
    const hrs = Math.floor(totalSec / 3600);
    const remMins = Math.floor((totalSec % 3600) / 60);
    if (remMins > 0) {
      return `Countdown started. ${hrs} ${hrs === 1 ? 'hour' : 'hours'} and ${remMins} ${remMins === 1 ? 'minute' : 'minutes'} remaining.`;
    }
    return `Countdown started. ${hrs} ${hrs === 1 ? 'hour' : 'hours'} remaining.`;
  }
  if (totalSec >= 60) {
    const mins = Math.floor(totalSec / 60);
    const remSecs = totalSec % 60;
    if (remSecs > 0) {
      return `Countdown started. ${mins} ${mins === 1 ? 'minute' : 'minutes'} and ${remSecs} seconds remaining.`;
    }
    return `Countdown started. ${mins} ${mins === 1 ? 'minute' : 'minutes'} remaining.`;
  }
  return `Countdown started. ${totalSec} seconds remaining.`;
}

const CELEBRATION_PRESETS = [
  'Happy New Year 2027! Welcome to a brand new year of blessings!',
  'Happy, Happy New Year 2027! God bless you all!',
  'Happy New Year 2027!',
  'Cheers and Happy New Year 2027! Let us rejoice together!',
];

const REAL_KID_KEYWORDS = ['ana', 'maisie', 'kid', 'child', 'junior'];
const NATURAL_KEYWORDS = ['natural', 'neural', 'online', 'enhanced', 'premium', 'google'];

function voiceQualityScore(v: SpeechSynthesisVoice): number {
  const n = v.name.toLowerCase();
  if (n.includes('online (natural)') || n.includes('neural')) return 4;
  if (n.includes('natural') || n.includes('enhanced') || n.includes('premium')) return 3;
  if (n.includes('google')) return 2;
  if (n.includes('online')) return 1;
  return 0;
}

function isNaturalVoice(v: SpeechSynthesisVoice): boolean {
  const n = v.name.toLowerCase();
  return NATURAL_KEYWORDS.some((k) => n.includes(k));
}

function isRealKidVoice(v: SpeechSynthesisVoice | null): boolean {
  if (!v) return false;
  const n = v.name.toLowerCase();
  return REAL_KID_KEYWORDS.some((k) => n.includes(k));
}

function pickVoiceForPreset(
  voices: SpeechSynthesisVoice[],
  presetId: VoicePresetId,
  manualUri: string
): SpeechSynthesisVoice | null {
  if (voices.length === 0) return null;
  if (manualUri) {
    const manual = voices.find((v) => v.voiceURI === manualUri);
    if (manual) return manual;
  }
  const preset = VOICE_PRESETS.find((p) => p.id === presetId) ?? VOICE_PRESETS[0];
  const enVoices = voices.filter((v) => /^en(-|_|$)/i.test(v.lang));
  const basePool = enVoices.length > 0 ? enVoices : voices;
  // Rank highest-quality natural/neural voices strictly first
  const sortedPool = [...basePool].sort((a, b) => voiceQualityScore(b) - voiceQualityScore(a));
  const naturalPool = sortedPool.filter((v) => voiceQualityScore(v) > 0);
  const standardPool = sortedPool.filter((v) => voiceQualityScore(v) === 0);

  // 1. Prefer high-quality natural/neural/Google voices matching this preset
  for (const kw of preset.naturalKeywords) {
    const match = naturalPool.find((v) => v.name.toLowerCase().includes(kw));
    if (match) return match;
  }
  // 2. Fallback to standard voices matching this preset ONLY if no natural voice matched
  for (const kw of preset.fallbackKeywords) {
    const match = standardPool.find((v) => v.name.toLowerCase().includes(kw));
    if (match) return match;
  }
  return naturalPool[0] ?? sortedPool[0] ?? voices[0];
}

function formatDateTimeLocalInput(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
}

function formatClock12(date: Date): string {
  return date.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });
}

function formatTime(totalSec: number): {
  hours: string;
  mins: string;
  secs: string;
  showHours: boolean;
} {
  const safe = Math.max(0, Math.floor(totalSec));
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  return {
    hours: String(h).padStart(2, '0'),
    mins: String(m).padStart(2, '0'),
    secs: String(s).padStart(2, '0'),
    showHours: h > 0,
  };
}

interface FireworkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  color: string;
  size: number;
  decay: number;
}

interface BalloonItem {
  x: number;
  y: number;
  r: number;
  color: string;
  speedY: number;
  swayPhase: number;
  swaySpeed: number;
  swayAmp: number;
  tilt: number;
}

interface FlowerItem {
  x: number;
  y: number;
  size: number;
  petals: number;
  color: string;
  centerColor: string;
  vx: number;
  vy: number;
  angle: number;
  spin: number;
  isPetal: boolean;
}

interface ConfettiPiece {
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  color: string;
  rot: number;
  rotSpeed: number;
  alpha: number;
  decay: number;
}

/**
 * Full-screen joyful celebration spray:
 * Fireworks + rising glossy balloons + blooming flowers & petals + confetti cannons!
 */
const CelebrationOverlayCanvas: React.FC<{ active: boolean; fullscreen: boolean }> = ({
  active,
  fullscreen,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = fullscreen ? canvas.offsetWidth || window.innerWidth : window.innerWidth;
      canvas.height = fullscreen ? canvas.offsetHeight || window.innerHeight : window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const fireworkColors = ['#FACC15', '#FEF08A', '#FFFFFF', '#FB7185', '#38BDF8', '#A78BFA', '#34D399'];
    const balloonColors = ['#EF4444', '#F59E0B', '#FACC15', '#10B981', '#3B82F6', '#EC4899', '#8B5CF6', '#FFFFFF'];
    const flowerColors = ['#FEF08A', '#F9A8D4', '#FFFFFF', '#FDA4AF', '#C4B5FD', '#7DD3FC', '#FDE047'];

    let fireworks: FireworkParticle[] = [];
    let balloons: BalloonItem[] = [];
    let flowers: FlowerItem[] = [];
    let confetti: ConfettiPiece[] = [];
    let rafId = 0;
    let time = 0;

    const spawnFirework = () => {
      const cx = (0.1 + Math.random() * 0.8) * canvas.width;
      const cy = (0.08 + Math.random() * 0.52) * canvas.height;
      const color = fireworkColors[Math.floor(Math.random() * fireworkColors.length)];
      const count = 46 + Math.floor(Math.random() * 24);
      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
        const speed = 2.4 + Math.random() * 5.2;
        fireworks.push({
          x: cx,
          y: cy,
          vx: Math.cos(ang) * speed,
          vy: Math.sin(ang) * speed,
          alpha: 1,
          color: i % 5 === 0 ? '#FFFFFF' : color,
          size: 2.2 + Math.random() * 2.5,
          decay: 0.011 + Math.random() * 0.011,
        });
      }
    };

    const spawnBalloon = (fromBottom = true) => {
      balloons.push({
        x: Math.random() * canvas.width,
        y: fromBottom ? canvas.height + 60 + Math.random() * 140 : Math.random() * canvas.height,
        r: 22 + Math.random() * 22,
        color: balloonColors[Math.floor(Math.random() * balloonColors.length)],
        speedY: 1.5 + Math.random() * 2.2,
        swayPhase: Math.random() * Math.PI * 2,
        swaySpeed: 0.02 + Math.random() * 0.025,
        swayAmp: 0.6 + Math.random() * 1.1,
        tilt: (Math.random() - 0.5) * 0.25,
      });
    };

    const spawnFlower = (randomY = false) => {
      const isPetal = Math.random() < 0.45;
      flowers.push({
        x: Math.random() * canvas.width,
        y: randomY ? Math.random() * canvas.height : -30 - Math.random() * 100,
        size: isPetal ? 7 + Math.random() * 8 : 13 + Math.random() * 14,
        petals: Math.random() < 0.5 ? 5 : 6,
        color: flowerColors[Math.floor(Math.random() * flowerColors.length)],
        centerColor: Math.random() < 0.6 ? '#F59E0B' : '#F43F5E',
        vx: (Math.random() - 0.5) * 1.6,
        vy: 1.3 + Math.random() * 2.1,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.06,
        isPetal,
      });
    };

    const spawnConfettiCannon = (originX: number, originY: number, dirAngle: number, count = 55) => {
      for (let i = 0; i < count; i++) {
        const spread = (Math.random() - 0.5) * 1.15;
        const ang = dirAngle + spread;
        const speed = 7 + Math.random() * 11;
        confetti.push({
          x: originX,
          y: originY,
          w: 7 + Math.random() * 9,
          h: 4 + Math.random() * 6,
          vx: Math.cos(ang) * speed,
          vy: Math.sin(ang) * speed,
          color: fireworkColors[Math.floor(Math.random() * fireworkColors.length)],
          rot: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 0.25,
          alpha: 1,
          decay: 0.004 + Math.random() * 0.004,
        });
      }
    };

    // Immediate full-screen kickoff: triple fireworks, balloons, flowers, and corner cannons!
    spawnFirework();
    const t1 = window.setTimeout(spawnFirework, 220);
    const t2 = window.setTimeout(spawnFirework, 460);
    for (let i = 0; i < 20; i++) spawnBalloon(i > 9);
    for (let i = 0; i < 36; i++) spawnFlower(i < 16);
    spawnConfettiCannon(0, canvas.height, -Math.PI * 0.34, 70);
    spawnConfettiCannon(canvas.width, canvas.height, -Math.PI * 0.66, 70);
    spawnConfettiCannon(canvas.width * 0.5, canvas.height, -Math.PI * 0.5, 55);

    const fwInterval = window.setInterval(spawnFirework, 880);
    const balloonInterval = window.setInterval(() => {
      if (balloons.length < 34) spawnBalloon(true);
    }, 340);
    const flowerInterval = window.setInterval(() => {
      if (flowers.length < 62) {
        spawnFlower(false);
        spawnFlower(false);
      }
    }, 260);
    const cannonInterval = window.setInterval(() => {
      if (confetti.length < 220) {
        spawnConfettiCannon(0, canvas.height, -Math.PI * 0.33, 35);
        spawnConfettiCannon(canvas.width, canvas.height, -Math.PI * 0.67, 35);
      }
    }, 1600);

    const drawBalloon = (b: BalloonItem) => {
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.tilt + Math.sin(time * 0.03 + b.swayPhase) * 0.08);
      // String
      ctx.beginPath();
      ctx.strokeStyle = 'rgba(255,255,255,0.68)';
      ctx.lineWidth = 1.6;
      ctx.moveTo(0, b.r * 1.15);
      ctx.quadraticCurveTo(Math.sin(time * 0.08 + b.swayPhase) * 10, b.r * 1.8, 0, b.r * 2.5);
      ctx.stroke();
      // Knot
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.moveTo(-4, b.r * 1.1);
      ctx.lineTo(4, b.r * 1.1);
      ctx.lineTo(0, b.r * 1.24);
      ctx.closePath();
      ctx.fill();
      // Balloon body (slightly oval)
      ctx.beginPath();
      ctx.ellipse(0, 0, b.r * 0.88, b.r * 1.12, 0, 0, Math.PI * 2);
      ctx.fillStyle = b.color;
      ctx.fill();
      // Glossy highlight
      ctx.beginPath();
      ctx.ellipse(-b.r * 0.28, -b.r * 0.36, b.r * 0.18, b.r * 0.36, -0.45, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.52)';
      ctx.fill();
      ctx.restore();
    };

    const drawFlower = (f: FlowerItem) => {
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.rotate(f.angle);
      if (f.isPetal) {
        ctx.fillStyle = f.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, f.size, f.size * 0.52, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = f.color;
        for (let i = 0; i < f.petals; i++) {
          ctx.save();
          ctx.rotate((Math.PI * 2 * i) / f.petals);
          ctx.beginPath();
          ctx.ellipse(f.size * 0.55, 0, f.size * 0.52, f.size * 0.3, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        ctx.beginPath();
        ctx.arc(0, 0, f.size * 0.28, 0, Math.PI * 2);
        ctx.fillStyle = f.centerColor;
        ctx.fill();
      }
      ctx.restore();
    };

    const loop = () => {
      time += 1;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Update & draw balloons
      balloons = balloons.filter((b) => b.y > -b.r * 3.5);
      for (const b of balloons) {
        b.y -= b.speedY;
        b.swayPhase += b.swaySpeed;
        b.x += Math.sin(b.swayPhase) * b.swayAmp;
        drawBalloon(b);
      }

      // Update & draw flowers & petals
      flowers = flowers.filter((f) => f.y < canvas.height + 50);
      for (const f of flowers) {
        f.y += f.vy;
        f.x += f.vx + Math.sin(time * 0.02 + f.angle) * 0.7;
        f.angle += f.spin;
        drawFlower(f);
      }

      // Update & draw confetti cannons
      confetti = confetti.filter((c) => c.alpha > 0.03 && c.y < canvas.height + 40);
      for (const c of confetti) {
        c.x += c.vx;
        c.y += c.vy;
        c.vy += 0.22; // gravity
        c.vx *= 0.985;
        c.rot += c.rotSpeed;
        c.alpha -= c.decay;
        ctx.save();
        ctx.globalAlpha = Math.max(0, c.alpha);
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rot);
        ctx.fillStyle = c.color;
        ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
        ctx.restore();
      }

      // Update & draw fireworks
      fireworks = fireworks.filter((p) => p.alpha > 0.02);
      for (const p of fireworks) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.055;
        p.vx *= 0.985;
        p.alpha -= p.decay;
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      rafId = window.requestAnimationFrame(loop);
    };
    rafId = window.requestAnimationFrame(loop);

    return () => {
      window.removeEventListener('resize', resize);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearInterval(fwInterval);
      window.clearInterval(balloonInterval);
      window.clearInterval(flowerInterval);
      window.clearInterval(cannonInterval);
      window.cancelAnimationFrame(rafId);
    };
  }, [active, fullscreen]);

  if (!active) return null;
  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none ${
        fullscreen ? 'absolute inset-0 z-10' : 'fixed inset-0 z-50'
      } h-full w-full`}
    />
  );
};

export const NewYearCountdownView: React.FC = () => {
  const { churchSettings, notify } = usePortal();
  const stageRef = useRef<HTMLDivElement>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const targetEndMsRef = useRef<number | null>(null);
  const lastAnnouncedSecRef = useRef<number | null>(null);
  const customAudioRef = useRef<HTMLAudioElement | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const recordChunksRef = useRef<Blob[]>([]);
  const speechTimerRef = useRef<number | null>(null);
  const activeUtterancesRef = useRef<SpeechSynthesisUtterance[]>([]);
  const customAudioStartedRef = useRef(false);
  const guidedTimerRef = useRef<number | null>(null);

  const [nowClock, setNowClock] = useState<Date>(() => new Date());
  const [durationSeconds, setDurationSeconds] = useState(300); // 5 minutes default
  const [customHours, setCustomHours] = useState(0);
  const [customMinutes, setCustomMinutes] = useState(5);
  const [customSecs, setCustomSecs] = useState(0);
  const [targetDateTime, setTargetDateTime] = useState(() =>
    formatDateTimeLocalInput(new Date(Date.now() + 3600 * 1000))
  );
  const [remainingSeconds, setRemainingSeconds] = useState(300);
  const [running, setRunning] = useState(false);
  const [celebrating, setCelebrating] = useState(false);
  const [recording, setRecording] = useState(false);
  const [guidedCue, setGuidedCue] = useState<string | null>(null);
  const [customAudioTriggerAt, setCustomAudioTriggerAt] = useState<AudioTriggerSec>(0);

  const [voiceMode, setVoiceMode] = useState<VoiceMode>('female');
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [manualVoiceUri, setManualVoiceUri] = useState('');
  const [calloutStart, setCalloutStart] = useState<CalloutStart>(20);
  const [announceMinutes, setAnnounceMinutes] = useState(true);
  const [readSubtitleAtZero, setReadSubtitleAtZero] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [fxEnabled, setFxEnabled] = useState(true);
  const [voiceVolume, setVoiceVolume] = useState(1);
  const [fxVolume, setFxVolume] = useState(0.38);

  const [celebrationText, setCelebrationText] = useState(
    'Happy New Year 2027! Welcome to a brand new year of blessings!'
  );
  const [subtitleText, setSubtitleText] = useState(
    'A Year of Renewed Faith, Divine Favour & Spiritual Growth'
  );
  const [themeId, setThemeId] = useState('purple');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [customAudioUrl, setCustomAudioUrl] = useState<string | null>(null);
  const [customAudioName, setCustomAudioName] = useState<string>('');
  const [lastSpoken, setLastSpoken] = useState<string>('');
  const [speechStatus, setSpeechStatus] = useState<string>('');

  const theme = useMemo(
    () => COUNTDOWN_THEMES.find((t) => t.id === themeId) ?? COUNTDOWN_THEMES[0],
    [themeId]
  );

  // Live wall clock ticker
  useEffect(() => {
    const id = window.setInterval(() => setNowClock(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  // Load installed browser speech voices
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const loadVoices = () => {
      const list = window.speechSynthesis.getVoices();
      if (list.length > 0) setVoices(list);
    };
    loadVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', loadVoices);
      window.speechSynthesis.cancel();
    };
  }, []);

  // Track browser fullscreen state
  useEffect(() => {
    const onChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  // Cleanup custom audio object URL and active recorder on unmount
  useEffect(() => {
    return () => {
      if (customAudioUrl) URL.revokeObjectURL(customAudioUrl);
    };
  }, [customAudioUrl]);

  useEffect(() => {
    return () => {
      if (speechTimerRef.current !== null) {
        window.clearTimeout(speechTimerRef.current);
      }
      if (guidedTimerRef.current !== null) {
        window.clearInterval(guidedTimerRef.current);
      }
      const rec = recorderRef.current;
      if (rec && rec.state !== 'inactive') {
        rec.onstop = null;
        rec.stop();
        rec.stream.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const ensureAudioCtx = useCallback((): AudioContext | null => {
    if (typeof window === 'undefined') return null;
    if ('speechSynthesis' in window) {
      try {
        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
        }
      } catch {
        // Ignore resume errors
      }
    }
    const AudioCtor =
      window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtor) return null;
    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioCtor();
    }
    if (audioCtxRef.current.state === 'suspended') {
      void audioCtxRef.current.resume().catch(() => {});
    }
    return audioCtxRef.current;
  }, []);

  const playTickSound = useCallback(
    (finalPhase: boolean, secLeft?: number) => {
      if (!fxEnabled || !soundEnabled || fxVolume <= 0) return;
      const ctx = ensureAudioCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      // Smooth ascending musical New Year chime scale building up to the C6 fanfare at zero!
      const clamped = Math.max(1, Math.min(30, secLeft ?? 5));
      const baseFreq = finalPhase
        ? clamped <= 10
          ? ({
              10: 523.25,
              9: 554.37,
              8: 587.33,
              7: 622.25,
              6: 659.25,
              5: 659.25,
              4: 739.99,
              3: 783.99,
              2: 880.0,
              1: 987.77,
            } as Record<number, number>)[clamped] ?? 784
          : 392 + ((30 - clamped) / 20) * 125 // G4 gently rising into C5
        : 587.33;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = finalPhase ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(baseFreq, now);
      const peak = (finalPhase ? 0.14 : 0.06) * fxVolume;
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(peak, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.001, now + (finalPhase ? 0.42 : 0.12));
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + (finalPhase ? 0.44 : 0.13));

      // Subtle harmonic shimmer overtone during the final 10 seconds
      if (finalPhase) {
        const over = ctx.createOscillator();
        const oGain = ctx.createGain();
        over.type = 'sine';
        over.frequency.setValueAtTime(baseFreq * 2, now);
        oGain.gain.setValueAtTime(0.001, now);
        oGain.gain.linearRampToValueAtTime(0.045 * fxVolume, now + 0.01);
        oGain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
        over.connect(oGain);
        oGain.connect(ctx.destination);
        over.start(now);
        over.stop(now + 0.38);
      }
    },
    [ensureAudioCtx, fxEnabled, fxVolume, soundEnabled]
  );

  const playFireworkBurstFx = useCallback(() => {
    if (!fxEnabled || !soundEnabled || fxVolume <= 0) return;
    const ctx = ensureAudioCtx();
    if (!ctx) return;

    const triggerBoom = (delay: number, freq: number) => {
      const t = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(38, t + 0.42);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.22 * fxVolume, t + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.52);

      // Gentle sparkling firework crackle kept underneath the spoken greeting
      const bufferLen = Math.floor(ctx.sampleRate * 0.42);
      const buf = ctx.createBuffer(1, bufferLen, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufferLen; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferLen * 0.32));
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 2100;
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.11 * fxVolume, t);
      nGain.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(ctx.destination);
      noise.start(t);
    };

    // Warm uplifting New Year bell fanfare chord (C5 - E5 - G5 - C6 - E6)
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((freq, idx) => {
      const t = ctx.currentTime + idx * 0.095;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.13 * fxVolume, t + 0.028);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 1.8);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 1.85);
    });

    // Warm joyful applause/cheer swell layered softly underneath the voice
    const cheerLen = Math.floor(ctx.sampleRate * 3.2);
    const cheerBuf = ctx.createBuffer(1, cheerLen, ctx.sampleRate);
    const cheerData = cheerBuf.getChannelData(0);
    for (let i = 0; i < cheerLen; i++) {
      const tNorm = i / cheerLen;
      const env = Math.sin(Math.min(1, tNorm / 0.12) * (Math.PI / 2)) * Math.pow(1 - tNorm, 0.85);
      const shimmer = 0.72 + 0.28 * Math.sin(i / 480);
      cheerData[i] = (Math.random() * 2 - 1) * env * shimmer;
    }
    const cheerSrc = ctx.createBufferSource();
    cheerSrc.buffer = cheerBuf;
    const cheerFilter = ctx.createBiquadFilter();
    cheerFilter.type = 'bandpass';
    cheerFilter.frequency.value = 1150;
    cheerFilter.Q.value = 0.7;
    const cheerGain = ctx.createGain();
    cheerGain.gain.setValueAtTime(0.09 * fxVolume, ctx.currentTime);
    cheerSrc.connect(cheerFilter);
    cheerFilter.connect(cheerGain);
    cheerGain.connect(ctx.destination);
    cheerSrc.start(ctx.currentTime + 0.08);

    // Slight stagger so "Happy New Year!" starts crystal clear before the big booms
    triggerBoom(0.55, 132);
    triggerBoom(1.45, 118);
    triggerBoom(2.35, 138);
    triggerBoom(3.25, 122);
  }, [ensureAudioCtx, fxEnabled, fxVolume, soundEnabled]);

  const buildUtterance = useCallback(
    (
      text: string,
      presetId: VoicePresetId,
      isCelebration = false,
      options?: { secLeft?: number; forceLocalFallback?: boolean }
    ) => {
      const preset = VOICE_PRESETS.find((p) => p.id === presetId) ?? VOICE_PRESETS[0];
      const availableVoices =
        voices.length > 0
          ? voices
          : typeof window !== 'undefined' && 'speechSynthesis' in window
          ? window.speechSynthesis.getVoices()
          : [];
      const voicePool = options?.forceLocalFallback
        ? availableVoices.filter((v) => !v.name.toLowerCase().includes('online'))
        : availableVoices;
      const chosenVoice = pickVoiceForPreset(
        voicePool.length > 0 ? voicePool : availableVoices,
        presetId,
        !options?.forceLocalFallback && voiceMode === presetId ? manualVoiceUri : ''
      );
      const utter = new SpeechSynthesisUtterance(text);
      if (chosenVoice) {
        utter.voice = chosenVoice;
        utter.lang = chosenVoice.lang;
      }
      const targetPitch =
        preset.id === 'kid' && isRealKidVoice(chosenVoice) && preset.realChildPitch
          ? preset.realChildPitch
          : preset.pitch;
      utter.pitch = targetPitch;
      // Natural, clear whole-number pronunciation (gentle 1.06 pace for 11-30 so words stay proud & clear)
      const numSec = options?.secLeft;
      const baseRate = isCelebration ? preset.celebrationRate : preset.rate;
      utter.rate =
        !isCelebration && typeof numSec === 'number' && numSec > 10 && numSec <= 30
          ? Math.max(0.95, Math.min(1.08, baseRate + 0.06))
          : !isCelebration && typeof numSec === 'number' && numSec > 0 && numSec <= 10
          ? Math.max(0.94, Math.min(1.02, baseRate))
          : baseRate;
      utter.volume = Math.max(0, Math.min(1, voiceVolume));
      return utter;
    },
    [manualVoiceUri, voiceMode, voiceVolume, voices]
  );

  const pickCountdownVoiceId = useCallback(
    (mode: VoiceMode, secLeft?: number): VoicePresetId => {
      if (mode === 'both') {
        return (secLeft ?? 0) % 2 === 0 ? 'male' : 'female';
      }
      if (mode === 'all') {
        const order: VoicePresetId[] = ['male', 'female', 'kid'];
        return order[Math.abs((secLeft ?? 0) - 1) % 3];
      }
      return mode;
    },
    []
  );

  const speakSequence = useCallback(
    (
      items: Array<{ text: string; presetId: VoicePresetId }>,
      isCelebration = false,
      options?: { secLeft?: number; cancelPrevious?: boolean }
    ) => {
      if (!soundEnabled || typeof window === 'undefined' || !('speechSynthesis' in window)) {
        return;
      }
      const cleanItems = items.filter((item) => item.text.trim().length > 0);
      if (cleanItems.length === 0) return;

      const synth = window.speechSynthesis;
      if (speechTimerRef.current !== null) {
        window.clearTimeout(speechTimerRef.current);
        speechTimerRef.current = null;
      }

      const fireQueue = () => {
        if (synth.paused) synth.resume();
        setLastSpoken(cleanItems.map((i) => i.text).join(' • '));
        // Keep references so Chrome never garbage-collects utterances mid-speech
        const keepRef = (u: SpeechSynthesisUtterance) => {
          activeUtterancesRef.current.push(u);
          if (activeUtterancesRef.current.length > 12) {
            activeUtterancesRef.current = activeUtterancesRef.current.slice(-6);
          }
          const cleanup = () => {
            activeUtterancesRef.current = activeUtterancesRef.current.filter((x) => x !== u);
          };
          u.onend = cleanup;
          return cleanup;
        };

        cleanItems.forEach((item) => {
          const utter = buildUtterance(item.text, item.presetId, isCelebration, {
            secLeft: options?.secLeft,
          });
          const cleanup = keepRef(utter);
          utter.onstart = () => {
            setSpeechStatus(`Speaking (${utter.voice?.name || 'System Voice'})`);
          };
          utter.onerror = (ev) => {
            cleanup();
            // Do NOT retry canceled/interrupted utterances (prevents infinite feedback loop & silent deadlock)
            if (ev.error === 'canceled' || ev.error === 'interrupted') return;
            setSpeechStatus(`Voice error: ${ev.error} — trying local voice`);
            const fallback = buildUtterance(item.text, item.presetId, isCelebration, {
              secLeft: options?.secLeft,
              forceLocalFallback: true,
            });
            const fbCleanup = keepRef(fallback);
            fallback.onstart = () => {
              setSpeechStatus(`Speaking fallback (${fallback.voice?.name || 'Device Voice'})`);
            };
            fallback.onerror = (fbEv) => {
              fbCleanup();
              if (fbEv.error !== 'canceled' && fbEv.error !== 'interrupted') {
                setSpeechStatus(`Speech blocked: ${fbEv.error}`);
              }
            };
            synth.speak(fallback);
          };
          synth.speak(utter);
        });
      };

      const shouldCancel =
        options?.cancelPrevious !== undefined ? options.cancelPrevious : isCelebration;

      if (shouldCancel && (synth.speaking || synth.pending)) {
        synth.cancel();
        speechTimerRef.current = window.setTimeout(fireQueue, isCelebration ? 95 : 40);
      } else {
        fireQueue();
      }
    },
    [buildUtterance, soundEnabled]
  );

  const speakPhrase = useCallback(
    (text: string, isCelebration = false, secLeft?: number) => {
      const chosenId = pickCountdownVoiceId(voiceMode, secLeft);
      // Do NOT cancel cloud/active speech during rapid 1s countdown unless queue is clearly lagging
      const isFinalNumber = !isCelebration && typeof secLeft === 'number' && secLeft > 0;
      const synthLagging =
        typeof window !== 'undefined' &&
        'speechSynthesis' in window &&
        activeUtterancesRef.current.length >= 2;
      speakSequence([{ text, presetId: chosenId }], isCelebration, {
        secLeft,
        cancelPrevious: isFinalNumber ? synthLagging : true,
      });
    },
    [pickCountdownVoiceId, speakSequence, voiceMode]
  );

  const buildCelebrationScript = useCallback(
    (mode: VoiceMode): Array<{ text: string; presetId: VoicePresetId }> => {
      const mainLine = celebrationText.trim() || 'Happy New Year 2027!';
      const subLine = readSubtitleAtZero ? subtitleText.trim() : '';

      if (mode === 'both') {
        return [
          { text: mainLine, presetId: 'female' },
          {
            text: subLine || 'Happy, happy New Year 2027! God bless you all!',
            presetId: 'male',
          },
        ];
      }
      if (mode === 'all') {
        return [
          { text: 'Happy New Year 2027!', presetId: 'kid' },
          { text: mainLine, presetId: 'female' },
          { text: subLine || 'God bless you all in this new year!', presetId: 'male' },
        ];
      }
      const list: Array<{ text: string; presetId: VoicePresetId }> = [
        { text: mainLine, presetId: mode },
      ];
      if (subLine) {
        list.push({ text: subLine, presetId: mode });
      }
      return list;
    },
    [celebrationText, readSubtitleAtZero, subtitleText]
  );

  const triggerCelebration = useCallback(() => {
    setCelebrating(true);
    setRunning(false);
    targetEndMsRef.current = null;
    playFireworkBurstFx();
    if (soundEnabled && customAudioUrl && customAudioRef.current) {
      if (customAudioTriggerAt === 0 || !customAudioStartedRef.current) {
        customAudioStartedRef.current = true;
        customAudioRef.current.currentTime = 0;
        void customAudioRef.current.play().catch(() => {
          speakSequence(buildCelebrationScript(voiceMode), true);
        });
      }
    } else {
      speakSequence(buildCelebrationScript(voiceMode), true);
    }
  }, [
    buildCelebrationScript,
    customAudioTriggerAt,
    customAudioUrl,
    playFireworkBurstFx,
    soundEnabled,
    speakSequence,
    voiceMode,
  ]);

  // High-accuracy countdown loop
  useEffect(() => {
    if (!running) return;
    if (targetEndMsRef.current === null) {
      targetEndMsRef.current = Date.now() + remainingSeconds * 1000;
    }

    const tick = () => {
      if (targetEndMsRef.current === null) return;
      const msLeft = targetEndMsRef.current - Date.now();
      const secLeft = Math.max(0, Math.ceil(msLeft / 1000));

      setRemainingSeconds(secLeft);

      if (secLeft !== lastAnnouncedSecRef.current) {
        lastAnnouncedSecRef.current = secLeft;

        if (secLeft === 0) {
          triggerCelebration();
          return;
        }

        // Trigger synced real-person countdown recording (e.g. starts at 20s, 10s, or 5s)
        if (
          soundEnabled &&
          customAudioUrl &&
          customAudioRef.current &&
          customAudioTriggerAt > 0 &&
          secLeft <= customAudioTriggerAt &&
          !customAudioStartedRef.current
        ) {
          customAudioStartedRef.current = true;
          const offsetSec = Math.max(0, customAudioTriggerAt - secLeft);
          customAudioRef.current.currentTime = offsetSec;
          void customAudioRef.current.play().catch(() => {});
          setLastSpoken(`Playing real-voice countdown recording (${secLeft}s left)`);
        }

        const realClipPlaying = Boolean(
          soundEnabled && customAudioUrl && customAudioTriggerAt > 0 && customAudioStartedRef.current
        );

        if (secLeft <= calloutStart) {
          playTickSound(true, secLeft);
          if (!realClipPlaying) {
            speakPhrase(spokenNumberText(secLeft), false, secLeft);
          }
        } else if (announceMinutes && secLeft === 30) {
          playTickSound(false);
          if (!realClipPlaying) {
            speakPhrase('Thirty seconds remaining', false, secLeft);
          }
        } else if (
          announceMinutes &&
          secLeft > 0 &&
          ((secLeft % 3600 === 0 && secLeft <= 10800) ||
            secLeft === 1800 ||
            secLeft === 900 ||
            secLeft === 600 ||
            (secLeft % 60 === 0 && secLeft <= 300))
        ) {
          playTickSound(false);
          if (!realClipPlaying) {
            if (secLeft >= 3600) {
              const hrs = secLeft / 3600;
              speakPhrase(
                hrs === 1 ? 'One hour remaining' : `${hrs} hours remaining`,
                false,
                secLeft
              );
            } else {
              const mins = secLeft / 60;
              speakPhrase(
                mins === 1 ? 'One minute remaining' : `${mins} minutes remaining`,
                false,
                secLeft
              );
            }
          }
        } else if (secLeft <= 15) {
          playTickSound(false);
        }
      }
    };

    tick();
    const id = window.setInterval(tick, 120);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    running,
    calloutStart,
    announceMinutes,
    customAudioTriggerAt,
    customAudioUrl,
    soundEnabled,
    playTickSound,
    speakPhrase,
    triggerCelebration,
  ]);

  const speakStartSync = useCallback(
    (startSec: number) => {
      if (!soundEnabled) return;
      if (startSec <= calloutStart) {
        playTickSound(true, startSec);
        const useRealClip = Boolean(
          customAudioUrl && customAudioRef.current && customAudioTriggerAt >= startSec
        );
        if (useRealClip && customAudioRef.current) {
          customAudioStartedRef.current = true;
          customAudioRef.current.currentTime = Math.max(0, customAudioTriggerAt - startSec);
          void customAudioRef.current.play().catch(() => {});
          setLastSpoken(`Playing real-voice countdown recording (${startSec}s left)`);
        } else {
          speakSequence(
            [
              {
                text: spokenNumberText(startSec),
                presetId: pickCountdownVoiceId(voiceMode, startSec),
              },
            ],
            false,
            { secLeft: startSec, cancelPrevious: true }
          );
        }
      } else {
        playTickSound(false);
        speakSequence(
          [
            {
              text: formatStartAnnouncement(startSec),
              presetId: pickCountdownVoiceId(voiceMode, startSec),
            },
          ],
          false,
          { cancelPrevious: true }
        );
      }
    },
    [
      calloutStart,
      customAudioTriggerAt,
      customAudioUrl,
      pickCountdownVoiceId,
      playTickSound,
      soundEnabled,
      speakSequence,
      voiceMode,
    ]
  );

  const handleStartPause = () => {
    ensureAudioCtx();
    if (celebrating) {
      setCelebrating(false);
      customAudioStartedRef.current = false;
      activeUtterancesRef.current = [];
      setRemainingSeconds(durationSeconds);
      lastAnnouncedSecRef.current = durationSeconds;
      targetEndMsRef.current = Date.now() + durationSeconds * 1000;
      speakStartSync(durationSeconds);
      setRunning(true);
      return;
    }
    if (running) {
      // Pause cleanly keeping exact remaining seconds
      if (targetEndMsRef.current !== null) {
        const left = Math.max(0, Math.ceil((targetEndMsRef.current - Date.now()) / 1000));
        setRemainingSeconds(left);
      }
      targetEndMsRef.current = null;
      setRunning(false);
      activeUtterancesRef.current = [];
      window.speechSynthesis?.cancel();
      customAudioRef.current?.pause();
    } else {
      const startSec = remainingSeconds > 0 ? remainingSeconds : durationSeconds;
      if (startSec <= 0) return;
      customAudioStartedRef.current = false;
      activeUtterancesRef.current = [];
      setRemainingSeconds(startSec);
      lastAnnouncedSecRef.current = startSec;
      targetEndMsRef.current = Date.now() + startSec * 1000;
      setCelebrating(false);
      speakStartSync(startSec);
      setRunning(true);
    }
  };

  const handleReset = () => {
    setRunning(false);
    setCelebrating(false);
    targetEndMsRef.current = null;
    lastAnnouncedSecRef.current = null;
    customAudioStartedRef.current = false;
    activeUtterancesRef.current = [];
    window.speechSynthesis?.cancel();
    if (customAudioRef.current) {
      customAudioRef.current.pause();
      customAudioRef.current.currentTime = 0;
    }
    setRemainingSeconds(durationSeconds);
    setLastSpoken('');
    setSpeechStatus('');
  };

  const selectDuration = (seconds: number) => {
    setRunning(false);
    setCelebrating(false);
    targetEndMsRef.current = null;
    lastAnnouncedSecRef.current = null;
    customAudioStartedRef.current = false;
    activeUtterancesRef.current = [];
    window.speechSynthesis?.cancel();
    customAudioRef.current?.pause();
    setDurationSeconds(seconds);
    setRemainingSeconds(seconds);
    setCustomHours(Math.floor(seconds / 3600));
    setCustomMinutes(Math.floor((seconds % 3600) / 60));
    setCustomSecs(seconds % 60);
  };

  const applyCustomDuration = () => {
    const total = Math.max(
      1,
      Math.min(86400 * 7, customHours * 3600 + customMinutes * 60 + customSecs)
    );
    selectDuration(total);
  };

  const applyRealTimeTarget = (autoStart = true) => {
    const parsed = new Date(targetDateTime);
    if (Number.isNaN(parsed.getTime())) {
      notify({ type: 'warning', title: 'Invalid target date/time' });
      return;
    }
    const diffSec = Math.ceil((parsed.getTime() - Date.now()) / 1000);
    if (diffSec <= 0) {
      notify({
        type: 'warning',
        title: 'Choose a future time',
        description: 'Pick a time ahead of the current clock.',
      });
      return;
    }
    selectDuration(diffSec);
    if (autoStart) {
      targetEndMsRef.current = parsed.getTime();
      setRunning(true);
    }
    notify({
      type: 'success',
      title: `Real-time target set (${parsed.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})`,
      description: autoStart
        ? 'Countdown is now synced to real clock time!'
        : 'Press Start when ready.',
    });
  };

  const previewVoiceMode = (mode: VoiceMode) => {
    ensureAudioCtx();
    setVoiceMode(mode);
    setManualVoiceUri('');
    if (!soundEnabled || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const countPreview: Array<{ text: string; presetId: VoicePresetId }> =
      mode === 'both'
        ? [
            { text: '5', presetId: 'female' },
            { text: '4', presetId: 'male' },
            { text: '3', presetId: 'female' },
            { text: '2', presetId: 'male' },
            { text: '1', presetId: 'female' },
          ]
        : mode === 'all'
        ? [
            { text: '3', presetId: 'kid' },
            { text: '2', presetId: 'female' },
            { text: '1', presetId: 'male' },
          ]
        : [{ text: '5, 4, 3, 2, 1.', presetId: mode }];
    speakSequence([...countPreview, ...buildCelebrationScript(mode)], true);
  };

  const handleTestCountdownFrom = (seconds: number) => {
    ensureAudioCtx();
    setRunning(false);
    setCelebrating(false);
    customAudioStartedRef.current = false;
    activeUtterancesRef.current = [];
    if (customAudioRef.current) {
      customAudioRef.current.pause();
      customAudioRef.current.currentTime = 0;
    }
    targetEndMsRef.current = Date.now() + seconds * 1000;
    lastAnnouncedSecRef.current = seconds;
    setRemainingSeconds(seconds);
    speakStartSync(seconds);
    setRunning(true);
  };

  const stopGuidedCue = () => {
    if (guidedTimerRef.current !== null) {
      window.clearInterval(guidedTimerRef.current);
      guidedTimerRef.current = null;
    }
    setGuidedCue(null);
  };

  const handleToggleRecordVoice = async (guidedSeconds?: AudioTriggerSec) => {
    if (recording && recorderRef.current) {
      stopGuidedCue();
      recorderRef.current.stop();
      setRecording(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      recordChunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) recordChunksRef.current.push(ev.data);
      };
      recorder.onstop = () => {
        stopGuidedCue();
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(recordChunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        if (customAudioUrl) URL.revokeObjectURL(customAudioUrl);
        const url = URL.createObjectURL(blob);
        setCustomAudioUrl(url);
        if (guidedSeconds && guidedSeconds > 0) {
          setCustomAudioTriggerAt(guidedSeconds);
          setCustomAudioName(`Real-people ${guidedSeconds}→0 recording (${new Date().toLocaleTimeString()})`);
        } else {
          setCustomAudioName(`Recorded voice (${new Date().toLocaleTimeString()})`);
        }
        notify({
          type: 'success',
          title: 'Real voice recording saved!',
          description:
            guidedSeconds && guidedSeconds > 0
              ? `Synced to play automatically starting at ${guidedSeconds} seconds left!`
              : 'Your real voice will play automatically when the timer reaches your chosen trigger.',
        });
      };
      recorderRef.current = recorder;
      recorder.start();
      setRecording(true);

      if (guidedSeconds && guidedSeconds > 0) {
        let count = guidedSeconds;
        setGuidedCue(`Say aloud: "${COUNT_WORDS[count] ?? count}"`);
        guidedTimerRef.current = window.setInterval(() => {
          count -= 1;
          if (count > 0) {
            setGuidedCue(`Say aloud: "${COUNT_WORDS[count] ?? count}"`);
          } else if (count === 0) {
            setGuidedCue(`Say aloud: "${celebrationText}"`);
          } else {
            setGuidedCue('Shout & cheer! Click Stop Rec when finished.');
            if (guidedTimerRef.current !== null) {
              window.clearInterval(guidedTimerRef.current);
              guidedTimerRef.current = null;
            }
          }
        }, 1000);
      } else {
        setGuidedCue(null);
      }
    } catch {
      notify({
        type: 'error',
        title: 'Microphone unavailable',
        description: 'Allow microphone permission or upload an MP3/WAV recording instead.',
      });
    }
  };

  const syncToMidnight2027 = () => {
    const now = new Date();
    const target = new Date(2027, 0, 1, 0, 0, 0, 0);
    const diffSec = Math.max(1, Math.ceil((target.getTime() - now.getTime()) / 1000));
    if (diffSec <= 0 || now.getFullYear() >= 2027) {
      notify({
        type: 'info',
        title: 'Midnight 2027 has already passed',
        description: 'Use 5 min, 3 min, or any quick preset instead!',
      });
      return;
    }
    selectDuration(diffSec);
    setRunning(false);
    notify({
      type: 'success',
      title: 'Synced to Midnight — Jan 1, 2027',
      description: 'Press Start to begin the live countdown to 12:00 AM!',
    });
  };

  const handleTestVoice = () => {
    ensureAudioCtx();
    const startNums =
      calloutStart === 3 ? [3, 2, 1] : calloutStart === 10 ? [10, 9, 8] : [5, 4, 3, 2, 1];
    const countSeq = startNums.map((n) => ({
      text: spokenNumberText(n),
      presetId: pickCountdownVoiceId(voiceMode, n),
    }));
    speakSequence([...countSeq, ...buildCelebrationScript(voiceMode)], true);
    if (fxEnabled) playFireworkBurstFx();
  };

  const toggleFullscreen = async () => {
    const el = stageRef.current;
    if (!el) return;
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await el.requestFullscreen();
      }
    } catch {
      notify({
        type: 'warning',
        title: 'Fullscreen unavailable',
        description: 'Your browser blocked fullscreen mode for this tab.',
      });
    }
  };

  const handleCustomAudioUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (customAudioUrl) URL.revokeObjectURL(customAudioUrl);
    const url = URL.createObjectURL(file);
    setCustomAudioUrl(url);
    setCustomAudioName(file.name);
    notify({
      type: 'success',
      title: 'Custom celebration audio loaded',
      description: `${file.name} will play when the countdown hits zero!`,
    });
  };

  const timeParts = formatTime(remainingSeconds);
  const inFinalCallout = running && remainingSeconds > 0 && remainingSeconds <= calloutStart;
  const activeSinglePreset: VoicePresetId =
    voiceMode === 'both' || voiceMode === 'all' ? 'female' : voiceMode;
  const activeVoiceInfo = pickVoiceForPreset(voices, activeSinglePreset, manualVoiceUri);
  const isMultiVoice = voiceMode === 'both' || voiceMode === 'all';

  return (
    <div className="space-y-5">
      {customAudioUrl && <audio ref={customAudioRef} src={customAudioUrl} preload="auto" />}

      {!isFullscreen && <CelebrationOverlayCanvas active={celebrating} fullscreen={false} />}

      {/* Quick Close button floating above full-screen celebration spray */}
      {celebrating && !isFullscreen && (
        <button
          type="button"
          onClick={handleReset}
          className="fixed top-4 right-4 z-[60] inline-flex items-center gap-1.5 rounded-full border-2 border-[#FACC15] bg-[#06133D]/92 px-4 py-2 text-xs font-black text-white shadow-2xl hover:bg-[#0754C8]"
        >
          <X className="h-4 w-4 text-[#FACC15]" />
          <span>Stop Celebration</span>
        </button>
      )}

      {/* Live Full-Screen Capable Countdown Stage */}
      <div
        ref={stageRef}
        style={{ background: theme.bg }}
        className={`relative overflow-hidden rounded-3xl border-2 border-[#FACC15]/50 shadow-2xl text-white flex flex-col items-center justify-between text-center select-none ${
          isFullscreen ? 'min-h-screen w-screen rounded-none border-0 p-10' : 'min-h-[460px] p-6 sm:p-10'
        }`}
      >
        {isFullscreen && <CelebrationOverlayCanvas active={celebrating} fullscreen />}

        {/* Subtle glowing golden radial ring behind counter */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#FACC15]/25 transition-all duration-300 ${
            inFinalCallout
              ? 'h-[360px] w-[360px] sm:h-[460px] sm:w-[460px] scale-110 border-[#FACC15]/70 shadow-[0_0_90px_rgba(250,204,21,0.35)]'
              : 'h-[300px] w-[300px] sm:h-[380px] sm:w-[380px]'
          }`}
        />

        {/* Stage Top Bar */}
        <div className="relative z-20 flex w-full items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className="inline-flex items-center gap-1.5 rounded-full border px-4 py-1 text-[11px] font-black uppercase tracking-[0.2em] bg-black/40 backdrop-blur-xs"
              style={{ borderColor: theme.accent, color: theme.accent }}
            >
              <Sparkles className="h-3.5 w-3.5" />
              {churchSettings.churchName}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-black/45 px-3 py-1 text-xs font-extrabold tabular-nums text-white">
              <Clock className="h-3.5 w-3.5 text-[#FACC15]" />
              Live: {formatClock12(nowClock)}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {celebrating && isFullscreen && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#FACC15] bg-[#06133D]/90 px-3 py-1.5 text-xs font-black text-white hover:bg-[#0754C8] transition"
                title="Stop celebration spray"
              >
                <X className="h-4 w-4 text-[#FACC15]" />
                <span>Stop Spray</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setSoundEnabled((s) => !s)}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-black/45 px-3 py-1.5 text-xs font-bold text-white hover:bg-black/70 transition"
              title="Mute or unmute sound"
            >
              {soundEnabled ? <Volume2 className="h-4 w-4 text-[#FACC15]" /> : <VolumeX className="h-4 w-4 text-rose-400" />}
              <span className="hidden sm:inline">{soundEnabled ? 'Sound On' : 'Muted'}</span>
            </button>
            <button
              type="button"
              onClick={toggleFullscreen}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-black/45 px-3 py-1.5 text-xs font-bold text-white hover:bg-black/70 transition"
              title="Toggle fullscreen for TikTok Live / Projector"
            >
              {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
              <span className="hidden sm:inline">{isFullscreen ? 'Exit Full' : 'Fullscreen'}</span>
            </button>
          </div>
        </div>

        {/* Center Main Display */}
        <div className="relative z-20 my-auto flex flex-col items-center py-6">
          {celebrating ? (
            <div className="space-y-4 animate-bounce">
              <p
                style={{ color: theme.accent, fontFamily: '"Yellowtail", cursive' }}
                className="text-4xl sm:text-6xl drop-shadow-[0_4px_18px_rgba(0,0,0,0.75)]"
              >
                Welcome To 2027!
              </p>
              <h1
                style={{
                  fontFamily: '"Archivo Black", "Montserrat", sans-serif',
                  backgroundImage:
                    'linear-gradient(180deg, #FFF7B2 0%, #FACC15 45%, #EAB308 75%, #FEF08A 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  filter: 'drop-shadow(0 8px 24px rgba(0,0,0,0.72))',
                }}
                className={`${
                  celebrationText.length > 30
                    ? 'max-w-4xl text-4xl sm:text-5xl md:text-6xl leading-[1.06]'
                    : 'text-5xl sm:text-7xl md:text-8xl leading-[0.95]'
                } font-black uppercase tracking-tight`}
              >
                {celebrationText}
              </h1>
              <p className="mx-auto max-w-2xl text-base sm:text-xl font-bold italic text-[#FEF08A] drop-shadow">
                {subtitleText}
              </p>
            </div>
          ) : inFinalCallout ? (
            <div className="space-y-2">
              <p
                style={{ color: theme.accent }}
                className="text-sm sm:text-lg font-black uppercase tracking-[0.3em]"
              >
                Get Ready For 2027
              </p>
              <div
                style={{
                  fontFamily: '"Archivo Black", "Montserrat", sans-serif',
                  backgroundImage:
                    'linear-gradient(180deg, #FFFFFF 0%, #FEF08A 40%, #FACC15 80%, #CA8A04 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  filter: 'drop-shadow(0 12px 32px rgba(250,204,21,0.55))',
                }}
                className="text-[140px] sm:text-[210px] font-black leading-none tabular-nums"
              >
                {remainingSeconds}
              </div>
              <p className="inline-flex items-center gap-2 rounded-full border border-[#FACC15]/60 bg-black/55 px-5 py-1.5 text-base sm:text-2xl font-black uppercase tracking-widest text-[#FEF08A] shadow-xl">
                <Volume2 className="h-5 w-5 text-[#FACC15]" />
                <span>
                  {COUNT_WORDS[remainingSeconds] ?? `${remainingSeconds}!`}{' '}
                  <span className="text-xs sm:text-sm font-bold text-white/80">
                    ({pickCountdownVoiceId(voiceMode, remainingSeconds).toUpperCase()} LEADING)
                  </span>
                </span>
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <p
                style={{ color: theme.accent }}
                className="text-xs sm:text-sm font-black uppercase tracking-[0.28em]"
              >
                New Year Crossover Countdown • 2026 → 2027
              </p>

              <div className="flex items-center justify-center gap-2 sm:gap-5 tabular-nums">
                {timeParts.showHours && (
                  <>
                    <div className="rounded-3xl border-2 border-[#FACC15]/55 bg-black/50 px-4 py-3 sm:px-7 sm:py-5 backdrop-blur-md shadow-2xl">
                      <span
                        style={{ fontFamily: '"Archivo Black", "Montserrat", sans-serif' }}
                        className="block text-5xl sm:text-7xl md:text-8xl font-black leading-none text-white"
                      >
                        {timeParts.hours}
                      </span>
                      <span className="mt-1 block text-[10px] sm:text-xs font-extrabold uppercase tracking-[0.22em] text-[#FEF08A]">
                        Hours
                      </span>
                    </div>
                    <span className="text-4xl sm:text-6xl font-black text-[#FACC15]">:</span>
                  </>
                )}
                <div className="rounded-3xl border-2 border-[#FACC15]/55 bg-black/50 px-5 py-3 sm:px-8 sm:py-5 backdrop-blur-md shadow-2xl">
                  <span
                    style={{ fontFamily: '"Archivo Black", "Montserrat", sans-serif' }}
                    className="block text-6xl sm:text-8xl md:text-9xl font-black leading-none text-white"
                  >
                    {timeParts.mins}
                  </span>
                  <span className="mt-1 block text-[10px] sm:text-xs font-extrabold uppercase tracking-[0.22em] text-[#FEF08A]">
                    Minutes
                  </span>
                </div>
                <span className="text-4xl sm:text-6xl font-black text-[#FACC15]">:</span>
                <div className="rounded-3xl border-2 border-[#FACC15]/55 bg-black/50 px-5 py-3 sm:px-8 sm:py-5 backdrop-blur-md shadow-2xl">
                  <span
                    style={{
                      fontFamily: '"Archivo Black", "Montserrat", sans-serif',
                      color: theme.accent,
                    }}
                    className="block text-6xl sm:text-8xl md:text-9xl font-black leading-none"
                  >
                    {timeParts.secs}
                  </span>
                  <span className="mt-1 block text-[10px] sm:text-xs font-extrabold uppercase tracking-[0.22em] text-white/90">
                    Seconds
                  </span>
                </div>
              </div>

              <p className="mx-auto max-w-2xl text-sm sm:text-base font-semibold italic text-white/90">
                {subtitleText}
              </p>
            </div>
          )}

          {(lastSpoken || speechStatus) && (
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              {lastSpoken && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-black/50 border border-white/20 px-4 py-1 text-xs font-semibold text-[#FEF08A]">
                  <Volume2 className="h-3.5 w-3.5" />
                  Last spoken: &ldquo;{lastSpoken}&rdquo;
                </span>
              )}
              {speechStatus && (
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold ${
                    speechStatus.startsWith('Speech blocked') || speechStatus.startsWith('Voice error')
                      ? 'bg-rose-950/80 border-rose-400 text-rose-200'
                      : 'bg-emerald-950/75 border-emerald-400/60 text-emerald-200'
                  }`}
                >
                  {speechStatus}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Stage Bottom Action Bar */}
        <div className="relative z-20 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={handleStartPause}
            className="inline-flex items-center gap-2 rounded-full px-7 py-3 text-sm font-black uppercase tracking-wider shadow-xl transition hover:scale-105"
            style={{
              background: running
                ? '#DC2626'
                : 'linear-gradient(90deg, #FACC15 0%, #FEF08A 50%, #FACC15 100%)',
              color: running ? '#FFFFFF' : '#06133D',
            }}
          >
            {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            <span>{running ? 'Pause' : celebrating ? 'Restart' : 'Start Countdown'}</span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-2 rounded-full border-2 border-white/35 bg-black/45 px-5 py-3 text-xs font-extrabold uppercase tracking-wider text-white hover:bg-black/70 transition"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Reset</span>
          </button>

          <button
            type="button"
            onClick={() => handleTestCountdownFrom(20)}
            className="inline-flex items-center gap-2 rounded-full border-2 border-sky-400/80 bg-sky-600/85 px-5 py-3 text-xs font-extrabold uppercase tracking-wider text-white hover:bg-sky-500 transition shadow-lg"
            title="Test the full 20, 19, 18, 17, 16… 1 countdown into Happy New Year!"
          >
            <Play className="h-4 w-4" />
            <span>Test 20→0</span>
          </button>

          <button
            type="button"
            onClick={() => handleTestCountdownFrom(5)}
            className="inline-flex items-center gap-2 rounded-full border-2 border-emerald-400/80 bg-emerald-600/85 px-5 py-3 text-xs font-extrabold uppercase tracking-wider text-white hover:bg-emerald-500 transition shadow-lg"
            title="Run a live 5-4-3-2-1 countdown into Happy New Year with voice, balloons, flowers & fireworks!"
          >
            <Play className="h-4 w-4" />
            <span>Test 5→0</span>
          </button>

          <button
            type="button"
            onClick={handleTestVoice}
            className="inline-flex items-center gap-2 rounded-full border-2 border-[#FACC15]/70 bg-black/55 px-5 py-3 text-xs font-extrabold uppercase tracking-wider text-[#FEF08A] hover:bg-black/80 transition"
          >
            <Volume2 className="h-4 w-4" />
            <span>Test Voice</span>
          </button>

          <button
            type="button"
            onClick={() => {
              ensureAudioCtx();
              triggerCelebration();
            }}
            className="inline-flex items-center gap-2 rounded-full border-2 border-pink-400/80 bg-pink-600/85 px-5 py-3 text-xs font-extrabold uppercase tracking-wider text-white hover:bg-pink-500 transition shadow-lg"
            title="Preview full-screen balloons, flowers, confetti cannons & fireworks!"
          >
            <PartyPopper className="h-4 w-4" />
            <span>Preview Spray</span>
          </button>
        </div>
      </div>

      {/* Setup & Sound Controls Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* LEFT: Voice Selector (Male / Female / Kid) + Custom Audio */}
        <div className="lg:col-span-6 rounded-2xl border border-[#C5CEDB] bg-white p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-extrabold text-[#071B57]">
                1. Choose Countdown Voice Sound
              </h3>
              <p className="text-xs text-slate-500">
                Pick <strong>Male</strong>, <strong>Female</strong>, <strong>Kid</strong>, <strong>Both (M + F)</strong>, or <strong>All Voices (3)</strong> to count down and read the New Year greeting &amp; blessing!
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {VOICE_MODE_CARDS.map((card) => {
              const active = voiceMode === card.id;
              const isCombo = card.id === 'both' || card.id === 'all';
              return (
                <div
                  key={card.id}
                  onClick={() => {
                    setVoiceMode(card.id);
                    setManualVoiceUri('');
                  }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      setVoiceMode(card.id);
                      setManualVoiceUri('');
                    }
                  }}
                  className={`cursor-pointer rounded-2xl border-2 p-3 text-left transition flex flex-col justify-between gap-2 ${
                    active
                      ? isCombo
                        ? 'border-emerald-600 bg-emerald-50 shadow-xs'
                        : 'border-[#0754C8] bg-[#EAF3FF] shadow-xs'
                      : 'border-[#C5CEDB] bg-[#F8FAFF] hover:bg-white'
                  }`}
                >
                  <div>
                    <p
                      className={`text-xs font-black ${
                        active
                          ? isCombo
                            ? 'text-emerald-800'
                            : 'text-[#0754C8]'
                          : 'text-[#071B57]'
                      }`}
                    >
                      {card.label}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5">{card.desc}</p>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      previewVoiceMode(card.id);
                    }}
                    className="inline-flex w-fit items-center gap-1 rounded-full bg-white border border-[#C5CEDB] px-2.5 py-0.5 text-[10px] font-bold text-[#0754C8] hover:bg-[#0754C8] hover:text-white transition"
                  >
                    <Volume2 className="h-3 w-3" />
                    <span>Hear</span>
                  </button>
                </div>
              );
            })}
          </div>

          {voices.length > 0 && (
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-[11px] font-bold text-[#071B57]">
                  {isMultiVoice
                    ? `Multi-Voice Active: ${
                        voiceMode === 'both'
                          ? 'Male + Female auto-matched'
                          : 'Male + Female + Kid auto-matched'
                      }`
                    : `Installed Device Voice: ${activeVoiceInfo?.name || 'System Default'}`}
                </label>
                {activeVoiceInfo && isNaturalVoice(activeVoiceInfo) ? (
                  <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-extrabold text-emerald-700">
                    ★ HD Natural Voice
                  </span>
                ) : (
                  <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-extrabold text-amber-800">
                    Standard Voice
                  </span>
                )}
              </div>
              {!isMultiVoice && (
                <select
                  value={manualVoiceUri}
                  onChange={(e) => setManualVoiceUri(e.target.value)}
                  className="w-full rounded-xl border border-[#C5CEDB] bg-white px-3 py-2 text-xs font-semibold text-[#06133D]"
                >
                  <option value="">Auto-pick best natural {voiceMode} voice</option>
                  {[...voices]
                    .sort((a, b) => voiceQualityScore(b) - voiceQualityScore(a))
                    .map((v) => (
                      <option key={v.voiceURI} value={v.voiceURI}>
                        {isNaturalVoice(v) ? '★ ' : ''}
                        {v.name} ({v.lang})
                      </option>
                    ))}
                </select>
              )}
              {isMultiVoice && (
                <p className="text-[11px] text-[#071B57] bg-[#EAF3FF] border border-[#0754C8]/25 rounded-lg px-2.5 py-1.5">
                  Note: Browsers cannot play two synthesized voices at the exact same instant — <strong>Both</strong> &amp; <strong>All</strong> alternate smoothly one after another, and zero adds a layered crowd cheer. To hear real people shout together in unison, use <strong>Guided 20→0 Rec</strong> below!
                </p>
              )}
              {activeVoiceInfo && !isNaturalVoice(activeVoiceInfo) && (
                <p className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5">
                  Tip: For ultra-realistic voices, open this page in <strong>Microsoft Edge</strong> (free natural voices like <em>Guy, Aria, Jenny &amp; Ana</em>) or use <strong>Record Voice</strong> below.
                </p>
              )}
            </div>
          )}

          {/* Voice vs Chime/Fireworks Clarity Mix */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl border border-[#C5CEDB]/80 bg-[#F8FAFF] p-3">
            <div>
              <div className="flex items-center justify-between text-[11px] font-bold text-[#071B57] mb-1">
                <span>Counting Voice Volume</span>
                <span>{Math.round(voiceVolume * 100)}%</span>
              </div>
              <input
                type="range"
                min={0.2}
                max={1}
                step={0.05}
                value={voiceVolume}
                onChange={(e) => setVoiceVolume(Number(e.target.value))}
                className="w-full accent-[#0754C8]"
              />
            </div>
            <div>
              <div className="flex items-center justify-between text-[11px] font-bold text-[#071B57] mb-1">
                <span>Chime &amp; Fireworks FX</span>
                <span>{Math.round(fxVolume * 100)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={fxVolume}
                onChange={(e) => setFxVolume(Number(e.target.value))}
                className="w-full accent-[#0754C8]"
              />
            </div>
          </div>

          {/* Real People Countdown Recording (Mic Teleprompter or MP3/WAV Upload) */}
          <div className="rounded-xl border-2 border-dashed border-[#0754C8]/45 bg-[#F8FAFF] p-3.5 space-y-2.5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-[160px] flex-1">
                <p className="text-xs font-extrabold text-[#071B57]">
                  Real People Voices (Mic Recording or MP3/WAV Upload)
                </p>
                <p className="text-[11px] text-slate-600">
                  {recording
                    ? 'Recording live right now… click Stop Rec when finished!'
                    : customAudioName
                    ? `Active: ${customAudioName} (starts at ${
                        customAudioTriggerAt === 0 ? 'zero' : `${customAudioTriggerAt}s left`
                      })`
                    : 'Use real church voices! Record a live 20→0 countdown with on-screen cues or upload an MP3/WAV track.'}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {recording ? (
                  <button
                    type="button"
                    onClick={() => handleToggleRecordVoice()}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 animate-pulse px-3 py-1.5 text-[11px] font-bold text-white transition"
                  >
                    <Square className="h-3.5 w-3.5" />
                    <span>Stop Rec</span>
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => handleToggleRecordVoice(20)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 px-3 py-1.5 text-[11px] font-bold text-white transition"
                      title="Record real people counting 20, 19, 18… 1, Happy New Year with on-screen cues"
                    >
                      <Mic className="h-3.5 w-3.5" />
                      <span>Guided 20→0 Rec</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleRecordVoice(0)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#071B57] hover:bg-[#06133D] px-2.5 py-1.5 text-[11px] font-bold text-[#F4C542] transition"
                    >
                      <Mic className="h-3.5 w-3.5" />
                      <span>Rec Zero</span>
                    </button>
                  </>
                )}
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#0754C8] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-[#071B57]">
                  <Upload className="h-3.5 w-3.5" />
                  <span>Upload</span>
                  <input
                    type="file"
                    accept="audio/*"
                    className="hidden"
                    onChange={handleCustomAudioUpload}
                  />
                </label>
              </div>
            </div>

            {recording && guidedCue && (
              <div className="rounded-xl bg-[#071B57] px-4 py-2.5 text-center border border-[#FACC15]">
                <p className="text-[10px] font-bold uppercase tracking-widest text-[#FACC15]">
                  Live Recording Teleprompter
                </p>
                <p className="text-lg font-black text-white">{guidedCue}</p>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[10px] font-extrabold text-[#071B57] uppercase tracking-wider">
                  Play Real Clip At:
                </span>
                {([30, 20, 10, 5, 0] as AudioTriggerSec[]).map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => setCustomAudioTriggerAt(sec)}
                    className={`rounded-md border px-2 py-0.5 text-[10px] font-extrabold transition ${
                      customAudioTriggerAt === sec
                        ? 'border-[#0754C8] bg-[#0754C8] text-white'
                        : 'border-[#C5CEDB] bg-white text-[#071B57] hover:bg-[#EAF3FF]'
                    }`}
                  >
                    {sec === 0 ? 'Zero (0s)' : `${sec}s left`}
                  </button>
                ))}
              </div>
              {customAudioUrl && (
                <button
                  type="button"
                  onClick={() => {
                    customAudioRef.current?.pause();
                    URL.revokeObjectURL(customAudioUrl);
                    setCustomAudioUrl(null);
                    setCustomAudioName('');
                    customAudioStartedRef.current = false;
                  }}
                  className="text-[11px] font-bold text-rose-600 hover:underline"
                >
                  Remove audio
                </button>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT: Timer Duration, Callout Start (From 10 / 5 / 3), Colors & Message */}
        <div className="lg:col-span-6 rounded-2xl border border-[#C5CEDB] bg-white p-5 shadow-xs space-y-4">
          <div>
            <h3 className="text-sm font-extrabold text-[#071B57]">
              2. Countdown Duration &amp; Voice Callout
            </h3>
            <p className="text-xs text-slate-500">
              Start from <strong>5 minutes</strong> (or any preset), and choose when the voice begins counting down to zero!
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {QUICK_PRESETS.map((p) => {
              const active = durationSeconds === p.seconds;
              return (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => selectDuration(p.seconds)}
                  className={`rounded-xl border px-3 py-1.5 text-xs font-extrabold transition ${
                    active
                      ? 'border-[#0754C8] bg-[#0754C8] text-white'
                      : 'border-[#C5CEDB] bg-[#F8FAFF] text-[#071B57] hover:bg-[#EAF3FF]'
                  }`}
                >
                  {p.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={syncToMidnight2027}
              className="rounded-xl border border-[#F4C542] bg-[#FFFDF4] px-3 py-1.5 text-xs font-extrabold text-[#071B57] hover:bg-[#FEF3C7] transition"
            >
              Sync to 12:00 AM (2027)
            </button>
          </div>

          {/* Custom Hours / Minutes / Seconds */}
          <div className="flex flex-wrap items-end gap-2">
            <div>
              <label className="block text-[11px] font-bold text-[#071B57] mb-1">Hours</label>
              <input
                type="number"
                min={0}
                max={168}
                value={customHours}
                onChange={(e) => setCustomHours(Math.max(0, Number(e.target.value) || 0))}
                className="w-20 rounded-xl border border-[#C5CEDB] px-3 py-1.5 text-xs font-bold"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[#071B57] mb-1">Minutes</label>
              <input
                type="number"
                min={0}
                max={59}
                value={customMinutes}
                onChange={(e) =>
                  setCustomMinutes(Math.max(0, Math.min(59, Number(e.target.value) || 0)))
                }
                className="w-20 rounded-xl border border-[#C5CEDB] px-3 py-1.5 text-xs font-bold"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[#071B57] mb-1">Seconds</label>
              <input
                type="number"
                min={0}
                max={59}
                value={customSecs}
                onChange={(e) =>
                  setCustomSecs(Math.max(0, Math.min(59, Number(e.target.value) || 0)))
                }
                className="w-20 rounded-xl border border-[#C5CEDB] px-3 py-1.5 text-xs font-bold"
              />
            </div>
            <button
              type="button"
              onClick={applyCustomDuration}
              className="rounded-xl bg-[#071B57] px-4 py-1.5 text-xs font-bold text-[#F4C542] hover:bg-[#06133D]"
            >
              Set Timer
            </button>
          </div>

          {/* Real-Time Clock Target Picker */}
          <div className="rounded-xl border border-[#0754C8]/25 bg-[#F8FAFF] p-3 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-extrabold text-[#071B57] inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-[#0754C8]" />
                Real-Time Target Clock (Count down to exact time)
              </span>
              <span className="text-[11px] font-bold text-[#0754C8] tabular-nums">
                Now: {formatClock12(nowClock)}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="datetime-local"
                value={targetDateTime}
                onChange={(e) => setTargetDateTime(e.target.value)}
                className="flex-1 min-w-[190px] rounded-xl border border-[#C5CEDB] bg-white px-3 py-1.5 text-xs font-bold text-[#06133D]"
              />
              <button
                type="button"
                onClick={() => applyRealTimeTarget(true)}
                className="rounded-xl bg-[#0754C8] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#071B57]"
              >
                Sync &amp; Start
              </button>
            </div>
          </div>

          {/* Final Voice Callout Start: From 30 / 20 / 15 / 10 / 5 / 3 */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="space-y-1">
              <span className="block text-[11px] font-bold text-[#071B57]">
                Final Spoken Countdown Starts At:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {([30, 20, 15, 10, 5, 3] as CalloutStart[]).map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setCalloutStart(n)}
                    className={`rounded-lg border px-2.5 py-1 text-xs font-extrabold transition ${
                      calloutStart === n
                        ? 'border-[#0754C8] bg-[#0754C8] text-white'
                        : 'border-[#C5CEDB] bg-white text-[#071B57] hover:bg-[#EAF3FF]'
                    }`}
                  >
                    From {n}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-1.5 text-[11px] font-bold text-[#071B57]">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={announceMinutes}
                  onChange={(e) => setAnnounceMinutes(e.target.checked)}
                  className="accent-[#0754C8]"
                />
                <span>Announce hours &amp; minutes (3h, 1h, 30m, 5–1m, 30s)</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={fxEnabled}
                  onChange={(e) => setFxEnabled(e.target.checked)}
                  className="accent-[#0754C8]"
                />
                <span>Tick, Fanfare &amp; Fireworks FX</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={readSubtitleAtZero}
                  onChange={(e) => setReadSubtitleAtZero(e.target.checked)}
                  className="accent-[#0754C8]"
                />
                <span>Read blessing subtitle aloud at zero</span>
              </label>
            </div>
          </div>

          {/* Celebration Message & Theme Color */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-bold text-[#071B57] mb-1">
                Celebration Phrase at Zero
              </label>
              <input
                type="text"
                value={celebrationText}
                onChange={(e) => setCelebrationText(e.target.value)}
                className="w-full rounded-xl border border-[#C5CEDB] px-3 py-1.5 text-xs font-bold"
              />
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {CELEBRATION_PRESETS.map((phrase) => (
                  <button
                    key={phrase}
                    type="button"
                    onClick={() => setCelebrationText(phrase)}
                    className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold transition ${
                      celebrationText === phrase
                        ? 'border-[#0754C8] bg-[#EAF3FF] text-[#0754C8]'
                        : 'border-[#C5CEDB] bg-white text-slate-600 hover:bg-[#F8FAFF]'
                    }`}
                  >
                    {phrase.length > 34 ? `${phrase.slice(0, 34)}…` : phrase}
                  </button>
                ))}
              </div>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-bold text-[#071B57] mb-1">
                Stage Background Theme
              </label>
              <div className="flex flex-wrap gap-1.5">
                {COUNTDOWN_THEMES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setThemeId(t.id)}
                    title={t.label}
                    className={`h-7 w-7 rounded-full border-2 transition ${
                      themeId === t.id ? 'border-[#0754C8] scale-110 ring-2 ring-[#F4C542]' : 'border-slate-300'
                    }`}
                    style={{ backgroundColor: t.swatch }}
                  />
                ))}
              </div>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-bold text-[#071B57] mb-1">
                Subtitle Message
              </label>
              <input
                type="text"
                value={subtitleText}
                onChange={(e) => setSubtitleText(e.target.value)}
                className="w-full rounded-xl border border-[#C5CEDB] px-3 py-1.5 text-xs font-semibold"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
