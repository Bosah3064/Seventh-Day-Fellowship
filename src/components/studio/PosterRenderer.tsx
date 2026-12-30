import type * as React from 'react';
import { Calendar, Clock, MapPin } from 'lucide-react';
import type {
  AnyPosterFormData,
  AutoLayoutResult,
  ImageFraming,
  PosterCategory,
  PosterDimensions,
  PosterEditorConfig,
  PosterLayoutVariant,
} from '../../types';
import {
  BrandTikTokIcon,
  computeAdaptivePhotoSize,
  computeScaledText,
  computeSabbathReadableText,
  CustomSectionsStack,
  DraggablePosterBlock,
  FramedSpeakerPhoto,
  getBackgroundCss,
  getFontFamilyCss,
  getHeadlineStyleProps,
  getThemePalette,
  isLightBackground,
  normalizeCategoryContent,
  PosterBrandFooter,
  PosterDragProvider,
  PosterLogoSlot,
} from './PosterContentBlocks';
import { renderSpecialtyLayout } from './PosterSpecialtyLayouts';

interface PosterRendererProps {
  category: PosterCategory;
  layoutVariant: PosterLayoutVariant;
  dimensions: PosterDimensions;
  formData: AnyPosterFormData;
  editorConfig: PosterEditorConfig;
  autoLayout: AutoLayoutResult;
  officialLogoUrl: string;
  churchName: string;
  previewMotion?: boolean;
  onFramingChange?: (next: ImageFraming) => void;
  onImageDrop?: (file: File) => void;
  onLogoOffsetChange?: (x: number, y: number) => void;
  onAutoRemoveBg?: () => void;
  removingBg?: boolean;
  onCustomFieldOffsetChange?: (id: string, x: number, y: number) => void;
  onCustomSectionOffsetChange?: (id: string, x: number, y: number) => void;
  onScheduleSectionOffsetChange?: (id: string, x: number, y: number) => void;
  onPosterBlockOffsetChange?: (id: string, x: number, y: number) => void;
  onGuestsOffsetChange?: (x: number, y: number) => void;
  onHostCirclePatch?: (patch: Record<string, unknown>) => void;
}

export const PosterRenderer: React.FC<PosterRendererProps> = ({
  category,
  layoutVariant,
  dimensions,
  formData,
  editorConfig,
  autoLayout,
  officialLogoUrl,
  churchName,
  previewMotion = false,
  onFramingChange,
  onImageDrop,
  onLogoOffsetChange,
  onAutoRemoveBg,
  removingBg,
  onCustomFieldOffsetChange,
  onCustomSectionOffsetChange,
  onScheduleSectionOffsetChange,
  onPosterBlockOffsetChange,
  onGuestsOffsetChange,
  onHostCirclePatch,
}) => {
  const c = normalizeCategoryContent(category, formData, churchName);
  const logoSrc = editorConfig.customLogoOverrideUrl || officialLogoUrl;
  const pal = getThemePalette(editorConfig);

  const dragCallbacks = {
    onCustomFieldOffsetChange,
    onCustomSectionOffsetChange,
    onScheduleSectionOffsetChange,
    posterBlockOffsets: c.posterBlockOffsets,
    onPosterBlockOffsetChange,
    onGuestsOffsetChange,
    onHostCirclePatch,
  };

  const specialty = renderSpecialtyLayout({
    layoutVariant,
    c,
    rawFormData: formData,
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
  });
  if (specialty) {
    return (
      <PosterDragProvider callbacks={dragCallbacks}>
        {previewMotion ? (
          <div className="sdf-live-poster-motion">{specialty}</div>
        ) : (
          specialty
        )}
      </PosterDragProvider>
    );
  }

  const light = isLightBackground(editorConfig);

  const textColor = editorConfig.primaryTextColor || (light ? '#06133D' : '#FFFFFF');
  const accent = editorConfig.accentColor || (light ? '#0754C8' : '#F4C542');
  const mutedText = light ? '#334155' : '#DCE7F9';
  const cardBg = light ? 'rgba(255, 255, 255, 0.94)' : 'rgba(6, 19, 61, 0.56)';
  const cardBorder = light ? '#C5CEDB' : 'rgba(197, 206, 219, 0.36)';

  const fontHeading = getFontFamilyCss(editorConfig.fontFamily);
  const isLandscape = dimensions.width > dimensions.height * 1.15;
  const isTall = dimensions.height >= dimensions.width * 1.6;
  const vis = editorConfig.visibleSections;

  const px = (base: number, min = 18) =>
    category === 'sabbath_programme'
      ? computeSabbathReadableText(
          base,
          editorConfig,
          autoLayout,
          min
        )
      : computeScaledText(
          Math.round(base * (isTall ? 1.24 : 1.12)),
          editorConfig,
          autoLayout,
          min
        );

  const logoSize = Math.round((isTall ? 116 : 104) * editorConfig.logoScale);
  const gapPx = Math.round((isTall ? 18 : 14) * autoLayout.computedSpacingScale);
  const padPx = Math.round((isLandscape ? 32 : 30) * autoLayout.computedSpacingScale);

  const topCustomFields = c.customFields.filter(
    (f) => f.placement === 'top' && (f.label || f.value)
  );
  const headerBadges = c.customFields.filter(
    (f) => f.placement === 'header-badge' && (f.label || f.value)
  );
  const bodyCustomFields = c.customFields.filter(
    (f) => f.placement === 'body-card' && (f.label || f.value)
  );
  const footerCustomFields = c.customFields.filter(
    (f) => (f.placement === 'footer-pill' || f.placement === 'bottom') && (f.label || f.value)
  );

  const isTikTok = c.platform.toLowerCase().includes('tiktok');

  const logoElement = (
    <PosterLogoSlot
      logoSrc={logoSrc}
      churchName={c.superTitle}
      config={editorConfig}
      baseSize={logoSize}
      showSubtitleText
      subtitleText={c.date ? `${c.date}${c.time ? ` • ${c.time}` : ''}` : undefined}
      accentColor={accent}
      textColor={mutedText}
      onLogoOffsetChange={onLogoOffsetChange}
    />
  );

  const renderDecorativeSvg = () => {
    if (layoutVariant === 'divine-arch-silver') {
      return (
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none"
          viewBox="0 0 1080 1350"
          preserveAspectRatio="none"
        >
          <path
            d="M 55,1295 L 55,340 A 485,485 0 0,1 1025,340 L 1025,1295 Z"
            fill="none"
            stroke={light ? '#0754C8' : '#C5CEDB'}
            strokeOpacity={light ? '0.32' : '0.48'}
            strokeWidth="3"
          />
          <path
            d="M 75,1275 L 75,350 A 465,465 0 0,1 1005,350 L 1005,1275 Z"
            fill="none"
            stroke={light ? '#071B57' : '#F4C542'}
            strokeOpacity={light ? '0.24' : '0.4'}
            strokeWidth="1.5"
          />
          <circle cx="540" cy="180" r="320" fill={light ? '#0754C8' : '#FFFFFF'} fillOpacity="0.05" />
        </svg>
      );
    }

    if (layoutVariant === 'mentorship-curved-split') {
      return (
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none"
          viewBox="0 0 1080 1920"
          preserveAspectRatio="none"
        >
          <path
            d="M 0,0 L 680,0 C 520,380 420,560 0,680 Z"
            fill="#FFFFFF"
            fillOpacity="0.94"
          />
          <path
            d="M 695,0 C 535,395 430,575 0,695"
            fill="none"
            stroke="#C5CEDB"
            strokeWidth="12"
          />
          <path
            d="M 0,1800 Q 540,1640 1080,1810 L 1080,1920 L 0,1920 Z"
            fill="#06133D"
            fillOpacity="0.55"
          />
        </svg>
      );
    }

    if (layoutVariant === 'mission-reading-editorial') {
      return (
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none"
          viewBox="0 0 1080 1920"
          preserveAspectRatio="none"
        >
          <path d="M 0,0 L 1080,0 L 1080,360 Q 540,460 0,380 Z" fill="#071B57" />
          <path d="M 0,380 Q 540,460 1080,360" fill="none" stroke="#F4C542" strokeWidth="10" />
          <path d="M 0,1740 Q 540,1670 1080,1740 L 1080,1920 L 0,1920 Z" fill="#071B57" />
        </svg>
      );
    }

    if (layoutVariant === 'sabbath-royal-gold') {
      return (
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none"
          viewBox="0 0 1080 1920"
          preserveAspectRatio="none"
        >
          <path d="M 0,120 Q 540,260 1080,120 L 1080,0 L 0,0 Z" fill="#FFFFFF" fillOpacity="0.18" />
          <rect x="34" y="34" width="1012" height="1852" rx="22" fill="none" stroke="#C5CEDB" strokeOpacity="0.4" strokeWidth="3" />
          <path d="M 0,1760 Q 540,1680 1080,1760 L 1080,1920 L 0,1920 Z" fill="#06133D" fillOpacity="0.55" />
        </svg>
      );
    }

    if (layoutVariant === 'announcement-grid-ivory') {
      return (
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none"
          viewBox="0 0 1080 1920"
          preserveAspectRatio="none"
        >
          <path d="M 0,0 L 1080,0 L 1080,340 Q 540,430 0,340 Z" fill="#0754C8" fillOpacity="0.12" />
          <line x1="56" y1="360" x2="1024" y2="360" stroke="#0754C8" strokeWidth="4" />
          <rect x="36" y="36" width="1008" height="1848" rx="24" fill="none" stroke="#C5CEDB" strokeWidth="3" />
        </svg>
      );
    }

    if (layoutVariant === 'appreciation-honor-seal' || layoutVariant === 'anniversary-crest') {
      return (
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none"
          viewBox="0 0 1080 1920"
          preserveAspectRatio="none"
        >
          <path d="M 0,160 Q 540,40 1080,160" fill="none" stroke="#C5CEDB" strokeWidth="8" />
          <rect
            x="40"
            y="40"
            width="1000"
            height="1840"
            rx="32"
            fill="none"
            stroke="#F4C542"
            strokeOpacity="0.6"
            strokeWidth="4"
          />
          <path d="M 0,1760 Q 540,1870 1080,1760" fill="none" stroke="#C5CEDB" strokeWidth="8" />
        </svg>
      );
    }

    if (layoutVariant === 'week-prayer-chalkboard') {
      return (
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none"
          viewBox="0 0 1080 1920"
          preserveAspectRatio="none"
        >
          <circle cx="880" cy="240" r="280" fill="#F4C542" fillOpacity="0.08" />
          <rect x="34" y="34" width="1012" height="1852" rx="28" fill="none" stroke="#F4C542" strokeOpacity="0.45" strokeWidth="3" />
        </svg>
      );
    }

    if (layoutVariant === 'week-of-prayer-timeline') {
      return (
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none"
          viewBox="0 0 1080 1920"
          preserveAspectRatio="none"
        >
          <circle cx="840" cy="180" r="320" fill="#FFFFFF" fillOpacity="0.45" />
          <rect x="32" y="32" width="1016" height="1856" rx="28" fill="none" stroke="#0754C8" strokeOpacity="0.25" strokeWidth="3" />
        </svg>
      );
    }

    if (layoutVariant === 'performance-metrics-board' || layoutVariant === 'camp-meeting-banner') {
      return (
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none"
          viewBox="0 0 1920 1080"
          preserveAspectRatio="none"
        >
          <polygon points="0,0 740,0 560,1080 0,1080" fill="#0754C8" fillOpacity="0.22" />
          <rect x="36" y="36" width="1848" height="1008" rx="22" fill="none" stroke="#C5CEDB" strokeOpacity="0.32" strokeWidth="2.5" />
        </svg>
      );
    }

    return (
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none"
        viewBox="0 0 1080 1350"
        preserveAspectRatio="none"
      >
        <rect
          x="28"
          y="28"
          width="1024"
          height="1294"
          rx="26"
          fill="none"
          stroke={light ? '#0754C8' : '#C5CEDB'}
          strokeOpacity="0.28"
          strokeWidth="2.5"
        />
      </svg>
    );
  };

  const renderSectionBlock = (key: string) => {
    if (vis[key] === false) return null;

    if (key === 'header') {
      return (
        <div
          key="header"
          className="rounded-3xl border-2 px-6 py-5 shadow-xl relative overflow-hidden"
          style={{
            background: pal.bannerGradient,
            borderColor: accent,
            textAlign: editorConfig.textAlign,
          }}
        >
          {c.badgeText && (
            <div
              className="inline-block px-5 py-1 rounded-full font-extrabold uppercase tracking-[0.2em] mb-2 shadow-sm"
              style={{
                fontFamily: '"Montserrat", "Plus Jakarta Sans", sans-serif',
                backgroundColor: '#F4C542',
                color: '#06133D',
                fontSize: px(16, 12),
              }}
            >
              ✦ {c.badgeText} ✦
            </div>
          )}
          <h1
            style={{
              fontFamily: fontHeading,
              fontSize: Math.round(
                px(isLandscape ? 56 : 64, 30) * autoLayout.headerScale
              ),
              color: '#FFFFFF',
              lineHeight: 1.05,
              ...getHeadlineStyleProps(editorConfig),
            }}
            className="font-black uppercase tracking-wide drop-shadow-[0_3px_12px_rgba(0,0,0,0.45)]"
          >
            {c.title}
          </h1>
          {c.subtitle && vis.theme !== false && (
            <p
              style={{
                fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif',
                fontSize: px(28, 18),
                color: '#FDE68A',
                lineHeight: 1.2,
              }}
              className="italic font-bold mt-1.5"
            >
              {c.subtitle}
            </p>
          )}
          {headerBadges.length > 0 && (
            <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
              {headerBadges.map((cf) => (
                <span
                  key={cf.id}
                  className="px-3.5 py-1 rounded-full font-bold border"
                  style={{
                    fontSize: px(16, 12),
                    backgroundColor: 'rgba(255,255,255,0.14)',
                    borderColor: '#F4C542',
                    color: '#FFFFFF',
                  }}
                >
                  {cf.label ? `${cf.label}: ` : ''}
                  {cf.value}
                </span>
              ))}
            </div>
          )}
        </div>
      );
    }

    if (key === 'speaker' && (c.speakerName || c.speakerPhoto)) {
      const basePortrait = isLandscape
        ? 230
        : layoutVariant === 'appreciation-honor-seal'
        ? 340
        : isTall
        ? 310
        : 260;
      const portraitSize = computeAdaptivePhotoSize(
        basePortrait,
        editorConfig.speakerFraming,
        autoLayout,
        dimensions
      );

      return (
        <div
          key="speaker"
          className={`flex items-center gap-5 p-4 rounded-2xl border ${
            layoutVariant === 'appreciation-honor-seal'
              ? 'flex-col text-center'
              : editorConfig.textAlign === 'center'
              ? 'justify-center'
              : 'justify-start'
          }`}
          style={{
            backgroundColor: cardBg,
            borderColor: cardBorder,
          }}
        >
          <FramedSpeakerPhoto
            src={c.speakerPhoto}
            alt={c.speakerName || 'Speaker'}
            framing={editorConfig.speakerFraming}
            sizePx={portraitSize}
            borderColor={accent}
            backdropGradient={pal.photoBackdrop}
            fallbackInitials={c.speakerName}
            onFramingChange={onFramingChange}
            onImageDrop={onImageDrop}
            onAutoRemoveBg={onAutoRemoveBg}
            removingBg={removingBg}
          />
          <div
            className={`min-w-0 flex-1 ${
              layoutVariant === 'appreciation-honor-seal' ? 'text-center' : 'text-left'
            }`}
          >
            <p
              style={{ fontSize: px(16, 13), color: accent }}
              className="font-extrabold uppercase tracking-[0.18em]"
            >
              {category === 'appreciation'
                ? 'With Heartfelt Gratitude'
                : category === 'mentorship_meeting'
                ? 'Facilitator'
                : category === 'lesson_discussion'
                ? 'Moderator'
                : 'Ministering Servant'}
            </p>
            <p
              style={{
                fontFamily: fontHeading,
                fontSize: Math.round(px(34, 20) * autoLayout.headerScale),
                color: textColor,
              }}
              className="font-bold leading-tight break-words mt-1"
            >
              {c.speakerName}
            </p>
            {c.introText && (
              <p
                style={{ fontSize: px(19, 14), color: mutedText }}
                className="mt-1.5 leading-snug"
              >
                {c.introText}
              </p>
            )}
          </div>
        </div>
      );
    }

    if (key === 'speaker' && !c.speakerName && !c.speakerPhoto && c.additionalGuests.some((g) => g.name.trim())) {
      return null;
    }

    if (key === 'scripture' && (c.bibleQuote || c.bibleRef)) {
      return (
        <div
          key="scripture"
          className="px-5 py-3.5 rounded-2xl border-l-4"
          style={{
            backgroundColor: light ? '#EAF3FF' : 'rgba(255,255,255,0.1)',
            borderColor: accent,
            textAlign: editorConfig.textAlign,
          }}
        >
          {c.bibleRef && (
            <p
              style={{ fontSize: px(17, 13), color: accent }}
              className="font-extrabold uppercase tracking-wider mb-1"
            >
              {c.bibleRef}
            </p>
          )}
          {c.bibleQuote && (
            <p
              style={{
                fontFamily: '"Cormorant Garamond", Georgia, serif',
                fontSize: px(26, 17),
                color: textColor,
              }}
              className="italic font-semibold leading-snug"
            >
              {c.bibleQuote}
            </p>
          )}
        </div>
      );
    }

    if (key === 'programme') {
      const hasCustomSectionsBody = c.customSections.some(
        (s) =>
          (s.placement ?? 'body') === 'body' &&
          (s.title.trim() || s.subtitle?.trim() || s.fields.some((f) => f.label.trim() || f.value.trim()))
      );
      const hasContent =
        c.scheduleRows.length > 0 ||
        c.cards.length > 0 ||
        c.metrics.length > 0 ||
        c.highlights.length > 0 ||
        c.secondaryLeaders.length > 0 ||
        bodyCustomFields.length > 0 ||
        hasCustomSectionsBody ||
        (c.introText && !c.speakerName);

      if (!hasContent) return null;

      return (
        <div key="programme" className="space-y-3">
          {/* Schedule Rows (Supports Combined Two-Column Programme with Sub-Items) */}
          {c.scheduleRows.length > 0 && (() => {
            const hasSubItems = c.scheduleRows.some(
              (r) => (r.subItems && r.subItems.length > 0) || r.column
            );

            if (hasSubItems) {
              const leftRows = c.scheduleRows.filter((r) => (r.column ?? 'left') === 'left');
              const rightRows = c.scheduleRows.filter((r) => r.column === 'right');

              const renderCombinedCard = (
                row: (typeof c.scheduleRows)[number],
                idx: number
              ) => (
                <DraggablePosterBlock
                  key={row.id ?? idx}
                  blockId={`schedule-${row.id ?? row.title}`}
                  label="Drag schedule card to reposition on poster"
                  className="w-full"
                >
                  <div
                    className="rounded-2xl border overflow-hidden shadow-sm"
                    style={{
                      backgroundColor: light ? '#FFFFFF' : 'rgba(255,255,255,0.96)',
                      borderColor: accent,
                    }}
                  >
                  <div
                    className="px-3.5 py-2 flex items-center justify-between gap-2"
                    style={{ backgroundColor: '#071B57', color: '#FFFFFF' }}
                  >
                    <span
                      style={{ fontSize: px(18, 13), color: '#F4C542' }}
                      className="font-extrabold uppercase tracking-wide"
                    >
                      {row.title}
                    </span>
                    {row.time && (
                      <span
                        style={{ fontSize: px(14, 11) }}
                        className="font-bold text-white/95 shrink-0"
                      >
                        {row.time}
                      </span>
                    )}
                  </div>
                  <div className="p-3 space-y-1 text-left text-[#06133D]">
                    {row.subtitle && (
                      <p
                        style={{ fontSize: px(15, 12) }}
                        className="font-bold text-[#0754C8] leading-snug"
                      >
                        {row.subtitle}
                      </p>
                    )}
                    {row.subItems && row.subItems.length > 0 ? (
                      <ol className="space-y-1 pt-0.5">
                        {row.subItems.map((sub, sIdx) => (
                          <li
                            key={sIdx}
                            style={{ fontSize: px(14, 11) }}
                            className="flex items-start gap-1.5 leading-snug font-semibold text-[#06133D]"
                          >
                            <span className="w-4 h-4 rounded-full bg-[#0754C8] text-white text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                              {sIdx + 1}
                            </span>
                            <span className="flex-1 break-words">{sub}</span>
                          </li>
                        ))}
                      </ol>
                    ) : (
                      <p style={{ fontSize: px(15, 12) }} className="font-semibold text-[#06133D]">
                        {row.assignee}
                      </p>
                    )}
                    {row.customFields && row.customFields.some((f) => f.label || f.value) && (
                      <div className="pt-1 border-t border-slate-200 flex flex-wrap gap-1.5">
                        {row.customFields
                          .filter((f) => f.label || f.value)
                          .map((cf) => (
                            <span
                              key={cf.id}
                              style={{ fontSize: px(13, 11) }}
                              className="px-2 py-0.5 rounded-md bg-[#EAF3FF] text-[#06133D] font-bold border border-[#C5CEDB]"
                            >
                              {cf.label ? <strong className="text-[#0754C8]">{cf.label}: </strong> : null}
                              {cf.value}
                            </span>
                          ))}
                      </div>
                    )}
                  </div>
                  </div>
                </DraggablePosterBlock>
              );

              return (
                <div className="grid grid-cols-2 gap-3 items-start">
                  <div className="space-y-2.5">
                    {leftRows.map((row, idx) => renderCombinedCard(row, idx))}
                  </div>
                  <div className="space-y-2.5">
                    {rightRows.map((row, idx) => renderCombinedCard(row, idx))}
                  </div>
                </div>
              );
            }

            return (
              <div
                className={`grid gap-2 ${
                  c.scheduleRows.length >= 6 || isLandscape ? 'grid-cols-2' : 'grid-cols-1'
                }`}
              >
                {c.scheduleRows.map((row, idx) => (
                  <DraggablePosterBlock
                    key={row.id ?? idx}
                    blockId={`schedule-${row.id ?? row.title}`}
                    label="Drag schedule card to reposition on poster"
                    className="w-full"
                  >
                    <div
                      className="px-3.5 py-2.5 rounded-xl border flex items-start justify-between gap-2"
                      style={{
                        backgroundColor: cardBg,
                        borderColor: cardBorder,
                      }}
                    >
                      <div className="min-w-0 flex-1 text-left">
                      <p
                        style={{ fontSize: px(19, 14), color: accent }}
                        className="font-bold leading-tight break-words"
                      >
                        {idx + 1}. {row.title}
                      </p>
                      {row.subtitle && (
                        <p
                          style={{ fontSize: px(15, 12), color: mutedText }}
                          className="mt-0.5 leading-snug"
                        >
                          {row.subtitle}
                        </p>
                      )}
                      <p
                        style={{ fontSize: px(17, 13), color: textColor }}
                        className="font-semibold mt-0.5 break-words"
                      >
                        {row.assignee}
                      </p>
                      </div>
                      {row.time && (
                        <span
                          className="px-2 py-0.5 rounded-md font-bold shrink-0"
                          style={{
                            fontSize: px(14, 12),
                            backgroundColor: light ? '#EAF3FF' : 'rgba(244,197,66,0.16)',
                            color: light ? '#0754C8' : '#F4C542',
                          }}
                        >
                          {row.time}
                        </span>
                      )}
                    </div>
                  </DraggablePosterBlock>
                ))}
              </div>
            );
          })()}

          {/* Secondary Leaders / Day Strips */}
          {c.secondaryLeaders.length > 0 && (
            <div
              className={`grid gap-2 ${
                c.secondaryLeaders.length >= 4 ? 'grid-cols-3' : 'grid-cols-2'
              }`}
            >
              {c.secondaryLeaders.map((sl, i) => (
                <DraggablePosterBlock
                  key={i}
                  blockId={`leader-${i}`}
                  label="Drag leader card to reposition"
                  className="w-full"
                >
                  <div
                    className="p-2.5 rounded-xl border text-left"
                    style={{ backgroundColor: cardBg, borderColor: cardBorder }}
                  >
                    <p style={{ fontSize: px(14, 12), color: accent }} className="font-bold">
                      {sl.label}
                    </p>
                    <p style={{ fontSize: px(16, 13), color: textColor }} className="font-semibold">
                      {sl.value}
                    </p>
                  </div>
                </DraggablePosterBlock>
              ))}
            </div>
          )}

          {/* Cards (Announcements & Mission Reading Story Blocks) */}
          {c.cards.length > 0 && (
            <div
              className={`grid gap-3 ${
                c.cards.length >= 4 || isLandscape ? 'grid-cols-2' : 'grid-cols-1'
              }`}
            >
              {c.cards.map((card, i) => (
                <DraggablePosterBlock
                  key={i}
                  blockId={`poster-card-${i}`}
                  label="Drag poster card to reposition"
                  className="w-full"
                >
                  <div
                    className="p-4 rounded-2xl border flex items-start gap-3 text-left"
                    style={{ backgroundColor: cardBg, borderColor: cardBorder }}
                  >
                    {card.photo ? (
                      <img
                        src={card.photo}
                        alt={card.title}
                        className="sdf-poster-photo sdf-poster-photo-card w-16 h-16 rounded-xl object-cover border border-[#C5CEDB] shrink-0"
                      />
                    ) : (
                      <div
                        className="w-10 h-10 rounded-full flex items-center justify-center font-extrabold shrink-0"
                        style={{
                          backgroundColor: accent,
                          color: light ? '#FFFFFF' : '#06133D',
                          fontSize: px(18, 13),
                        }}
                      >
                        {i + 1}
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p
                        style={{ fontSize: px(20, 15), color: accent }}
                        className="font-bold leading-snug"
                      >
                        {card.title}
                      </p>
                      <p
                        style={{ fontSize: px(16, 13), color: textColor }}
                        className="mt-1 leading-snug"
                      >
                        {card.description}
                      </p>
                      {(card.meta || card.stat) && (
                        <p
                          style={{ fontSize: px(15, 12), color: mutedText }}
                          className="mt-1.5 font-semibold"
                        >
                          {[card.meta, card.stat].filter(Boolean).join(' • ')}
                        </p>
                      )}
                    </div>
                  </div>
                </DraggablePosterBlock>
              ))}
            </div>
          )}

          {/* Metrics Grid */}
          {c.metrics.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {c.metrics.map((m, i) => (
                <DraggablePosterBlock
                  key={i}
                  blockId={`metric-${i}`}
                  label="Drag metric card to reposition"
                  className="w-full"
                >
                  <div
                    className="p-3.5 rounded-2xl border text-center"
                    style={{ backgroundColor: cardBg, borderColor: cardBorder }}
                  >
                  <p
                    style={{ fontSize: px(34, 20), color: accent }}
                    className="font-extrabold leading-none"
                  >
                    {m.value}
                  </p>
                  <p
                    style={{ fontSize: px(14, 12), color: textColor }}
                    className="font-semibold mt-1.5 uppercase tracking-wider"
                  >
                    {m.label}
                  </p>
                  </div>
                </DraggablePosterBlock>
              ))}
            </div>
          )}

          {/* Intro Text & Highlights */}
          {c.introText && !c.speakerName && (
            <p
              style={{ fontSize: px(20, 14), color: textColor }}
              className="leading-relaxed text-left"
            >
              {c.introText}
            </p>
          )}

          {c.highlights.length > 0 && (
            <div className="space-y-2">
              {c.highlights.map((hl, idx) => (
                <DraggablePosterBlock
                  key={idx}
                  blockId={`highlight-${idx}`}
                  label="Drag highlight to reposition"
                  className="w-full"
                >
                  <div
                    className="px-4 py-2.5 rounded-xl border flex items-center gap-3 text-left"
                    style={{ backgroundColor: cardBg, borderColor: cardBorder }}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: accent }}
                    />
                    <span style={{ fontSize: px(18, 14), color: textColor }} className="font-semibold">
                      {hl}
                    </span>
                  </div>
                </DraggablePosterBlock>
              ))}
            </div>
          )}

          {/* User-Added Additional Guests (Non-Overriding Grid + Drag) */}
          {c.additionalGuests.some((g) => g.name.trim()) && (
            <DraggablePosterBlock
              offsetX={c.guestsOffsetX}
              offsetY={c.guestsOffsetY}
              onOffsetChange={onGuestsOffsetChange}
              label="Drag guests section to reposition"
              style={
                c.guestsPlacement === 'above-all'
                  ? { order: -1 }
                  : c.guestsPlacement === 'above-footer'
                  ? { order: 88 }
                  : undefined
              }
            >
              <div
                className={`pt-1 ${
                  c.guestsLayout === 'vertical'
                    ? 'flex flex-col items-stretch gap-2 max-w-lg mx-auto w-full'
                    : 'grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full'
                }`}
              >
                {c.additionalGuests
                  .filter((g) => g.name.trim())
                  .map((g) => (
                    <div
                      key={g.id}
                      className="flex items-center gap-2.5 px-3.5 py-2 rounded-2xl border min-w-0"
                      style={{ backgroundColor: cardBg, borderColor: accent }}
                    >
                      {g.photo ? (
                        <img
                          src={g.photo}
                          alt={g.name}
                          className="sdf-poster-photo w-11 h-11 rounded-full object-cover border-2 shrink-0"
                          style={{ borderColor: accent }}
                        />
                      ) : (
                        <div
                          className="w-10 h-10 rounded-full flex items-center justify-center font-extrabold shrink-0"
                          style={{
                            backgroundColor: accent,
                            color: light ? '#FFFFFF' : '#06133D',
                            fontSize: px(14, 11),
                          }}
                        >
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
                        <p style={{ fontSize: px(16, 12), color: textColor }} className="font-bold break-words">
                          {g.name}
                        </p>
                        {g.roleOrChurch && (
                          <p style={{ fontSize: px(13, 11), color: accent }} className="font-semibold break-words">
                            {g.roleOrChurch}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
              </div>
            </DraggablePosterBlock>
          )}

          {/* User-Added Custom Sections (Body Placement) */}
          <CustomSectionsStack
            sections={c.customSections}
            palette={pal}
            px={px}
            placementFilter="body"
          />

          {/* User-Added Custom Body Fields */}
          {bodyCustomFields.length > 0 && (
            <div
              className={`grid gap-2 ${
                bodyCustomFields.length >= 2 ? 'grid-cols-2' : 'grid-cols-1'
              }`}
            >
              {bodyCustomFields.map((cf) => (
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
                  <div
                    className="px-4 py-2.5 rounded-xl border text-left h-full"
                    style={{ backgroundColor: cardBg, borderColor: accent }}
                  >
                    {cf.label && (
                      <p
                        style={{ fontSize: px(14, 12), color: accent }}
                        className="font-extrabold uppercase tracking-wider"
                      >
                        {cf.label}
                      </p>
                    )}
                    <p
                      style={{ fontSize: px(18, 13), color: textColor }}
                      className="font-semibold mt-0.5 break-words"
                    >
                      {cf.value}
                    </p>
                  </div>
                </DraggablePosterBlock>
              ))}
            </div>
          )}
        </div>
      );
    }

    if (key === 'platform' && (c.platform || c.date || c.time)) {
      return (
        <div
          key="platform"
          className="px-5 py-3.5 rounded-2xl border flex flex-wrap items-center justify-center gap-x-6 gap-y-2"
          style={{
            backgroundColor: light ? '#071B57' : 'rgba(255, 255, 255, 0.14)',
            borderColor: light ? '#071B57' : 'rgba(244, 197, 66, 0.5)',
            color: '#FFFFFF',
          }}
        >
          {c.date && (
            <span className="inline-flex items-center gap-1.5 font-semibold" style={{ fontSize: px(18, 13) }}>
              <Calendar className="w-4 h-4 text-[#F4C542]" />
              {c.date}
            </span>
          )}
          {c.time && (
            <span className="inline-flex items-center gap-1.5 font-semibold" style={{ fontSize: px(18, 13) }}>
              <Clock className="w-4 h-4 text-[#F4C542]" />
              {c.time}
            </span>
          )}
          {c.platform && (
            <span className="inline-flex items-center gap-1.5 font-bold" style={{ fontSize: px(18, 13) }}>
              {isTikTok ? (
                <BrandTikTokIcon size={18} badge />
              ) : (
                <MapPin className="w-4 h-4 text-[#F4C542]" />
              )}
              {c.platform}
            </span>
          )}
        </div>
      );
    }

    if (key === 'footer' && (c.footerNote || footerCustomFields.length > 0)) {
      return (
        <div key="footer" className="space-y-2 pt-1">
          {footerCustomFields.length > 0 && (
            <div className="flex flex-wrap items-center justify-center gap-2">
              {footerCustomFields.map((cf) => (
                <span
                  key={cf.id}
                  className="px-4 py-1.5 rounded-full font-bold"
                  style={{
                    fontSize: px(16, 12),
                    backgroundColor: accent,
                    color: light ? '#FFFFFF' : '#06133D',
                  }}
                >
                  {cf.label ? `${cf.label}: ` : ''}
                  {cf.value}
                </span>
              ))}
            </div>
          )}
          {c.footerNote && (
            <p
              style={{
                textAlign: editorConfig.textAlign,
                color: layoutVariant === 'mission-reading-editorial' ? '#FFFFFF' : mutedText,
                fontSize: px(16, 12),
              }}
              className="font-semibold"
            >
              {c.footerNote}
            </p>
          )}
        </div>
      );
    }

    return null;
  };

  return (
    <PosterDragProvider callbacks={dragCallbacks}>
      <div
        style={{
          width: dimensions.width,
          minHeight: editorConfig.autoResizePage === false ? dimensions.height : undefined,
          height: editorConfig.autoResizePage === false ? dimensions.height : 'auto',
          ...getBackgroundCss(editorConfig),
          color: textColor,
          padding: padPx,
          fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif',
        }}
        className={`relative overflow-hidden flex flex-col ${
          editorConfig.autoResizePage === false ? 'justify-between' : 'justify-start'
        } gap-3 select-none ${previewMotion ? 'sdf-live-poster-motion' : ''}`}
      >
        {renderDecorativeSvg()}

        {/* Top Logo Header */}
        <div className="relative z-10">
          {editorConfig.logoPlacement !== 'bottom-center' && logoElement}
        </div>

        {/* Custom Sections & Topics Placed Above All */}
        <CustomSectionsStack
          sections={c.customSections}
          palette={pal}
          px={px}
          placementFilter="above-all"
        />
        {topCustomFields.length > 0 && (
          <div className="relative z-10 flex flex-wrap items-center justify-center gap-2">
            {topCustomFields.map((cf) => (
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
                  style={{ fontSize: px(18, 13), borderColor: accent }}
                >
                  <span className="text-[#0754C8]">{cf.label ? `${cf.label}: ` : ''}</span>
                  {cf.value}
                </span>
              </DraggablePosterBlock>
            ))}
          </div>
        )}

        {/* Main Content Stack */}
        <div
          className="relative z-10 flex flex-col justify-start"
          style={{ gap: gapPx }}
        >
          {editorConfig.sectionOrder.map((secKey) => (
            <DraggablePosterBlock
              key={secKey}
              blockId={`section-${secKey}`}
              label={`Drag ${secKey} section to reposition`}
              className="w-full"
            >
              {renderSectionBlock(secKey)}
            </DraggablePosterBlock>
          ))}
        </div>

        {/* Custom Sections Placed Above Footer */}
        <CustomSectionsStack
          sections={c.customSections}
          palette={pal}
          px={px}
          placementFilter="above-footer"
        />

        {/* Bottom Logo Placement + Executive TikTok Live Host Footer */}
        <div className="relative z-10 pt-1 space-y-2.5">
          {editorConfig.logoPlacement === 'bottom-center' && (
            <div className="flex justify-center">{logoElement}</div>
          )}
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
    </PosterDragProvider>
  );
};
