import type * as React from 'react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Upload,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { usePortal } from '../../context/PortalContext';

type VoicePresetId = 'male' | 'female' | 'kid';
type CalloutStart = 10 | 5 | 3;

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
  { label: '5 min', seconds: 300 },
  { label: '3 min', seconds: 180 },
  { label: '1 min', seconds: 60 },
  { label: '30 sec', seconds: 30 },
  { label: '10 sec', seconds: 10 },
  { label: '5 sec', seconds: 5 },
  { label: '3 sec', seconds: 3 },
];

const VOICE_PRESETS: Array<{
  id: VoicePresetId;
  label: string;
  desc: string;
  pitch: number;
  rate: number;
  celebrationRate: number;
  preferredKeywords: string[];
}> = [
  {
    id: 'male',
    label: 'Male Voice',
    desc: 'Deep warm announcer',
    pitch: 0.9,
    rate: 0.98,
    celebrationRate: 0.94,
    preferredKeywords: [
      'david',
      'mark',
      'george',
      'daniel',
      'guy',
      'andrew',
      'brian',
      'ryan',
      'james',
      'alex',
      'fred',
      'matthew',
      'male',
      'google uk english male',
    ],
  },
  {
    id: 'female',
    label: 'Female Voice',
    desc: 'Warm joyful host',
    pitch: 1.08,
    rate: 1.0,
    celebrationRate: 0.96,
    preferredKeywords: [
      'zira',
      'aria',
      'jenny',
      'samantha',
      'victoria',
      'susan',
      'hazel',
      'libby',
      'sonia',
      'emma',
      'karen',
      'moira',
      'female',
      'google uk english female',
      'google us english',
    ],
  },
  {
    id: 'kid',
    label: 'Kid Voice',
    desc: 'Bright cheerful child',
    pitch: 1.62,
    rate: 1.06,
    celebrationRate: 1.02,
    preferredKeywords: [
      'ana',
      'maisie',
      'kid',
      'child',
      'junior',
      'jenny',
      'aria',
      'zira',
      'samantha',
      'google uk english female',
    ],
  },
];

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
  const pool = enVoices.length > 0 ? enVoices : voices;

  for (const kw of preset.preferredKeywords) {
    const match = pool.find((v) => v.name.toLowerCase().includes(kw));
    if (match) return match;
  }
  return pool[0] ?? voices[0];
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

const FireworksCanvas: React.FC<{ active: boolean }> = ({ active }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = canvas.offsetWidth || window.innerWidth;
      canvas.height = canvas.offsetHeight || window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const colors = ['#FACC15', '#FEF08A', '#FFFFFF', '#FB7185', '#38BDF8', '#A78BFA', '#34D399'];
    let particles: FireworkParticle[] = [];
    let rafId = 0;

    const spawnBurst = () => {
      const cx = (0.14 + Math.random() * 0.72) * canvas.width;
      const cy = (0.12 + Math.random() * 0.5) * canvas.height;
      const color = colors[Math.floor(Math.random() * colors.length)];
      const count = 42 + Math.floor(Math.random() * 24);
      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
        const speed = 2.2 + Math.random() * 4.8;
        particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(ang) * speed,
          vy: Math.sin(ang) * speed,
          alpha: 1,
          color: i % 5 === 0 ? '#FFFFFF' : color,
          size: 2.2 + Math.random() * 2.4,
          decay: 0.011 + Math.random() * 0.012,
        });
      }
    };

    // Initial celebratory triple burst
    spawnBurst();
    const t1 = window.setTimeout(spawnBurst, 220);
    const t2 = window.setTimeout(spawnBurst, 460);
    const intervalId = window.setInterval(spawnBurst, 850);

    const loop = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles = particles.filter((p) => p.alpha > 0.02);
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.055; // gentle gravity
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
      window.clearInterval(intervalId);
      window.cancelAnimationFrame(rafId);
    };
  }, [active]);

  if (!active) return null;
  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-10 h-full w-full"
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

  const [durationSeconds, setDurationSeconds] = useState(300); // 5 minutes default
  const [customMinutes, setCustomMinutes] = useState(5);
  const [customSecs, setCustomSecs] = useState(0);
  const [remainingSeconds, setRemainingSeconds] = useState(300);
  const [running, setRunning] = useState(false);
  const [celebrating, setCelebrating] = useState(false);

  const [voicePreset, setVoicePreset] = useState<VoicePresetId>('female');
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [manualVoiceUri, setManualVoiceUri] = useState('');
  const [calloutStart, setCalloutStart] = useState<CalloutStart>(5);
  const [announceMinutes, setAnnounceMinutes] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [fxEnabled, setFxEnabled] = useState(true);

  const [celebrationText, setCelebrationText] = useState('Happy New Year 2027!');
  const [subtitleText, setSubtitleText] = useState(
    'A Year of Renewed Faith, Divine Favour & Spiritual Growth'
  );
  const [themeId, setThemeId] = useState('purple');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [customAudioUrl, setCustomAudioUrl] = useState<string | null>(null);
  const [customAudioName, setCustomAudioName] = useState<string>('');
  const [lastSpoken, setLastSpoken] = useState<string>('');

  const theme = useMemo(
    () => COUNTDOWN_THEMES.find((t) => t.id === themeId) ?? COUNTDOWN_THEMES[0],
    [themeId]
  );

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

  // Cleanup custom audio object URL on unmount
  useEffect(() => {
    return () => {
      if (customAudioUrl) URL.revokeObjectURL(customAudioUrl);
    };
  }, [customAudioUrl]);

  const ensureAudioCtx = useCallback((): AudioContext | null => {
    if (typeof window === 'undefined') return null;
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
    (finalPhase: boolean) => {
      if (!fxEnabled || !soundEnabled) return;
      const ctx = ensureAudioCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = finalPhase ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(finalPhase ? 880 : 620, now);
      if (finalPhase) {
        osc.frequency.exponentialRampToValueAtTime(1174, now + 0.08);
      }
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(finalPhase ? 0.22 : 0.08, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.001, now + (finalPhase ? 0.26 : 0.09));
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + (finalPhase ? 0.28 : 0.1));
    },
    [ensureAudioCtx, fxEnabled, soundEnabled]
  );

  const playFireworkBurstFx = useCallback(() => {
    if (!fxEnabled || !soundEnabled) return;
    const ctx = ensureAudioCtx();
    if (!ctx) return;

    const triggerBoom = (delay: number, freq: number) => {
      const t = ctx.currentTime + delay;
      // Low boom
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(36, t + 0.45);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.32, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.55);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.58);

      // Filtered noise crackle
      const bufferLen = Math.floor(ctx.sampleRate * 0.45);
      const buf = ctx.createBuffer(1, bufferLen, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufferLen; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferLen * 0.35));
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1800;
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.18, t);
      nGain.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(ctx.destination);
      noise.start(t);
    };

    // Celebratory chime chord fanfare (C5 - E5 - G5 - C6)
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
      const t = ctx.currentTime + idx * 0.1;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.16, t + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 1.5);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 1.55);
    });

    triggerBoom(0.05, 130);
    triggerBoom(0.65, 115);
    triggerBoom(1.25, 140);
    triggerBoom(1.9, 120);
  }, [ensureAudioCtx, fxEnabled, soundEnabled]);

  const speakPhrase = useCallback(
    (text: string, isCelebration = false) => {
      if (!soundEnabled || typeof window === 'undefined' || !('speechSynthesis' in window)) {
        return;
      }
      const preset = VOICE_PRESETS.find((p) => p.id === voicePreset) ?? VOICE_PRESETS[0];
      const chosenVoice = pickVoiceForPreset(voices, voicePreset, manualVoiceUri);
      const synth = window.speechSynthesis;
      if (isCelebration || synth.speaking) {
        synth.cancel();
      }
      const utter = new SpeechSynthesisUtterance(text);
      if (chosenVoice) {
        utter.voice = chosenVoice;
        utter.lang = chosenVoice.lang;
      }
      utter.pitch = preset.pitch;
      utter.rate = isCelebration ? preset.celebrationRate : preset.rate;
      utter.volume = 1;
      setLastSpoken(text);
      synth.speak(utter);
    },
    [manualVoiceUri, soundEnabled, voicePreset, voices]
  );

  const triggerCelebration = useCallback(() => {
    setCelebrating(true);
    setRunning(false);
    targetEndMsRef.current = null;
    playFireworkBurstFx();
    if (soundEnabled && customAudioUrl && customAudioRef.current) {
      customAudioRef.current.currentTime = 0;
      void customAudioRef.current.play().catch(() => {
        speakPhrase(celebrationText, true);
      });
    } else {
      speakPhrase(celebrationText, true);
    }
  }, [celebrationText, customAudioUrl, playFireworkBurstFx, soundEnabled, speakPhrase]);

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

        if (secLeft <= calloutStart) {
          playTickSound(true);
          speakPhrase(String(secLeft), false);
        } else if (announceMinutes && secLeft === 30) {
          playTickSound(false);
          speakPhrase('Thirty seconds remaining', false);
        } else if (announceMinutes && secLeft > 0 && secLeft % 60 === 0 && secLeft <= 300) {
          const mins = secLeft / 60;
          playTickSound(false);
          speakPhrase(
            mins === 1 ? 'One minute remaining' : `${mins} minutes remaining`,
            false
          );
        } else if (secLeft <= 15) {
          playTickSound(false);
        }
      }
    };

    tick();
    const id = window.setInterval(tick, 120);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, calloutStart, announceMinutes, playTickSound, speakPhrase, triggerCelebration]);

  const handleStartPause = () => {
    ensureAudioCtx();
    if (celebrating) {
      setCelebrating(false);
      setRemainingSeconds(durationSeconds);
      lastAnnouncedSecRef.current = null;
      targetEndMsRef.current = Date.now() + durationSeconds * 1000;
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
      window.speechSynthesis?.cancel();
    } else {
      const startSec = remainingSeconds > 0 ? remainingSeconds : durationSeconds;
      if (startSec <= 0) return;
      setRemainingSeconds(startSec);
      lastAnnouncedSecRef.current = null;
      targetEndMsRef.current = Date.now() + startSec * 1000;
      setCelebrating(false);
      setRunning(true);
    }
  };

  const handleReset = () => {
    setRunning(false);
    setCelebrating(false);
    targetEndMsRef.current = null;
    lastAnnouncedSecRef.current = null;
    window.speechSynthesis?.cancel();
    if (customAudioRef.current) {
      customAudioRef.current.pause();
      customAudioRef.current.currentTime = 0;
    }
    setRemainingSeconds(durationSeconds);
    setLastSpoken('');
  };

  const selectDuration = (seconds: number) => {
    setRunning(false);
    setCelebrating(false);
    targetEndMsRef.current = null;
    lastAnnouncedSecRef.current = null;
    window.speechSynthesis?.cancel();
    setDurationSeconds(seconds);
    setRemainingSeconds(seconds);
    setCustomMinutes(Math.floor(seconds / 60));
    setCustomSecs(seconds % 60);
  };

  const applyCustomDuration = () => {
    const total = Math.max(1, Math.min(86400, customMinutes * 60 + customSecs));
    selectDuration(total);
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
    const startLabel = calloutStart === 3 ? 'Three, two, one' : calloutStart === 10 ? 'Ten, nine, eight' : 'Five, four, three, two, one';
    speakPhrase(`${startLabel}. ${celebrationText}`, true);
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
  const activeVoiceInfo = pickVoiceForPreset(voices, voicePreset, manualVoiceUri);

  return (
    <div className="space-y-5">
      {customAudioUrl && <audio ref={customAudioRef} src={customAudioUrl} preload="auto" />}

      {/* Live Full-Screen Capable Countdown Stage */}
      <div
        ref={stageRef}
        style={{ background: theme.bg }}
        className={`relative overflow-hidden rounded-3xl border-2 border-[#FACC15]/50 shadow-2xl text-white flex flex-col items-center justify-between text-center select-none ${
          isFullscreen ? 'min-h-screen w-screen rounded-none border-0 p-10' : 'min-h-[460px] p-6 sm:p-10'
        }`}
      >
        <FireworksCanvas active={celebrating} />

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
          <div className="flex items-center gap-2.5">
            <span
              className="inline-flex items-center gap-1.5 rounded-full border px-4 py-1 text-[11px] font-black uppercase tracking-[0.2em] bg-black/40 backdrop-blur-xs"
              style={{ borderColor: theme.accent, color: theme.accent }}
            >
              <Sparkles className="h-3.5 w-3.5" />
              {churchSettings.churchName}
            </span>
          </div>

          <div className="flex items-center gap-2">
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
                className="text-5xl sm:text-7xl md:text-8xl font-black uppercase leading-[0.95] tracking-tight"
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

          {lastSpoken && (
            <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-black/50 border border-white/20 px-4 py-1 text-xs font-semibold text-[#FEF08A]">
              <Volume2 className="h-3.5 w-3.5" />
              Last spoken: &ldquo;{lastSpoken}&rdquo;
            </span>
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
            onClick={handleTestVoice}
            className="inline-flex items-center gap-2 rounded-full border-2 border-[#FACC15]/70 bg-black/55 px-5 py-3 text-xs font-extrabold uppercase tracking-wider text-[#FEF08A] hover:bg-black/80 transition"
          >
            <Volume2 className="h-4 w-4" />
            <span>Test Voice</span>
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
                Select Male, Female, or Kid voice — calls out the final numbers and &ldquo;{celebrationText}&rdquo; at zero!
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            {VOICE_PRESETS.map((vp) => {
              const active = voicePreset === vp.id;
              return (
                <button
                  key={vp.id}
                  type="button"
                  onClick={() => {
                    setVoicePreset(vp.id);
                    setManualVoiceUri('');
                  }}
                  className={`rounded-2xl border-2 p-3 text-left transition ${
                    active
                      ? 'border-[#0754C8] bg-[#EAF3FF] shadow-xs'
                      : 'border-[#C5CEDB] bg-[#F8FAFF] hover:bg-white'
                  }`}
                >
                  <p className={`text-xs font-black ${active ? 'text-[#0754C8]' : 'text-[#071B57]'}`}>
                    {vp.label}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">{vp.desc}</p>
                </button>
              );
            })}
          </div>

          {voices.length > 0 && (
            <div className="space-y-1">
              <label className="block text-[11px] font-bold text-[#071B57]">
                Installed Device Voice (Active: {activeVoiceInfo?.name || 'System Default'})
              </label>
              <select
                value={manualVoiceUri}
                onChange={(e) => setManualVoiceUri(e.target.value)}
                className="w-full rounded-xl border border-[#C5CEDB] bg-white px-3 py-2 text-xs font-semibold text-[#06133D]"
              >
                <option value="">Auto-pick best {voicePreset} voice</option>
                {voices.map((v) => (
                  <option key={v.voiceURI} value={v.voiceURI}>
                    {v.name} ({v.lang})
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Optional Custom Celebration MP3/WAV Upload */}
          <div className="rounded-xl border border-dashed border-[#0754C8]/40 bg-[#F8FAFF] p-3 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-bold text-[#071B57]">
                  Optional: Upload Your Own Real Voice Recording (MP3 / WAV)
                </p>
                <p className="text-[11px] text-slate-500">
                  {customAudioName
                    ? `Loaded: ${customAudioName} (plays automatically at zero!)`
                    : 'Use a pre-recorded church shout or song clip when the timer hits 0.'}
                </p>
              </div>
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#0754C8] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-[#071B57]">
                <Upload className="h-3.5 w-3.5" />
                <span>Upload Audio</span>
                <input
                  type="file"
                  accept="audio/*"
                  className="hidden"
                  onChange={handleCustomAudioUpload}
                />
              </label>
            </div>
            {customAudioUrl && (
              <button
                type="button"
                onClick={() => {
                  URL.revokeObjectURL(customAudioUrl);
                  setCustomAudioUrl(null);
                  setCustomAudioName('');
                }}
                className="text-[11px] font-bold text-rose-600 hover:underline"
              >
                Remove uploaded audio (use spoken voice)
              </button>
            )}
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

          {/* Custom Minutes / Seconds */}
          <div className="flex flex-wrap items-end gap-2">
            <div>
              <label className="block text-[11px] font-bold text-[#071B57] mb-1">Minutes</label>
              <input
                type="number"
                min={0}
                max={1440}
                value={customMinutes}
                onChange={(e) => setCustomMinutes(Math.max(0, Number(e.target.value) || 0))}
                className="w-24 rounded-xl border border-[#C5CEDB] px-3 py-1.5 text-xs font-bold"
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
                className="w-24 rounded-xl border border-[#C5CEDB] px-3 py-1.5 text-xs font-bold"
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

          {/* Final Voice Callout Start: From 10 / From 5 / From 3 */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="space-y-1">
              <span className="block text-[11px] font-bold text-[#071B57]">
                Final Spoken Countdown Starts At:
              </span>
              <div className="flex gap-1.5">
                {([10, 5, 3] as CalloutStart[]).map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setCalloutStart(n)}
                    className={`rounded-lg border px-3 py-1 text-xs font-extrabold transition ${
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
                <span>Announce minutes (5, 4, 3, 2, 1 &amp; 30s)</span>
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
            </div>
          </div>

          {/* Celebration Message & Theme Color */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
            <div>
              <label className="block text-[11px] font-bold text-[#071B57] mb-1">
                Celebration Phrase at Zero
              </label>
              <input
                type="text"
                value={celebrationText}
                onChange={(e) => setCelebrationText(e.target.value)}
                className="w-full rounded-xl border border-[#C5CEDB] px-3 py-1.5 text-xs font-bold"
              />
            </div>
            <div>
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
