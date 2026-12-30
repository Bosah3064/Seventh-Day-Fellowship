import { useEffect, useId, useRef, useState } from 'react';
import type * as React from 'react';
import { Calendar, Clock, MapPin, Maximize2, Move, RotateCcw, Video } from 'lucide-react';
import type {
  AutoLayoutResult,
  CrossoverTimezoneItem,
  CustomPosterData,
  ImageFraming,
  PosterDimensions,
  PosterEditorConfig,
} from '../../types';
import {
  BrandTikTokIcon,
  computeAdaptivePhotoSize,
  CustomSectionsStack,
  DraggablePosterBlock,
  FramedSpeakerPhoto,
  getBackgroundCss,
  getThemePalette,
  usePosterDrag,
  type NormalizedPosterContent,
} from './PosterContentBlocks';

export interface CrossoverLayoutProps {
  c: NormalizedPosterContent;
  raw?: CustomPosterData;
  dimensions: PosterDimensions;
  editorConfig: PosterEditorConfig;
  autoLayout: AutoLayoutResult;
  logoSrc: string;
  churchName: string;
  onFramingChange?: (next: ImageFraming) => void;
  onImageDrop?: (file: File) => void;
  onLogoOffsetChange?: (x: number, y: number) => void;
  onAutoRemoveBg?: () => void;
  removingBg?: boolean;
}

const DEFAULT_TIMEZONE_ROWS: CrossoverTimezoneItem[] = [
  { id: 'tz_l1', label: 'Pacific Standard Time', value: '10am to 11am', side: 'left' },
  { id: 'tz_l2', label: 'Central Standard Time', value: '12pm to 1pm', side: 'left' },
  { id: 'tz_r1', label: 'CST:', value: '11am to 4pm', side: 'right' },
  { id: 'tz_r2', label: 'PST:', value: '9am to 2pm', side: 'right' },
];

const CrossoverClockDial: React.FC<{ accent?: string; opacity?: number; className?: string }> = ({
  accent = '#FACC15',
  opacity = 0.72,
  className = '',
}) => {
  const gradId = useId();
  return (
  <svg
    viewBox="0 0 520 520"
    aria-hidden="true"
    className={`pointer-events-none select-none ${className}`}
    style={{ opacity }}
  >
    <defs>
      <radialGradient id={gradId} cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#FFF7B2" stopOpacity="0.95" />
        <stop offset="35%" stopColor={accent} stopOpacity="0.6" />
        <stop offset="70%" stopColor={accent} stopOpacity="0.18" />
        <stop offset="100%" stopColor={accent} stopOpacity="0" />
      </radialGradient>
    </defs>
    <circle cx="260" cy="260" r="250" fill={`url(#${gradId})`} />
    <circle cx="260" cy="260" r="210" fill="none" stroke={accent} strokeWidth="2.5" strokeOpacity="0.7" />
    <circle cx="260" cy="260" r="196" fill="none" stroke="#FFFBEB" strokeWidth="1.2" strokeOpacity="0.55" />
    <circle cx="260" cy="260" r="154" fill="none" stroke={accent} strokeWidth="2" strokeOpacity="0.65" />
    <circle cx="260" cy="260" r="112" fill="none" stroke="#FFFBEB" strokeWidth="1" strokeDasharray="6 6" strokeOpacity="0.55" />
    <circle cx="260" cy="260" r="68" fill="none" stroke={accent} strokeWidth="1.8" strokeOpacity="0.6" />
    {Array.from({ length: 60 }).map((_, i) => {
      const ang = (i * 6 * Math.PI) / 180;
      const major = i % 5 === 0;
      const r1 = major ? 186 : 194;
      const r2 = 208;
      return (
        <line
          key={i}
          x1={260 + Math.cos(ang) * r1}
          y1={260 + Math.sin(ang) * r1}
          x2={260 + Math.cos(ang) * r2}
          y2={260 + Math.sin(ang) * r2}
          stroke={major ? '#FFFBEB' : accent}
          strokeWidth={major ? '3.5' : '1.4'}
          strokeOpacity={major ? '0.8' : '0.45'}
        />
      );
    })}
    {['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].map((num, idx) => {
      const deg = idx * 30 - 90;
      const rad = (deg * Math.PI) / 180;
      const x = 260 + Math.cos(rad) * 172;
      const y = 260 + Math.sin(rad) * 172;
      return (
        <text
          key={num}
          x={x}
          y={y}
          fill="#FFFBEB"
          fillOpacity="0.72"
          fontSize="22"
          fontWeight="800"
          fontFamily='"Cinzel", Georgia, serif'
          textAnchor="middle"
          dominantBaseline="central"
          transform={`rotate(${idx * 30}, ${x}, ${y})`}
        >
          {num}
        </text>
      );
    })}
    {/* Diagonal celestial star rays */}
    <line x1="260" y1="260" x2="80" y2="395" stroke="#FFFBEB" strokeWidth="1.5" strokeOpacity="0.45" />
    <line x1="260" y1="260" x2="365" y2="62" stroke="#FFFBEB" strokeWidth="1.5" strokeOpacity="0.45" />
    <line x1="260" y1="260" x2="115" y2="120" stroke={accent} strokeWidth="2.2" strokeOpacity="0.55" />
  </svg>
  );
};

const CrossoverFlameLogo: React.FC<{ size: number; color?: string }> = ({
  size,
  color = '#FFFFFF',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 120 108"
    fill="none"
    aria-hidden="true"
    className="shrink-0 drop-shadow-[0_4px_14px_rgba(0,0,0,0.48)]"
  >
    {/* Crisp official-style open Bible + sweeping 3-tongue flame with clean negative-space cross */}
    {/* Open Bible foundation - left curved double pages */}
    <path
      d="M6 94C18 76 38 71 57 82L57 90C39 80 21 84 6 101V94Z"
      fill={color}
    />
    <path
      d="M14 82C26 67 43 64 58 75L58 80C44 70 28 73 14 87V82Z"
      fill={color}
    />
    {/* Open Bible foundation - right curved double pages */}
    <path
      d="M114 94C102 76 82 71 63 82L63 90C81 80 99 84 114 101V94Z"
      fill={color}
    />
    <path
      d="M106 82C94 67 77 64 62 75L62 80C76 70 92 73 106 87V82Z"
      fill={color}
    />
    {/* Center subtle spine bar anchoring the open Bible */}
    <path
      d="M57.5 76C58.8 75 61.2 75 62.5 76L62.5 92C61.2 90.8 58.8 90.8 57.5 92Z"
      fill={color}
    />
    {/* Left sweeping tongue curving inward-right */}
    <path
      d="M55 69C44 63 36 53 38 39C39.5 29 46 21 56 15C50 24 47 32 48 42C49 51 53 60 55 69Z"
      fill={color}
    />
    {/* Upper-center main tall curling flame tongue */}
    <path
      d="M62 3C55 15 49 26 51 39C52.5 47 56.5 53 58 58C59.5 52 60.5 44 59 35C57.5 25 60 15 67 6C65.5 4.8 63.8 3.8 62 3Z"
      fill={color}
    />
    {/* Right-upper flowing outer tongue */}
    <path
      d="M78 14C71 23 66 34 65 46C64.5 54 62.5 62 61 68C69 60 76 50 77 38C78 29 77 21 78 14Z"
      fill={color}
    />
    {/* Outer right delicate curved flame plume */}
    <path
      d="M89 29C84 37 80 46 77 55C74 62 69 68 65 72C75 67 84 58 88 47C90.5 40 90.5 34 89 29Z"
      fill={color}
    />
    {/* Inner left delicate base ribbon separating clean cross beam */}
    <path
      d="M28 47C29.5 57 36 65 49 71C42 64 38 56 37 46C36.5 41 37 36 39 32C32 36 27.5 41 28 47Z"
      fill={color}
    />
  </svg>
);

const GoldFlareLine: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div
    aria-hidden="true"
    className={`pointer-events-none relative h-[3px] w-full ${className}`}
    style={{
      background:
        'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(250,204,21,0.8) 28%, rgba(255,255,235,1) 50%, rgba(250,204,21,0.8) 72%, rgba(255,255,255,0) 100%)',
      boxShadow: '0 0 18px rgba(250, 204, 21, 0.95), 0 0 36px rgba(255, 240, 150, 0.65)',
    }}
  >
    <span
      className="absolute left-1/2 top-1/2 h-4 w-28 -translate-x-1/2 -translate-y-1/2 rounded-full blur-sm"
      style={{
        background:
          'radial-gradient(circle, rgba(255,255,245,0.95) 0%, rgba(250,204,21,0.6) 45%, transparent 75%)',
      }}
    />
  </div>
);

const VenueIcon: React.FC<{ type?: 'tiktok' | 'video' | 'pin' | 'none'; size?: number }> = ({
  type = 'tiktok',
  size = 56,
}) => {
  if (type === 'none') return null;
  if (type === 'video') {
    return <Video style={{ width: size, height: size }} className="shrink-0 text-white" fill="currentColor" />;
  }
  if (type === 'pin') {
    return <MapPin style={{ width: size, height: size }} className="shrink-0 text-[#FACC15]" />;
  }
  return <BrandTikTokIcon size={size} badge={false} />;
};

const UsFlagIcon: React.FC<{ width?: number; height?: number }> = ({
  width = 30,
  height = 20,
}) => (
  <svg
    width={width}
    height={height}
    viewBox="0 0 38 24"
    aria-hidden="true"
    className="inline-block shrink-0 rounded-[3px] shadow-sm ring-1 ring-white/40"
  >
    <rect width="38" height="24" fill="#FFFFFF" />
    {[0, 4, 8, 12, 16, 20].map((y) => (
      <rect key={y} y={y} width="38" height="2" fill="#B22234" />
    ))}
    <rect width="16" height="14" fill="#3C3B6E" />
    {[3, 6, 9, 12].map((x) =>
      [3, 7, 11].map((y) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="0.85" fill="#FFFFFF" />
      ))
    )}
  </svg>
);

function splitChurchLines(name: string): string[] {
  const clean = (name || 'Seventhday Fellowship Church').trim();
  const parts = clean.split(/\s+/);
  if (parts.length <= 2) return parts;
  if (parts.length === 3) return [parts[0], parts[1], parts[2]];
  return [parts.slice(0, 2).join(' '), parts.slice(2).join(' ')];
}

function getDateParts(dateStr: string): { line1: string; line2: string } {
  const clean = (dateStr || 'THURSDAY 31ST DEC. 2026').trim();
  const commaIdx = clean.indexOf(',');
  if (commaIdx > 0) {
    return {
      line1: clean.slice(0, commaIdx).trim(),
      line2: clean.slice(commaIdx + 1).trim(),
    };
  }
  const spaceIdx = clean.indexOf(' ');
  if (spaceIdx > 0) {
    return {
      line1: clean.slice(0, spaceIdx).trim(),
      line2: clean.slice(spaceIdx + 1).trim(),
    };
  }
  return { line1: clean, line2: '' };
}

const CrossoverBrandLockup: React.FC<{
  logoSrc: string;
  churchLabel: string;
  editorConfig: PosterEditorConfig;
  layout: 'horizontal' | 'stacked';
  onLogoOffsetChange?: (x: number, y: number) => void;
}> = ({ logoSrc, churchLabel, editorConfig, layout, onLogoOffsetChange }) => {
  if (!editorConfig.showLogo || editorConfig.visibleSections.logo === false) return null;
  const lines = splitChurchLines(churchLabel);
  const scale = editorConfig.logoScale || 1;
  const useVector = editorConfig.logoUseVector !== false;
  const logoColor =
    editorConfig.logoColorMode === 'custom' && editorConfig.logoTintColor
      ? editorConfig.logoTintColor
      : '#FFFFFF';
  const logoSize = Math.round((layout === 'horizontal' ? 126 : 114) * scale);
  const ox = editorConfig.logoOffsetX ?? 0;
  const oy = editorConfig.logoOffsetY ?? 0;
  const imgRadius =
    editorConfig.logoShape === 'circle'
      ? 'rounded-full'
      : editorConfig.logoShape === 'square'
      ? 'rounded-lg'
      : 'rounded-2xl';
  const imgCls = editorConfig.logoTransparentBg
    ? 'object-contain drop-shadow-[0_4px_14px_rgba(0,0,0,0.5)]'
    : `${imgRadius} bg-white/95 object-contain p-1.5 shadow-xl`;

  return (
    <DraggablePosterBlock
      offsetX={ox}
      offsetY={oy}
      onOffsetChange={onLogoOffsetChange}
      label="Drag church logo to reposition"
      className="inline-flex shrink-0"
    >
      {layout === 'horizontal' ? (
        <div className="flex items-center gap-4">
          {useVector ? (
            <CrossoverFlameLogo size={logoSize} color={logoColor} />
          ) : (
            <img
              src={logoSrc}
              alt={churchLabel}
              style={{ width: logoSize, height: logoSize }}
              className={imgCls}
            />
          )}
          <div className="h-24 w-[4px] rounded-full bg-white/90 shadow-lg" />
          <div className="flex flex-col text-left leading-[1.03]">
            {lines.map((ln, idx) => (
              <span
                key={`${ln}-${idx}`}
                style={{
                  fontFamily: '"Montserrat", "Plus Jakarta Sans", sans-serif',
                  fontSize: Math.round(42 * Math.min(1.25, Math.max(0.8, scale))),
                }}
                className="font-extrabold tracking-tight text-white drop-shadow-[0_3px_10px_rgba(0,0,0,0.55)]"
              >
                {ln}
              </span>
            ))}
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center text-center">
          {useVector ? (
            <CrossoverFlameLogo size={logoSize} color={logoColor} />
          ) : (
            <img
              src={logoSrc}
              alt={churchLabel}
              style={{ width: logoSize, height: logoSize }}
              className={imgCls}
            />
          )}
          <div className="mt-1.5 flex flex-col leading-[1.05]">
            <span
              style={{
                fontFamily: '"Montserrat", "Plus Jakarta Sans", sans-serif',
                fontSize: Math.round(35 * Math.min(1.25, Math.max(0.8, scale))),
              }}
              className="font-extrabold text-white drop-shadow-[0_3px_10px_rgba(0,0,0,0.65)]"
            >
              {lines[0] || 'Seventhday'}
            </span>
            <span
              style={{
                fontFamily: '"Montserrat", "Plus Jakarta Sans", sans-serif',
                fontSize: Math.round(28 * Math.min(1.25, Math.max(0.8, scale))),
              }}
              className="font-extrabold text-white drop-shadow-[0_3px_10px_rgba(0,0,0,0.65)]"
            >
              {lines.slice(1).join(' ') || 'Fellowship Church'}
            </span>
          </div>
        </div>
      )}
    </DraggablePosterBlock>
  );
};

const CrossoverPhotoNameplate: React.FC<{
  name?: string;
  role?: string;
  subtitle?: string;
  attendingText?: string;
  showAttendingBadge?: boolean;
  accent: string;
  textScale?: number;
  className?: string;
}> = ({
  name,
  role,
  subtitle,
  attendingText,
  showAttendingBadge = false,
  accent,
  textScale = 1,
  className = '',
}) => {
  const cleanName = (name || '').trim();
  const cleanRole = (role || '').trim();
  const cleanSub = (subtitle || '').trim();
  const cleanAttend = showAttendingBadge ? (attendingText || 'I WILL BE ATTENDING').trim() : '';
  if (!cleanName && !cleanRole && !cleanAttend) return null;

  return (
    <DraggablePosterBlock
      blockId="crossover-photo-nameplate"
      label="Drag image nameplate to reposition"
      className={`pointer-events-auto inline-flex flex-col items-center ${className}`}
    >
      {cleanAttend && (
        <span
          className="relative z-20 -mb-2 rounded-full border-2 border-white/90 px-5 py-1.5 font-black uppercase tracking-[0.14em] text-white shadow-[0_8px_22px_rgba(0,0,0,0.72)]"
          style={{
            background: 'linear-gradient(90deg, #B91C1C 0%, #EA580C 52%, #D97706 100%)',
            fontSize: Math.round(18 * textScale),
          }}
        >
          ✦ {cleanAttend} ✦
        </span>
      )}
      {cleanRole && (
        <span
          className={`relative z-10 -mb-2.5 rounded-full px-5 py-1 font-black uppercase tracking-[0.18em] shadow-[0_6px_16px_rgba(0,0,0,0.6)] ${
            cleanAttend ? 'mt-1' : ''
          }`}
          style={{
            backgroundColor: accent,
            color: '#0B130B',
            fontSize: Math.round(19 * textScale),
          }}
        >
          {cleanRole}
        </span>
      )}
      {(cleanName || (cleanSub && cleanSub.toLowerCase() !== cleanRole.toLowerCase())) && (
        <div
          className="rounded-2xl border-2 bg-black/82 px-6 py-2.5 text-center shadow-[0_14px_32px_rgba(0,0,0,0.75)] backdrop-blur-md"
          style={{ borderColor: accent }}
        >
          {cleanName && (
            <p
              style={{
                fontFamily: '"Montserrat", "Plus Jakarta Sans", sans-serif',
                fontSize: Math.round(28 * textScale),
              }}
              className="whitespace-nowrap font-extrabold leading-tight tracking-wide text-white drop-shadow"
            >
              {cleanName}
            </p>
          )}
          {cleanSub && cleanSub.toLowerCase() !== cleanRole.toLowerCase() && (
            <p
              style={{
                color: accent,
                fontSize: Math.round(17 * textScale),
              }}
              className="mt-0.5 whitespace-nowrap font-bold leading-tight"
            >
              {cleanSub}
            </p>
          )}
        </div>
      )}
    </DraggablePosterBlock>
  );
};

const CrossoverHostCircle: React.FC<{
  raw?: CustomPosterData;
  accent: string;
  defaultPos?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left';
  textScale?: number;
}> = ({ raw, accent, defaultPos = 'top-right', textScale = 1 }) => {
  const { onHostCirclePatch } = usePosterDrag();
  const frameRef = useRef<HTMLDivElement>(null);
  const rawRef = useRef(raw);
  const patchRef = useRef(onHostCirclePatch);
  rawRef.current = raw;
  patchRef.current = onHostCirclePatch;

  const panStartRef = useRef<{
    clientX: number;
    clientY: number;
    origX: number;
    origY: number;
  } | null>(null);
  const resizeStartRef = useRef<{
    handle: 'nw' | 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w' | 'move';
    clientX: number;
    clientY: number;
    scaleX: number;
    scaleY: number;
    origW: number;
    origH: number;
    origX: number;
    origY: number;
  } | null>(null);
  const [panning, setPanning] = useState(false);
  const [resizingHandle, setResizingHandle] = useState<string | null>(null);

  const show = Boolean(raw?.showHostCircle || raw?.hostPhoto);
  const baseSize = Math.max(100, Math.min(480, raw?.hostCircleSize ?? 190));
  const width = Math.max(100, Math.min(540, raw?.hostCircleWidth ?? baseSize));
  const height = Math.max(100, Math.min(540, raw?.hostCircleHeight ?? baseSize));
  const hostX = raw?.hostCircleX ?? 0;
  const hostY = raw?.hostCircleY ?? 0;
  const photoZoom = raw?.hostPhotoZoom ?? 1;
  const photoOX = raw?.hostPhotoOffsetX ?? 0;
  const photoOY = raw?.hostPhotoOffsetY ?? 0;
  const unclipped = Boolean(raw?.hostPhotoUnclipped);

  useEffect(() => {
    const el = frameRef.current;
    if (!el || !show) return;
    const onWheel = (e: WheelEvent) => {
      const patch = patchRef.current;
      if (!patch || !rawRef.current?.hostPhoto) return;
      e.preventDefault();
      e.stopPropagation();
      const curZoom = rawRef.current?.hostPhotoZoom ?? 1;
      const nextZoom = Number(
        Math.max(0.4, Math.min(3.5, curZoom + (e.deltaY < 0 ? 0.08 : -0.08))).toFixed(2)
      );
      patch({ hostPhotoZoom: nextZoom });
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [show]);

  if (!show) return null;

  const pos = raw?.hostCirclePosition || defaultPos;
  const label = (raw?.hostLabel ?? 'HOST').trim();
  const name = (raw?.hostName ?? '').trim();
  const handle = (raw?.hostHandle ?? '').trim();

  const initials = (name || label || 'HOST')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();

  const posClass =
    pos === 'top-left'
      ? 'left-8 top-32'
      : pos === 'bottom-left'
      ? 'left-7 bottom-[330px]'
      : pos === 'bottom-right'
      ? 'right-7 bottom-[330px]'
      : 'right-8 top-10';

  const interactive = Boolean(onHostCirclePatch);

  const handlePanDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!onHostCirclePatch || !raw?.hostPhoto) return;
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    setPanning(true);
    panStartRef.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      origX: photoOX,
      origY: photoOY,
    };
  };

  const handlePanMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!panning || !panStartRef.current || !onHostCirclePatch) return;
    const dx = e.clientX - panStartRef.current.clientX;
    const dy = e.clientY - panStartRef.current.clientY;
    const stepX = (dx / Math.max(60, width * 0.45)) * 100;
    const stepY = (dy / Math.max(60, height * 0.45)) * 100;
    const clamp = (v: number) => Math.max(-160, Math.min(160, Math.round(v)));
    onHostCirclePatch({
      hostPhotoOffsetX: clamp(panStartRef.current.origX + stepX),
      hostPhotoOffsetY: clamp(panStartRef.current.origY + stepY),
    });
  };

  const handlePanUp = () => {
    setPanning(false);
    panStartRef.current = null;
  };

  const startResize = (
    handle: 'nw' | 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w' | 'move',
    e: React.PointerEvent<HTMLElement>
  ) => {
    if (!onHostCirclePatch || !frameRef.current) return;
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    const rect = frameRef.current.getBoundingClientRect();
    const scaleX = rect.width / Math.max(1, frameRef.current.offsetWidth);
    const scaleY = rect.height / Math.max(1, frameRef.current.offsetHeight);
    setResizingHandle(handle);
    resizeStartRef.current = {
      handle,
      clientX: e.clientX,
      clientY: e.clientY,
      scaleX: scaleX || 1,
      scaleY: scaleY || 1,
      origW: width,
      origH: height,
      origX: hostX,
      origY: hostY,
    };
  };

  const moveResize = (e: React.PointerEvent<HTMLElement>) => {
    const st = resizeStartRef.current;
    if (!st || !onHostCirclePatch) return;
    e.preventDefault();
    e.stopPropagation();
    const dx = (e.clientX - st.clientX) / st.scaleX;
    const dy = (e.clientY - st.clientY) / st.scaleY;
    const clampSize = (v: number) => Math.max(100, Math.min(540, Math.round(v)));
    const clampPos = (v: number) => Math.max(-700, Math.min(700, Math.round(v)));

    if (st.handle === 'move') {
      onHostCirclePatch({
        hostCircleX: clampPos(st.origX + dx),
        hostCircleY: clampPos(st.origY + dy),
      });
      return;
    }

    let nextW = st.origW;
    let nextH = st.origH;
    let nextX = st.origX;
    let nextY = st.origY;

    if (st.handle.includes('e')) nextW = clampSize(st.origW + dx);
    if (st.handle.includes('w')) {
      nextW = clampSize(st.origW - dx);
      nextX = clampPos(st.origX - (nextW - st.origW) * 0.5);
    }
    if (st.handle.includes('s')) nextH = clampSize(st.origH + dy);
    if (st.handle.includes('n')) {
      nextH = clampSize(st.origH - dy);
      nextY = clampPos(st.origY - (nextH - st.origH) * 0.5);
    }

    onHostCirclePatch({
      hostCircleWidth: nextW,
      hostCircleHeight: nextH,
      hostCircleSize: Math.round((nextW + nextH) * 0.5),
      hostCircleX: nextX,
      hostCircleY: nextY,
    });
  };

  const endResize = () => {
    setResizingHandle(null);
    resizeStartRef.current = null;
  };

  const handleDefs: Array<{
    id: 'nw' | 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w';
    posCls: string;
    cursor: string;
    shapeCls: string;
  }> = [
    { id: 'nw', posCls: '-top-2 -left-2', cursor: 'nwse-resize', shapeCls: 'w-4 h-4 rounded-full' },
    { id: 'n', posCls: '-top-1.5 left-1/2 -translate-x-1/2', cursor: 'ns-resize', shapeCls: 'w-7 h-3 rounded-full' },
    { id: 'ne', posCls: '-top-2 -right-2', cursor: 'nesw-resize', shapeCls: 'w-4 h-4 rounded-full' },
    { id: 'e', posCls: 'top-1/2 -right-1.5 -translate-y-1/2', cursor: 'ew-resize', shapeCls: 'w-3 h-7 rounded-full' },
    { id: 'se', posCls: '-bottom-2 -right-2', cursor: 'nwse-resize', shapeCls: 'w-4 h-4 rounded-full' },
    { id: 's', posCls: '-bottom-1.5 left-1/2 -translate-x-1/2', cursor: 'ns-resize', shapeCls: 'w-7 h-3 rounded-full' },
    { id: 'sw', posCls: '-bottom-2 -left-2', cursor: 'nesw-resize', shapeCls: 'w-4 h-4 rounded-full' },
    { id: 'w', posCls: 'top-1/2 -left-1.5 -translate-y-1/2', cursor: 'ew-resize', shapeCls: 'w-3 h-7 rounded-full' },
  ];

  return (
    <div
      className={`pointer-events-none absolute z-40 ${posClass}`}
      style={{
        transform: hostX || hostY ? `translate(${hostX}px, ${hostY}px)` : undefined,
      }}
    >
      <DraggablePosterBlock
        blockId="crossover-host-circle"
        dragHandleOnly
        label="Drag Host Circle badge anywhere on poster"
        className="group pointer-events-auto flex flex-col items-center"
      >
        {label && (
          <span
            className="relative z-20 -mb-3.5 rounded-full border-2 border-white/90 px-4 py-1 font-black uppercase tracking-[0.16em] shadow-[0_6px_16px_rgba(0,0,0,0.72)]"
            style={{
              background: `linear-gradient(90deg, ${accent} 0%, #FEF08A 50%, ${accent} 100%)`,
              color: '#06133D',
              fontSize: Math.round(16 * Math.min(1.15, Math.max(0.82, textScale))),
            }}
          >
            {label}
          </span>
        )}
        <div
          ref={frameRef}
          onPointerDown={handlePanDown}
          onPointerMove={handlePanMove}
          onPointerUp={handlePanUp}
          onPointerCancel={handlePanUp}
          title={
            interactive
              ? 'Drag inside to move photo • Scroll to zoom • Drag yellow edge points to expand/reshape frame'
              : undefined
          }
          className={`relative flex items-center justify-center rounded-full border-[5px] shadow-[0_0_0_5px_rgba(255,255,255,0.92),0_18px_40px_rgba(0,0,0,0.78)] ${
            unclipped ? 'overflow-visible' : 'overflow-hidden'
          } ${interactive && raw?.hostPhoto ? (panning ? 'cursor-grabbing' : 'cursor-grab') : ''}`}
          style={{
            width,
            height,
            borderColor: accent,
            background:
              'radial-gradient(circle at 50% 30%, #1E293B 0%, #090D16 70%, #020617 100%)',
            touchAction: interactive ? 'none' : undefined,
          }}
        >
          {raw?.hostPhoto ? (
            <img
              src={raw.hostPhoto}
              alt={name || 'Host'}
              draggable={false}
              className="sdf-poster-photo pointer-events-none select-none object-cover object-top"
              style={{
                position: 'absolute',
                left: '50%',
                top: '50%',
                width: '100%',
                height: '100%',
                transform: `translate(calc(-50% + ${photoOX}%), calc(-50% + ${photoOY}%)) scale(${photoZoom})`,
                transformOrigin: 'center center',
              }}
            />
          ) : (
            <div className="pointer-events-none flex flex-col items-center justify-center px-3 text-center text-white/90">
              <span
                className="font-black tracking-wider"
                style={{ fontSize: Math.round(Math.min(width, height) * 0.24), color: accent }}
              >
                {initials}
              </span>
              <span
                className="mt-0.5 font-bold uppercase tracking-widest opacity-80"
                style={{ fontSize: Math.max(10, Math.round(Math.min(width, height) * 0.068)) }}
              >
                Host Photo
              </span>
            </div>
          )}

          {/* 8-Point Edge Resize Handles (Editor Only — Hidden on Export) */}
          {interactive && (
            <div
              data-editor-only="true"
              className={`pointer-events-none absolute inset-0 z-30 rounded-full border-2 border-dashed border-[#FACC15] transition-opacity ${
                resizingHandle ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
              }`}
            >
              {handleDefs.map((h) => (
                <div
                  key={h.id}
                  onPointerDown={(e) => startResize(h.id, e)}
                  onPointerMove={moveResize}
                  onPointerUp={endResize}
                  onPointerCancel={endResize}
                  title={`Drag to expand/resize Host Circle (${h.id.toUpperCase()})`}
                  style={{ cursor: h.cursor, touchAction: 'none' }}
                  className={`pointer-events-auto absolute ${h.posCls} ${h.shapeCls} bg-[#FACC15] border-2 border-[#06133D] shadow-[0_2px_8px_rgba(0,0,0,0.7)] hover:scale-125 transition-transform`}
                />
              ))}
            </div>
          )}

          {/* Hover Quick Controls (Editor Only — Hidden on Export) */}
          {interactive && (
            <div
              data-editor-only="true"
              className={`absolute inset-x-0 bottom-2 z-40 flex flex-wrap items-center justify-center gap-1 px-1 transition-opacity ${
                resizingHandle ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
              }`}
            >
              <button
                type="button"
                onPointerDown={(e) => startResize('move', e)}
                onPointerMove={moveResize}
                onPointerUp={endResize}
                onPointerCancel={endResize}
                className="inline-flex items-center gap-0.5 rounded-full bg-[#0754C8] px-2 py-0.5 text-[10px] font-bold text-white shadow cursor-move"
                style={{ touchAction: 'none' }}
                title="Drag to move Host Circle"
              >
                <Move className="h-2.5 w-2.5" />
                <span>Move</span>
              </button>
              <button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  onHostCirclePatch?.({
                    hostCircleWidth: Math.max(100, width - 20),
                    hostCircleHeight: Math.max(100, height - 20),
                    hostCircleSize: Math.max(100, Math.round((width + height) * 0.5) - 20),
                  });
                }}
                className="rounded-full bg-[#06133D]/90 px-1.5 py-0.5 text-[10px] font-bold text-white shadow hover:bg-[#0754C8]"
                title="Smaller"
              >
                −
              </button>
              {raw?.hostPhoto && (
                <button
                  type="button"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={(e) => {
                    e.stopPropagation();
                    onHostCirclePatch?.({
                      hostPhotoZoom: 1,
                      hostPhotoOffsetX: 0,
                      hostPhotoOffsetY: 0,
                      hostPhotoUnclipped: !unclipped,
                    });
                  }}
                  className="inline-flex items-center gap-0.5 rounded-full bg-[#06133D]/90 px-1.5 py-0.5 text-[10px] font-bold text-[#F4C542] shadow hover:bg-[#0754C8]"
                  title="Toggle fit / unclipped photo"
                >
                  <Maximize2 className="h-2.5 w-2.5" />
                  <span>{unclipped ? 'Clip' : 'Fit'}</span>
                </button>
              )}
              <button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  onHostCirclePatch?.({
                    hostCircleWidth: 190,
                    hostCircleHeight: 190,
                    hostCircleSize: 190,
                    hostCircleX: 0,
                    hostCircleY: 0,
                    hostPhotoZoom: 1,
                    hostPhotoOffsetX: 0,
                    hostPhotoOffsetY: 0,
                    hostPhotoUnclipped: false,
                  });
                }}
                className="rounded-full bg-[#06133D]/90 px-1.5 py-0.5 text-[10px] font-bold text-white shadow hover:bg-[#0754C8]"
                title="Reset Host Circle"
              >
                <RotateCcw className="h-2.5 w-2.5" />
              </button>
              <button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  onHostCirclePatch?.({
                    hostCircleWidth: Math.min(540, width + 20),
                    hostCircleHeight: Math.min(540, height + 20),
                    hostCircleSize: Math.min(540, Math.round((width + height) * 0.5) + 20),
                  });
                }}
                className="rounded-full bg-[#06133D]/90 px-1.5 py-0.5 text-[10px] font-bold text-white shadow hover:bg-[#0754C8]"
                title="Bigger"
              >
                +
              </button>
            </div>
          )}
        </div>
        {(name || handle) && (
          <div
            className="relative z-20 -mt-3 max-w-[290px] rounded-2xl border-2 bg-black/88 px-4 py-1.5 text-center shadow-[0_12px_28px_rgba(0,0,0,0.78)] backdrop-blur-md"
            style={{ borderColor: accent }}
          >
            {name && (
              <p
                style={{ fontSize: Math.round(21 * Math.min(1.12, Math.max(0.84, textScale))) }}
                className="truncate font-extrabold leading-tight text-white"
              >
                {name}
              </p>
            )}
            {handle && (
              <p
                style={{
                  color: accent,
                  fontSize: Math.round(14 * Math.min(1.12, Math.max(0.82, textScale))),
                }}
                className="mt-0.5 truncate font-bold leading-tight"
              >
                {handle}
              </p>
            )}
          </div>
        )}
      </DraggablePosterBlock>
    </div>
  );
};

const CrossoverGalleryStrip: React.FC<{
  raw?: CustomPosterData;
  accent: string;
}> = ({ raw, accent }) => {
  const imgs = (raw?.galleryImages ?? []).filter((g) => g.url || g.caption || g.role);
  if (imgs.length === 0) return null;
  return (
    <DraggablePosterBlock
      blockId="crossover-gallery"
      label="Drag extra images strip to reposition"
      className="relative z-20 w-full"
    >
      <div className="flex flex-wrap items-start justify-center gap-3.5 px-2">
        {imgs.map((img) => (
          <figure
            key={img.id}
            className="flex w-[166px] flex-col items-center overflow-hidden rounded-2xl border-2 bg-black/72 p-1.5 shadow-2xl backdrop-blur-md"
            style={{ borderColor: accent }}
          >
            {img.url && (
              <img
                src={img.url}
                alt={img.caption || img.role || 'Poster image'}
                className="sdf-poster-photo h-36 w-full rounded-xl object-cover"
              />
            )}
            {(img.role || img.caption) && (
              <figcaption className="mt-1.5 flex w-full flex-col items-center gap-0.5 px-1 pb-0.5 text-center">
                {img.role && (
                  <span
                    className="rounded-full px-2.5 py-0.5 text-[11px] font-black uppercase tracking-wider shadow"
                    style={{ backgroundColor: accent, color: '#0B130B' }}
                  >
                    {img.role}
                  </span>
                )}
                {img.caption && (
                  <span className="mt-0.5 break-words text-[15px] font-extrabold leading-tight text-white">
                    {img.caption}
                  </span>
                )}
              </figcaption>
            )}
          </figure>
        ))}
      </div>
    </DraggablePosterBlock>
  );
};

/**
 * Sample 1: CROSS OVER NIGHT Service (9:16 portrait fiery/themed edition)
 */
export const CrossoverNightServiceLayout: React.FC<
  CrossoverLayoutProps & { showHostSlot?: boolean }
> = ({
  c,
  raw,
  dimensions,
  editorConfig,
  autoLayout,
  logoSrc,
  churchName,
  onFramingChange,
  onImageDrop,
  onLogoOffsetChange,
  onAutoRemoveBg,
  removingBg,
  showHostSlot = false,
}) => {
  const pal = getThemePalette(editorConfig);
  const accent = editorConfig.accentColor || '#FACC15';
  const churchLabel = raw?.churchDisplayName || churchName || 'Seventhday Fellowship Church';
  const eyebrow = (raw?.eyebrowText ?? 'PRESENTS').trim();
  const line1 = raw?.headlineLine1 || 'CROSS';
  const line2 = raw?.headlineLine2 || 'OVER';
  const line3 = raw?.headlineLine3 || 'NIGHT';
  const scriptLine = raw?.headlineScript || 'Service';
  const dateParts = getDateParts(raw?.date || c.date || 'THURSDAY, 31ST DEC. 2026');
  const timeText = raw?.time || c.time || '8:00PM - 1:00AM';
  const venueText = (raw?.venueOrPlatform || c.platform || 'TIKTOK').replace(/^venue:\s*/i, '');
  const footerLine = (
    raw?.footerNote || "LET'S WELCOME THE NEW YEAR IN PRAYER, PRAISE AND VICTORY"
  ).trim();
  const showClock = raw?.showClockGraphic !== false;
  const venueIconType = raw?.showVenueIcon ?? 'tiktok';

  const photoFraming: ImageFraming = {
    ...editorConfig.speakerFraming,
    shape:
      !editorConfig.speakerFraming.shape || editorConfig.speakerFraming.shape === 'portrait'
        ? 'free'
        : editorConfig.speakerFraming.shape,
    borderStyle: editorConfig.speakerFraming.borderStyle || 'seamless-cutout',
    unclipped: editorConfig.speakerFraming.unclipped ?? true,
  };
  const speakerSize = computeAdaptivePhotoSize(
    590,
    photoFraming,
    autoLayout,
    dimensions
  );

  // Split footer cleanly into two balanced lines if long
  const footerWords = footerLine.split(/\s+/);
  const mid = Math.ceil(footerWords.length / 2);
  const footerLine1 =
    footerLine.length > 34 ? footerWords.slice(0, mid).join(' ') : footerLine;
  const footerLine2 =
    footerLine.length > 34 ? footerWords.slice(mid).join(' ') : '';

  const aspect = dimensions.height / Math.max(1, dimensions.width);
  const isCompact = aspect <= 1.42; // 4:5 or square
  const textScale =
    Math.max(0.76, Math.min(1.22, editorConfig.fontSizeScale || 1)) * (isCompact ? 0.84 : 1);

  return (
    <div
      style={{
        width: dimensions.width,
        minHeight: dimensions.height,
        height: editorConfig.autoResizePage === false ? dimensions.height : 'auto',
        ...getBackgroundCss(editorConfig),
      }}
      className={`relative isolate flex flex-col justify-between overflow-hidden px-11 ${
        isCompact ? 'pt-7 pb-6' : 'pt-12 pb-10'
      } text-white select-none`}
    >
      {/* Dramatic smoky fiery left/bottom glow overlays */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 0% 48%, rgba(255,140,0,0.34) 0%, transparent 45%)',
        }}
      />

      {/* Ambient embers / glowing dust sparks */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {[
          [8, 18, 5],
          [16, 48, 4],
          [26, 72, 6],
          [42, 22, 4],
          [54, 44, 5],
          [78, 34, 4],
          [12, 82, 5],
          [88, 68, 4],
        ].map(([x, y, s], i) => (
          <span
            key={i}
            className="absolute rounded-full blur-[1px]"
            style={{
              left: `${x}%`,
              top: `${y}%`,
              width: s * 2,
              height: s * 2,
              backgroundColor: i % 2 === 0 ? '#FEF08A' : accent,
              opacity: 0.55,
              boxShadow: `0 0 14px ${accent}`,
            }}
          />
        ))}
      </div>

      {/* Golden Roman-numeral clock dial on top right */}
      {showClock && (
        <div className="pointer-events-none absolute -right-24 -top-20 h-[640px] w-[640px]">
          <CrossoverClockDial accent={accent} opacity={0.85} className="h-full w-full" />
        </div>
      )}

      {/* TOP: Logo Lockup */}
      <div className="relative z-25 flex items-start justify-between">
        <CrossoverBrandLockup
          logoSrc={logoSrc}
          churchLabel={churchLabel}
          editorConfig={editorConfig}
          layout="horizontal"
          onLogoOffsetChange={onLogoOffsetChange}
        />
      </div>

      {/* Optional 2nd Image: Only rendered in the independent Crossover Night + Host Circle layout */}
      {showHostSlot && (
        <CrossoverHostCircle
          raw={raw}
          accent={accent}
          defaultPos="top-right"
          textScale={textScale}
        />
      )}

      {/* MIDDLE: Left Stacked Metallic Gold Title + Right Cutout Speaker Portrait */}
      <div
        className={`relative z-10 flex flex-1 items-start pb-6 ${
          isCompact ? 'mt-5 pt-2' : 'mt-14 pt-4'
        }`}
      >
        {/* Speaker Cutout positioned right-side bleeding cleanly behind bottom dark fade & bars */}
        {editorConfig.visibleSections.speaker !== false && (
          <div className="pointer-events-auto absolute -right-10 -bottom-8 z-10 flex flex-col items-end">
            <FramedSpeakerPhoto
              src={raw?.speakerPhoto || c.speakerPhoto}
              alt={raw?.imageName || raw?.featuredSpeaker || c.speakerName || 'Guest Speaker'}
              framing={photoFraming}
              sizePx={speakerSize}
              borderColor={accent}
              backdropGradient="transparent"
              fallbackInitials={raw?.imageName || raw?.featuredSpeaker || c.speakerName || 'GS'}
              onFramingChange={onFramingChange}
              onImageDrop={onImageDrop}
              onAutoRemoveBg={onAutoRemoveBg}
              removingBg={removingBg}
              allowFreeResize
            />
          </div>
        )}

        {/* Image Nameplate & Optional "I WILL BE ATTENDING" badge directly on the portrait side */}
        {raw?.showPhotoNameplate !== false &&
          (raw?.showAttendingBadge ||
            raw?.imageName ||
            raw?.imageRoleLabel ||
            raw?.featuredSpeaker) && (
            <div className="pointer-events-none absolute right-2 bottom-4 z-30 flex justify-end">
              <CrossoverPhotoNameplate
                name={raw?.imageName || raw?.featuredSpeaker}
                role={raw?.imageRoleLabel}
                subtitle={raw?.speakerSubtitle}
                showAttendingBadge={Boolean(raw?.showAttendingBadge)}
                attendingText={raw?.attendingBadgeText}
                accent={accent}
                textScale={textScale}
              />
            </div>
          )}

        {/* Left Main Title Stack */}
        <DraggablePosterBlock
          blockId="crossover-headline"
          label="Drag headline block to reposition"
          className="relative z-25 w-[64%] text-left"
        >
          {eyebrow && (
            <p
              style={{
                fontFamily: '"Montserrat", "Plus Jakarta Sans", sans-serif',
                fontSize: Math.round(32 * textScale),
                letterSpacing: '0.46em',
              }}
              className="mb-3 font-semibold uppercase text-white/95 drop-shadow-[0_2px_10px_rgba(0,0,0,0.75)]"
            >
              {eyebrow}
            </p>
          )}

          {/* CROSS */}
          <div className="relative leading-[0.86]">
            <h1
              style={{
                fontFamily: '"Archivo Black", "Anton", "Montserrat", sans-serif',
                fontSize: Math.round(142 * textScale),
                backgroundImage:
                  'linear-gradient(180deg, #FFF7B2 0%, #FACC15 26%, #EAB308 52%, #B45309 84%, #FEF08A 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                filter:
                  'drop-shadow(0 8px 0 rgba(74, 24, 0, 0.88)) drop-shadow(0 18px 26px rgba(0, 0, 0, 0.72))',
                letterSpacing: '-0.025em',
              }}
              className="font-black uppercase"
            >
              {line1}
            </h1>
            <GoldFlareLine className="my-0.5 w-[92%] opacity-85" />
          </div>

          {/* OVER */}
          <div className="relative leading-[0.86]">
            <div
              style={{
                fontFamily: '"Archivo Black", "Anton", "Montserrat", sans-serif',
                fontSize: Math.round(166 * textScale),
                backgroundImage:
                  'linear-gradient(180deg, #FFF7B2 0%, #FACC15 24%, #EAB308 52%, #A16207 84%, #FEF08A 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                filter:
                  'drop-shadow(0 9px 0 rgba(74, 24, 0, 0.88)) drop-shadow(0 18px 28px rgba(0, 0, 0, 0.72))',
                letterSpacing: '-0.03em',
              }}
              className="font-black uppercase"
            >
              {line2}
            </div>
            <GoldFlareLine className="mt-0.5 w-[88%] opacity-90" />
          </div>

          {/* NIGHT */}
          <div
            style={{
              fontFamily: '"Archivo Black", "Montserrat", sans-serif',
              fontSize: Math.round(108 * textScale),
              letterSpacing: '0.015em',
              textShadow: '0 8px 22px rgba(0,0,0,0.82)',
            }}
            className="mt-2 font-black uppercase leading-[0.9] text-white"
          >
            {line3}
          </div>

          {/* Script Service + curved golden brush underline */}
          {scriptLine && (
            <div className="relative -mt-3 pl-2">
              <p
                style={{
                  fontFamily: '"Yellowtail", "Cormorant Garamond", cursive',
                  fontSize: Math.round(142 * textScale),
                  textShadow: '0 8px 24px rgba(0,0,0,0.82)',
                  transform: 'rotate(-4deg)',
                  transformOrigin: 'left center',
                }}
                className="leading-[0.86] text-white"
              >
                {scriptLine}
              </p>
              <svg
                viewBox="0 0 520 46"
                aria-hidden="true"
                className="-mt-4 w-[82%] max-w-[460px] drop-shadow-[0_4px_12px_rgba(250,204,21,0.65)]"
              >
                <path
                  d="M12 34 Q 240 2, 504 16"
                  fill="none"
                  stroke={accent}
                  strokeWidth="12"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          )}

          {/* Optional Bible Verse under headline */}
          {raw?.bibleVerse && (
            <p
              style={{ color: '#FEF08A', fontSize: Math.round(24 * textScale) }}
              className="mt-4 max-w-[540px] font-bold italic drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]"
            >
              {raw.bibleVerse}
            </p>
          )}
        </DraggablePosterBlock>
      </div>

      {/* Optional extra uploaded images gallery */}
      <CrossoverGalleryStrip raw={raw} accent={accent} />

      {/* Custom sections if added */}
      {c.customSections.length > 0 && (
        <div className="relative z-20 mb-4">
          <CustomSectionsStack
            sections={c.customSections}
            palette={pal}
            px={(base, min = 14) => Math.max(min, Math.round(base * textScale))}
          />
        </div>
      )}

      {/* Dark fade scrim behind bottom bars so portrait blends seamlessly behind Date/Time & Venue */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[480px]"
        style={{
          background:
            'linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.68) 28%, rgba(0,0,0,0.96) 56%, rgba(0,0,0,1) 100%)',
        }}
      />

      {/* BOTTOM: Dual Stacked Date/Time & Venue Pill Bars */}
      <div className="relative z-30 space-y-4">
        <DraggablePosterBlock blockId="crossover-datetime" label="Drag date & time bar to reposition">
          <div
            className="grid grid-cols-12 items-stretch overflow-hidden rounded-[26px] border-[3px] shadow-[0_18px_42px_rgba(0,0,0,0.75)]"
            style={{
              borderColor: accent,
              backgroundColor: 'rgba(8, 6, 4, 0.88)',
            }}
          >
            {/* Date left side highlighted with theme gradient */}
            <div
              className="col-span-6 flex items-center gap-4 px-6 py-5"
              style={{
                background: pal.bannerGradient,
                borderRight: `3px solid ${accent}`,
              }}
            >
              <Calendar className="h-14 w-14 shrink-0 text-white drop-shadow" strokeWidth={2.2} />
              <div className="min-w-0 text-left leading-[1.08]">
                <p
                  style={{ fontSize: Math.round(33 * textScale) }}
                  className="truncate font-black uppercase text-white"
                >
                  {dateParts.line1}
                </p>
                {dateParts.line2 && (
                  <p
                    style={{ fontSize: Math.round(30 * textScale) }}
                    className="truncate font-black uppercase text-white/95"
                  >
                    {dateParts.line2}
                  </p>
                )}
              </div>
            </div>

            {/* Time right side */}
            <div className="col-span-6 flex items-center gap-4 px-6 py-5">
              <Clock
                className="h-14 w-14 shrink-0 drop-shadow"
                style={{ color: accent }}
                strokeWidth={2.3}
              />
              <div className="min-w-0 text-left leading-[1.08]">
                <p
                  style={{ color: accent, fontSize: Math.round(28 * textScale) }}
                  className="font-black uppercase tracking-wider"
                >
                  TIME:
                </p>
                <p
                  style={{ fontSize: Math.round(32 * textScale) }}
                  className="truncate font-black uppercase text-white"
                >
                  {timeText}
                </p>
              </div>
            </div>
          </div>
        </DraggablePosterBlock>

        {/* Venue Pill */}
        <DraggablePosterBlock blockId="crossover-venue" label="Drag venue bar to reposition">
          <div
            className="flex items-center justify-center gap-7 rounded-[26px] border-[3px] px-8 py-4 shadow-[0_18px_42px_rgba(0,0,0,0.75)]"
            style={{
              borderColor: accent,
              backgroundColor: 'rgba(8, 6, 4, 0.88)',
            }}
          >
            <VenueIcon type={venueIconType} size={76} />
            <div className="text-left leading-[0.98]">
              <p
                style={{ color: accent, fontSize: Math.round(30 * textScale) }}
                className="font-black uppercase tracking-wider"
              >
                VENUE:
              </p>
              <p
                style={{ fontSize: Math.round(62 * textScale) }}
                className="font-black uppercase tracking-wide text-white"
              >
                {venueText}
              </p>
            </div>
          </div>
        </DraggablePosterBlock>

        {/* Footer Tagline */}
        {footerLine && (
          <div className="pt-2 text-center">
            <div className="flex items-center justify-center gap-5">
              <span className="h-[3px] flex-1 rounded-full" style={{ backgroundColor: accent }} />
              <p
                style={{
                  fontFamily: '"Montserrat", "Plus Jakarta Sans", sans-serif',
                  fontSize: Math.round(26 * textScale),
                  letterSpacing: '0.24em',
                }}
                className="font-bold uppercase text-white"
              >
                {footerLine1}
              </p>
              <span className="h-[3px] flex-1 rounded-full" style={{ backgroundColor: accent }} />
            </div>
            {footerLine2 && (
              <p
                style={{
                  fontFamily: '"Montserrat", "Plus Jakarta Sans", sans-serif',
                  fontSize: Math.round(24 * textScale),
                  letterSpacing: '0.22em',
                }}
                className="mt-1 font-bold uppercase text-white/95"
              >
                {footerLine2}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

/**
 * Sample 2: Crossing over with God (4:5 portrait emerald/themed edition with curved ribbon & timezones)
 */
export const CrossoverWithGodLayout: React.FC<
  CrossoverLayoutProps & { showHostSlot?: boolean }
> = ({
  c,
  raw,
  dimensions,
  editorConfig,
  autoLayout,
  logoSrc,
  churchName,
  onFramingChange,
  onImageDrop,
  onLogoOffsetChange,
  onAutoRemoveBg,
  removingBg,
  showHostSlot = false,
}) => {
  const pal = getThemePalette(editorConfig);
  const accent = editorConfig.accentColor || '#FACC15';
  const churchLabel = raw?.churchDisplayName || churchName || 'Seventhday Fellowship Church';
  const speakerName = raw?.featuredSpeaker || c.speakerName || 'Pst. Ezra Okioma';
  const speakerSubtitle = raw?.speakerSubtitle || 'Kansas-Nebraska Conference- USA';
  const eyebrow = raw?.eyebrowText ?? 'Guest Speaker';
  const word1 = raw?.headlineLine1 || 'Crossing';
  const word2 = raw?.headlineLine2 || 'over';
  const scriptWord = raw?.headlineScript || 'with';
  const word3 = raw?.headlineLine3 || 'God';
  const verseText = raw?.bibleVerse || 'Joshua 3:4-5';
  const dateParts = getDateParts(raw?.date || c.date || 'Thursday, 31st Dec 2026');
  const timeText = raw?.time || c.time || '8:00 PM – 1:00 AM';
  const timeZoneBadge = raw?.timeZoneBadge ?? '(EAT)';
  const venueText = (raw?.venueOrPlatform || c.platform || 'TikTok').replace(/^venue:\s*/i, '');
  const venueIconType = raw?.showVenueIcon ?? 'tiktok';
  const showClock = raw?.showClockGraphic !== false;
  const showTimezones = raw?.showTimezones !== false;
  const tzLeftTitle = raw?.timezoneBoxTitle || 'USA Sermon Time';
  const tzRightTitle = raw?.timezoneRightTitle || 'USA';
  const tzRows = raw?.timezoneRows && raw.timezoneRows.length > 0 ? raw.timezoneRows : DEFAULT_TIMEZONE_ROWS;
  const tzLeft = tzRows.filter((r) => r.side !== 'right');
  const tzRight = tzRows.filter((r) => r.side === 'right');
  const footerLine = (
    raw?.footerNote || 'COME & HAVE AN ENCOUNTER WITH GOD!!!'
  ).trim();

  const photoFraming: ImageFraming = {
    ...editorConfig.speakerFraming,
    shape:
      !editorConfig.speakerFraming.shape || editorConfig.speakerFraming.shape === 'portrait'
        ? 'free'
        : editorConfig.speakerFraming.shape,
    borderStyle: editorConfig.speakerFraming.borderStyle || 'seamless-cutout',
    unclipped: editorConfig.speakerFraming.unclipped ?? true,
  };
  const speakerSize = computeAdaptivePhotoSize(
    560,
    photoFraming,
    autoLayout,
    dimensions
  );

  const aspect = dimensions.height / Math.max(1, dimensions.width);
  const isTall = aspect >= 1.55; // 9:16 vertical TikTok/WhatsApp format
  const textScale =
    Math.max(0.78, Math.min(1.22, editorConfig.fontSizeScale || 1)) * (isTall ? 1.06 : 0.96);

  return (
    <div
      style={{
        width: dimensions.width,
        minHeight: dimensions.height,
        height: editorConfig.autoResizePage === false ? dimensions.height : 'auto',
        ...getBackgroundCss(editorConfig),
      }}
      className="relative isolate flex flex-col justify-between overflow-hidden text-white select-none"
    >
      {/* Top-right golden Roman numeral clock dial */}
      {showClock && (
        <div
          className={`pointer-events-none absolute -right-28 -top-24 ${
            isTall ? 'h-[660px] w-[660px]' : 'h-[580px] w-[580px]'
          }`}
        >
          <CrossoverClockDial accent={accent} opacity={0.86} className="h-full w-full" />
        </div>
      )}

      {/* Optional 2nd Image: Only rendered in the independent Crossing Over With God + Host Circle layout */}
      {showHostSlot && (
        <CrossoverHostCircle
          raw={raw}
          accent={accent}
          defaultPos="top-left"
          textScale={textScale}
        />
      )}

      {/* UPPER HERO REGION: Left Speaker Cutout + Right Brand/Speaker/Headline */}
      <div
        className={`relative z-10 flex flex-1 items-start px-9 ${
          isTall ? 'pt-12 pb-16' : 'pt-5 pb-6'
        }`}
      >
        {/* Left Speaker Portrait — drops behind curved white & gold wave so NO floating gap appears */}
        {editorConfig.visibleSections.speaker !== false && (
          <div
            className={`pointer-events-auto absolute -left-6 z-10 ${
              isTall ? '-bottom-36' : '-bottom-24'
            }`}
          >
            <FramedSpeakerPhoto
              src={raw?.speakerPhoto || c.speakerPhoto}
              alt={raw?.imageName || speakerName}
              framing={photoFraming}
              sizePx={speakerSize}
              borderColor={accent}
              backdropGradient="transparent"
              fallbackInitials={raw?.imageName || speakerName}
              onFramingChange={onFramingChange}
              onImageDrop={onImageDrop}
              onAutoRemoveBg={onAutoRemoveBg}
              removingBg={removingBg}
              allowFreeResize
            />
          </div>
        )}

        {/* Optional Nameplate & "I WILL BE ATTENDING" badge directly on the left portrait image */}
        {raw?.showPhotoNameplate !== false &&
          (raw?.showAttendingBadge || raw?.imageName || raw?.imageRoleLabel) && (
            <div className="pointer-events-none absolute left-4 bottom-8 z-30 flex justify-start">
              <CrossoverPhotoNameplate
                name={raw?.imageName}
                role={raw?.imageRoleLabel}
                showAttendingBadge={Boolean(raw?.showAttendingBadge)}
                attendingText={raw?.attendingBadgeText}
                accent={accent}
                textScale={textScale}
              />
            </div>
          )}

        {/* Right Side Column */}
        <div className="relative z-20 ml-auto flex w-[56%] flex-col items-center text-center">
          <CrossoverBrandLockup
            logoSrc={logoSrc}
            churchLabel={churchLabel}
            editorConfig={editorConfig}
            layout="stacked"
            onLogoOffsetChange={onLogoOffsetChange}
          />

          <DraggablePosterBlock
            blockId="crossover-speaker-info"
            label="Drag speaker name & badge to reposition"
            className="mt-2.5 w-full"
          >
            {eyebrow && (
              <p
                style={{
                  fontFamily: '"Yellowtail", "Cormorant Garamond", cursive',
                  fontSize: Math.round(52 * textScale),
                  color: accent,
                  textShadow: '0 4px 12px rgba(0,0,0,0.75)',
                }}
                className="leading-[0.95]"
              >
                {eyebrow}
              </p>
            )}
            <p
              style={{
                fontFamily: '"Montserrat", "Plus Jakarta Sans", sans-serif',
                fontSize: Math.round(46 * textScale),
                textShadow: '0 4px 14px rgba(0,0,0,0.78)',
              }}
              className="mt-0.5 font-extrabold leading-[1.04] text-white"
            >
              {speakerName}
            </p>
            {speakerSubtitle && (
              <span
                className="mt-1.5 inline-block rounded-full px-5 py-1 font-extrabold shadow-lg"
                style={{
                  backgroundColor: accent,
                  color: '#052E16',
                  fontSize: Math.round(21 * textScale),
                }}
              >
                {speakerSubtitle}
              </span>
            )}
          </DraggablePosterBlock>

          <GoldFlareLine className="my-3.5 w-[96%]" />

          {/* 3D Extruded "Crossing over with God" Headline */}
          <DraggablePosterBlock
            blockId="crossover-god-headline"
            label="Drag main headline to reposition"
            className="w-full"
          >
            <h1
              style={{
                fontFamily: '"Playfair Display", "Cinzel", Georgia, serif',
                fontSize: Math.round(102 * textScale),
                backgroundImage: 'linear-gradient(180deg, #FFF7B2 0%, #FACC15 55%, #CA8A04 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                filter:
                  'drop-shadow(0 6px 0 #3F2200) drop-shadow(0 12px 20px rgba(0,0,0,0.72))',
              }}
              className="font-black leading-[0.88] tracking-tight"
            >
              {word1}
            </h1>

            <div className="mt-0.5 flex items-baseline justify-center gap-3 leading-[0.88]">
              <span
                style={{
                  fontFamily: '"Playfair Display", "Cinzel", Georgia, serif',
                  fontSize: Math.round(92 * textScale),
                  backgroundImage: 'linear-gradient(180deg, #FFF7B2 0%, #FACC15 55%, #CA8A04 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  filter:
                    'drop-shadow(0 6px 0 #3F2200) drop-shadow(0 12px 20px rgba(0,0,0,0.72))',
                }}
                className="font-black tracking-tight"
              >
                {word2}
              </span>
              {scriptWord && (
                <span
                  style={{
                    fontFamily: '"Yellowtail", "Cormorant Garamond", cursive',
                    fontSize: Math.round(74 * textScale),
                    textShadow: '0 6px 14px rgba(0,0,0,0.82)',
                  }}
                  className="text-white"
                >
                  {scriptWord}
                </span>
              )}
            </div>

            <div
              style={{
                fontFamily: '"Archivo Black", "Playfair Display", serif',
                fontSize: Math.round(142 * textScale),
                textShadow: '0 8px 0 rgba(0,0,0,0.45), 0 18px 26px rgba(0,0,0,0.75)',
                letterSpacing: '-0.02em',
              }}
              className="mt-1 font-black leading-[0.82] text-white"
            >
              {word3}
            </div>

            {/* Rough Yellow Brush Stroke Verse Banner */}
            {verseText && (
              <div className="relative mx-auto mt-3.5 inline-flex items-center justify-center px-9 py-2">
                <svg
                  viewBox="0 0 460 72"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                  className="absolute inset-0 h-full w-full drop-shadow-[0_6px_14px_rgba(0,0,0,0.55)]"
                >
                  <path
                    d="M14 14 L444 8 L452 22 L438 30 L454 44 L434 62 L24 66 L6 48 L18 32 Z"
                    fill={accent}
                  />
                </svg>
                <span
                  style={{
                    fontFamily: '"Montserrat", "Plus Jakarta Sans", sans-serif',
                    fontSize: Math.round(38 * textScale),
                    color: '#062012',
                  }}
                  className="relative z-10 font-black italic tracking-tight"
                >
                  {verseText}
                </span>
              </div>
            )}
          </DraggablePosterBlock>
        </div>
      </div>

      {/* CURVED WHITE & GOLD SWEEPING WAVE RIBBON */}
      <div className="relative z-20 -mt-14 h-[90px] w-full">
        <svg viewBox="0 0 1080 140" preserveAspectRatio="none" className="h-full w-full">
          {/* Dark bottom base matching theme */}
          <path
            d="M0,24 Q240,126 560,118 T1080,46 L1080,140 L0,140 Z"
            fill={pal.primaryDeep}
          />
          {/* Gold glow wave */}
          <path
            d="M0,10 Q240,112 560,104 T1080,32 L1080,54 Q840,122 540,124 Q240,126 0,28 Z"
            fill={accent}
          />
          {/* Sleek white wave */}
          <path
            d="M0,0 Q235,104 555,96 T1080,22 L1080,40 Q840,108 545,112 Q245,114 0,18 Z"
            fill="#FFFFFF"
          />
        </svg>
      </div>

      {/* LOWER INFO PANEL — compact vertical rhythm for 4:5, airy spacing for 9:16 */}
      <div
        className={`relative z-20 flex flex-col px-9 ${
          isTall ? 'gap-5 pt-4 pb-12' : 'gap-2.5 pt-1 pb-6'
        }`}
        style={{
          background: `linear-gradient(180deg, ${pal.primaryDeep} 0%, ${pal.primaryMid} 52%, ${pal.primaryDeep} 100%)`,
        }}
      >
        {/* Row 1: Date | TikTok Time Badge */}
        <DraggablePosterBlock blockId="crossover-god-datetime" label="Drag date & time row to reposition">
          <div className="grid grid-cols-12 items-center gap-3">
            {/* Left Date */}
            <div className="col-span-6 flex items-center gap-3.5">
              <Calendar
                className="h-16 w-16 shrink-0 drop-shadow"
                style={{ color: accent }}
                strokeWidth={2.2}
              />
              <div className="text-left leading-[1.06]">
                <p
                  style={{ fontSize: Math.round(40 * textScale) }}
                  className="font-extrabold text-white"
                >
                  {dateParts.line1}
                </p>
                {dateParts.line2 && (
                  <p
                    style={{ color: accent, fontSize: Math.round(40 * textScale) }}
                    className="font-black"
                  >
                    {dateParts.line2}
                  </p>
                )}
              </div>
            </div>

            {/* Vertical Divider */}
            <div className="col-span-1 flex justify-center">
              <span className="h-24 w-[3px] rounded-full bg-white/85" />
            </div>

            {/* Right TikTok + Red Pill Time */}
            <div className="col-span-5 flex flex-col items-center gap-1.5">
              <div className="flex items-center gap-2.5">
                <VenueIcon type={venueIconType} size={50} />
                <span
                  style={{ fontSize: Math.round(48 * textScale) }}
                  className="font-black tracking-tight text-white"
                >
                  {venueText}
                </span>
              </div>
              <div className="w-full rounded-[20px] bg-[#D91C1C] px-4 py-1.5 text-center shadow-[0_8px_20px_rgba(217,28,28,0.45)]">
                <p
                  style={{ fontSize: Math.round(28 * textScale) }}
                  className="font-black leading-tight text-white"
                >
                  {timeText}
                </p>
                {timeZoneBadge && (
                  <p
                    style={{ fontSize: Math.round(20 * textScale) }}
                    className="font-extrabold leading-tight text-white/95"
                  >
                    {timeZoneBadge}
                  </p>
                )}
              </div>
            </div>
          </div>
        </DraggablePosterBlock>

        {/* Optional Extra Uploaded Images Gallery */}
        <CrossoverGalleryStrip raw={raw} accent={accent} />

        {/* Row 2: Multi-Timezone Box */}
        {showTimezones && tzRows.length > 0 && (
          <DraggablePosterBlock blockId="crossover-timezones" label="Drag timezone box to reposition">
            <div
              className="grid grid-cols-12 items-stretch rounded-[24px] border-[3px] px-4 py-2.5 shadow-xl"
              style={{
                borderColor: accent,
                backgroundColor: 'rgba(0, 0, 0, 0.34)',
              }}
            >
              {/* Left Sermon Time section */}
              <div className="col-span-8 pr-4">
                <p
                  style={{ fontSize: Math.round(23 * textScale) }}
                  className="mb-1.5 flex items-center justify-center gap-2 text-center font-extrabold tracking-wide text-white"
                >
                  <UsFlagIcon width={28} height={18} />
                  <span>{tzLeftTitle}</span>
                  <UsFlagIcon width={28} height={18} />
                </p>
                <div className="grid grid-cols-2 divide-x divide-white/60">
                  {tzLeft.map((item) => (
                    <div key={item.id} className="px-2 text-center leading-tight">
                      <p
                        style={{ fontSize: Math.round(18 * textScale) }}
                        className="font-bold text-white/95"
                      >
                        {item.label}
                      </p>
                      <p
                        style={{ color: accent, fontSize: Math.round(27 * textScale) }}
                        className="mt-0.5 font-black"
                      >
                        {item.value}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Summary Timezone section */}
              <div
                className="col-span-4 flex flex-col justify-center border-l-[3px] pl-4 text-center"
                style={{ borderColor: accent }}
              >
                <p
                  style={{ fontSize: Math.round(23 * textScale) }}
                  className="mb-1 flex items-center justify-center gap-2 font-extrabold tracking-wide text-white"
                >
                  <UsFlagIcon width={28} height={18} />
                  <span>{tzRightTitle}</span>
                  <UsFlagIcon width={28} height={18} />
                </p>
                {tzRight.map((item) => (
                  <p
                    key={item.id}
                    style={{ fontSize: Math.round(23 * textScale) }}
                    className="font-black leading-snug"
                  >
                    <span className="text-white">{item.label} </span>
                    <span style={{ color: accent }}>{item.value}</span>
                  </p>
                ))}
              </div>
            </div>
          </DraggablePosterBlock>
        )}

        {/* Custom sections if user added any */}
        {c.customSections.length > 0 && (
          <CustomSectionsStack
            sections={c.customSections}
            palette={pal}
            px={(base, min = 13) => Math.max(min, Math.round(base * textScale))}
          />
        )}

        {/* Row 3: Centered Venue Pill */}
        <DraggablePosterBlock blockId="crossover-god-venue" label="Drag venue pill to reposition" className="mx-auto">
          <div
            className="inline-flex items-center justify-center gap-3.5 rounded-full border-[3px] bg-black/75 px-10 py-1.5 shadow-2xl"
            style={{ borderColor: accent }}
          >
            <Video className="h-8 w-8 text-white" fill="currentColor" />
            <span
              style={{ fontSize: Math.round(36 * textScale) }}
              className="font-black italic text-white"
            >
              Venue:{' '}
              <span style={{ color: accent }}>{venueText}</span>
            </span>
          </div>
        </DraggablePosterBlock>

        {/* Bottom glowing footer */}
        {footerLine && (
          <div className="relative z-10 flex items-center justify-center gap-4 pt-0.5">
            <span className="h-[3px] w-12 rounded-full bg-white/85" />
            <p
              style={{
                fontFamily: '"Montserrat", "Plus Jakarta Sans", sans-serif',
                fontSize: Math.round(22 * textScale),
                letterSpacing: '0.16em',
              }}
              className="text-center font-extrabold italic uppercase text-white drop-shadow"
            >
              {footerLine}
            </p>
            <span className="h-[3px] w-12 rounded-full bg-white/85" />
          </div>
        )}
      </div>

      {/* Bottom corner glowing gold & white flare accents */}
      <svg
        viewBox="0 0 1080 120"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-24 w-full"
      >
        <path d="M0,10 Q180,108 420,120 L0,120 Z" fill={accent} fillOpacity="0.88" />
        <path d="M0,45 Q150,114 340,120 L0,120 Z" fill="#FFFFFF" fillOpacity="0.92" />
        <path d="M1080,10 Q900,108 660,120 L1080,120 Z" fill={accent} fillOpacity="0.88" />
        <path d="M1080,45 Q930,114 740,120 L1080,120 Z" fill="#FFFFFF" fillOpacity="0.92" />
      </svg>
    </div>
  );
};

/**
 * Independent Dual-Image Variant: CROSS OVER NIGHT Service + Host Circle Badge
 */
export const CrossoverNightHostLayout: React.FC<CrossoverLayoutProps> = (props) => (
  <CrossoverNightServiceLayout {...props} showHostSlot />
);

/**
 * Independent Dual-Image Variant: Crossing over with God + Host Circle Badge
 */
export const CrossoverGodHostLayout: React.FC<CrossoverLayoutProps> = (props) => (
  <CrossoverWithGodLayout {...props} showHostSlot />
);
