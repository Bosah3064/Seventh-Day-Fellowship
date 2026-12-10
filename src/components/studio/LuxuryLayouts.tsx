import type * as React from 'react';
import { CalendarDays, Clock3, MapPin, Sparkles } from 'lucide-react';
import {
  computeAdaptivePhotoSize,
  computeScaledText,
  CustomSectionsStack,
  DraggablePosterBlock,
  FramedSpeakerPhoto,
  getBackgroundCss,
  getFontFamilyCss,
  getThemePalette,
  PosterBrandFooter,
  PosterLogoSlot,
} from './PosterContentBlocks';
import type { SpecialtyLayoutProps } from './PosterSpecialtyLayouts';

type LuxuryLayoutMode = 'spotlight' | 'bento' | 'timeline';

export const LuxuryShowcaseLayout: React.FC<
  SpecialtyLayoutProps & { mode: LuxuryLayoutMode }
> = ({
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
  mode,
}) => {
  const palette = getThemePalette(editorConfig);
  const accent = editorConfig.accentColor || palette.accent;
  const ink = palette.light ? '#06133D' : '#FFFFFF';
  const muted = palette.light ? '#334155' : '#DCE7F9';
  const surface = palette.light ? 'rgba(255,255,255,0.94)' : 'rgba(4,12,42,0.76)';
  const border = palette.light ? palette.borderTint : 'rgba(255,255,255,0.24)';
  const fontHeading = getFontFamilyCss(editorConfig.fontFamily);
  const px = (base: number, min = 14) =>
    computeScaledText(base, editorConfig, autoLayout, min);
  const hasSpeaker = Boolean(c.speakerName || c.speakerPhoto);
  const hasSchedule = c.scheduleRows.length > 0;
  const dateParts = [c.date, c.time].filter(Boolean);
  const infoText = [c.bibleRef, c.bibleQuote].filter(Boolean);
  const heading = c.title || c.superTitle || 'Fellowship Gathering';

  const panelStyle: React.CSSProperties = {
    background: surface,
    borderColor: border,
    color: ink,
  };

  return (
    <div
      style={{
        width: dimensions.width,
        minHeight: editorConfig.autoResizePage === false ? dimensions.height : undefined,
        height: editorConfig.autoResizePage === false ? dimensions.height : 'auto',
        padding: Math.round(34 * autoLayout.computedSpacingScale),
        ...getBackgroundCss(editorConfig),
      }}
      className="relative isolate flex flex-col gap-5 overflow-hidden text-white"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 86% 8%, rgba(255,255,255,0.16) 0%, transparent 36%), radial-gradient(ellipse at 8% 88%, rgba(244,197,66,0.13) 0%, transparent 42%)',
        }}
      />
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-50"
        viewBox="0 0 1080 1920"
        preserveAspectRatio="none"
      >
        <rect x="22" y="22" width="1036" height="1876" rx="36" fill="none" stroke={accent} strokeOpacity="0.55" strokeWidth="2" />
        <circle cx="1010" cy="145" r="180" fill="none" stroke={accent} strokeOpacity="0.18" strokeWidth="2" />
        <circle cx="1010" cy="145" r="145" fill="none" stroke="#FFFFFF" strokeOpacity="0.1" strokeWidth="1" />
      </svg>

      <div className="relative z-10 flex items-center justify-between gap-4">
        <PosterLogoSlot
          logoSrc={logoSrc}
          churchName={c.superTitle || churchName}
          config={editorConfig}
          baseSize={92}
          showSubtitleText={false}
          accentColor={accent}
          textColor={ink}
          onLogoOffsetChange={onLogoOffsetChange}
        />
        <span
          className="inline-flex items-center gap-2 rounded-full border px-4 py-2 text-right font-extrabold uppercase tracking-[0.18em] shadow-lg"
          style={{
            borderColor: `${accent}99`,
            background: 'rgba(4,12,42,0.55)',
            color: accent,
            fontSize: px(14, 11),
          }}
        >
          <Sparkles className="h-4 w-4 shrink-0" />
          {c.badgeText || 'Worship • Grow • Serve'}
        </span>
      </div>

      <DraggablePosterBlock blockId="poster-header" label="Drag poster heading to reposition" className="w-full">
        <header
          className={`relative z-10 space-y-3 ${
            mode === 'spotlight' ? 'text-center' : 'text-left'
          }`}
        >
          {c.superTitle && (
            <p
              className="font-bold uppercase tracking-[0.24em]"
              style={{ color: accent, fontSize: px(16, 11) }}
            >
              {c.superTitle}
            </p>
          )}
          <h1
            className="break-words font-black uppercase leading-[0.98] drop-shadow-[0_6px_18px_rgba(0,0,0,0.38)]"
            style={{
              color: ink,
              fontFamily: fontHeading,
              fontSize: Math.round(px(mode === 'spotlight' ? 76 : 66, 32) * autoLayout.headerScale),
              letterSpacing: '0.025em',
            }}
          >
            {heading}
          </h1>
          {c.subtitle && (
            <p
              className="mx-auto max-w-5xl font-semibold leading-snug"
              style={{ color: accent, fontSize: px(28, 16) }}
            >
              {c.subtitle}
            </p>
          )}
          {dateParts.length > 0 && (
            <div
              className={`flex flex-wrap gap-2 ${
                mode === 'spotlight' ? 'justify-center' : 'justify-start'
              }`}
            >
              {c.date && (
                <span
                  className="inline-flex items-center gap-2 rounded-full border px-4 py-2 font-bold"
                  style={{ ...panelStyle, fontSize: px(16, 12) }}
                >
                  <CalendarDays className="h-4 w-4 shrink-0" />
                  {c.date}
                </span>
              )}
              {c.time && (
                <span
                  className="inline-flex items-center gap-2 rounded-full border px-4 py-2 font-bold"
                  style={{ ...panelStyle, fontSize: px(16, 12) }}
                >
                  <Clock3 className="h-4 w-4 shrink-0" />
                  {c.time}
                </span>
              )}
            </div>
          )}
        </header>
      </DraggablePosterBlock>

      {hasSpeaker && (
        <section
          className={`relative z-10 grid items-center gap-5 ${
            mode === 'spotlight' ? 'grid-cols-1 sm:grid-cols-12' : 'grid-cols-1 sm:grid-cols-5'
          }`}
        >
          <div
            className={`flex flex-col items-center gap-3 ${
              mode === 'spotlight' ? 'sm:col-span-4' : 'sm:col-span-2'
            }`}
          >
            <FramedSpeakerPhoto
              src={c.speakerPhoto}
              alt={c.speakerName || 'Featured guest'}
              framing={{
                ...editorConfig.speakerFraming,
                shape: editorConfig.speakerFraming.shape || 'portrait',
                borderStyle: editorConfig.speakerFraming.borderStyle || 'gold-crown',
              }}
              sizePx={computeAdaptivePhotoSize(
                mode === 'spotlight' ? 300 : 240,
                editorConfig.speakerFraming,
                autoLayout,
                dimensions
              )}
              borderColor={accent}
              backdropGradient={palette.photoBackdrop}
              fallbackInitials={c.speakerName}
              onFramingChange={onFramingChange}
              onImageDrop={onImageDrop}
              onAutoRemoveBg={onAutoRemoveBg}
              removingBg={removingBg}
            />
            {c.speakerName && (
              <div className="max-w-full text-center">
                <p
                  className="break-words rounded-full border px-5 py-2 font-extrabold uppercase tracking-wide"
                  style={{
                    borderColor: accent,
                    background: surface,
                    color: ink,
                    fontSize: px(20, 13),
                  }}
                >
                  {c.speakerName}
                </p>
                {c.speakerRole && (
                  <p className="mt-1 break-words font-bold uppercase tracking-wider" style={{ color: accent, fontSize: px(13, 10) }}>
                    {c.speakerRole}
                  </p>
                )}
              </div>
            )}
          </div>
          {(infoText.length > 0 || c.introText || c.platform) && (
            <div
              className={`space-y-3 rounded-3xl border p-5 shadow-2xl backdrop-blur-md ${
                mode === 'spotlight' ? 'sm:col-span-8' : 'sm:col-span-3'
              }`}
              style={panelStyle}
            >
              {c.bibleRef && (
                <p
                  className="font-black uppercase tracking-[0.18em]"
                  style={{ color: accent, fontSize: px(15, 11) }}
                >
                  {c.bibleRef}
                </p>
              )}
              {c.bibleQuote && (
                <p className="font-semibold italic leading-relaxed" style={{ fontSize: px(22, 14) }}>
                  {c.bibleQuote}
                </p>
              )}
              {c.introText && (
                <p className="font-semibold leading-relaxed" style={{ color: muted, fontSize: px(17, 12) }}>
                  {c.introText}
                </p>
              )}
              {c.platform && (
                <p
                  className="flex items-start gap-2 border-t pt-3 font-bold"
                  style={{ borderColor: `${accent}66`, color: muted, fontSize: px(15, 11) }}
                >
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
                  <span className="break-words">{c.platform}</span>
                </p>
              )}
            </div>
          )}
        </section>
      )}

      {!hasSpeaker && (infoText.length > 0 || c.introText || c.platform) && (
        <section className="relative z-10 rounded-3xl border p-5 shadow-xl" style={panelStyle}>
          {c.bibleRef && (
            <p className="font-black uppercase tracking-[0.18em]" style={{ color: accent, fontSize: px(15, 11) }}>
              {c.bibleRef}
            </p>
          )}
          {c.bibleQuote && (
            <p className="mt-2 font-semibold italic leading-relaxed" style={{ fontSize: px(22, 14) }}>
              {c.bibleQuote}
            </p>
          )}
          {c.introText && (
            <p className="mt-2 font-semibold leading-relaxed" style={{ color: muted, fontSize: px(17, 12) }}>
              {c.introText}
            </p>
          )}
          {c.platform && (
            <p className="mt-3 flex items-start gap-2 border-t pt-3 font-bold" style={{ borderColor: `${accent}66`, color: muted, fontSize: px(15, 11) }}>
              <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
              <span className="break-words">{c.platform}</span>
            </p>
          )}
        </section>
      )}

      {c.metrics.length > 0 && (
        <section className="relative z-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {c.metrics.map((metric, index) => (
            <DraggablePosterBlock
              key={metric.label}
              blockId={`poster-metric-${index}`}
              label="Drag poster statistic to reposition"
              className="w-full"
            >
              <div
                className="rounded-2xl border p-4 text-center shadow-lg"
                style={panelStyle}
              >
                <p className="font-black leading-tight" style={{ color: accent, fontSize: px(30, 18) }}>
                  {metric.value}
                </p>
                <p className="mt-1 font-bold uppercase tracking-wider" style={{ color: muted, fontSize: px(13, 10) }}>
                  {metric.label}
                </p>
              </div>
            </DraggablePosterBlock>
          ))}
        </section>
      )}

      {hasSchedule && (
        <section className="relative z-10 space-y-3">
          <h2
            className="font-black uppercase tracking-[0.2em]"
            style={{ color: accent, fontSize: px(18, 12) }}
          >
            {mode === 'timeline' ? 'Programme & Schedule' : 'Gathering Highlights'}
          </h2>
          <div
            className={`grid gap-3 ${
              mode === 'timeline' ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'
            }`}
          >
            {c.scheduleRows.map((row, index) => (
              <DraggablePosterBlock
                key={`${row.title}-${index}`}
                blockId={`schedule-${row.id ?? index}`}
                label="Drag schedule card to reposition"
                className="w-full"
              >
                <article
                  className="relative rounded-2xl border p-4 shadow-lg"
                  style={panelStyle}
                >
                  <div className="flex items-start gap-3">
                    <span
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-black"
                      style={{ background: accent, color: '#06133D', fontSize: px(15, 11) }}
                    >
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <h3 className="break-words font-extrabold" style={{ fontSize: px(19, 13) }}>
                          {row.title}
                        </h3>
                        {row.time && (
                          <span className="shrink-0 rounded-full px-2.5 py-1 font-bold" style={{ background: `${accent}24`, color: accent, fontSize: px(13, 10) }}>
                            {row.time}
                          </span>
                        )}
                      </div>
                      {row.subtitle && (
                        <p className="mt-1 break-words font-semibold" style={{ color: accent, fontSize: px(15, 11) }}>
                          {row.subtitle}
                        </p>
                      )}
                      {row.assignee && (
                        <p className="mt-1 break-words font-medium" style={{ color: muted, fontSize: px(15, 11) }}>
                          {row.assignee}
                        </p>
                      )}
                      {row.subItems && row.subItems.length > 0 && (
                        <ul className="mt-2 space-y-1">
                          {row.subItems.map((item, itemIndex) => (
                            <li key={`${item}-${itemIndex}`} className="break-words font-medium" style={{ color: muted, fontSize: px(14, 10) }}>
                              • {item}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                </article>
              </DraggablePosterBlock>
            ))}
          </div>
        </section>
      )}

      {c.cards.length > 0 && (
        <section className="relative z-10 space-y-3">
          <h2 className="font-black uppercase tracking-[0.2em]" style={{ color: accent, fontSize: px(18, 12) }}>
            {c.cardsTitle || (c.cards.some((card) => card.photo) ? 'Featured Images & Stories' : 'Featured Cards')}
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {c.cards.map((card, index) => (
              <DraggablePosterBlock
                key={`${card.title}-${index}`}
                blockId={`poster-card-${index}`}
                label="Drag poster card to reposition"
                className="w-full"
              >
                <article
                  className={`rounded-2xl border p-4 shadow-lg ${
                    card.photo ? 'space-y-3' : 'flex items-start gap-3'
                  }`}
                  style={panelStyle}
                >
                  {card.photo && (
                    <img
                      src={card.photo}
                      alt={card.title}
                      className="sdf-poster-photo sdf-poster-photo-card w-full rounded-xl border object-cover"
                      style={{ aspectRatio: '4 / 3', maxHeight: 340, borderColor: accent }}
                    />
                  )}
                  <div className="min-w-0">
                    <h3 className="break-words font-extrabold" style={{ color: accent, fontSize: px(18, 12) }}>
                      {card.title}
                    </h3>
                    {card.description && (
                      <p className="mt-1 break-words font-medium leading-relaxed" style={{ color: muted, fontSize: px(15, 11) }}>
                        {card.description}
                      </p>
                    )}
                    {(card.meta || card.stat) && (
                      <p className="mt-2 font-bold" style={{ color: ink, fontSize: px(13, 10) }}>
                        {[card.meta, card.stat].filter(Boolean).join(' • ')}
                      </p>
                    )}
                  </div>
                </article>
              </DraggablePosterBlock>
            ))}
          </div>
        </section>
      )}

      {c.highlights.length > 0 &&
        (mode === 'timeline' && !hasSchedule ? (
          <section className="relative z-10 space-y-3">
            <h2 className="font-black uppercase tracking-[0.2em]" style={{ color: accent, fontSize: px(18, 12) }}>
              Event Flow & Topics
            </h2>
            <DraggablePosterBlock blockId="poster-highlights" label="Drag poster highlights to reposition" className="w-full">
              <ol className="space-y-2 border-l-2 pl-4" style={{ borderColor: accent }}>
                {c.highlights.map((highlight, index) => (
                  <li
                    key={`${highlight}-${index}`}
                    className="relative rounded-r-2xl border px-4 py-3 font-bold shadow-lg"
                    style={{ ...panelStyle, fontSize: px(16, 11) }}
                  >
                    <span
                      className="absolute -left-[27px] top-3 flex h-5 w-5 items-center justify-center rounded-full font-black"
                      style={{ background: accent, color: '#06133D', fontSize: px(10, 8) }}
                    >
                      {index + 1}
                    </span>
                    {highlight}
                  </li>
                ))}
              </ol>
            </DraggablePosterBlock>
          </section>
        ) : (
          <section className="relative z-10 flex flex-wrap gap-2">
            {c.highlights.map((highlight, index) => (
              <DraggablePosterBlock
                key={`${highlight}-${index}`}
                blockId={`poster-highlight-${index}`}
                label="Drag poster highlight to reposition"
              >
                <span
                  className="rounded-full border px-4 py-2 font-bold"
                  style={{ ...panelStyle, fontSize: px(14, 10) }}
                >
                  <span style={{ color: accent }}>✦ </span>
                  {highlight}
                </span>
              </DraggablePosterBlock>
            ))}
          </section>
        ))}

      {c.secondaryLeaders.length > 0 && (
        <section className="relative z-10 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {c.secondaryLeaders.map((leader) => (
            <div key={leader.label} className="rounded-xl border px-4 py-3" style={panelStyle}>
              <p className="font-black uppercase tracking-wider" style={{ color: accent, fontSize: px(12, 9) }}>
                {leader.label}
              </p>
              <p className="mt-1 break-words font-semibold" style={{ fontSize: px(15, 11) }}>
                {leader.value}
              </p>
            </div>
          ))}
        </section>
      )}

      {c.additionalGuests.length > 0 && (
        <section className="relative z-10 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {c.additionalGuests.map((guest) => (
            <div key={guest.id} className="flex items-center gap-3 rounded-2xl border p-3" style={panelStyle}>
              {guest.photo && (
                <img
                  src={guest.photo}
                  alt=""
                  className="sdf-poster-photo h-12 w-12 rounded-full object-cover"
                />
              )}
              <div className="min-w-0">
                <p className="break-words font-extrabold" style={{ fontSize: px(15, 11) }}>
                  {guest.name}
                </p>
                {guest.roleOrChurch && (
                  <p className="break-words font-medium" style={{ color: muted, fontSize: px(12, 9) }}>
                    {guest.roleOrChurch}
                  </p>
                )}
              </div>
            </div>
          ))}
        </section>
      )}

      {c.customFields.length > 0 && (
        <section className="relative z-10 flex flex-wrap gap-2">
          {c.customFields
            .filter((field) => field.label || field.value)
            .map((field) => (
              <span
                key={field.id}
                className="rounded-xl border px-3 py-2 font-semibold"
                style={{ ...panelStyle, fontSize: px(13, 10) }}
              >
                {field.label && <strong style={{ color: accent }}>{field.label}: </strong>}
                {field.value}
              </span>
            ))}
        </section>
      )}

      <div className="relative z-10">
        <CustomSectionsStack sections={c.customSections} palette={palette} px={px} />
      </div>

      <div className="relative z-10 mt-auto">
        <PosterBrandFooter
          churchName={c.superTitle || churchName}
          platform={c.platform}
          dateOrTime={dateParts.join(' • ')}
          footerNote={c.footerNote}
          accentColor={accent}
          palette={palette}
          compact
        />
      </div>
    </div>
  );
};
