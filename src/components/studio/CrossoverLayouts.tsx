import { useId } from 'react';
import type * as React from 'react';
import { Calendar, Clock, MapPin, Video } from 'lucide-react';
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
    viewBox="0 0 120 120"
    fill="none"
    aria-hidden="true"
    className="shrink-0 drop-shadow-[0_4px_14px_rgba(0,0,0,0.45)]"
  >
    {/* Outer flame arcs echoing Adventist crest silhouette */}
    <path
      d="M58 10C48 22 44 37 52 50C56 56 60 61 62 68C68 58 76 47 74 32C72 22 65 15 58 10Z"
      fill={color}
    />
    <path
      d="M39 30C33 41 34 55 42 64C46 68 51 72 56 75C50 64 47 52 49 41C47 36 43 32 39 30Z"
      fill={color}
    />
    <path
      d="M84 30C78 39 76 52 74 62C71 67 68 72 64 76C73 72 82 65 86 55C90 45 89 36 84 30Z"
      fill={color}
    />
    {/* Open Bible curved wings */}
    <path
      d="M14 96C26 78 44 74 58 84L58 93C44 83 28 86 14 102V96Z"
      fill={color}
    />
    <path
      d="M106 96C94 78 76 74 62 84L62 93C76 83 92 86 106 102V96Z"
      fill={color}
    />
    <path
      d="M22 84C35 72 48 70 59 79V84C48 75 35 77 22 89V84Z"
      fill={color}
      fillOpacity="0.92"
    />
    <path
      d="M98 84C85 72 72 70 61 79V84C72 75 85 77 98 89V84Z"
      fill={color}
      fillOpacity="0.92"
    />
    {/* Center subtle cross highlight */}
    <rect x="57.5" y="42" width="5" height="33" rx="1.5" fill="rgba(0,0,0,0.22)" />
    <rect x="46" y="53" width="28" height="4.5" rx="1.5" fill="rgba(0,0,0,0.22)" />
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
  const logoSize = Math.round((layout === 'horizontal' ? 118 : 108) * scale);
  const ox = editorConfig.logoOffsetX ?? 0;
  const oy = editorConfig.logoOffsetY ?? 0;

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
            <CrossoverFlameLogo size={logoSize} color="#FFFFFF" />
          ) : (
            <img
              src={logoSrc}
              alt={churchLabel}
              style={{ width: logoSize, height: logoSize }}
              className="rounded-2xl bg-white/95 object-contain p-1.5 shadow-xl"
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
            <CrossoverFlameLogo size={logoSize} color="#FFFFFF" />
          ) : (
            <img
              src={logoSrc}
              alt={churchLabel}
              style={{ width: logoSize, height: logoSize }}
              className="rounded-2xl bg-white/95 object-contain p-1.5 shadow-xl"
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
export const CrossoverNightServiceLayout: React.FC<CrossoverLayoutProps> = ({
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
    shape: editorConfig.speakerFraming.shape || 'portrait',
    borderStyle: editorConfig.speakerFraming.borderStyle || 'seamless-cutout',
  };
  const speakerSize = computeAdaptivePhotoSize(
    540,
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

  const textScale = Math.max(0.78, Math.min(1.22, editorConfig.fontSizeScale || 1));

  return (
    <div
      style={{
        width: dimensions.width,
        minHeight: dimensions.height,
        height: editorConfig.autoResizePage === false ? dimensions.height : 'auto',
        ...getBackgroundCss(editorConfig),
      }}
      className="relative isolate flex flex-col justify-between overflow-hidden px-11 pt-12 pb-10 text-white select-none"
    >
      {/* Dramatic smoky fiery left/bottom glow overlays */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 0% 55%, rgba(255,140,0,0.34) 0%, transparent 45%), radial-gradient(ellipse at 50% 100%, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.55) 28%, transparent 56%)',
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
        <div className="pointer-events-none absolute -right-24 -top-20 h-[620px] w-[620px]">
          <CrossoverClockDial accent={accent} opacity={0.82} className="h-full w-full" />
        </div>
      )}

      {/* TOP: Logo Lockup */}
      <div className="relative z-20 flex items-start justify-between">
        <CrossoverBrandLockup
          logoSrc={logoSrc}
          churchLabel={churchLabel}
          editorConfig={editorConfig}
          layout="horizontal"
          onLogoOffsetChange={onLogoOffsetChange}
        />
      </div>

      {/* MIDDLE: Left Stacked Metallic Gold Title + Right Cutout Speaker Portrait */}
      <div className="relative z-10 my-auto flex flex-1 items-center py-6">
        {/* Speaker Cutout positioned right-side bleeding behind bottom bar */}
        {editorConfig.visibleSections.speaker !== false && (
          <div className="pointer-events-auto absolute -right-14 bottom-[-110px] z-10 flex flex-col items-end">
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
            />
          </div>
        )}

        {/* Image Nameplate & Optional "I WILL BE ATTENDING" badge directly on the portrait side */}
        {raw?.showPhotoNameplate !== false &&
          (raw?.showAttendingBadge ||
            raw?.imageName ||
            raw?.imageRoleLabel ||
            raw?.featuredSpeaker) && (
            <div className="pointer-events-none absolute right-2 bottom-3 z-30 flex justify-end">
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
          className="relative z-20 w-[64%] text-left"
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

      {/* BOTTOM: Dual Stacked Date/Time & Venue Pill Bars */}
      <div className="relative z-20 space-y-4">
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
export const CrossoverWithGodLayout: React.FC<CrossoverLayoutProps> = ({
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
    shape: editorConfig.speakerFraming.shape || 'portrait',
    borderStyle: editorConfig.speakerFraming.borderStyle || 'seamless-cutout',
  };
  const speakerSize = computeAdaptivePhotoSize(
    520,
    photoFraming,
    autoLayout,
    dimensions
  );

  const textScale = Math.max(0.78, Math.min(1.22, editorConfig.fontSizeScale || 1));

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
        <div className="pointer-events-none absolute -right-28 -top-24 h-[590px] w-[590px]">
          <CrossoverClockDial accent={accent} opacity={0.86} className="h-full w-full" />
        </div>
      )}

      {/* UPPER HERO REGION: Left Speaker Cutout + Right Brand/Speaker/Headline */}
      <div className="relative z-10 flex flex-1 items-start px-9 pt-7">
        {/* Left Speaker Portrait */}
        {editorConfig.visibleSections.speaker !== false && (
          <div className="pointer-events-auto absolute -left-8 top-4 z-10">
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
            />
          </div>
        )}

        {/* Optional Nameplate & "I WILL BE ATTENDING" badge directly on the left portrait image */}
        {raw?.showPhotoNameplate !== false &&
          (raw?.showAttendingBadge || raw?.imageName || raw?.imageRoleLabel) && (
            <div className="pointer-events-none absolute left-4 bottom-2 z-30 flex justify-start">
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
            className="mt-4 w-full"
          >
            {eyebrow && (
              <p
                style={{
                  fontFamily: '"Yellowtail", "Cormorant Garamond", cursive',
                  fontSize: Math.round(58 * textScale),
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
                fontSize: Math.round(50 * textScale),
                textShadow: '0 4px 14px rgba(0,0,0,0.78)',
              }}
              className="mt-0.5 font-extrabold leading-[1.06] text-white"
            >
              {speakerName}
            </p>
            {speakerSubtitle && (
              <span
                className="mt-2 inline-block rounded-full px-5 py-1.5 font-extrabold shadow-lg"
                style={{
                  backgroundColor: accent,
                  color: '#052E16',
                  fontSize: Math.round(23 * textScale),
                }}
              >
                {speakerSubtitle}
              </span>
            )}
          </DraggablePosterBlock>

          <GoldFlareLine className="my-5 w-[96%]" />

          {/* 3D Extruded "Crossing over with God" Headline */}
          <DraggablePosterBlock
            blockId="crossover-god-headline"
            label="Drag main headline to reposition"
            className="w-full"
          >
            <h1
              style={{
                fontFamily: '"Playfair Display", "Cinzel", Georgia, serif',
                fontSize: Math.round(108 * textScale),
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
                  fontSize: Math.round(98 * textScale),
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
                    fontSize: Math.round(80 * textScale),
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
                fontSize: Math.round(154 * textScale),
                textShadow: '0 8px 0 rgba(0,0,0,0.45), 0 18px 26px rgba(0,0,0,0.75)',
                letterSpacing: '-0.02em',
              }}
              className="mt-1 font-black leading-[0.82] text-white"
            >
              {word3}
            </div>

            {/* Rough Yellow Brush Stroke Verse Banner */}
            {verseText && (
              <div className="relative mx-auto mt-5 inline-flex items-center justify-center px-10 py-2.5">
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
                    fontSize: Math.round(42 * textScale),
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
      <div className="relative z-20 -mt-12 h-[108px] w-full">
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

      {/* LOWER INFO PANEL */}
      <div
        className="relative z-20 flex flex-col gap-4 px-9 pt-2 pb-8"
        style={{
          background: `linear-gradient(180deg, ${pal.primaryDeep} 0%, ${pal.primaryMid} 52%, ${pal.primaryDeep} 100%)`,
        }}
      >
        {/* Row 1: Date | TikTok Time Badge */}
        <DraggablePosterBlock blockId="crossover-god-datetime" label="Drag date & time row to reposition">
          <div className="grid grid-cols-12 items-center gap-3">
            {/* Left Date */}
            <div className="col-span-6 flex items-center gap-4">
              <Calendar
                className="h-20 w-20 shrink-0 drop-shadow"
                style={{ color: accent }}
                strokeWidth={2.2}
              />
              <div className="text-left leading-[1.06]">
                <p
                  style={{ fontSize: Math.round(44 * textScale) }}
                  className="font-extrabold text-white"
                >
                  {dateParts.line1}
                </p>
                {dateParts.line2 && (
                  <p
                    style={{ color: accent, fontSize: Math.round(44 * textScale) }}
                    className="font-black"
                  >
                    {dateParts.line2}
                  </p>
                )}
              </div>
            </div>

            {/* Vertical Divider */}
            <div className="col-span-1 flex justify-center">
              <span className="h-28 w-[3px] rounded-full bg-white/85" />
            </div>

            {/* Right TikTok + Red Pill Time */}
            <div className="col-span-5 flex flex-col items-center gap-2">
              <div className="flex items-center gap-3">
                <VenueIcon type={venueIconType} size={58} />
                <span
                  style={{ fontSize: Math.round(54 * textScale) }}
                  className="font-black tracking-tight text-white"
                >
                  {venueText}
                </span>
              </div>
              <div className="w-full rounded-[22px] bg-[#D91C1C] px-4 py-2 text-center shadow-[0_8px_20px_rgba(217,28,28,0.45)]">
                <p
                  style={{ fontSize: Math.round(31 * textScale) }}
                  className="font-black leading-tight text-white"
                >
                  {timeText}
                </p>
                {timeZoneBadge && (
                  <p
                    style={{ fontSize: Math.round(22 * textScale) }}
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
              className="grid grid-cols-12 items-stretch rounded-[28px] border-[3px] px-5 py-3.5 shadow-xl"
              style={{
                borderColor: accent,
                backgroundColor: 'rgba(0, 0, 0, 0.34)',
              }}
            >
              {/* Left Sermon Time section */}
              <div className="col-span-8 pr-4">
                <p
                  style={{ fontSize: Math.round(26 * textScale) }}
                  className="mb-2 text-center font-extrabold tracking-wide text-white"
                >
                  🇺🇸 {tzLeftTitle} 🇺🇸
                </p>
                <div className="grid grid-cols-2 divide-x divide-white/60">
                  {tzLeft.map((item) => (
                    <div key={item.id} className="px-2 text-center leading-tight">
                      <p
                        style={{ fontSize: Math.round(20 * textScale) }}
                        className="font-bold text-white/95"
                      >
                        {item.label}
                      </p>
                      <p
                        style={{ color: accent, fontSize: Math.round(29 * textScale) }}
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
                  style={{ fontSize: Math.round(26 * textScale) }}
                  className="mb-1.5 font-extrabold tracking-wide text-white"
                >
                  🇺🇸 {tzRightTitle} 🇺🇸
                </p>
                {tzRight.map((item) => (
                  <p
                    key={item.id}
                    style={{ fontSize: Math.round(26 * textScale) }}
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
            className="inline-flex items-center justify-center gap-4 rounded-full border-[3px] bg-black/75 px-12 py-2.5 shadow-2xl"
            style={{ borderColor: accent }}
          >
            <Video className="h-10 w-10 text-white" fill="currentColor" />
            <span
              style={{ fontSize: Math.round(42 * textScale) }}
              className="font-black italic text-white"
            >
              Venue:{' '}
              <span style={{ color: accent }}>{venueText}</span>
            </span>
          </div>
        </DraggablePosterBlock>

        {/* Bottom glowing footer */}
        {footerLine && (
          <div className="relative z-10 flex items-center justify-center gap-4 pt-1">
            <span className="h-[3px] w-14 rounded-full bg-white/85" />
            <p
              style={{
                fontFamily: '"Montserrat", "Plus Jakarta Sans", sans-serif',
                fontSize: Math.round(26 * textScale),
                letterSpacing: '0.16em',
              }}
              className="text-center font-extrabold italic uppercase text-white drop-shadow"
            >
              {footerLine}
            </p>
            <span className="h-[3px] w-14 rounded-full bg-white/85" />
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
