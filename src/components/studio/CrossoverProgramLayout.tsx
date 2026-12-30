import { useId } from 'react';
import type * as React from 'react';
import {
  BookOpen,
  Calendar,
  Clock,
  HeartHandshake,
  MapPin,
  Mic,
  Music,
  PartyPopper,
  Star,
  Video,
} from 'lucide-react';
import type {
  AutoLayoutResult,
  CrossoverProgramScheduleItem,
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

interface CrossoverProgramLayoutProps {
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

const DEFAULT_SCHEDULE_ROWS: CrossoverProgramScheduleItem[] = [
  { id: 'ps_1', time: '6:00 PM – 9:00 PM', title: 'Music, Praise & Worship', icon: 'music' },
  { id: 'ps_2', time: '9:00 PM – 10:00 PM', title: 'Message – Pr. Ezra', icon: 'book' },
  { id: 'ps_3', time: '10:00 PM – 10:10 PM', title: 'Music', icon: 'music' },
  { id: 'ps_4', time: '10:10 PM – 10:30 PM', title: 'Bereavement Prayers', icon: 'prayer' },
  { id: 'ps_5', time: '10:30 PM – 10:40 PM', title: 'Music', icon: 'music' },
  { id: 'ps_6', time: '10:40 PM – 11:10 PM', title: 'Thanksgiving & Testimonies', icon: 'mic' },
  { id: 'ps_7', time: '11:10 PM – 11:20 PM', title: 'Music', icon: 'music' },
  { id: 'ps_8', time: '11:20 PM – 11:55 PM', title: 'Intercessory & Thanksgiving Prayers', icon: 'prayer' },
  { id: 'ps_9', time: '11:55 PM – 12:05 AM', title: 'New Year Countdown & Ushering in 2027', icon: 'party' },
  { id: 'ps_10', time: '12:05 AM – 12:30 AM', title: 'Celebratory Praise & Worship', icon: 'music' },
  { id: 'ps_11', time: '12:30 AM – 1:00 AM', title: 'New Year Dedication Prayers & Benediction', icon: 'prayer' },
];

const ProgramFlameLogo: React.FC<{ size: number; color?: string }> = ({
  size,
  color = '#FFFFFF',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 120 108"
    fill="none"
    aria-hidden="true"
    className="shrink-0 drop-shadow-[0_4px_12px_rgba(0,0,0,0.5)]"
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

const MidnightClockDial: React.FC<{ accent: string }> = ({ accent }) => {
  const gid = useId();
  return (
    <svg viewBox="0 0 360 360" aria-hidden="true" className="h-full w-full pointer-events-none select-none">
      <defs>
        <radialGradient id={gid} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFF7B2" stopOpacity="0.95" />
          <stop offset="40%" stopColor={accent} stopOpacity="0.55" />
          <stop offset="76%" stopColor="#7C2D12" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="180" cy="180" r="172" fill={`url(#${gid})`} />
      <circle cx="180" cy="180" r="144" fill="rgba(18, 8, 28, 0.72)" stroke={accent} strokeWidth="7" />
      <circle cx="180" cy="180" r="132" fill="none" stroke="#FEF08A" strokeWidth="1.6" strokeOpacity="0.6" />
      {['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].map((num, idx) => {
        const rad = ((idx * 30 - 90) * Math.PI) / 180;
        const x = 180 + Math.cos(rad) * 108;
        const y = 180 + Math.sin(rad) * 108;
        return (
          <text
            key={num}
            x={x}
            y={y}
            fill="#FEF08A"
            fontSize="24"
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
      {/* Clock hands approaching midnight */}
      <line x1="180" y1="180" x2="180" y2="68" stroke="#FFFBEB" strokeWidth="5" strokeLinecap="round" />
      <line x1="180" y1="180" x2="162" y2="96" stroke={accent} strokeWidth="7" strokeLinecap="round" />
      <circle cx="180" cy="180" r="8" fill={accent} stroke="#FFFBEB" strokeWidth="2" />
    </svg>
  );
};

const CrossoverHeroArtwork: React.FC<{
  variant: 'cross-dove' | 'sunrise-rays' | 'flame-cross' | 'none';
  accent: string;
}> = ({ variant, accent }) => {
  const uid = useId();
  if (variant === 'none') return null;

  if (variant === 'sunrise-rays') {
    return (
      <svg viewBox="0 0 380 280" aria-hidden="true" className="h-full w-full pointer-events-none select-none">
        <defs>
          <radialGradient id={`${uid}-sun`} cx="50%" cy="62%" r="52%">
            <stop offset="0%" stopColor="#FFFDF0" stopOpacity="1" />
            <stop offset="28%" stopColor="#FEF08A" stopOpacity="0.88" />
            <stop offset="62%" stopColor={accent} stopOpacity="0.32" />
            <stop offset="100%" stopColor={accent} stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`${uid}-ray`} x1="50%" y1="100%" x2="50%" y2="0%">
            <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.58" />
            <stop offset="100%" stopColor="#FEF08A" stopOpacity="0" />
          </linearGradient>
        </defs>
        {/* Dramatic fan of golden sunrise rays */}
        {[-68, -46, -24, -4, 16, 36, 58].map((deg, idx) => (
          <polygon
            key={idx}
            points="190,192 172,-40 208,-40"
            fill={`url(#${uid}-ray)`}
            opacity={idx % 2 === 0 ? 0.52 : 0.34}
            transform={`rotate(${deg} 190 192)`}
          />
        ))}
        {/* Glowing horizon sun */}
        <circle cx="190" cy="182" r="118" fill={`url(#${uid}-sun)`} />
        <circle cx="190" cy="188" r="46" fill="#FFFBEB" opacity="0.96" />
        {/* Layered mountain silhouettes with golden rim light */}
        <path d="M0 238 Q78 186 156 218 Q228 190 302 222 Q342 206 380 226 L380 280 L0 280 Z" fill="rgba(16, 10, 30, 0.58)" />
        <path d="M0 250 Q110 210 210 236 T380 228 L380 280 L0 280 Z" fill="rgba(12, 8, 22, 0.82)" />
        <path d="M0 250 Q110 210 210 236 T380 228" fill="none" stroke="#FEF08A" strokeWidth="2.2" strokeOpacity="0.55" />
        {/* Sparkling rising light particles */}
        {[
          [82, 134, 2.5],
          [128, 86, 3],
          [176, 54, 2.8],
          [246, 76, 3.2],
          [294, 128, 2.4],
          [326, 98, 2],
        ].map(([x, y, r], i) => (
          <circle key={i} cx={x} cy={y} r={r} fill="#FFFBEB" opacity="0.82" />
        ))}
      </svg>
    );
  }

  if (variant === 'flame-cross') {
    return (
      <svg viewBox="0 0 380 280" aria-hidden="true" className="h-full w-full pointer-events-none select-none">
        <defs>
          <radialGradient id={`${uid}-glow`} cx="50%" cy="46%" r="48%">
            <stop offset="0%" stopColor="#FFFDF0" stopOpacity="0.96" />
            <stop offset="32%" stopColor="#FDE047" stopOpacity="0.68" />
            <stop offset="68%" stopColor={accent} stopOpacity="0.22" />
            <stop offset="100%" stopColor={accent} stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`${uid}-gold`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFBEB" />
            <stop offset="48%" stopColor={accent} />
            <stop offset="100%" stopColor="#B45309" />
          </linearGradient>
        </defs>
        <circle cx="190" cy="136" r="126" fill={`url(#${uid}-glow)`} />
        {/* Concentric light halo rings */}
        <circle cx="190" cy="136" r="96" fill="none" stroke="#FEF08A" strokeWidth="1.6" strokeOpacity="0.55" strokeDasharray="8 6" />
        <circle cx="190" cy="136" r="76" fill="none" stroke={accent} strokeWidth="2.4" strokeOpacity="0.72" />
        {/* Golden radiant cross centered inside the halo */}
        <g filter="drop-shadow(0 6px 14px rgba(0,0,0,0.55))">
          <rect x="180" y="54" width="20" height="162" rx="5" fill={`url(#${uid}-gold)`} />
          <rect x="134" y="96" width="112" height="20" rx="5" fill={`url(#${uid}-gold)`} />
          {/* Inner crisp light core */}
          <rect x="187" y="62" width="6" height="146" rx="3" fill="#FFFDF5" opacity="0.82" />
          <rect x="142" y="103" width="96" height="6" rx="3" fill="#FFFDF5" opacity="0.82" />
        </g>
        {/* Four-point Bethlehem star gleam at cross center */}
        <path
          d="M190 76 L195 101 L220 106 L195 111 L190 136 L185 111 L160 106 L185 101 Z"
          fill="#FFFFFF"
          opacity="0.92"
        />
        {/* Rising flame accents hugging base */}
        <path d="M164 218 Q134 186 146 146 Q158 172 174 198 Z" fill={`url(#${uid}-gold)`} opacity="0.8" />
        <path d="M216 218 Q246 186 234 146 Q222 172 206 198 Z" fill={`url(#${uid}-gold)`} opacity="0.8" />
        {/* Soft horizon clouds */}
        <path d="M40 242 Q115 212 190 226 T340 236 L340 280 L40 280 Z" fill="rgba(255,251,235,0.18)" />
      </svg>
    );
  }

  // Default: 'cross-dove' — Majestic Golden Cross on a radiant sunlit hilltop with soaring white doves
  return (
    <svg viewBox="0 0 380 280" aria-hidden="true" className="h-full w-full pointer-events-none select-none">
      <defs>
        <radialGradient id={`${uid}-sun`} cx="50%" cy="42%" r="52%">
          <stop offset="0%" stopColor="#FFFDF5" stopOpacity="1" />
          <stop offset="28%" stopColor="#FEF08A" stopOpacity="0.88" />
          <stop offset="62%" stopColor={accent} stopOpacity="0.3" />
          <stop offset="100%" stopColor={accent} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${uid}-beam`} x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor="#FFFBEB" stopOpacity="0.56" />
          <stop offset="100%" stopColor="#FEF08A" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${uid}-cross`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFDF5" />
          <stop offset="40%" stopColor="#FEF08A" />
          <stop offset="78%" stopColor={accent} />
          <stop offset="100%" stopColor="#92400E" />
        </linearGradient>
        <linearGradient id={`${uid}-hill`} x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor="#3B234A" stopOpacity="0.92" />
          <stop offset="100%" stopColor="#12091E" stopOpacity="0.98" />
        </linearGradient>
      </defs>

      {/* Soft radiating heavenly rays behind the cross */}
      {[-56, -34, -14, 6, 26, 48].map((deg, idx) => (
        <polygon
          key={idx}
          points="190,112 168,-50 212,-50"
          fill={`url(#${uid}-beam)`}
          opacity={idx % 2 === 0 ? 0.5 : 0.3}
          transform={`rotate(${deg} 190 112)`}
        />
      ))}

      {/* Luminous heavenly sun aura */}
      <circle cx="190" cy="112" r="128" fill={`url(#${uid}-sun)`} />

      {/* Majestic golden cross standing on the hilltop */}
      <g filter="drop-shadow(0 8px 18px rgba(0,0,0,0.58))">
        <rect x="181" y="34" width="18" height="198" rx="4" fill={`url(#${uid}-cross)`} />
        <rect x="128" y="84" width="124" height="18" rx="4" fill={`url(#${uid}-cross)`} />
        {/* Inner glowing bevel */}
        <rect x="187" y="42" width="5" height="182" rx="2.5" fill="#FFFDF5" opacity="0.85" />
        <rect x="136" y="90" width="108" height="5" rx="2.5" fill="#FFFDF5" opacity="0.85" />
      </g>

      {/* Brilliant star flare at the center of the cross */}
      <path
        d="M190 66 L194.5 88.5 L217 93 L194.5 97.5 L190 120 L185.5 97.5 L163 93 L185.5 88.5 Z"
        fill="#FFFFFF"
        opacity="0.96"
      />

      {/* Graceful soaring white dove on the left (peace & renewal) */}
      <g transform="translate(86, 62) scale(0.95)" fill="#FFFDF5" opacity="0.96">
        <path d="M2 24 Q14 4 36 16 Q26 24 22 30 Q12 24 2 24 Z" />
        <path d="M20 26 Q34 10 56 10 Q42 26 28 32 Z" />
        <path d="M22 30 Q30 34 38 30 Q29 40 16 38 Z" opacity="0.86" />
        <circle cx="39" cy="18" r="3" />
      </g>

      {/* Second smaller dove soaring right */}
      <g transform="translate(248, 48) scale(0.72) scale(-1, 1) translate(-58, 0)" fill="#FFFBEB" opacity="0.92">
        <path d="M2 24 Q14 4 36 16 Q26 24 22 30 Q12 24 2 24 Z" />
        <path d="M20 26 Q34 10 56 10 Q42 26 28 32 Z" />
        <path d="M22 30 Q30 34 38 30 Q29 40 16 38 Z" opacity="0.86" />
        <circle cx="39" cy="18" r="3" />
      </g>

      {/* Soft translucent glowing clouds along horizon */}
      <ellipse cx="110" cy="212" rx="88" ry="26" fill="#FEF9C3" opacity="0.2" />
      <ellipse cx="272" cy="214" rx="92" ry="28" fill="#FEF9C3" opacity="0.18" />

      {/* Grounded hilltop curve supporting the cross with warm golden rim */}
      <path
        d="M0 248 Q95 196 190 212 Q285 228 380 202 L380 280 L0 280 Z"
        fill={`url(#${uid}-hill)`}
      />
      <path
        d="M0 248 Q95 196 190 212 Q285 228 380 202"
        fill="none"
        stroke="#FEF08A"
        strokeWidth="2.4"
        strokeOpacity="0.65"
      />

      {/* Sparkling golden rising light particles */}
      {[
        [68, 152, 2.4],
        [114, 128, 3],
        [152, 46, 2.2],
        [232, 134, 2.8],
        [286, 158, 2.5],
        [314, 102, 2.2],
        [190, 18, 2.8],
      ].map(([x, y, r], i) => (
        <circle key={i} cx={x} cy={y} r={r} fill="#FFFDF0" opacity="0.85" />
      ))}
    </svg>
  );
};

const OpenBibleIllustration: React.FC<{ accent: string }> = ({ accent }) => (
  <svg viewBox="0 0 260 120" aria-hidden="true" className="h-full w-full pointer-events-none select-none drop-shadow-[0_10px_20px_rgba(0,0,0,0.6)]">
    {/* Cover */}
    <path d="M8 82 Q68 64 130 88 Q192 64 252 82 L242 98 Q186 80 130 104 Q74 80 18 98 Z" fill="#2A120A" stroke={accent} strokeWidth="2" />
    {/* Left pages */}
    <path d="M18 76 Q72 56 128 80 L128 96 Q72 72 22 90 Z" fill="#FFFBEB" />
    <path d="M24 62 Q76 42 128 68 L128 82 Q76 58 26 76 Z" fill="#FEF9E7" stroke="#D6C7A1" strokeWidth="1" />
    {/* Right pages */}
    <path d="M242 76 Q188 56 132 80 L132 96 Q188 72 238 90 Z" fill="#FFFBEB" />
    <path d="M236 62 Q184 42 132 68 L132 82 Q184 58 234 76 Z" fill="#FEF9E7" stroke="#D6C7A1" strokeWidth="1" />
    {/* Subtle text lines */}
    {[0, 1, 2, 3].map((i) => (
      <g key={i} stroke="#B8A88A" strokeWidth="1.4" strokeLinecap="round" opacity="0.65">
        <line x1={40 + i * 2} y1={58 + i * 5} x2={114} y2={66 + i * 4} />
        <line x1={146} y1={66 + i * 4} x2={220 - i * 2} y2={58 + i * 5} />
      </g>
    ))}
    {/* Red bookmark ribbon */}
    <path d="M132 76 L154 114 L144 109 L136 116 L128 76 Z" fill="#DC2626" />
  </svg>
);

const ScheduleIcon: React.FC<{ icon?: CrossoverProgramScheduleItem['icon']; className?: string }> = ({
  icon = 'music',
  className = 'h-5 w-5',
}) => {
  switch (icon) {
    case 'book':
      return <BookOpen className={className} />;
    case 'prayer':
      return <HeartHandshake className={className} />;
    case 'mic':
      return <Mic className={className} />;
    case 'party':
      return <PartyPopper className={className} />;
    case 'star':
      return <Star className={className} />;
    default:
      return <Music className={className} />;
  }
};

const FlipCalendarCard: React.FC<{
  year: string;
  caption: string;
  yearColor: string;
  sizeCls?: string;
  highlight?: boolean;
}> = ({ year, caption, yearColor, sizeCls = '', highlight = false }) => (
  <div
    className={`relative flex flex-col items-center rounded-2xl bg-[#FFFDF7] px-3 pb-3 pt-4 text-center shadow-[0_14px_30px_rgba(0,0,0,0.62)] ring-2 ${
      highlight ? 'ring-[#FACC15]' : 'ring-white/80'
    } ${sizeCls}`}
  >
    {/* Spiral rings */}
    <div className="pointer-events-none absolute -top-3 inset-x-0 flex justify-center gap-3">
      {[0, 1, 2, 3].map((ring) => (
        <span
          key={ring}
          className="h-5 w-2.5 rounded-full border-2 border-[#B45309] bg-gradient-to-b from-[#FEF08A] to-[#D97706] shadow"
        />
      ))}
    </div>
    <p
      style={{
        color: yearColor,
        fontFamily: '"Playfair Display", "Cinzel", Georgia, serif',
      }}
      className={`${highlight ? 'text-[46px]' : 'text-[34px]'} mt-1 font-black leading-none tracking-tight`}
    >
      {year}
    </p>
    <p
      style={{
        color: '#1E1B2E',
        fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif',
      }}
      className={`${highlight ? 'text-[19px]' : 'text-[16px]'} mt-1.5 font-bold italic leading-[1.15]`}
    >
      {caption}
    </p>
  </div>
);

function splitChurchTitle(name: string): { line1: string; line2: string } {
  const clean = (name || 'SEVENTH DAY FELLOWSHIP CHURCH').trim().toUpperCase();
  const words = clean.split(/\s+/);
  if (words.length <= 2) return { line1: clean, line2: '' };
  return {
    line1: words.slice(0, 2).join(' '),
    line2: words.slice(2).join(' '),
  };
}

/**
 * Independent New Year Crossover Program 2026 – 2027 schedule layout.
 * Adapts to any existing Crossover color theme while keeping every field editable.
 */
export const CrossoverProgramScheduleLayout: React.FC<CrossoverProgramLayoutProps> = ({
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
  const churchLabel = raw?.churchDisplayName || churchName || 'SEVENTH DAY FELLOWSHIP CHURCH';
  const churchLines = splitChurchTitle(churchLabel);
  const scriptTop = raw?.headlineScript || 'New Year';
  const mainTitle = raw?.headlineLine1 || 'CROSSOVER';
  const programPill = raw?.headlineLine2 || 'PROGRAM';
  const yearsText = raw?.programYears || '2026 – 2027';
  const themeLabel = raw?.themeLabel || 'Theme:';
  const themeText = raw?.subheadline || '“Crossing Over with Gratitude, Faith and Hope.”';
  const scriptureLabel = raw?.scriptureLabel || 'Key Scripture:';
  const scriptureQuote = raw?.bibleVerse || '“Hitherto hath the LORD helped us.”';
  const scriptureRef = raw?.scriptureRef || '1 Samuel 7:12 (KJV)';
  const dateText = raw?.date || c.date || 'Thursday, 31st December 2026 – Friday, 1st January 2027';
  const timeText = raw?.time || c.time || '6:00 PM – 1:00 AM';
  const tzBadge = raw?.timeZoneBadge ?? '(EAT)';
  const venueText = (raw?.venueOrPlatform || c.platform || 'TikTok Live').trim();
  const venueIconType = raw?.showVenueIcon ?? 'tiktok';
  const showClock = raw?.showClockGraphic !== false;
  const showCalendars = raw?.showCalendarCards !== false;
  const calLeftYear = raw?.calendarLeftYear || '2026';
  const calLeftText = raw?.calendarLeftText || 'Gratitude for His Faithfulness';
  const calRightYear = raw?.calendarRightYear || '2027';
  const calRightText = raw?.calendarRightText || 'A Year of Renewed Faith, Divine Favour and Spiritual Growth.';
  const scheduleTitle = raw?.programScheduleTitle || 'PROGRAM SCHEDULE';
  const scheduleRows =
    raw?.programScheduleRows && raw.programScheduleRows.length > 0
      ? raw.programScheduleRows
      : DEFAULT_SCHEDULE_ROWS;
  const footerBody =
    raw?.bodyText ||
    'Let us gather together to thank God for His faithfulness throughout 2026, remember the grieving families, share our testimonies and dedicate our lives, families, plans and aspirations for 2027 into His mighty hands.';
  const welcomeBanner = raw?.welcomeBannerText || 'ALL ARE WELCOME!';
  const showBible = raw?.showOpenBibleGraphic !== false;
  const hasUploadedHero = Boolean(raw?.speakerPhoto || c.speakerPhoto);

  const aspect = dimensions.height / Math.max(1, dimensions.width);
  const isTall = aspect >= 1.45;
  const textScale = Math.max(0.78, Math.min(1.18, editorConfig.fontSizeScale || 1)) * (isTall ? 1.04 : 0.98);

  const logoSize = Math.round(84 * (editorConfig.logoScale || 1));
  const useVectorLogo = editorConfig.logoUseVector !== false;
  const logoColor =
    editorConfig.logoColorMode === 'custom' && editorConfig.logoTintColor
      ? editorConfig.logoTintColor
      : '#FFFFFF';

  const photoFraming: ImageFraming = {
    ...editorConfig.speakerFraming,
    shape:
      !editorConfig.speakerFraming.shape || editorConfig.speakerFraming.shape === 'portrait'
        ? 'free'
        : editorConfig.speakerFraming.shape,
    borderStyle: editorConfig.speakerFraming.borderStyle || 'seamless-cutout',
    unclipped: editorConfig.speakerFraming.unclipped ?? true,
  };
  const heroSize = computeAdaptivePhotoSize(330, photoFraming, autoLayout, dimensions);
  const extraImages = (raw?.galleryImages ?? []).filter((g) => g.url || g.caption || g.role);

  // Adaptive compact row padding when schedule grows beyond 11 items
  const denseSchedule = scheduleRows.length > 11;

  return (
    <div
      style={{
        width: dimensions.width,
        minHeight: dimensions.height,
        height: editorConfig.autoResizePage === false ? dimensions.height : 'auto',
        ...getBackgroundCss(editorConfig),
      }}
      className="relative isolate flex flex-col justify-between overflow-hidden px-7 pt-6 pb-5 text-white select-none"
    >
      {/* Horizon warm gold atmospheric glow behind top-right scene */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 78% 18%, rgba(251, 191, 36, 0.34) 0%, rgba(180, 83, 9, 0.14) 36%, transparent 62%), radial-gradient(ellipse at 50% 100%, rgba(0,0,0,0.68) 0%, transparent 45%)',
        }}
      />

      {/* Ambient twinkling star sparks */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {[
          [6, 12, 3],
          [28, 7, 2.5],
          [48, 16, 3],
          [94, 42, 3],
          [12, 68, 2.5],
          [82, 86, 2.5],
        ].map(([x, y, s], i) => (
          <span
            key={i}
            className="absolute rounded-full"
            style={{
              left: `${x}%`,
              top: `${y}%`,
              width: s * 2,
              height: s * 2,
              backgroundColor: '#FEF08A',
              opacity: 0.65,
              boxShadow: `0 0 12px ${accent}`,
            }}
          />
        ))}
      </div>

      {/* Top-right glowing Roman-numeral clock dial */}
      {showClock && (
        <div className="pointer-events-none absolute -right-14 -top-10 h-[310px] w-[310px] opacity-90">
          <MidnightClockDial accent={accent} />
        </div>
      )}

      {/* TOP REGION: Left Brand + Title/Theme/Scripture | Right Worship Art / Photo + 2026->2027 Calendars */}
      <div className="relative z-10 grid grid-cols-12 items-start gap-3">
        {/* LEFT COLUMN */}
        <div className="col-span-6 flex flex-col items-center text-center">
          {/* Church Brand Lockup */}
          {editorConfig.showLogo && editorConfig.visibleSections.logo !== false && (
            <DraggablePosterBlock
              offsetX={editorConfig.logoOffsetX ?? 0}
              offsetY={editorConfig.logoOffsetY ?? 0}
              onOffsetChange={onLogoOffsetChange}
              label="Drag church logo to reposition"
              className="mb-2 inline-flex self-start"
            >
              <div className="flex items-center gap-3 text-left">
                {useVectorLogo ? (
                  <ProgramFlameLogo size={logoSize} color={logoColor} />
                ) : (
                  <img
                    src={logoSrc}
                    alt={churchLabel}
                    style={{ width: logoSize, height: logoSize }}
                    className={
                      editorConfig.logoTransparentBg
                        ? 'object-contain drop-shadow-[0_4px_12px_rgba(0,0,0,0.5)]'
                        : 'rounded-2xl bg-white/95 object-contain p-1 shadow-xl'
                    }
                  />
                )}
                <div className="h-14 w-[3px] rounded-full bg-white/85" />
                <div className="flex flex-col leading-[1.08]">
                  <span
                    style={{
                      fontFamily: '"Montserrat", sans-serif',
                      fontSize: Math.round(24 * textScale),
                    }}
                    className="font-extrabold tracking-wide text-white drop-shadow"
                  >
                    {churchLines.line1}
                  </span>
                  {churchLines.line2 && (
                    <span
                      style={{
                        fontFamily: '"Montserrat", sans-serif',
                        fontSize: Math.round(21 * textScale),
                      }}
                      className="font-extrabold tracking-wide text-white/95 drop-shadow"
                    >
                      {churchLines.line2}
                    </span>
                  )}
                </div>
              </div>
            </DraggablePosterBlock>
          )}

          {/* Hero Headline Stack */}
          <DraggablePosterBlock
            blockId="crossover-program-headline"
            label="Drag headline to reposition"
            className="w-full"
          >
            <p
              style={{
                fontFamily: '"Yellowtail", "Cormorant Garamond", cursive',
                fontSize: Math.round(70 * textScale),
                textShadow: '0 4px 16px rgba(0,0,0,0.72)',
              }}
              className="leading-[0.88] text-white"
            >
              {scriptTop}
            </p>
            <h1
              style={{
                fontFamily: '"Cinzel", "Playfair Display", Georgia, serif',
                fontSize: Math.round(74 * textScale),
                backgroundImage: 'linear-gradient(180deg, #FFF7B2 0%, #FACC15 48%, #B45309 92%, #FEF08A 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                filter:
                  'drop-shadow(0 5px 0 rgba(45, 16, 0, 0.85)) drop-shadow(0 12px 20px rgba(0,0,0,0.7))',
                letterSpacing: '0.01em',
              }}
              className="-mt-1 font-black uppercase leading-[0.94]"
            >
              {mainTitle}
            </h1>

            <div className="mt-1 flex flex-col items-center">
              <span
                className="inline-block rounded-full border-2 bg-black/55 px-10 py-1 font-black uppercase tracking-[0.26em] shadow-lg backdrop-blur-xs"
                style={{
                  borderColor: accent,
                  color: '#FEF08A',
                  fontSize: Math.round(24 * textScale),
                }}
              >
                {programPill}
              </span>
              <p
                style={{
                  fontFamily: '"Cinzel", "Montserrat", sans-serif',
                  fontSize: Math.round(31 * textScale),
                  letterSpacing: '0.16em',
                }}
                className="mt-1 font-extrabold text-white drop-shadow"
              >
                {yearsText}
              </p>
            </div>
          </DraggablePosterBlock>

          {/* Theme Brush-Stroke Banner */}
          <DraggablePosterBlock
            blockId="crossover-program-theme"
            label="Drag theme banner to reposition"
            className="mt-2.5 flex w-full flex-col items-center"
          >
            <span
              className="relative z-10 -mb-2.5 rounded-full border-2 border-white/80 px-6 py-0.5 font-extrabold shadow-md"
              style={{
                backgroundColor: pal.primaryMid,
                color: '#FFFFFF',
                fontSize: Math.round(18 * textScale),
              }}
            >
              {themeLabel}
            </span>
            <div className="relative w-full px-6 py-2.5">
              <svg
                viewBox="0 0 520 96"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="absolute inset-0 h-full w-full drop-shadow-[0_6px_14px_rgba(0,0,0,0.52)]"
              >
                <path
                  d="M14 14 L506 8 L516 26 L496 42 L514 66 L490 88 L22 92 L4 68 L18 46 L6 28 Z"
                  fill={accent}
                />
              </svg>
              <p
                style={{
                  fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif',
                  fontSize: Math.round(27 * textScale),
                  color: '#140B24',
                }}
                className="relative z-10 font-extrabold italic leading-[1.12]"
              >
                {themeText}
              </p>
            </div>
          </DraggablePosterBlock>

          {/* Key Scripture Pill Box */}
          <DraggablePosterBlock
            blockId="crossover-program-scripture"
            label="Drag scripture box to reposition"
            className="mt-2.5 flex w-full flex-col items-center"
          >
            <span
              className="relative z-10 -mb-2.5 rounded-full border-2 border-white/80 px-5 py-0.5 font-extrabold shadow-md"
              style={{
                backgroundColor: pal.primaryMid,
                color: '#FFFFFF',
                fontSize: Math.round(17 * textScale),
              }}
            >
              {scriptureLabel}
            </span>
            <div
              className="w-full rounded-2xl border-2 bg-black/58 px-4 py-2.5 text-center shadow-lg backdrop-blur-xs"
              style={{ borderColor: accent }}
            >
              <p
                style={{
                  fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif',
                  fontSize: Math.round(25 * textScale),
                }}
                className="font-bold italic leading-tight text-white"
              >
                {scriptureQuote}
              </p>
              {scriptureRef && (
                <p
                  style={{ fontSize: Math.round(18 * textScale), color: '#FEF08A' }}
                  className="mt-0.5 font-bold tracking-wide"
                >
                  {scriptureRef}
                </p>
              )}
            </div>
          </DraggablePosterBlock>
        </div>

        {/* RIGHT COLUMN: Worship Silhouette / User Photo + 2026 -> 2027 Calendars */}
        <div className="col-span-6 relative flex flex-col items-center justify-end pt-10">
          <div className="relative flex h-[280px] w-full items-end justify-center">
            {hasUploadedHero ? (
              <div className="relative z-10 flex items-center justify-center">
                <FramedSpeakerPhoto
                  src={raw?.speakerPhoto || c.speakerPhoto}
                  alt={raw?.imageName || raw?.featuredSpeaker || 'Crossover Hero Photo'}
                  framing={photoFraming}
                  sizePx={heroSize}
                  borderColor={accent}
                  backdropGradient="transparent"
                  fallbackInitials="SDF"
                  onFramingChange={onFramingChange}
                  onImageDrop={onImageDrop}
                  onAutoRemoveBg={onAutoRemoveBg}
                  removingBg={removingBg}
                  allowFreeResize
                />
              </div>
            ) : (
              <div className="pointer-events-auto relative h-[280px] w-[380px]">
                <CrossoverHeroArtwork
                  variant={raw?.programHeroArt ?? 'cross-dove'}
                  accent={accent}
                />
              </div>
            )}
          </div>

          {showCalendars && (
            <DraggablePosterBlock
              blockId="crossover-program-calendars"
              label="Drag 2026–2027 calendar cards to reposition"
              className="relative z-20 -mt-14 flex w-full items-end justify-center gap-3 px-1"
            >
              <FlipCalendarCard
                year={calLeftYear}
                caption={calLeftText}
                yearColor={pal.primaryMid}
                sizeCls="w-[155px] -rotate-3"
              />
              {/* Curved golden arrow from 2026 to 2027 */}
              <svg
                viewBox="0 0 70 48"
                aria-hidden="true"
                className="-mx-5 mb-9 h-12 w-16 shrink-0 z-30 drop-shadow-[0_4px_10px_rgba(250,204,21,0.85)]"
              >
                <defs>
                  <linearGradient id="sdfArrowGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#FEF08A" />
                    <stop offset="100%" stopColor={accent} />
                  </linearGradient>
                </defs>
                <path
                  d="M4 34 Q30 14 54 20 L50 8 L68 26 L46 38 L50 26 Q30 22 6 38 Z"
                  fill="url(#sdfArrowGrad)"
                />
              </svg>
              <FlipCalendarCard
                year={calRightYear}
                caption={calRightText}
                yearColor={pal.primaryMid}
                sizeCls="w-[196px] rotate-2"
                highlight
              />
            </DraggablePosterBlock>
          )}
        </div>
      </div>

      {/* MIDDLE REGION: Left Event Info + Bible | Right Program Schedule Table */}
      <div className="relative z-20 mt-4 grid grid-cols-12 items-end gap-4">
        {/* LEFT: Date / Time / TikTok Box + Open Bible */}
        <div className="col-span-4 flex flex-col justify-between gap-3">
          <DraggablePosterBlock blockId="crossover-program-datetime" label="Drag event details box to reposition">
            <div
              className="flex flex-col gap-3 rounded-3xl border-[3px] bg-black/58 p-4 shadow-2xl backdrop-blur-md"
              style={{ borderColor: accent }}
            >
              {/* Date */}
              <div className="flex items-start gap-3">
                <Calendar className="mt-0.5 h-9 w-9 shrink-0" style={{ color: accent }} strokeWidth={2.2} />
                <p
                  style={{ fontSize: Math.round(19 * textScale) }}
                  className="font-extrabold leading-snug text-white"
                >
                  {dateText}
                </p>
              </div>

              <div className="h-[1px] w-full bg-white/25" />

              {/* Time */}
              <div className="flex items-center gap-3">
                <Clock className="h-9 w-9 shrink-0" style={{ color: accent }} strokeWidth={2.2} />
                <div className="leading-tight">
                  <p style={{ fontSize: Math.round(21 * textScale) }} className="font-black text-white">
                    {timeText}
                  </p>
                  {tzBadge && (
                    <p style={{ fontSize: Math.round(17 * textScale), color: '#FEF08A' }} className="font-bold">
                      {tzBadge}
                    </p>
                  )}
                </div>
              </div>

              <div className="h-[1px] w-full bg-white/25" />

              {/* Platform / Venue Pill */}
              <div className="flex items-center gap-2.5">
                {venueIconType === 'video' ? (
                  <Video className="h-8 w-8 shrink-0 text-white" fill="currentColor" />
                ) : venueIconType === 'pin' ? (
                  <MapPin className="h-8 w-8 shrink-0" style={{ color: accent }} />
                ) : venueIconType === 'none' ? null : (
                  <BrandTikTokIcon size={38} badge={false} />
                )}
                <div className="flex-1 rounded-full bg-gradient-to-r from-[#DC2626] to-[#B91C1C] px-3 py-1.5 text-center shadow-[0_6px_16px_rgba(220,38,38,0.48)]">
                  <span style={{ fontSize: Math.round(22 * textScale) }} className="font-black text-white">
                    {venueText}
                  </span>
                </div>
              </div>
            </div>
          </DraggablePosterBlock>

          {showBible && (
            <div className="mx-auto h-[108px] w-[250px]">
              <OpenBibleIllustration accent={accent} />
            </div>
          )}
        </div>

        {/* RIGHT: PROGRAM SCHEDULE Table */}
        <DraggablePosterBlock
          blockId="crossover-program-schedule"
          label="Drag program schedule to reposition"
          className="col-span-8 flex flex-col items-center"
        >
          <span
            className="relative z-10 -mb-4 rounded-full border-2 border-white/80 px-10 py-1 font-black uppercase tracking-[0.12em] shadow-[0_6px_18px_rgba(0,0,0,0.6)]"
            style={{
              background: `linear-gradient(180deg, #FEF08A 0%, ${accent} 60%, #CA8A04 100%)`,
              color: '#140B24',
              fontSize: Math.round(23 * textScale),
            }}
          >
            {scheduleTitle}
          </span>

          <div
            className={`w-full rounded-3xl border-[3px] bg-black/68 px-3 pt-6 pb-3 shadow-2xl backdrop-blur-md ${
              denseSchedule ? 'space-y-1' : 'space-y-1.5'
            }`}
            style={{ borderColor: accent }}
          >
            {scheduleRows.map((row) => (
              <div
                key={row.id}
                className="grid grid-cols-12 items-center gap-2 border-b border-white/15 pb-1 last:border-b-0 last:pb-0"
              >
                <div
                  className="col-span-4 rounded-full px-2.5 py-0.5 text-center font-black leading-tight shadow-xs"
                  style={{
                    background: `linear-gradient(180deg, #FEF08A 0%, ${accent} 100%)`,
                    color: '#140B24',
                    fontSize: Math.round((denseSchedule ? 15 : 17) * textScale),
                  }}
                >
                  {row.time}
                </div>
                <div className="col-span-8 flex items-center gap-2.5 text-left">
                  <span style={{ color: '#FEF08A' }} className="shrink-0">
                    <ScheduleIcon
                      icon={row.icon}
                      className={denseSchedule ? 'h-4 w-4' : 'h-5 w-5'}
                    />
                  </span>
                  <span
                    style={{ fontSize: Math.round((denseSchedule ? 16 : 19) * textScale) }}
                    className="font-bold leading-tight text-white"
                  >
                    {row.title}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </DraggablePosterBlock>
      </div>

      {/* Extra Optional Images Strip */}
      {extraImages.length > 0 && (
        <DraggablePosterBlock
          blockId="crossover-program-gallery"
          label="Drag extra images strip to reposition"
          className="relative z-20 mt-3 flex flex-wrap items-center justify-center gap-3"
        >
          {extraImages.map((img) => (
            <figure
              key={img.id}
              className="flex w-[140px] flex-col items-center rounded-2xl border-2 bg-black/72 p-1 shadow-xl"
              style={{ borderColor: accent }}
            >
              {img.url && (
                <img
                  src={img.url}
                  alt={img.caption || img.role || 'Image'}
                  className="sdf-poster-photo h-24 w-full rounded-xl object-cover"
                />
              )}
              {(img.role || img.caption) && (
                <figcaption className="mt-1 text-center leading-tight">
                  {img.role && (
                    <span
                      className="inline-block rounded-full px-2 py-0.5 text-[10px] font-black uppercase"
                      style={{ backgroundColor: accent, color: '#0B130B' }}
                    >
                      {img.role}
                    </span>
                  )}
                  {img.caption && (
                    <p className="mt-0.5 text-[12px] font-bold text-white">{img.caption}</p>
                  )}
                </figcaption>
              )}
            </figure>
          ))}
        </DraggablePosterBlock>
      )}

      {/* Custom Sections if added */}
      {c.customSections.length > 0 && (
        <div className="relative z-20 mt-3">
          <CustomSectionsStack
            sections={c.customSections}
            palette={pal}
            px={(base, min = 13) => Math.max(min, Math.round(base * textScale))}
          />
        </div>
      )}

      {/* FOOTER: Invitation Paragraph + Gold Brush "ALL ARE WELCOME!" Banner */}
      <div className="relative z-20 mt-3 flex flex-col items-center gap-2.5 text-center">
        {footerBody && (
          <p
            style={{
              fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif',
              fontSize: Math.round(23 * textScale),
            }}
            className="max-w-[92%] font-bold italic leading-snug text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]"
          >
            {footerBody}
          </p>
        )}

        {welcomeBanner && (
          <DraggablePosterBlock blockId="crossover-program-welcome" label="Drag welcome banner to reposition">
            <div className="relative inline-flex items-center justify-center px-16 py-2">
              <svg
                viewBox="0 0 640 76"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="absolute inset-0 h-full w-full drop-shadow-[0_6px_16px_rgba(0,0,0,0.65)]"
              >
                <path
                  d="M18 12 L620 8 L634 26 L610 40 L628 58 L602 68 L28 72 L6 52 L22 36 L8 22 Z"
                  fill={accent}
                />
              </svg>
              <span
                style={{
                  fontFamily: '"Montserrat", "Archivo Black", sans-serif',
                  fontSize: Math.round(35 * textScale),
                  color: '#140B24',
                  letterSpacing: '0.06em',
                }}
                className="relative z-10 font-black italic uppercase"
              >
                {welcomeBanner}
              </span>
            </div>
          </DraggablePosterBlock>
        )}
      </div>
    </div>
  );
};
