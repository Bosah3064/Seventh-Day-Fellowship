import type * as React from 'react';
import {
  Bell,
  BookOpen,
  Calendar,
  Clock,
  Flame,
  Globe,
  HeartHandshake,
  Music,
  TrendingUp,
  Users,
} from 'lucide-react';
import type {
  AnyPosterFormData,
  AutoLayoutResult,
  CustomPosterData,
  ImageFraming,
  PosterDimensions,
  PosterEditorConfig,
  PosterImageCrop,
} from '../../types';
import {
  BrandTikTokIcon,
  computeAdaptivePhotoSize,
  computeScaledText,
  computeSabbathReadableText,
  CustomSectionsStack,
  dedupeEyebrowLabel,
  DraggablePosterBlock,
  FramedSpeakerPhoto,
  getBackgroundCss,
  getFontFamilyCss,
  getHeadlineStyleProps,
  getThemePalette,
  PosterBrandFooter,
  PosterEventDateSection,
  PosterExecutiveHeader,
  PosterLogoSlot,
  PosterOrnateRibbon,
  usePosterDrag,
  type NormalizedPosterContent,
  type PosterThemePalette,
} from './PosterContentBlocks';
import { extractCalendarBadge } from './DateCalendarField';
import { CrossoverProgramScheduleLayout } from './CrossoverProgramLayout';
import {
  MorningMannaCrossoverLayout,
  SoloSpeakerCrossoverLayout,
} from './CrossoverSpotlightLayouts';
import {
  CrossoverGodHostLayout,
  CrossoverNightHostLayout,
  CrossoverNightServiceLayout,
  CrossoverWithGodLayout,
} from './CrossoverLayouts';
import { LuxuryShowcaseLayout } from './LuxuryLayouts';
import { PanelistPhotoImage } from './PanelistPhotoImage';

export interface SpecialtyLayoutProps {
  c: NormalizedPosterContent;
  rawFormData?: AnyPosterFormData;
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

const SabbathFloralSprig: React.FC<{ side: 'left' | 'right'; accent: string }> = ({
  side,
  accent,
}) => {
  const flower = (top: number, left: number, scale: number, key: string) => (
    <span
      key={key}
      className="absolute"
      style={{ top, left, width: 58 * scale, height: 58 * scale, transform: `scale(${scale})` }}
    >
      {[0, 72, 144, 216, 288].map((rotation) => (
        <span
          key={rotation}
          className="absolute left-[19px] top-0 h-[30px] w-[20px] origin-[10px_29px] rounded-[50%]"
          style={{ backgroundColor: accent, opacity: 0.92, transform: `rotate(${rotation}deg)` }}
        />
      ))}
      <span className="absolute left-[21px] top-[21px] h-[16px] w-[16px] rounded-full border-2 border-white/80 bg-[#F4C542]" />
    </span>
  );

  return (
    <div
      className={`absolute z-[8] h-[210px] w-[150px] ${side === 'left' ? 'left-[-18px]' : 'right-[-18px] scale-x-[-1]'}`}
      style={{ top: 318 }}
      aria-hidden="true"
    >
      <span className="absolute left-[68px] top-[38px] h-[170px] w-[5px] rotate-[18deg] rounded-full bg-[#D8B84E]/80" />
      {[[-18, 52, 0.72], [48, 96, 0.58], [14, 18, 0.48]].map(([top, left, scale], index) => (
        <span key={index}>
          {flower(Number(top), Number(left), Number(scale), `flower-${index}`)}
          <span
            className="absolute h-[48px] w-[24px] rounded-[100%_0_100%_0]"
            style={{
              top: Number(top) + 50,
              left: Number(left) + (index % 2 === 0 ? 42 : -8),
              background: 'linear-gradient(135deg, #9BCB78, #315C3A)',
              transform: `rotate(${index % 2 === 0 ? 38 : -38}deg)`,
            }}
          />
        </span>
      ))}
    </div>
  );
};

export const SabbathProgrammeRedesignLayout: React.FC<SpecialtyLayoutProps> = ({
  c,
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
  const px = (base: number, minimum = 12) =>
    Math.max(minimum, Math.round(computeSabbathReadableText(base, editorConfig, autoLayout, minimum)));
  const palette = getThemePalette(editorConfig);
  const accent = palette.accent;
  const rows = c.scheduleRows;
  const leftRows = rows.filter((row, index) =>
    row.column ? row.column === 'left' : index % 2 === 0
  );
  const rightRows = rows.filter((row, index) =>
    row.column ? row.column === 'right' : index % 2 === 1
  );
  const calBadge = extractCalendarBadge(c.date || '');
  const compact = rows.length > 7;

  return (
    <div
      style={{
        width: dimensions.width,
        height: 'auto',
        ...getBackgroundCss(editorConfig),
        color: palette.text,
        padding: Math.round(34 * autoLayout.computedSpacingScale),
      }}
      className="relative overflow-hidden flex flex-col gap-3 select-none"
    >
      <div className="relative z-[9] -mx-[34px] -mt-[34px] overflow-hidden">
        <header
          className="relative px-[34px] pt-[34px] pb-6 text-white"
          style={{ background: palette.bannerGradient }}
        >
          <div
            className="absolute inset-x-0 bottom-0 h-[1px]"
            style={{ background: `linear-gradient(90deg, transparent, ${accent}, transparent)` }}
          />
          <div
            className="absolute -right-16 -top-24 h-56 w-56 rounded-full border-[28px]"
            style={{ borderColor: accent, opacity: 0.12 }}
          />
          <div
            className="absolute -left-20 bottom-[-92px] h-44 w-44 rounded-full border-[22px]"
            style={{ borderColor: accent, opacity: 0.09 }}
          />

          <div className="relative flex items-start gap-5">
            {editorConfig.logoPlacement !== 'bottom-center' && (
              <div className="shrink-0 pt-1">
                <PosterLogoSlot
                  logoSrc={logoSrc}
                  churchName={churchName}
                  config={editorConfig}
                  baseSize={104}
                  showSubtitleText={false}
                  onLogoOffsetChange={onLogoOffsetChange}
                />
              </div>
            )}

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-3">
                <span className="h-px w-10 shrink-0" style={{ backgroundColor: accent }} />
                {c.superTitle ? (
                  <p style={{ fontSize: px(15, 11), color: '#FDE68A' }} className="font-black uppercase tracking-[0.22em]">
                    {c.superTitle}
                  </p>
                ) : (
                  <p style={{ fontSize: px(15, 11), color: '#FDE68A' }} className="font-black uppercase tracking-[0.22em]">
                    Seventh Day Fellowship
                  </p>
                )}
              </div>
              <h1
                style={{
                  fontFamily: getFontFamilyCss(editorConfig.fontFamily),
                  fontSize: px(60, 34),
                  ...getHeadlineStyleProps(editorConfig),
                  color: '#FFFFFF',
                  textShadow: '0 3px 16px rgba(0,0,0,0.48)',
                }}
                className="mt-2.5 break-words font-black uppercase leading-[0.94]"
              >
                {c.title || 'Sabbath Programme'}
              </h1>
              {c.subtitle && (
                <p
                  style={{ fontSize: px(19, 13), color: '#F8FAFC', borderColor: accent }}
                  className="mt-3 border-l-2 pl-3 font-semibold leading-snug"
                >
                  {c.subtitle}
                </p>
              )}
            </div>
          </div>
        </header>
      </div>
      <SabbathFloralSprig side="left" accent={accent} />
      <SabbathFloralSprig side="right" accent={accent} />

      <section className="relative z-10 grid grid-cols-[1fr_112px] gap-3">
        <div className="rounded-[24px] border bg-white/95 px-5 py-4 text-[#06133D] shadow-xl" style={{ borderColor: `${accent}88` }}>
          <div className="flex items-center gap-3">
            <Calendar className="w-6 h-6 shrink-0" style={{ color: accent }} />
            <div className="min-w-0">
              <p style={{ fontSize: px(13, 10), color: palette.primaryBright }} className="font-black uppercase tracking-widest">Sabbath gathering</p>
              <p style={{ fontSize: px(22, 16) }} className="font-black leading-tight truncate">{c.date || 'Date to be announced'}</p>
              {c.time && <p style={{ fontSize: px(17, 13) }} className="mt-1 font-bold text-slate-600">{c.time}</p>}
            </div>
          </div>
        </div>
        <div className="rounded-[24px] border-2 bg-white text-center shadow-xl overflow-hidden" style={{ borderColor: accent, color: palette.primaryDeep }}>
          <div className="py-1.5 text-[11px] font-black uppercase tracking-widest text-white" style={{ backgroundColor: palette.primaryMid }}>
            {calBadge?.month || 'Sabbath'}
          </div>
          <div className="text-4xl font-black leading-none py-2">{calBadge?.day || '★'}</div>
          <div className="pb-2 text-[10px] font-black uppercase tracking-wider">{calBadge?.weekday || 'Worship'}</div>
        </div>
      </section>

      {c.speakerName && (
        <section className="relative z-10 flex items-center gap-4 rounded-[26px] border bg-white/95 px-4 py-3 shadow-xl" style={{ borderColor: `${accent}88` }}>
          {c.speakerPhoto && (
            <FramedSpeakerPhoto
              src={c.speakerPhoto}
              alt={c.speakerName}
              framing={editorConfig.speakerFraming}
              sizePx={computeAdaptivePhotoSize(compact ? 118 : 138, editorConfig.speakerFraming, autoLayout, dimensions)}
              borderColor={accent}
              backdropGradient={palette.photoBackdrop}
              fallbackInitials={c.speakerName}
              onFramingChange={onFramingChange}
              onImageDrop={onImageDrop}
              onAutoRemoveBg={onAutoRemoveBg}
              removingBg={removingBg}
            />
          )}
          <div className="min-w-0 flex-1">
            <p style={{ fontSize: px(12, 10), color: palette.primaryBright }} className="font-black uppercase tracking-[0.22em]">Featured speaker</p>
            <p style={{ fontSize: px(28, 18) }} className="font-black leading-tight text-[#06133D]">{c.speakerName}</p>
            {c.introText && <p style={{ fontSize: px(15, 12) }} className="mt-1 line-clamp-2 font-semibold leading-snug text-slate-600">{c.introText}</p>}
          </div>
        </section>
      )}

      <main className="relative z-10 grid grid-cols-2 items-start gap-3">
        {[leftRows, rightRows].map((columnRows, columnIndex) => (
          <div key={columnIndex} className="flex min-w-0 flex-col gap-3">
            {columnRows.map((row, index) => (
              <DraggableScheduleSection key={row.id || `${columnIndex}-${index}`} row={row}>
                <article
                  className="flex h-auto items-stretch overflow-hidden rounded-[20px] border bg-white/96 shadow-md"
                  style={{ borderColor: palette.borderTint }}
                >
                  <div
                    className="flex w-[94px] shrink-0 flex-col items-center justify-center px-2 text-center"
                    style={{ background: palette.bannerGradient, color: '#FFFFFF' }}
                  >
                    {row.time && <span style={{ fontSize: px(16, 12) }} className="font-black leading-tight text-white">{row.time}</span>}
                    <span style={{ color: '#FDE68A', fontSize: px(12, 10) }} className="mt-1 font-black">{String(rows.indexOf(row) + 1).padStart(2, '0')}</span>
                  </div>
                  <div className="min-w-0 flex-1 px-3.5 py-3 text-[#06133D]">
                    <p style={{ fontSize: px(21, 14) }} className="font-black leading-[1.12] text-[#06133D]">{row.title}</p>
                    {row.subtitle && <p style={{ fontSize: px(16, 12), color: palette.primaryMid }} className="mt-1.5 font-extrabold leading-[1.16]">{row.subtitle}</p>}
                    {row.assignee && (
                      <p style={{ fontSize: px(15, 11) }} className="mt-1.5 font-bold leading-[1.18] text-slate-700">
                        {row.assignee}
                      </p>
                    )}
                    {row.subItems?.some((item) => item && item !== row.assignee) && (
                      <div className="mt-2 space-y-1 border-t border-slate-200 pt-2">
                        {row.subItems
                          .filter((item) => item && item !== row.assignee)
                          .map((item, itemIndex) => (
                            <p
                              key={`${row.id || index}-${itemIndex}`}
                              style={{ fontSize: px(14, 11) }}
                              className="font-semibold leading-[1.18] text-slate-700"
                            >
                              {item}
                            </p>
                          ))}
                      </div>
                    )}
                  </div>
                </article>
              </DraggableScheduleSection>
            ))}
          </div>
        ))}
      </main>

      <footer className="relative z-10 mt-auto">
        {editorConfig.logoPlacement === 'bottom-center' && (
          <div className="mb-2 flex justify-center">
            <PosterLogoSlot logoSrc={logoSrc} churchName={churchName} config={editorConfig} baseSize={78} onLogoOffsetChange={onLogoOffsetChange} />
          </div>
        )}
        <PosterOrnateRibbon
          text="All Are Welcome"
          subText="Worship • Grow • Serve"
          palette={palette}
          variant="gold"
          fontSize={px(21, 14)}
        />
        <PosterBrandFooter
          churchName={churchName}
          platform={c.platform}
          dateOrTime={[c.date, c.time].filter(Boolean).join(' • ')}
          accentColor={accent}
          palette={palette}
          compact
        />
      </footer>
    </div>
  );
};

const getPanelistFrameScale = (crop?: PosterImageCrop): number =>
  Math.max(0.65, Math.min(1.8, crop?.frameScale ?? 1));

const YouthDiscussionFooter: React.FC<{
  px: (base: number, min?: number) => number;
  accent: string;
  text: string;
  surface: string;
  note?: string;
  scripture?: string;
}> = ({ px, accent, text, surface, note, scripture }) => (
  <footer
    className="relative z-10 overflow-hidden rounded-2xl border px-4 py-3 shadow-lg"
    style={{
      background: surface,
      borderColor: `${accent}88`,
      color: text,
      boxShadow: '0 12px 28px rgba(11,31,68,0.18)',
    }}
  >
    <div className="flex items-center gap-3">
      <span
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
        style={{ color: '#071B57', background: accent }}
      >
        <HeartHandshake className="h-6 w-6" />
      </span>
      <div className="min-w-0 flex-1">
        <div
          className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-black uppercase tracking-[0.16em]"
          style={{ color: accent, fontSize: px(11, 9) }}
        >
          <span>Open Conversation</span>
          <span aria-hidden="true">•</span>
          <span>Guest Questions Welcome</span>
        </div>
        <p className="mt-1 font-black leading-tight" style={{ fontSize: px(23, 15) }}>
          Heartbreaks, Relationships &amp; Marriage
        </p>
        <p className="mt-1 font-semibold opacity-85" style={{ fontSize: px(13, 10) }}>
          {note || 'Bring your questions—everyone is welcome.'}
        </p>
        {scripture && (
          <p className="mt-1 italic opacity-75" style={{ fontSize: px(12, 9) }}>
            {scripture}
          </p>
        )}
      </div>
      <div
        className="shrink-0 rounded-xl border px-2.5 py-2 text-center"
        style={{ borderColor: `${accent}88`, background: `${accent}18` }}
      >
        <div className="flex items-center justify-center gap-1.5">
          <BrandTikTokIcon size={18} badge />
          <span
            className="rounded-full bg-[#FE2C55] px-2 py-1 font-black uppercase tracking-wider text-white"
            style={{ fontSize: px(10, 8) }}
          >
            Live
          </span>
        </div>
        <p className="mt-1 whitespace-nowrap font-extrabold" style={{ fontSize: px(11, 9) }}>
          Seventhday Fellowship
        </p>
      </div>
    </div>
  </footer>
);

const OpenBibleSvg: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 180 100" className={className} aria-hidden="true">
    <path d="M12,24 Q52,10 90,26 Q128,10 168,24 L162,82 Q124,68 90,84 Q56,68 18,82 Z" fill="#FFFDF6" stroke="#C5CEDB" strokeWidth="2.5" />
    <path d="M90,26 L90,84" stroke="#0754C8" strokeWidth="2.5" />
    <path d="M28,36 Q56,26 80,36 M28,48 Q56,38 80,48 M28,60 Q56,50 80,60" stroke="#94A3B8" strokeWidth="2" fill="none" />
    <path d="M100,36 Q124,26 152,36 M100,48 Q124,38 152,48 M100,60 Q124,50 152,60" stroke="#94A3B8" strokeWidth="2" fill="none" />
  </svg>
);

const AdditionalGuestsStrip: React.FC<{
  c: NormalizedPosterContent;
  px: (b: number, m?: number) => number;
  accent: string;
}> = ({ c, px, accent }) => {
  const { onGuestsOffsetChange } = usePosterDrag();
  const guests = c.additionalGuests.filter((g) => g.name.trim());
  if (guests.length === 0) return null;
  const isVertical = c.guestsLayout === 'vertical';
  const orderStyle: React.CSSProperties =
    c.guestsPlacement === 'above-all'
      ? { order: -1 }
      : c.guestsPlacement === 'above-footer'
      ? { order: 88 }
      : {};

  return (
    <DraggablePosterBlock
      offsetX={c.guestsOffsetX}
      offsetY={c.guestsOffsetY}
      onOffsetChange={onGuestsOffsetChange}
      label="Drag guests strip to reposition on poster"
      style={orderStyle}
      className="relative z-10 w-full pt-1"
    >
      <div
        className={
          isVertical
            ? 'flex flex-col items-stretch gap-2.5 max-w-2xl mx-auto w-full'
            : 'grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full'
        }
      >
        {guests.map((g) => (
          <div
            key={g.id}
            className="flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-white/95 text-[#06133D] border-2 shadow-md min-w-0"
            style={{ borderColor: accent }}
          >
            {g.photo ? (
              <div
                className="w-14 h-14 rounded-full overflow-hidden border-2 bg-[#071B57] shrink-0 flex items-center justify-center"
                style={{ borderColor: accent }}
              >
                <img
                  src={g.photo}
                  alt={g.name}
                  className="sdf-poster-photo w-full h-full object-contain"
                />
              </div>
            ) : (
              <div className="w-12 h-12 rounded-full bg-[#071B57] text-[#F4C542] flex items-center justify-center font-extrabold text-base shrink-0">
                {g.name
                  .split(' ')
                  .filter(Boolean)
                  .slice(0, 2)
                  .map((w) => w[0])
                  .join('')
                  .toUpperCase()}
              </div>
            )}
            <div className="text-left leading-tight min-w-0 flex-1">
              <p style={{ fontSize: px(20, 14) }} className="font-extrabold text-[#06133D] break-words">
                {g.name}
              </p>
              {g.roleOrChurch && (
                <p style={{ fontSize: px(15, 12) }} className="font-bold text-[#0754C8] mt-0.5 break-words">
                  {g.roleOrChurch}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </DraggablePosterBlock>
  );
};

const DraggableScheduleSection: React.FC<{
  row: NormalizedPosterContent['scheduleRows'][number];
  children: React.ReactNode;
}> = ({ row, children }) => {
  const { onScheduleSectionOffsetChange } = usePosterDrag();
  const sectionId = row.id;
  return (
    <DraggablePosterBlock
      blockId={`schedule-${sectionId ?? row.title}`}
      offsetX={row.offsetX}
      offsetY={row.offsetY}
      onOffsetChange={
        sectionId && onScheduleSectionOffsetChange
          ? (x, y) => onScheduleSectionOffsetChange(sectionId, x, y)
          : undefined
      }
      label="Drag programme section to reposition on poster"
      className="relative z-10"
    >
      {children}
    </DraggablePosterBlock>
  );
};

const CustomFieldChips: React.FC<{
  c: NormalizedPosterContent;
  px: (b: number, m?: number) => number;
  accent: string;
  hideGuests?: boolean;
  palette?: PosterThemePalette;
}> = ({ c, px, accent, hideGuests = false, palette }) => {
  const { onCustomFieldOffsetChange } = usePosterDrag();
  const validFields = (c.customFields ?? []).filter((f) => f.label || f.value);
  const topFields = validFields.filter((f) => f.placement === 'top');
  const bottomFields = validFields.filter((f) => f.placement === 'bottom');
  const midFields = validFields.filter((f) => f.placement !== 'top' && f.placement !== 'bottom');

  const resolvedPalette: PosterThemePalette = palette ?? {
    light: false,
    primaryDeep: '#06133D',
    primaryMid: '#071B57',
    primaryBright: '#0754C8',
    accent,
    text: '#FFFFFF',
    mutedText: '#DCE7F9',
    borderTint: accent,
    photoBackdrop: 'radial-gradient(circle at 50% 30%, #1565D8 0%, #071B57 65%, #040C2A 100%)',
    bannerGradient: 'linear-gradient(90deg, #06133D 0%, #0754C8 50%, #06133D 100%)',
  };

  const renderChipGroup = (items: typeof validFields, orderVal?: number) => {
    if (items.length === 0) return null;
    return (
      <div
        className="relative z-10 flex flex-wrap items-center justify-center gap-2.5 w-full"
        style={orderVal !== undefined ? { order: orderVal } : undefined}
      >
        {items.map((cf) => (
          <DraggablePosterBlock
            key={cf.id}
            offsetX={cf.offsetX ?? 0}
            offsetY={cf.offsetY ?? 0}
            onOffsetChange={
              onCustomFieldOffsetChange
                ? (x, y) => onCustomFieldOffsetChange(cf.id, x, y)
                : undefined
            }
            label="Drag field/topic to reposition"
          >
            <span
              className="inline-block px-4 py-1.5 rounded-full font-extrabold bg-white/95 text-[#06133D] border-2 shadow-sm"
              style={{ fontSize: px(19, 13), borderColor: accent }}
            >
              <span className="text-[#0754C8]">{cf.label ? `${cf.label}: ` : ''}</span>
              {cf.value}
            </span>
          </DraggablePosterBlock>
        ))}
      </div>
    );
  };

  return (
    <>
      <CustomSectionsStack
        sections={c.customSections}
        palette={resolvedPalette}
        px={px}
        placementFilter="above-all"
      />
      {renderChipGroup(topFields, -1)}
      {!hideGuests && <AdditionalGuestsStrip c={c} px={px} accent={accent} />}
      <CustomSectionsStack
        sections={c.customSections}
        palette={resolvedPalette}
        px={px}
        placementFilter="body"
      />
      {renderChipGroup(midFields)}
      <CustomSectionsStack
        sections={c.customSections}
        palette={resolvedPalette}
        px={px}
        placementFilter="above-footer"
      />
      {renderChipGroup(bottomFields, 92)}
    </>
  );
};

/* 1. COMBINED SABBATH PROGRAMME */
export const CombinedSabbathLayout: React.FC<SpecialtyLayoutProps> = ({
  c,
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
  const compactSocialScreen =
    editorConfig.autoResizePage === false && autoLayout.densityScore >= 70;
  const px = (b: number, m = 15) => {
    const size = computeSabbathReadableText(b, editorConfig, autoLayout, m);
    return compactSocialScreen ? Math.max(m, Math.round(size * 0.88)) : size;
  };
  const fontHeading = getFontFamilyCss(editorConfig.fontFamily);
  const pal = getThemePalette(editorConfig);
  const accent = pal.accent;
  const leftRows = c.scheduleRows.filter((r) => (r.column ?? 'left') === 'left');
  const rightRows = c.scheduleRows.filter((r) => r.column === 'right');
  const calBadge = extractCalendarBadge(c.date || '');

  const renderCard = (row: (typeof c.scheduleRows)[number], idx: number) => (
    <DraggableScheduleSection key={row.id ?? idx} row={row}>
      <div
        className="rounded-3xl overflow-hidden bg-white/96 border-2 shadow-xl flex flex-col"
        style={{ borderColor: pal.borderTint }}
      >
        <div
          className={`${
            compactSocialScreen ? 'px-3 py-1.5' : 'px-5 py-3'
          } text-white flex items-center justify-between gap-2`}
          style={{ background: pal.bannerGradient }}
        >
          <span
            style={{ fontSize: px(25, 16), color: accent }}
            className="font-extrabold uppercase tracking-wide"
          >
            {row.title}
          </span>
          {row.time && (
            <span
              style={{ fontSize: px(18, 13) }}
              className="px-3 py-0.5 rounded-full bg-white/15 font-extrabold text-white shrink-0"
            >
              {row.time}
            </span>
          )}
        </div>
        <div className={`${compactSocialScreen ? 'p-2.5 space-y-1' : 'p-4 space-y-2'} text-left text-[#06133D] flex-1`}>
          {row.subtitle && (
            <p style={{ fontSize: px(21, 14), color: pal.primaryBright }} className="font-extrabold leading-snug">
              {row.subtitle}
            </p>
          )}
          {row.subItems && row.subItems.length > 0 ? (
            <ol className={`${compactSocialScreen ? 'space-y-0.5' : 'space-y-1.5'} pt-0.5`}>
              {row.subItems.map((sub, sIdx) => (
                <li
                  key={sIdx}
                  style={{ fontSize: px(19, 13) }}
                  className={`flex items-start ${
                    compactSocialScreen ? 'gap-1.5 leading-tight' : 'gap-2.5 leading-snug'
                  } font-bold text-[#06133D]`}
                >
                  <span
                    className={`${
                      compactSocialScreen ? 'w-5 h-5' : 'w-6 h-6'
                    } rounded-full text-white text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5`}
                    style={{ backgroundColor: pal.primaryBright }}
                  >
                    {sIdx + 1}
                  </span>
                  <span className="flex-1 break-words">{sub}</span>
                </li>
              ))}
            </ol>
          ) : (
            <p style={{ fontSize: px(20, 14) }} className="font-bold">
              {row.assignee}
            </p>
          )}
          {row.customFields && row.customFields.some((f) => f.label || f.value) && (
            <div className="pt-1.5 border-t border-slate-200 flex flex-wrap gap-1.5">
              {row.customFields
                .filter((f) => f.label || f.value)
                .map((cf) => (
                  <span
                    key={cf.id}
                    style={{ fontSize: px(15, 11) }}
                    className="px-2.5 py-0.5 rounded-lg bg-[#EAF3FF] text-[#06133D] font-bold border border-[#C5CEDB]"
                  >
                    {cf.label ? <strong className="text-[#0754C8]">{cf.label}: </strong> : null}
                    {cf.value}
                  </span>
                ))}
            </div>
          )}
        </div>
      </div>
    </DraggableScheduleSection>
  );

  return (
    <div
      style={{
        width: dimensions.width,
        minHeight: editorConfig.autoResizePage === false ? dimensions.height : undefined,
        height: editorConfig.autoResizePage === false ? dimensions.height : 'auto',
        ...getBackgroundCss(editorConfig),
        padding: Math.round((compactSocialScreen ? 14 : 24) * autoLayout.computedSpacingScale),
      }}
      className={`relative overflow-hidden flex flex-col ${
        editorConfig.autoResizePage === false ? 'justify-between' : 'justify-start'
      } ${compactSocialScreen ? 'gap-1.5' : 'gap-2.5'} select-none text-[#06133D]`}
    >
      <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 1080 1920" preserveAspectRatio="none">
        <path d="M0,210 Q540,40 1080,210" fill="none" stroke="#FFFFFF" strokeOpacity="0.85" strokeWidth="12" />
        <path d="M0,234 Q540,64 1080,234" fill="none" stroke="#C5CEDB" strokeOpacity="0.65" strokeWidth="6" />
        <rect x="22" y="22" width="1036" height="1876" rx="30" fill="none" stroke="#C5CEDB" strokeOpacity="0.55" strokeWidth="3.5" />
      </svg>

      {/* Top Logo & Header */}
      <div className={`relative z-10 ${compactSocialScreen ? 'space-y-1.5' : 'space-y-2.5'}`}>
        {editorConfig.logoPlacement !== 'bottom-center' && (
          <div className="flex items-center justify-between gap-4 px-2">
            <PosterLogoSlot
              logoSrc={logoSrc}
              churchName={churchName}
              config={editorConfig}
              baseSize={compactSocialScreen ? 96 : 122}
              onLogoOffsetChange={onLogoOffsetChange}
            />
            <div className="flex items-center gap-3 shrink-0">
              <p style={{ fontSize: px(20, 14), fontFamily: '"Cormorant Garamond", serif' }} className={`italic font-extrabold text-[#06133D] bg-white/95 border-2 border-[#F4C542]/70 ${
                compactSocialScreen ? 'px-2 py-1' : 'px-4 py-2'
              } rounded-2xl shadow max-w-[290px] text-right leading-snug`}>
                {c.subtitle || 'Let us celebrate this Sabbath in worship and faith'}
              </p>
              <OpenBibleSvg className={`${compactSocialScreen ? 'w-20 h-10' : 'w-28 h-14'} shrink-0`} />
            </div>
          </div>
        )}

        <div
          className={`rounded-3xl text-white ${
            compactSocialScreen ? 'py-2 px-4' : 'py-3.5 px-6'
          } text-center border-2 shadow-xl`}
          style={{ background: pal.bannerGradient, borderColor: '#F4C542' }}
        >
          <h1
            style={{
              fontFamily: fontHeading,
              fontSize: Math.round(px(64, 34) * autoLayout.headerScale),
              ...getHeadlineStyleProps(editorConfig),
            }}
            className="font-black tracking-wide uppercase leading-[1.03] drop-shadow-[0_3px_12px_rgba(0,0,0,0.45)]"
          >
            {c.title}
          </h1>
        </div>

        <div className={`grid grid-cols-3 ${
          compactSocialScreen ? 'gap-2 px-3 py-2' : 'gap-3 px-5 py-3'
        } bg-white/95 rounded-2xl border-2 shadow-lg text-[#06133D]`} style={{ borderColor: pal.borderTint }}>
          <div className="flex items-center gap-2.5 border-r pr-2" style={{ borderColor: pal.borderTint }}>
            {calBadge ? (
              <div
                className="w-11 h-11 rounded-xl overflow-hidden border-2 flex flex-col items-center justify-center shrink-0 bg-white"
                style={{ borderColor: pal.primaryMid }}
              >
                <span
                  className="w-full text-center text-[9px] font-extrabold uppercase tracking-wider text-white py-0.5 leading-none"
                  style={{ backgroundColor: pal.primaryMid }}
                >
                  {calBadge.month}
                </span>
                <span className="text-sm font-black leading-tight" style={{ color: pal.primaryDeep }}>
                  {calBadge.day}
                </span>
              </div>
            ) : (
              <Calendar className="w-7 h-7 shrink-0" style={{ color: pal.primaryBright }} />
            )}
            <div className="min-w-0">
              <p className="text-[10px] font-extrabold uppercase tracking-wider" style={{ color: pal.primaryBright }}>
                {calBadge?.weekday || 'Sabbath Date'}
              </p>
              <span style={{ fontSize: px(19, 13) }} className="font-extrabold uppercase leading-tight block truncate">
                {c.date}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2.5 border-r px-2" style={{ borderColor: pal.borderTint }}>
            <Clock className="w-7 h-7 shrink-0" style={{ color: pal.primaryBright }} />
            <div className="min-w-0">
              <p className="text-[10px] font-extrabold uppercase tracking-wider" style={{ color: pal.primaryBright }}>
                Programme Time
              </p>
              <span style={{ fontSize: px(19, 13) }} className="font-extrabold leading-tight block truncate">
                {c.time}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2.5 pl-2">
            <Users className="w-7 h-7 shrink-0" style={{ color: pal.primaryBright }} />
            <div className="min-w-0">
              <p className="text-[10px] font-extrabold uppercase tracking-wider" style={{ color: pal.primaryBright }}>
                Guest Speaker
              </p>
              <span style={{ fontSize: px(19, 13) }} className="font-extrabold leading-tight block truncate">
                {c.speakerName}
              </span>
            </div>
          </div>
        </div>
      </div>

      {c.speakerPhoto && (
        <div
          className={`relative z-10 rounded-2xl bg-white/95 border-2 ${
            compactSocialScreen ? 'px-3 py-2 gap-3' : 'px-4 py-3 gap-4'
          } shadow-lg flex items-center text-[#06133D]`}
          style={{ borderColor: pal.borderTint }}
        >
          <FramedSpeakerPhoto
            src={c.speakerPhoto}
            alt={c.speakerName || 'Guest Speaker'}
            framing={editorConfig.speakerFraming}
            sizePx={computeAdaptivePhotoSize(150, editorConfig.speakerFraming, autoLayout, dimensions)}
            borderColor={accent}
            backdropGradient={pal.photoBackdrop}
            fallbackInitials={c.speakerName}
            onFramingChange={onFramingChange}
            onImageDrop={onImageDrop}
            onAutoRemoveBg={onAutoRemoveBg}
            removingBg={removingBg}
          />
          <div className="text-left min-w-0 flex-1">
            <p style={{ fontSize: px(14, 11), color: pal.primaryBright }} className="font-extrabold uppercase tracking-widest">
              Featured Sabbath Speaker
            </p>
            <p style={{ fontSize: px(25, 16) }} className="font-extrabold truncate">
              {c.speakerName}
            </p>
            {c.introText && (
              <p style={{ fontSize: px(15, 11) }} className="font-semibold text-slate-600 line-clamp-2">
                {c.introText}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Two-Column Combined Programme Cards */}
      <div className={`relative z-10 grid grid-cols-2 ${
        compactSocialScreen ? 'gap-2' : 'gap-3.5'
      } items-start`}>
        <div className={`flex flex-col justify-start ${compactSocialScreen ? 'gap-2' : 'gap-3'}`}>
          {leftRows.map((r, i) => renderCard(r, i))}
        </div>
        <div className={`flex flex-col justify-start ${compactSocialScreen ? 'gap-2' : 'gap-3'}`}>
          {rightRows.map((r, i) => renderCard(r, i))}
        </div>
      </div>

      {/* Bottom Ribbons & Logo (when bottom-center) */}
      <CustomFieldChips c={c} px={px} accent={accent} palette={pal} />
      <div className="relative z-10 space-y-1.5">
        {editorConfig.logoPlacement === 'bottom-center' && (
          <PosterLogoSlot
            logoSrc={logoSrc}
            churchName={churchName}
            config={editorConfig}
            baseSize={72}
            onLogoOffsetChange={onLogoOffsetChange}
          />
        )}
        <div className={`grid grid-cols-2 ${compactSocialScreen ? 'gap-2' : 'gap-2.5'}`}>
        <div className={`rounded-2xl bg-gradient-to-r from-[#F4C542] to-[#E3AE20] text-[#06133D] ${
          compactSocialScreen ? 'py-1.5 px-3' : 'py-1.5 px-5'
        } text-center font-extrabold shadow-md border border-white/70`}>
            <p style={{ fontSize: px(22, 15) }}>{c.footerNote || 'Tithes & Offering'}</p>
          </div>
          <div className={`rounded-2xl bg-gradient-to-r from-[#F4C542] to-[#E3AE20] text-[#06133D] ${
            compactSocialScreen ? 'py-1.5 px-3' : 'py-1.5 px-5'
          } text-center font-extrabold shadow-md border border-white/70`}>
            <p style={{ fontSize: px(19, 13) }}>{c.bibleQuote}</p>
          </div>
        </div>
        <PosterBrandFooter
          churchName={churchName}
          platform={c.platform}
          dateOrTime={[c.date, c.time].filter(Boolean).join(' • ')}
          accentColor={accent}
          palette={pal}
          compact
        />
      </div>
    </div>
  );
};

/* 1B. EXECUTIVE TWO-COLUMN SABBATH SUITE (Speaker Showcase + Calendar Leaf + Structured Dual Columns) */
export const SabbathExecutiveSuiteLayout: React.FC<SpecialtyLayoutProps> = ({
  c,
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
  const px = (b: number, m = 14) => computeSabbathReadableText(b, editorConfig, autoLayout, m);
  const fontHeading = getFontFamilyCss(editorConfig.fontFamily);
  const pal = getThemePalette(editorConfig);
  const accent = pal.accent;
  const calBadge = extractCalendarBadge(c.date || '');
  const leftRows = c.scheduleRows.filter((r, i) => (r.column ? r.column === 'left' : i % 2 === 0));
  const rightRows = c.scheduleRows.filter((r, i) => (r.column ? r.column === 'right' : i % 2 === 1));

  const renderSectionCard = (row: (typeof c.scheduleRows)[number], idx: number) => (
    <DraggableScheduleSection key={row.id ?? idx} row={row}>
      <div
        className="rounded-3xl overflow-hidden bg-white/96 border-2 shadow-xl flex flex-col"
        style={{ borderColor: pal.borderTint }}
      >
      <div
        className="px-4 py-2.5 text-white flex items-center justify-between gap-2"
        style={{ background: pal.bannerGradient }}
      >
        <span style={{ fontSize: px(23, 15), color: accent }} className="font-extrabold uppercase tracking-wide">
          {row.title}
        </span>
        {row.time && (
          <span style={{ fontSize: px(16, 12) }} className="px-2.5 py-0.5 rounded-full bg-white/15 font-extrabold text-white shrink-0">
            {row.time}
          </span>
        )}
      </div>
      <div className="p-3.5 space-y-1.5 text-left text-[#06133D]">
        {row.subtitle && (
          <p style={{ fontSize: px(19, 13), color: pal.primaryBright }} className="font-extrabold leading-snug">
            {row.subtitle}
          </p>
        )}
        {row.subItems && row.subItems.length > 0 ? (
          <ol className="space-y-1.5 pt-0.5">
            {row.subItems.map((sub, sIdx) => (
              <li key={sIdx} style={{ fontSize: px(18, 13) }} className="flex items-start gap-2 leading-snug font-bold">
                <span
                  className="w-5 h-5 rounded-full text-white text-[11px] font-extrabold flex items-center justify-center shrink-0 mt-0.5"
                  style={{ backgroundColor: pal.primaryBright }}
                >
                  {sIdx + 1}
                </span>
                <span className="flex-1 break-words">{sub}</span>
              </li>
            ))}
          </ol>
        ) : (
          <p style={{ fontSize: px(18, 13) }} className="font-bold">
            {row.assignee}
          </p>
        )}
        {row.assignee && row.subItems && row.subItems.length > 0 && (
          <p style={{ fontSize: px(14, 11), color: pal.primaryMid }} className="font-extrabold uppercase tracking-wider pt-1 border-t border-slate-200">
            Coordinator: {row.assignee}
          </p>
        )}
        {row.customFields && row.customFields.some((f) => f.label || f.value) && (
          <div className="pt-1 border-t border-slate-200 flex flex-wrap gap-1.5">
            {row.customFields
              .filter((f) => f.label || f.value)
              .map((cf) => (
                <span
                  key={cf.id}
                  style={{ fontSize: px(14, 11) }}
                  className="px-2.5 py-0.5 rounded-lg bg-[#EAF3FF] text-[#06133D] font-bold border border-[#C5CEDB]"
                >
                  {cf.label ? <strong className="text-[#0754C8]">{cf.label}: </strong> : null}
                  {cf.value}
                </span>
              ))}
          </div>
        )}
      </div>
      </div>
    </DraggableScheduleSection>
  );

  return (
    <div
      style={{
        width: dimensions.width,
        minHeight: editorConfig.autoResizePage === false ? dimensions.height : undefined,
        height: editorConfig.autoResizePage === false ? dimensions.height : 'auto',
        ...getBackgroundCss(editorConfig),
        padding: Math.round(24 * autoLayout.computedSpacingScale),
        color: pal.text,
      }}
      className={`relative overflow-hidden flex flex-col ${
        editorConfig.autoResizePage === false ? 'justify-between' : 'justify-start'
      } gap-2.5 select-none`}
    >
      <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 1080 1920" preserveAspectRatio="none">
        <rect x="20" y="20" width="1040" height="1880" rx="28" fill="none" stroke={pal.borderTint} strokeOpacity="0.55" strokeWidth="3.5" />
        <path d="M0,185 Q540,35 1080,185" fill="none" stroke={accent} strokeOpacity="0.45" strokeWidth="7" />
      </svg>

      {/* Top Crest: Logo + Headline Banner + Calendar Tear-Off Block */}
      <div className="relative z-10 flex items-center justify-between gap-4 bg-white/95 text-[#06133D] rounded-3xl border-2 px-5 py-3.5 shadow-xl" style={{ borderColor: pal.borderTint }}>
        <div className="flex items-center gap-3.5 min-w-0">
          {editorConfig.logoPlacement !== 'bottom-center' && (
            <PosterLogoSlot logoSrc={logoSrc} churchName={churchName} config={editorConfig} baseSize={106} onLogoOffsetChange={onLogoOffsetChange} />
          )}
          <div className="text-left min-w-0">
            <p style={{ fontSize: px(15, 11), color: pal.primaryBright }} className="font-extrabold uppercase tracking-[0.2em] truncate">
              {c.superTitle}
            </p>
            <h1
              style={{
                fontFamily: fontHeading,
                fontSize: Math.round(px(52, 26) * autoLayout.headerScale),
                color: pal.primaryDeep,
                ...getHeadlineStyleProps(editorConfig),
              }}
              className="font-black uppercase leading-[1.02]"
            >
              {c.title}
            </h1>
            {c.subtitle && (
              <p style={{ fontSize: px(18, 12), color: pal.primaryMid }} className="font-bold italic truncate">
                {c.subtitle}
              </p>
            )}
          </div>
        </div>

        {/* Calendar Tear-Off Leaf */}
        <div
          className="rounded-2xl overflow-hidden border-2 flex flex-col items-center justify-center shrink-0 shadow-md bg-white min-w-[92px]"
          style={{ borderColor: pal.primaryMid }}
        >
          <span
            className="w-full text-center text-xs font-extrabold uppercase tracking-widest text-white px-3 py-1"
            style={{ backgroundColor: pal.primaryMid }}
          >
            {calBadge?.month || 'SABBATH'}
          </span>
          <span className="text-3xl font-black leading-none py-1.5" style={{ color: pal.primaryDeep }}>
            {calBadge?.day || '★'}
          </span>
          <span className="w-full text-center text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 bg-slate-100 text-[#06133D]">
            {calBadge?.weekday || c.time || 'WORSHIP'}
          </span>
        </div>
      </div>

      {/* Featured Speaker + Event Meta Strip */}
      <div className="relative z-10 rounded-3xl border-2 p-4 shadow-xl text-white flex items-center gap-5" style={{ background: pal.bannerGradient, borderColor: accent }}>
        <FramedSpeakerPhoto
          src={c.speakerPhoto}
          alt={c.speakerName || 'Guest Speaker'}
          framing={editorConfig.speakerFraming}
          sizePx={computeAdaptivePhotoSize(215, editorConfig.speakerFraming, autoLayout, dimensions)}
          borderColor={accent}
          backdropGradient={pal.photoBackdrop}
          fallbackInitials={c.speakerName}
          onFramingChange={onFramingChange}
          onImageDrop={onImageDrop}
          onAutoRemoveBg={onAutoRemoveBg}
          removingBg={removingBg}
        />
        <div className="flex-1 text-left space-y-1.5 min-w-0">
          <div className="inline-flex items-center gap-2 px-3 py-0.5 rounded-full bg-white/15 border border-white/25">
            <Users className="w-4 h-4" style={{ color: accent }} />
            <span style={{ fontSize: px(14, 11), color: accent }} className="font-extrabold uppercase tracking-widest">
              Divine Hour Keynote Speaker
            </span>
          </div>
          <p style={{ fontFamily: fontHeading, fontSize: px(34, 20) }} className="font-extrabold text-white truncate">
            {c.speakerName || 'Guest Evangelist'}
          </p>
          <div className="flex flex-wrap items-center gap-3 text-white/90 pt-0.5">
            {c.date && (
              <span style={{ fontSize: px(16, 12) }} className="inline-flex items-center gap-1.5 font-bold">
                <Calendar className="w-4 h-4" style={{ color: accent }} />
                {c.date}
              </span>
            )}
            {c.time && (
              <span style={{ fontSize: px(16, 12) }} className="inline-flex items-center gap-1.5 font-bold">
                <Clock className="w-4 h-4" style={{ color: accent }} />
                {c.time}
              </span>
            )}
          </div>
          {c.introText && (
            <p style={{ fontSize: px(15, 11) }} className="text-white/85 font-semibold line-clamp-2">
              {c.introText}
            </p>
          )}
        </div>
      </div>

      {/* Additional Ministers / Elders Strip if supplied */}
      {c.additionalGuests.length > 0 && (
        <div className="relative z-10 flex flex-wrap items-center gap-2 bg-white/95 rounded-2xl border-2 px-4 py-2.5 text-[#06133D] shadow" style={{ borderColor: pal.borderTint }}>
          <span style={{ fontSize: px(14, 11), color: pal.primaryBright }} className="font-extrabold uppercase tracking-wider mr-1">
            Participating Servants:
          </span>
          {c.additionalGuests.map((g, i) => (
            <span
              key={i}
              className="px-3 py-1 rounded-full text-white font-bold shadow-xs"
              style={{ backgroundColor: pal.primaryMid, fontSize: px(14, 11) }}
            >
              {g.name}{g.roleOrChurch ? ` • ${g.roleOrChurch}` : ''}
            </span>
          ))}
        </div>
      )}

      {/* Two-Column Structured Service Blocks */}
      <div className="relative z-10 grid grid-cols-2 gap-3.5 items-start">
        <div className="flex flex-col gap-3">{leftRows.map((r, i) => renderSectionCard(r, i))}</div>
        <div className="flex flex-col gap-3">{rightRows.map((r, i) => renderSectionCard(r, i))}</div>
      </div>

      <CustomFieldChips c={c} px={px} accent={accent} hideGuests palette={pal} />

      <div className="relative z-10">
        <PosterOrnateRibbon
          text="All Are Welcome • Worship With Us"
          palette={pal}
          variant="gold"
          fontSize={px(22, 14)}
        />
      </div>

      {/* Bottom Scripture & Notes Ribbons */}
      <div className="relative z-10 grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-gradient-to-r from-[#F4C542] to-[#E3AE20] text-[#06133D] py-2.5 px-4 text-center font-extrabold shadow-md border border-white/70 flex items-center justify-center">
          <p style={{ fontSize: px(19, 13) }}>{c.footerNote || 'Tithes, Offering & Praise'}</p>
        </div>
        <div className="rounded-2xl bg-gradient-to-r from-[#F4C542] to-[#E3AE20] text-[#06133D] py-2.5 px-4 text-center font-extrabold shadow-md border border-white/70 flex items-center justify-center">
          <p style={{ fontSize: px(18, 12) }}>{c.bibleQuote || 'Come Let Us Worship Together'}</p>
        </div>
      </div>

      {editorConfig.logoPlacement === 'bottom-center' && (
        <div className="relative z-10">
          <PosterLogoSlot logoSrc={logoSrc} churchName={churchName} config={editorConfig} baseSize={72} onLogoOffsetChange={onLogoOffsetChange} />
        </div>
      )}

      <div className="relative z-10">
        <PosterBrandFooter
          churchName={churchName}
          platform={c.platform}
          dateOrTime={[c.date, c.time].filter(Boolean).join(' • ')}
          accentColor={accent}
          lightSurface={pal.light}
          palette={pal}
          compact
        />
      </div>
    </div>
  );
};

/* 1C. THREE-TIER FULL-DAY SABBATH BULLETIN (Morning • Divine Hour • Afternoon Columns) */
export const SabbathThreeSessionLayout: React.FC<SpecialtyLayoutProps> = ({
  c,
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
  const px = (b: number, m = 14) => computeSabbathReadableText(b, editorConfig, autoLayout, m);
  const fontHeading = getFontFamilyCss(editorConfig.fontFamily);
  const pal = getThemePalette(editorConfig);
  const accent = pal.accent;

  const leftRows = c.scheduleRows.filter((r) => (r.column ?? 'left') === 'left');
  const rightRows = c.scheduleRows.filter((r) => r.column === 'right');

  return (
    <div
      style={{
        width: dimensions.width,
        minHeight: editorConfig.autoResizePage === false ? dimensions.height : undefined,
        height: editorConfig.autoResizePage === false ? dimensions.height : 'auto',
        ...getBackgroundCss(editorConfig),
        padding: Math.round(24 * autoLayout.computedSpacingScale),
        color: pal.text,
      }}
      className={`relative overflow-hidden flex flex-col ${
        editorConfig.autoResizePage === false ? 'justify-between' : 'justify-start'
      } gap-2.5 select-none`}
    >
      {/* Top Tier: Header Banner */}
      <div className="relative z-10 flex items-center justify-between gap-4">
        {editorConfig.logoPlacement !== 'bottom-center' && (
          <PosterLogoSlot logoSrc={logoSrc} churchName={churchName} config={editorConfig} baseSize={114} onLogoOffsetChange={onLogoOffsetChange} />
        )}
        <div
          className="flex-1 rounded-3xl border-2 px-6 py-4 text-center text-white shadow-xl"
          style={{ background: pal.bannerGradient, borderColor: '#F4C542' }}
        >
          <p style={{ fontSize: px(15, 11), color: accent }} className="font-extrabold uppercase tracking-[0.24em]">
            ✦ {c.superTitle} • ALL-DAY WORSHIP ✦
          </p>
          <h1
            style={{
              fontFamily: fontHeading,
              fontSize: Math.round(px(56, 28) * autoLayout.headerScale),
              ...getHeadlineStyleProps(editorConfig),
            }}
            className="font-black uppercase leading-[1.03] mt-0.5 drop-shadow-[0_3px_10px_rgba(0,0,0,0.4)]"
          >
            {c.title}
          </h1>
          {c.subtitle && (
            <p style={{ fontSize: px(19, 13), color: '#EAF3FF' }} className="font-bold italic mt-0.5">
              {c.subtitle}
            </p>
          )}
        </div>
      </div>

      {/* Interactive Calendar Date Bar */}
      {editorConfig.visibleSections.platform !== false && (c.date || c.time) && (
        <div className="relative z-10">
          <PosterEventDateSection date={c.date} time={c.time} platform={c.platform} palette={pal} fontSize={px(19, 13)} />
        </div>
      )}

      {/* Tier 1 Strip: Morning Session Highlights + Speaker */}
      <div className="relative z-10 grid grid-cols-12 gap-3.5 items-stretch">
        <div className="col-span-5 rounded-3xl bg-white/96 text-[#06133D] border-2 p-4 flex flex-col items-center justify-center text-center shadow-xl gap-2" style={{ borderColor: pal.borderTint }}>
          <FramedSpeakerPhoto
            src={c.speakerPhoto}
            alt={c.speakerName || 'Speaker'}
            framing={editorConfig.speakerFraming}
            sizePx={computeAdaptivePhotoSize(205, editorConfig.speakerFraming, autoLayout, dimensions)}
            borderColor={accent}
            backdropGradient={pal.photoBackdrop}
            fallbackInitials={c.speakerName}
            onFramingChange={onFramingChange}
            onImageDrop={onImageDrop}
            onAutoRemoveBg={onAutoRemoveBg}
            removingBg={removingBg}
          />
          <div>
            <span className="inline-block px-3 py-0.5 rounded-full text-white text-[11px] font-extrabold uppercase tracking-wider" style={{ backgroundColor: pal.primaryBright }}>
              Divine Hour Minister
            </span>
            <p style={{ fontSize: px(24, 15) }} className="font-extrabold mt-1">
              {c.speakerName || 'Guest Speaker'}
            </p>
          </div>
        </div>

        <div className="col-span-7 flex flex-col gap-3">
          {leftRows.map((row, idx) => (
            <DraggableScheduleSection key={row.id ?? idx} row={row}>
              <div className="rounded-3xl bg-white/96 text-[#06133D] border-2 overflow-hidden shadow-lg" style={{ borderColor: pal.borderTint }}>
                <div className="px-4 py-2 text-white flex items-center justify-between gap-2" style={{ background: pal.bannerGradient }}>
                  <span style={{ fontSize: px(20, 14), color: accent }} className="font-extrabold uppercase">
                    {row.title}
                  </span>
                  {row.time && (
                    <span style={{ fontSize: px(15, 11) }} className="px-2.5 py-0.5 rounded-full bg-white/15 font-extrabold">
                      {row.time}
                    </span>
                  )}
                </div>
                <div className="p-3.5 space-y-1 text-left">
                  {row.subtitle && (
                    <p style={{ fontSize: px(17, 13), color: pal.primaryBright }} className="font-extrabold">
                      {row.subtitle}
                    </p>
                  )}
                  {row.subItems && row.subItems.length > 0 ? (
                    <ul className="space-y-1">
                      {row.subItems.map((sub, sIdx) => (
                        <li key={sIdx} style={{ fontSize: px(16, 12) }} className="font-bold flex items-start gap-2">
                          <span style={{ color: pal.primaryBright }} className="font-black">•</span>
                          <span>{sub}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p style={{ fontSize: px(16, 12) }} className="font-bold">{row.assignee}</p>
                  )}
                </div>
              </div>
            </DraggableScheduleSection>
          ))}
        </div>
      </div>

      {/* Tier 2 Grid: Afternoon & Fellowship Sessions */}
      {rightRows.length > 0 && (
        <div className="relative z-10 grid grid-cols-2 gap-3.5 items-stretch">
          {rightRows.map((row, idx) => (
            <DraggableScheduleSection key={row.id ?? idx} row={row}>
              <div className="rounded-3xl bg-white/96 text-[#06133D] border-2 overflow-hidden shadow-lg flex flex-col" style={{ borderColor: pal.borderTint }}>
                <div className="px-4 py-2.5 text-white flex items-center justify-between gap-2" style={{ background: pal.bannerGradient }}>
                  <span style={{ fontSize: px(21, 14), color: accent }} className="font-extrabold uppercase">
                    {row.title}
                  </span>
                  {row.time && (
                    <span style={{ fontSize: px(15, 11) }} className="px-2.5 py-0.5 rounded-full bg-white/15 font-extrabold">
                      {row.time}
                    </span>
                  )}
                </div>
                <div className="p-3.5 space-y-1.5 text-left flex-1">
                  {row.subtitle && (
                    <p style={{ fontSize: px(18, 13), color: pal.primaryBright }} className="font-extrabold">
                      {row.subtitle}
                    </p>
                  )}
                  {row.subItems && row.subItems.length > 0 ? (
                    <ol className="space-y-1">
                      {row.subItems.map((sub, sIdx) => (
                        <li key={sIdx} style={{ fontSize: px(17, 12) }} className="font-bold flex items-start gap-2">
                          <span className="w-5 h-5 rounded-full text-white text-[11px] font-extrabold flex items-center justify-center shrink-0" style={{ backgroundColor: pal.primaryBright }}>
                            {sIdx + 1}
                          </span>
                          <span>{sub}</span>
                        </li>
                      ))}
                    </ol>
                  ) : (
                    <p style={{ fontSize: px(17, 12) }} className="font-bold">{row.assignee}</p>
                  )}
                </div>
              </div>
            </DraggableScheduleSection>
          ))}
        </div>
      )}

      <CustomFieldChips c={c} px={px} accent={accent} />

      {c.bibleQuote && (
        <div className="relative z-10 rounded-2xl bg-gradient-to-r from-[#F4C542] to-[#E3AE20] text-[#06133D] px-6 py-2.5 text-center font-extrabold shadow-md">
          <p style={{ fontSize: px(20, 14) }} className="italic">
            “{c.bibleQuote}” {c.footerNote ? ` • ${c.footerNote}` : ''}
          </p>
        </div>
      )}

      {editorConfig.logoPlacement === 'bottom-center' && (
        <div className="relative z-10">
          <PosterLogoSlot logoSrc={logoSrc} churchName={churchName} config={editorConfig} baseSize={72} onLogoOffsetChange={onLogoOffsetChange} />
        </div>
      )}

      <div className="relative z-10">
        <PosterBrandFooter
          churchName={churchName}
          platform={c.platform}
          dateOrTime={[c.date, c.time].filter(Boolean).join(' • ')}
          accentColor={accent}
          lightSurface={pal.light}
          palette={pal}
          compact
        />
      </div>
    </div>
  );
};

/* 1D. CATHEDRAL COLUMNS LITURGY (Architectural Two-Column With Bible Scroll & Speaker Panel) */
export const SabbathCathedralColumnsLayout: React.FC<SpecialtyLayoutProps> = ({
  c,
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
  const px = (b: number, m = 14) => computeSabbathReadableText(b, editorConfig, autoLayout, m);
  const fontHeading = getFontFamilyCss(editorConfig.fontFamily);
  const pal = getThemePalette(editorConfig);
  const accent = pal.accent;
  const leftRows = c.scheduleRows.filter((r, i) => (r.column ? r.column === 'left' : i < Math.ceil(c.scheduleRows.length / 2)));
  const rightRows = c.scheduleRows.filter((r, i) => (r.column ? r.column === 'right' : i >= Math.ceil(c.scheduleRows.length / 2)));

  return (
    <div
      style={{
        width: dimensions.width,
        minHeight: editorConfig.autoResizePage === false ? dimensions.height : undefined,
        height: editorConfig.autoResizePage === false ? dimensions.height : 'auto',
        ...getBackgroundCss(editorConfig),
        padding: Math.round(24 * autoLayout.computedSpacingScale),
        color: pal.text,
      }}
      className={`relative overflow-hidden flex flex-col ${
        editorConfig.autoResizePage === false ? 'justify-between' : 'justify-start'
      } gap-2.5 select-none`}
    >
      <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 1080 1920" preserveAspectRatio="none">
        <path d="M80,1920 L80,310 Q540,40 1000,310 L1000,1920" fill="none" stroke={pal.borderTint} strokeOpacity="0.45" strokeWidth="5" />
        <path d="M104,1920 L104,328 Q540,70 976,328 L976,1920" fill="none" stroke={accent} strokeOpacity="0.45" strokeWidth="2.5" />
      </svg>

      {editorConfig.logoPlacement !== 'bottom-center' && (
        <div className="relative z-10 flex items-center justify-between gap-4">
          <PosterLogoSlot logoSrc={logoSrc} churchName={churchName} config={editorConfig} baseSize={106} onLogoOffsetChange={onLogoOffsetChange} />
          <span
            className="px-4 py-1.5 rounded-full bg-white/95 text-[#06133D] font-extrabold uppercase tracking-widest border-2 shadow shrink-0"
            style={{ fontSize: px(14, 11), borderColor: accent }}
          >
            ✦ Holy Convocation
          </span>
        </div>
      )}

      <PosterExecutiveHeader
        superTitle={c.superTitle}
        badgeText="ORDER OF SABBATH WORSHIP"
        title={c.title}
        subtitle={c.subtitle}
        palette={pal}
        fontFamilyCss={fontHeading}
        titleFontSize={Math.round(px(58, 30) * autoLayout.headerScale)}
        subtitleFontSize={px(24, 15)}
        headlineStyleProps={getHeadlineStyleProps(editorConfig)}
      />

      {/* Dedicated Event Date & Calendar Strip */}
      {editorConfig.visibleSections.platform !== false && (c.date || c.time) && (
        <div className="relative z-10">
          <PosterEventDateSection date={c.date} time={c.time} platform={c.platform} palette={pal} fontSize={px(19, 13)} />
        </div>
      )}

      {/* Speaker & Theme Scripture Split */}
      <div className="relative z-10 grid grid-cols-12 gap-3.5 items-center bg-white/95 text-[#06133D] rounded-3xl border-2 p-4 shadow-xl" style={{ borderColor: pal.borderTint }}>
        <div className="col-span-5 flex flex-col items-center gap-1.5">
          <FramedSpeakerPhoto
            src={c.speakerPhoto}
            alt={c.speakerName || 'Guest Minister'}
            framing={editorConfig.speakerFraming}
            sizePx={computeAdaptivePhotoSize(185, editorConfig.speakerFraming, autoLayout, dimensions)}
            borderColor={accent}
            backdropGradient={pal.photoBackdrop}
            fallbackInitials={c.speakerName}
            onFramingChange={onFramingChange}
            onImageDrop={onImageDrop}
            onAutoRemoveBg={onAutoRemoveBg}
            removingBg={removingBg}
          />
          <p style={{ fontSize: px(20, 14), color: pal.primaryDeep }} className="font-extrabold text-center leading-tight">
            {c.speakerName}
          </p>
        </div>
        <div className="col-span-7 text-left space-y-2 border-l-2 pl-4" style={{ borderColor: pal.borderTint }}>
          <p style={{ fontSize: px(14, 11), color: pal.primaryBright }} className="font-extrabold uppercase tracking-widest">
            Sabbath Theme &amp; Scripture
          </p>
          {c.bibleQuote && (
            <p style={{ fontFamily: '"Cormorant Garamond", serif', fontSize: px(24, 15) }} className="italic font-bold text-[#06133D] leading-snug">
              “{c.bibleQuote}”
            </p>
          )}
          {c.introText && (
            <p style={{ fontSize: px(16, 12) }} className="font-semibold text-slate-600 leading-snug">
              {c.introText}
            </p>
          )}
        </div>
      </div>

      {/* Two Cathedral Columns */}
      <div className="relative z-10 grid grid-cols-2 gap-3.5 items-start">
        {[leftRows, rightRows].map((col, colIdx) => (
          <div key={colIdx} className="space-y-3">
            {col.map((row, idx) => (
              <DraggableScheduleSection key={row.id ?? idx} row={row}>
                <div className="rounded-2xl bg-white/96 text-[#06133D] border-2 overflow-hidden shadow-lg" style={{ borderColor: pal.borderTint }}>
                  <div className="px-4 py-2 text-white flex items-center justify-between gap-2" style={{ background: pal.bannerGradient }}>
                    <span style={{ fontSize: px(20, 14), color: accent }} className="font-extrabold uppercase">
                      {row.title}
                    </span>
                    {row.time && (
                      <span style={{ fontSize: px(14, 11) }} className="px-2 py-0.5 rounded-full bg-white/15 font-extrabold">
                        {row.time}
                      </span>
                    )}
                  </div>
                  <div className="p-3.5 space-y-1.5 text-left">
                    {row.subtitle && (
                      <p style={{ fontSize: px(17, 13), color: pal.primaryBright }} className="font-extrabold">
                        {row.subtitle}
                      </p>
                    )}
                    {row.subItems && row.subItems.length > 0 ? (
                      <ol className="space-y-1">
                        {row.subItems.map((sub, sIdx) => (
                          <li key={sIdx} style={{ fontSize: px(16, 12) }} className="font-bold flex items-start gap-2">
                            <span className="w-5 h-5 rounded-full text-white text-[11px] font-extrabold flex items-center justify-center shrink-0" style={{ backgroundColor: pal.primaryMid }}>
                              {sIdx + 1}
                            </span>
                            <span>{sub}</span>
                          </li>
                        ))}
                      </ol>
                    ) : (
                      <p style={{ fontSize: px(16, 12) }} className="font-bold">{row.assignee}</p>
                    )}
                  </div>
                </div>
              </DraggableScheduleSection>
            ))}
          </div>
        ))}
      </div>

      <CustomFieldChips c={c} px={px} accent={accent} />

      <div className="relative z-10">
        <PosterBrandFooter
          churchName={churchName}
          platform={c.platform}
          dateOrTime={[c.date, c.time].filter(Boolean).join(' • ')}
          accentColor={accent}
          lightSurface={pal.light}
          palette={pal}
          compact
        />
      </div>
    </div>
  );
};

/* 1E. MODERN DAYLIGHT TWO-COLUMN BULLETIN (Inspired by Crisp Sky Blue — Clean, High-Contrast Grid) */
export const SabbathModernBulletinLayout: React.FC<SpecialtyLayoutProps> = ({
  c,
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
  const px = (b: number, m = 14) => computeSabbathReadableText(b, editorConfig, autoLayout, m);
  const fontHeading = getFontFamilyCss(editorConfig.fontFamily);
  const pal = getThemePalette(editorConfig);
  const accent = pal.accent;
  const leftRows = c.scheduleRows.filter((r) => (r.column ?? 'left') === 'left');
  const rightRows = c.scheduleRows.filter((r) => r.column === 'right');

  return (
    <div
      style={{
        width: dimensions.width,
        minHeight: editorConfig.autoResizePage === false ? dimensions.height : undefined,
        height: editorConfig.autoResizePage === false ? dimensions.height : 'auto',
        ...getBackgroundCss(editorConfig),
        padding: Math.round(24 * autoLayout.computedSpacingScale),
        color: pal.text,
      }}
      className={`relative overflow-hidden flex flex-col ${
        editorConfig.autoResizePage === false ? 'justify-between' : 'justify-start'
      } gap-2.5 select-none`}
    >
      {/* Crisp Header Card */}
      <div className="relative z-10 rounded-3xl bg-white/96 text-[#06133D] border-2 px-5 py-4 shadow-xl flex items-center justify-between gap-4" style={{ borderColor: pal.primaryBright }}>
        <div className="flex items-center gap-3.5 min-w-0">
          {editorConfig.logoPlacement !== 'bottom-center' && (
            <PosterLogoSlot logoSrc={logoSrc} churchName={churchName} config={editorConfig} baseSize={106} onLogoOffsetChange={onLogoOffsetChange} />
          )}
          <div className="text-left min-w-0">
            <span className="inline-block px-3 py-0.5 rounded-full text-white text-xs font-extrabold uppercase tracking-widest" style={{ backgroundColor: pal.primaryBright }}>
              {c.superTitle}
            </span>
            <h1
              style={{
                fontFamily: fontHeading,
                fontSize: Math.round(px(52, 26) * autoLayout.headerScale),
                color: pal.primaryDeep,
                ...getHeadlineStyleProps(editorConfig),
              }}
              className="font-black uppercase leading-[1.03] mt-1"
            >
              {c.title}
            </h1>
            {c.subtitle && (
              <p style={{ fontSize: px(18, 12), color: pal.primaryBright }} className="font-bold italic truncate">
                {c.subtitle}
              </p>
            )}
          </div>
        </div>

        {c.speakerPhoto && (
          <FramedSpeakerPhoto
            src={c.speakerPhoto}
            alt={c.speakerName || 'Guest Speaker'}
            framing={editorConfig.speakerFraming}
            sizePx={computeAdaptivePhotoSize(128, editorConfig.speakerFraming, autoLayout, dimensions)}
            borderColor={pal.primaryBright}
            backdropGradient={pal.photoBackdrop}
            fallbackInitials={c.speakerName}
            onFramingChange={onFramingChange}
            onImageDrop={onImageDrop}
            onAutoRemoveBg={onAutoRemoveBg}
            removingBg={removingBg}
          />
        )}
      </div>

      {/* Calendar Date & Speaker Summary Row */}
      <div className="relative z-10 grid grid-cols-12 gap-3 items-stretch">
        <div className="col-span-8">
          <PosterEventDateSection date={c.date} time={c.time} platform={c.platform} palette={pal} fontSize={px(18, 13)} />
        </div>
        <div className="col-span-4 rounded-2xl bg-white/95 border-2 px-4 py-2.5 shadow-md text-left flex flex-col justify-center" style={{ borderColor: pal.borderTint }}>
          <p className="text-[10px] font-extrabold uppercase tracking-wider" style={{ color: pal.primaryBright }}>
            Preacher / Host
          </p>
          <p style={{ fontSize: px(18, 13), color: '#06133D' }} className="font-extrabold truncate">
            {c.speakerName || 'Seventh Day Fellowship'}
          </p>
        </div>
      </div>

      {/* Clean Crisp Two-Column Schedule Cards */}
      <div className="relative z-10 grid grid-cols-2 gap-3.5 items-start">
        {[leftRows, rightRows].map((col, cIdx) => (
          <div key={cIdx} className="flex flex-col gap-3">
            {col.map((row, idx) => (
              <DraggableScheduleSection key={row.id ?? idx} row={row}>
                <div className="rounded-3xl bg-white/97 border-2 overflow-hidden shadow-lg" style={{ borderColor: pal.primaryBright }}>
                  <div className="px-4 py-2.5 text-white flex items-center justify-between gap-2" style={{ background: pal.bannerGradient }}>
                    <span style={{ fontSize: px(21, 14), color: '#FFFFFF' }} className="font-extrabold uppercase tracking-wide">
                      {row.title}
                    </span>
                    {row.time && (
                      <span style={{ fontSize: px(14, 11) }} className="px-2.5 py-0.5 rounded-full bg-[#F4C542] text-[#06133D] font-extrabold">
                        {row.time}
                      </span>
                    )}
                  </div>
                  <div className="p-3.5 space-y-1.5 text-left text-[#06133D]">
                    {row.subtitle && (
                      <p style={{ fontSize: px(18, 13), color: pal.primaryBright }} className="font-extrabold">
                        {row.subtitle}
                      </p>
                    )}
                    {row.subItems && row.subItems.length > 0 ? (
                      <ol className="space-y-1.5">
                        {row.subItems.map((sub, sIdx) => (
                          <li key={sIdx} style={{ fontSize: px(17, 12) }} className="font-bold flex items-start gap-2">
                            <span className="w-5 h-5 rounded-full text-white text-[11px] font-extrabold flex items-center justify-center shrink-0" style={{ backgroundColor: pal.primaryBright }}>
                              {sIdx + 1}
                            </span>
                            <span className="flex-1 break-words">{sub}</span>
                          </li>
                        ))}
                      </ol>
                    ) : (
                      <p style={{ fontSize: px(17, 13) }} className="font-bold">{row.assignee}</p>
                    )}
                  </div>
                </div>
              </DraggableScheduleSection>
            ))}
          </div>
        ))}
      </div>

      <CustomFieldChips c={c} px={px} accent={accent} />

      <div className="relative z-10 grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-white/95 text-[#06133D] border-2 py-2.5 px-4 text-center font-extrabold shadow" style={{ borderColor: pal.primaryBright }}>
          <p style={{ fontSize: px(17, 12) }}>{c.footerNote || 'Special Music • Offering • Fellowship'}</p>
        </div>
        <div className="rounded-2xl bg-gradient-to-r from-[#F4C542] to-[#E3AE20] text-[#06133D] py-2.5 px-4 text-center font-extrabold shadow">
          <p style={{ fontSize: px(17, 12) }}>{c.bibleQuote || 'Remember the Sabbath Day to Keep It Holy'}</p>
        </div>
      </div>

      {editorConfig.logoPlacement === 'bottom-center' && (
        <div className="relative z-10">
          <PosterLogoSlot logoSrc={logoSrc} churchName={churchName} config={editorConfig} baseSize={72} onLogoOffsetChange={onLogoOffsetChange} />
        </div>
      )}

      <div className="relative z-10">
        <PosterBrandFooter
          churchName={churchName}
          platform={c.platform}
          dateOrTime={[c.date, c.time].filter(Boolean).join(' • ')}
          accentColor={accent}
          lightSurface={pal.light}
          palette={pal}
          compact
        />
      </div>
    </div>
  );
};

/* 2. SABBATH ANNOUNCEMENTS */
export const AnnouncementMedallionLayout: React.FC<SpecialtyLayoutProps> = ({
  c,
  dimensions,
  editorConfig,
  autoLayout,
  logoSrc,
  churchName,
  onLogoOffsetChange,
}) => {
  const px = (b: number, m = 14) => computeScaledText(b, editorConfig, autoLayout, m);
  const pal = getThemePalette(editorConfig);
  const accent = pal.accent;
  const icons = [Calendar, Flame, HeartHandshake, Bell];

  return (
    <div
      style={{
        width: dimensions.width,
        minHeight: editorConfig.autoResizePage === false ? dimensions.height : undefined,
        height: editorConfig.autoResizePage === false ? dimensions.height : 'auto',
        ...getBackgroundCss(editorConfig),
        padding: Math.round(24 * autoLayout.computedSpacingScale),
      }}
      className={`relative overflow-hidden flex flex-col ${
        editorConfig.autoResizePage === false ? 'justify-between' : 'justify-start'
      } gap-2.5 select-none`}
    >
      <div className="relative z-10 text-center space-y-2.5">
        {editorConfig.logoPlacement !== 'bottom-center' && (
          <PosterLogoSlot
            logoSrc={logoSrc}
            churchName={churchName}
            config={editorConfig}
            baseSize={114}
            onLogoOffsetChange={onLogoOffsetChange}
          />
        )}
        <PosterExecutiveHeader
          superTitle={c.superTitle}
          badgeText="CHURCH NOTICES & BROADCASTS"
          title={c.title}
          subtitle={c.date}
          palette={pal}
          fontFamilyCss={getFontFamilyCss(editorConfig.fontFamily)}
          titleFontSize={Math.round(px(60, 30) * autoLayout.headerScale)}
          subtitleFontSize={px(24, 15)}
          headlineStyleProps={getHeadlineStyleProps(editorConfig)}
        />
        {c.subtitle && (
          <PosterOrnateRibbon
            text={c.subtitle}
            palette={pal}
            variant="gold"
            fontSize={px(21, 14)}
          />
        )}
      </div>

      {editorConfig.visibleSections.platform !== false && (c.date || c.time) && (
        <div className="relative z-10">
          <PosterEventDateSection date={c.date} time={c.time} platform={c.platform} palette={pal} fontSize={px(18, 13)} />
        </div>
      )}

      <div className="relative z-10 flex flex-col justify-start gap-3.5">
        {c.cards.map((card, i) => {
          const IconComp = icons[i % icons.length];
          return (
            <DraggablePosterBlock
              key={i}
              blockId={`poster-card-${i}`}
              label="Drag poster card to reposition"
              className="w-full"
            >
              <div className="relative flex items-center pl-12">
                <div
                  className="absolute left-0 w-24 h-24 rounded-full border-4 text-white flex items-center justify-center shadow-xl z-10"
                  style={{ background: pal.bannerGradient, borderColor: pal.borderTint }}
                >
                  <IconComp className="w-11 h-11 text-[#F4C542]" />
                </div>
                <div className="flex-1 rounded-3xl bg-white/96 border-2 shadow-xl overflow-hidden pl-16 pr-6 py-5 text-left" style={{ borderColor: pal.borderTint }}>
                  <div className="text-white px-4 py-1.5 rounded-xl inline-block mb-2" style={{ backgroundColor: pal.primaryMid }}>
                    <span style={{ fontSize: px(23, 15), color: '#F4C542' }} className="font-extrabold uppercase tracking-wide">
                      {card.title}
                    </span>
                  </div>
                  {(card.meta || card.stat) && (
                    <p style={{ fontSize: px(22, 15), color: pal.primaryBright }} className="font-extrabold">
                      {[card.meta, card.stat].filter(Boolean).join(' • ')}
                    </p>
                  )}
                  <p style={{ fontSize: px(21, 14) }} className="text-[#06133D] font-semibold leading-snug mt-1">
                    {card.description}
                  </p>
                </div>
              </div>
            </DraggablePosterBlock>
          );
        })}
        <CustomFieldChips c={c} px={px} accent={accent} />
      </div>

      {editorConfig.logoPlacement === 'bottom-center' && (
        <div className="relative z-10">
          <PosterLogoSlot
            logoSrc={logoSrc}
            churchName={churchName}
            config={editorConfig}
            baseSize={140}
            onLogoOffsetChange={onLogoOffsetChange}
          />
        </div>
      )}

      <div className="relative z-10">
        <PosterBrandFooter
          churchName={churchName}
          platform={c.platform}
          dateOrTime="May God bless you all! • All Are Welcome"
          accentColor={accent}
          lightSurface={pal.light}
          palette={pal}
          compact
        />
      </div>
    </div>
  );
};

/* 3. SDA MISSION READING EDITORIAL */
export const MissionReadingLayout: React.FC<SpecialtyLayoutProps> = ({
  c,
  dimensions,
  editorConfig,
  autoLayout,
  logoSrc,
  churchName,
  onLogoOffsetChange,
}) => {
  const px = (b: number, m = 15) => computeScaledText(b, editorConfig, autoLayout, m);
  const pal = getThemePalette(editorConfig);
  const light = pal.light;
  const accent = pal.accent;
  const blockIcons = [Globe, BookOpen, HeartHandshake, Users];

  return (
    <div
      style={{
        width: dimensions.width,
        minHeight: editorConfig.autoResizePage === false ? dimensions.height : undefined,
        height: editorConfig.autoResizePage === false ? dimensions.height : 'auto',
        ...getBackgroundCss(editorConfig),
      }}
      className={`relative overflow-hidden flex flex-col ${
        editorConfig.autoResizePage === false ? 'justify-between' : 'justify-start'
      } select-none ${
        light ? 'text-[#06133D]' : 'text-white'
      }`}
    >
      <div
        className="relative text-white px-6 pt-5 pb-4 border-b-8 border-[#F4C542] space-y-2.5"
        style={{ background: pal.bannerGradient }}
      >
        {editorConfig.logoPlacement === 'top-center' && (
          <PosterLogoSlot
            logoSrc={logoSrc}
            churchName={churchName}
            config={editorConfig}
            baseSize={114}
            onLogoOffsetChange={onLogoOffsetChange}
          />
        )}
        <div className="flex items-start justify-between gap-4">
          {editorConfig.logoPlacement === 'top-left' && (
            <div className="shrink-0">
              <PosterLogoSlot
                logoSrc={logoSrc}
                churchName={churchName}
                config={editorConfig}
                baseSize={116}
                onLogoOffsetChange={onLogoOffsetChange}
              />
            </div>
          )}
          <div className="flex-1 text-left space-y-1.5">
            <p
              style={{ fontFamily: '"Montserrat", sans-serif', fontSize: px(16, 12) }}
              className="font-extrabold uppercase tracking-[0.2em] text-[#F4C542]"
            >
              ✦ {c.superTitle} ✦
            </p>
            <h1
              style={{
                fontFamily: getFontFamilyCss(editorConfig.fontFamily),
                fontSize: Math.round(px(62, 32) * autoLayout.headerScale),
                ...getHeadlineStyleProps(editorConfig),
              }}
              className="font-black uppercase leading-[1.04] drop-shadow-[0_3px_12px_rgba(0,0,0,0.45)]"
            >
              {c.title}
            </h1>
            <div className="inline-flex flex-wrap items-center gap-2 px-4 py-1.5 rounded-full border-2 border-[#F4C542] bg-[#06133D]/75">
              <span style={{ fontSize: px(18, 13) }} className="font-extrabold text-[#F4C542]">
                {c.date} {c.badgeText ? `| ${c.badgeText}` : ''}
              </span>
            </div>
            {c.speakerName && (
              <p style={{ fontSize: px(22, 15) }} className="font-bold italic text-white">
                Presenter • {c.speakerName}
              </p>
            )}
          </div>
          {editorConfig.logoPlacement === 'top-right' && (
            <div className="shrink-0">
              <PosterLogoSlot
                logoSrc={logoSrc}
                churchName={churchName}
                config={editorConfig}
                baseSize={140}
                onLogoOffsetChange={onLogoOffsetChange}
              />
            </div>
          )}
        </div>
      </div>

      <div className="px-7 py-4 flex flex-col justify-start gap-3">
        {c.introText && (
          <p
            style={{
              fontFamily: '"Playfair Display", serif',
              fontSize: px(32, 20),
              color: light ? pal.primaryMid : '#F4C542',
            }}
            className="italic font-extrabold text-center"
          >
            {c.introText}
          </p>
        )}

        <div className="grid grid-cols-2 gap-3.5">
          {c.cards.map((blk, i) => {
            const Icon = blockIcons[i % blockIcons.length];
            return (
              <DraggablePosterBlock
                key={i}
                blockId={`poster-card-${i}`}
                label="Drag poster card to reposition"
                className="w-full"
              >
                <div className="bg-white rounded-3xl border-2 p-4 shadow-md text-left flex items-start gap-3.5" style={{ borderColor: pal.borderTint }}>
                  <div
                    className="w-14 h-14 rounded-full border-2 border-[#F4C542] text-white flex items-center justify-center shrink-0"
                    style={{ backgroundColor: pal.primaryMid }}
                  >
                    <Icon className="w-7 h-7 text-[#F4C542]" />
                  </div>
                  <div>
                    <h3 style={{ fontSize: px(22, 15), color: pal.primaryBright }} className="font-extrabold">
                      {blk.title}
                    </h3>
                    <p style={{ fontSize: px(18, 13) }} className="text-slate-700 font-medium leading-snug mt-1">
                      {blk.description}
                    </p>
                  </div>
                </div>
              </DraggablePosterBlock>
            );
          })}
        </div>

        <CustomFieldChips c={c} px={px} accent={accent} />

        {editorConfig.visibleSections.platform !== false && (c.date || c.time) && (
          <PosterEventDateSection date={c.date} time={c.time} platform={c.platform} palette={pal} fontSize={px(18, 13)} />
        )}

        {c.bibleQuote && (
          <PosterOrnateRibbon
            text={c.bibleQuote}
            palette={pal}
            variant="gold"
            fontSize={px(21, 14)}
          />
        )}

        {editorConfig.logoPlacement === 'bottom-center' && (
          <PosterLogoSlot
            logoSrc={logoSrc}
            churchName={churchName}
            config={editorConfig}
            baseSize={130}
            onLogoOffsetChange={onLogoOffsetChange}
          />
        )}
      </div>

      <div className="px-7 pb-5">
        <PosterBrandFooter
          churchName={churchName}
          platform={c.platform}
          footerNote={c.footerNote}
          accentColor="#F4C542"
          lightSurface={light}
          palette={pal}
          compact
        />
      </div>
    </div>
  );
};

/* 4. MENTORSHIP PROGRAM MEETING */
export const MentorshipCurvedLayout: React.FC<SpecialtyLayoutProps> = ({
  c,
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
  const px = (b: number, m = 15) => computeScaledText(b, editorConfig, autoLayout, m);
  const pal = getThemePalette(editorConfig);
  const accent = pal.accent;

  return (
    <div
      style={{
        width: dimensions.width,
        minHeight: editorConfig.autoResizePage === false ? dimensions.height : undefined,
        height: editorConfig.autoResizePage === false ? dimensions.height : 'auto',
        ...getBackgroundCss(editorConfig),
        padding: Math.round(24 * autoLayout.computedSpacingScale),
        color: pal.text,
      }}
      className={`relative overflow-hidden flex flex-col ${
        editorConfig.autoResizePage === false ? 'justify-between' : 'justify-start'
      } gap-2.5 select-none`}
    >
      <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 1080 1920" preserveAspectRatio="none">
        <path d="M0,0 L650,0 C510,360 400,560 0,680 Z" fill="#FFFFFF" fillOpacity={pal.light ? '0.78' : '0.95'} />
        <path d="M665,0 C525,375 415,575 0,695" fill="none" stroke={pal.borderTint} strokeWidth="12" />
      </svg>

      {editorConfig.logoPlacement === 'top-center' && (
        <div className="relative z-10">
          <PosterLogoSlot
            logoSrc={logoSrc}
            churchName={churchName}
            config={editorConfig}
            baseSize={112}
            onLogoOffsetChange={onLogoOffsetChange}
          />
        </div>
      )}

      <div className="relative z-10 flex items-start justify-between gap-4">
        <div className="space-y-2.5 max-w-[58%]">
          {editorConfig.logoPlacement === 'top-left' && (
            <PosterLogoSlot
              logoSrc={logoSrc}
              churchName={churchName}
              config={editorConfig}
              baseSize={116}
              accentColor={pal.primaryBright}
              textColor="#06133D"
              onLogoOffsetChange={onLogoOffsetChange}
            />
          )}
          <div
            className="rounded-3xl border-2 px-6 py-4 shadow-2xl text-left text-white"
            style={{ background: pal.bannerGradient, borderColor: '#F4C542' }}
          >
            <p
              style={{ fontFamily: '"Montserrat", sans-serif', fontSize: px(13, 10) }}
              className="font-extrabold uppercase tracking-[0.22em] text-[#F4C542] mb-1"
            >
              ✦ Fellowship Mentorship ✦
            </p>
            <h1
              style={{
                fontFamily: getFontFamilyCss(editorConfig.fontFamily),
                fontSize: Math.round(px(56, 30) * autoLayout.headerScale),
                ...getHeadlineStyleProps(editorConfig),
              }}
              className="font-black uppercase leading-[1.03] drop-shadow-[0_3px_10px_rgba(0,0,0,0.4)]"
            >
              {c.title}
            </h1>
          </div>
        </div>

        <div className="space-y-2 flex flex-col items-end">
          {editorConfig.logoPlacement === 'top-right' && (
            <PosterLogoSlot
              logoSrc={logoSrc}
              churchName={churchName}
              config={editorConfig}
              baseSize={120}
              onLogoOffsetChange={onLogoOffsetChange}
            />
          )}
          <FramedSpeakerPhoto
            src={c.speakerPhoto}
            alt={c.speakerName || 'Facilitator'}
            framing={editorConfig.speakerFraming}
            sizePx={computeAdaptivePhotoSize(350, editorConfig.speakerFraming, autoLayout, dimensions)}
            borderColor="#FFFFFF"
            backdropGradient={pal.photoBackdrop}
            fallbackInitials={c.speakerName}
            onFramingChange={onFramingChange}
            onImageDrop={onImageDrop}
            onAutoRemoveBg={onAutoRemoveBg}
            removingBg={removingBg}
          />
        </div>
      </div>

      <div className="relative z-10 flex flex-col justify-start gap-3">
        <div className="text-center">
          <span className="inline-block px-7 py-1 rounded-t-2xl bg-[#F4C542] text-[#06133D] font-extrabold uppercase tracking-widest" style={{ fontSize: px(22, 14) }}>
            Theme:
          </span>
          <div
            className="rounded-3xl border-2 px-6 py-4 shadow-2xl text-white"
            style={{ background: pal.bannerGradient, borderColor: pal.borderTint }}
          >
            <p style={{ fontSize: px(36, 22) }} className="font-extrabold leading-tight">
              {c.subtitle}
            </p>
          </div>
        </div>

        <div
          className="grid grid-cols-3 gap-3 rounded-3xl border-2 p-4 text-left shadow-xl bg-white/95 text-[#06133D]"
          style={{ borderColor: pal.borderTint }}
        >
          <div className="border-r pr-2" style={{ borderColor: pal.borderTint }}>
            <p style={{ fontSize: px(17, 12), color: pal.primaryBright }} className="font-extrabold uppercase">Date:</p>
            <p style={{ fontSize: px(21, 14) }} className="font-extrabold mt-0.5 leading-tight">{c.date}</p>
          </div>
          <div className="border-r px-2" style={{ borderColor: pal.borderTint }}>
            <p style={{ fontSize: px(17, 12), color: pal.primaryBright }} className="font-extrabold uppercase">Time:</p>
            <p style={{ fontSize: px(21, 14) }} className="font-extrabold mt-0.5 leading-tight">{c.time}</p>
          </div>
          <div className="pl-2">
            <p style={{ fontSize: px(17, 12), color: pal.primaryBright }} className="font-extrabold uppercase">Facilitator:</p>
            <p style={{ fontSize: px(21, 14) }} className="font-extrabold mt-0.5 leading-tight">{c.speakerName}</p>
          </div>
        </div>

        {editorConfig.visibleSections.platform !== false && (c.date || c.time) && (
          <PosterEventDateSection date={c.date} time={c.time} platform={c.platform} palette={pal} fontSize={px(18, 13)} />
        )}

        {(c.bibleRef || c.bibleQuote) && (
          <div className="text-center space-y-1.5 px-3">
            {c.bibleRef && (
              <p style={{ fontFamily: '"Playfair Display", serif', fontSize: px(34, 20), color: accent }} className="italic font-extrabold">
                {c.bibleRef}
              </p>
            )}
            {c.bibleQuote && (
              <p style={{ fontFamily: '"Cormorant Garamond", serif', fontSize: px(30, 18), color: pal.text }} className="italic font-semibold leading-snug">
                {c.bibleQuote}
              </p>
            )}
          </div>
        )}

        <CustomFieldChips c={c} px={px} accent={accent} />
      </div>

      {editorConfig.logoPlacement === 'bottom-center' && (
        <div className="relative z-10">
          <PosterLogoSlot
            logoSrc={logoSrc}
            churchName={churchName}
            config={editorConfig}
            baseSize={130}
            onLogoOffsetChange={onLogoOffsetChange}
          />
        </div>
      )}

      <div className="relative z-10 space-y-2.5">
        <div className="flex items-center justify-between gap-4">
          <OpenBibleSvg className="w-36 h-20 shrink-0" />
          <div className="flex-1 space-y-2 text-center">
            {c.highlights.map((hl, i) => (
              <DraggablePosterBlock
                key={i}
                blockId={`poster-highlight-${i}`}
                label="Drag poster highlight to reposition"
                className="w-full"
              >
                <div
                  className={`px-5 py-2 rounded-full font-extrabold shadow-lg ${
                    i === 0 ? 'bg-white text-[#06133D]' : 'text-white border-2 border-[#F4C542]'
                  }`}
                  style={{
                    fontSize: px(20, 13),
                    backgroundColor: i === 0 ? undefined : pal.primaryDeep,
                  }}
                >
                  {hl}
                </div>
              </DraggablePosterBlock>
            ))}
          </div>
        </div>
        <PosterBrandFooter
          churchName={churchName}
          platform={c.platform}
          dateOrTime={[c.date, c.time].filter(Boolean).join(' • ')}
          accentColor={accent}
          lightSurface={pal.light}
          palette={pal}
          compact
        />
      </div>
    </div>
  );
};

/* 5. VOTE OF THANKS / APPRECIATION */
export const VoteOfThanksLayout: React.FC<SpecialtyLayoutProps> = ({
  c,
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
  const px = (b: number, m = 15) => computeScaledText(b, editorConfig, autoLayout, m);
  const pal = getThemePalette(editorConfig);
  const accent = pal.accent;

  return (
    <div
      style={{
        width: dimensions.width,
        minHeight: editorConfig.autoResizePage === false ? dimensions.height : undefined,
        height: editorConfig.autoResizePage === false ? dimensions.height : 'auto',
        ...getBackgroundCss(editorConfig),
        padding: Math.round(24 * autoLayout.computedSpacingScale),
      }}
      className={`relative overflow-hidden flex flex-col ${
        editorConfig.autoResizePage === false ? 'justify-between' : 'justify-start'
      } gap-2.5 select-none`}
    >
      <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 1080 1920" preserveAspectRatio="none">
        <path d="M0,180 Q540,30 1080,180" fill="none" stroke={pal.borderTint} strokeWidth="10" />
        <path d="M0,1740 Q540,1890 1080,1740" fill="none" stroke={pal.borderTint} strokeWidth="10" />
        <rect x="30" y="30" width="1020" height="1860" rx="32" fill="none" stroke={pal.borderTint} strokeOpacity="0.48" strokeWidth="3.5" />
      </svg>

      {editorConfig.logoPlacement !== 'bottom-center' && (
        <div className="relative z-10">
          <PosterLogoSlot
            logoSrc={logoSrc}
            churchName={churchName}
            config={editorConfig}
            baseSize={114}
            accentColor={accent}
            textColor={pal.text}
            onLogoOffsetChange={onLogoOffsetChange}
          />
        </div>
      )}

      <div className="relative z-10 flex items-center justify-center gap-5">
        <svg viewBox="0 0 80 180" className="w-20 h-40" style={{ color: pal.borderTint }} fill="currentColor" aria-hidden="true">
          <path d="M60,165 C25,130 18,75 45,18 C32,65 36,120 65,160 Z" />
          {[35, 65, 95, 125].map((y, idx) => (
            <ellipse key={idx} cx="30" cy={y} rx="14" ry="7" transform={`rotate(-30 30 ${y})`} />
          ))}
        </svg>

        <FramedSpeakerPhoto
          src={c.speakerPhoto}
          alt={c.speakerName}
          framing={editorConfig.speakerFraming}
          sizePx={computeAdaptivePhotoSize(350, editorConfig.speakerFraming, autoLayout, dimensions)}
          borderColor={pal.borderTint}
          backdropGradient={pal.photoBackdrop}
          fallbackInitials={c.speakerName}
          onFramingChange={onFramingChange}
          onImageDrop={onImageDrop}
          onAutoRemoveBg={onAutoRemoveBg}
          removingBg={removingBg}
        />

        <svg viewBox="0 0 80 180" className="w-20 h-40 scale-x-[-1]" style={{ color: pal.borderTint }} fill="currentColor" aria-hidden="true">
          <path d="M60,165 C25,130 18,75 45,18 C32,65 36,120 65,160 Z" />
          {[35, 65, 95, 125].map((y, idx) => (
            <ellipse key={idx} cx="30" cy={y} rx="14" ry="7" transform={`rotate(-30 30 ${y})`} />
          ))}
        </svg>
      </div>

      <div className="relative z-10 flex flex-col justify-start gap-2.5">
        <PosterOrnateRibbon
          text={c.title}
          palette={pal}
          variant="gold"
          fontSize={px(26, 16)}
        />

        <div className="rounded-3xl bg-[#FFFDF6] border-4 px-8 pt-6 pb-6 text-center text-[#06133D] shadow-2xl space-y-3.5" style={{ borderColor: pal.borderTint }}>
          <h2 style={{ fontFamily: '"Playfair Display", serif', fontSize: px(56, 30) }} className="italic font-extrabold text-[#06133D]">
            {c.speakerName}
          </h2>
          <div className="inline-block text-white px-8 py-2 rounded-full shadow-md" style={{ background: pal.bannerGradient }}>
            <span style={{ fontSize: px(25, 16) }} className="italic font-bold">
              {c.subtitle}
            </span>
          </div>
          {c.date && (
            <p style={{ fontSize: px(24, 15), color: pal.primaryMid }} className="font-extrabold tracking-wide">
              — {c.date} —
            </p>
          )}
          <p style={{ fontFamily: '"Cormorant Garamond", serif', fontSize: px(30, 18) }} className="font-bold leading-snug text-[#06133D]">
            {c.introText}
          </p>
          {c.bibleQuote && (
            <p style={{ fontSize: px(23, 15), color: pal.primaryBright }} className="font-extrabold">
              {c.bibleQuote}
            </p>
          )}
          <CustomFieldChips c={c} px={px} accent={accent} />
        </div>
      </div>

      {editorConfig.logoPlacement === 'bottom-center' && (
        <div className="relative z-10">
          <PosterLogoSlot
            logoSrc={logoSrc}
            churchName={churchName}
            config={editorConfig}
            baseSize={130}
            onLogoOffsetChange={onLogoOffsetChange}
          />
        </div>
      )}

      <div className="relative z-10">
        <PosterBrandFooter
          churchName={churchName}
          platform={c.platform}
          dateOrTime={c.date}
          accentColor={accent}
          lightSurface={pal.light}
          palette={pal}
          compact
        />
      </div>
    </div>
  );
};

/* 6. WEEK OF PRAYER PRO (Sky Azure & Emerald/Burgundy Revival) */
export const WeekOfPrayerProLayout: React.FC<
  SpecialtyLayoutProps & { variant: 'sky' | 'emerald' }
> = ({
  c,
  dimensions,
  editorConfig,
  autoLayout,
  logoSrc,
  churchName,
  variant: _variant,
  onFramingChange,
  onImageDrop,
  onLogoOffsetChange,
  onAutoRemoveBg,
  removingBg,
}) => {
  const px = (b: number, m = 15) => computeScaledText(b, editorConfig, autoLayout, m);
  const pal = getThemePalette(editorConfig);
  const light = pal.light;
  const accent = pal.accent;

  return (
    <div
      style={{
        width: dimensions.width,
        minHeight: editorConfig.autoResizePage === false ? dimensions.height : undefined,
        height: editorConfig.autoResizePage === false ? dimensions.height : 'auto',
        ...getBackgroundCss(editorConfig),
        padding: Math.round(24 * autoLayout.computedSpacingScale),
      }}
      className={`relative overflow-hidden flex flex-col ${
        editorConfig.autoResizePage === false ? 'justify-between' : 'justify-start'
      } gap-2.5 select-none ${
        light ? 'text-[#06133D]' : 'text-white'
      }`}
    >
      {/* Radiant Sanctuary Sunrays & Heavenly Prayer Arch */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 1080 1920" preserveAspectRatio="none">
        <defs>
          <radialGradient id="prayerAuraGrad" cx="50%" cy="18%" r="60%">
            <stop offset="0%" stopColor="#F4C542" stopOpacity={light ? '0.28' : '0.22'} />
            <stop offset="55%" stopColor={pal.primaryBright} stopOpacity={light ? '0.1' : '0.16'} />
            <stop offset="100%" stopColor="transparent" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="540" cy="300" r="560" fill="url(#prayerAuraGrad)" />
        <polygon points="540,120 120,1080 340,1080" fill="#F4C542" fillOpacity={light ? '0.07' : '0.06'} />
        <polygon points="540,120 740,1080 960,1080" fill="#F4C542" fillOpacity={light ? '0.07' : '0.06'} />
        <path
          d="M36,1884 L36,270 Q540,42 1044,270 L1044,1884 Z"
          fill="none"
          stroke={light ? pal.primaryBright : accent}
          strokeOpacity="0.35"
          strokeWidth="3.5"
        />
      </svg>

      <div className="relative z-10 text-center space-y-2.5">
        {editorConfig.logoPlacement !== 'bottom-center' && (
          <PosterLogoSlot
            logoSrc={logoSrc}
            churchName={churchName}
            config={editorConfig}
            baseSize={114}
            onLogoOffsetChange={onLogoOffsetChange}
          />
        )}
        <PosterExecutiveHeader
          superTitle={c.superTitle}
          badgeText={c.badgeText || 'WEEK OF PRAYER REVIVAL'}
          title={c.title}
          subtitle={c.date ? `${c.date}${c.time ? ` • ${c.time}` : ''}` : undefined}
          palette={pal}
          fontFamilyCss={getFontFamilyCss(editorConfig.fontFamily)}
          titleFontSize={Math.round(px(62, 30) * autoLayout.headerScale)}
          subtitleFontSize={px(23, 14)}
          headlineStyleProps={getHeadlineStyleProps(editorConfig)}
        />
      </div>

      <div className="relative z-10 flex flex-col justify-start gap-3">
        <div className="rounded-3xl bg-white/96 border-2 overflow-hidden shadow-2xl" style={{ borderColor: accent }}>
          <div className="text-white py-2 text-center font-extrabold uppercase tracking-widest" style={{ fontSize: px(20, 13), backgroundColor: pal.primaryMid }}>
            THEME
          </div>
          <div className="p-4 text-center" style={{ color: pal.primaryDeep }}>
            <p style={{ fontSize: px(38, 22) }} className="font-extrabold uppercase leading-tight">
              {c.subtitle}
            </p>
          </div>

          {c.bibleRef && (
            <>
              <div className="text-white py-1.5 text-center font-extrabold uppercase tracking-widest" style={{ fontSize: px(19, 13), backgroundColor: pal.primaryMid }}>
                KEY TEXT
              </div>
              <div className="p-3.5 text-center text-[#06133D]">
                <p style={{ fontSize: px(28, 17) }} className="font-extrabold">
                  {c.bibleRef.replace('Key Text: ', '')}
                </p>
              </div>
            </>
          )}
        </div>

        <div className="grid grid-cols-12 gap-4 items-center">
          <div className="col-span-5 flex flex-col items-center gap-2.5">
            <FramedSpeakerPhoto
              src={c.speakerPhoto}
              alt={c.speakerName || 'Guest Speaker'}
              framing={editorConfig.speakerFraming}
              sizePx={computeAdaptivePhotoSize(290, editorConfig.speakerFraming, autoLayout, dimensions)}
              borderColor={accent}
              backdropGradient={pal.photoBackdrop}
              fallbackInitials={c.speakerName}
              onFramingChange={onFramingChange}
              onImageDrop={onImageDrop}
              onAutoRemoveBg={onAutoRemoveBg}
              removingBg={removingBg}
            />
            <div className="text-white px-4 py-2.5 rounded-2xl text-center w-full shadow-lg" style={{ backgroundColor: pal.primaryMid }}>
              <p style={{ fontSize: px(17, 12) }} className="italic text-[#F4C542] font-bold">
                Guest Speaker
              </p>
              <p style={{ fontSize: px(23, 15) }} className="font-extrabold">
                {c.speakerName}
              </p>
            </div>
          </div>

          <div className="col-span-7 space-y-3">
            {c.secondaryLeaders.map((sl, i) => (
              <div key={i} className="rounded-3xl bg-white/96 border-2 overflow-hidden shadow-lg" style={{ borderColor: accent }}>
                <div className="text-white py-1.5 px-4 text-center font-extrabold uppercase tracking-wider" style={{ fontSize: px(18, 12), backgroundColor: pal.primaryMid }}>
                  {sl.label}
                </div>
                <p className="p-3 text-center font-extrabold text-[#06133D]" style={{ fontSize: px(22, 14) }}>
                  {sl.value}
                </p>
              </div>
            ))}
          </div>
        </div>

        <CustomFieldChips c={c} px={px} accent={accent} />
      </div>

      {editorConfig.logoPlacement === 'bottom-center' && (
        <div className="relative z-10">
          <PosterLogoSlot
            logoSrc={logoSrc}
            churchName={churchName}
            config={editorConfig}
            baseSize={130}
            onLogoOffsetChange={onLogoOffsetChange}
          />
        </div>
      )}

      <div className="relative z-10">
        <PosterBrandFooter
          churchName={churchName}
          platform={c.platform}
          dateOrTime={[c.date, c.time || '5:00 AM – 8:00 AM EAT'].filter(Boolean).join(' • ')}
          accentColor="#F4C542"
          lightSurface={light}
          palette={pal}
          compact
        />
      </div>
    </div>
  );
};

/* 7. DIVINE SERVICE ARCHED SANCTUARY (Classic Ivory & Royal Silver Arch) */
export const DivineServiceArchLayout: React.FC<SpecialtyLayoutProps> = ({
  c,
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
  const px = (b: number, m = 15) => computeScaledText(b, editorConfig, autoLayout, m);
  const pal = getThemePalette(editorConfig);
  const accent = pal.accent;
  const fontHeading = getFontFamilyCss(editorConfig.fontFamily);
  const leftOrder = c.scheduleRows.filter((_, i) => i % 2 === 0);
  const rightOrder = c.scheduleRows.filter((_, i) => i % 2 === 1);

  return (
    <div
      style={{
        width: dimensions.width,
        minHeight: editorConfig.autoResizePage === false ? dimensions.height : undefined,
        height: editorConfig.autoResizePage === false ? dimensions.height : 'auto',
        ...getBackgroundCss(editorConfig),
        padding: Math.round(24 * autoLayout.computedSpacingScale),
        color: pal.text,
      }}
      className={`relative overflow-hidden flex flex-col ${
        editorConfig.autoResizePage === false ? 'justify-between' : 'justify-start'
      } gap-2.5 select-none`}
    >
      <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 1080 1920" preserveAspectRatio="none">
        <path d="M0,220 Q540,35 1080,220" fill="none" stroke={pal.light ? pal.primaryBright : '#FFFFFF'} strokeOpacity={pal.light ? '0.35' : '0.75'} strokeWidth="10" />
        <path d="M0,242 Q540,58 1080,242" fill="none" stroke={accent} strokeOpacity="0.65" strokeWidth="4" />
        <path
          d="M40,1880 L40,360 A500,500 0 0,1 1040,360 L1040,1880 Z"
          fill="none"
          stroke={pal.light ? pal.primaryBright : pal.borderTint}
          strokeOpacity={pal.light ? '0.45' : '0.55'}
          strokeWidth="4"
        />
        <rect x="20" y="20" width="1040" height="1880" rx="30" fill="none" stroke={accent} strokeOpacity="0.35" strokeWidth="2.5" />
      </svg>

      {editorConfig.logoPlacement !== 'bottom-center' && (
        <div className="relative z-10 flex items-center justify-between gap-4 px-1">
          <PosterLogoSlot
            logoSrc={logoSrc}
            churchName={churchName}
            config={editorConfig}
            baseSize={114}
            accentColor={accent}
            textColor={pal.text}
            onLogoOffsetChange={onLogoOffsetChange}
          />
          <div className="px-4 py-2 rounded-2xl bg-white/95 border-2 text-right shadow shrink-0" style={{ borderColor: pal.primaryBright }}>
            <p style={{ fontSize: px(13, 10), color: pal.primaryBright }} className="font-extrabold uppercase tracking-widest">
              Sabbath Divine Hour
            </p>
            <p style={{ fontSize: px(17, 12), color: '#06133D' }} className="font-extrabold">
              {c.date || 'Holy Worship Service'}
            </p>
          </div>
        </div>
      )}

      {/* Bold Royal Banner Title Card */}
      <PosterExecutiveHeader
        superTitle={c.superTitle}
        badgeText="DIVINE WORSHIP SERVICE"
        title={c.title}
        subtitle={c.subtitle}
        palette={pal}
        fontFamilyCss={fontHeading}
        titleFontSize={Math.round(px(62, 30) * autoLayout.headerScale)}
        subtitleFontSize={px(24, 15)}
        headlineStyleProps={getHeadlineStyleProps(editorConfig)}
      />

      {/* Prominent Speaker Pedestal Card */}
      <div
        className="relative z-10 rounded-3xl bg-white/96 text-[#06133D] border-2 p-5 shadow-xl flex flex-col sm:flex-row items-center gap-5"
        style={{ borderColor: pal.primaryBright }}
      >
        <FramedSpeakerPhoto
          src={c.speakerPhoto}
          alt={c.speakerName || 'Main Speaker'}
          framing={editorConfig.speakerFraming}
          sizePx={computeAdaptivePhotoSize(280, editorConfig.speakerFraming, autoLayout, dimensions)}
          borderColor={accent}
          backdropGradient={pal.photoBackdrop}
          fallbackInitials={c.speakerName}
          onFramingChange={onFramingChange}
          onImageDrop={onImageDrop}
          onAutoRemoveBg={onAutoRemoveBg}
          removingBg={removingBg}
        />
        <div className="flex-1 text-left space-y-2 min-w-0">
          <span
            className="inline-block px-3.5 py-1 rounded-full text-white font-extrabold uppercase tracking-widest"
            style={{ backgroundColor: pal.primaryBright, fontSize: px(14, 11) }}
          >
            Divine Hour Guest Minister
          </span>
          <p style={{ fontFamily: fontHeading, fontSize: px(34, 20), color: pal.primaryDeep }} className="font-extrabold leading-tight">
            {c.speakerName}
          </p>
          {c.bibleQuote && (
            <div className="rounded-2xl border-l-4 px-4 py-2.5 bg-slate-50" style={{ borderColor: pal.primaryBright }}>
              {c.bibleRef && (
                <p style={{ fontSize: px(15, 11), color: pal.primaryBright }} className="font-extrabold uppercase tracking-wider">
                  {c.bibleRef}
                </p>
              )}
              <p style={{ fontFamily: '"Cormorant Garamond", serif', fontSize: px(24, 15), color: '#06133D' }} className="italic font-bold leading-snug">
                “{c.bibleQuote}”
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Tear-Off Calendar Event Date Section */}
      {editorConfig.visibleSections.platform !== false && (c.date || c.time) && (
        <div className="relative z-10">
          <PosterEventDateSection date={c.date} time={c.time} platform={c.platform} palette={pal} fontSize={px(19, 13)} />
        </div>
      )}

      {/* Structured Two-Column Order of Service Cards */}
      <div className="relative z-10 rounded-3xl overflow-hidden bg-white/96 border-2 shadow-xl text-[#06133D]" style={{ borderColor: pal.primaryBright }}>
        <div className="px-5 py-2.5 text-white flex items-center justify-between" style={{ background: pal.bannerGradient }}>
          <span style={{ fontSize: px(22, 15), color: '#F4C542' }} className="font-extrabold uppercase tracking-wider">
            Order of Divine Worship
          </span>
          <span style={{ fontSize: px(15, 11) }} className="font-extrabold uppercase text-white/90">
            {c.footerNote || 'Sanctuary Service'}
          </span>
        </div>
        <div className="p-4 grid grid-cols-2 gap-2.5">
          {[leftOrder, rightOrder].map((col, cIdx) => (
            <div key={cIdx} className="space-y-2">
              {col.map((row, rIdx) => {
                const num = rIdx * 2 + cIdx + 1;
                return (
                  <div
                    key={num}
                    className="px-3.5 py-2.5 rounded-2xl bg-slate-50 border flex items-center gap-2.5 text-left"
                    style={{ borderColor: pal.borderTint }}
                  >
                    <span
                      className="w-7 h-7 rounded-full text-white text-xs font-extrabold flex items-center justify-center shrink-0"
                      style={{ backgroundColor: pal.primaryBright }}
                    >
                      {num}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p style={{ fontSize: px(17, 12), color: pal.primaryDeep }} className="font-extrabold truncate">
                        {row.title}
                      </p>
                      <p style={{ fontSize: px(15, 11), color: pal.primaryBright }} className="font-bold truncate">
                        {row.assignee}
                      </p>
                    </div>
                    {row.time && (
                      <span className="text-[11px] font-extrabold px-2 py-0.5 rounded-full bg-[#EAF3FF] text-[#0754C8] shrink-0">
                        {row.time}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      <div className="relative z-10">
        <CustomFieldChips c={c} px={px} accent={accent} />
      </div>

      <div className="relative z-10">
        <PosterOrnateRibbon
          text={c.footerNote || 'Come Let Us Worship Together'}
          palette={pal}
          variant="gold"
          fontSize={px(22, 14)}
        />
      </div>

      {editorConfig.logoPlacement === 'bottom-center' && (
        <div className="relative z-10">
          <PosterLogoSlot
            logoSrc={logoSrc}
            churchName={churchName}
            config={editorConfig}
            baseSize={135}
            accentColor={accent}
            textColor={pal.text}
            onLogoOffsetChange={onLogoOffsetChange}
          />
        </div>
      )}

      <div className="relative z-10">
        <PosterBrandFooter
          churchName={churchName}
          platform={c.platform}
          dateOrTime={[c.date, c.time].filter(Boolean).join(' • ')}
          accentColor="#F4C542"
          lightSurface={pal.light}
          palette={pal}
          compact
        />
      </div>
    </div>
  );
};

/* 8. MORNING MANNA SUNRISE */
export const MorningMannaLayout: React.FC<SpecialtyLayoutProps> = ({
  c,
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
  const px = (b: number, m = 15) => computeScaledText(b, editorConfig, autoLayout, m);
  const pal = getThemePalette(editorConfig);
  const light = pal.light;
  const accent = pal.accent;
  const fontHeading = getFontFamilyCss(editorConfig.fontFamily);

  return (
    <div
      style={{
        width: dimensions.width,
        minHeight: editorConfig.autoResizePage === false ? dimensions.height : undefined,
        height: editorConfig.autoResizePage === false ? dimensions.height : 'auto',
        ...getBackgroundCss(editorConfig),
        padding: Math.round(24 * autoLayout.computedSpacingScale),
      }}
      className={`relative overflow-hidden flex flex-col ${
        editorConfig.autoResizePage === false ? 'justify-between' : 'justify-start'
      } gap-2.5 select-none ${
        light ? 'text-[#06133D]' : 'text-white'
      }`}
    >
      <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 1080 1920" preserveAspectRatio="none">
        <circle cx="880" cy="220" r="240" fill={accent} fillOpacity={light ? '0.07' : '0.09'} />
        <rect x="22" y="22" width="1036" height="1876" rx="30" fill="none" stroke={accent} strokeOpacity="0.65" strokeWidth="4" />
        <rect x="36" y="36" width="1008" height="1848" rx="22" fill="none" stroke={pal.borderTint} strokeOpacity="0.45" strokeWidth="2" />
      </svg>

      {editorConfig.logoPlacement !== 'bottom-center' && (
        <div className="relative z-10">
          <PosterLogoSlot
            logoSrc={logoSrc}
            churchName={churchName}
            config={editorConfig}
            baseSize={114}
            subtitleText={c.date}
            accentColor={accent}
            textColor={light ? '#06133D' : '#FFFFFF'}
            onLogoOffsetChange={onLogoOffsetChange}
          />
        </div>
      )}

      <PosterExecutiveHeader
        superTitle={dedupeEyebrowLabel(c.superTitle, churchName, 'DAILY DEVOTIONAL')}
        badgeText="MORNING MANNA • DAILY DEVOTIONAL"
        title={c.title}
        subtitle={c.subtitle}
        palette={pal}
        fontFamilyCss={fontHeading}
        titleFontSize={Math.round(px(62, 30) * autoLayout.headerScale)}
        subtitleFontSize={px(25, 15)}
        headlineStyleProps={getHeadlineStyleProps(editorConfig)}
      />

      {c.bibleQuote && (
        <div
          className={`relative z-10 rounded-3xl border-2 px-6 py-5 shadow-lg text-center space-y-1.5 overflow-hidden ${
            light
              ? 'bg-white/96 text-[#06133D]'
              : 'bg-[#081C54]/82 backdrop-blur-md text-white'
          }`}
          style={{ borderColor: light ? pal.primaryBright : accent }}
        >
          {c.bibleRef && (
            <p
              style={{ fontSize: px(16, 12), color: light ? pal.primaryBright : accent }}
              className="font-extrabold uppercase tracking-[0.22em]"
            >
              {c.bibleRef}
            </p>
          )}
          <p
            style={{ fontFamily: '"Cormorant Garamond", serif', fontSize: px(32, 20) }}
            className={`italic font-bold leading-snug ${light ? 'text-[#06133D]' : 'text-white'}`}
          >
            &ldquo;{c.bibleQuote.replace(/^["“]|["”]$/g, '')}&rdquo;
          </p>
        </div>
      )}

      <div
        className={`relative z-10 rounded-3xl border-2 p-5 shadow-lg flex items-center gap-5 ${
          light ? 'bg-white/95 text-[#06133D]' : 'bg-[#081C54]/85 backdrop-blur-md text-white'
        }`}
        style={{ borderColor: light ? pal.borderTint : accent }}
      >
        <FramedSpeakerPhoto
          src={c.speakerPhoto}
          alt={c.speakerName || 'Guest Speaker'}
          framing={editorConfig.speakerFraming}
          sizePx={computeAdaptivePhotoSize(235, editorConfig.speakerFraming, autoLayout, dimensions)}
          borderColor={accent}
          backdropGradient={pal.photoBackdrop}
          fallbackInitials={c.speakerName}
          onFramingChange={onFramingChange}
          onImageDrop={onImageDrop}
          onAutoRemoveBg={onAutoRemoveBg}
          removingBg={removingBg}
        />
        <div className="text-left">
          <p
            style={{ fontSize: px(14, 11), color: light ? pal.primaryBright : accent }}
            className="font-extrabold uppercase tracking-[0.2em]"
          >
            Guest Minister
          </p>
          <p
            style={{ fontFamily: fontHeading, fontSize: px(32, 20) }}
            className={`font-extrabold mt-0.5 ${light ? 'text-[#06133D]' : 'text-white'}`}
          >
            {c.speakerName}
          </p>
          <p
            style={{ fontSize: px(17, 13) }}
            className={`font-semibold mt-1 ${light ? 'text-slate-600' : 'text-[#C5CEDB]'}`}
          >
            {dedupeEyebrowLabel(c.superTitle, churchName, 'Morning Manna Speaker')}
          </p>
        </div>
      </div>

      {editorConfig.visibleSections.platform !== false && (c.date || c.time) && (
        <div className="relative z-10">
          <PosterEventDateSection date={c.date} time={c.time} platform={c.platform} palette={pal} fontSize={px(18, 13)} />
        </div>
      )}

      <div className="relative z-10">
        <CustomFieldChips c={c} px={px} accent={accent} />
      </div>

      {editorConfig.logoPlacement === 'bottom-center' && (
        <div className="relative z-10">
          <PosterLogoSlot
            logoSrc={logoSrc}
            churchName={churchName}
            config={editorConfig}
            baseSize={125}
            onLogoOffsetChange={onLogoOffsetChange}
          />
        </div>
      )}

      <div className="relative z-10">
        <PosterBrandFooter
          churchName={churchName}
          platform={c.platform}
          dateOrTime={[c.date, c.time].filter(Boolean).join(' • ')}
          accentColor="#F4C542"
          lightSurface={light}
          palette={pal}
          compact
        />
      </div>
    </div>
  );
};

/* 9. SABBATH SCHOOL LESSON DISCUSSION SANCTUARY SUITE (Two-Column Panel & Daily Leaders) */
export const LessonDiscussionLayout: React.FC<SpecialtyLayoutProps> = ({
  c,
  dimensions,
  editorConfig,
  autoLayout,
  logoSrc,
  churchName,
  onLogoOffsetChange,
}) => {
  const px = (b: number, m = 14) => computeScaledText(b, editorConfig, autoLayout, m);
  const pal = getThemePalette(editorConfig);
  const light = pal.light;
  const accent = pal.accent;
  const fontHeading = getFontFamilyCss(editorConfig.fontFamily);

  return (
    <div
      style={{
        width: dimensions.width,
        minHeight: editorConfig.autoResizePage === false ? dimensions.height : undefined,
        height: editorConfig.autoResizePage === false ? dimensions.height : 'auto',
        ...getBackgroundCss(editorConfig),
        padding: Math.round(24 * autoLayout.computedSpacingScale),
        color: pal.text,
      }}
      className={`relative overflow-hidden flex flex-col ${
        editorConfig.autoResizePage === false ? 'justify-between' : 'justify-start'
      } gap-2.5 select-none`}
    >
      {/* Cathedral Arch Architectural Frame */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 1080 1920" preserveAspectRatio="none">
        <path d="M0,195 Q540,35 1080,195" fill="none" stroke={pal.light ? pal.primaryBright : '#FFFFFF'} strokeOpacity={pal.light ? '0.35' : '0.72'} strokeWidth="8" />
        <rect x="22" y="22" width="1036" height="1876" rx="28" fill="none" stroke={pal.borderTint} strokeOpacity="0.5" strokeWidth="3.5" />
      </svg>

      {editorConfig.logoPlacement !== 'bottom-center' && (
        <div className="relative z-10 flex items-center justify-between gap-4 px-1">
          <PosterLogoSlot
            logoSrc={logoSrc}
            churchName={churchName}
            config={editorConfig}
            baseSize={112}
            subtitleText={c.date}
            accentColor={accent}
            textColor={light ? '#06133D' : '#FFFFFF'}
            onLogoOffsetChange={onLogoOffsetChange}
          />
          <div className="px-4 py-2 rounded-2xl bg-white/95 border-2 text-right shadow shrink-0" style={{ borderColor: pal.primaryBright }}>
            <p style={{ fontSize: px(13, 10), color: pal.primaryBright }} className="font-extrabold uppercase tracking-widest">
              Sabbath School Study
            </p>
            <p style={{ fontSize: px(17, 12), color: '#06133D' }} className="font-extrabold">
              {c.speakerName ? `Moderator: ${c.speakerName}` : 'Bible Study Hour'}
            </p>
          </div>
        </div>
      )}

      {/* Ribbon Banner + Title Card */}
      <div className="relative z-10 space-y-2">
        <PosterOrnateRibbon
          text={c.badgeText || 'Sabbath School Lesson Study'}
          subText={c.superTitle}
          palette={pal}
          variant="gold"
          fontSize={px(20, 13)}
        />
        <div
          className="rounded-3xl border-2 py-4 px-6 text-center shadow-xl text-white"
          style={{
            background: pal.bannerGradient,
            borderColor: '#F4C542',
          }}
        >
          <h1
            style={{
              fontFamily: fontHeading,
              fontSize: Math.round(px(54, 28) * autoLayout.headerScale),
              ...getHeadlineStyleProps(editorConfig),
            }}
            className="font-black uppercase leading-[1.04] drop-shadow-[0_3px_10px_rgba(0,0,0,0.4)]"
          >
            {c.title}
          </h1>
          {c.subtitle && (
            <p style={{ fontSize: px(22, 14), color: '#F4C542' }} className="font-bold italic mt-1">
              {c.subtitle}
            </p>
          )}
          {c.introText && (
            <p style={{ fontSize: px(17, 12) }} className="font-semibold text-[#EAF3FF] mt-1">
              {c.introText}
            </p>
          )}
        </div>
      </div>

      {/* Event Calendar Date Section */}
      {editorConfig.visibleSections.platform !== false && (c.date || c.time) && (
        <div className="relative z-10">
          <PosterEventDateSection date={c.date} time={c.time} platform={c.platform} palette={pal} fontSize={px(18, 13)} />
        </div>
      )}

      {/* Structured Two-Column Lesson Study Suite */}
      <div className="relative z-10 grid grid-cols-2 gap-3.5 items-start">
        {/* Left Card: Daily Discussion Leaders (Sun -> Fri) */}
        <div className="rounded-3xl bg-white/96 border-2 overflow-hidden shadow-xl text-[#06133D]" style={{ borderColor: pal.borderTint }}>
          <div className="px-4 py-2.5 text-white flex items-center justify-between" style={{ background: pal.bannerGradient }}>
            <span style={{ fontSize: px(20, 14), color: '#F4C542' }} className="font-extrabold uppercase tracking-wide">
              Daily Study Leaders
            </span>
            <BookOpen className="w-5 h-5 text-[#F4C542]" />
          </div>
          <div className="p-3.5 space-y-2">
            {c.secondaryLeaders.length > 0 ? (
              c.secondaryLeaders.map((sl, i) => (
                <div
                  key={i}
                  className="rounded-xl bg-slate-50 px-3.5 py-2 border flex items-center justify-between gap-2 text-left"
                  style={{ borderColor: pal.borderTint }}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-6 h-6 rounded-full text-white text-xs font-extrabold flex items-center justify-center shrink-0"
                      style={{ backgroundColor: pal.primaryBright }}
                    >
                      {i + 1}
                    </span>
                    <span style={{ fontSize: px(16, 12), color: pal.primaryBright }} className="font-extrabold">
                      {sl.label}
                    </span>
                  </div>
                  <span style={{ fontSize: px(16, 12) }} className="font-extrabold text-[#06133D] truncate">
                    {sl.value}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-sm font-semibold text-slate-600 p-2">Add daily discussion leaders in the form.</p>
            )}
          </div>
        </div>

        {/* Right Card: Discussion Panelists & Closing Items */}
        <div className="rounded-3xl bg-white/96 border-2 overflow-hidden shadow-xl text-[#06133D]" style={{ borderColor: pal.borderTint }}>
          <div className="px-4 py-2.5 text-white flex items-center justify-between" style={{ background: pal.bannerGradient }}>
            <span style={{ fontSize: px(20, 14), color: '#F4C542' }} className="font-extrabold uppercase tracking-wide">
              Discussion Panelists
            </span>
            <Users className="w-5 h-5 text-[#F4C542]" />
          </div>
          <div className="p-3.5 space-y-2">
            {c.scheduleRows.length > 0 ? (
              c.scheduleRows.map((p, i) => (
                <DraggableScheduleSection key={p.id ?? i} row={p}>
                  <div
                    className="rounded-xl bg-slate-50 px-3.5 py-2 border flex items-center gap-2.5 text-left"
                    style={{ borderColor: pal.borderTint }}
                  >
                    <span
                      className="w-6 h-6 rounded-full text-white text-xs font-extrabold flex items-center justify-center shrink-0"
                      style={{ backgroundColor: pal.primaryMid }}
                    >
                      {i + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p style={{ fontSize: px(17, 12), color: pal.primaryDeep }} className="font-extrabold truncate">
                        {p.title}
                      </p>
                      <p style={{ fontSize: px(14, 11), color: pal.primaryBright }} className="font-bold truncate">
                        {p.assignee}
                      </p>
                    </div>
                  </div>
                </DraggableScheduleSection>
              ))
            ) : (
              <p className="text-sm font-semibold text-slate-600 p-2">Add panel contributors in the form.</p>
            )}

            {c.footerNote && (
              <div className="mt-2 rounded-xl bg-amber-50 border border-amber-300 px-3 py-2 text-left">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-amber-800">
                  Quiz &amp; Benediction
                </p>
                <p style={{ fontSize: px(15, 11) }} className="font-bold text-[#06133D]">
                  {c.footerNote}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      <CustomFieldChips c={c} px={px} accent={accent} />

      <div className="relative z-10">
        <PosterOrnateRibbon
          text="Search the Scriptures • All Are Welcome"
          palette={pal}
          variant="gold"
          fontSize={px(20, 13)}
        />
      </div>

      {editorConfig.logoPlacement === 'bottom-center' && (
        <div className="relative z-10">
          <PosterLogoSlot
            logoSrc={logoSrc}
            churchName={churchName}
            config={editorConfig}
            baseSize={135}
            onLogoOffsetChange={onLogoOffsetChange}
          />
        </div>
      )}

      <div className="relative z-10">
        <PosterBrandFooter
          churchName={churchName}
          platform={c.platform}
          dateOrTime={[c.date, c.time].filter(Boolean).join(' • ')}
          accentColor="#F4C542"
          lightSurface={light}
          palette={pal}
          compact
        />
      </div>
    </div>
  );
};

/* 10. PERFORMANCE & TIKTOK OUTREACH CHART REPORT */
export const PerformanceReportLayout: React.FC<SpecialtyLayoutProps> = ({
  c,
  dimensions,
  editorConfig,
  autoLayout,
  logoSrc,
  churchName,
  onLogoOffsetChange,
}) => {
  const px = (b: number, m = 15) => computeScaledText(b, editorConfig, autoLayout, m);
  const pal = getThemePalette(editorConfig);
  const accent = pal.accent;
  const fontHeading = getFontFamilyCss(editorConfig.fontFamily);
  const isNarrow = dimensions.width < 1200;

  // Parse metric numerics cleanly to render a real proportional visual chart
  const parsedMetrics = c.metrics.map((m) => {
    const num = Number(String(m.value).replace(/[^0-9.]/g, '')) || 0;
    return { ...m, numeric: num };
  });
  const maxLogVal = Math.max(1, ...parsedMetrics.map((m) => Math.log10(m.numeric + 1)));

  return (
    <div
      style={{
        width: dimensions.width,
        minHeight: editorConfig.autoResizePage === false ? dimensions.height : undefined,
        height: editorConfig.autoResizePage === false ? dimensions.height : 'auto',
        ...getBackgroundCss(editorConfig),
        padding: Math.round(26 * autoLayout.computedSpacingScale),
        color: pal.text,
      }}
      className={`relative overflow-hidden flex flex-col ${
        editorConfig.autoResizePage === false ? 'justify-between' : 'justify-start'
      } gap-2.5 select-none`}
    >
      {/* Chart Top Header with Official Logo + SEVENTH DAY FELLOWSHIP */}
      {editorConfig.logoPlacement !== 'bottom-center' && (
        <div className="border-b pb-2.5" style={{ borderColor: pal.light ? pal.borderTint : 'rgba(255,255,255,0.2)' }}>
          <PosterLogoSlot
            logoSrc={logoSrc}
            churchName={churchName}
            config={editorConfig}
            baseSize={108}
            subtitleText="OFFICIAL DIGITAL EVANGELISM & OUTREACH REPORT"
            accentColor={accent}
            textColor={pal.text}
            onLogoOffsetChange={onLogoOffsetChange}
          />
        </div>
      )}

      <div
        className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border-2 px-6 py-4 shadow-xl text-white"
        style={{ background: pal.bannerGradient, borderColor: '#F4C542' }}
      >
        <div className="text-left">
          <div
            className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-[#F4C542] text-[#06133D] font-extrabold mb-1.5"
            style={{ fontSize: px(15, 11) }}
          >
            <TrendingUp className="w-4 h-4" />
            <span>VERIFIED OUTREACH METRICS CHART</span>
          </div>
          <h1
            style={{
              fontFamily: fontHeading,
              fontSize: Math.round(px(52, 28) * autoLayout.headerScale),
              ...getHeadlineStyleProps(editorConfig),
            }}
            className="font-black uppercase leading-[1.03] drop-shadow-[0_3px_10px_rgba(0,0,0,0.4)]"
          >
            {c.title}
          </h1>
          <p style={{ fontSize: px(22, 14), color: '#F4C542' }} className="font-bold mt-0.5">
            {c.subtitle} • {c.date}
          </p>
        </div>

        <div className="px-5 py-3 rounded-2xl bg-[#06133D]/85 border-2 border-[#F4C542] text-left shrink-0 shadow">
          <p
            style={{ fontSize: px(16, 12), color: '#25F4EE' }}
            className="inline-flex items-center gap-2 font-extrabold uppercase tracking-wider"
          >
            <BrandTikTokIcon size={18} badge />
            TikTok Live Host
          </p>
          <p style={{ fontSize: px(17, 13), color: '#F4C542' }} className="font-extrabold mt-0.5">
            {(churchName || 'SEVENTH DAY FELLOWSHIP').toUpperCase()}
          </p>
        </div>
      </div>

      {/* KPI Metric Cards */}
      <div className={`grid gap-4 ${isNarrow ? 'grid-cols-2' : 'grid-cols-4'}`}>
        {c.metrics.map((m, i) => (
          <DraggablePosterBlock
            key={i}
            blockId={`poster-metric-${i}`}
            label="Drag poster statistic to reposition"
            className="w-full"
          >
            <div
              className="rounded-2xl bg-white/96 text-[#06133D] p-5 border-2 shadow-lg text-center"
              style={{ borderColor: pal.borderTint }}
            >
              <p
                style={{ fontSize: px(44, 24), color: pal.primaryBright }}
                className="font-extrabold leading-none"
              >
                {m.value}
              </p>
              <p
                style={{ fontSize: px(15, 11), color: pal.primaryDeep }}
                className="font-extrabold uppercase tracking-wider mt-2"
              >
                {m.label}
              </p>
            </div>
          </DraggablePosterBlock>
        ))}
      </div>

      {/* Visual Outreach Engagement Bar Chart */}
      {parsedMetrics.length > 0 && (
        <div
          className="rounded-3xl border-2 p-6 shadow-xl space-y-3 bg-white/96 text-[#06133D]"
          style={{ borderColor: pal.borderTint }}
        >
          <div className="flex items-center justify-between gap-2 border-b pb-2" style={{ borderColor: pal.borderTint }}>
            <span style={{ fontSize: px(18, 13), color: pal.primaryDeep }} className="font-extrabold uppercase tracking-wider">
              Ministry Reach &amp; Engagement Distribution
            </span>
            <span style={{ fontSize: px(14, 11), color: pal.primaryBright }} className="font-bold uppercase">
              {(churchName || 'SEVENTH DAY FELLOWSHIP').toUpperCase()}
            </span>
          </div>
          <div className="space-y-2.5">
            {parsedMetrics.slice(0, 6).map((m, idx) => {
              const pct = Math.max(18, Math.min(100, Math.round((Math.log10(m.numeric + 1) / maxLogVal) * 100)));
              const barBg =
                idx % 3 === 0
                  ? `linear-gradient(90deg, ${pal.primaryBright}, #25F4EE)`
                  : idx % 3 === 1
                  ? `linear-gradient(90deg, ${pal.primaryMid}, #F4C542)`
                  : `linear-gradient(90deg, ${pal.primaryDeep}, ${pal.primaryBright})`;
              return (
                <div key={idx} className="grid grid-cols-12 items-center gap-3 text-left">
                  <span style={{ fontSize: px(15, 11) }} className="col-span-4 font-extrabold text-[#06133D] truncate">
                    {m.label}
                  </span>
                  <div className="col-span-6 h-5 rounded-full bg-slate-200/90 overflow-hidden p-0.5">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${pct}%`, background: barBg }}
                    />
                  </div>
                  <span style={{ fontSize: px(16, 12), color: pal.primaryBright }} className="col-span-2 text-right font-extrabold">
                    {m.value}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {c.introText && (
        <div
          className="rounded-2xl border px-6 py-4 text-left"
          style={{
            backgroundColor: pal.light ? 'rgba(255,255,255,0.92)' : 'rgba(255,255,255,0.12)',
            borderColor: pal.light ? pal.borderTint : 'rgba(255,255,255,0.25)',
            color: pal.text,
          }}
        >
          <p style={{ fontSize: px(20, 14) }} className="font-medium leading-relaxed">
            {c.introText}
          </p>
        </div>
      )}

      <CustomFieldChips c={c} px={px} accent={accent} />

      {editorConfig.logoPlacement === 'bottom-center' && (
        <PosterLogoSlot
          logoSrc={logoSrc}
          churchName={churchName}
          config={editorConfig}
          baseSize={120}
          onLogoOffsetChange={onLogoOffsetChange}
        />
      )}

      <PosterBrandFooter
        churchName={churchName}
        platform={c.platform}
        footerNote={c.footerNote}
        accentColor={accent}
        lightSurface={pal.light}
        palette={pal}
      />
    </div>
  );
};

/* 10B. SABBATH SCHOOL PROGRAMME RIBBON (Multi-Format & Color-Adaptive) */
export const SabbathSchoolRibbonLayout: React.FC<SpecialtyLayoutProps> = ({
  c,
  dimensions,
  editorConfig,
  autoLayout,
  logoSrc,
  churchName,
  onLogoOffsetChange,
}) => {
  const px = (b: number, m = 14) => computeScaledText(b, editorConfig, autoLayout, m);
  const pal = getThemePalette(editorConfig);
  const light = pal.light;
  const accent = pal.accent;
  const fontHeading = getFontFamilyCss(editorConfig.fontFamily);
  const isWide = dimensions.width > dimensions.height * 1.1;

  return (
    <div
      style={{
        width: dimensions.width,
        minHeight: editorConfig.autoResizePage === false ? dimensions.height : undefined,
        height: editorConfig.autoResizePage === false ? dimensions.height : 'auto',
        ...getBackgroundCss(editorConfig),
        padding: Math.round(24 * autoLayout.computedSpacingScale),
      }}
      className={`relative overflow-hidden flex flex-col ${
        editorConfig.autoResizePage === false ? 'justify-between' : 'justify-start'
      } gap-2.5 select-none ${
        light ? 'text-[#06133D]' : 'text-white'
      }`}
    >
      {editorConfig.logoPlacement !== 'bottom-center' && (
        <div className="relative z-10 flex items-center justify-between gap-4">
          <PosterLogoSlot
            logoSrc={logoSrc}
            churchName={churchName}
            config={editorConfig}
            baseSize={114}
            subtitleText={[c.date, c.time].filter(Boolean).join(' • ')}
            accentColor={accent}
            textColor={light ? '#06133D' : '#FFFFFF'}
            onLogoOffsetChange={onLogoOffsetChange}
          />
          <span
            className="px-4 py-1.5 rounded-full bg-[#F4C542] text-[#06133D] font-extrabold uppercase tracking-widest shadow shrink-0"
            style={{ fontSize: px(15, 11) }}
          >
            ✦ Sabbath School
          </span>
        </div>
      )}

      {/* Executive Ribbon Banner */}
      <div
        className="relative z-10 rounded-3xl text-white px-6 py-4 border-2 shadow-2xl flex flex-wrap items-center justify-between gap-4"
        style={{ background: pal.bannerGradient, borderColor: '#F4C542' }}
      >
        <div className="text-left flex-1 min-w-0">
          <h1
            style={{
              fontFamily: fontHeading,
              fontSize: Math.round(px(58, 30) * autoLayout.headerScale),
              ...getHeadlineStyleProps(editorConfig),
            }}
            className="font-black uppercase leading-[1.03] drop-shadow-[0_3px_10px_rgba(0,0,0,0.4)]"
          >
            {c.title}
          </h1>
          <p
            style={{
              fontFamily: '"Cormorant Garamond", serif',
              fontSize: px(25, 16),
              color: '#FDE68A',
            }}
            className="italic font-bold mt-1"
          >
            {c.subtitle}
          </p>
        </div>
        {c.speakerName && (
          <div className="px-5 py-3 rounded-2xl bg-white/15 border-2 border-[#F4C542]/70 text-left shrink-0">
            <p style={{ fontSize: px(13, 11), color: '#F4C542' }} className="font-extrabold uppercase tracking-wider">
              Programme Lead / Speaker
            </p>
            <p style={{ fontSize: px(22, 15) }} className="font-extrabold text-white">
              {c.speakerName}
            </p>
          </div>
        )}
      </div>

      {/* Ribbon Cards Grid */}
      <div className={`grid gap-3.5 ${isWide ? 'grid-cols-2' : 'grid-cols-1'}`}>
        {c.scheduleRows.map((row, idx) => (
          <DraggableScheduleSection key={row.id ?? idx} row={row}>
            <div
              className="rounded-2xl bg-white/95 text-[#06133D] border-2 shadow-lg overflow-hidden text-left"
              style={{ borderColor: pal.borderTint }}
            >
              <div className="px-5 py-2.5 text-white flex items-center justify-between gap-2" style={{ backgroundColor: pal.primaryMid }}>
                <span style={{ fontSize: px(20, 14), color: '#F4C542' }} className="font-extrabold uppercase">
                  {idx + 1}. {row.title}
                </span>
                {row.time && (
                  <span style={{ fontSize: px(15, 12) }} className="px-3 py-0.5 rounded-full bg-white/15 font-bold">
                    {row.time}
                  </span>
                )}
              </div>
              <div className="p-4 space-y-1.5">
                {row.subtitle && (
                  <p style={{ fontSize: px(18, 13), color: pal.primaryBright }} className="font-extrabold">
                    {row.subtitle}
                  </p>
                )}
                {row.subItems && row.subItems.length > 0 ? (
                  <ul className="space-y-1">
                    {row.subItems.map((sub, sIdx) => (
                      <li key={sIdx} style={{ fontSize: px(16, 12) }} className="font-semibold flex items-start gap-2">
                        <span style={{ color: pal.primaryBright }} className="font-extrabold">•</span>
                        <span>{sub}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p style={{ fontSize: px(17, 13) }} className="font-bold">
                    {row.assignee}
                  </p>
                )}
              </div>
            </div>
          </DraggableScheduleSection>
        ))}
      </div>

      <CustomFieldChips c={c} px={px} accent={accent} />

      {editorConfig.logoPlacement === 'bottom-center' && (
        <PosterLogoSlot
          logoSrc={logoSrc}
          churchName={churchName}
          config={editorConfig}
          baseSize={130}
          onLogoOffsetChange={onLogoOffsetChange}
        />
      )}

      <PosterBrandFooter
        churchName={churchName}
        platform={c.platform}
        dateOrTime={[c.date, c.time].filter(Boolean).join(' • ')}
        footerNote={c.bibleQuote || c.footerNote}
        accentColor="#F4C542"
        lightSurface={light}
        palette={pal}
      />
    </div>
  );
};

/* 11. TIKTOK LIVE BROADCAST PROMO (Neon Sanctuary Story) */
export const TikTokLiveNeonLayout: React.FC<SpecialtyLayoutProps> = ({
  c,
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
  const px = (b: number, m = 15) => computeScaledText(b, editorConfig, autoLayout, m);
  const pal = getThemePalette(editorConfig);
  const light = pal.light;
  const accent = pal.accent;
  const fontHeading = getFontFamilyCss(editorConfig.fontFamily);

  return (
    <div
      style={{
        width: dimensions.width,
        minHeight: editorConfig.autoResizePage === false ? dimensions.height : undefined,
        height: editorConfig.autoResizePage === false ? dimensions.height : 'auto',
        ...getBackgroundCss(editorConfig),
        padding: Math.round(24 * autoLayout.computedSpacingScale),
      }}
      className={`relative overflow-hidden flex flex-col ${
        editorConfig.autoResizePage === false ? 'justify-between' : 'justify-start'
      } gap-2.5 select-none ${
        light ? 'text-[#06133D]' : 'text-white'
      }`}
    >
      <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 1080 1920" preserveAspectRatio="none">
        <circle cx="540" cy="460" r="370" fill="none" stroke="#25F4EE" strokeOpacity="0.28" strokeWidth="4" />
        <circle cx="540" cy="460" r="410" fill="none" stroke="#FE2C55" strokeOpacity="0.22" strokeWidth="3" />
        <rect x="24" y="24" width="1032" height="1872" rx="34" fill="none" stroke={accent} strokeOpacity="0.62" strokeWidth="4" />
        <rect x="38" y="38" width="1004" height="1844" rx="26" fill="none" stroke="#25F4EE" strokeOpacity="0.32" strokeWidth="2" />
      </svg>

      {editorConfig.logoPlacement !== 'bottom-center' && (
        <div className="relative z-10 flex items-center justify-between gap-3">
          <PosterLogoSlot
            logoSrc={logoSrc}
            churchName={churchName}
            config={editorConfig}
            baseSize={114}
            onLogoOffsetChange={onLogoOffsetChange}
          />
          <span
            className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-[#FE2C55] text-white font-extrabold uppercase tracking-widest shadow-lg shrink-0"
            style={{ fontSize: px(16, 12) }}
          >
            <span className="w-2.5 h-2.5 rounded-full bg-white" />
            LIVE BROADCAST
          </span>
        </div>
      )}

      {/* LIVE Broadcast Badge */}
      <div className="relative z-10 flex items-center justify-center gap-3">
        <span
          className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-[#071B57] border-2 border-[#25F4EE] text-[#25F4EE] font-extrabold shadow"
          style={{ fontSize: px(18, 13) }}
        >
          <BrandTikTokIcon size={18} badge />
          @SeventhDayFellowship
        </span>
      </div>

      {/* Prominent Glowing Portrait */}
      <div className="relative z-10 flex flex-col items-center gap-3 py-1">
        <FramedSpeakerPhoto
          src={c.speakerPhoto}
          alt={c.speakerName || 'Guest Minister'}
          framing={editorConfig.speakerFraming}
          sizePx={computeAdaptivePhotoSize(390, editorConfig.speakerFraming, autoLayout, dimensions)}
          borderColor={accent}
          backdropGradient={pal.photoBackdrop}
          fallbackInitials={c.speakerName}
          onFramingChange={onFramingChange}
          onImageDrop={onImageDrop}
          onAutoRemoveBg={onAutoRemoveBg}
          removingBg={removingBg}
        />
        {c.speakerName && (
          <div
            className="px-8 py-2.5 rounded-full border-2 border-[#F4C542] shadow-xl text-white"
            style={{ background: pal.bannerGradient }}
          >
            <p style={{ fontSize: px(28, 17) }} className="font-extrabold">
              {c.speakerName}
            </p>
          </div>
        )}
      </div>

      {/* Main Title & Theme */}
      <div className="relative z-10 text-center space-y-2">
        <p style={{ fontSize: px(19, 13), color: accent }} className="font-extrabold uppercase tracking-[0.22em]">
          {c.superTitle}
        </p>
        <h1
          style={{
            fontFamily: fontHeading,
            fontSize: Math.round(px(64, 32) * autoLayout.headerScale),
            ...getHeadlineStyleProps(editorConfig),
          }}
          className="font-extrabold leading-tight uppercase"
        >
          {c.title}
        </h1>
        {c.subtitle && (
          <p
            style={{ fontSize: px(27, 16), color: light ? '#0754C8' : '#EAF3FF' }}
            className="font-bold"
          >
            {c.subtitle}
          </p>
        )}
      </div>

      {editorConfig.visibleSections.platform !== false && (c.date || c.time) && (
        <div className="relative z-10">
          <PosterEventDateSection date={c.date} time={c.time} platform={c.platform} palette={pal} fontSize={px(18, 13)} />
        </div>
      )}

      {c.bibleQuote && (
        <div
          className={`relative z-10 rounded-3xl border-2 px-6 py-4 text-center ${
            light
              ? 'bg-white/95 border-[#0754C8]/40 text-[#06133D] shadow'
              : 'bg-white/10 backdrop-blur-xs border-[#F4C542]/70 text-white shadow-lg'
          }`}
        >
          {c.bibleRef && (
            <p style={{ fontSize: px(18, 13), color: accent }} className="font-extrabold uppercase tracking-wider mb-1">
              {c.bibleRef}
            </p>
          )}
          <p style={{ fontFamily: '"Cormorant Garamond", serif', fontSize: px(30, 18) }} className="italic font-semibold">
            {c.bibleQuote}
          </p>
        </div>
      )}

      {c.scheduleRows.length > 0 && (
        <div className="relative z-10 grid grid-cols-2 gap-2.5">
          {c.scheduleRows.map((row, idx) => (
            <DraggableScheduleSection key={row.id ?? idx} row={row}>
              <div className="rounded-2xl bg-white/95 text-[#06133D] px-4 py-2.5 border text-left" style={{ borderColor: pal.borderTint }}>
                <p style={{ fontSize: px(17, 12), color: pal.primaryBright }} className="font-extrabold truncate">
                  {idx + 1}. {row.title}
                </p>
                <p style={{ fontSize: px(15, 11) }} className="font-bold text-[#06133D] truncate">
                  {row.assignee}
                </p>
              </div>
            </DraggableScheduleSection>
          ))}
        </div>
      )}

      <div className="relative z-10">
        <CustomFieldChips c={c} px={px} accent={accent} />
      </div>

      {editorConfig.logoPlacement === 'bottom-center' && (
        <div className="relative z-10">
          <PosterLogoSlot
            logoSrc={logoSrc}
            churchName={churchName}
            config={editorConfig}
            baseSize={135}
            onLogoOffsetChange={onLogoOffsetChange}
          />
        </div>
      )}

      <div className="relative z-10">
        <PosterBrandFooter
          churchName={churchName}
          platform={c.platform}
          dateOrTime={[c.date, c.time].filter(Boolean).join(' • ')}
          accentColor="#F4C542"
          lightSurface={light}
          palette={pal}
          compact
        />
      </div>
    </div>
  );
};

/* 12. INSTAGRAM EDITORIAL SCRIPTURE / ANNOUNCEMENT CARD */
export const IgEditorialQuoteLayout: React.FC<SpecialtyLayoutProps> = ({
  c,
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
  const px = (b: number, m = 14) => computeScaledText(b, editorConfig, autoLayout, m);
  const pal = getThemePalette(editorConfig);
  const light = pal.light;
  const accent = pal.accent;
  const fontHeading = getFontFamilyCss(editorConfig.fontFamily);

  return (
    <div
      style={{
        width: dimensions.width,
        minHeight: editorConfig.autoResizePage === false ? dimensions.height : undefined,
        height: editorConfig.autoResizePage === false ? dimensions.height : 'auto',
        ...getBackgroundCss(editorConfig),
        padding: Math.round(24 * autoLayout.computedSpacingScale),
      }}
      className={`relative overflow-hidden flex flex-col ${
        editorConfig.autoResizePage === false ? 'justify-between' : 'justify-start'
      } gap-2.5 select-none ${
        light ? 'text-[#06133D]' : 'text-white'
      }`}
    >
      {/* Swiss Architectural Double Frame */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 1080 1350" preserveAspectRatio="none">
        <rect x="24" y="24" width="1032" height="1302" fill="none" stroke={light ? pal.primaryMid : '#F4C542'} strokeOpacity={light ? '0.9' : '0.65'} strokeWidth="4" />
        <rect x="38" y="38" width="1004" height="1274" fill="none" stroke={pal.borderTint} strokeOpacity={light ? '1' : '0.45'} strokeWidth="2" />
      </svg>

      {editorConfig.logoPlacement !== 'bottom-center' && (
        <div className="relative z-10 border-b border-current/15 pb-2.5">
          <PosterLogoSlot
            logoSrc={logoSrc}
            churchName={churchName}
            config={editorConfig}
            baseSize={108}
            subtitleText={c.date}
            accentColor={accent}
            textColor={light ? '#06133D' : '#FFFFFF'}
            onLogoOffsetChange={onLogoOffsetChange}
          />
        </div>
      )}

      <PosterExecutiveHeader
        superTitle={c.superTitle}
        badgeText={c.badgeText || 'SABBATH ANNOUNCEMENT'}
        title={c.title}
        subtitle={c.subtitle}
        palette={pal}
        fontFamilyCss={fontHeading}
        titleFontSize={Math.round(px(58, 28) * autoLayout.headerScale)}
        subtitleFontSize={px(24, 15)}
        headlineStyleProps={getHeadlineStyleProps(editorConfig)}
      />

      {/* Editorial Quote Block */}
      {c.bibleQuote && (
        <div className="relative z-10 rounded-3xl bg-white border-2 p-6 shadow-md text-center space-y-2" style={{ borderColor: pal.borderTint }}>
          <span style={{ fontFamily: 'Georgia, serif', fontSize: px(56, 30), color: accent }} className="block leading-none -mb-3">
            &ldquo;
          </span>
          <p
            style={{ fontFamily: '"Cormorant Garamond", serif', fontSize: px(33, 20) }}
            className="italic font-bold text-[#06133D] leading-snug"
          >
            {c.bibleQuote}
          </p>
          {c.bibleRef && (
            <p style={{ fontSize: px(19, 13), color: accent }} className="font-extrabold uppercase tracking-widest pt-1">
              — {c.bibleRef} —
            </p>
          )}
        </div>
      )}

      {/* Announcement / Story Cards if present */}
      {c.cards.length > 0 && (
        <div className="relative z-10 space-y-2.5">
          {c.cards.map((card, i) => (
            <DraggablePosterBlock
              key={i}
              blockId={`poster-card-${i}`}
              label="Drag poster card to reposition"
              className="w-full"
            >
              <div className="rounded-2xl bg-white border-2 p-3.5 shadow-xs text-left flex items-start gap-3" style={{ borderColor: pal.borderTint }}>
                <div className="w-9 h-9 rounded-full text-white font-extrabold flex items-center justify-center shrink-0" style={{ backgroundColor: pal.primaryBright }}>
                  {i + 1}
                </div>
                <div className="min-w-0 flex-1">
                  <p style={{ fontSize: px(20, 14), color: pal.primaryMid }} className="font-extrabold">
                    {card.title}
                  </p>
                  <p style={{ fontSize: px(17, 13) }} className="text-slate-700 font-medium mt-0.5 leading-snug">
                    {card.description}
                  </p>
                </div>
              </div>
            </DraggablePosterBlock>
          ))}
        </div>
      )}

      {/* Speaker Strip if present */}
      {(c.speakerName || c.speakerPhoto) && (
        <div className="relative z-10 rounded-2xl bg-[#EAF3FF] border-2 border-[#0754C8]/25 p-3.5 flex items-center gap-4">
          <FramedSpeakerPhoto
            src={c.speakerPhoto}
            alt={c.speakerName || 'Speaker'}
            framing={editorConfig.speakerFraming}
            sizePx={computeAdaptivePhotoSize(165, editorConfig.speakerFraming, autoLayout, dimensions)}
            borderColor={accent}
            backdropGradient={pal.photoBackdrop}
            fallbackInitials={c.speakerName}
            onFramingChange={onFramingChange}
            onImageDrop={onImageDrop}
            onAutoRemoveBg={onAutoRemoveBg}
            removingBg={removingBg}
          />
          <div className="text-left">
            <p style={{ fontSize: px(15, 11), color: accent }} className="font-extrabold uppercase tracking-widest">
              Featured Servant
            </p>
            <p style={{ fontFamily: fontHeading, fontSize: px(28, 17) }} className="font-extrabold text-[#06133D]">
              {c.speakerName}
            </p>
          </div>
        </div>
      )}

      <div className="relative z-10">
        <CustomFieldChips c={c} px={px} accent={accent} />
      </div>

      {editorConfig.logoPlacement === 'bottom-center' && (
        <div className="relative z-10">
          <PosterLogoSlot
            logoSrc={logoSrc}
            churchName={churchName}
            config={editorConfig}
            baseSize={115}
            onLogoOffsetChange={onLogoOffsetChange}
          />
        </div>
      )}

      <div className="relative z-10">
        <PosterBrandFooter
          churchName={churchName}
          platform={c.platform}
          dateOrTime={[c.date, c.time].filter(Boolean).join(' • ')}
          accentColor={accent}
          lightSurface={light}
          palette={pal}
          compact
        />
      </div>
    </div>
  );
};

/* 13. YOUTH NIGHT & VESPERS DIAGONAL MODERN FLYER */
export const YouthVespersSplitLayout: React.FC<SpecialtyLayoutProps> = ({
  c,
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
  const px = (b: number, m = 14) => computeScaledText(b, editorConfig, autoLayout, m);
  const pal = getThemePalette(editorConfig);
  const accent = pal.accent;

  return (
    <div
      style={{
        width: dimensions.width,
        minHeight: editorConfig.autoResizePage === false ? dimensions.height : undefined,
        height: editorConfig.autoResizePage === false ? dimensions.height : 'auto',
        ...getBackgroundCss(editorConfig),
        padding: Math.round(24 * autoLayout.computedSpacingScale),
        color: pal.text,
      }}
      className={`relative overflow-hidden flex flex-col ${
        editorConfig.autoResizePage === false ? 'justify-between' : 'justify-start'
      } gap-2.5 select-none`}
    >
      <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 1080 1350" preserveAspectRatio="none">
        <polygon points="0,0 1080,0 1080,310 0,490" fill={pal.primaryDeep} fillOpacity={pal.light ? '0.14' : '0.68'} />
        <polygon points="0,490 1080,310 1080,340 0,520" fill="#F4C542" />
        <rect x="22" y="22" width="1036" height="1306" rx="30" fill="none" stroke={accent} strokeOpacity="0.65" strokeWidth="4" />
        <rect x="36" y="36" width="1008" height="1278" rx="22" fill="none" stroke={pal.borderTint} strokeOpacity="0.4" strokeWidth="2" />
      </svg>

      {editorConfig.logoPlacement !== 'bottom-center' && (
        <div className="relative z-10">
          <PosterLogoSlot
            logoSrc={logoSrc}
            churchName={churchName}
            config={editorConfig}
            baseSize={112}
            accentColor={accent}
            textColor={pal.text}
            onLogoOffsetChange={onLogoOffsetChange}
          />
        </div>
      )}

      <div className="relative z-10 grid grid-cols-12 gap-4 items-center">
        <div className="col-span-7 text-left space-y-2">
          <span className="inline-block px-4 py-1 rounded-full bg-[#F4C542] text-[#06133D] font-extrabold uppercase tracking-wider" style={{ fontSize: px(15, 12) }}>
            ✦ YOUTH &amp; VESPERS EDITION ✦
          </span>
          <h1
            style={{
              fontFamily: getFontFamilyCss(editorConfig.fontFamily),
              fontSize: Math.round(px(58, 28) * autoLayout.headerScale),
              color: pal.text,
              ...getHeadlineStyleProps(editorConfig),
            }}
            className="font-black uppercase leading-[1.0] drop-shadow-[0_3px_12px_rgba(0,0,0,0.45)]"
          >
            {c.title}
          </h1>
          <p style={{ fontSize: px(23, 15), color: accent }} className="font-bold">
            {c.subtitle}
          </p>
        </div>
        <div className="col-span-5 flex justify-center">
          <FramedSpeakerPhoto
            src={c.speakerPhoto}
            alt={c.speakerName || 'Guest'}
            framing={editorConfig.speakerFraming}
            sizePx={computeAdaptivePhotoSize(270, editorConfig.speakerFraming, autoLayout, dimensions)}
            borderColor={accent}
            backdropGradient={pal.photoBackdrop}
            fallbackInitials={c.speakerName}
            onFramingChange={onFramingChange}
            onImageDrop={onImageDrop}
            onAutoRemoveBg={onAutoRemoveBg}
            removingBg={removingBg}
          />
        </div>
      </div>

      {editorConfig.visibleSections.platform !== false && (c.date || c.time) && (
        <div className="relative z-10">
          <PosterEventDateSection date={c.date} time={c.time} platform={c.platform} palette={pal} fontSize={px(18, 13)} />
        </div>
      )}

      {c.introText && (
        <div className="relative z-10 rounded-2xl bg-white/95 text-[#06133D] px-5 py-3.5 text-left border-l-8 border-[#F4C542] shadow-xl">
          <p style={{ fontSize: px(19, 14) }} className="font-semibold leading-snug">
            {c.introText}
          </p>
        </div>
      )}

      {c.highlights.length > 0 && (
        <div className="relative z-10 grid grid-cols-1 gap-2">
          {c.highlights.map((hl, i) => (
            <DraggablePosterBlock
              key={i}
              blockId={`poster-highlight-${i}`}
              label="Drag poster highlight to reposition"
              className="w-full"
            >
              <div
                className="rounded-xl border px-4 py-2.5 flex items-center gap-3 text-left text-white shadow"
                style={{ backgroundColor: pal.primaryMid, borderColor: `${pal.borderTint}75` }}
              >
                <span className="w-7 h-7 rounded-full bg-[#F4C542] text-[#06133D] font-extrabold text-sm flex items-center justify-center shrink-0">
                  {i + 1}
                </span>
                <span style={{ fontSize: px(18, 13) }} className="font-bold">
                  {hl}
                </span>
              </div>
            </DraggablePosterBlock>
          ))}
        </div>
      )}

      <div className="relative z-10">
        <CustomFieldChips c={c} px={px} accent={accent} />
      </div>

      {editorConfig.logoPlacement === 'bottom-center' && (
        <div className="relative z-10">
          <PosterLogoSlot
            logoSrc={logoSrc}
            churchName={churchName}
            config={editorConfig}
            baseSize={120}
            onLogoOffsetChange={onLogoOffsetChange}
          />
        </div>
      )}

      <div className="relative z-10">
        <PosterBrandFooter
          churchName={churchName}
          platform={c.platform}
          dateOrTime={[c.date, c.time].filter(Boolean).join(' • ')}
          accentColor={accent}
          lightSurface={pal.light}
          palette={pal}
          compact
        />
      </div>
    </div>
  );
};

/* 14. CHOIR & WORSHIP CONCERT SPOTLIGHT */
export const ChoirWorshipSpotlightLayout: React.FC<SpecialtyLayoutProps> = ({
  c,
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
  const px = (b: number, m = 14) => computeScaledText(b, editorConfig, autoLayout, m);
  const pal = getThemePalette(editorConfig);
  const light = pal.light;
  const accent = pal.accent;
  const fontHeading = getFontFamilyCss(editorConfig.fontFamily);

  return (
    <div
      style={{
        width: dimensions.width,
        minHeight: editorConfig.autoResizePage === false ? dimensions.height : undefined,
        height: editorConfig.autoResizePage === false ? dimensions.height : 'auto',
        ...getBackgroundCss(editorConfig),
        padding: Math.round(24 * autoLayout.computedSpacingScale),
      }}
      className={`relative overflow-hidden flex flex-col ${
        editorConfig.autoResizePage === false ? 'justify-between' : 'justify-start'
      } gap-2.5 select-none ${
        light ? 'text-[#06133D]' : 'text-white'
      }`}
    >
      <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 1080 1920" preserveAspectRatio="none">
        <circle cx="540" cy="480" r="340" fill="#F4C542" fillOpacity="0.1" />
        <path d="M0,1520 Q340,1410 680,1520 T1080,1470" fill="none" stroke="#F4C542" strokeOpacity="0.32" strokeWidth="4" />
        <path d="M0,1550 Q340,1440 680,1550 T1080,1500" fill="none" stroke="#F4C542" strokeOpacity="0.24" strokeWidth="2.5" />
        <rect x="22" y="22" width="1036" height="1876" rx="34" fill="none" stroke="#F4C542" strokeOpacity="0.55" strokeWidth="3.5" />
      </svg>

      {editorConfig.logoPlacement !== 'bottom-center' && (
        <div className="relative z-10 flex items-center justify-between gap-4">
          <PosterLogoSlot
            logoSrc={logoSrc}
            churchName={churchName}
            config={editorConfig}
            baseSize={110}
            onLogoOffsetChange={onLogoOffsetChange}
          />
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#F4C542] text-[#06133D] font-extrabold text-sm uppercase tracking-widest shadow shrink-0">
            <Music className="w-4 h-4" />
            Sacred Music
          </span>
        </div>
      )}

      <PosterExecutiveHeader
        superTitle={c.superTitle}
        badgeText="SACRED PRAISE & WORSHIP"
        title={c.title}
        subtitle={c.subtitle}
        palette={pal}
        fontFamilyCss={fontHeading}
        titleFontSize={Math.round(px(56, 28) * autoLayout.headerScale)}
        subtitleFontSize={px(24, 15)}
        headlineStyleProps={getHeadlineStyleProps(editorConfig)}
      />

      <div className="relative z-10 flex flex-col items-center gap-2.5">
        <FramedSpeakerPhoto
          src={c.speakerPhoto}
          alt={c.speakerName || 'Worship Leader'}
          framing={editorConfig.speakerFraming}
          sizePx={computeAdaptivePhotoSize(270, editorConfig.speakerFraming, autoLayout, dimensions)}
          borderColor="#F4C542"
          backdropGradient={pal.photoBackdrop}
          fallbackInitials={c.speakerName}
          onFramingChange={onFramingChange}
          onImageDrop={onImageDrop}
          onAutoRemoveBg={onAutoRemoveBg}
          removingBg={removingBg}
        />
        {c.speakerName && (
          <span className="px-6 py-1.5 rounded-full bg-[#F4C542] text-[#06133D] font-extrabold shadow-lg" style={{ fontSize: px(21, 14) }}>
            Featuring: {c.speakerName}
          </span>
        )}
      </div>

      {editorConfig.visibleSections.platform !== false && (c.date || c.time) && (
        <div className="relative z-10">
          <PosterEventDateSection date={c.date} time={c.time} platform={c.platform} palette={pal} fontSize={px(18, 13)} />
        </div>
      )}

      {c.highlights.length > 0 && (
        <div className="relative z-10 flex flex-wrap items-center justify-center gap-2">
          {c.highlights.map((hl, i) => (
            <DraggablePosterBlock
              key={i}
              blockId={`poster-highlight-${i}`}
              label="Drag poster highlight to reposition"
            >
              <span
                className={`px-4 py-1.5 rounded-full border font-bold ${
                  light ? 'bg-white/95 text-[#06133D]' : 'bg-white/15 text-white'
                }`}
                style={{ fontSize: px(16, 12), borderColor: `${accent}88` }}
              >
                {hl}
              </span>
            </DraggablePosterBlock>
          ))}
        </div>
      )}

      <div className="relative z-10">
        <CustomFieldChips c={c} px={px} accent={accent} />
      </div>

      {editorConfig.logoPlacement === 'bottom-center' && (
        <div className="relative z-10">
          <PosterLogoSlot
            logoSrc={logoSrc}
            churchName={churchName}
            config={editorConfig}
            baseSize={115}
            onLogoOffsetChange={onLogoOffsetChange}
          />
        </div>
      )}

      <div className="relative z-10">
        <PosterBrandFooter
          churchName={churchName}
          platform={c.platform}
          dateOrTime={[c.date, c.time].filter(Boolean).join(' • ')}
          accentColor={accent}
          lightSurface={light}
          palette={pal}
          compact
        />
      </div>
    </div>
  );
};

/* 15. MIDNIGHT PRAYER & FASTING VIGIL */
export const PrayerFastingVigilLayout: React.FC<SpecialtyLayoutProps> = ({
  c,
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
  const px = (b: number, m = 15) => computeScaledText(b, editorConfig, autoLayout, m);
  const pal = getThemePalette(editorConfig);
  const light = pal.light;
  const accent = pal.accent;

  return (
    <div
      style={{
        width: dimensions.width,
        minHeight: editorConfig.autoResizePage === false ? dimensions.height : undefined,
        height: editorConfig.autoResizePage === false ? dimensions.height : 'auto',
        ...getBackgroundCss(editorConfig),
        padding: Math.round(24 * autoLayout.computedSpacingScale),
      }}
      className={`relative overflow-hidden flex flex-col ${
        editorConfig.autoResizePage === false ? 'justify-between' : 'justify-start'
      } gap-2.5 select-none ${
        light ? 'text-[#06133D]' : 'text-white'
      }`}
    >
      <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 1080 1920" preserveAspectRatio="none">
        <circle cx="880" cy="220" r="180" fill="#F4C542" fillOpacity="0.08" />
        <circle cx="180" cy="400" r="140" fill={pal.primaryBright} fillOpacity="0.16" />
        <rect x="24" y="24" width="1032" height="1872" rx="34" fill="none" stroke={accent} strokeOpacity="0.5" strokeWidth="3" />
      </svg>

      {editorConfig.logoPlacement !== 'bottom-center' && (
        <div className="relative z-10">
          <PosterLogoSlot
            logoSrc={logoSrc}
            churchName={churchName}
            config={editorConfig}
            baseSize={112}
            onLogoOffsetChange={onLogoOffsetChange}
          />
        </div>
      )}

      <PosterExecutiveHeader
        superTitle={c.superTitle}
        badgeText={c.badgeText || 'PRAYER & FASTING VIGIL'}
        title={c.title}
        subtitle={c.subtitle}
        palette={pal}
        fontFamilyCss={getFontFamilyCss(editorConfig.fontFamily)}
        titleFontSize={Math.round(px(58, 30) * autoLayout.headerScale)}
        subtitleFontSize={px(24, 15)}
        headlineStyleProps={getHeadlineStyleProps(editorConfig)}
      />

      <div className="relative z-10 flex flex-col items-center gap-2.5">
        <FramedSpeakerPhoto
          src={c.speakerPhoto}
          alt={c.speakerName || 'Intercessor'}
          framing={editorConfig.speakerFraming}
          sizePx={computeAdaptivePhotoSize(310, editorConfig.speakerFraming, autoLayout, dimensions)}
          borderColor="#F4C542"
          backdropGradient={pal.photoBackdrop}
          fallbackInitials={c.speakerName}
          onFramingChange={onFramingChange}
          onImageDrop={onImageDrop}
          onAutoRemoveBg={onAutoRemoveBg}
          removingBg={removingBg}
        />
        <p style={{ fontSize: px(24, 15) }} className="font-extrabold">
          Led by: {c.speakerName}
        </p>
      </div>

      {c.bibleRef && (
        <div
          className="relative z-10 rounded-3xl border-2 px-6 py-4 text-center space-y-1"
          style={{
            backgroundColor: light ? 'rgba(255,255,255,0.95)' : 'rgba(255,255,255,0.1)',
            borderColor: `${accent}88`,
          }}
        >
          <p style={{ fontSize: px(18, 13), color: accent }} className="font-extrabold uppercase tracking-widest">
            {c.bibleRef}
          </p>
          {c.bibleQuote && (
            <p style={{ fontFamily: '"Cormorant Garamond", serif', fontSize: px(28, 17) }} className="italic font-semibold">
              {c.bibleQuote}
            </p>
          )}
        </div>
      )}

      {c.secondaryLeaders.length > 0 && (
        <div className="relative z-10 grid grid-cols-2 gap-3">
          {c.secondaryLeaders.map((sl, i) => (
            <div key={i} className="rounded-2xl bg-white/95 text-[#06133D] p-3.5 border-2 text-center" style={{ borderColor: pal.borderTint }}>
              <p style={{ fontSize: px(15, 12), color: pal.primaryBright }} className="font-extrabold uppercase">
                {sl.label}
              </p>
              <p style={{ fontSize: px(20, 14) }} className="font-extrabold mt-0.5">
                {sl.value}
              </p>
            </div>
          ))}
        </div>
      )}

      {editorConfig.visibleSections.platform !== false && (c.date || c.time) && (
        <div className="relative z-10">
          <PosterEventDateSection date={c.date} time={c.time} platform={c.platform} palette={pal} fontSize={px(18, 13)} />
        </div>
      )}

      <div className="relative z-10">
        <CustomFieldChips c={c} px={px} accent={accent} />
      </div>

      {editorConfig.logoPlacement === 'bottom-center' && (
        <div className="relative z-10">
          <PosterLogoSlot
            logoSrc={logoSrc}
            churchName={churchName}
            config={editorConfig}
            baseSize={125}
            onLogoOffsetChange={onLogoOffsetChange}
          />
        </div>
      )}

      <div className="relative z-10">
        <PosterBrandFooter
          churchName={churchName}
          platform={c.platform}
          dateOrTime={[c.date, c.time].filter(Boolean).join(' • ')}
          accentColor={accent}
          lightSurface={light}
          palette={pal}
          compact
        />
      </div>
    </div>
  );
};

/* 16. BAPTISM & HOMECOMING CELEBRATION CREST */
export const CelebrationHomecomingCrestLayout: React.FC<SpecialtyLayoutProps> = ({
  c,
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
  const px = (b: number, m = 14) => computeScaledText(b, editorConfig, autoLayout, m);
  const pal = getThemePalette(editorConfig);
  const accent = pal.accent;

  return (
    <div
      style={{
        width: dimensions.width,
        minHeight: editorConfig.autoResizePage === false ? dimensions.height : undefined,
        height: editorConfig.autoResizePage === false ? dimensions.height : 'auto',
        ...getBackgroundCss(editorConfig),
        padding: Math.round(24 * autoLayout.computedSpacingScale),
        color: pal.text,
      }}
      className={`relative overflow-hidden flex flex-col ${
        editorConfig.autoResizePage === false ? 'justify-between' : 'justify-start'
      } gap-2.5 select-none`}
    >
      <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 1080 1920" preserveAspectRatio="none">
        <circle cx="540" cy="540" r="390" fill="#FFFFFF" fillOpacity={pal.light ? '0.45' : '0.08'} stroke={pal.light ? pal.primaryBright : accent} strokeOpacity="0.25" strokeWidth="4" />
        <rect x="24" y="24" width="1032" height="1872" rx="34" fill="none" stroke={pal.light ? pal.primaryBright : accent} strokeOpacity="0.4" strokeWidth="3" />
      </svg>

      {editorConfig.logoPlacement !== 'bottom-center' && (
        <div className="relative z-10">
          <PosterLogoSlot
            logoSrc={logoSrc}
            churchName={churchName}
            config={editorConfig}
            baseSize={112}
            accentColor={accent}
            textColor={pal.text}
            onLogoOffsetChange={onLogoOffsetChange}
          />
        </div>
      )}

      <PosterExecutiveHeader
        superTitle={c.superTitle}
        badgeText={c.badgeText || 'CELEBRATION & FELLOWSHIP'}
        title={c.title}
        subtitle={c.subtitle}
        palette={pal}
        fontFamilyCss={getFontFamilyCss(editorConfig.fontFamily)}
        titleFontSize={Math.round(px(58, 28) * autoLayout.headerScale)}
        subtitleFontSize={px(24, 15)}
        headlineStyleProps={getHeadlineStyleProps(editorConfig)}
      />

      <div className="relative z-10 flex flex-col items-center gap-2.5">
        <FramedSpeakerPhoto
          src={c.speakerPhoto}
          alt={c.speakerName || 'Celebration'}
          framing={editorConfig.speakerFraming}
          sizePx={computeAdaptivePhotoSize(290, editorConfig.speakerFraming, autoLayout, dimensions)}
          borderColor={accent}
          backdropGradient={pal.photoBackdrop}
          fallbackInitials={c.speakerName}
          onFramingChange={onFramingChange}
          onImageDrop={onImageDrop}
          onAutoRemoveBg={onAutoRemoveBg}
          removingBg={removingBg}
        />
        {c.speakerName && (
          <p style={{ fontSize: px(26, 16), color: pal.light ? pal.primaryMid : accent }} className="font-extrabold">
            Officiating: {c.speakerName}
          </p>
        )}
      </div>

      {c.bibleQuote && (
        <div className="relative z-10 rounded-3xl bg-white/95 border-2 px-6 py-4 text-center shadow-lg" style={{ borderColor: `${pal.primaryBright}44` }}>
          <p style={{ fontFamily: '"Cormorant Garamond", serif', fontSize: px(28, 17) }} className="italic font-bold text-[#06133D]">
            {c.bibleQuote}
          </p>
        </div>
      )}

      {c.highlights.length > 0 && (
        <div className="relative z-10 grid grid-cols-1 gap-2">
          {c.highlights.map((hl, i) => (
            <DraggablePosterBlock
              key={i}
              blockId={`poster-highlight-${i}`}
              label="Drag poster highlight to reposition"
              className="w-full"
            >
              <div className="rounded-xl bg-white/95 border px-4 py-2 font-bold text-center text-[#071B57]" style={{ fontSize: px(18, 13), borderColor: pal.borderTint }}>
                {hl}
              </div>
            </DraggablePosterBlock>
          ))}
        </div>
      )}

      <div className="relative z-10">
        <CustomFieldChips c={c} px={px} accent={accent} />
      </div>

      {editorConfig.visibleSections.platform !== false && (c.date || c.time) && (
        <div className="relative z-10">
          <PosterEventDateSection date={c.date} time={c.time} platform={c.platform} palette={pal} fontSize={px(18, 13)} />
        </div>
      )}

      {editorConfig.logoPlacement === 'bottom-center' && (
        <div className="relative z-10">
          <PosterLogoSlot
            logoSrc={logoSrc}
            churchName={churchName}
            config={editorConfig}
            baseSize={120}
            onLogoOffsetChange={onLogoOffsetChange}
          />
        </div>
      )}

      <div className="relative z-10">
        <PosterBrandFooter
          churchName={churchName}
          platform={c.platform}
          dateOrTime={[c.date, c.time].filter(Boolean).join(' • ')}
          accentColor="#F4C542"
          lightSurface={pal.light}
          palette={pal}
          compact
        />
      </div>
    </div>
  );
};

/* 17. SANCTUARY EDITORIAL PORTRAIT & ORDER EDITION (Upgraded Two-Column Worship Suite) */
export const ModernSplitEditorialLayout: React.FC<SpecialtyLayoutProps> = ({
  c,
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
  const px = (b: number, m = 14) => computeScaledText(b, editorConfig, autoLayout, m);
  const pal = getThemePalette(editorConfig);
  const accent = pal.accent;
  const fontHeading = getFontFamilyCss(editorConfig.fontFamily);
  const leftOrder = c.scheduleRows.filter((_, i) => i % 2 === 0);
  const rightOrder = c.scheduleRows.filter((_, i) => i % 2 === 1);

  return (
    <div
      style={{
        width: dimensions.width,
        minHeight: editorConfig.autoResizePage === false ? dimensions.height : undefined,
        height: editorConfig.autoResizePage === false ? dimensions.height : 'auto',
        ...getBackgroundCss(editorConfig),
        padding: Math.round(24 * autoLayout.computedSpacingScale),
        color: pal.text,
      }}
      className={`relative overflow-hidden flex flex-col ${
        editorConfig.autoResizePage === false ? 'justify-between' : 'justify-start'
      } gap-2.5 select-none`}
    >
      <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 1080 1920" preserveAspectRatio="none">
        <path d="M0,200 Q540,40 1080,200" fill="none" stroke={accent} strokeOpacity="0.55" strokeWidth="8" />
        <rect x="22" y="22" width="1036" height="1876" rx="28" fill="none" stroke={pal.borderTint} strokeOpacity="0.48" strokeWidth="3" />
      </svg>

      {/* Top Brand Crest Banner */}
      <div className="relative z-10 rounded-3xl text-white px-5 py-4 border-2 shadow-xl flex items-center justify-between gap-4" style={{ background: pal.bannerGradient, borderColor: '#F4C542' }}>
        <div className="flex items-center gap-3.5 min-w-0">
          {editorConfig.logoPlacement !== 'bottom-center' && (
            <PosterLogoSlot
              logoSrc={logoSrc}
              churchName={churchName}
              config={editorConfig}
              baseSize={104}
              accentColor={accent}
              onLogoOffsetChange={onLogoOffsetChange}
            />
          )}
          <div className="text-left min-w-0">
            <p style={{ fontSize: px(15, 11), color: '#F4C542' }} className="font-extrabold uppercase tracking-[0.22em] truncate">
              {c.superTitle}
            </p>
            <h1
              style={{
                fontFamily: fontHeading,
                fontSize: Math.round(px(52, 26) * autoLayout.headerScale),
                ...getHeadlineStyleProps(editorConfig),
              }}
              className="font-black uppercase leading-[1.03] drop-shadow-[0_3px_10px_rgba(0,0,0,0.4)]"
            >
              {c.title}
            </h1>
          </div>
        </div>
        {c.badgeText && (
          <span className="px-4 py-1.5 rounded-full bg-[#F4C542] text-[#06133D] font-extrabold uppercase tracking-wider shrink-0 shadow" style={{ fontSize: px(15, 11) }}>
            {c.badgeText}
          </span>
        )}
      </div>

      {/* Portrait & Sermon Showcase Split Card */}
      <div className="relative z-10 rounded-3xl bg-white/96 text-[#06133D] border-2 p-5 shadow-xl grid grid-cols-12 gap-5 items-center" style={{ borderColor: pal.borderTint }}>
        <div className="col-span-5 flex flex-col items-center gap-2.5">
          <FramedSpeakerPhoto
            src={c.speakerPhoto}
            alt={c.speakerName || 'Guest Speaker'}
            framing={editorConfig.speakerFraming}
            sizePx={computeAdaptivePhotoSize(280, editorConfig.speakerFraming, autoLayout, dimensions)}
            borderColor={accent}
            backdropGradient={pal.photoBackdrop}
            fallbackInitials={c.speakerName}
            onFramingChange={onFramingChange}
            onImageDrop={onImageDrop}
            onAutoRemoveBg={onAutoRemoveBg}
            removingBg={removingBg}
          />
          {c.speakerName && (
            <div className="px-4 py-2 rounded-2xl text-center w-full shadow-md text-white" style={{ background: pal.bannerGradient }}>
              <p style={{ fontSize: px(13, 10), color: '#F4C542' }} className="font-extrabold uppercase tracking-widest">
                Ministering Servant
              </p>
              <p style={{ fontSize: px(22, 14) }} className="font-extrabold leading-tight">
                {c.speakerName}
              </p>
            </div>
          )}
        </div>

        <div className="col-span-7 text-left space-y-2.5 border-l-2 pl-4" style={{ borderColor: pal.borderTint }}>
          {c.subtitle && (
            <div>
              <p style={{ fontSize: px(14, 11), color: pal.primaryBright }} className="font-extrabold uppercase tracking-widest">
                Sermon Theme
              </p>
              <p style={{ fontFamily: '"Playfair Display", serif', fontSize: px(27, 16), color: pal.primaryDeep }} className="italic font-extrabold leading-snug">
                {c.subtitle}
              </p>
            </div>
          )}
          {c.bibleQuote && (
            <div className="rounded-2xl border-l-4 p-3.5 bg-slate-50 shadow-xs" style={{ borderColor: pal.primaryBright }}>
              {c.bibleRef && (
                <p style={{ fontSize: px(15, 11), color: pal.primaryBright }} className="font-extrabold uppercase tracking-wider">
                  {c.bibleRef}
                </p>
              )}
              <p style={{ fontFamily: '"Cormorant Garamond", serif', fontSize: px(23, 15), color: '#06133D' }} className="italic font-bold leading-snug mt-0.5">
                “{c.bibleQuote}”
              </p>
            </div>
          )}
          {c.introText && (
            <p style={{ fontSize: px(16, 12) }} className="font-semibold text-slate-600 leading-snug">
              {c.introText}
            </p>
          )}
        </div>
      </div>

      {/* Calendar Date Bar */}
      {editorConfig.visibleSections.platform !== false && (c.date || c.time) && (
        <div className="relative z-10">
          <PosterEventDateSection date={c.date} time={c.time} platform={c.platform} palette={pal} fontSize={px(19, 13)} />
        </div>
      )}

      {/* Dual Structured Columns (Order of Worship / Highlights) */}
      {(c.scheduleRows.length > 0 || c.cards.length > 0) && (
        <div className="relative z-10 grid grid-cols-2 gap-3.5">
          {c.scheduleRows.length > 0 ? (
            [leftOrder, rightOrder].map((col, cIdx) => (
              <div key={cIdx} className="rounded-3xl bg-white/96 border-2 overflow-hidden shadow-lg text-[#06133D]" style={{ borderColor: pal.borderTint }}>
                <div className="px-4 py-2 text-white font-extrabold uppercase tracking-wider" style={{ background: pal.bannerGradient, fontSize: px(18, 13), color: '#F4C542' }}>
                  {cIdx === 0 ? 'Praise & Opening Order' : 'Word & Benediction'}
                </div>
                <div className="p-3 space-y-2">
                  {col.map((row, rIdx) => (
                    <div key={rIdx} className="rounded-xl bg-slate-50 px-3 py-2 border flex items-center gap-2.5" style={{ borderColor: pal.borderTint }}>
                      <span className="w-6 h-6 rounded-full text-white text-xs font-extrabold flex items-center justify-center shrink-0" style={{ backgroundColor: pal.primaryBright }}>
                        {rIdx * 2 + cIdx + 1}
                      </span>
                      <div className="min-w-0">
                        <p style={{ fontSize: px(16, 12), color: pal.primaryDeep }} className="font-extrabold truncate">{row.title}</p>
                        <p style={{ fontSize: px(14, 11), color: pal.primaryBright }} className="font-bold truncate">{row.assignee}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))
          ) : (
            c.cards.slice(0, 4).map((card, i) => (
              <div key={i} className="rounded-2xl bg-white/96 text-[#06133D] border-2 p-3.5 text-left shadow" style={{ borderColor: pal.borderTint }}>
                <p style={{ fontSize: px(18, 13), color: pal.primaryBright }} className="font-extrabold">{card.title}</p>
                <p style={{ fontSize: px(15, 11) }} className="font-semibold text-slate-700 mt-0.5">{card.description}</p>
              </div>
            ))
          )}
        </div>
      )}

      <div className="relative z-10">
        <CustomFieldChips c={c} px={px} accent={accent} />
      </div>

      <div className="relative z-10">
        <PosterOrnateRibbon
          text="Worship In Spirit & Truth"
          palette={pal}
          variant="gold"
          fontSize={px(21, 13)}
        />
      </div>

      {editorConfig.logoPlacement === 'bottom-center' && (
        <div className="relative z-10">
          <PosterLogoSlot logoSrc={logoSrc} churchName={churchName} config={editorConfig} baseSize={115} onLogoOffsetChange={onLogoOffsetChange} />
        </div>
      )}

      <div className="relative z-10">
        <PosterBrandFooter
          churchName={churchName}
          platform={c.platform}
          dateOrTime={[c.date, c.time].filter(Boolean).join(' • ')}
          accentColor="#F4C542"
          lightSurface={pal.light}
          palette={pal}
          compact
        />
      </div>
    </div>
  );
};

/* 18. GLASSMORPHIC SANCTUARY STORY (Translucent Layered Glass Panels) */
export const GlassmorphicSanctuaryLayout: React.FC<SpecialtyLayoutProps> = ({
  c,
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
  const px = (b: number, m = 14) => computeScaledText(b, editorConfig, autoLayout, m);
  const pal = getThemePalette(editorConfig);
  const accent = pal.accent;
  const fontHeading = getFontFamilyCss(editorConfig.fontFamily);

  return (
    <div
      style={{
        width: dimensions.width,
        minHeight: editorConfig.autoResizePage === false ? dimensions.height : undefined,
        height: editorConfig.autoResizePage === false ? dimensions.height : 'auto',
        ...getBackgroundCss(editorConfig),
        padding: Math.round(24 * autoLayout.computedSpacingScale),
        color: pal.text,
      }}
      className={`relative overflow-hidden flex flex-col ${
        editorConfig.autoResizePage === false ? 'justify-between' : 'justify-start'
      } gap-2.5 select-none`}
    >
      {/* Ambient Mesh Orbs & Crisp Outer Frame Border */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 1080 1920" preserveAspectRatio="none">
        <circle cx="180" cy="280" r="280" fill={accent} fillOpacity="0.14" />
        <circle cx="920" cy="760" r="320" fill={pal.primaryBright} fillOpacity="0.22" />
        <circle cx="320" cy="1460" r="280" fill={accent} fillOpacity="0.12" />
        <rect x="22" y="22" width="1036" height="1876" rx="32" fill="none" stroke={accent} strokeOpacity="0.65" strokeWidth="4" />
        <rect x="36" y="36" width="1008" height="1848" rx="24" fill="none" stroke={pal.borderTint} strokeOpacity="0.45" strokeWidth="2" />
      </svg>

      {editorConfig.logoPlacement !== 'bottom-center' && (
        <div className="relative z-10">
          <PosterLogoSlot
            logoSrc={logoSrc}
            churchName={churchName}
            config={editorConfig}
            baseSize={114}
            accentColor={accent}
            textColor={pal.text}
            onLogoOffsetChange={onLogoOffsetChange}
          />
        </div>
      )}

      {/* Main Frosted Glass Card */}
      <div
        className="relative z-10 rounded-3xl border-2 p-5 text-center space-y-2.5 shadow-2xl"
        style={{
          backgroundColor: pal.light ? 'rgba(255,255,255,0.86)' : 'rgba(255,255,255,0.12)',
          borderColor: pal.light ? pal.borderTint : 'rgba(255,255,255,0.32)',
          backdropFilter: 'blur(12px)',
        }}
      >
        <div className="flex flex-wrap items-center justify-center gap-2">
          <span className="px-4 py-1 rounded-full bg-[#F4C542] text-[#06133D] font-extrabold uppercase tracking-wider" style={{ fontSize: px(15, 11) }}>
            ✦ {c.badgeText || c.superTitle}
          </span>
          {c.date && (
            <span className="px-4 py-1 rounded-full bg-white/95 text-[#06133D] font-bold" style={{ fontSize: px(15, 11) }}>
              {c.date}
            </span>
          )}
        </div>

        <h1
          style={{
            fontFamily: fontHeading,
            fontSize: Math.round(px(64, 30) * autoLayout.headerScale),
            color: pal.text,
            ...getHeadlineStyleProps(editorConfig),
          }}
          className="font-black leading-[1.03] uppercase drop-shadow-[0_3px_12px_rgba(0,0,0,0.4)]"
        >
          {c.title}
        </h1>
        {c.subtitle && (
          <p style={{ fontSize: px(25, 15), color: accent }} className="font-bold">
            {c.subtitle}
          </p>
        )}

        <div className="flex flex-col items-center gap-2 pt-1">
          <FramedSpeakerPhoto
            src={c.speakerPhoto}
            alt={c.speakerName || 'Guest Minister'}
            framing={editorConfig.speakerFraming}
            sizePx={computeAdaptivePhotoSize(320, editorConfig.speakerFraming, autoLayout, dimensions)}
            borderColor={accent}
            backdropGradient={pal.photoBackdrop}
            fallbackInitials={c.speakerName}
            onFramingChange={onFramingChange}
            onImageDrop={onImageDrop}
            onAutoRemoveBg={onAutoRemoveBg}
            removingBg={removingBg}
          />
          {c.speakerName && (
            <span className="px-6 py-1.5 rounded-full text-white font-extrabold shadow-lg" style={{ background: pal.bannerGradient, fontSize: px(23, 15) }}>
              {c.speakerName}
            </span>
          )}
        </div>

        {c.bibleQuote && (
          <p style={{ fontFamily: '"Cormorant Garamond", serif', fontSize: px(28, 17), color: pal.text }} className="italic font-semibold leading-snug pt-1">
            &ldquo;{c.bibleQuote}&rdquo; {c.bibleRef ? `— ${c.bibleRef}` : ''}
          </p>
        )}
      </div>

      {c.cards.length > 0 && (
        <div className="relative z-10 grid grid-cols-1 gap-2.5">
          {c.cards.map((card, i) => (
            <DraggablePosterBlock
              key={i}
              blockId={`poster-card-${i}`}
              label="Drag poster card to reposition"
              className="w-full"
            >
              <div className="rounded-2xl bg-white/95 text-[#06133D] px-5 py-3 border shadow-md text-left" style={{ borderColor: pal.borderTint }}>
                <p style={{ fontSize: px(19, 13), color: pal.primaryMid }} className="font-extrabold">{card.title}</p>
                <p style={{ fontSize: px(16, 12) }} className="text-slate-700 font-medium mt-0.5">{card.description}</p>
              </div>
            </DraggablePosterBlock>
          ))}
        </div>
      )}

      {c.scheduleRows.length > 0 && (
        <div className="relative z-10 grid grid-cols-2 gap-2.5">
          {c.scheduleRows.slice(0, 6).map((r, i) => (
            <div key={i} className="rounded-xl bg-white/95 text-[#06133D] px-4 py-2.5 border text-left shadow-sm" style={{ borderColor: pal.borderTint }}>
              <p style={{ fontSize: px(16, 12), color: pal.primaryBright }} className="font-extrabold truncate">{r.title}</p>
              <p style={{ fontSize: px(14, 11) }} className="font-bold text-slate-700 truncate">{r.assignee || r.subtitle}</p>
            </div>
          ))}
        </div>
      )}

      <div className="relative z-10">
        <CustomFieldChips c={c} px={px} accent={accent} />
      </div>

      {editorConfig.visibleSections.platform !== false && (c.date || c.time) && (
        <div className="relative z-10">
          <PosterEventDateSection date={c.date} time={c.time} platform={c.platform} palette={pal} fontSize={px(18, 13)} />
        </div>
      )}

      {editorConfig.logoPlacement === 'bottom-center' && (
        <div className="relative z-10">
          <PosterLogoSlot logoSrc={logoSrc} churchName={churchName} config={editorConfig} baseSize={120} onLogoOffsetChange={onLogoOffsetChange} />
        </div>
      )}

      <div className="relative z-10">
        <PosterBrandFooter
          churchName={churchName}
          platform={c.platform}
          dateOrTime={[c.date, c.time].filter(Boolean).join(' • ')}
          accentColor={accent}
          lightSurface={pal.light}
          palette={pal}
          compact
        />
      </div>
    </div>
  );
};

/* 19. ROYAL SANCTUARY SERIF EDITION (Upgraded Crisp Parchment & Navy Cathedral Bulletin) */
export const EditorialSerifMagazineLayout: React.FC<SpecialtyLayoutProps> = ({
  c,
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
  const px = (b: number, m = 14) => computeScaledText(b, editorConfig, autoLayout, m);
  const pal = getThemePalette(editorConfig);
  const accent = pal.accent;
  const leftRows = c.scheduleRows.filter((_, i) => i % 2 === 0);
  const rightRows = c.scheduleRows.filter((_, i) => i % 2 === 1);

  return (
    <div
      style={{
        width: dimensions.width,
        minHeight: editorConfig.autoResizePage === false ? dimensions.height : undefined,
        height: editorConfig.autoResizePage === false ? dimensions.height : 'auto',
        ...getBackgroundCss(editorConfig),
        padding: Math.round(24 * autoLayout.computedSpacingScale),
        color: pal.text,
      }}
      className={`relative overflow-hidden flex flex-col ${
        editorConfig.autoResizePage === false ? 'justify-between' : 'justify-start'
      } gap-2.5 select-none`}
    >
      {/* Cathedral Arch Double Hairline Frame (1080x1920) */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 1080 1920" preserveAspectRatio="none">
        <rect x="24" y="24" width="1032" height="1872" rx="28" fill="none" stroke={pal.primaryMid} strokeOpacity="0.4" strokeWidth="3.5" />
        <path d="M56,1868 L56,310 Q540,48 1024,310 L1024,1868 Z" fill="none" stroke={accent} strokeOpacity="0.45" strokeWidth="2.5" />
      </svg>

      {editorConfig.logoPlacement !== 'bottom-center' && (
        <div className="relative z-10 flex items-center justify-center">
          <PosterLogoSlot
            logoSrc={logoSrc}
            churchName={churchName}
            config={editorConfig}
            baseSize={108}
            subtitleText={c.date}
            accentColor={accent}
            textColor={pal.text}
            onLogoOffsetChange={onLogoOffsetChange}
          />
        </div>
      )}

      {/* Navy & Antique Gold Crest Title Card */}
      <PosterExecutiveHeader
        superTitle={c.superTitle}
        badgeText="SANCTUARY BULLETIN & SERVICE"
        title={c.title}
        subtitle={c.subtitle}
        palette={pal}
        fontFamilyCss={getFontFamilyCss(editorConfig.fontFamily)}
        titleFontSize={Math.round(px(58, 28) * autoLayout.headerScale)}
        subtitleFontSize={px(23, 14)}
        headlineStyleProps={getHeadlineStyleProps(editorConfig)}
      />

      {/* Featured Guest & Scripture Card */}
      <div className="relative z-10 rounded-3xl bg-white/96 text-[#06133D] border-2 p-5 shadow-xl flex items-center gap-5" style={{ borderColor: pal.primaryMid }}>
        <FramedSpeakerPhoto
          src={c.speakerPhoto}
          alt={c.speakerName || 'Speaker'}
          framing={editorConfig.speakerFraming}
          sizePx={computeAdaptivePhotoSize(250, editorConfig.speakerFraming, autoLayout, dimensions)}
          borderColor={accent}
          backdropGradient={pal.photoBackdrop}
          fallbackInitials={c.speakerName}
          onFramingChange={onFramingChange}
          onImageDrop={onImageDrop}
          onAutoRemoveBg={onAutoRemoveBg}
          removingBg={removingBg}
        />
        <div className="text-left space-y-2 flex-1 min-w-0">
          {c.speakerName && (
            <div>
              <span className="inline-block px-3 py-0.5 rounded-full text-white text-[11px] font-extrabold uppercase tracking-widest" style={{ backgroundColor: pal.primaryMid }}>
                Divine Hour Speaker
              </span>
              <p style={{ fontFamily: '"Cinzel", serif', fontSize: px(30, 18), color: pal.primaryDeep }} className="font-extrabold mt-1">
                {c.speakerName}
              </p>
            </div>
          )}
          {c.bibleQuote && (
            <div className="border-l-4 pl-3.5 py-1 bg-amber-50/60 rounded-r-xl" style={{ borderColor: '#B98924' }}>
              <p style={{ fontFamily: '"Cormorant Garamond", serif', fontSize: px(24, 15), color: '#06133D' }} className="italic font-bold leading-snug">
                &ldquo;{c.bibleQuote}&rdquo;
              </p>
              {c.bibleRef && (
                <p style={{ fontSize: px(14, 11), color: '#B98924' }} className="font-extrabold uppercase mt-1">
                  {c.bibleRef}
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Event Calendar Date Strip */}
      {editorConfig.visibleSections.platform !== false && (c.date || c.time) && (
        <div className="relative z-10">
          <PosterEventDateSection date={c.date} time={c.time} platform={c.platform} palette={pal} fontSize={px(18, 13)} />
        </div>
      )}

      {/* Dual Structured Schedule Cards */}
      {(c.scheduleRows.length > 0 || c.secondaryLeaders.length > 0) && (
        <div className="relative z-10 grid grid-cols-2 gap-3.5">
          {c.scheduleRows.length > 0 ? (
            [leftRows, rightRows].map((col, cIdx) => (
              <div key={cIdx} className="rounded-3xl bg-white/96 border-2 overflow-hidden shadow-lg text-[#06133D]" style={{ borderColor: pal.primaryMid }}>
                <div className="px-4 py-2 text-white font-extrabold uppercase tracking-wider" style={{ background: pal.bannerGradient, fontSize: px(17, 12), color: '#F4C542' }}>
                  {cIdx === 0 ? 'Morning Sanctuary Order' : 'Sermon & Benediction'}
                </div>
                <div className="p-3 space-y-2">
                  {col.map((row, rIdx) => (
                    <div key={rIdx} className="rounded-xl bg-slate-50 px-3 py-2 border flex items-center gap-2" style={{ borderColor: pal.borderTint }}>
                      <span className="w-6 h-6 rounded-full text-white text-xs font-extrabold flex items-center justify-center shrink-0" style={{ backgroundColor: pal.primaryMid }}>
                        {rIdx * 2 + cIdx + 1}
                      </span>
                      <div className="min-w-0">
                        <p style={{ fontSize: px(16, 12), color: pal.primaryDeep }} className="font-extrabold truncate">{row.title}</p>
                        <p style={{ fontSize: px(14, 11), color: '#475569' }} className="font-bold truncate">{row.assignee}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))
          ) : (
            c.secondaryLeaders.map((sl, i) => (
              <div key={i} className="rounded-xl bg-white/95 text-[#06133D] px-4 py-2.5 border-2 flex items-center justify-between shadow-xs" style={{ borderColor: pal.borderTint }}>
                <span style={{ fontSize: px(16, 12), color: pal.primaryMid }} className="font-extrabold">{sl.label}</span>
                <span style={{ fontSize: px(17, 12) }} className="font-bold">{sl.value}</span>
              </div>
            ))
          )}
        </div>
      )}

      <div className="relative z-10">
        <CustomFieldChips c={c} px={px} accent={accent} />
      </div>

      <div className="relative z-10">
        <PosterOrnateRibbon
          text="Worship In Spirit & Truth"
          palette={pal}
          variant="gold"
          fontSize={px(21, 13)}
        />
      </div>

      {editorConfig.logoPlacement === 'bottom-center' && (
        <div className="relative z-10">
          <PosterLogoSlot logoSrc={logoSrc} churchName={churchName} config={editorConfig} baseSize={115} onLogoOffsetChange={onLogoOffsetChange} />
        </div>
      )}

      <div className="relative z-10">
        <PosterBrandFooter
          churchName={churchName}
          platform={c.platform}
          dateOrTime={[c.date, c.time].filter(Boolean).join(' • ')}
          accentColor="#F4C542"
          lightSurface={pal.light}
          palette={pal}
          compact
        />
      </div>
    </div>
  );
};

/* 20. BOLD KINETIC TYPOGRAPHY POSTER (High-Impact Social Flyer) */
export const BoldTypographicPosterLayout: React.FC<SpecialtyLayoutProps> = ({
  c,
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
  const px = (b: number, m = 14) => computeScaledText(b, editorConfig, autoLayout, m);
  const pal = getThemePalette(editorConfig);
  const accent = pal.accent;

  return (
    <div
      style={{
        width: dimensions.width,
        minHeight: editorConfig.autoResizePage === false ? dimensions.height : undefined,
        height: editorConfig.autoResizePage === false ? dimensions.height : 'auto',
        ...getBackgroundCss(editorConfig),
        padding: Math.round(24 * autoLayout.computedSpacingScale),
        color: pal.text,
      }}
      className={`relative overflow-hidden flex flex-col ${
        editorConfig.autoResizePage === false ? 'justify-between' : 'justify-start'
      } gap-2.5 select-none`}
    >
      <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 1080 1080" preserveAspectRatio="none">
        <polygon points="0,0 1080,0 1080,220 0,340" fill={pal.primaryDeep} fillOpacity={pal.light ? '0.12' : '0.6'} />
        <rect x="20" y="20" width="1040" height="1040" rx="28" fill="none" stroke={accent} strokeOpacity="0.45" strokeWidth="3" />
      </svg>

      {editorConfig.logoPlacement !== 'bottom-center' && (
        <div className="relative z-10">
          <PosterLogoSlot
            logoSrc={logoSrc}
            churchName={churchName}
            config={editorConfig}
            baseSize={110}
            accentColor={accent}
            textColor={pal.text}
            onLogoOffsetChange={onLogoOffsetChange}
          />
        </div>
      )}

      <div className="relative z-10 text-left px-2 space-y-1.5">
        <span className="inline-block px-4 py-0.5 rounded-md bg-[#F4C542] text-[#06133D] font-extrabold uppercase tracking-widest" style={{ fontSize: px(15, 11) }}>
          ✦ {c.date || c.badgeText || 'SABBATH CONVOCATION'}
        </span>
        <h1
          style={{
            fontFamily: getFontFamilyCss(editorConfig.fontFamily),
            fontSize: Math.round(px(68, 32) * autoLayout.headerScale),
            color: pal.text,
            ...getHeadlineStyleProps(editorConfig),
          }}
          className="font-black uppercase leading-[0.95] tracking-tight drop-shadow-[0_4px_12px_rgba(0,0,0,0.45)]"
        >
          {c.title}
        </h1>
        {c.subtitle && (
          <p style={{ fontSize: px(24, 15), color: accent }} className="font-extrabold">
            {c.subtitle}
          </p>
        )}
      </div>

      <div className="relative z-10 flex items-center gap-5 bg-white/95 text-[#06133D] rounded-3xl p-4 border-2 shadow-xl" style={{ borderColor: accent }}>
        <FramedSpeakerPhoto
          src={c.speakerPhoto}
          alt={c.speakerName || 'Speaker'}
          framing={editorConfig.speakerFraming}
          sizePx={computeAdaptivePhotoSize(230, editorConfig.speakerFraming, autoLayout, dimensions)}
          borderColor={accent}
          backdropGradient={pal.photoBackdrop}
          fallbackInitials={c.speakerName}
          onFramingChange={onFramingChange}
          onImageDrop={onImageDrop}
          onAutoRemoveBg={onAutoRemoveBg}
          removingBg={removingBg}
        />
        <div className="text-left flex-1 space-y-1.5">
          {c.speakerName && (
            <p style={{ fontSize: px(28, 17), color: pal.primaryDeep }} className="font-extrabold leading-tight">
              {c.speakerName}
            </p>
          )}
          {c.introText && (
            <p style={{ fontSize: px(17, 12) }} className="font-semibold text-slate-700 leading-snug">
              {c.introText}
            </p>
          )}
          {c.bibleQuote && (
            <p style={{ fontFamily: '"Cormorant Garamond", serif', fontSize: px(22, 14), color: pal.primaryBright }} className="italic font-bold">
              {c.bibleQuote}
            </p>
          )}
        </div>
      </div>

      {c.highlights.length > 0 && (
        <div className="relative z-10 flex flex-wrap gap-2">
          {c.highlights.map((hl, i) => (
            <DraggablePosterBlock
              key={i}
              blockId={`poster-highlight-${i}`}
              label="Drag poster highlight to reposition"
            >
              <span className="px-4 py-1.5 rounded-full text-white font-bold shadow" style={{ backgroundColor: pal.primaryMid, fontSize: px(16, 12) }}>
                ★ {hl}
              </span>
            </DraggablePosterBlock>
          ))}
        </div>
      )}

      {editorConfig.visibleSections.platform !== false && (c.date || c.time) && (
        <div className="relative z-10">
          <PosterEventDateSection date={c.date} time={c.time} platform={c.platform} palette={pal} fontSize={px(18, 13)} />
        </div>
      )}

      <div className="relative z-10">
        <CustomFieldChips c={c} px={px} accent={accent} />
      </div>

      {editorConfig.logoPlacement === 'bottom-center' && (
        <div className="relative z-10">
          <PosterLogoSlot logoSrc={logoSrc} churchName={churchName} config={editorConfig} baseSize={110} onLogoOffsetChange={onLogoOffsetChange} />
        </div>
      )}

      <div className="relative z-10">
        <PosterBrandFooter
          churchName={churchName}
          platform={c.platform}
          dateOrTime={[c.date, c.time].filter(Boolean).join(' • ')}
          accentColor="#F4C542"
          lightSurface={pal.light}
          palette={pal}
          compact
        />
      </div>
    </div>
  );
};

/* 21. SANCTUARY LIVE BROADCAST & DIVINE WORSHIP POSTER (1080x1920 Unified Canvas) */
export const WidescreenBroadcastCoverLayout: React.FC<SpecialtyLayoutProps> = ({
  c,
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
  const px = (b: number, m = 15) => computeScaledText(b, editorConfig, autoLayout, m);
  const pal = getThemePalette(editorConfig);
  const accent = pal.accent;
  const fontHeading = getFontFamilyCss(editorConfig.fontFamily);
  const leftRows = c.scheduleRows.filter((_, i) => i % 2 === 0);
  const rightRows = c.scheduleRows.filter((_, i) => i % 2 === 1);

  return (
    <div
      style={{
        width: dimensions.width,
        minHeight: editorConfig.autoResizePage === false ? dimensions.height : undefined,
        height: editorConfig.autoResizePage === false ? dimensions.height : 'auto',
        ...getBackgroundCss(editorConfig),
        padding: Math.round(24 * autoLayout.computedSpacingScale),
        color: pal.text,
      }}
      className={`relative overflow-hidden flex flex-col ${
        editorConfig.autoResizePage === false ? 'justify-between' : 'justify-start'
      } gap-2.5 select-none`}
    >
      <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 1080 1920" preserveAspectRatio="none">
        <path d="M0,190 Q540,35 1080,190" fill="none" stroke="#F4C542" strokeOpacity="0.6" strokeWidth="8" />
        <rect x="22" y="22" width="1036" height="1876" rx="30" fill="none" stroke={pal.borderTint} strokeOpacity="0.48" strokeWidth="3" />
      </svg>

      {/* Top Crest: Logo + Live Streaming Badge */}
      <div className="relative z-10 flex items-center justify-between gap-4">
        {editorConfig.logoPlacement !== 'bottom-center' && (
          <PosterLogoSlot
            logoSrc={logoSrc}
            churchName={churchName}
            config={editorConfig}
            baseSize={110}
            accentColor={accent}
            textColor={pal.text}
            onLogoOffsetChange={onLogoOffsetChange}
          />
        )}
        <div className="inline-flex items-center gap-2.5 px-5 py-2 rounded-full bg-[#F4C542] text-[#06133D] font-extrabold uppercase tracking-wider shadow-lg shrink-0" style={{ fontSize: px(16, 12) }}>
          <BrandTikTokIcon size={17} badge />
          <span>{c.badgeText || 'LIVE SABBATH BROADCAST'}</span>
        </div>
      </div>

      {/* Royal Broadcast Sermon Banner */}
      <PosterExecutiveHeader
        superTitle={dedupeEyebrowLabel(c.superTitle, churchName, 'SANCTUARY LIVESTREAM')}
        badgeText="SANCTUARY LIVESTREAM WORSHIP"
        title={c.title}
        subtitle={c.subtitle}
        palette={pal}
        fontFamilyCss={fontHeading}
        titleFontSize={Math.round(px(58, 28) * autoLayout.headerScale)}
        subtitleFontSize={px(24, 15)}
        headlineStyleProps={getHeadlineStyleProps(editorConfig)}
      />

      {/* Prominent Speaker Spotlight + Scripture Panel */}
      <div className="relative z-10 rounded-3xl bg-white/96 text-[#06133D] border-2 p-5 shadow-xl flex flex-col sm:flex-row items-center gap-5" style={{ borderColor: pal.borderTint }}>
        <FramedSpeakerPhoto
          src={c.speakerPhoto}
          alt={c.speakerName || 'Guest Speaker'}
          framing={editorConfig.speakerFraming}
          sizePx={computeAdaptivePhotoSize(280, editorConfig.speakerFraming, autoLayout, dimensions)}
          borderColor={accent}
          backdropGradient={pal.photoBackdrop}
          fallbackInitials={c.speakerName}
          onFramingChange={onFramingChange}
          onImageDrop={onImageDrop}
          onAutoRemoveBg={onAutoRemoveBg}
          removingBg={removingBg}
        />
        <div className="flex-1 text-left space-y-2.5 min-w-0">
          {c.speakerName && (
            <div>
              <span className="inline-block px-3.5 py-0.5 rounded-full text-white text-[11px] font-extrabold uppercase tracking-widest" style={{ backgroundColor: pal.primaryBright }}>
                Featured Livestream Minister
              </span>
              <p style={{ fontFamily: fontHeading, fontSize: px(32, 19), color: pal.primaryDeep }} className="font-extrabold mt-1">
                {c.speakerName}
              </p>
            </div>
          )}
          {c.bibleQuote && (
            <div className="rounded-2xl border-l-4 px-4 py-2.5 bg-slate-50" style={{ borderColor: pal.primaryBright }}>
              <p style={{ fontFamily: '"Cormorant Garamond", serif', fontSize: px(23, 15), color: '#06133D' }} className="italic font-bold">
                “{c.bibleQuote}” {c.bibleRef ? `(${c.bibleRef})` : ''}
              </p>
            </div>
          )}
        </div>
      </div>

      {editorConfig.visibleSections.platform !== false && (c.date || c.time) && (
        <div className="relative z-10">
          <PosterEventDateSection date={c.date} time={c.time} platform={c.platform} palette={pal} fontSize={px(19, 13)} />
        </div>
      )}

      {/* Clean Two-Column Service Order Cards */}
      {c.scheduleRows.length > 0 && (
        <div className="relative z-10 grid grid-cols-2 gap-3.5">
          {[leftRows, rightRows].map((col, cIdx) => (
            <div key={cIdx} className="rounded-3xl bg-white/96 border-2 overflow-hidden shadow-lg text-[#06133D]" style={{ borderColor: pal.borderTint }}>
              <div className="px-4 py-2 text-white font-extrabold uppercase tracking-wider" style={{ background: pal.bannerGradient, fontSize: px(18, 13), color: '#F4C542' }}>
                {cIdx === 0 ? 'Broadcast Lineup' : 'Service Worship'}
              </div>
              <div className="p-3 space-y-2">
                {col.map((row, rIdx) => (
                  <div key={rIdx} className="rounded-xl bg-slate-50 px-3 py-2 border flex items-center gap-2.5" style={{ borderColor: pal.borderTint }}>
                    <span className="w-6 h-6 rounded-full text-white text-xs font-extrabold flex items-center justify-center shrink-0" style={{ backgroundColor: pal.primaryBright }}>
                      {rIdx * 2 + cIdx + 1}
                    </span>
                    <div className="min-w-0">
                      <p style={{ fontSize: px(16, 12), color: pal.primaryDeep }} className="font-extrabold truncate">{row.title}</p>
                      <p style={{ fontSize: px(14, 11), color: pal.primaryBright }} className="font-bold truncate">{row.assignee}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="relative z-10">
        <CustomFieldChips c={c} px={px} accent={accent} />
      </div>

      <div className="relative z-10">
        <PosterBrandFooter
          churchName={churchName}
          platform={c.platform}
          dateOrTime={[c.date, c.time].filter(Boolean).join(' • ')}
          accentColor="#F4C542"
          lightSurface={pal.light}
          palette={pal}
          compact
        />
      </div>
    </div>
  );
};

/* 22. SABBATH VERTICAL CHRONOLOGICAL TIMELINE LADDER (Full-Day Clock Spine Layout) */
export const SabbathTimelineLadderLayout: React.FC<SpecialtyLayoutProps> = ({
  c,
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
  const px = (b: number, m = 14) => computeSabbathReadableText(b, editorConfig, autoLayout, m);
  const pal = getThemePalette(editorConfig);
  const accent = pal.accent;
  const fontHeading = getFontFamilyCss(editorConfig.fontFamily);
  const timelineItems: NormalizedPosterContent['scheduleRows'] =
    c.scheduleRows.length > 0
      ? c.scheduleRows
      : c.cards.map((card) => ({
          title: card.title,
          subtitle: card.meta,
          assignee: card.description,
          time: card.stat,
          subItems: undefined as string[] | undefined,
        }));

  return (
    <div
      style={{
        width: dimensions.width,
        minHeight: editorConfig.autoResizePage === false ? dimensions.height : undefined,
        height: editorConfig.autoResizePage === false ? dimensions.height : 'auto',
        ...getBackgroundCss(editorConfig),
        padding: Math.round(24 * autoLayout.computedSpacingScale),
        color: pal.text,
      }}
      className={`relative overflow-hidden flex flex-col ${
        editorConfig.autoResizePage === false ? 'justify-between' : 'justify-start'
      } gap-2.5 select-none`}
    >
      {/* Angled Geometric Top Header Polygon */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 1080 1920" preserveAspectRatio="none">
        <polygon points="0,0 1080,0 1080,290 0,380" fill={pal.primaryDeep} fillOpacity={pal.light ? '0.16' : '0.62'} />
        <polygon points="0,380 1080,290 1080,312 0,402" fill="#F4C542" />
      </svg>

      {/* Header Crest: Centered Ribbon + Title + Guest Speaker Mini Strip */}
      <div className="relative z-10 flex items-center justify-between gap-4">
        {editorConfig.logoPlacement !== 'bottom-center' && (
          <PosterLogoSlot logoSrc={logoSrc} churchName={churchName} config={editorConfig} baseSize={108} onLogoOffsetChange={onLogoOffsetChange} />
        )}
        <div className="flex-1 text-right">
          <p style={{ fontSize: px(15, 11), color: accent }} className="font-extrabold uppercase tracking-[0.22em]">
            {c.superTitle}
          </p>
          <h1
            style={{
              fontFamily: fontHeading,
              fontSize: Math.round(px(54, 28) * autoLayout.headerScale),
              color: pal.text,
              ...getHeadlineStyleProps(editorConfig),
            }}
            className="font-black uppercase leading-[1.03] drop-shadow-[0_3px_10px_rgba(0,0,0,0.4)]"
          >
            {c.title}
          </h1>
          {c.subtitle && (
            <p style={{ fontSize: px(19, 13), color: accent }} className="font-bold italic">
              {c.subtitle}
            </p>
          )}
        </div>
      </div>

      {editorConfig.visibleSections.platform !== false && (c.date || c.time) && (
        <div className="relative z-10">
          <PosterEventDateSection date={c.date} time={c.time} platform={c.platform} palette={pal} fontSize={px(18, 13)} />
        </div>
      )}

      {/* Compact Horizontal Speaker Strip (when speaker provided) */}
      {(c.speakerName || c.speakerPhoto) && (
        <div className="relative z-10 rounded-3xl bg-white/95 border-2 p-3.5 shadow-lg flex items-center justify-between gap-4 text-[#06133D]" style={{ borderColor: pal.borderTint }}>
          <div className="flex items-center gap-3.5 min-w-0">
            <FramedSpeakerPhoto
              src={c.speakerPhoto}
              alt={c.speakerName || 'Speaker'}
              framing={editorConfig.speakerFraming}
              sizePx={computeAdaptivePhotoSize(130, editorConfig.speakerFraming, autoLayout, dimensions)}
              borderColor={accent}
              backdropGradient={pal.photoBackdrop}
              fallbackInitials={c.speakerName}
              onFramingChange={onFramingChange}
              onImageDrop={onImageDrop}
              onAutoRemoveBg={onAutoRemoveBg}
              removingBg={removingBg}
            />
            <div className="text-left min-w-0">
              <span className="px-2.5 py-0.5 rounded-full bg-[#0754C8] text-white text-[10px] font-extrabold uppercase tracking-widest">
                Keynote Speaker
              </span>
              <p style={{ fontSize: px(25, 16), color: pal.primaryDeep }} className="font-extrabold truncate mt-0.5">
                {c.speakerName}
              </p>
            </div>
          </div>
          {c.bibleQuote && (
            <p style={{ fontFamily: '"Cormorant Garamond", serif', fontSize: px(19, 13) }} className="italic font-bold text-slate-700 text-right max-w-[46%] line-clamp-2">
              “{c.bibleQuote}”
            </p>
          )}
        </div>
      )}

      {/* Chronological Vertical Timeline Ladder */}
      <div className="relative z-10 pl-4 space-y-2.5">
        <div
          className="absolute left-[31px] top-3 bottom-3 w-1 rounded-full"
          style={{ backgroundColor: accent }}
        />
        {timelineItems.map((row, idx) => (
          <DraggableScheduleSection key={row.id ?? idx} row={row}>
            <div className="relative flex items-stretch gap-3.5">
              <div className="flex flex-col items-center shrink-0 pt-3">
                <div
                  className="w-8 h-8 rounded-full border-2 border-white shadow-md flex items-center justify-center text-xs font-extrabold text-[#06133D] bg-[#F4C542] z-10"
                >
                  {idx + 1}
                </div>
              </div>

              <div className="flex-1 rounded-2xl bg-white/96 text-[#06133D] border-2 overflow-hidden shadow-lg" style={{ borderColor: pal.borderTint }}>
                <div className="px-4 py-2 text-white flex items-center justify-between gap-2" style={{ background: pal.bannerGradient }}>
                  <span style={{ fontSize: px(19, 13), color: '#F4C542' }} className="font-extrabold uppercase tracking-wide">
                    {row.title}
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/15 text-xs font-extrabold">
                    <Clock className="w-3.5 h-3.5 text-[#F4C542]" />
                    {row.time || `Session ${idx + 1}`}
                  </span>
                </div>
                <div className="p-3 text-left space-y-1">
                  {row.subtitle && (
                    <p style={{ fontSize: px(17, 13), color: pal.primaryBright }} className="font-extrabold">
                      {row.subtitle}
                    </p>
                  )}
                  {row.subItems && row.subItems.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {row.subItems.map((sub, sIdx) => (
                        <span key={sIdx} style={{ fontSize: px(14, 11) }} className="px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-200 font-bold text-[#06133D]">
                          {sIdx + 1}. {sub}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p style={{ fontSize: px(16, 12) }} className="font-bold text-slate-700">
                      {row.assignee}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </DraggableScheduleSection>
        ))}
      </div>

      <CustomFieldChips c={c} px={px} accent={accent} />

      <div className="relative z-10">
        <PosterOrnateRibbon text={c.footerNote || 'Come Let Us Worship Together'} palette={pal} variant="gold" fontSize={px(20, 13)} />
      </div>

      {editorConfig.logoPlacement === 'bottom-center' && (
        <div className="relative z-10">
          <PosterLogoSlot logoSrc={logoSrc} churchName={churchName} config={editorConfig} baseSize={115} onLogoOffsetChange={onLogoOffsetChange} />
        </div>
      )}

      <div className="relative z-10">
        <PosterBrandFooter
          churchName={churchName}
          platform={c.platform}
          dateOrTime={[c.date, c.time].filter(Boolean).join(' • ')}
          accentColor="#F4C542"
          lightSurface={pal.light}
          palette={pal}
          compact
        />
      </div>
    </div>
  );
};

/* 23. SABBATH ASYMMETRIC BENTO MOSAIC DASHBOARD */
export const SabbathMosaicDashboardLayout: React.FC<SpecialtyLayoutProps> = ({
  c,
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
  const px = (b: number, m = 14) => computeSabbathReadableText(b, editorConfig, autoLayout, m);
  const pal = getThemePalette(editorConfig);
  const accent = pal.accent;
  const fontHeading = getFontFamilyCss(editorConfig.fontFamily);
  const heroSection = c.scheduleRows[0];
  const restSections = c.scheduleRows.slice(1);

  return (
    <div
      style={{
        width: dimensions.width,
        minHeight: editorConfig.autoResizePage === false ? dimensions.height : undefined,
        height: editorConfig.autoResizePage === false ? dimensions.height : 'auto',
        ...getBackgroundCss(editorConfig),
        padding: Math.round(24 * autoLayout.computedSpacingScale),
        color: pal.text,
      }}
      className={`relative overflow-hidden flex flex-col ${
        editorConfig.autoResizePage === false ? 'justify-between' : 'justify-start'
      } gap-2.5 select-none`}
    >
      {/* Top 3-Tile Bento Header */}
      <div className="relative z-10 grid grid-cols-12 gap-3 items-stretch">
        <div className="col-span-8 rounded-3xl text-white p-4 border-2 shadow-xl flex flex-col justify-center text-left" style={{ background: pal.bannerGradient, borderColor: accent }}>
          <div className="flex items-center gap-2.5 mb-1">
            {editorConfig.logoPlacement !== 'bottom-center' && (
              <PosterLogoSlot logoSrc={logoSrc} churchName={churchName} config={editorConfig} baseSize={74} onLogoOffsetChange={onLogoOffsetChange} />
            )}
          </div>
          <h1
            style={{
              fontFamily: fontHeading,
              fontSize: Math.round(px(46, 24) * autoLayout.headerScale),
              ...getHeadlineStyleProps(editorConfig),
            }}
            className="font-black uppercase leading-[1.04]"
          >
            {c.title}
          </h1>
          {c.subtitle && (
            <p style={{ fontSize: px(17, 12), color: '#EAF3FF' }} className="italic font-semibold mt-0.5 truncate">
              {c.subtitle}
            </p>
          )}
        </div>

        <div className="col-span-4 rounded-3xl bg-white/96 text-[#06133D] border-2 p-3 flex flex-col items-center justify-center text-center shadow-xl gap-1.5" style={{ borderColor: pal.borderTint }}>
          <FramedSpeakerPhoto
            src={c.speakerPhoto}
            alt={c.speakerName || 'Guest Speaker'}
            framing={editorConfig.speakerFraming}
            sizePx={computeAdaptivePhotoSize(145, editorConfig.speakerFraming, autoLayout, dimensions)}
            borderColor={accent}
            backdropGradient={pal.photoBackdrop}
            fallbackInitials={c.speakerName}
            onFramingChange={onFramingChange}
            onImageDrop={onImageDrop}
            onAutoRemoveBg={onAutoRemoveBg}
            removingBg={removingBg}
          />
          <p style={{ fontSize: px(16, 12), color: pal.primaryDeep }} className="font-extrabold leading-tight truncate w-full">
            {c.speakerName || 'Featured Speaker'}
          </p>
        </div>
      </div>

      {editorConfig.visibleSections.platform !== false && (c.date || c.time) && (
        <div className="relative z-10">
          <PosterEventDateSection date={c.date} time={c.time} platform={c.platform} palette={pal} fontSize={px(18, 13)} />
        </div>
      )}

      {/* Featured Highlight Full-Width Bento Card */}
      {heroSection && (
        <DraggableScheduleSection row={heroSection}>
          <div className="relative z-10 rounded-3xl bg-white/97 text-[#06133D] border-2 overflow-hidden shadow-xl" style={{ borderColor: accent }}>
            <div className="px-5 py-2.5 text-white flex items-center justify-between" style={{ background: pal.bannerGradient }}>
              <span style={{ fontSize: px(22, 15), color: '#F4C542' }} className="font-extrabold uppercase">
                ★ {heroSection.title}
              </span>
              {heroSection.time && (
                <span className="px-3 py-0.5 rounded-full bg-[#F4C542] text-[#06133D] text-xs font-extrabold">
                  {heroSection.time}
                </span>
              )}
            </div>
            <div className="p-4 grid grid-cols-12 gap-3 items-center text-left">
              <div className="col-span-5 border-r pr-3" style={{ borderColor: pal.borderTint }}>
                <p style={{ fontSize: px(19, 13), color: pal.primaryDeep }} className="font-extrabold">
                  {heroSection.subtitle || heroSection.assignee}
                </p>
                {heroSection.subtitle && heroSection.assignee && (
                  <p style={{ fontSize: px(15, 11), color: pal.primaryBright }} className="font-bold mt-0.5">
                    Lead: {heroSection.assignee}
                  </p>
                )}
              </div>
              <div className="col-span-7 flex flex-wrap gap-1.5">
                {heroSection.subItems && heroSection.subItems.length > 0 ? (
                  heroSection.subItems.map((s, idx) => (
                    <span key={idx} style={{ fontSize: px(15, 11) }} className="px-3 py-1 rounded-xl bg-slate-100 border border-slate-200 font-bold">
                      {idx + 1}. {s}
                    </span>
                  ))
                ) : (
                  <p style={{ fontSize: px(16, 12) }} className="font-semibold text-slate-600">{c.bibleQuote}</p>
                )}
              </div>
            </div>
          </div>
        </DraggableScheduleSection>
      )}

      {/* Remaining Mosaic Bento Grid */}
      {restSections.length > 0 && (
        <div className="relative z-10 grid grid-cols-2 gap-3">
          {restSections.map((row, idx) => (
            <DraggableScheduleSection key={row.id ?? idx} row={row}>
              <div className="rounded-2xl bg-white/96 text-[#06133D] border-2 p-3.5 shadow-lg flex flex-col justify-between gap-1.5 text-left" style={{ borderColor: pal.borderTint }}>
                <div className="flex items-center justify-between gap-2 border-b pb-1.5" style={{ borderColor: pal.borderTint }}>
                  <span style={{ fontSize: px(18, 13), color: pal.primaryDeep }} className="font-extrabold uppercase truncate">
                    {row.title}
                  </span>
                  {row.time && (
                    <span className="px-2 py-0.5 rounded-md text-white text-[11px] font-extrabold shrink-0" style={{ backgroundColor: pal.primaryBright }}>
                      {row.time}
                    </span>
                  )}
                </div>
                {row.subItems && row.subItems.length > 0 ? (
                  <ul className="space-y-1">
                    {row.subItems.map((s, sIdx) => (
                      <li key={sIdx} style={{ fontSize: px(15, 11) }} className="font-bold flex items-start gap-1.5">
                        <span style={{ color: pal.primaryBright }} className="font-black">▸</span>
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p style={{ fontSize: px(16, 12) }} className="font-bold">{row.subtitle || row.assignee}</p>
                )}
              </div>
            </DraggableScheduleSection>
          ))}
        </div>
      )}

      <CustomFieldChips c={c} px={px} accent={accent} />

      <div className="relative z-10">
        <PosterOrnateRibbon text="All Are Welcome • Worship With Us" palette={pal} variant="gold" fontSize={px(20, 13)} />
      </div>

      <div className="relative z-10">
        <PosterBrandFooter
          churchName={churchName}
          platform={c.platform}
          dateOrTime={[c.date, c.time].filter(Boolean).join(' • ')}
          accentColor="#F4C542"
          lightSurface={pal.light}
          palette={pal}
          compact
        />
      </div>
    </div>
  );
};

/* 24. LESSON TIMELINE MATRIX (Diagonal Chevron Sweep + 3x2 Daily Tiles + Panel Bar) */
export const LessonTimelineStudyLayout: React.FC<SpecialtyLayoutProps> = ({
  c,
  dimensions,
  editorConfig,
  autoLayout,
  logoSrc,
  churchName,
  onLogoOffsetChange,
}) => {
  const px = (b: number, m = 14) => computeScaledText(b, editorConfig, autoLayout, m);
  const pal = getThemePalette(editorConfig);
  const accent = pal.accent;
  const fontHeading = getFontFamilyCss(editorConfig.fontFamily);

  return (
    <div
      style={{
        width: dimensions.width,
        minHeight: editorConfig.autoResizePage === false ? dimensions.height : undefined,
        height: editorConfig.autoResizePage === false ? dimensions.height : 'auto',
        ...getBackgroundCss(editorConfig),
        padding: Math.round(24 * autoLayout.computedSpacingScale),
        color: pal.text,
      }}
      className={`relative overflow-hidden flex flex-col ${
        editorConfig.autoResizePage === false ? 'justify-between' : 'justify-start'
      } gap-2.5 select-none`}
    >
      {/* Chevron Sweep Header Ornament */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 1080 1920" preserveAspectRatio="none">
        <polygon points="0,0 1080,0 1080,260 540,360 0,260" fill={pal.primaryDeep} fillOpacity={pal.light ? '0.18' : '0.68'} />
        <polyline points="0,260 540,360 1080,260" fill="none" stroke="#F4C542" strokeWidth="8" />
      </svg>

      {editorConfig.logoPlacement !== 'bottom-center' && (
        <div className="relative z-10 flex items-center justify-between gap-3">
          <PosterLogoSlot logoSrc={logoSrc} churchName={churchName} config={editorConfig} baseSize={106} onLogoOffsetChange={onLogoOffsetChange} />
          <PosterOrnateRibbon text={c.badgeText || 'Sabbath School Study'} palette={pal} variant="gold" fontSize={px(18, 12)} />
        </div>
      )}

      <PosterExecutiveHeader
        superTitle={c.superTitle}
        badgeText="WEEKLY LESSON ROUNDTABLE"
        title={c.title}
        subtitle={c.subtitle}
        palette={pal}
        fontFamilyCss={fontHeading}
        titleFontSize={Math.round(px(54, 28) * autoLayout.headerScale)}
        subtitleFontSize={px(23, 14)}
        headlineStyleProps={getHeadlineStyleProps(editorConfig)}
      />

      {/* 3x2 Six-Day Study Matrix (Completely Distinct From 2-Col Lesson) */}
      {c.secondaryLeaders.length > 0 && (
        <div className="relative z-10 space-y-2">
          <div className="flex items-center justify-between px-2">
            <span style={{ fontSize: px(16, 12), color: accent }} className="font-extrabold uppercase tracking-widest">
              Weekly Lesson Study Matrix
            </span>
            <span style={{ fontSize: px(15, 11) }} className="font-bold opacity-90">
              {c.introText}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2.5">
            {c.secondaryLeaders.map((sl, i) => (
              <div
                key={i}
                className="rounded-2xl bg-white/96 text-[#06133D] border-2 p-3 text-center shadow-lg flex flex-col justify-center"
                style={{ borderColor: pal.borderTint }}
              >
                <span className="inline-block mx-auto px-3 py-0.5 rounded-full text-white text-[11px] font-extrabold uppercase tracking-wider" style={{ backgroundColor: pal.primaryBright }}>
                  {sl.label}
                </span>
                <p style={{ fontSize: px(17, 12) }} className="font-extrabold mt-1.5 truncate">
                  {sl.value}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {editorConfig.visibleSections.platform !== false && (c.date || c.time) && (
        <div className="relative z-10">
          <PosterEventDateSection date={c.date} time={c.time} platform={c.platform} palette={pal} fontSize={px(18, 13)} />
        </div>
      )}

      {/* Full-Width Horizontal Discussion Panel Strip */}
      {c.scheduleRows.length > 0 && (
        <div className="relative z-10 rounded-3xl bg-white/96 text-[#06133D] border-2 p-4 shadow-xl space-y-2.5" style={{ borderColor: accent }}>
          <p style={{ fontSize: px(18, 13), color: pal.primaryDeep }} className="font-extrabold uppercase tracking-wider text-center">
            Lesson Roundtable Contributors
          </p>
          <div className="flex flex-wrap justify-center gap-2.5">
            {c.scheduleRows.map((p, i) => (
              <DraggableScheduleSection key={p.id ?? i} row={p}>
                <div className="px-4 py-2 rounded-2xl border-2 bg-slate-50 flex items-center gap-2 shadow-2xs" style={{ borderColor: pal.primaryBright }}>
                  <span className="w-6 h-6 rounded-full bg-[#F4C542] text-[#06133D] text-xs font-black flex items-center justify-center">
                    {i + 1}
                  </span>
                  <div className="text-left">
                    <p style={{ fontSize: px(16, 12), color: pal.primaryDeep }} className="font-extrabold leading-tight">{p.title}</p>
                    <p style={{ fontSize: px(13, 10), color: pal.primaryBright }} className="font-bold">{p.assignee}</p>
                  </div>
                </div>
              </DraggableScheduleSection>
            ))}
          </div>
          {c.footerNote && (
            <p style={{ fontSize: px(15, 11), color: pal.primaryMid }} className="text-center font-extrabold pt-1 border-t border-slate-200">
              {c.footerNote}
            </p>
          )}
        </div>
      )}

      <CustomFieldChips c={c} px={px} accent={accent} />

      <div className="relative z-10">
        <PosterBrandFooter
          churchName={churchName}
          platform={c.platform}
          dateOrTime={[c.date, c.time].filter(Boolean).join(' • ')}
          accentColor="#F4C542"
          lightSurface={pal.light}
          palette={pal}
          compact
        />
      </div>
    </div>
  );
};

/* 25. LESSON ROUNDTABLE SPOTLIGHT (Seal Crest + Full-Width Tiered Study Cards) */
export const LessonSpotlightCardsLayout: React.FC<SpecialtyLayoutProps> = ({
  c,
  dimensions,
  editorConfig,
  autoLayout,
  logoSrc,
  churchName,
  onLogoOffsetChange,
}) => {
  const px = (b: number, m = 14) => computeScaledText(b, editorConfig, autoLayout, m);
  const pal = getThemePalette(editorConfig);
  const accent = pal.accent;
  const fontHeading = getFontFamilyCss(editorConfig.fontFamily);

  return (
    <div
      style={{
        width: dimensions.width,
        minHeight: editorConfig.autoResizePage === false ? dimensions.height : undefined,
        height: editorConfig.autoResizePage === false ? dimensions.height : 'auto',
        ...getBackgroundCss(editorConfig),
        padding: Math.round(24 * autoLayout.computedSpacingScale),
        color: pal.text,
      }}
      className={`relative overflow-hidden flex flex-col ${
        editorConfig.autoResizePage === false ? 'justify-between' : 'justify-start'
      } gap-2.5 select-none`}
    >
      {/* Split Circle Emblem Top Header */}
      <div className="relative z-10 rounded-3xl bg-white/96 text-[#06133D] border-2 p-4 shadow-xl grid grid-cols-12 gap-4 items-center" style={{ borderColor: accent }}>
        <div className="col-span-4 flex flex-col items-center">
          {editorConfig.logoPlacement !== 'bottom-center' && (
            <PosterLogoSlot logoSrc={logoSrc} churchName={churchName} config={editorConfig} baseSize={106} onLogoOffsetChange={onLogoOffsetChange} />
          )}
        </div>
        <div className="col-span-8 text-left space-y-1 border-l-2 pl-4" style={{ borderColor: pal.borderTint }}>
          <span className="px-3 py-0.5 rounded-full text-white text-xs font-extrabold uppercase tracking-widest" style={{ backgroundColor: pal.primaryBright }}>
            {c.badgeText || 'Sabbath School Discussion'}
          </span>
          <h1
            style={{
              fontFamily: fontHeading,
              fontSize: Math.round(px(46, 24) * autoLayout.headerScale),
              color: pal.primaryDeep,
              ...getHeadlineStyleProps(editorConfig),
            }}
            className="font-black uppercase leading-[1.04]"
          >
            {c.title}
          </h1>
          {c.subtitle && (
            <p style={{ fontSize: px(18, 12), color: pal.primaryMid }} className="font-bold italic">
              {c.subtitle}
            </p>
          )}
        </div>
      </div>

      {/* Horizontal Daily Teacher Tag Ribbon */}
      {c.secondaryLeaders.length > 0 && (
        <div className="relative z-10 rounded-2xl border-2 p-3 text-white shadow-lg" style={{ background: pal.bannerGradient, borderColor: accent }}>
          <p style={{ fontSize: px(14, 11), color: '#F4C542' }} className="font-extrabold uppercase tracking-[0.2em] text-center mb-2">
            Daily Bible Study Timetable
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {c.secondaryLeaders.map((sl, i) => (
              <span key={i} className="px-3.5 py-1.5 rounded-xl bg-white text-[#06133D] text-xs font-extrabold shadow">
                <strong style={{ color: pal.primaryBright }}>{sl.label}:</strong> {sl.value}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Full-Width Stacked Contributor Cards */}
      {c.scheduleRows.length > 0 && (
        <div className="relative z-10 space-y-2">
          {c.scheduleRows.map((p, i) => (
            <DraggableScheduleSection key={p.id ?? i} row={p}>
              <div className="rounded-2xl bg-white/96 text-[#06133D] border-l-8 px-4 py-3 shadow-md flex items-center justify-between gap-3" style={{ borderColor: accent }}>
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-8 h-8 rounded-xl text-white font-extrabold flex items-center justify-center shrink-0" style={{ backgroundColor: pal.primaryMid }}>
                    {i + 1}
                  </span>
                  <p style={{ fontSize: px(20, 14), color: pal.primaryDeep }} className="font-extrabold truncate">
                    {p.title}
                  </p>
                </div>
                <span className="px-3 py-1 rounded-full bg-slate-100 text-xs font-extrabold text-slate-700 shrink-0">
                  {p.assignee}
                </span>
              </div>
            </DraggableScheduleSection>
          ))}
        </div>
      )}

      {editorConfig.visibleSections.platform !== false && (c.date || c.time) && (
        <div className="relative z-10">
          <PosterEventDateSection date={c.date} time={c.time} platform={c.platform} palette={pal} fontSize={px(18, 13)} />
        </div>
      )}

      <CustomFieldChips c={c} px={px} accent={accent} />

      <div className="relative z-10">
        <PosterOrnateRibbon text={c.footerNote || 'Study To Show Thyself Approved'} palette={pal} variant="gold" fontSize={px(19, 13)} />
      </div>

      <div className="relative z-10">
        <PosterBrandFooter
          churchName={churchName}
          platform={c.platform}
          dateOrTime={[c.date, c.time].filter(Boolean).join(' • ')}
          accentColor="#F4C542"
          lightSurface={pal.light}
          palette={pal}
          compact
        />
      </div>
    </div>
  );
};

/* 26. PRAYER ALTAR SUNBURST TOWER SPLIT (Week of Prayer Distinct Asymmetric Design) */
export const PrayerAltarRaysLayout: React.FC<SpecialtyLayoutProps> = ({
  c,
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
  const px = (b: number, m = 14) => computeScaledText(b, editorConfig, autoLayout, m);
  const pal = getThemePalette(editorConfig);
  const accent = pal.accent;
  const fontHeading = getFontFamilyCss(editorConfig.fontFamily);

  return (
    <div
      style={{
        width: dimensions.width,
        minHeight: editorConfig.autoResizePage === false ? dimensions.height : undefined,
        height: editorConfig.autoResizePage === false ? dimensions.height : 'auto',
        ...getBackgroundCss(editorConfig),
        padding: Math.round(24 * autoLayout.computedSpacingScale),
        color: pal.text,
      }}
      className={`relative overflow-hidden flex flex-col ${
        editorConfig.autoResizePage === false ? 'justify-between' : 'justify-start'
      } gap-2.5 select-none`}
    >
      {/* Radiant Sunburst Light Beams & Double Sanctuary Border */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 1080 1920" preserveAspectRatio="none">
        <circle cx="540" cy="240" r="460" fill="#F4C542" fillOpacity="0.1" />
        <polygon points="540,60 40,1200 220,1200" fill="#F4C542" fillOpacity="0.06" />
        <polygon points="540,60 860,1200 1040,1200" fill="#F4C542" fillOpacity="0.06" />
        <rect x="22" y="22" width="1036" height="1876" rx="32" fill="none" stroke={accent} strokeOpacity="0.65" strokeWidth="4" />
        <rect x="36" y="36" width="1008" height="1848" rx="24" fill="none" stroke={pal.borderTint} strokeOpacity="0.42" strokeWidth="2" />
      </svg>

      {editorConfig.logoPlacement !== 'bottom-center' && (
        <div className="relative z-10 flex items-center justify-center">
          <PosterLogoSlot logoSrc={logoSrc} churchName={churchName} config={editorConfig} baseSize={112} onLogoOffsetChange={onLogoOffsetChange} />
        </div>
      )}

      <PosterExecutiveHeader
        superTitle={c.superTitle}
        badgeText={c.badgeText || 'WEEK OF PRAYER REVIVAL'}
        title={c.title}
        subtitle={c.subtitle}
        palette={pal}
        fontFamilyCss={fontHeading}
        titleFontSize={Math.round(px(58, 28) * autoLayout.headerScale)}
        subtitleFontSize={px(23, 14)}
        headlineStyleProps={getHeadlineStyleProps(editorConfig)}
      />

      {/* Asymmetric Split Tower: Left Speaker Tower + Right Scripture/Theme Cards */}
      <div className="relative z-10 grid grid-cols-12 gap-3.5 items-stretch">
        <div className="col-span-5 rounded-3xl bg-white/96 text-[#06133D] border-2 p-4 flex flex-col items-center justify-center gap-2 shadow-xl" style={{ borderColor: accent }}>
          <FramedSpeakerPhoto
            src={c.speakerPhoto}
            alt={c.speakerName || 'Prayer Speaker'}
            framing={editorConfig.speakerFraming}
            sizePx={computeAdaptivePhotoSize(230, editorConfig.speakerFraming, autoLayout, dimensions)}
            borderColor={accent}
            backdropGradient={pal.photoBackdrop}
            fallbackInitials={c.speakerName}
            onFramingChange={onFramingChange}
            onImageDrop={onImageDrop}
            onAutoRemoveBg={onAutoRemoveBg}
            removingBg={removingBg}
          />
          <p style={{ fontSize: px(12, 10), color: pal.primaryBright }} className="font-extrabold uppercase tracking-widest">
            Evening Messenger
          </p>
          <p style={{ fontSize: px(22, 15), color: pal.primaryDeep }} className="font-extrabold text-center leading-tight">
            {c.speakerName}
          </p>
        </div>

        <div className="col-span-7 flex flex-col gap-3 justify-between">
          <div className="rounded-3xl border-2 p-4 text-white shadow-xl flex-1 flex flex-col justify-center" style={{ background: pal.bannerGradient, borderColor: accent }}>
            <p style={{ fontSize: px(13, 10), color: '#F4C542' }} className="font-extrabold uppercase tracking-widest">
              Focus Theme
            </p>
            <p style={{ fontSize: px(26, 16) }} className="font-extrabold leading-snug mt-1">
              {c.subtitle}
            </p>
          </div>
          {c.bibleRef && (
            <div className="rounded-3xl bg-white/96 text-[#06133D] border-2 p-4 shadow-xl" style={{ borderColor: pal.borderTint }}>
              <p style={{ fontSize: px(13, 10), color: pal.primaryBright }} className="font-extrabold uppercase tracking-widest">
                Anchor Scripture
              </p>
              <p style={{ fontSize: px(20, 14) }} className="font-extrabold mt-0.5">
                {c.bibleRef.replace('Key Text: ', '')}
              </p>
              {c.bibleQuote && (
                <p style={{ fontFamily: '"Cormorant Garamond", serif', fontSize: px(20, 14) }} className="italic font-semibold text-slate-700 mt-1">
                  “{c.bibleQuote}”
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {editorConfig.visibleSections.platform !== false && (c.date || c.time) && (
        <div className="relative z-10">
          <PosterEventDateSection date={c.date} time={c.time} platform={c.platform} palette={pal} fontSize={px(18, 13)} />
        </div>
      )}

      {c.secondaryLeaders.length > 0 && (
        <div className="relative z-10 grid grid-cols-2 gap-3">
          {c.secondaryLeaders.map((sl, i) => (
            <div key={i} className="rounded-2xl bg-white/96 text-[#06133D] border-2 px-4 py-2.5 flex items-center justify-between shadow" style={{ borderColor: pal.borderTint }}>
              <span style={{ fontSize: px(15, 11), color: pal.primaryBright }} className="font-extrabold uppercase">{sl.label}</span>
              <span style={{ fontSize: px(16, 12) }} className="font-extrabold">{sl.value}</span>
            </div>
          ))}
        </div>
      )}

      <CustomFieldChips c={c} px={px} accent={accent} />

      <div className="relative z-10">
        <PosterBrandFooter
          churchName={churchName}
          platform={c.platform}
          dateOrTime={[c.date, c.time].filter(Boolean).join(' • ')}
          accentColor="#F4C542"
          lightSurface={pal.light}
          palette={pal}
          compact
        />
      </div>
    </div>
  );
};

/* 27. ANNOUNCEMENT ASYMMETRIC BENTO BOARD (Pinned Top Spotlight Notice + 2-Col Sub-Cards) */
export const AnnouncementBentoBoardLayout: React.FC<SpecialtyLayoutProps> = ({
  c,
  dimensions,
  editorConfig,
  autoLayout,
  logoSrc,
  churchName,
  onLogoOffsetChange,
}) => {
  const px = (b: number, m = 14) => computeScaledText(b, editorConfig, autoLayout, m);
  const pal = getThemePalette(editorConfig);
  const accent = pal.accent;
  const fontHeading = getFontFamilyCss(editorConfig.fontFamily);
  const heroNotice = c.cards[0];
  const otherNotices = c.cards.slice(1);

  return (
    <div
      style={{
        width: dimensions.width,
        minHeight: editorConfig.autoResizePage === false ? dimensions.height : undefined,
        height: editorConfig.autoResizePage === false ? dimensions.height : 'auto',
        ...getBackgroundCss(editorConfig),
        padding: Math.round(24 * autoLayout.computedSpacingScale),
        color: pal.text,
      }}
      className={`relative overflow-hidden flex flex-col ${
        editorConfig.autoResizePage === false ? 'justify-between' : 'justify-start'
      } gap-2.5 select-none`}
    >
      {/* Top Banner + Ribbon */}
      <div className="relative z-10 flex items-center justify-between gap-4">
        {editorConfig.logoPlacement !== 'bottom-center' && (
          <PosterLogoSlot logoSrc={logoSrc} churchName={churchName} config={editorConfig} baseSize={106} onLogoOffsetChange={onLogoOffsetChange} />
        )}
        <div className="flex-1 rounded-3xl text-white px-5 py-4 border-2 shadow-xl text-left" style={{ background: pal.bannerGradient, borderColor: '#F4C542' }}>
          <p style={{ fontSize: px(14, 11), color: '#F4C542' }} className="font-extrabold uppercase tracking-[0.22em]">
            ✦ {c.superTitle} ✦
          </p>
          <h1
            style={{
              fontFamily: fontHeading,
              fontSize: Math.round(px(50, 26) * autoLayout.headerScale),
              ...getHeadlineStyleProps(editorConfig),
            }}
            className="font-black uppercase leading-[1.03] drop-shadow-[0_3px_10px_rgba(0,0,0,0.4)]"
          >
            {c.title}
          </h1>
        </div>
      </div>

      {editorConfig.visibleSections.platform !== false && (c.date || c.time) && (
        <div className="relative z-10">
          <PosterEventDateSection date={c.date} time={c.time} platform={c.platform} palette={pal} fontSize={px(18, 13)} />
        </div>
      )}

      {/* Pinned Top Featured Announcement Hero Card */}
      {heroNotice && (
        <div className="relative z-10 rounded-3xl bg-white/97 text-[#06133D] border-2 overflow-hidden shadow-2xl" style={{ borderColor: accent }}>
          <div className="px-5 py-2.5 text-white flex items-center justify-between" style={{ background: pal.bannerGradient }}>
            <span style={{ fontSize: px(20, 14), color: '#F4C542' }} className="font-extrabold uppercase flex items-center gap-2">
              <Bell className="w-5 h-5" />
              Featured Notice: {heroNotice.title}
            </span>
            {heroNotice.meta && (
              <span className="px-3 py-0.5 rounded-full bg-[#F4C542] text-[#06133D] text-xs font-extrabold">
                {heroNotice.meta}
              </span>
            )}
          </div>
          <div className="p-4 text-left space-y-2">
            <p style={{ fontSize: px(19, 13) }} className="font-semibold leading-snug">
              {heroNotice.description}
            </p>
            {heroNotice.stat && (
              <div className="inline-block px-4 py-1.5 rounded-xl bg-amber-50 border border-amber-300 text-xs font-extrabold text-amber-900">
                {heroNotice.stat}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 2-Column Remaining Announcements Mosaic */}
      {otherNotices.length > 0 && (
        <div className="relative z-10 grid grid-cols-2 gap-3.5">
          {otherNotices.map((card, idx) => (
            <div key={idx} className="rounded-2xl bg-white/96 text-[#06133D] border-2 p-4 shadow-lg text-left space-y-1.5" style={{ borderColor: pal.borderTint }}>
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-lg text-white text-xs font-extrabold flex items-center justify-center shrink-0" style={{ backgroundColor: pal.primaryBright }}>
                  {idx + 2}
                </span>
                <p style={{ fontSize: px(18, 13), color: pal.primaryDeep }} className="font-extrabold leading-tight">
                  {card.title}
                </p>
              </div>
              {card.meta && (
                <p style={{ fontSize: px(13, 10), color: pal.primaryBright }} className="font-extrabold uppercase tracking-wider">
                  {card.meta}
                </p>
              )}
              <p style={{ fontSize: px(15, 11) }} className="font-medium text-slate-700 leading-snug">
                {card.description}
              </p>
            </div>
          ))}
        </div>
      )}

      <CustomFieldChips c={c} px={px} accent={accent} />

      <div className="relative z-10">
        <PosterOrnateRibbon text="Stay Connected • All Are Welcome" palette={pal} variant="gold" fontSize={px(20, 13)} />
      </div>

      <div className="relative z-10">
        <PosterBrandFooter
          churchName={churchName}
          platform={c.platform}
          dateOrTime={[c.date, c.time].filter(Boolean).join(' • ')}
          accentColor="#F4C542"
          lightSurface={pal.light}
          palette={pal}
          compact
        />
      </div>
    </div>
  );
};

/* 28. SACRED MUSIC & CHOIR SABBATH SYMPHONY (Musical Staff Wave + Two-Column Choir & Hymns) */
export const MusicSabbathSymphonyLayout: React.FC<SpecialtyLayoutProps> = ({
  c,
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
  const px = (b: number, m = 14) => computeScaledText(b, editorConfig, autoLayout, m);
  const pal = getThemePalette(editorConfig);
  const accent = pal.accent;
  const fontHeading = getFontFamilyCss(editorConfig.fontFamily);
  const leftRows = c.scheduleRows.filter((r, i) => (r.column ? r.column === 'left' : i % 2 === 0));
  const rightRows = c.scheduleRows.filter((r, i) => (r.column ? r.column === 'right' : i % 2 === 1));

  return (
    <div
      style={{
        width: dimensions.width,
        minHeight: editorConfig.autoResizePage === false ? dimensions.height : undefined,
        height: editorConfig.autoResizePage === false ? dimensions.height : 'auto',
        ...getBackgroundCss(editorConfig),
        padding: Math.round(24 * autoLayout.computedSpacingScale),
        color: pal.text,
      }}
      className={`relative overflow-hidden flex flex-col ${
        editorConfig.autoResizePage === false ? 'justify-between' : 'justify-start'
      } gap-2.5 select-none`}
    >
      {/* Musical Staff & Golden Clef Acoustic Waves */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 1080 1920" preserveAspectRatio="none">
        <path d="M0,290 Q270,210 540,290 T1080,290" fill="none" stroke="#F4C542" strokeOpacity="0.32" strokeWidth="3.5" />
        <path d="M0,315 Q270,235 540,315 T1080,315" fill="none" stroke="#F4C542" strokeOpacity="0.22" strokeWidth="2.5" />
        <path d="M0,340 Q270,260 540,340 T1080,340" fill="none" stroke={pal.borderTint} strokeOpacity="0.22" strokeWidth="2" />
        <path d="M0,1520 Q360,1420 720,1520 T1080,1470" fill="none" stroke="#F4C542" strokeOpacity="0.28" strokeWidth="3" />
        <rect x="22" y="22" width="1036" height="1876" rx="30" fill="none" stroke={accent} strokeOpacity="0.45" strokeWidth="3.5" />
      </svg>

      {/* Header Crest with Musical Emblem */}
      <div className="relative z-10 flex items-center justify-between gap-4">
        {editorConfig.logoPlacement !== 'bottom-center' && (
          <PosterLogoSlot logoSrc={logoSrc} churchName={churchName} config={editorConfig} baseSize={110} onLogoOffsetChange={onLogoOffsetChange} />
        )}
        <div className="inline-flex items-center gap-2.5 px-5 py-2 rounded-full bg-white/95 border-2 text-[#06133D] shadow-lg shrink-0" style={{ borderColor: accent }}>
          <span className="w-8 h-8 rounded-full flex items-center justify-center text-white" style={{ backgroundColor: pal.primaryBright }}>
            <Music className="w-4 h-4 text-[#F4C542]" />
          </span>
          <div className="text-left leading-tight">
            <p className="text-[11px] font-extrabold uppercase tracking-widest" style={{ color: pal.primaryBright }}>
              Sacred Music Dept.
            </p>
            <p className="text-sm font-extrabold uppercase">Psalms, Hymns &amp; Choirs</p>
          </div>
        </div>
      </div>

      {/* Ornate Ribbon & Title Box */}
      <PosterExecutiveHeader
        superTitle={c.superTitle}
        badgeText="O SING UNTO THE LORD A NEW SONG"
        title={c.title}
        subtitle={c.subtitle}
        palette={pal}
        fontFamilyCss={fontHeading}
        titleFontSize={Math.round(px(56, 28) * autoLayout.headerScale)}
        subtitleFontSize={px(23, 14)}
        headlineStyleProps={getHeadlineStyleProps(editorConfig)}
      />

      {/* Music Director / Featured Choir Spotlight Card */}
      <div className="relative z-10 rounded-3xl bg-white/96 text-[#06133D] border-2 p-4 shadow-xl flex items-center gap-5" style={{ borderColor: accent }}>
        <FramedSpeakerPhoto
          src={c.speakerPhoto}
          alt={c.speakerName || 'Music Director'}
          framing={editorConfig.speakerFraming}
          sizePx={computeAdaptivePhotoSize(220, editorConfig.speakerFraming, autoLayout, dimensions)}
          borderColor={accent}
          backdropGradient={pal.photoBackdrop}
          fallbackInitials={c.speakerName || '♪'}
          onFramingChange={onFramingChange}
          onImageDrop={onImageDrop}
          onAutoRemoveBg={onAutoRemoveBg}
          removingBg={removingBg}
        />
        <div className="flex-1 text-left space-y-1.5 min-w-0">
          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-white text-[11px] font-extrabold uppercase tracking-wider" style={{ backgroundColor: pal.primaryBright }}>
            <Music className="w-3.5 h-3.5 text-[#F4C542]" />
            <span>Music Director / Featured Choir</span>
          </div>
          <p style={{ fontFamily: fontHeading, fontSize: px(30, 18), color: pal.primaryDeep }} className="font-extrabold truncate">
            {c.speakerName || 'Seventh Day Chorale'}
          </p>
          {c.introText && (
            <p style={{ fontSize: px(15, 11) }} className="font-semibold text-slate-600 line-clamp-2">
              {c.introText}
            </p>
          )}
          {c.additionalGuests.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {c.additionalGuests.map((g, idx) => (
                <span key={idx} className="px-2.5 py-0.5 rounded-lg bg-slate-100 border border-slate-200 text-xs font-extrabold text-[#06133D]">
                  ♪ {g.name}{g.roleOrChurch ? ` (${g.roleOrChurch})` : ''}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {editorConfig.visibleSections.platform !== false && (c.date || c.time) && (
        <div className="relative z-10">
          <PosterEventDateSection date={c.date} time={c.time} platform={c.platform} palette={pal} fontSize={px(18, 13)} />
        </div>
      )}

      {/* Two-Column Sacred Music Programme / Concert Lineup */}
      <div className="relative z-10 grid grid-cols-2 gap-3.5 items-start">
        {[
          { label: 'Morning Praise & Hymns', items: leftRows },
          { label: 'Special Songs & Concert', items: rightRows },
        ].map((col, cIdx) => (
          <div key={cIdx} className="space-y-3">
            {col.items.map((row, idx) => (
              <div key={idx} className="rounded-3xl bg-white/96 text-[#06133D] border-2 overflow-hidden shadow-lg" style={{ borderColor: pal.borderTint }}>
                <div className="px-4 py-2 text-white flex items-center justify-between gap-2" style={{ background: pal.bannerGradient }}>
                  <span style={{ fontSize: px(19, 13), color: '#F4C542' }} className="font-extrabold uppercase flex items-center gap-1.5">
                    <Music className="w-4 h-4 shrink-0" />
                    {row.title}
                  </span>
                  {row.time && (
                    <span className="px-2 py-0.5 rounded-full bg-white/15 text-xs font-extrabold shrink-0">
                      {row.time}
                    </span>
                  )}
                </div>
                <div className="p-3.5 space-y-1.5 text-left">
                  {row.subtitle && (
                    <p style={{ fontSize: px(17, 13), color: pal.primaryBright }} className="font-extrabold">
                      {row.subtitle}
                    </p>
                  )}
                  {row.subItems && row.subItems.length > 0 ? (
                    <ol className="space-y-1">
                      {row.subItems.map((sub, sIdx) => (
                        <li key={sIdx} style={{ fontSize: px(16, 12) }} className="font-bold flex items-start gap-2">
                          <span className="w-5 h-5 rounded-full text-white text-[11px] font-extrabold flex items-center justify-center shrink-0" style={{ backgroundColor: pal.primaryBright }}>
                            ♪
                          </span>
                          <span>{sub}</span>
                        </li>
                      ))}
                    </ol>
                  ) : (
                    <p style={{ fontSize: px(16, 12) }} className="font-bold">{row.assignee}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>

      <CustomFieldChips c={c} px={px} accent={accent} hideGuests palette={pal} />

      <div className="relative z-10">
        <PosterOrnateRibbon
          text={c.bibleQuote || 'Let Everything That Hath Breath Praise The Lord'}
          palette={pal}
          variant="gold"
          fontSize={px(19, 13)}
        />
      </div>

      {editorConfig.logoPlacement === 'bottom-center' && (
        <div className="relative z-10">
          <PosterLogoSlot logoSrc={logoSrc} churchName={churchName} config={editorConfig} baseSize={115} onLogoOffsetChange={onLogoOffsetChange} />
        </div>
      )}

      <div className="relative z-10">
        <PosterBrandFooter
          churchName={churchName}
          platform={c.platform}
          dateOrTime={[c.date, c.time].filter(Boolean).join(' • ')}
          accentColor="#F4C542"
          lightSurface={pal.light}
          palette={pal}
          compact
        />
      </div>
    </div>
  );
};

/* 25. THANKSGIVING & OUTREACH – SILK LINEN, FOREST PINE & BURNISHED BRASS HARVEST EDITION */
export const ThanksgivingBlessingsLayout: React.FC<SpecialtyLayoutProps> = ({
  c,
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
  const px = (b: number, m = 15) => computeScaledText(b, editorConfig, autoLayout, m);
  const pal = getThemePalette(editorConfig);
  const fontHeading = getFontFamilyCss(editorConfig.fontFamily);
  const itemCards =
    c.highlights.length > 0 ? c.highlights : ['Sugar', 'Unga', 'Cooking Oil', 'Soap'];

  return (
    <div
      style={{
        width: dimensions.width,
        minHeight: editorConfig.autoResizePage === false ? dimensions.height : undefined,
        height: editorConfig.autoResizePage === false ? dimensions.height : 'auto',
        background:
          editorConfig.backgroundStyle === 'sunlit-thanksgiving'
            ? 'radial-gradient(circle at 50% 18%, rgba(245, 197, 66, 0.24) 0%, transparent 48%), radial-gradient(circle at 12% 84%, rgba(20, 83, 62, 0.1) 0%, transparent 45%), linear-gradient(170deg, #FDFBF6 0%, #F6EFE0 55%, #EEE4CE 100%)'
            : getBackgroundCss(editorConfig).background,
        padding: Math.round(28 * autoLayout.computedSpacingScale),
        color: pal.light ? '#123B2B' : pal.text,
      }}
      className={`relative overflow-hidden flex flex-col ${
        editorConfig.autoResizePage === false ? 'justify-between' : 'justify-start'
      } gap-3 select-none`}
    >
      {/* Delicate Gold & Forest Pine Architectural Frame */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 1080 1350" preserveAspectRatio="none">
        <rect x="20" y="20" width="1040" height="1310" rx="28" fill="none" stroke="#C59B38" strokeOpacity="0.62" strokeWidth="3" />
        <rect x="34" y="34" width="1012" height="1282" rx="20" fill="none" stroke="#164E38" strokeOpacity="0.28" strokeWidth="1.5" />
        <path d="M540,95 A240,240 0 0,1 780,335" fill="none" stroke="#C59B38" strokeOpacity="0.18" strokeWidth="2" />
      </svg>

      {/* Refined Editorial Top Lockup */}
      {editorConfig.logoPlacement !== 'bottom-center' && (
        <div className="relative z-10 flex items-center justify-between gap-3 pb-2 border-b border-[#C59B38]/40">
          <PosterLogoSlot
            logoSrc={logoSrc}
            churchName={churchName}
            config={editorConfig}
            baseSize={90}
            accentColor="#14533E"
            textColor={pal.light ? '#123B2B' : pal.text}
            onLogoOffsetChange={onLogoOffsetChange}
          />
          <div className="flex flex-col items-end shrink-0">
            <span
              className="px-4 py-1 rounded-full bg-[#123B2B] text-[#FDE68A] font-extrabold uppercase tracking-[0.22em] shadow-xs"
              style={{ fontSize: px(12, 10) }}
            >
              Harvest &amp; Benevolence
            </span>
            {c.date && (
              <span
                style={{ fontSize: px(15, 11) }}
                className="font-extrabold text-[#9A6B11] mt-1 tracking-widest uppercase"
              >
                {c.date}
              </span>
            )}
          </div>
        </div>
      )}

      {/* Split Editorial Composition: Typography Left + Arched Photo Medallion Right */}
      <div className="relative z-10 grid grid-cols-12 gap-4 items-center">
        <div className="col-span-7 text-left space-y-2.5 pr-1">
          <div className="flex items-center gap-2.5">
            <span className="h-[2px] w-10 bg-[#C59B38]" />
            <span
              style={{ fontSize: px(13, 10) }}
              className="font-extrabold uppercase tracking-[0.24em] text-[#14533E]"
            >
              {c.subtitle || "Sharing God's Blessings"}
            </span>
          </div>

          <h1
            style={{
              fontFamily: fontHeading,
              fontSize: Math.round(px(58, 28) * autoLayout.headerScale),
              color: pal.light ? '#0F3828' : pal.text,
            }}
            className="font-black uppercase leading-[0.98] tracking-tight"
          >
            {c.title}
          </h1>

          {c.introText && (
            <div className="inline-block px-4 py-1.5 rounded-xl bg-[#B45309] text-white shadow-sm">
              <p style={{ fontSize: px(17, 12) }} className="font-bold tracking-wide">
                {c.introText}
              </p>
            </div>
          )}

          {c.speakerName && (
            <p style={{ fontSize: px(13, 11) }} className="font-bold text-[#14533E] tracking-wider uppercase pt-0.5">
              Outreach Coordinator: {c.speakerName}
            </p>
          )}
        </div>

        {/* Clean Arched Photo Medallion (Supports Drag & Drop / Upload Photo Without Cluttered Boxes) */}
        <div
          className="col-span-5 flex flex-col items-center justify-center"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            const f = e.dataTransfer.files?.[0];
            if (f && f.type.startsWith('image/') && onImageDrop) {
              e.preventDefault();
              onImageDrop(f);
            }
          }}
        >
          <FramedSpeakerPhoto
            src={c.speakerPhoto}
            alt={c.speakerName || c.title}
            framing={{
              ...editorConfig.speakerFraming,
              shape: editorConfig.speakerFraming.shape || 'portrait',
              borderStyle: 'gold-crown',
            }}
            sizePx={computeAdaptivePhotoSize(280, editorConfig.speakerFraming, autoLayout, dimensions)}
            borderColor="#C59B38"
            backdropGradient="radial-gradient(circle at 50% 35%, #165B43 0%, #0E3A2B 70%, #072219 100%)"
            fallbackInitials="SDF"
            onFramingChange={onFramingChange}
            onImageDrop={onImageDrop}
            onAutoRemoveBg={onAutoRemoveBg}
            removingBg={removingBg}
          />
        </div>
      </div>

      {/* Editorial Clean Divider + Support Items Index */}
      <div className="relative z-10 rounded-3xl bg-white/88 backdrop-blur-xs border border-[#C59B38]/45 px-5 py-4 shadow-md space-y-3">
        <div className="flex items-center justify-between border-b border-[#C59B38]/25 pb-2">
          <span style={{ fontSize: px(13, 10) }} className="font-extrabold uppercase tracking-[0.22em] text-[#14533E]">
            Outreach Provision List
          </span>
          <span style={{ fontFamily: '"Cormorant Garamond", serif', fontSize: px(17, 12) }} className="italic font-bold text-[#9A6B11]">
            Give with a grateful heart
          </span>
        </div>

        <div className="grid grid-cols-2 gap-x-5 gap-y-2.5">
          {itemCards.map((item, idx) => (
            <div
              key={`${item}-${idx}`}
              className="flex items-center gap-3 pb-2 border-b border-[#14533E]/12 text-left"
            >
              <span
                style={{ fontFamily: '"Cinzel", Georgia, serif', fontSize: px(16, 12) }}
                className="w-8 h-8 rounded-full bg-[#123B2B] text-[#FDE68A] font-black flex items-center justify-center shrink-0"
              >
                {idx + 1}
              </span>
              <span style={{ fontSize: px(20, 13) }} className="font-extrabold text-[#123B2B] truncate">
                {item}
              </span>
            </div>
          ))}
        </div>
      </div>

      <CustomFieldChips c={c} px={px} accent="#B45309" palette={pal} />

      {/* Refined Forest Pine Bottom Scripture Bar */}
      <div className="relative z-10 rounded-2xl bg-gradient-to-r from-[#0E3628] via-[#154C39] to-[#0E3628] text-white px-6 py-3.5 shadow-xl flex flex-wrap items-center justify-between gap-3 border border-[#C59B38]/75">
        <div className="text-left flex-1 min-w-[210px]">
          {c.bibleQuote && (
            <p style={{ fontFamily: '"Cormorant Garamond", serif', fontSize: px(23, 14) }} className="italic font-semibold text-[#FEF3C7]">
              {c.bibleQuote} {c.bibleRef ? `— ${c.bibleRef}` : ''}
            </p>
          )}
          {c.footerNote && (
            <p style={{ fontSize: px(12, 10) }} className="font-extrabold text-[#F4C542] uppercase tracking-[0.2em] mt-1">
              {c.footerNote}
            </p>
          )}
        </div>
        {c.platform && (
          <span className="px-4 py-1.5 rounded-full bg-white/10 border border-[#F4C542]/55 text-xs font-extrabold text-[#FEF3C7] shrink-0">
            {c.platform}
          </span>
        )}
      </div>
    </div>
  );
};

/* 25B. THANKSGIVING HARVEST EMERALD & CHAMPAGNE CONSERVATION DIPTYCH */
export const ThanksgivingHarvestGoldLayout: React.FC<SpecialtyLayoutProps> = ({
  c,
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
  const px = (b: number, m = 15) => computeScaledText(b, editorConfig, autoLayout, m);
  const pal = getThemePalette(editorConfig);
  const fontHeading = getFontFamilyCss(editorConfig.fontFamily);
  const items = c.highlights.length > 0 ? c.highlights : ['Sugar', 'Unga', 'Cooking Oil', 'Soap'];

  return (
    <div
      style={{
        width: dimensions.width,
        minHeight: editorConfig.autoResizePage === false ? dimensions.height : undefined,
        height: editorConfig.autoResizePage === false ? dimensions.height : 'auto',
        background:
          'radial-gradient(ellipse at 50% 0%, rgba(244,197,66,0.2) 0%, transparent 45%), linear-gradient(180deg, #0B3A2C 0%, #125641 42%, #FAF5EA 42%, #F3EAD6 100%)',
        padding: Math.round(26 * autoLayout.computedSpacingScale),
      }}
      className="relative overflow-hidden flex flex-col justify-between gap-3 select-none"
    >
      <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 1080 1350" preserveAspectRatio="none">
        <rect x="22" y="22" width="1036" height="1306" rx="30" fill="none" stroke="#F4C542" strokeOpacity="0.55" strokeWidth="3" />
      </svg>

      {/* Top Deep Forest Canopy Header */}
      <div className="relative z-10 text-white space-y-2.5">
        {editorConfig.logoPlacement !== 'bottom-center' && (
          <div className="flex items-center justify-between gap-3">
            <PosterLogoSlot
              logoSrc={logoSrc}
              churchName={churchName}
              config={editorConfig}
              baseSize={90}
              accentColor="#F4C542"
              textColor="#FFFFFF"
              onLogoOffsetChange={onLogoOffsetChange}
            />
            {c.date && (
              <span className="px-4 py-1.5 rounded-full bg-[#F4C542] text-[#0B3A2C] font-black uppercase tracking-wider shadow" style={{ fontSize: px(14, 11) }}>
                {c.date}
              </span>
            )}
          </div>
        )}
        <div className="text-center space-y-1.5 pt-1">
          <p style={{ fontSize: px(14, 11) }} className="font-extrabold uppercase tracking-[0.28em] text-[#FDE68A]">
            {c.subtitle || "Sharing God's Blessings"}
          </p>
          <h1
            style={{ fontFamily: fontHeading, fontSize: Math.round(px(64, 30) * autoLayout.headerScale) }}
            className="font-black uppercase leading-none text-white drop-shadow"
          >
            {c.title}
          </h1>
          {c.introText && (
            <span className="inline-block px-5 py-1 rounded-full bg-white/14 border border-[#F4C542]/60 text-[#FEF3C7] font-extrabold" style={{ fontSize: px(16, 12) }}>
              {c.introText}
            </span>
          )}
        </div>
      </div>

      {/* Elevated Ivory Conservatory Centerpiece */}
      <div
        className="relative z-10 rounded-3xl bg-white/95 border-2 border-[#C59B38] p-5 shadow-2xl space-y-4 text-[#0B3A2C]"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          const f = e.dataTransfer.files?.[0];
          if (f && f.type.startsWith('image/') && onImageDrop) {
            e.preventDefault();
            onImageDrop(f);
          }
        }}
      >
        <div className="flex flex-col items-center">
          <FramedSpeakerPhoto
            src={c.speakerPhoto}
            alt={c.speakerName || c.title}
            framing={{ ...editorConfig.speakerFraming, borderStyle: 'gold-crown' }}
            sizePx={computeAdaptivePhotoSize(310, editorConfig.speakerFraming, autoLayout, dimensions)}
            borderColor="#0B3A2C"
            backdropGradient="radial-gradient(circle at 50% 35%, #165B43 0%, #0B3A2C 75%)"
            fallbackInitials="SDF"
            onFramingChange={onFramingChange}
            onImageDrop={onImageDrop}
            onAutoRemoveBg={onAutoRemoveBg}
            removingBg={removingBg}
          />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
          {items.map((item, i) => (
            <div
              key={`${item}-${i}`}
              className="rounded-2xl border border-[#C59B38]/45 bg-[#FAF5EA] px-3 py-2.5 text-center"
            >
              <span className="text-[10px] font-black uppercase tracking-widest text-[#B45309]">Item 0{i + 1}</span>
              <p style={{ fontSize: px(17, 12) }} className="font-extrabold text-[#0B3A2C] truncate mt-0.5">
                {item}
              </p>
            </div>
          ))}
        </div>
      </div>

      <CustomFieldChips c={c} px={px} accent="#B45309" palette={pal} />

      <PosterBrandFooter
        churchName={churchName}
        platform={c.platform}
        footerNote={c.bibleQuote || c.footerNote}
        accentColor="#F4C542"
        lightSurface
        palette={pal}
        compact
      />
    </div>
  );
};

/* 26. YOUTH & SOCIAL SUNDAY – SWISS EDITORIAL INK NAVY, WARM TERRACOTTA & IVORY (Refined Studio Grid) */
type YouthPanelTheme = 'royal' | 'neon' | 'ivory' | 'emerald';

const YOUTH_PANEL_THEMES: Record<
  YouthPanelTheme,
  {
    background: string;
    accent: string;
    secondary: string;
    tertiary: string;
    text: string;
    tagline: string;
    headerSurface: string;
    detailsSurface: string;
    panelSurface: string;
    panelText: string;
    roleText: string;
    footerSurface: string;
    topicSurfaces: [string, string];
  }
> = {
  royal: {
    background:
      'radial-gradient(ellipse at 92% 0%, rgba(37,99,235,0.65) 0%, transparent 35%), radial-gradient(ellipse at 8% 100%, rgba(244,197,66,0.2) 0%, transparent 38%), linear-gradient(155deg, #06133D 0%, #0A2D70 54%, #040B25 100%)',
    accent: '#F4C542',
    secondary: '#F52B53',
    tertiary: '#25D9F3',
    text: '#FFFFFF',
    tagline: '#7DEBFA',
    headerSurface: 'rgba(6,19,61,0.72)',
    detailsSurface: '#06133D',
    panelSurface: 'linear-gradient(100deg,#FFFFFF,#EAF3FF)',
    panelText: '#071B57',
    roleText: '#0754C8',
    footerSurface: 'rgba(6,19,61,0.82)',
    topicSurfaces: [
      'linear-gradient(135deg,#0754C8,#071B57)',
      'linear-gradient(135deg,#B80D50,#590D3E)',
    ],
  },
  neon: {
    background:
      'radial-gradient(ellipse at 8% 8%,rgba(168,85,247,0.42),transparent 34%),radial-gradient(ellipse at 92% 88%,rgba(34,211,238,0.28),transparent 36%),linear-gradient(145deg,#09051F,#17113F 54%,#050719)',
    accent: '#42F5D7',
    secondary: '#F43F8E',
    tertiary: '#A78BFA',
    text: '#FFFFFF',
    tagline: '#42F5D7',
    headerSurface: 'rgba(17,12,48,0.78)',
    detailsSurface: '#100B32',
    panelSurface: 'linear-gradient(100deg,#FFFFFF,#F2EDFF)',
    panelText: '#21134F',
    roleText: '#6D28D9',
    footerSurface: 'rgba(17,12,48,0.9)',
    topicSurfaces: [
      'linear-gradient(135deg,#6D28D9,#241058)',
      'linear-gradient(135deg,#BE185D,#701344)',
    ],
  },
  ivory: {
    background:
      'radial-gradient(ellipse at 100% 0%,rgba(7,84,200,0.12),transparent 38%),linear-gradient(155deg,#FFFEFA,#F1F4FA 60%,#E8EEF8)',
    accent: '#D21F4B',
    secondary: '#0754C8',
    tertiary: '#D7A927',
    text: '#071B57',
    tagline: '#0754C8',
    headerSurface: 'rgba(255,255,255,0.92)',
    detailsSurface: '#FFFFFF',
    panelSurface: 'linear-gradient(100deg,#FFFFFF,#F7F9FD)',
    panelText: '#071B57',
    roleText: '#0754C8',
    footerSurface: '#FFFFFF',
    topicSurfaces: [
      'linear-gradient(135deg,#0754C8,#071B57)',
      'linear-gradient(135deg,#D21F4B,#7F1235)',
    ],
  },
  emerald: {
    background:
      'radial-gradient(ellipse at 88% 0%,rgba(244,197,66,0.22),transparent 38%),radial-gradient(ellipse at 0% 100%,rgba(16,185,129,0.22),transparent 38%),linear-gradient(150deg,#032D2C,#07544A 52%,#031B24)',
    accent: '#F3CF69',
    secondary: '#D97735',
    tertiary: '#34D399',
    text: '#FFFFFF',
    tagline: '#8AF0C5',
    headerSurface: 'rgba(3,45,44,0.78)',
    detailsSurface: '#032D2C',
    panelSurface: 'linear-gradient(100deg,#FFFDF7,#F3F8F3)',
    panelText: '#073B35',
    roleText: '#08745E',
    footerSurface: 'rgba(3,45,44,0.9)',
    topicSurfaces: [
      'linear-gradient(135deg,#08745E,#06483F)',
      'linear-gradient(135deg,#B45309,#71340A)',
    ],
  },
};

export const YouthPanelSpotlightLayout: React.FC<
  SpecialtyLayoutProps & { theme?: YouthPanelTheme }
> = ({
  c,
  dimensions,
  editorConfig,
  autoLayout,
  logoSrc,
  churchName,
  onLogoOffsetChange,
  theme: themeName = 'royal',
}) => {
  const px = (base: number, min = 14) => computeScaledText(base, editorConfig, autoLayout, min);
  const fontHeading = getFontFamilyCss(editorConfig.fontFamily);
  const theme = YOUTH_PANEL_THEMES[themeName];
  const panelists = c.scheduleRows.filter((row) => row.title.trim());
  const topics =
    c.highlights.length > 0
      ? c.highlights
      : ['Marriage / Relationship', 'Everyday Lifestyle Challenges'];

  return (
    <div
      style={{
        width: dimensions.width,
        minHeight: editorConfig.autoResizePage === false ? dimensions.height : undefined,
        height: editorConfig.autoResizePage === false ? dimensions.height : 'auto',
        padding: Math.round(30 * autoLayout.computedSpacingScale),
        background: theme.background,
        color: theme.text,
      }}
      className="relative isolate flex flex-col justify-between gap-3 overflow-hidden"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -right-24 top-36 h-80 w-80 rounded-full border-[28px]" style={{ borderColor: `${theme.accent}18` }} />
        <div className="absolute -left-28 bottom-52 h-72 w-72 rounded-full border-[22px]" style={{ borderColor: `${theme.tertiary}18` }} />
        <div className="absolute inset-x-0 top-0 h-2" style={{ background: `linear-gradient(90deg,${theme.tertiary},${theme.accent},${theme.secondary})` }} />
      </div>

      <DraggablePosterBlock blockId="poster-header" label="Drag event heading to reposition" className="w-full">
        <header className="relative z-10 rounded-[28px] border p-5 shadow-2xl backdrop-blur-sm" style={{ background: theme.headerSurface, borderColor: `${theme.accent}55` }}>
          <div className="flex items-center justify-between gap-4">
            <PosterLogoSlot
              logoSrc={logoSrc}
              churchName={churchName}
              config={editorConfig}
              baseSize={78}
              accentColor={theme.accent}
              textColor={theme.text}
              onLogoOffsetChange={onLogoOffsetChange}
            />
            <div className="text-right">
              <p className="font-extrabold uppercase tracking-[0.18em]" style={{ color: theme.text, fontSize: px(17, 12) }}>
                {c.superTitle || churchName}
              </p>
              <p className="mt-1 font-bold uppercase tracking-[0.24em]" style={{ color: theme.tagline, fontSize: px(11, 9) }}>
                YOUTH • FAITH • REAL CONVERSATIONS
              </p>
            </div>
          </div>
          <div className="mt-3 border-t pt-3 text-center" style={{ borderColor: `${theme.accent}44` }}>
            <h1
              className="font-black uppercase leading-[0.92] tracking-tight"
              style={{
                color: theme.text,
                fontFamily: fontHeading,
                fontSize: Math.round(px(82, 38) * autoLayout.headerScale),
                textShadow: '0 5px 22px rgba(0,0,0,0.4)',
              }}
            >
              {c.title}
            </h1>
            {c.subtitle && (
              <div className="mx-auto mt-3 inline-flex -rotate-1 items-center rounded-xl px-7 py-2 shadow-xl" style={{ background: `linear-gradient(100deg,${theme.secondary},${theme.tertiary},${theme.secondary})` }}>
                <p className="font-black uppercase tracking-wide text-white" style={{ fontSize: px(31, 18) }}>
                  {c.subtitle}
                </p>
              </div>
            )}
          </div>
        </header>
      </DraggablePosterBlock>

      <DraggablePosterBlock blockId="poster-topics" label="Drag discussion topics to reposition" className="w-full">
        <section className="relative z-10">
          <div className="mb-2 flex items-center justify-center gap-3">
            <span className="h-px flex-1" style={{ background: `linear-gradient(90deg,transparent,${theme.accent})` }} />
            <h2 className="rounded-full px-7 py-1 font-black uppercase tracking-[0.15em]" style={{ background: theme.accent, color: theme.panelText, fontSize: px(21, 14) }}>
              Topics
            </h2>
            <span className="h-px flex-1" style={{ background: `linear-gradient(270deg,transparent,${theme.accent})` }} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            {topics.map((topic, index) => (
              <div
                key={`${topic}-${index}`}
                className="flex min-h-20 items-center justify-center rounded-2xl border px-4 py-3 text-center font-extrabold text-white shadow-xl"
                style={{ background: theme.topicSurfaces[index % 2], borderColor: theme.accent, fontSize: px(23, 15) }}
              >
                {topic}
              </div>
            ))}
          </div>
        </section>
      </DraggablePosterBlock>

      <DraggablePosterBlock blockId="poster-event-details" label="Drag event details to reposition" className="w-full">
        <section className="relative z-10 grid grid-cols-2 items-center gap-2 rounded-2xl border-2 px-4 py-3 shadow-[0_8px_24px_rgba(0,0,0,0.28)]" style={{ background: theme.detailsSurface, borderColor: theme.accent }}>
          <div className="flex items-center justify-center gap-3 border-r pr-2" style={{ borderColor: `${theme.accent}99` }}>
            <Calendar className="h-8 w-8 shrink-0" style={{ color: theme.accent }} />
            <p className="font-extrabold leading-tight" style={{ color: theme.text, fontSize: px(19, 13) }}>
              {c.date}
            </p>
          </div>
          <div className="flex items-center justify-center gap-3 pl-1">
            <Clock className="h-8 w-8 shrink-0" style={{ color: theme.accent }} />
            <p className="font-extrabold leading-tight" style={{ color: theme.text, fontSize: px(19, 13) }}>
              {c.time}
            </p>
          </div>
          {c.platform && (
            <div className="col-span-2 flex items-center justify-center gap-2 border-t pt-2" style={{ borderColor: `${theme.accent}66` }}>
              <BrandTikTokIcon size={27} badge />
              <span className="font-extrabold" style={{ color: theme.text, fontSize: px(20, 14) }}>
                {c.platform}
              </span>
              <span className="rounded-lg px-3 py-1 font-black uppercase tracking-wider text-white" style={{ background: theme.secondary, fontSize: px(15, 11) }}>
                LIVE
              </span>
            </div>
          )}
        </section>
      </DraggablePosterBlock>

      <section className="relative z-10">
        <div className="mb-2 flex items-center justify-center gap-3">
          <span className="h-px flex-1" style={{ background: `linear-gradient(90deg,transparent,${theme.accent})` }} />
          <h2 className="rounded-full px-7 py-1 font-black uppercase tracking-[0.15em]" style={{ background: theme.accent, color: theme.panelText, fontSize: px(21, 14) }}>
            Meet the Panel
          </h2>
          <span className="h-px flex-1" style={{ background: `linear-gradient(270deg,transparent,${theme.accent})` }} />
        </div>
        {panelists.length > 0 ? (
          <div className={`grid gap-2.5 ${themeName === 'neon' || themeName === 'emerald' ? 'grid-cols-3' : 'grid-cols-2'}`}>
            {panelists.map((panelist, index) => {
              const isStacked = themeName === 'neon' || themeName === 'emerald';
              const isFeatured = themeName === 'ivory' && index === 0;
              const basePortraitSize = isFeatured
                ? 190
                : themeName === 'neon'
                  ? 132
                  : themeName === 'emerald'
                    ? 144
                    : themeName === 'ivory'
                      ? 132
                      : 154;
              const portraitSize = basePortraitSize * getPanelistFrameScale(panelist.photoCrop);
              const portraitShape =
                themeName === 'ivory' || themeName === 'emerald'
                  ? 'rounded-2xl'
                  : 'rounded-full';
              return (
                <DraggablePosterBlock
                  key={panelist.id ?? index}
                  blockId={`schedule-${panelist.id ?? index}`}
                  label="Drag panelist card to reposition"
                  className={isFeatured ? 'col-span-2 w-full' : 'w-full'}
                >
                  <article
                    className={`flex min-h-[180px] rounded-2xl border p-3 shadow-lg ${
                      isStacked
                        ? 'flex-col justify-center text-center'
                        : 'items-center gap-4'
                    } ${isFeatured ? 'min-h-[220px] gap-5 p-4' : ''}`}
                    style={{
                      background: theme.panelSurface,
                      borderColor: `${theme.accent}88`,
                      color: theme.panelText,
                    }}
                  >
                    {panelist.photo ? (
                      <div
                        className={`relative shrink-0 overflow-hidden border-[4px] shadow-md ${portraitShape}`}
                        style={{
                          width: portraitSize,
                          height: portraitSize,
                          borderColor: theme.accent,
                        }}
                      >
                        <PanelistPhotoImage
                          key={panelist.photo}
                          src={panelist.photo}
                          alt={panelist.title}
                          crop={panelist.photoCrop}
                        />
                      </div>
                    ) : (
                      <div
                        className={`flex shrink-0 items-center justify-center border-[4px] text-center text-2xl font-black text-white shadow-md ${portraitShape}`}
                        style={{
                          width: portraitSize,
                          height: portraitSize,
                          borderColor: theme.accent,
                          background: `linear-gradient(135deg,${theme.secondary},${theme.tertiary})`,
                        }}
                      >
                        {panelist.title
                          .split(/\s+/)
                          .filter(Boolean)
                          .slice(0, 2)
                          .map((part) => part[0]?.toUpperCase())
                          .join('') || 'SDF'}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p
                        className="break-words font-black leading-tight"
                        style={{
                          color: theme.panelText,
                          fontSize: px(isFeatured ? 28 : 23, 15),
                        }}
                      >
                        {panelist.title}
                      </p>
                      <p
                        className="mt-1 break-words font-bold uppercase tracking-wide"
                        style={{
                          color: theme.roleText,
                          fontSize: px(isFeatured ? 16 : 14, 10),
                        }}
                      >
                        {panelist.assignee}
                      </p>
                    </div>
                  </article>
                </DraggablePosterBlock>
              );
            })}
          </div>
        ) : (
          <p className="rounded-2xl border border-dashed border-white/35 bg-white/10 p-4 text-center font-semibold text-white/75" style={{ fontSize: px(16, 11) }}>
            Add your panelists and portraits in the editor.
          </p>
        )}
      </section>

      <DraggablePosterBlock blockId="poster-footer" label="Drag event footer to reposition" className="w-full">
        <YouthDiscussionFooter
          px={px}
          accent={theme.accent}
          text={theme.text}
          surface={theme.footerSurface}
          note={c.footerNote}
        />
      </DraggablePosterBlock>
    </div>
  );
};

export const SocialSundayYouthLayout: React.FC<SpecialtyLayoutProps> = ({
  c,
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
  const px = (b: number, m = 15) => computeScaledText(b, editorConfig, autoLayout, m);
  const pal = getThemePalette(editorConfig);
  const fontHeading = getFontFamilyCss(editorConfig.fontFamily);
  const panelists = c.scheduleRows.filter((row) => row.title.trim());
  const topics =
    c.highlights.length > 0
      ? c.highlights
      : ['Relationships & Marriage', 'Questions & Answers', 'Open Discussion'];

  return (
    <div
      style={{
        width: dimensions.width,
        minHeight: editorConfig.autoResizePage === false ? dimensions.height : undefined,
        height: editorConfig.autoResizePage === false ? dimensions.height : 'auto',
        background:
          'radial-gradient(circle at 86% 14%, rgba(217, 83, 56, 0.12) 0%, transparent 42%), radial-gradient(circle at 14% 80%, rgba(11, 31, 68, 0.08) 0%, transparent 45%), linear-gradient(172deg, #FAF7F0 0%, #F4EFE4 100%)',
        padding: Math.round(28 * autoLayout.computedSpacingScale),
        color: '#0B1F44',
      }}
      className={`relative overflow-hidden flex flex-col ${
        editorConfig.autoResizePage === false ? 'justify-between' : 'justify-start'
      } gap-3 select-none`}
    >
      {/* Crisp Architectural Navy & Brass Frame */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 1080 1350" preserveAspectRatio="none">
        <rect x="20" y="20" width="1040" height="1310" rx="28" fill="none" stroke="#0B1F44" strokeOpacity="0.28" strokeWidth="3" />
        <rect x="34" y="34" width="1012" height="1282" rx="20" fill="none" stroke="#D9A441" strokeOpacity="0.45" strokeWidth="1.5" />
      </svg>

      {/* Clean Studio Masthead */}
      {editorConfig.logoPlacement !== 'bottom-center' && (
        <div className="relative z-10 flex items-center justify-between gap-3 pb-2 border-b border-[#0B1F44]/15">
          <PosterLogoSlot
            logoSrc={logoSrc}
            churchName={churchName}
            config={editorConfig}
            baseSize={88}
            accentColor="#0B1F44"
            textColor="#0B1F44"
            onLogoOffsetChange={onLogoOffsetChange}
          />
          <span
            className="px-4 py-1.5 rounded-full bg-[#0B1F44] text-[#FDE68A] font-extrabold uppercase tracking-[0.2em] shadow-xs shrink-0"
            style={{ fontSize: px(12, 10) }}
          >
            {c.subtitle || 'Youth Fellowship'}
          </span>
        </div>
      )}

      <DraggablePosterBlock blockId="poster-header" label="Drag event heading to reposition" className="w-full">
        <div className="relative z-10 rounded-3xl border border-[#D9A441]/55 bg-gradient-to-br from-[#0B1F44] via-[#132F63] to-[#081633] p-6 text-left text-white shadow-xl">
          <div className="space-y-2">
            <span
              className="inline-block px-3.5 py-0.5 rounded-full bg-[#D95338] text-white font-extrabold uppercase tracking-[0.18em]"
              style={{ fontSize: px(11, 9) }}
            >
              Interactive Youth Symposium
            </span>
            <h1
              style={{ fontFamily: fontHeading, fontSize: Math.round(px(62, 30) * autoLayout.headerScale) }}
              className="font-black uppercase leading-[0.98] tracking-tight"
            >
              {c.title}
            </h1>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-white/15 pt-3">
            {(c.date || c.time) && (
              <span style={{ fontSize: px(16, 12) }} className="rounded-full bg-white/10 px-4 py-2 font-extrabold text-[#F4C542]">
                {[c.date, c.time].filter(Boolean).join(' • ')}
              </span>
            )}
            {c.introText && (
              <p style={{ fontSize: px(16, 12) }} className="font-medium leading-snug text-slate-200">
                {c.introText}
              </p>
            )}
          </div>
        </div>
      </DraggablePosterBlock>

      {panelists.length > 0 ? (
        <section className="relative z-10">
          <div className="mb-2 flex items-center justify-between gap-3">
            <h2 className="rounded-full bg-[#0B1F44] px-5 py-1.5 font-black uppercase tracking-[0.16em] text-[#FDE68A]" style={{ fontSize: px(18, 12) }}>
              Meet the Panel
            </h2>
            <span className="h-px flex-1 bg-gradient-to-r from-[#D9A441] to-transparent" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            {panelists.map((panelist, index) => {
              const portraitSize = 164 * getPanelistFrameScale(panelist.photoCrop);
              return (
                <DraggablePosterBlock
                  key={panelist.id ?? index}
                  blockId={`schedule-${panelist.id ?? index}`}
                  label="Drag speaker portrait card to reposition"
                  className="w-full"
                >
                  <article className="flex min-h-[188px] items-center gap-3 rounded-2xl border border-[#D9A441]/60 bg-white p-3 text-left shadow-lg">
                    {panelist.photo ? (
                      <div
                        className="relative shrink-0 overflow-hidden rounded-xl border-4 border-[#D9A441] shadow-md"
                        style={{ width: portraitSize, height: portraitSize }}
                      >
                        <PanelistPhotoImage
                          key={panelist.photo}
                          src={panelist.photo}
                          alt={panelist.title}
                          crop={panelist.photoCrop}
                        />
                      </div>
                    ) : (
                      <div
                        className="flex shrink-0 items-center justify-center rounded-xl border-4 border-[#D9A441] bg-gradient-to-br from-[#0754C8] to-[#071B57] text-3xl font-black text-white shadow-md"
                        style={{ width: portraitSize, height: portraitSize }}
                      >
                        {panelist.title
                          .split(/\s+/)
                          .filter(Boolean)
                          .slice(0, 2)
                          .map((part) => part[0]?.toUpperCase())
                          .join('') || 'SDF'}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="break-words font-black leading-tight text-[#0B1F44]" style={{ fontSize: px(21, 14) }}>
                        {panelist.title}
                      </p>
                      <p className="mt-1 break-words font-extrabold uppercase tracking-wide text-[#0754C8]" style={{ fontSize: px(13, 10) }}>
                        {panelist.assignee}
                      </p>
                    </div>
                  </article>
                </DraggablePosterBlock>
              );
            })}
          </div>
        </section>
      ) : c.speakerPhoto ? (
        <div className="relative z-10 flex justify-center">
          <FramedSpeakerPhoto
            src={c.speakerPhoto}
            alt={c.speakerName || c.title}
            framing={{
              ...editorConfig.speakerFraming,
              shape: editorConfig.speakerFraming.shape || 'portrait',
              borderStyle: 'gold-crown',
            }}
            sizePx={computeAdaptivePhotoSize(430, editorConfig.speakerFraming, autoLayout, dimensions)}
            borderColor="#D9A441"
            backdropGradient="radial-gradient(circle at 50% 35%, #1D4ED8 0%, #0B1F44 75%)"
            fallbackInitials="YTH"
            onFramingChange={onFramingChange}
            onImageDrop={onImageDrop}
            onAutoRemoveBg={onAutoRemoveBg}
            removingBg={removingBg}
          />
        </div>
      ) : null}

      {/* Editorial Minimalist Session Agenda Grid */}
      <div className="relative z-10 rounded-3xl bg-white/90 border border-[#0B1F44]/15 p-4 shadow-md">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 divide-y sm:divide-y-0 sm:divide-x divide-[#0B1F44]/12">
          {topics.map((topic, idx) => (
            <div key={`${topic}-${idx}`} className="sm:px-3 first:pl-0 last:pr-0 pt-2 sm:pt-0 text-left space-y-1.5">
              <div className="flex items-center gap-2">
                <span
                  className="w-6 h-6 rounded-full text-white text-[11px] font-black flex items-center justify-center shrink-0"
                  style={{ backgroundColor: idx % 2 === 0 ? '#0B1F44' : '#D95338' }}
                >
                  {idx + 1}
                </span>
                <span className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#9A6B11]">
                  Session 0{idx + 1}
                </span>
              </div>
              <p style={{ fontSize: px(18, 13) }} className="font-extrabold text-[#0B1F44] leading-snug">
                {topic}
              </p>
            </div>
          ))}
        </div>
      </div>

      <CustomFieldChips c={c} px={px} accent="#D95338" palette={pal} />

      <YouthDiscussionFooter
        px={px}
        accent="#D9A441"
        text="#FFFFFF"
        surface="#0B1F44"
        note={c.footerNote}
        scripture={c.bibleQuote}
      />
    </div>
  );
};

/* 26B. YOUTH CONNECT AURORA – MIDNIGHT SAPPHIRE & CHAMPAGNE STAGE POSTER */
export const YouthConnectMosaicLayout: React.FC<SpecialtyLayoutProps> = ({
  c,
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
  const px = (b: number, m = 15) => computeScaledText(b, editorConfig, autoLayout, m);
  const pal = getThemePalette(editorConfig);
  const fontHeading = getFontFamilyCss(editorConfig.fontFamily);
  const topics =
    c.highlights.length > 0
      ? c.highlights
      : ['Relationships & Marriage', 'Questions & Answers', 'Open Discussion'];

  return (
    <div
      style={{
        width: dimensions.width,
        minHeight: editorConfig.autoResizePage === false ? dimensions.height : undefined,
        height: editorConfig.autoResizePage === false ? dimensions.height : 'auto',
        background:
          'radial-gradient(ellipse at 50% 0%, rgba(244, 197, 66, 0.18) 0%, transparent 45%), radial-gradient(circle at 82% 72%, rgba(56, 189, 248, 0.18) 0%, transparent 45%), linear-gradient(165deg, #070E28 0%, #111F4D 52%, #05091B 100%)',
        padding: Math.round(26 * autoLayout.computedSpacingScale),
      }}
      className="relative overflow-hidden flex flex-col justify-between gap-3 select-none text-white"
    >
      <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 1080 1350" preserveAspectRatio="none">
        <rect x="22" y="22" width="1036" height="1306" rx="30" fill="none" stroke="#F4C542" strokeOpacity="0.58" strokeWidth="3.5" />
        <rect x="36" y="36" width="1008" height="1278" rx="22" fill="none" stroke="#38BDF8" strokeOpacity="0.32" strokeWidth="1.5" />
      </svg>

      {editorConfig.logoPlacement !== 'bottom-center' && (
        <div className="relative z-10 flex items-center justify-between gap-3">
          <PosterLogoSlot
            logoSrc={logoSrc}
            churchName={churchName}
            config={editorConfig}
            baseSize={90}
            accentColor="#F4C542"
            textColor="#FFFFFF"
            onLogoOffsetChange={onLogoOffsetChange}
          />
          <span className="px-4 py-1.5 rounded-full bg-white/10 border border-[#F4C542]/65 text-[#FDE68A] font-extrabold uppercase tracking-[0.2em]" style={{ fontSize: px(12, 10) }}>
            {c.subtitle || 'Youth Edition'}
          </span>
        </div>
      )}

      <div className="relative z-10 text-center space-y-1.5">
        <h1
          style={{ fontFamily: fontHeading, fontSize: Math.round(px(70, 34) * autoLayout.headerScale) }}
          className="font-black uppercase leading-none text-white drop-shadow-[0_4px_14px_rgba(0,0,0,0.45)]"
        >
          {c.title}
        </h1>
        {c.introText && (
          <p style={{ fontFamily: '"Cormorant Garamond", serif', fontSize: px(24, 15) }} className="italic font-semibold text-[#FDE68A]">
            {c.introText}
          </p>
        )}
      </div>

      {/* Stage Portrait & Clean Translucent Session List */}
      <div
        className="relative z-10 grid grid-cols-12 gap-4 items-center rounded-3xl bg-white/8 backdrop-blur-md border border-[#F4C542]/40 p-5"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          const f = e.dataTransfer.files?.[0];
          if (f && f.type.startsWith('image/') && onImageDrop) {
            e.preventDefault();
            onImageDrop(f);
          }
        }}
      >
        <div className="col-span-5 flex justify-center">
          <FramedSpeakerPhoto
            src={c.speakerPhoto}
            alt={c.speakerName || c.title}
            framing={{ ...editorConfig.speakerFraming, borderStyle: 'gold-crown' }}
            sizePx={computeAdaptivePhotoSize(255, editorConfig.speakerFraming, autoLayout, dimensions)}
            borderColor="#F4C542"
            backdropGradient="radial-gradient(circle at 50% 35%, #1E40AF 0%, #070E28 75%)"
            fallbackInitials="YTH"
            onFramingChange={onFramingChange}
            onImageDrop={onImageDrop}
            onAutoRemoveBg={onAutoRemoveBg}
            removingBg={removingBg}
          />
        </div>

        <div className="col-span-7 space-y-2.5 text-left">
          <p style={{ fontSize: px(12, 10) }} className="font-extrabold uppercase tracking-[0.22em] text-[#F4C542]">
            Conversations &amp; Focus
          </p>
          {topics.map((topic, idx) => (
            <div
              key={`${topic}-${idx}`}
              className="px-4 py-2.5 rounded-2xl bg-[#070E28]/80 border border-white/15 flex items-center gap-3"
            >
              <span className="w-6 h-6 rounded-full bg-[#F4C542] text-[#070E28] text-xs font-black flex items-center justify-center shrink-0">
                {idx + 1}
              </span>
              <span style={{ fontSize: px(18, 12) }} className="font-bold text-white">
                {topic}
              </span>
            </div>
          ))}
        </div>
      </div>

      <CustomFieldChips c={c} px={px} accent="#F4C542" palette={pal} />

      <PosterBrandFooter
        churchName={churchName}
        platform={c.platform}
        dateOrTime={[c.date, c.time].filter(Boolean).join(' • ')}
        footerNote={c.bibleQuote || c.footerNote}
        accentColor="#F4C542"
        lightSurface={false}
        palette={pal}
        compact
      />
    </div>
  );
};

/* 27. SOLO SPEAKER SPOTLIGHT FLIER – SAPPHIRE STUDIO & BRUSHED GOLD CUTOUT EDITION */
export const SpeakerSoloFlierLayout: React.FC<SpecialtyLayoutProps> = ({
  c,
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
  const px = (b: number, m = 15) => computeScaledText(b, editorConfig, autoLayout, m);
  const pal = getThemePalette(editorConfig);
  const fontHeading = getFontFamilyCss(editorConfig.fontFamily);

  const songRow =
    c.scheduleRows.find((row) => row.id === c.featuredSongItemId) ??
    c.scheduleRows.find((r) =>
      /hymn|song|praise|special|music/i.test(`${r.title} ${r.subtitle ?? ''}`)
    );
  const songText =
    songRow?.subtitle || songRow?.assignee || c.highlights[0] || '';
  const songNumberMatch = `${c.footerNote || ''} ${songRow?.title || ''} ${songRow?.subtitle || ''}`.match(
    /#?\b(\d{1,4})\b/
  );
  const songNumber = songNumberMatch ? songNumberMatch[1] : undefined;

  const isSkyOrDefault =
    editorConfig.backgroundStyle === 'sky-prayer' ||
    editorConfig.backgroundStyle === 'light-sky';
  const bgStyle: React.CSSProperties = isSkyOrDefault
    ? {
        background:
          'radial-gradient(circle at 50% 26%, #38BDF8 0%, #0284C7 38%, #0754C8 74%, #061D4F 100%)',
      }
    : getBackgroundCss(editorConfig);

  const soloHeading =
    c.badgeText && c.badgeText.toLowerCase() !== 'theme'
      ? c.badgeText
      : c.title || 'DIVINE SERVICE';
  const themeLabel = c.subtitle || c.introText || c.title || 'WE SHALL OVERCOME';

  return (
    <div
      style={{
        width: dimensions.width,
        minHeight: editorConfig.autoResizePage === false ? dimensions.height : undefined,
        height: editorConfig.autoResizePage === false ? dimensions.height : 'auto',
        ...bgStyle,
        padding: Math.round(24 * autoLayout.computedSpacingScale),
      }}
      className="relative overflow-hidden flex flex-col justify-between gap-2.5 select-none text-white"
    >
      {/* Crisp Studio Backlight & Subtle Gold Hairline Frame */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 1080 1920" preserveAspectRatio="none">
        <defs>
          <radialGradient id="soloHeroGlow" cx="50%" cy="30%" r="44%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.28" />
            <stop offset="55%" stopColor="#7DD3FC" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="1080" height="1920" fill="url(#soloHeroGlow)" />
        <rect x="22" y="22" width="1036" height="1876" rx="34" fill="none" stroke="#F4C542" strokeOpacity="0.52" strokeWidth="3" />
      </svg>

      {/* Luminous Frosted Pearl Crest Header Bar */}
      {editorConfig.logoPlacement !== 'bottom-center' && (
        <div className="relative z-10 flex items-center justify-center">
          <div className="w-full rounded-full bg-white/95 border-2 border-[#F4C542] px-4 py-2 shadow-xl flex items-center gap-3.5">
            <PosterLogoSlot
              logoSrc={logoSrc}
              churchName={churchName}
              config={{ ...editorConfig, showBrandTitleAfterLogo: false }}
              baseSize={78}
              showSubtitleText={false}
              accentColor="#0754C8"
              textColor="#0754C8"
              onLogoOffsetChange={onLogoOffsetChange}
            />
            <span className="w-1.5 h-10 rounded-full bg-gradient-to-b from-[#FDE047] to-[#D97706] shrink-0" />
            <span
              style={{
                fontFamily: fontHeading,
                fontSize: px(32, 17),
                color: '#0754C8',
              }}
              className="font-black uppercase tracking-[0.08em] leading-tight truncate"
            >
              {(churchName || 'SEVENTH DAY FELLOWSHIP').toUpperCase()}
            </span>
          </div>
        </div>
      )}

      {/* Unboxed Cutout Portrait Stage + Brushed Gold Speaker Capsule */}
      <div className="relative z-10 flex flex-col items-center pt-1">
        <FramedSpeakerPhoto
          src={c.speakerPhoto}
          alt={c.speakerName || 'Guest Speaker'}
          framing={{
            ...editorConfig.speakerFraming,
            shape: editorConfig.speakerFraming.shape || 'banner-cutout',
            borderStyle: editorConfig.speakerFraming.borderStyle || 'seamless-cutout',
          }}
          sizePx={computeAdaptivePhotoSize(465, editorConfig.speakerFraming, autoLayout, dimensions)}
          borderColor="#F4C542"
          backdropGradient="radial-gradient(circle at 50% 45%, rgba(255,255,255,0.22) 0%, rgba(2,132,199,0) 75%)"
          fallbackInitials={c.speakerName}
          onFramingChange={onFramingChange}
          onImageDrop={onImageDrop}
          onAutoRemoveBg={onAutoRemoveBg}
          removingBg={removingBg}
        />

        {c.speakerName && (
          <div
            className="-mt-5 relative z-20 px-8 py-1.5 rounded-full border-2 border-[#FFF3B0] shadow-2xl text-center"
            style={{
              background: 'linear-gradient(90deg, #FDE047 0%, #F4C542 52%, #EAB308 100%)',
            }}
          >
            <p
              style={{ fontFamily: fontHeading, fontSize: px(28, 16) }}
              className="font-black uppercase tracking-[0.06em] text-[#06133D]"
            >
              SPEAKER: {c.speakerName}
            </p>
          </div>
        )}
      </div>

      {/* Sculpted Radiant Gold Service Headline */}
      <div className="relative z-10 text-center pt-1">
        <h1
          style={{
            fontFamily: fontHeading,
            fontSize: Math.round(px(72, 34) * autoLayout.headerScale),
            color: '#FDE047',
            fontStyle: 'italic',
          }}
          className="font-black uppercase leading-[1.02] tracking-wide drop-shadow-[0_4px_16px_rgba(0,0,0,0.42)]"
        >
          {soloHeading}
        </h1>
      </div>

      {/* Twin Crystal Frosted Editorial Panels: THEME (left) & SONG / SCHEDULE (right) */}
      <div className="relative z-10 grid grid-cols-12 gap-3 items-stretch">
        <div
          className={`${
            songText ? 'col-span-6' : 'col-span-7'
          } rounded-2xl bg-white/95 text-[#06133D] border-2 border-[#F4C542]/80 shadow-xl flex items-stretch overflow-hidden`}
        >
          <div className="px-2.5 py-2.5 bg-gradient-to-b from-[#071B57] to-[#0754C8] text-[#FDE047] flex items-center justify-center shrink-0">
            <span
              style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)', fontSize: px(14, 11) }}
              className="font-black uppercase tracking-[0.22em]"
            >
              THEME
            </span>
          </div>
          <div className="p-3.5 flex items-center justify-center flex-1 text-left">
            <p
              style={{ fontFamily: fontHeading, fontSize: px(28, 15) }}
              className="font-black uppercase leading-tight text-[#071B57]"
            >
              {themeLabel}
            </p>
          </div>
        </div>

        <div
          className={`${
            songText ? 'col-span-6' : 'col-span-5'
          } relative rounded-2xl bg-white/95 text-[#06133D] border-2 border-[#F4C542]/80 shadow-xl flex items-stretch overflow-visible`}
        >
          {songNumber && (
            <span
              className="absolute -top-3.5 right-3 px-4 py-0.5 rounded-full bg-gradient-to-r from-[#FDE047] to-[#F59E0B] border-2 border-white text-[#06133D] font-black shadow-md"
              style={{ fontSize: px(19, 12) }}
            >
              #{songNumber}
            </span>
          )}
          <div className="px-2.5 py-2.5 bg-gradient-to-b from-[#D97706] to-[#B45309] text-white flex items-center justify-center shrink-0 rounded-l-[14px]">
            <span
              style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)', fontSize: px(14, 11) }}
              className="font-black uppercase tracking-[0.22em]"
            >
              {songText ? 'SONG' : 'SCHEDULE'}
            </span>
          </div>
          <div className="p-3.5 flex flex-col justify-center flex-1 text-left">
            {songText ? (
              <p style={{ fontSize: px(20, 13) }} className="font-extrabold text-[#0754C8] leading-snug">
                {songText}
              </p>
            ) : (
              <>
                <p style={{ fontSize: px(17, 12) }} className="font-extrabold text-[#0754C8] leading-snug">
                  {c.date || 'Sabbath Service'}
                </p>
                {c.time && (
                  <p style={{ fontSize: px(14, 11) }} className="font-bold text-slate-600 mt-0.5">
                    {c.time}
                  </p>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* KEY TEXT Badge + Amber Gradient Pill + Scripture + Clean TIKTOK LIVE Dock */}
      <div className="relative z-10 flex items-end justify-between gap-3 px-3 py-2">
        <div className="flex-1 text-left space-y-1.5 min-w-0">
          {c.bibleRef && (
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="inline-block px-4 py-1 rounded-full bg-[#06133D]/90 border border-[#F4C542] text-[#F4C542] font-black uppercase tracking-wider shadow"
                style={{ fontSize: px(15, 11) }}
              >
                KEY TEXT
              </span>
              <span
                className="inline-block px-5 py-1 rounded-full border border-[#FFF3B0] text-[#06133D] font-black shadow"
                style={{
                  fontSize: px(22, 14),
                  background: 'linear-gradient(90deg, #FDE047 0%, #FB923C 100%)',
                }}
              >
                {c.bibleRef}
              </span>
            </div>
          )}

          {c.bibleQuote && (
            <p
              style={{ fontFamily: '"Cormorant Garamond", serif', fontSize: px(25, 15) }}
              className="font-bold italic text-white leading-snug drop-shadow-[0_2px_6px_rgba(0,0,0,0.45)]"
            >
              {c.bibleQuote}
            </p>
          )}
        </div>

        {/* Crisp Bottom-Right TIKTOK LIVE Dock */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#050914]/90 border border-[#25F4EE]/55 shadow-lg shrink-0">
          <BrandTikTokIcon size={20} badge />
          <span
            style={{ fontFamily: fontHeading, fontSize: px(18, 12) }}
            className="font-black uppercase tracking-wider text-white"
          >
            TIKTOK <span className="text-[#FE2C55]">LIVE</span>
          </span>
        </div>
      </div>

      <div className="relative z-10">
        <CustomFieldChips c={c} px={px} accent="#FDE047" palette={pal} />
      </div>
    </div>
  );
};

/* 28. TIKTOK 9:16 FULL-SCREEN STAGE SPOTLIGHT (Luxury Vertical Mobile & Livestream Broadcast) */
export const TikTokStageSpotlightLayout: React.FC<SpecialtyLayoutProps> = ({
  c,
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
  const px = (b: number, m = 15) => computeScaledText(b, editorConfig, autoLayout, m);
  const pal = getThemePalette(editorConfig);
  const light = pal.light;
  const accent = pal.accent || '#F4C542';
  const fontHeading = getFontFamilyCss(editorConfig.fontFamily);
  const handle = c.platform?.match(/@[\w.]+/)?.[0] || '@SeventhDayFellowship';
  const highlightList = c.highlights.slice(0, 3);

  return (
    <div
      style={{
        width: dimensions.width,
        minHeight: editorConfig.autoResizePage === false ? dimensions.height : undefined,
        height: editorConfig.autoResizePage === false ? dimensions.height : 'auto',
        ...getBackgroundCss(editorConfig),
        padding: Math.round(28 * autoLayout.computedSpacingScale),
        paddingBottom: Math.round(54 * autoLayout.computedSpacingScale),
        color: pal.text,
      }}
      className={`relative overflow-hidden flex flex-col ${
        editorConfig.autoResizePage === false ? 'justify-between' : 'justify-start'
      } gap-3 select-none`}
    >
      {/* Vertical Stage Light Rays + Architectural Double Screen Frame */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 1080 1920" preserveAspectRatio="none">
        <defs>
          <radialGradient id="ttStageHalo" cx="50%" cy="32%" r="48%">
            <stop offset="0%" stopColor={accent} stopOpacity="0.24" />
            <stop offset="60%" stopColor={pal.primaryBright} stopOpacity="0.08" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="1080" height="1920" fill="url(#ttStageHalo)" />
        <polygon points="540,0 140,1200 320,1200" fill={accent} fillOpacity="0.05" />
        <polygon points="540,0 760,1200 940,1200" fill={accent} fillOpacity="0.05" />
        <rect x="24" y="24" width="1032" height="1872" rx="34" fill="none" stroke={accent} strokeOpacity="0.58" strokeWidth="3.5" vectorEffect="non-scaling-stroke" />
        <rect x="38" y="38" width="1004" height="1844" rx="26" fill="none" stroke={pal.borderTint} strokeOpacity="0.3" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      </svg>

      {/* Top Screen Safe Crest + Live Stream Indicator */}
      {editorConfig.logoPlacement !== 'bottom-center' && (
        <div className="relative z-10 flex items-center justify-between gap-3 pt-1">
          <PosterLogoSlot
            logoSrc={logoSrc}
            churchName={churchName}
            config={editorConfig}
            baseSize={94}
            accentColor={accent}
            textColor={pal.text}
            onLogoOffsetChange={onLogoOffsetChange}
          />
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#06133D]/85 border border-[#F4C542]/65 text-white shadow-lg shrink-0">
            <BrandTikTokIcon size={15} badge />
            <span className="w-2 h-2 rounded-full bg-[#FE2C55] shadow-[0_0_8px_#FE2C55]" />
            <span style={{ fontSize: px(13, 10) }} className="font-extrabold uppercase tracking-[0.18em] text-[#FDE68A]">
              TikTok 9:16 Live
            </span>
          </div>
        </div>
      )}

      {/* Prominent Portrait Centerpiece */}
      <div className="relative z-10 flex flex-col items-center py-2">
        <FramedSpeakerPhoto
          src={c.speakerPhoto}
          alt={c.speakerName || c.title}
          framing={{
            ...editorConfig.speakerFraming,
            borderStyle: editorConfig.speakerFraming.borderStyle || 'gold-crown',
          }}
          sizePx={computeAdaptivePhotoSize(435, editorConfig.speakerFraming, autoLayout, dimensions)}
          borderColor={accent}
          backdropGradient={pal.photoBackdrop}
          fallbackInitials={c.speakerName || 'SDF'}
          onFramingChange={onFramingChange}
          onImageDrop={onImageDrop}
          onAutoRemoveBg={onAutoRemoveBg}
          removingBg={removingBg}
        />

        {c.speakerName && (
          <div
            className="-mt-5 relative z-20 px-8 py-2 rounded-full border-2 shadow-2xl text-center"
            style={{
              borderColor: accent,
              background: light
                ? '#071B57'
                : 'linear-gradient(90deg, #06133D 0%, #0D358C 50%, #06133D 100%)',
            }}
          >
            <p style={{ fontFamily: fontHeading, fontSize: px(27, 16) }} className="font-extrabold text-[#FDE68A] tracking-wide">
              {c.speakerName}
            </p>
          </div>
        )}
      </div>

      {/* Sculpted Typographic Display Headline */}
      <div className="relative z-10 text-center space-y-2 px-3">
        <div className="flex items-center justify-center gap-3">
          <span className="h-[1.5px] w-14 rounded-full" style={{ background: `linear-gradient(90deg, transparent, ${accent})` }} />
          <p style={{ fontSize: px(15, 11), color: accent }} className="font-extrabold uppercase tracking-[0.26em]">
            {dedupeEyebrowLabel(c.superTitle, churchName, c.badgeText || 'Live Ministry Broadcast')}
          </p>
          <span className="h-[1.5px] w-14 rounded-full" style={{ background: `linear-gradient(270deg, transparent, ${accent})` }} />
        </div>
        <h1
          style={{
            fontFamily: fontHeading,
            fontSize: Math.round(px(72, 34) * autoLayout.headerScale),
            ...getHeadlineStyleProps(editorConfig),
          }}
          className="font-black uppercase leading-[1.01] tracking-tight drop-shadow-[0_6px_18px_rgba(0,0,0,0.45)]"
        >
          {c.title}
        </h1>
        {c.subtitle && (
          <p
            style={{
              fontFamily: '"Cormorant Garamond", Georgia, serif',
              fontSize: px(32, 18),
              color: light ? pal.primaryBright : '#FDE68A',
            }}
            className="italic font-bold leading-snug"
          >
            {c.subtitle}
          </p>
        )}
      </div>

      {/* Optional Topic / Item Highlights Strip */}
      {highlightList.length > 0 && (
        <div className="relative z-10 grid grid-cols-1 sm:grid-cols-3 gap-2">
          {highlightList.map((hl, idx) => (
            <div
              key={`${hl}-${idx}`}
              className={`rounded-2xl border px-3.5 py-2.5 text-center ${
                light
                  ? 'bg-white/92 border-[#0754C8]/25 text-[#06133D]'
                  : 'bg-white/10 backdrop-blur-md border-white/20 text-white'
              }`}
            >
              <span style={{ color: accent }} className="text-[10px] font-black uppercase tracking-[0.2em]">
                0{idx + 1}
              </span>
              <p style={{ fontSize: px(16, 12) }} className="font-extrabold leading-snug truncate mt-0.5">
                {hl}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Frosted Date & Scripture Anchor (Padded Safely Above TikTok Caption Zone) */}
      {editorConfig.visibleSections.platform !== false && (c.date || c.time) && (
        <div className="relative z-10">
          <PosterEventDateSection date={c.date} time={c.time} platform={c.platform} palette={pal} fontSize={px(18, 13)} />
        </div>
      )}

      {c.bibleQuote && (
        <div
          className={`relative z-10 rounded-3xl border px-6 py-4 text-center ${
            light
              ? 'bg-white/95 border-[#0754C8]/35 text-[#06133D] shadow-md'
              : 'bg-[#081C54]/80 backdrop-blur-md border-[#F4C542]/45 text-white shadow-xl'
          }`}
        >
          {c.bibleRef && (
            <p style={{ fontSize: px(14, 11), color: accent }} className="font-extrabold uppercase tracking-[0.22em] mb-1">
              {c.bibleRef}
            </p>
          )}
          <p style={{ fontFamily: '"Cormorant Garamond", serif', fontSize: px(29, 17) }} className="italic font-semibold leading-snug">
            &ldquo;{c.bibleQuote.replace(/^["“]|["”]$/g, '')}&rdquo;
          </p>
        </div>
      )}

      <div className="relative z-10">
        <CustomFieldChips c={c} px={px} accent={accent} palette={pal} />
      </div>

      {/* Sleek Handle Pill (Kept Compact Above Phone Bottom Bar) */}
      <div className="relative z-10 flex items-center justify-center">
        <span className="px-6 py-2 rounded-full bg-[#040A1E]/90 border border-[#F4C542]/65 text-xs sm:text-sm font-extrabold text-[#FDE68A] tracking-wider shadow-lg">
          {handle} • {churchName || 'Seventh Day Fellowship'}
        </span>
      </div>
    </div>
  );
};

export function renderSpecialtyLayout(props: SpecialtyLayoutProps & { layoutVariant: string }): React.ReactNode | null {
  switch (props.layoutVariant) {
    case 'sabbath-royal-gold':
    case 'sabbath-advanced-executive':
    case 'sabbath-three-session':
    case 'sabbath-cathedral-columns':
    case 'sabbath-modern-bulletin':
    case 'sabbath-timeline-ladder':
    case 'sabbath-mosaic-dashboard':
      return <SabbathProgrammeRedesignLayout {...props} />;
    case 'sabbath-school-ribbon':
      return <SabbathProgrammeRedesignLayout {...props} />;
    case 'lesson-timeline-study':
      return <LessonTimelineStudyLayout {...props} />;
    case 'lesson-spotlight-cards':
      return <LessonSpotlightCardsLayout {...props} />;
    case 'prayer-altar-rays':
      return <PrayerAltarRaysLayout {...props} />;
    case 'announcement-bento-board':
      return <AnnouncementBentoBoardLayout {...props} />;
    case 'announcement-grid-ivory':
      return <AnnouncementMedallionLayout {...props} />;
    case 'mission-reading-editorial':
      return <MissionReadingLayout {...props} />;
    case 'mentorship-curved-split':
      return <MentorshipCurvedLayout {...props} />;
    case 'appreciation-honor-seal':
      return <VoteOfThanksLayout {...props} />;
    case 'week-of-prayer-timeline':
      return <WeekOfPrayerProLayout {...props} variant="sky" />;
    case 'week-prayer-chalkboard':
      return <WeekOfPrayerProLayout {...props} variant="emerald" />;
    case 'divine-arch-silver':
      return <DivineServiceArchLayout {...props} />;
    case 'morning-manna-sunrise':
      return <MorningMannaLayout {...props} />;
    case 'lesson-panel-cards':
      return <LessonDiscussionLayout {...props} />;
    case 'performance-metrics-board':
      return <PerformanceReportLayout {...props} />;
    case 'tiktok-live-neon':
      return <TikTokLiveNeonLayout {...props} />;
    case 'ig-editorial-quote':
      return <IgEditorialQuoteLayout {...props} />;
    case 'youth-vespers-split':
      return <YouthVespersSplitLayout {...props} />;
    case 'youth-panel-spotlight':
      return <YouthPanelSpotlightLayout {...props} />;
    case 'youth-panel-neon':
      return <YouthPanelSpotlightLayout {...props} theme="neon" />;
    case 'youth-panel-ivory':
      return <YouthPanelSpotlightLayout {...props} theme="ivory" />;
    case 'youth-panel-emerald':
      return <YouthPanelSpotlightLayout {...props} theme="emerald" />;
    case 'choir-worship-spotlight':
      return <ChoirWorshipSpotlightLayout {...props} />;
    case 'music-sabbath-symphony':
      return <MusicSabbathSymphonyLayout {...props} />;
    case 'prayer-fasting-vigil':
      return <PrayerFastingVigilLayout {...props} />;
    case 'celebration-homecoming-crest':
      return <CelebrationHomecomingCrestLayout {...props} />;
    case 'modern-split-editorial':
      return <ModernSplitEditorialLayout {...props} />;
    case 'glassmorphic-sanctuary':
      return <GlassmorphicSanctuaryLayout {...props} />;
    case 'editorial-serif-magazine':
      return <EditorialSerifMagazineLayout {...props} />;
    case 'bold-typographic-poster':
      return <BoldTypographicPosterLayout {...props} />;
    case 'widescreen-broadcast-cover':
      return <WidescreenBroadcastCoverLayout {...props} />;
    case 'thanksgiving-blessings':
      return <ThanksgivingBlessingsLayout {...props} />;
    case 'thanksgiving-harvest-gold':
      return <ThanksgivingHarvestGoldLayout {...props} />;
    case 'social-sunday-youth':
      return <SocialSundayYouthLayout {...props} />;
    case 'youth-connect-mosaic':
      return <YouthConnectMosaicLayout {...props} />;
    case 'speaker-solo-flier':
      return <SpeakerSoloFlierLayout {...props} />;
    case 'tiktok-stage-spotlight':
      return <TikTokStageSpotlightLayout {...props} />;
    case 'crossover-night-service':
      return (
        <CrossoverNightServiceLayout
          {...props}
          raw={props.rawFormData as CustomPosterData | undefined}
        />
      );
    case 'crossover-with-god':
      return (
        <CrossoverWithGodLayout
          {...props}
          raw={props.rawFormData as CustomPosterData | undefined}
        />
      );
    case 'crossover-night-host':
      return (
        <CrossoverNightHostLayout
          {...props}
          raw={props.rawFormData as CustomPosterData | undefined}
        />
      );
    case 'crossover-god-host':
      return (
        <CrossoverGodHostLayout
          {...props}
          raw={props.rawFormData as CustomPosterData | undefined}
        />
      );
    case 'manna-crossover-luxe':
      return <MorningMannaCrossoverLayout {...props} />;
    case 'solo-crossover-luxe':
      return <SoloSpeakerCrossoverLayout {...props} />;
    case 'crossover-program-schedule':
      return (
        <CrossoverProgramScheduleLayout
          {...props}
          raw={props.rawFormData as CustomPosterData | undefined}
        />
      );
    case 'luxury-spotlight':
      return <LuxuryShowcaseLayout {...props} mode="spotlight" />;
    case 'luxury-bento':
      return <LuxuryShowcaseLayout {...props} mode="bento" />;
    case 'luxury-timeline':
      return <LuxuryShowcaseLayout {...props} mode="timeline" />;
    default:
      return null;
  }
}
