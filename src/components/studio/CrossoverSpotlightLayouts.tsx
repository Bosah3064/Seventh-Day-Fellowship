import { useId } from 'react';
import type * as React from 'react';
import { Calendar, Clock, Music, Video } from 'lucide-react';
import type {
  AutoLayoutResult,
  DivineServiceData,
  ImageFraming,
  MorningMannaData,
  PosterDimensions,
  PosterEditorConfig,
} from '../../types';
import {
  BrandTikTokIcon,
  computeAdaptivePhotoSize,
  DraggablePosterBlock,
  FramedSpeakerPhoto,
  getBackgroundCss,
  getThemePalette,
  type NormalizedPosterContent,
} from './PosterContentBlocks';

interface SpotlightLayoutProps {
  c: NormalizedPosterContent;
  rawFormData?: unknown;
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

const LuxeClockDial: React.FC<{ accent?: string; className?: string }> = ({
  accent = '#FACC15',
  className = '',
}) => {
  const gradId = useId();
  return (
    <svg viewBox="0 0 520 520" aria-hidden="true" className={`pointer-events-none select-none ${className}`}>
      <defs>
        <radialGradient id={gradId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFF7B2" stopOpacity="0.92" />
          <stop offset="35%" stopColor={accent} stopOpacity="0.58" />
          <stop offset="72%" stopColor={accent} stopOpacity="0.16" />
          <stop offset="100%" stopColor={accent} stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="260" cy="260" r="250" fill={`url(#${gradId})`} />
      <circle cx="260" cy="260" r="210" fill="none" stroke={accent} strokeWidth="2.5" strokeOpacity="0.7" />
      <circle cx="260" cy="260" r="196" fill="none" stroke="#FFFBEB" strokeWidth="1.2" strokeOpacity="0.55" />
      <circle cx="260" cy="260" r="152" fill="none" stroke={accent} strokeWidth="2" strokeOpacity="0.62" />
      <circle cx="260" cy="260" r="110" fill="none" stroke="#FFFBEB" strokeWidth="1" strokeDasharray="6 6" strokeOpacity="0.5" />
      {Array.from({ length: 60 }).map((_, i) => {
        const ang = (i * 6 * Math.PI) / 180;
        const major = i % 5 === 0;
        const r1 = major ? 186 : 194;
        return (
          <line
            key={i}
            x1={260 + Math.cos(ang) * r1}
            y1={260 + Math.sin(ang) * r1}
            x2={260 + Math.cos(ang) * 208}
            y2={260 + Math.sin(ang) * 208}
            stroke={major ? '#FFFBEB' : accent}
            strokeWidth={major ? '3.2' : '1.3'}
            strokeOpacity={major ? '0.8' : '0.45'}
          />
        );
      })}
      {['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].map((num, idx) => {
        const rad = ((idx * 30 - 90) * Math.PI) / 180;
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
    </svg>
  );
};

const LuxeFlameEmblem: React.FC<{ size: number; color?: string }> = ({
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
    <path d="M6 94C18 76 38 71 57 82L57 90C39 80 21 84 6 101V94Z" fill={color} />
    <path d="M14 82C26 67 43 64 58 75L58 80C44 70 28 73 14 87V82Z" fill={color} />
    <path d="M114 94C102 76 82 71 63 82L63 90C81 80 99 84 114 101V94Z" fill={color} />
    <path d="M106 82C94 67 77 64 62 75L62 80C76 70 92 73 106 87V82Z" fill={color} />
    <path d="M57.5 76C58.8 75 61.2 75 62.5 76L62.5 92C61.2 90.8 58.8 90.8 57.5 92Z" fill={color} />
    <path d="M55 69C44 63 36 53 38 39C39.5 29 46 21 56 15C50 24 47 32 48 42C49 51 53 60 55 69Z" fill={color} />
    <path d="M62 3C55 15 49 26 51 39C52.5 47 56.5 53 58 58C59.5 52 60.5 44 59 35C57.5 25 60 15 67 6C65.5 4.8 63.8 3.8 62 3Z" fill={color} />
    <path d="M78 14C71 23 66 34 65 46C64.5 54 62.5 62 61 68C69 60 76 50 77 38C78 29 77 21 78 14Z" fill={color} />
    <path d="M89 29C84 37 80 46 77 55C74 62 69 68 65 72C75 67 84 58 88 47C90.5 40 90.5 34 89 29Z" fill={color} />
    <path d="M28 47C29.5 57 36 65 49 71C42 64 38 56 37 46C36.5 41 37 36 39 32C32 36 27.5 41 28 47Z" fill={color} />
  </svg>
);

const GoldStreak: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div
    aria-hidden="true"
    className={`pointer-events-none relative h-[3px] w-full ${className}`}
    style={{
      background:
        'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(250,204,21,0.8) 28%, rgba(255,255,235,1) 50%, rgba(250,204,21,0.8) 72%, rgba(255,255,255,0) 100%)',
      boxShadow: '0 0 16px rgba(250,204,21,0.9)',
    }}
  />
);

function splitChurchLines(name: string): string[] {
  const clean = (name || 'Seventhday Fellowship Church').trim();
  const parts = clean.split(/\s+/);
  if (parts.length <= 2) return parts;
  if (parts.length === 3) return [parts[0], parts[1], parts[2]];
  return [parts.slice(0, 2).join(' '), parts.slice(2).join(' ')];
}

function getDateParts(dateStr: string): { line1: string; line2: string } {
  const clean = (dateStr || 'SATURDAY, 26TH DEC. 2026').trim();
  const commaIdx = clean.indexOf(',');
  if (commaIdx > 0) return { line1: clean.slice(0, commaIdx).trim(), line2: clean.slice(commaIdx + 1).trim() };
  const spaceIdx = clean.indexOf(' ');
  if (spaceIdx > 0) return { line1: clean.slice(0, spaceIdx).trim(), line2: clean.slice(spaceIdx + 1).trim() };
  return { line1: clean, line2: '' };
}

const LuxeBrandHeader: React.FC<{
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
  const size = Math.round((layout === 'horizontal' ? 114 : 106) * scale);
  const imgCls = editorConfig.logoTransparentBg
    ? 'object-contain drop-shadow-[0_4px_14px_rgba(0,0,0,0.5)]'
    : 'rounded-2xl bg-white/95 object-contain p-1.5 shadow-xl';

  return (
    <DraggablePosterBlock
      offsetX={editorConfig.logoOffsetX ?? 0}
      offsetY={editorConfig.logoOffsetY ?? 0}
      onOffsetChange={onLogoOffsetChange}
      label="Drag church logo to reposition"
      className="inline-flex shrink-0"
    >
      {layout === 'horizontal' ? (
        <div className="flex items-center gap-4">
          {useVector ? (
            <LuxeFlameEmblem size={size} color={logoColor} />
          ) : (
            <img src={logoSrc} alt={churchLabel} style={{ width: size, height: size }} className={imgCls} />
          )}
          <div className="h-20 w-[4px] rounded-full bg-white/90 shadow-lg" />
          <div className="flex flex-col text-left leading-[1.04]">
            {lines.map((ln, idx) => (
              <span
                key={`${ln}-${idx}`}
                style={{
                  fontFamily: '"Montserrat", "Plus Jakarta Sans", sans-serif',
                  fontSize: Math.round(38 * Math.min(1.2, Math.max(0.8, scale))),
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
            <LuxeFlameEmblem size={size} color={logoColor} />
          ) : (
            <img src={logoSrc} alt={churchLabel} style={{ width: size, height: size }} className={imgCls} />
          )}
          <span
            style={{
              fontFamily: '"Montserrat", "Plus Jakarta Sans", sans-serif',
              fontSize: Math.round(31 * Math.min(1.2, Math.max(0.8, scale))),
            }}
            className="mt-1 font-extrabold leading-tight text-white drop-shadow-[0_3px_10px_rgba(0,0,0,0.65)]"
          >
            {lines[0] || 'Seventhday'}
          </span>
          <span
            style={{
              fontFamily: '"Montserrat", "Plus Jakarta Sans", sans-serif',
              fontSize: Math.round(25 * Math.min(1.2, Math.max(0.8, scale))),
            }}
            className="font-extrabold leading-tight text-white drop-shadow-[0_3px_10px_rgba(0,0,0,0.65)]"
          >
            {lines.slice(1).join(' ') || 'Fellowship Church'}
          </span>
        </div>
      )}
    </DraggablePosterBlock>
  );
};

/**
 * Independent Crossover-style template for MORNING MANNA
 */
export const MorningMannaCrossoverLayout: React.FC<SpotlightLayoutProps> = ({
  c,
  rawFormData,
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
  const raw = rawFormData as MorningMannaData | undefined;
  const pal = getThemePalette(editorConfig);
  const accent = editorConfig.accentColor || '#FACC15';
  const isTall = dimensions.height / Math.max(1, dimensions.width) >= 1.5;
  const textScale = Math.max(0.78, Math.min(1.22, editorConfig.fontSizeScale || 1)) * (isTall ? 1.04 : 0.92);

  const churchLabel = churchName || 'Seventh Day Fellowship';
  const orgBadge = raw?.churchOrOrganisation || '';
  const speakerName = raw?.guestSpeaker || c.speakerName || 'Guest Speaker';
  const speakerPhoto = raw?.speakerPhoto || c.speakerPhoto;
  const theme = raw?.theme || c.subtitle || 'Walking in Grace';
  const dailyTopic = raw?.dailyTopic || '';
  const bibleRef = raw?.bibleReference || c.bibleRef || '';
  const bibleQuote = raw?.bibleQuotation || c.bibleQuote || '';
  const dateParts = getDateParts(raw?.date || c.date);
  const timeText = raw?.time || c.time || '5:00 AM EAT';
  const platform = (raw?.platform || c.platform || 'TikTok Live').trim();
  const handleMatch = platform.match(/@[\w.]+/);
  const venueLabel = handleMatch ? handleMatch[0] : platform.replace(/^venue:\s*/i, '');

  const photoFraming: ImageFraming = {
    ...editorConfig.speakerFraming,
    shape:
      !editorConfig.speakerFraming.shape || editorConfig.speakerFraming.shape === 'circle'
        ? 'free'
        : editorConfig.speakerFraming.shape,
    borderStyle: editorConfig.speakerFraming.borderStyle || 'seamless-cutout',
    unclipped: editorConfig.speakerFraming.unclipped ?? true,
  };
  const speakerSize = computeAdaptivePhotoSize(isTall ? 560 : 510, photoFraming, autoLayout, dimensions);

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
      {/* Glowing Roman-numeral sunrise clock dial */}
      <div
        className={`pointer-events-none absolute -right-24 -top-20 ${
          isTall ? 'h-[620px] w-[620px]' : 'h-[540px] w-[540px]'
        }`}
      >
        <LuxeClockDial accent={accent} className="h-full w-full opacity-85" />
      </div>

      {/* Top Brand Header */}
      <div className={`relative z-25 flex items-start justify-between px-10 ${isTall ? 'pt-11' : 'pt-6'}`}>
        <LuxeBrandHeader
          logoSrc={logoSrc}
          churchLabel={churchLabel}
          editorConfig={editorConfig}
          layout="horizontal"
          onLogoOffsetChange={onLogoOffsetChange}
        />
      </div>

      {/* Middle Hero: Left Headline + Right Free-Resize Speaker Cutout */}
      <div className={`relative z-10 flex flex-1 items-start px-10 ${isTall ? 'mt-8 pt-4 pb-10' : 'mt-3 pt-2 pb-6'}`}>
        {editorConfig.visibleSections.speaker !== false && (
          <div className={`pointer-events-auto absolute -right-8 z-10 ${isTall ? '-bottom-28' : '-bottom-24'}`}>
            <FramedSpeakerPhoto
              src={speakerPhoto}
              alt={speakerName}
              framing={photoFraming}
              sizePx={speakerSize}
              borderColor={accent}
              backdropGradient="transparent"
              fallbackInitials={speakerName}
              onFramingChange={onFramingChange}
              onImageDrop={onImageDrop}
              onAutoRemoveBg={onAutoRemoveBg}
              removingBg={removingBg}
              allowFreeResize
            />
          </div>
        )}

        <DraggablePosterBlock
          blockId="manna-crossover-headline"
          label="Drag Morning Manna headline to reposition"
          className="relative z-20 w-[62%] text-left"
        >
          <p
            style={{
              fontFamily: '"Montserrat", sans-serif',
              fontSize: Math.round(25 * textScale),
              letterSpacing: '0.32em',
              color: accent,
            }}
            className="mb-2 font-black uppercase drop-shadow"
          >
            DAILY DEVOTIONAL
          </p>

          <h1
            style={{
              fontFamily: '"Archivo Black", "Anton", "Montserrat", sans-serif',
              fontSize: Math.round((isTall ? 116 : 98) * textScale),
              backgroundImage: 'linear-gradient(180deg, #FFF7B2 0%, #FACC15 28%, #EAB308 55%, #B45309 86%, #FEF08A 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              filter: 'drop-shadow(0 7px 0 rgba(54,20,0,0.85)) drop-shadow(0 16px 24px rgba(0,0,0,0.72))',
              letterSpacing: '-0.02em',
            }}
            className="font-black uppercase leading-[0.88]"
          >
            MORNING
          </h1>
          <GoldStreak className="my-0.5 w-[92%]" />
          <div
            style={{
              fontFamily: '"Archivo Black", "Anton", "Montserrat", sans-serif',
              fontSize: Math.round((isTall ? 132 : 112) * textScale),
              backgroundImage: 'linear-gradient(180deg, #FFF7B2 0%, #FACC15 28%, #EAB308 55%, #A16207 86%, #FEF08A 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              filter: 'drop-shadow(0 8px 0 rgba(54,20,0,0.85)) drop-shadow(0 16px 24px rgba(0,0,0,0.72))',
              letterSpacing: '-0.025em',
            }}
            className="font-black uppercase leading-[0.86]"
          >
            MANNA
          </div>

          <p
            style={{
              fontFamily: '"Yellowtail", "Cormorant Garamond", cursive',
              fontSize: Math.round((isTall ? 92 : 76) * textScale),
              textShadow: '0 6px 20px rgba(0,0,0,0.82)',
              transform: 'rotate(-3deg)',
              transformOrigin: 'left center',
            }}
            className="-mt-2 pl-2 leading-[0.9] text-white"
          >
            {theme}
          </p>

          {dailyTopic && (
            <p
              style={{ fontSize: Math.round(28 * textScale) }}
              className="mt-3 max-w-[540px] font-bold leading-snug text-white/95 drop-shadow"
            >
              {dailyTopic}
            </p>
          )}

          <div className="mt-5 inline-flex flex-col items-start rounded-2xl border-2 bg-black/68 px-5 py-2.5 shadow-xl backdrop-blur-md" style={{ borderColor: accent }}>
            <span
              style={{
                fontFamily: '"Yellowtail", cursive',
                fontSize: Math.round(32 * textScale),
                color: accent,
              }}
              className="leading-none"
            >
              Guest Speaker
            </span>
            <span
              style={{ fontSize: Math.round(34 * textScale) }}
              className="mt-0.5 font-extrabold leading-tight text-white"
            >
              {speakerName}
            </span>
            {orgBadge && (
              <span
                className="mt-1 rounded-full px-3.5 py-0.5 font-extrabold"
                style={{
                  backgroundColor: accent,
                  color: '#06133D',
                  fontSize: Math.round(18 * textScale),
                }}
              >
                {orgBadge}
              </span>
            )}
          </div>
        </DraggablePosterBlock>
      </div>

      {/* Sweeping White & Gold Wave Ribbon */}
      <div className="relative z-20 -mt-12 h-[88px] w-full">
        <svg viewBox="0 0 1080 140" preserveAspectRatio="none" className="h-full w-full">
          <path d="M0,24 Q240,126 560,118 T1080,46 L1080,140 L0,140 Z" fill={pal.primaryDeep} />
          <path d="M0,10 Q240,112 560,104 T1080,32 L1080,54 Q840,122 540,124 Q240,126 0,28 Z" fill={accent} />
          <path d="M0,0 Q235,104 555,96 T1080,22 L1080,40 Q840,108 545,112 Q245,114 0,18 Z" fill="#FFFFFF" />
        </svg>
      </div>

      {/* Lower Panel: Bible Verse Banner, Quotation, Date/Time & Venue */}
      <div
        className={`relative z-20 flex flex-col px-9 ${isTall ? 'gap-4 pt-3 pb-10' : 'gap-2.5 pt-1 pb-6'}`}
        style={{
          background: `linear-gradient(180deg, ${pal.primaryDeep} 0%, ${pal.primaryMid} 52%, ${pal.primaryDeep} 100%)`,
        }}
      >
        {(bibleRef || bibleQuote) && (
          <DraggablePosterBlock blockId="manna-crossover-verse" label="Drag scripture block to reposition">
            <div
              className="rounded-3xl border-[3px] bg-black/48 px-6 py-4 text-center shadow-2xl backdrop-blur-sm"
              style={{ borderColor: accent }}
            >
              {bibleRef && (
                <div className="relative mb-2 inline-flex items-center justify-center px-8 py-1.5">
                  <svg viewBox="0 0 420 68" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-0 h-full w-full">
                    <path d="M12 12 L406 8 L414 22 L400 32 L414 46 L398 60 L20 64 L6 46 L18 30 Z" fill={accent} />
                  </svg>
                  <span
                    style={{ fontSize: Math.round(32 * textScale), color: '#06133D' }}
                    className="relative z-10 font-black italic"
                  >
                    {bibleRef}
                  </span>
                </div>
              )}
              {bibleQuote && (
                <p
                  style={{
                    fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif',
                    fontSize: Math.round((isTall ? 38 : 31) * textScale),
                  }}
                  className="font-semibold italic leading-snug text-white"
                >
                  &ldquo;{bibleQuote.replace(/^["“]|["”]$/g, '')}&rdquo;
                </p>
              )}
            </div>
          </DraggablePosterBlock>
        )}

        {/* Date | Time | TikTok Bar */}
        <DraggablePosterBlock blockId="manna-crossover-datetime" label="Drag date & time bar to reposition">
          <div
            className="grid grid-cols-12 items-center overflow-hidden rounded-[24px] border-[3px] shadow-xl"
            style={{ borderColor: accent, backgroundColor: 'rgba(6,8,14,0.86)' }}
          >
            <div
              className="col-span-6 flex items-center gap-3.5 px-5 py-4"
              style={{ background: pal.bannerGradient, borderRight: `3px solid ${accent}` }}
            >
              <Calendar className="h-12 w-12 shrink-0 text-white" />
              <div className="min-w-0 text-left leading-tight">
                <p style={{ fontSize: Math.round(30 * textScale) }} className="truncate font-black uppercase text-white">
                  {dateParts.line1}
                </p>
                {dateParts.line2 && (
                  <p style={{ fontSize: Math.round(26 * textScale) }} className="truncate font-black uppercase text-white/95">
                    {dateParts.line2}
                  </p>
                )}
              </div>
            </div>
            <div className="col-span-6 flex items-center gap-3.5 px-5 py-4">
              <Clock className="h-12 w-12 shrink-0" style={{ color: accent }} />
              <div className="min-w-0 text-left leading-tight">
                <p style={{ color: accent, fontSize: Math.round(24 * textScale) }} className="font-black uppercase tracking-wider">
                  TIME:
                </p>
                <p style={{ fontSize: Math.round(29 * textScale) }} className="truncate font-black uppercase text-white">
                  {timeText}
                </p>
              </div>
            </div>
          </div>
        </DraggablePosterBlock>

        {/* Centered Venue Pill */}
        <div className="flex justify-center">
          <div
            className="inline-flex items-center gap-4 rounded-full border-[3px] bg-black/80 px-10 py-2 shadow-2xl"
            style={{ borderColor: accent }}
          >
            <BrandTikTokIcon size={40} badge={false} />
            <span style={{ fontSize: Math.round(34 * textScale) }} className="font-black italic text-white">
              Venue: <span style={{ color: accent }}>{venueLabel}</span>
            </span>
          </div>
        </div>

        <p
          style={{ fontSize: Math.round(20 * textScale), letterSpacing: '0.2em' }}
          className="text-center font-extrabold uppercase text-white/90"
        >
          — START YOUR DAY WITH GOD&apos;S WORD —
        </p>
      </div>

      {/* Bottom Corner Gold & White Flares */}
      <svg viewBox="0 0 1080 120" preserveAspectRatio="none" aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-20 w-full">
        <path d="M0,10 Q180,108 420,120 L0,120 Z" fill={accent} fillOpacity="0.88" />
        <path d="M0,45 Q150,114 340,120 L0,120 Z" fill="#FFFFFF" fillOpacity="0.92" />
        <path d="M1080,10 Q900,108 660,120 L1080,120 Z" fill={accent} fillOpacity="0.88" />
        <path d="M1080,45 Q930,114 740,120 L1080,120 Z" fill="#FFFFFF" fillOpacity="0.92" />
      </svg>
    </div>
  );
};

/**
 * Independent Crossover-style template for SOLO SPEAKERS (Divine Service)
 */
export const SoloSpeakerCrossoverLayout: React.FC<SpotlightLayoutProps> = ({
  c,
  rawFormData,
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
  const raw = rawFormData as DivineServiceData | undefined;
  const pal = getThemePalette(editorConfig);
  const accent = editorConfig.accentColor || '#FACC15';
  const isTall = dimensions.height / Math.max(1, dimensions.width) >= 1.5;
  const textScale = Math.max(0.78, Math.min(1.22, editorConfig.fontSizeScale || 1)) * (isTall ? 1.04 : 0.92);

  const churchLabel = raw?.churchName || churchName || 'Seventh Day Fellowship';
  const speakerName = raw?.mainSpeaker || c.speakerName || 'Guest Speaker';
  const speakerTitle = raw?.speakerTitle || 'Guest Speaker';
  const speakerBio = raw?.speakerBio || '';
  const speakerPhoto = raw?.speakerPhoto || c.speakerPhoto;
  const titleText = (raw?.title || c.title || 'DIVINE SERVICE').trim();
  const themeText = (raw?.theme || c.subtitle || '').trim();
  const bibleRef = raw?.keyBibleText || c.bibleRef || '';
  const bibleQuote = raw?.mainBibleQuotation || c.bibleQuote || '';
  const hymnal = raw?.hymnalNumber || '';
  const featuredSong = raw?.items?.find((it) => it.id === raw?.featuredSongItemId) || raw?.items?.find((it) => it.songTitle);
  const songLabel = featuredSong?.songTitle || hymnal || '';
  const dateParts = getDateParts(raw?.date || c.date);
  const timeText = raw?.time || c.time || '11:00 AM EAT';
  const platform = (raw?.worshipPlatform || c.platform || 'TikTok Live').trim();
  const handleMatch = platform.match(/@[\w.]+/);
  const venueLabel = handleMatch ? handleMatch[0] : platform.replace(/^venue:\s*/i, '');

  const photoFraming: ImageFraming = {
    ...editorConfig.speakerFraming,
    shape:
      !editorConfig.speakerFraming.shape || editorConfig.speakerFraming.shape === 'circle'
        ? 'free'
        : editorConfig.speakerFraming.shape,
    borderStyle: editorConfig.speakerFraming.borderStyle || 'seamless-cutout',
    unclipped: editorConfig.speakerFraming.unclipped ?? true,
  };
  const speakerSize = computeAdaptivePhotoSize(isTall ? 570 : 530, photoFraming, autoLayout, dimensions);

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
      {/* Top-right golden Roman-numeral clock dial */}
      <div
        className={`pointer-events-none absolute -right-28 -top-24 ${
          isTall ? 'h-[650px] w-[650px]' : 'h-[560px] w-[560px]'
        }`}
      >
        <LuxeClockDial accent={accent} className="h-full w-full opacity-85" />
      </div>

      {/* Hero Region: Left Free-Resize Speaker Cutout + Right Stacked Brand/Name/Theme */}
      <div className={`relative z-10 flex flex-1 items-start px-9 ${isTall ? 'pt-11 pb-12' : 'pt-6 pb-8'}`}>
        {editorConfig.visibleSections.speaker !== false && (
          <div className={`pointer-events-auto absolute -left-8 z-10 ${isTall ? '-bottom-32' : '-bottom-24'}`}>
            <FramedSpeakerPhoto
              src={speakerPhoto}
              alt={speakerName}
              framing={photoFraming}
              sizePx={speakerSize}
              borderColor={accent}
              backdropGradient="transparent"
              fallbackInitials={speakerName}
              onFramingChange={onFramingChange}
              onImageDrop={onImageDrop}
              onAutoRemoveBg={onAutoRemoveBg}
              removingBg={removingBg}
              allowFreeResize
            />
          </div>
        )}

        <div className="relative z-20 ml-auto flex w-[56%] flex-col items-center text-center">
          <LuxeBrandHeader
            logoSrc={logoSrc}
            churchLabel={churchLabel}
            editorConfig={editorConfig}
            layout="stacked"
            onLogoOffsetChange={onLogoOffsetChange}
          />

          <DraggablePosterBlock
            blockId="solo-crossover-speaker"
            label="Drag speaker name & badge to reposition"
            className="mt-3 w-full"
          >
            <p
              style={{
                fontFamily: '"Yellowtail", "Cormorant Garamond", cursive',
                fontSize: Math.round(52 * textScale),
                color: accent,
                textShadow: '0 4px 12px rgba(0,0,0,0.75)',
              }}
              className="leading-[0.95]"
            >
              {speakerTitle}
            </p>
            <p
              style={{
                fontFamily: '"Montserrat", sans-serif',
                fontSize: Math.round(48 * textScale),
                textShadow: '0 4px 14px rgba(0,0,0,0.8)',
              }}
              className="mt-0.5 font-extrabold leading-[1.05] text-white"
            >
              {speakerName}
            </p>
            {speakerBio && (
              <span
                className="mt-2 inline-block rounded-full px-5 py-1 font-extrabold shadow-lg"
                style={{
                  backgroundColor: accent,
                  color: '#06133D',
                  fontSize: Math.round(20 * textScale),
                }}
              >
                {speakerBio}
              </span>
            )}
          </DraggablePosterBlock>

          <GoldStreak className="my-4 w-[96%]" />

          <DraggablePosterBlock
            blockId="solo-crossover-title"
            label="Drag sermon title & theme to reposition"
            className="w-full"
          >
            <h1
              style={{
                fontFamily: '"Archivo Black", "Playfair Display", serif',
                fontSize: Math.round((titleText.length > 16 ? 66 : 84) * textScale),
                backgroundImage: 'linear-gradient(180deg, #FFF7B2 0%, #FACC15 52%, #CA8A04 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                filter: 'drop-shadow(0 6px 0 #3F2200) drop-shadow(0 12px 20px rgba(0,0,0,0.72))',
              }}
              className="font-black uppercase leading-[0.92] tracking-tight"
            >
              {titleText}
            </h1>

            {themeText && (
              <p
                style={{
                  fontFamily: '"Playfair Display", Georgia, serif',
                  fontSize: Math.round((themeText.length > 32 ? 40 : 52) * textScale),
                  textShadow: '0 6px 18px rgba(0,0,0,0.82)',
                }}
                className="mt-2 font-black leading-[1.04] text-white"
              >
                {themeText}
              </p>
            )}

            {bibleRef && (
              <div className="relative mx-auto mt-4 inline-flex items-center justify-center px-9 py-2">
                <svg viewBox="0 0 460 72" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-0 h-full w-full drop-shadow-[0_6px_14px_rgba(0,0,0,0.55)]">
                  <path d="M14 14 L444 8 L452 22 L438 30 L454 44 L434 62 L24 66 L6 48 L18 32 Z" fill={accent} />
                </svg>
                <span
                  style={{ fontSize: Math.round(36 * textScale), color: '#06133D' }}
                  className="relative z-10 font-black italic tracking-tight"
                >
                  {bibleRef}
                </span>
              </div>
            )}
          </DraggablePosterBlock>
        </div>
      </div>

      {/* Sweeping White & Gold Wave Ribbon */}
      <div className="relative z-20 -mt-12 h-[88px] w-full">
        <svg viewBox="0 0 1080 140" preserveAspectRatio="none" className="h-full w-full">
          <path d="M0,24 Q240,126 560,118 T1080,46 L1080,140 L0,140 Z" fill={pal.primaryDeep} />
          <path d="M0,10 Q240,112 560,104 T1080,32 L1080,54 Q840,122 540,124 Q240,126 0,28 Z" fill={accent} />
          <path d="M0,0 Q235,104 555,96 T1080,22 L1080,40 Q840,108 545,112 Q245,114 0,18 Z" fill="#FFFFFF" />
        </svg>
      </div>

      {/* Lower Panel: Song / Verse / Date & Time / Venue */}
      <div
        className={`relative z-20 flex flex-col px-9 ${isTall ? 'gap-4 pt-3 pb-10' : 'gap-2.5 pt-1 pb-6'}`}
        style={{
          background: `linear-gradient(180deg, ${pal.primaryDeep} 0%, ${pal.primaryMid} 52%, ${pal.primaryDeep} 100%)`,
        }}
      >
        {songLabel && (
          <div
            className="mx-auto inline-flex items-center gap-3 rounded-full border-2 bg-black/58 px-7 py-2 shadow-xl"
            style={{ borderColor: accent }}
          >
            <Music className="h-6 w-6 shrink-0" style={{ color: accent }} />
            <span style={{ fontSize: Math.round(24 * textScale) }} className="font-extrabold text-white">
              {hymnal ? `${hymnal} • ` : ''}{songLabel}
            </span>
          </div>
        )}

        {bibleQuote && (
          <div
            className="rounded-2xl border-2 bg-black/42 px-6 py-3 text-center shadow-lg"
            style={{ borderColor: `${accent}88` }}
          >
            <p
              style={{
                fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif',
                fontSize: Math.round((isTall ? 34 : 28) * textScale),
              }}
              className="font-semibold italic leading-snug text-white"
            >
              &ldquo;{bibleQuote.replace(/^["“]|["”]$/g, '')}&rdquo;
            </p>
          </div>
        )}

        {/* Date | TikTok Time Row */}
        <DraggablePosterBlock blockId="solo-crossover-datetime" label="Drag date & time bar to reposition">
          <div className="grid grid-cols-12 items-center gap-3">
            <div className="col-span-6 flex items-center gap-3.5">
              <Calendar className="h-16 w-16 shrink-0" style={{ color: accent }} />
              <div className="text-left leading-[1.06]">
                <p style={{ fontSize: Math.round(38 * textScale) }} className="font-extrabold text-white">
                  {dateParts.line1}
                </p>
                {dateParts.line2 && (
                  <p style={{ color: accent, fontSize: Math.round(38 * textScale) }} className="font-black">
                    {dateParts.line2}
                  </p>
                )}
              </div>
            </div>
            <div className="col-span-1 flex justify-center">
              <span className="h-24 w-[3px] rounded-full bg-white/85" />
            </div>
            <div className="col-span-5 flex flex-col items-center gap-1.5">
              <div className="flex items-center gap-2.5">
                <BrandTikTokIcon size={46} badge={false} />
                <span style={{ fontSize: Math.round(42 * textScale) }} className="font-black text-white">
                  TikTok
                </span>
              </div>
              <div className="w-full rounded-[20px] bg-[#D91C1C] px-4 py-1.5 text-center shadow-lg">
                <p style={{ fontSize: Math.round(28 * textScale) }} className="font-black text-white">
                  {timeText}
                </p>
              </div>
            </div>
          </div>
        </DraggablePosterBlock>

        <div className="mx-auto inline-flex items-center justify-center gap-3.5 rounded-full border-[3px] bg-black/78 px-10 py-1.5 shadow-2xl" style={{ borderColor: accent }}>
          <Video className="h-8 w-8 text-white" fill="currentColor" />
          <span style={{ fontSize: Math.round(34 * textScale) }} className="font-black italic text-white">
            Venue: <span style={{ color: accent }}>{venueLabel}</span>
          </span>
        </div>

        <p
          style={{ fontSize: Math.round(21 * textScale), letterSpacing: '0.16em' }}
          className="text-center font-extrabold italic uppercase text-white/95"
        >
          — COME &amp; BE BLESSED IN HIS PRESENCE —
        </p>
      </div>

      {/* Bottom Corner Gold & White Flares */}
      <svg viewBox="0 0 1080 120" preserveAspectRatio="none" aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-20 w-full">
        <path d="M0,10 Q180,108 420,120 L0,120 Z" fill={accent} fillOpacity="0.88" />
        <path d="M0,45 Q150,114 340,120 L0,120 Z" fill="#FFFFFF" fillOpacity="0.92" />
        <path d="M1080,10 Q900,108 660,120 L1080,120 Z" fill={accent} fillOpacity="0.88" />
        <path d="M1080,45 Q930,114 740,120 L1080,120 Z" fill="#FFFFFF" fillOpacity="0.92" />
      </svg>
    </div>
  );
};
