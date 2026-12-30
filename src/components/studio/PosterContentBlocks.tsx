import type * as React from 'react';
import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { Calendar, Clock, Eraser, Maximize2, Move, RotateCcw } from 'lucide-react';
import { computePerformanceMetrics } from '../../engine/layoutEngine';
import { recolorLogoImage } from '../../utils/logoRecolor';
import { extractCalendarBadge } from './DateCalendarField';
import type {
  AnyPosterFormData,
  AppreciationData,
  AutoLayoutResult,
  CustomFieldItem,
  CustomPosterData,
  CustomSectionField,
  CustomSectionItem,
  DivineServiceData,
  GuestSpeakerItem,
  ImageFraming,
  LessonDiscussionData,
  MentorshipMeetingData,
  MissionReadingData,
  MorningMannaData,
  PerformanceReportData,
  PosterBlockOffset,
  PosterCategory,
  PosterCustomExtras,
  PosterEditorConfig,
  PosterImageCrop,
  SabbathAnnouncementsData,
  SabbathProgrammeData,
  WeekOfPrayerData,
} from '../../types';

export interface PosterDragCallbacks {
  onCustomFieldOffsetChange?: (id: string, x: number, y: number) => void;
  onCustomSectionOffsetChange?: (id: string, x: number, y: number) => void;
  onScheduleSectionOffsetChange?: (id: string, x: number, y: number) => void;
  posterBlockOffsets?: Record<string, PosterBlockOffset>;
  onPosterBlockOffsetChange?: (id: string, x: number, y: number) => void;
  onGuestsOffsetChange?: (x: number, y: number) => void;
  onHostCirclePatch?: (patch: Record<string, unknown>) => void;
}

const PosterDragContext = createContext<PosterDragCallbacks>({});

export const PosterDragProvider: React.FC<{
  callbacks: PosterDragCallbacks;
  children: React.ReactNode;
}> = ({ callbacks, children }) => (
  <PosterDragContext.Provider value={callbacks}>{children}</PosterDragContext.Provider>
);

export function usePosterDrag(): PosterDragCallbacks {
  return useContext(PosterDragContext);
}

export const DraggablePosterBlock: React.FC<{
  blockId?: string;
  offsetX?: number;
  offsetY?: number;
  dragHandleOnly?: boolean;
  onOffsetChange?: (x: number, y: number) => void;
  label?: string;
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({
  blockId,
  offsetX,
  offsetY,
  dragHandleOnly = false,
  onOffsetChange,
  label = 'Drag to move up/down/left/right on poster',
  className = '',
  style,
  children,
}) => {
  const dragCallbacks = usePosterDrag();
  const blockOffset = blockId ? dragCallbacks.posterBlockOffsets?.[blockId] : undefined;
  const resolvedOffsetX = offsetX ?? blockOffset?.offsetX ?? 0;
  const resolvedOffsetY = offsetY ?? blockOffset?.offsetY ?? 0;
  const resolvedOnOffsetChange =
    onOffsetChange ??
    (blockId && dragCallbacks.onPosterBlockOffsetChange
      ? (x: number, y: number) => dragCallbacks.onPosterBlockOffsetChange?.(blockId, x, y)
      : undefined);
  const dragRef = useRef<{
    cx: number;
    cy: number;
    ox: number;
    oy: number;
    scaleX: number;
    scaleY: number;
  } | null>(null);
  const [dragging, setDragging] = useState(false);

  const interactive = Boolean(resolvedOnOffsetChange);
  const hasOffset = resolvedOffsetX !== 0 || resolvedOffsetY !== 0;

  return (
    <div
      onPointerDown={(e) => {
        if (!resolvedOnOffsetChange) return;
        if (
          dragHandleOnly &&
          (!(e.target instanceof Element) || !e.target.closest('[data-poster-drag-handle]'))
        ) {
          return;
        }
        e.preventDefault();
        e.stopPropagation();
        e.currentTarget.setPointerCapture(e.pointerId);
        setDragging(true);
        const bounds = e.currentTarget.getBoundingClientRect();
        dragRef.current = {
          cx: e.clientX,
          cy: e.clientY,
          ox: resolvedOffsetX,
          oy: resolvedOffsetY,
          scaleX: bounds.width / e.currentTarget.offsetWidth || 1,
          scaleY: bounds.height / e.currentTarget.offsetHeight || 1,
        };
      }}
      onPointerMove={(e) => {
        if (!dragging || !dragRef.current || !resolvedOnOffsetChange) return;
        const dx = (e.clientX - dragRef.current.cx) / dragRef.current.scaleX;
        const dy = (e.clientY - dragRef.current.cy) / dragRef.current.scaleY;
        const clampX = (v: number) => Math.max(-520, Math.min(520, Math.round(v)));
        const clampY = (v: number) => Math.max(-1350, Math.min(1350, Math.round(v)));
        resolvedOnOffsetChange(clampX(dragRef.current.ox + dx), clampY(dragRef.current.oy + dy));
      }}
      onPointerUp={() => {
        setDragging(false);
        dragRef.current = null;
      }}
      onPointerCancel={() => {
        setDragging(false);
        dragRef.current = null;
      }}
      title={interactive ? label : undefined}
      style={{
        ...style,
        transform: hasOffset
          ? `translate(${resolvedOffsetX}px, ${resolvedOffsetY}px)`
          : style?.transform,
        touchAction: interactive && !dragHandleOnly ? 'none' : style?.touchAction,
        position: style?.position ?? 'relative',
        zIndex: dragging || hasOffset ? 30 : style?.zIndex,
      }}
      className={`group/drag ${
        interactive
          ? dragging
            ? 'cursor-grabbing ring-2 ring-[#F4C542] rounded-2xl'
            : 'cursor-grab hover:ring-2 hover:ring-[#F4C542]/70 rounded-2xl transition-shadow'
          : ''
      } ${className}`}
    >
      {children}
      {interactive && (
        <div
          data-poster-drag-handle={dragHandleOnly ? '' : undefined}
          className="opacity-0 group-hover/drag:opacity-100 transition-opacity absolute -top-3 right-2 z-40 flex items-center gap-1 pointer-events-auto"
        >
          <span className="px-2 py-0.5 rounded-full bg-[#06133D]/90 text-[#F4C542] text-[10px] font-extrabold inline-flex items-center gap-1 shadow">
            <Move className="w-2.5 h-2.5" />
            Drag
          </span>
          {hasOffset && resolvedOnOffsetChange && (
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                resolvedOnOffsetChange(0, 0);
              }}
              className="px-2 py-0.5 rounded-full bg-white text-[#06133D] border border-[#C5CEDB] text-[10px] font-extrabold shadow hover:bg-[#EAF3FF]"
              title="Reset position"
            >
              Reset
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export interface NormalizedPosterContent {
  superTitle: string;
  title: string;
  subtitle: string;
  badgeText?: string;
  date: string;
  time: string;
  platform: string;
  bibleRef: string;
  bibleQuote: string;
  speakerName: string;
  speakerRole?: string;
  speakerPhoto?: string;
  introText: string;
  footerNote: string;
  featuredSongItemId?: string;
  scheduleRows: Array<{
    id?: string;
    title: string;
    subtitle?: string;
    assignee: string;
    photo?: string;
    photoCrop?: PosterImageCrop;
    time?: string;
    column?: 'left' | 'right';
    offsetX?: number;
    offsetY?: number;
    subItems?: string[];
    customFields?: CustomSectionField[];
  }>;
  cardsTitle?: string;
  cards: Array<{
    title: string;
    description: string;
    meta?: string;
    photo?: string;
    stat?: string;
  }>;
  metrics: Array<{
    label: string;
    value: string;
  }>;
  highlights: string[];
  secondaryLeaders: Array<{ label: string; value: string }>;
  customFields: CustomFieldItem[];
  customSections: CustomSectionItem[];
  additionalGuests: GuestSpeakerItem[];
  guestsLayout: 'horizontal' | 'vertical';
  guestsPlacement: 'default' | 'above-all' | 'above-footer';
  guestsOffsetX: number;
  guestsOffsetY: number;
  posterBlockOffsets: Record<string, PosterBlockOffset>;
}

export function normalizeCategoryContent(
  category: PosterCategory,
  formData: AnyPosterFormData,
  defaultChurchName: string
): NormalizedPosterContent {
  const extras = formData as PosterCustomExtras;
  const customFields = extras.customFields ?? [];
  const customSections = extras.customSections ?? [];
  const additionalGuests = extras.additionalGuests ?? [];
  const guestsLayout = extras.guestsLayout ?? 'horizontal';
  const guestsPlacement = extras.guestsPlacement ?? 'default';
  const guestsOffsetX = extras.guestsOffsetX ?? 0;
  const guestsOffsetY = extras.guestsOffsetY ?? 0;
  const posterBlockOffsets = extras.posterBlockOffsets ?? {};

  const core = normalizeCategoryCore(
    category,
    formData,
    defaultChurchName,
    customFields,
    additionalGuests,
    guestsLayout
  );

  return {
    ...core,
    customSections,
    guestsPlacement,
    guestsOffsetX,
    guestsOffsetY,
    posterBlockOffsets,
  };
}

function normalizeCategoryCore(
  category: PosterCategory,
  formData: AnyPosterFormData,
  defaultChurchName: string,
  customFields: CustomFieldItem[],
  additionalGuests: GuestSpeakerItem[],
  guestsLayout: 'horizontal' | 'vertical'
): Omit<
  NormalizedPosterContent,
  | 'customSections'
  | 'guestsPlacement'
  | 'guestsOffsetX'
  | 'guestsOffsetY'
  | 'posterBlockOffsets'
> {
  if (category === 'divine_service') {
    const d = formData as DivineServiceData;
    return {
      superTitle: d.churchName || defaultChurchName,
      title: d.title || 'Divine Service',
      subtitle: d.theme,
      date: d.date,
      time: d.time,
      platform: d.worshipPlatform,
      bibleRef: d.keyBibleText,
      bibleQuote: d.mainBibleQuotation,
      speakerName: d.mainSpeaker,
      speakerRole: d.speakerTitle,
      speakerPhoto: d.speakerPhoto,
      introText: d.speakerBio || '',
      footerNote: d.hymnalNumber,
      featuredSongItemId: d.featuredSongItemId,
      scheduleRows: d.items.map((it) => ({
        id: it.id,
        title: it.label,
        subtitle: it.songTitle,
        assignee: it.participant,
        time: it.time,
      })),
      cards: [],
      metrics: [],
      highlights: [],
      secondaryLeaders: [],
      customFields,
      additionalGuests,
      guestsLayout,
    };
  }

  if (category === 'sabbath_programme') {
    const d = formData as SabbathProgrammeData;
    return {
      superTitle: d.churchName || defaultChurchName,
      title: d.programmeTitle || 'Sabbath Programme',
      subtitle: d.theme,
      date: d.date,
      time: [d.startingTime, d.endingTime].filter(Boolean).join(' – '),
      platform: d.worshipPlatform,
      bibleRef: '',
      bibleQuote: d.bibleVerse,
      speakerName: d.mainSpeaker,
      speakerPhoto: d.speakerPhoto,
      introText: d.programmeIntroduction,
      footerNote: d.additionalNotes,
      scheduleRows: d.sections.map((s) => ({
        id: s.id,
        title: s.sectionTitle,
        subtitle: [s.programmeItem, s.description].filter(Boolean).join(' — '),
        assignee: s.personResponsible,
        time: d.showSectionTimes
          ? [s.startTime, s.endTime].filter(Boolean).join(' – ')
          : undefined,
        column: s.column,
        offsetX: s.offsetX,
        offsetY: s.offsetY,
        subItems: s.subItems,
        customFields: s.customFields,
      })),
      cards: [],
      metrics: [],
      highlights: [],
      secondaryLeaders: [],
      customFields,
      additionalGuests,
      guestsLayout,
    };
  }

  if (category === 'sabbath_announcements') {
    const d = formData as SabbathAnnouncementsData;
    return {
      superTitle: d.churchName || defaultChurchName,
      title: d.headerTitle || 'Sabbath Announcements',
      subtitle: d.subtitle,
      date: d.date,
      time: '',
      platform: d.worshipPlatform,
      bibleRef: '',
      bibleQuote: '',
      speakerName: '',
      introText: '',
      footerNote: d.worshipPlatform,
      scheduleRows: [],
      cards: d.cards.map((c) => ({
        title: c.title,
        description: c.description,
        meta: [c.date, c.time].filter(Boolean).join(' • '),
        photo: c.photoOrIcon,
        stat: c.statistics,
      })),
      metrics: [],
      highlights: [],
      secondaryLeaders: [],
      customFields,
      additionalGuests,
      guestsLayout,
    };
  }

  if (category === 'morning_manna') {
    const d = formData as MorningMannaData;
    return {
      superTitle: d.churchOrOrganisation || defaultChurchName,
      title: 'Morning Manna',
      subtitle: `${d.theme}${d.dailyTopic ? ` — ${d.dailyTopic}` : ''}`,
      date: d.date,
      time: d.time,
      platform: d.platform,
      bibleRef: d.bibleReference,
      bibleQuote: d.bibleQuotation,
      speakerName: d.guestSpeaker,
      speakerPhoto: d.speakerPhoto,
      introText: d.dailyTopic,
      footerNote: d.platform,
      scheduleRows: [],
      cards: [],
      metrics: [],
      highlights: [],
      secondaryLeaders: [],
      customFields,
      additionalGuests,
      guestsLayout,
    };
  }

  if (category === 'lesson_discussion') {
    const d = formData as LessonDiscussionData;
    return {
      superTitle: `${defaultChurchName} • ${d.lessonNumber}`,
      title: d.lessonTitle || 'Sabbath School Lesson Discussion',
      subtitle: d.mainTopic,
      badgeText: d.lessonNumber,
      date: d.date,
      time: d.time,
      platform: d.platform,
      bibleRef: '',
      bibleQuote: '',
      speakerName: d.introductionAndModerator,
      introText: `Moderator: ${d.introductionAndModerator}`,
      footerNote: [
        d.quizAndAnswersLeader ? `Quiz & Answers: ${d.quizAndAnswersLeader}` : '',
        d.closingPrayer ? `Closing Prayer: ${d.closingPrayer}` : '',
      ]
        .filter(Boolean)
        .join('  |  '),
      scheduleRows: d.panelists.map((p) => ({
        title: p.name,
        assignee: p.roleOrChurch || 'Panelist',
      })),
      cards: [],
      metrics: [],
      highlights: [],
      secondaryLeaders: d.dailyDiscussionLeaders.map((dl) => ({
        label: dl.day,
        value: dl.leader,
      })),
      customFields,
      additionalGuests,
      guestsLayout,
    };
  }

  if (category === 'mission_reading') {
    const d = formData as MissionReadingData;
    return {
      superTitle: d.seriesLabel || `${defaultChurchName} Mission Reading`,
      title: d.storyTitle,
      subtitle: d.subtitleBanner,
      badgeText: [d.divisionOrAgeGroup, d.country].filter(Boolean).join(' • '),
      date: d.date,
      time: '',
      platform: d.presenter ? `Presenter: ${d.presenter}` : '',
      bibleRef: '',
      bibleQuote: d.bibleVerse,
      speakerName: d.presenter,
      introText: d.greetingLine,
      footerNote: [d.offeringNote, d.closingBlessing].filter(Boolean).join(' — '),
      scheduleRows: [],
      cards: d.blocks.map((b) => ({
        title: b.heading,
        description: b.body,
      })),
      metrics: [],
      highlights: [],
      secondaryLeaders: [],
      customFields,
      additionalGuests,
      guestsLayout,
    };
  }

  if (category === 'mentorship_meeting') {
    const d = formData as MentorshipMeetingData;
    return {
      superTitle: defaultChurchName,
      title: `${d.programTitle} ${d.meetingSubtitle}`.trim(),
      subtitle: [d.theme, d.subTheme].filter(Boolean).join(' — '),
      badgeText: 'THEME',
      date: d.date,
      time: d.time,
      platform: d.platform,
      bibleRef: d.greetingTitle,
      bibleQuote: d.messageBody,
      speakerName: d.facilitator,
      speakerPhoto: d.facilitatorPhoto,
      introText: 'Facilitator',
      footerNote: [d.reachOutNote, d.closingCallout].filter(Boolean).join(' • '),
      scheduleRows: [],
      cards: [],
      metrics: [],
      highlights: [d.reachOutNote, d.closingCallout].filter(Boolean),
      secondaryLeaders: [],
      customFields,
      additionalGuests,
      guestsLayout,
    };
  }

  if (category === 'appreciation') {
    const d = formData as AppreciationData;
    return {
      superTitle: d.churchName || defaultChurchName,
      title: d.appreciationTitle || 'VOTE OF THANKS',
      subtitle: d.eventName,
      date: d.date,
      time: '',
      platform: '',
      bibleRef: '',
      bibleQuote: d.bibleVerse,
      speakerName: d.recipientName,
      speakerPhoto: d.recipientPhoto,
      introText: d.appreciationMessage,
      footerNote: d.eventName,
      scheduleRows: [],
      cards: [],
      metrics: [],
      highlights: d.achievements.filter(Boolean),
      secondaryLeaders: [],
      customFields,
      additionalGuests,
      guestsLayout,
    };
  }

  if (category === 'week_of_prayer') {
    const d = formData as WeekOfPrayerData;
    const metrics: Array<{ label: string; value: string }> = [];
    if (d.attendance !== '') metrics.push({ label: 'Attendance', value: d.attendance.toLocaleString() });
    if (d.views !== '') metrics.push({ label: 'Views', value: d.views.toLocaleString() });
    if (d.newFollowers !== '')
      metrics.push({ label: 'New Followers', value: d.newFollowers.toLocaleString() });
    if (d.comments !== '') metrics.push({ label: 'Comments', value: d.comments.toLocaleString() });
    if (d.likes !== '') metrics.push({ label: 'Likes', value: d.likes.toLocaleString() });
    if (d.diamonds !== '') metrics.push({ label: 'Diamonds', value: d.diamonds.toLocaleString() });

    const extraLeaders: Array<{ label: string; value: string }> = [];
    if (d.leadersOnDuty) extraLeaders.push({ label: 'Leaders on Duty', value: d.leadersOnDuty });
    if (d.soloArtists) extraLeaders.push({ label: 'Guest Solo Artists', value: d.soloArtists });
    if (d.themeSong) extraLeaders.push({ label: 'Theme Song', value: d.themeSong });

    return {
      superTitle: defaultChurchName,
      title: d.eventTitle || 'Week of Prayer',
      subtitle: d.theme,
      badgeText: d.dayLabel || undefined,
      date: d.startDate,
      time: d.endDate,
      platform: d.platform,
      bibleRef: d.keyText ? `Key Text: ${d.keyText}` : '',
      bibleQuote: d.appreciationMessage,
      speakerName: d.guestSpeakers.join(' • '),
      speakerPhoto: d.speakerPhoto,
      introText: d.guestSpeakers.length ? `Guest Speaker: ${d.guestSpeakers.join(', ')}` : '',
      footerNote: d.platform,
      scheduleRows: d.dailyProgramme.map((p) => ({
        title: p.dayLabel,
        subtitle: p.topic,
        assignee: p.speaker,
        time: p.time,
      })),
      cards: [],
      metrics,
      highlights: [],
      secondaryLeaders: extraLeaders,
      customFields,
      additionalGuests,
      guestsLayout,
    };
  }

  if (category === 'performance_report') {
    const d = formData as PerformanceReportData;
    const computed = computePerformanceMetrics(d);
    const metrics: Array<{ label: string; value: string }> = [];
    if (d.totalViews !== '') metrics.push({ label: 'Total Views', value: d.totalViews.toLocaleString() });
    if (d.newFollowers !== '')
      metrics.push({ label: 'New Followers', value: d.newFollowers.toLocaleString() });
    if (d.likes !== '') metrics.push({ label: 'Likes', value: d.likes.toLocaleString() });
    if (d.comments !== '') metrics.push({ label: 'Comments', value: d.comments.toLocaleString() });
    if (d.diamonds !== '') metrics.push({ label: 'Diamonds', value: d.diamonds.toLocaleString() });
    if (d.numberOfSessions !== '')
      metrics.push({ label: 'Sessions', value: d.numberOfSessions.toLocaleString() });
    if (computed.avgViewsPerSession !== null) {
      metrics.push({
        label: 'Avg Views / Session',
        value: computed.avgViewsPerSession.toLocaleString(),
      });
    }
    if (computed.engagementRatePercent !== null) {
      metrics.push({
        label: 'Engagement Rate',
        value: `${computed.engagementRatePercent}%`,
      });
    }

    return {
      superTitle: defaultChurchName,
      title: d.reportTitle || 'TikTok Live & Outreach Report',
      subtitle: d.periodLabel,
      date: d.eventDates,
      time: '',
      platform: d.guestSpeakers.length ? `Speakers: ${d.guestSpeakers.join(', ')}` : '',
      bibleRef: '',
      bibleQuote: '',
      speakerName: d.guestSpeakers.join(' • '),
      introText: d.highlightsNote,
      footerNote: `Total Engagement Actions: ${computed.totalEngagement.toLocaleString()}`,
      scheduleRows: [],
      cards: [],
      metrics,
      highlights: [],
      secondaryLeaders: [],
      customFields,
      additionalGuests,
      guestsLayout,
    };
  }

  const d = formData as CustomPosterData;
  const supportCards =
    category === 'thanksgiving_support'
      ? (d.supportItems ?? [])
          .filter((item) => item.name.trim() || item.description.trim() || item.photo)
          .map((item) => ({
            title: item.name || 'Support Item',
            description: item.description,
            photo: item.photo,
          }))
      : [];
  return {
    superTitle: defaultChurchName,
    title: d.headline || 'Seventh Day Fellowship Event',
    subtitle: d.subheadline,
    date: d.date,
    time: d.time,
    platform: d.venueOrPlatform,
    bibleRef: '',
    bibleQuote: d.bibleVerse,
    speakerName: d.featuredSpeaker,
    speakerPhoto: d.speakerPhoto,
    introText: d.bodyText,
    footerNote: d.footerNote,
    scheduleRows:
      category === 'youth_social'
        ? (d.panelists ?? []).map((panelist) => ({
            id: panelist.id,
            title: panelist.name,
            assignee: panelist.roleOrChurch || 'Panelist',
            photo: panelist.photo,
            photoCrop: panelist.photoCrop,
          }))
        : [],
    cardsTitle: supportCards.length ? 'Food & Essential Items' : undefined,
    cards: supportCards,
    metrics: [],
    highlights: supportCards.length ? [] : d.highlights.filter(Boolean),
    secondaryLeaders: [],
    customFields,
    additionalGuests,
    guestsLayout,
  };
}

export const BrandTikTokIcon: React.FC<{ size?: number; badge?: boolean }> = ({
  size = 22,
  badge = true,
}) => {
  const pathData =
    'M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.7a8.18 8.18 0 0 0 4.78 1.52V6.77a4.85 4.85 0 0 1-1.01-.08Z';
  const mark = (
    <svg width={size} height={size} viewBox="0 0 28 28" aria-hidden="true">
      <g transform="translate(0.9, 1.1)">
        <path d={pathData} fill="#25F4EE" />
      </g>
      <g transform="translate(3.1, 2.7)">
        <path d={pathData} fill="#FE2C55" />
      </g>
      <g transform="translate(2, 1.9)">
        <path d={pathData} fill="#FFFFFF" />
      </g>
    </svg>
  );

  if (!badge) return mark;
  return (
    <span
      className="inline-flex items-center justify-center rounded-xl bg-[#090D16] border border-[#25F4EE]/55 shadow-[0_0_12px_rgba(37,244,238,0.4)] shrink-0"
      style={{
        width: Math.round(size * 1.48),
        height: Math.round(size * 1.48),
      }}
    >
      {mark}
    </span>
  );
};

/**
 * Crisp transparent SVG emblem (cross + open Bible + 3 Advent flames) that
 * recolors instantaneously to any theme or custom hex color without any
 * boxed raster background.
 */
const SdfVectorEmblem: React.FC<{
  size: number;
  primaryColor: string;
  accentColor: string;
  alt: string;
}> = ({ size, primaryColor, accentColor, alt }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 120 120"
    fill="none"
    role="img"
    aria-label={alt}
    className="select-none"
  >
    {/* Subtle outer aura ring */}
    <circle
      cx="60"
      cy="60"
      r="54"
      stroke={accentColor}
      strokeOpacity="0.28"
      strokeWidth="1.5"
    />
    {/* Central glowing flame & right/left Advent flames */}
    <path
      d="M60 12C53 23 48 34 51 46C54 54 58 60 60 64C62 60 66 54 69 46C72 34 67 23 60 12Z"
      fill={primaryColor}
    />
    <path
      d="M42 26C35 36 33 48 39 58C43 64 49 69 54 72C49 62 48 51 50 40C47 35 45 30 42 26Z"
      fill={primaryColor}
      fillOpacity="0.88"
    />
    <path
      d="M78 26C85 36 87 48 81 58C77 64 71 69 66 72C71 62 72 51 70 40C73 35 75 30 78 26Z"
      fill={accentColor}
    />
    {/* Sacred cross silhouette cutting cleanly through the center flame */}
    <rect x="57.2" y="25" width="5.6" height="44" rx="2" fill={accentColor} />
    <rect x="46" y="38" width="28" height="5.2" rx="2" fill={accentColor} />
    {/* Open Bible foundation (left & right curving pages) */}
    <path
      d="M18 68C32 63 47 67 58 77V98C47 90 32 88 18 93V68Z"
      fill={primaryColor}
      fillOpacity="0.94"
      stroke={accentColor}
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    <path
      d="M102 68C88 63 73 67 62 77V98C73 90 88 88 102 93V68Z"
      fill={primaryColor}
      fillOpacity="0.94"
      stroke={accentColor}
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    {/* Crisp Bible page lines */}
    <path
      d="M25 77C35 74 45 77 52 83M25 84C35 81 45 84 52 90M95 77C85 74 75 77 68 83M95 84C85 81 75 84 68 90"
      stroke={accentColor}
      strokeWidth="1.8"
      strokeLinecap="round"
    />
  </svg>
);

export const PosterLogoSlot: React.FC<{
  logoSrc: string;
  churchName: string;
  config: PosterEditorConfig;
  baseSize?: number;
  showSubtitleText?: boolean;
  subtitleText?: string;
  accentColor?: string;
  textColor?: string;
  onLogoOffsetChange?: (x: number, y: number) => void;
}> = ({
  logoSrc: rawLogoSrc,
  churchName,
  config,
  baseSize = 150,
  showSubtitleText = true,
  subtitleText,
  accentColor,
  textColor,
  onLogoOffsetChange,
}) => {
  const logoSrc =
    rawLogoSrc && rawLogoSrc.startsWith('/assets/')
      ? `${import.meta.env.BASE_URL}${rawLogoSrc.slice(1)}`
      : rawLogoSrc;
  const dragRef = useRef<{ cx: number; cy: number; ox: number; oy: number } | null>(null);
  const [dragging, setDragging] = useState(false);
  const [styledLogoState, setStyledLogoState] = useState<{ key: string; url: string }>({
    key: '',
    url: logoSrc,
  });

  const pal = getThemePalette(config);
  const colorMode = config.logoColorMode ?? 'original';
  const transparentBg = Boolean(config.logoTransparentBg);
  const useVectorEmblem = Boolean(config.logoUseVector);
  const effectiveTint =
    colorMode === 'custom'
      ? config.logoTintColor || pal.primaryBright
      : !transparentBg || pal.light
      ? pal.primaryBright
      : '#FFFFFF';
  const effectiveAccent = config.accentColor || pal.accent;
  const recolorKey = `${logoSrc}|${colorMode}|${effectiveTint}|${effectiveAccent}|${transparentBg ? '1' : '0'}`;

  useEffect(() => {
    let active = true;
    if (useVectorEmblem || (colorMode === 'original' && !transparentBg)) {
      return;
    }
    recolorLogoImage(logoSrc, {
      tintColor: effectiveTint,
      accentColor: effectiveAccent,
      transparentBg,
      recolor: colorMode !== 'original',
    })
      .then((res) => {
        if (active) setStyledLogoState({ key: recolorKey, url: res });
      })
      .catch(() => {
        if (active) setStyledLogoState({ key: recolorKey, url: logoSrc });
      });
    return () => {
      active = false;
    };
  }, [logoSrc, colorMode, transparentBg, useVectorEmblem, effectiveTint, effectiveAccent, recolorKey]);

  const activeLogoUrl =
    colorMode === 'original' && !transparentBg
      ? logoSrc
      : styledLogoState.key === recolorKey
      ? styledLogoState.url
      : logoSrc;

  if (!config.showLogo || config.visibleSections.logo === false) return null;

  const lightBg = isLightBackground(config);
  const resolvedAccent = accentColor ?? (lightBg ? '#0754C8' : '#F4C542');
  const resolvedText = textColor ?? (lightBg ? '#06133D' : '#FFFFFF');
  const brandTitle = (churchName || 'SEVENTH DAY FELLOWSHIP').toUpperCase();
  const showBrandTitle =
    config.showBrandTitleAfterLogo !== false && showSubtitleText !== false;

  const size = Math.round(baseSize * config.logoScale);
  const shape = config.logoShape ?? 'badge';
  const radiusCls =
    shape === 'circle'
      ? 'rounded-full'
      : shape === 'square'
      ? 'rounded-xl'
      : 'rounded-3xl';

  const isCentered =
    config.logoPlacement === 'top-center' || config.logoPlacement === 'bottom-center';
  const isRight = config.logoPlacement === 'top-right';

  const alignCls = isCentered
    ? 'flex-row items-center justify-center text-left w-full gap-4'
    : isRight
    ? 'flex-row-reverse items-center justify-start text-right w-auto shrink-0 gap-3'
    : 'flex-row items-center justify-start text-left w-auto shrink-0 gap-3';

  const ox = config.logoOffsetX ?? 0;
  const oy = config.logoOffsetY ?? 0;

  return (
    <div className={`flex items-center ${isCentered ? 'justify-center w-full gap-3' : 'w-auto shrink-0'}`}>
      {isCentered && (
        <span
          className="hidden sm:block h-[2px] flex-1 max-w-[140px] rounded-full"
          style={{
            background: `linear-gradient(90deg, transparent, ${resolvedAccent})`,
          }}
        />
      )}
      <div className={`flex ${alignCls}`}>
        <div
          onPointerDown={(e) => {
            if (!onLogoOffsetChange) return;
            e.preventDefault();
            e.stopPropagation();
            e.currentTarget.setPointerCapture(e.pointerId);
            setDragging(true);
            dragRef.current = { cx: e.clientX, cy: e.clientY, ox, oy };
          }}
          onPointerMove={(e) => {
            if (!dragging || !dragRef.current || !onLogoOffsetChange) return;
            const dx = e.clientX - dragRef.current.cx;
            const dy = e.clientY - dragRef.current.cy;
            const clamp = (v: number) => Math.max(-180, Math.min(180, Math.round(v)));
            onLogoOffsetChange(clamp(dragRef.current.ox + dx), clamp(dragRef.current.oy + dy));
          }}
          onPointerUp={() => {
            setDragging(false);
            dragRef.current = null;
          }}
          onPointerCancel={() => {
            setDragging(false);
            dragRef.current = null;
          }}
          title={onLogoOffsetChange ? 'Drag logo to adjust position' : undefined}
          style={{
            transform: `translate(${ox}px, ${oy}px)`,
            touchAction: onLogoOffsetChange ? 'none' : undefined,
          }}
          className={`relative shrink-0 ${
            onLogoOffsetChange ? (dragging ? 'cursor-grabbing' : 'cursor-grab') : ''
          }`}
        >
          {useVectorEmblem ? (
            <div
              className={
                transparentBg
                  ? 'select-none drop-shadow-[0_6px_14px_rgba(0,0,0,0.42)]'
                  : `${radiusCls} bg-white/95 p-1.5 shadow-xl ring-2 ${
                      lightBg ? 'ring-[#0754C8]/35' : 'ring-[#F4C542]/80'
                    } select-none`
              }
            >
              <SdfVectorEmblem
                size={size}
                primaryColor={
                  colorMode === 'original' ? (lightBg ? '#0754C8' : '#FFFFFF') : effectiveTint
                }
                accentColor={effectiveAccent}
                alt={brandTitle}
              />
            </div>
          ) : (
            <img
              src={activeLogoUrl}
              alt={brandTitle}
              draggable={false}
              style={{ width: size, height: size }}
              className={
                transparentBg
                  ? 'object-contain select-none drop-shadow-[0_6px_14px_rgba(0,0,0,0.42)]'
                  : `${radiusCls} bg-white p-1.5 shadow-xl ring-2 ${
                      lightBg ? 'ring-[#0754C8]/35' : 'ring-[#F4C542]/80'
                    } object-contain select-none`
              }
            />
          )}
        </div>
        {showBrandTitle && (
          <div
            className={`flex flex-col ${
              isRight ? 'items-end' : 'items-start'
            } min-w-0`}
          >
            <span
              style={{
                fontFamily: '"Cinzel", Georgia, serif',
                color: resolvedAccent,
                letterSpacing: '0.16em',
                textShadow: lightBg ? 'none' : '0 2px 12px rgba(0,0,0,0.48)',
              }}
              className={`${
                isCentered ? 'text-[28px]' : 'text-[23px]'
              } font-extrabold uppercase leading-tight`}
            >
              {brandTitle}
            </span>
            <span
              style={{
                fontFamily: '"Montserrat", "Plus Jakarta Sans", sans-serif',
                color: resolvedText,
                letterSpacing: '0.2em',
              }}
              className="text-[13px] font-bold uppercase opacity-95 mt-0.5"
            >
              {subtitleText || 'WORSHIP • GROW • SERVE'}
            </span>
          </div>
        )}
      </div>
      {isCentered && (
        <span
          className="hidden sm:block h-[2px] flex-1 max-w-[140px] rounded-full"
          style={{
            background: `linear-gradient(270deg, transparent, ${resolvedAccent})`,
          }}
        />
      )}
    </div>
  );
};

export function dedupeEyebrowLabel(
  superTitle: string | undefined,
  churchName: string | undefined,
  fallbackLabel: string
): string {
  const norm = (s?: string) => (s || '').trim().toLowerCase().replace(/\s+/g, ' ');
  const st = norm(superTitle);
  const cn = norm(churchName || 'Seventh Day Fellowship');
  if (!st || st === cn || st.includes('seventh day fellowship')) {
    return fallbackLabel;
  }
  return (superTitle || '').trim();
}

export const PosterBrandFooter: React.FC<{
  churchName: string;
  platform?: string;
  dateOrTime?: string;
  footerNote?: string;
  accentColor?: string;
  lightSurface?: boolean;
  compact?: boolean;
  palette?: PosterThemePalette;
}> = ({
  churchName,
  platform,
  dateOrTime,
  footerNote,
  accentColor = '#F4C542',
  lightSurface = false,
  compact = false,
  palette,
}) => {
  const hostName = (churchName || 'SEVENTH DAY FELLOWSHIP').trim();
  const handleMatch = platform?.match(/@[\w.]+/);
  const handle = handleMatch ? handleMatch[0] : '@SeventhDayFellowship';
  const showTagline =
    footerNote &&
    footerNote.trim().toLowerCase() !== hostName.toLowerCase() &&
    footerNote.trim() !== dateOrTime?.trim();

  const bgGradient = palette
    ? palette.light
      ? `linear-gradient(90deg, ${palette.primaryDeep} 0%, ${palette.primaryMid} 100%)`
      : 'linear-gradient(90deg, rgba(4,12,42,0.88) 0%, rgba(7,27,87,0.82) 50%, rgba(4,12,42,0.88) 100%)'
    : lightSurface
    ? 'linear-gradient(90deg, #071B57 0%, #0754C8 100%)'
    : 'linear-gradient(90deg, rgba(4,12,42,0.88) 0%, rgba(7,27,87,0.82) 50%, rgba(4,12,42,0.88) 100%)';

  const borderCol = palette
    ? palette.light
      ? palette.primaryBright
      : 'rgba(244, 197, 66, 0.35)'
    : lightSurface
    ? '#0754C8'
    : 'rgba(244, 197, 66, 0.32)';

  return (
    <DraggablePosterBlock
      blockId="poster-footer"
      label="Drag footer section to reposition on poster"
      className="relative z-10 w-full"
    >
      <div
        style={{ background: bgGradient, borderColor: borderCol }}
        className="rounded-2xl border backdrop-blur-md text-white shadow-lg overflow-hidden"
      >
      <div
        className={`${
          compact ? 'px-5 py-2' : 'px-6 py-3'
        } flex flex-wrap items-center justify-between gap-2.5`}
      >
        <div className="flex items-center gap-2.5 text-left min-w-0">
          <span
            className="w-2 h-2 rounded-full shrink-0"
            style={{ backgroundColor: accentColor, boxShadow: `0 0 8px ${accentColor}` }}
          />
          <span
            style={{ fontFamily: '"Montserrat", "Plus Jakarta Sans", sans-serif' }}
            className={`${
              compact ? 'text-[13px]' : 'text-xs sm:text-[13px]'
            } font-bold text-[#DCE7F9] tracking-wide truncate`}
          >
            {showTagline ? footerNote : 'Worship • Grow • Serve • All Are Welcome'}
          </span>
        </div>

        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#040919]/90 border border-[#F4C542]/70 shadow-sm shrink-0">
          <BrandTikTokIcon size={16} badge />
          <span className="w-1.5 h-1.5 rounded-full bg-[#25F4EE] shadow-[0_0_6px_#25F4EE]" />
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#25F4EE]">
            Live
          </span>
          <span className={`${compact ? 'text-[12px]' : 'text-xs'} font-extrabold text-[#F4C542] tracking-wide`}>
            {handle}
          </span>
        </div>
      </div>
      </div>
    </DraggablePosterBlock>
  );
};

export const PosterEventDateSection: React.FC<{
  date?: string;
  time?: string;
  platform?: string;
  palette: PosterThemePalette;
  fontSize?: number;
}> = ({ date, time, platform, palette, fontSize = 20 }) => {
  if (!date && !time) return null;
  const badge = extractCalendarBadge(date || '');
  const darkSurface = !palette.light;

  return (
    <DraggablePosterBlock
      blockId="event-info"
      label="Drag event details to reposition on poster"
      className="relative z-10 w-full"
    >
      <div
        className={`rounded-2xl border px-4 py-2.5 shadow-lg flex items-center justify-between gap-3 text-left ${
          darkSurface
            ? 'bg-[#081C54]/82 backdrop-blur-md text-white'
            : 'bg-white/96 text-[#06133D]'
        }`}
        style={{
          borderColor: darkSurface ? 'rgba(244, 197, 66, 0.36)' : palette.borderTint,
        }}
      >
      <div className="flex items-center gap-3.5 min-w-0">
        {badge ? (
          <div
            className={`w-12 h-12 rounded-xl overflow-hidden border flex flex-col items-center justify-center shrink-0 shadow-xs ${
              darkSurface ? 'bg-[#041136]' : 'bg-white'
            }`}
            style={{
              borderColor: darkSurface ? 'rgba(244, 197, 66, 0.55)' : palette.primaryMid,
            }}
          >
            <span
              className="w-full text-center text-[10px] font-extrabold uppercase tracking-wider py-0.5 leading-none"
              style={{
                backgroundColor: darkSurface ? '#F4C542' : palette.primaryMid,
                color: darkSurface ? '#06133D' : '#FFFFFF',
              }}
            >
              {badge.month}
            </span>
            <span
              className="text-base font-black leading-tight mt-0.5"
              style={{ color: darkSurface ? '#FFFFFF' : palette.primaryDeep }}
            >
              {badge.day}
            </span>
          </div>
        ) : (
          <div
            className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 text-white"
            style={{ backgroundColor: palette.primaryMid }}
          >
            <Calendar className="w-6 h-6 text-[#F4C542]" />
          </div>
        )}

        <div className="min-w-0">
          {date && (
            <p
              style={{
                fontSize: Math.max(14, fontSize),
                color: darkSurface ? '#FFFFFF' : palette.primaryDeep,
              }}
              className="font-extrabold uppercase leading-tight tracking-wide truncate"
            >
              {date}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-2 mt-0.5">
            {time && (
              <span
                style={{
                  fontSize: Math.max(12, Math.round(fontSize * 0.82)),
                  color: darkSurface ? '#F4C542' : palette.primaryBright,
                }}
                className="font-bold inline-flex items-center gap-1.5"
              >
                <Clock className="w-3.5 h-3.5 shrink-0" />
                <span>{time}</span>
              </span>
            )}
            {platform && (
              <span
                style={{ fontSize: Math.max(11, Math.round(fontSize * 0.74)) }}
                className={`font-semibold truncate ${
                  darkSurface ? 'text-[#C5CEDB]' : 'text-slate-600'
                }`}
              >
                • {platform}
              </span>
            )}
          </div>
        </div>
      </div>

      <span
        className={`px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-[0.16em] shrink-0 ${
          darkSurface
            ? 'bg-[#F4C542]/18 text-[#F4C542] border border-[#F4C542]/45'
            : 'bg-[#0754C8] text-white'
        }`}
      >
        Schedule
      </span>
      </div>
    </DraggablePosterBlock>
  );
};

export const PosterOrnateRibbon: React.FC<{
  blockId?: string;
  text: string;
  subText?: string;
  palette: PosterThemePalette;
  variant?: 'gold' | 'royal' | 'silver';
  fontSize?: number;
}> = ({ blockId = 'poster-ribbon', text, subText, palette, variant = 'gold', fontSize = 22 }) => {
  if (!text) return null;
  const isGold = variant === 'gold';
  const isSilver = variant === 'silver';
  const mainBg = isGold
    ? 'linear-gradient(180deg, #FFE07D 0%, #F4C542 48%, #D89D16 100%)'
    : isSilver
    ? 'linear-gradient(180deg, #F8FAFC 0%, #DCE4F0 52%, #B8C4D6 100%)'
    : palette.bannerGradient;
  const foldColor = isGold ? '#A97709' : isSilver ? '#7D8DA6' : palette.primaryDeep;
  const tailColor = isGold ? '#D69F1C' : isSilver ? '#C2CEDE' : palette.primaryMid;
  const textColor = isGold || isSilver ? '#06133D' : '#FFFFFF';
  const borderCol = isGold ? '#FFF4C2' : isSilver ? '#FFFFFF' : palette.accent;

  return (
    <DraggablePosterBlock
      blockId={blockId}
      label="Drag ribbon section to reposition on poster"
      className="relative z-10 w-full"
    >
      <div className="relative flex items-center justify-center my-0.5 px-6 select-none">
      {/* Left swallowtail ribbon tail */}
      <svg
        width="44"
        height="48"
        viewBox="0 0 44 48"
        className="-mr-2 shrink-0 drop-shadow"
        aria-hidden="true"
      >
        <polygon points="0,8 44,8 44,44 0,44 13,26" fill={tailColor} />
        <polygon points="32,36 44,44 44,36" fill={foldColor} />
      </svg>

      {/* Center arched ribbon crest */}
      <div
        style={{
          background: mainBg,
          borderColor: borderCol,
          color: textColor,
        }}
        className="relative z-10 px-9 py-2.5 rounded-2xl border-2 shadow-xl text-center min-w-[340px] max-w-[92%]"
      >
        <p
          style={{ fontFamily: '"Cinzel", "Playfair Display", Georgia, serif', fontSize }}
          className="font-extrabold tracking-[0.08em] leading-tight uppercase"
        >
          {text}
        </p>
        {subText && (
          <p
            style={{ fontFamily: '"Montserrat", "Plus Jakarta Sans", sans-serif' }}
            className="text-[13px] font-extrabold uppercase tracking-[0.2em] opacity-90 mt-0.5"
          >
            {subText}
          </p>
        )}
      </div>

      {/* Right swallowtail ribbon tail */}
      <svg
        width="44"
        height="48"
        viewBox="0 0 44 48"
        className="-ml-2 shrink-0 drop-shadow"
        aria-hidden="true"
      >
        <polygon points="0,8 44,8 31,26 44,44 0,44" fill={tailColor} />
        <polygon points="0,36 12,36 0,44" fill={foldColor} />
      </svg>
      </div>
    </DraggablePosterBlock>
  );
};

export const PosterExecutiveHeader: React.FC<{
  superTitle?: string;
  title: string;
  subtitle?: string;
  badgeText?: string;
  palette: PosterThemePalette;
  fontFamilyCss: string;
  titleFontSize: number;
  subtitleFontSize?: number;
  headlineStyleProps?: React.CSSProperties;
}> = ({
  superTitle,
  title,
  subtitle,
  badgeText,
  palette,
  fontFamilyCss,
  titleFontSize,
  subtitleFontSize = 22,
  headlineStyleProps,
}) => (
  <DraggablePosterBlock
    blockId="poster-header"
    label="Drag poster heading to reposition"
    className="relative z-10 w-full"
  >
    <div
      className="relative z-10 rounded-3xl border-2 p-[3px] shadow-2xl"
      style={{
        borderColor: '#F4C542',
        background: 'linear-gradient(135deg, #FFE89E 0%, #F4C542 50%, #C88E0B 100%)',
      }}
    >
    <div
      className="rounded-[21px] px-7 py-5 text-center text-white space-y-2 relative overflow-hidden"
      style={{ background: palette.bannerGradient }}
    >
      {/* Subtle Architectural Corner Filigree */}
      <span className="pointer-events-none absolute top-3 left-3 w-5 h-5 border-t-2 border-l-2 border-[#F4C542]/70 rounded-tl-md" />
      <span className="pointer-events-none absolute top-3 right-3 w-5 h-5 border-t-2 border-r-2 border-[#F4C542]/70 rounded-tr-md" />
      <span className="pointer-events-none absolute bottom-3 left-3 w-5 h-5 border-b-2 border-l-2 border-[#F4C542]/70 rounded-bl-md" />
      <span className="pointer-events-none absolute bottom-3 right-3 w-5 h-5 border-b-2 border-r-2 border-[#F4C542]/70 rounded-br-md" />

      <div className="flex items-center justify-center gap-3">
        <span className="h-[2px] w-14 bg-gradient-to-r from-transparent to-[#F4C542]" />
        <span
          style={{ fontFamily: '"Montserrat", "Plus Jakarta Sans", sans-serif' }}
          className="text-[14px] font-extrabold uppercase tracking-[0.26em] text-[#F4C542]"
        >
          ✦ {badgeText || dedupeEyebrowLabel(superTitle, undefined, 'WORSHIP • GROW • SERVE')} ✦
        </span>
        <span className="h-[2px] w-14 bg-gradient-to-l from-transparent to-[#F4C542]" />
      </div>

      <h1
        style={{
          fontFamily: fontFamilyCss,
          fontSize: Math.round(titleFontSize * 1.06),
          ...headlineStyleProps,
        }}
        className="font-black uppercase leading-[1.03] tracking-wide drop-shadow-[0_4px_14px_rgba(0,0,0,0.48)]"
      >
        {title}
      </h1>

      {subtitle && (
        <div className="pt-0.5 flex flex-col items-center gap-2">
          <p
            style={{
              fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif',
              fontSize: Math.max(22, Math.round(subtitleFontSize * 1.12)),
              color: '#FDE68A',
            }}
            className="italic font-bold leading-snug max-w-[92%]"
          >
            {subtitle}
          </p>
          <span className="h-[2px] w-36 rounded-full bg-gradient-to-r from-transparent via-[#F4C542] to-transparent" />
        </div>
      )}
    </div>
    </div>
  </DraggablePosterBlock>
);

export const CustomSectionsStack: React.FC<{
  sections: CustomSectionItem[];
  palette: PosterThemePalette;
  px: (base: number, min?: number) => number;
  placementFilter?: CustomSectionItem['placement'];
}> = ({ sections, palette, px, placementFilter }) => {
  const { onCustomSectionOffsetChange } = usePosterDrag();
  const visible = sections.filter((s) => {
    const matchesPlacement = placementFilter ? (s.placement ?? 'body') === placementFilter : true;
    const hasContent =
      s.title.trim() ||
      (s.subtitle && s.subtitle.trim()) ||
      s.fields.some((f) => f.label.trim() || f.value.trim());
    return matchesPlacement && Boolean(hasContent);
  });
  if (visible.length === 0) return null;

  return (
    <>
      {visible.map((sec) => {
        const orderStyle: React.CSSProperties =
          sec.placement === 'above-all'
            ? { order: -1 }
            : sec.placement === 'above-footer'
            ? { order: 90 }
            : {};

        return (
          <DraggablePosterBlock
            key={sec.id}
            offsetX={sec.offsetX ?? 0}
            offsetY={sec.offsetY ?? 0}
            onOffsetChange={
              onCustomSectionOffsetChange
                ? (x, y) => onCustomSectionOffsetChange(sec.id, x, y)
                : undefined
            }
            label="Drag custom section to reposition on poster"
            style={orderStyle}
            className="relative z-10 w-full"
          >
            <div
              className="rounded-3xl bg-white/96 text-[#06133D] border-2 overflow-hidden shadow-xl text-left"
              style={{ borderColor: palette.accent }}
            >
              {(sec.title || sec.subtitle) && (
                <div
                  className="px-5 py-2.5 text-white flex flex-wrap items-center justify-between gap-2"
                  style={{ background: palette.bannerGradient }}
                >
                  <span
                    style={{ fontSize: px(20, 14), color: '#F4C542' }}
                    className="font-extrabold uppercase tracking-wide"
                  >
                    {sec.title || 'Custom Section'}
                  </span>
                  {sec.subtitle && (
                    <span
                      style={{ fontSize: px(15, 11) }}
                      className="font-bold text-[#EAF3FF] italic"
                    >
                      {sec.subtitle}
                    </span>
                  )}
                </div>
              )}
              {sec.fields.some((f) => f.label.trim() || f.value.trim()) && (
                <div
                  className={`p-3.5 grid gap-2.5 ${
                    sec.fields.filter((f) => f.label.trim() || f.value.trim()).length >= 2
                      ? 'grid-cols-2'
                      : 'grid-cols-1'
                  }`}
                >
                  {sec.fields
                    .filter((f) => f.label.trim() || f.value.trim())
                    .map((fld) => (
                      <div
                        key={fld.id}
                        className="rounded-2xl bg-slate-50 border px-3.5 py-2.5"
                        style={{ borderColor: palette.borderTint }}
                      >
                        {fld.label && (
                          <p
                            style={{ fontSize: px(14, 11), color: palette.primaryBright }}
                            className="font-extrabold uppercase tracking-wider"
                          >
                            {fld.label}
                          </p>
                        )}
                        <p
                          style={{ fontSize: px(18, 13), color: '#06133D' }}
                          className="font-bold leading-snug mt-0.5 break-words"
                        >
                          {fld.value}
                        </p>
                      </div>
                    ))}
                </div>
              )}
            </div>
          </DraggablePosterBlock>
        );
      })}
    </>
  );
};

export function computeAdaptivePhotoSize(
  basePx: number,
  framing: ImageFraming,
  autoLayout: AutoLayoutResult,
  dimensions: { width: number; height: number }
): number {
  const userScale = framing.frameScale ?? 1;
  if (framing.adaptiveSize === false) {
    return Math.round(basePx * userScale);
  }
  const isTall = dimensions.height >= dimensions.width * 1.5;
  // When canvas has generous free space (low density), grow the circle up to 1.24x
  // When dense, gently scale down to preserve layout breathing room
  let spaceFactor = 1.0;
  if (autoLayout.densityScore < 35) {
    spaceFactor = isTall ? 1.24 : 1.15;
  } else if (autoLayout.densityScore < 55) {
    spaceFactor = isTall ? 1.12 : 1.05;
  } else if (autoLayout.densityScore > 75) {
    spaceFactor = 0.88;
  }
  return Math.max(140, Math.min(760, Math.round(basePx * spaceFactor * userScale)));
}

export const FramedSpeakerPhoto: React.FC<{
  src?: string;
  alt: string;
  framing: ImageFraming;
  sizePx: number;
  borderColor: string;
  backdropGradient?: string;
  fallbackInitials?: string;
  onFramingChange?: (next: ImageFraming) => void;
  onImageDrop?: (file: File) => void;
  onAutoRemoveBg?: () => void;
  removingBg?: boolean;
  allowFreeResize?: boolean;
}> = ({
  src,
  alt,
  framing,
  sizePx,
  borderColor,
  backdropGradient = 'radial-gradient(circle at 50% 30%, #1565D8 0%, #071B57 68%, #040C2A 100%)',
  fallbackInitials = 'SDF',
  onFramingChange,
  onImageDrop,
  onAutoRemoveBg,
  removingBg = false,
  allowFreeResize = false,
}) => {
  const dragStartRef = useRef<{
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
    baseW: number;
    baseH: number;
    origWScale: number;
    origHScale: number;
    origFX: number;
    origFY: number;
  } | null>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const framingRef = useRef(framing);
  const onFramingChangeRef = useRef(onFramingChange);
  framingRef.current = framing;
  onFramingChangeRef.current = onFramingChange;
  const [dragging, setDragging] = useState(false);
  const [resizingHandle, setResizingHandle] = useState<string | null>(null);
  const [dropActive, setDropActive] = useState(false);
  const [natSize, setNatSize] = useState<{ w: number; h: number } | null>(null);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;

    const handleWheel = (event: WheelEvent) => {
      const updateFraming = onFramingChangeRef.current;
      if (!updateFraming || !src) return;
      event.preventDefault();
      const currentFraming = framingRef.current;
      const delta = event.deltaY < 0 ? 0.08 : -0.08;
      const nextZoom = Number(
        Math.max(0.35, Math.min(3.5, currentFraming.zoom + delta)).toFixed(2)
      );
      updateFraming({ ...currentFraming, zoom: nextZoom });
    };

    frame.addEventListener('wheel', handleWheel, { passive: false });
    return () => frame.removeEventListener('wheel', handleWheel);
  }, [src]);

  const bStyle = framing.borderStyle ?? 'double';
  const isSeamless = bStyle === 'seamless-cutout';
  const isFreeShape = allowFreeResize && framing.shape === 'free';
  const isUnclipped = allowFreeResize && Boolean(framing.unclipped || (isFreeShape && isSeamless));
  const isStretched = allowFreeResize && Boolean(framing.stretchImage);

  // Base un-stretched frame dimensions before user width/height stretch factors
  const natRatio = natSize && natSize.w > 0 && natSize.h > 0 ? natSize.w / natSize.h : 0.8;
  const baseShapeW =
    framing.shape === 'banner-cutout' ? Math.round(sizePx * 1.45) : sizePx;
  const baseShapeH = isFreeShape
    ? Math.max(160, Math.round(sizePx / Math.max(0.45, Math.min(2.2, natRatio))))
    : framing.shape === 'portrait'
    ? Math.round(sizePx * 1.22)
    : framing.shape === 'soft-square'
    ? Math.round(sizePx * 1.06)
    : framing.shape === 'banner-cutout'
    ? Math.round(sizePx * 1.12)
    : sizePx;

  const wScale = allowFreeResize ? framing.widthScale ?? 1 : 1;
  const hScale = allowFreeResize ? framing.heightScale ?? 1 : 1;
  const frameX = allowFreeResize ? framing.frameX ?? 0 : 0;
  const frameY = allowFreeResize ? framing.frameY ?? 0 : 0;

  const frameW = Math.max(80, Math.round(baseShapeW * wScale));
  const frameH = Math.max(80, Math.round(baseShapeH * hScale));

  const radiusClass =
    isFreeShape
      ? ''
      : framing.shape === 'circle'
      ? 'rounded-full'
      : framing.shape === 'rounded'
      ? 'rounded-3xl'
      : framing.shape === 'soft-square' || framing.shape === 'banner-cutout'
      ? 'rounded-2xl'
      : framing.shape === 'hexagon'
      ? ''
      : 'rounded-t-full rounded-b-2xl';

  const clipPathCss =
    framing.shape === 'hexagon'
      ? 'polygon(50% 0%, 96% 24%, 96% 76%, 50% 100%, 4% 76%, 4% 24%)'
      : undefined;

  const interactive = Boolean(onFramingChange || onImageDrop || onAutoRemoveBg);
  const boxShadowCss = isSeamless
    ? 'none'
    : bStyle === 'glow'
    ? `0 0 44px ${borderColor}95, 0 18px 42px rgba(6, 19, 61, 0.48)`
    : bStyle === 'gold-crown'
    ? '0 0 0 5px #071B57, 0 0 36px rgba(244, 197, 66, 0.55), 0 20px 42px rgba(6, 19, 61, 0.45)'
    : bStyle === 'glass-pedestal'
    ? '0 0 0 10px rgba(255,255,255,0.2), 0 24px 48px rgba(6, 19, 61, 0.42)'
    : bStyle === 'double'
    ? '0 0 0 5px rgba(255,255,255,0.9), 0 20px 40px rgba(6, 19, 61, 0.42)'
    : '0 16px 36px rgba(6, 19, 61, 0.35)';

  const effectiveBorderColor =
    bStyle === 'gold-crown'
      ? '#F4C542'
      : bStyle === 'glass-pedestal'
      ? 'rgba(255,255,255,0.75)'
      : borderColor;

  // Compute uncropped image dimensions so taller/wider edges are preserved in DOM
  // and dragging smoothly reveals head/shoulders without ever clipping the source!
  let baseW = frameW;
  let baseH = frameH;
  if (!isStretched && natSize && natSize.w > 0 && natSize.h > 0) {
    const imgRatio = natSize.w / natSize.h;
    const frameRatio = frameW / frameH;
    if (isFreeShape || isUnclipped) {
      // Fit cleanly inside width/height without cropping any edge
      if (imgRatio > frameRatio) {
        baseW = frameW;
        baseH = Math.round(frameW / imgRatio);
      } else {
        baseH = frameH;
        baseW = Math.round(frameH * imgRatio);
      }
    } else if (imgRatio > frameRatio) {
      baseH = frameH;
      baseW = Math.round(frameH * imgRatio);
    } else {
      baseW = frameW;
      baseH = Math.round(frameW / imgRatio);
    }
  }

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!onFramingChange || !src) return;
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    dragStartRef.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      origX: framing.offsetX,
      origY: framing.offsetY,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging || !dragStartRef.current || !onFramingChange) return;
    const dx = e.clientX - dragStartRef.current.clientX;
    const dy = e.clientY - dragStartRef.current.clientY;
    const stepX = (dx / Math.max(80, baseW * 0.45)) * 100;
    const stepY = (dy / Math.max(80, baseH * 0.45)) * 100;
    const clamp = (v: number) => Math.max(-180, Math.min(180, Math.round(v)));
    onFramingChange({
      ...framing,
      offsetX: clamp(dragStartRef.current.origX + stepX),
      offsetY: clamp(dragStartRef.current.origY + stepY),
    });
  };

  const handlePointerUp = () => {
    setDragging(false);
    dragStartRef.current = null;
  };

  const startFrameResize = (
    handle: 'nw' | 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w' | 'move',
    e: React.PointerEvent<HTMLElement>
  ) => {
    if (!onFramingChange || !frameRef.current) return;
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
      baseW: baseShapeW,
      baseH: baseShapeH,
      origWScale: wScale,
      origHScale: hScale,
      origFX: frameX,
      origFY: frameY,
    };
  };

  const moveFrameResize = (e: React.PointerEvent<HTMLElement>) => {
    const st = resizeStartRef.current;
    if (!st || !onFramingChange) return;
    e.preventDefault();
    e.stopPropagation();
    const dx = (e.clientX - st.clientX) / st.scaleX;
    const dy = (e.clientY - st.clientY) / st.scaleY;
    const clampScale = (v: number) => Number(Math.max(0.35, Math.min(2.8, v)).toFixed(2));
    const clampPos = (v: number) => Math.max(-700, Math.min(700, Math.round(v)));

    if (st.handle === 'move') {
      onFramingChange({
        ...framingRef.current,
        frameX: clampPos(st.origFX + dx),
        frameY: clampPos(st.origFY + dy),
      });
      return;
    }

    let nextW = st.origWScale;
    let nextH = st.origHScale;
    let nextFX = st.origFX;
    let nextFY = st.origFY;

    const dwRatio = dx / Math.max(40, st.baseW);
    const dhRatio = dy / Math.max(40, st.baseH);

    if (st.handle.includes('e')) {
      nextW = clampScale(st.origWScale + dwRatio);
    }
    if (st.handle.includes('w')) {
      nextW = clampScale(st.origWScale - dwRatio);
      const actualDeltaW = (nextW - st.origWScale) * st.baseW;
      nextFX = clampPos(st.origFX - actualDeltaW);
    }
    if (st.handle.includes('s')) {
      nextH = clampScale(st.origHScale + dhRatio);
    }
    if (st.handle.includes('n')) {
      nextH = clampScale(st.origHScale - dhRatio);
      const actualDeltaH = (nextH - st.origHScale) * st.baseH;
      nextFY = clampPos(st.origFY - actualDeltaH);
    }

    onFramingChange({
      ...framingRef.current,
      widthScale: nextW,
      heightScale: nextH,
      frameX: nextFX,
      frameY: nextFY,
      unclipped: true,
    });
  };

  const endFrameResize = () => {
    setResizingHandle(null);
    resizeStartRef.current = null;
  };

  const adjustFrameScale = (delta: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!onFramingChange) return;
    const cur = framing.frameScale ?? 1;
    const next = Number(Math.max(0.5, Math.min(2.2, cur + delta)).toFixed(2));
    onFramingChange({ ...framing, frameScale: next });
  };

  const fitFullPhoto = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!onFramingChange) return;
    const fitZoom =
      natSize && baseW > 0 && baseH > 0
        ? Number(Math.max(0.45, Math.min(1, Math.min(frameW / baseW, frameH / baseH))).toFixed(2))
        : 1;
    onFramingChange({
      ...framing,
      zoom: fitZoom,
      offsetX: 0,
      offsetY: 0,
      unclipped: true,
    });
  };

  const resizeHandleDefs: Array<{
    id: 'nw' | 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w';
    posCls: string;
    cursor: string;
    shapeCls: string;
  }> = [
    { id: 'nw', posCls: '-top-2.5 -left-2.5', cursor: 'nwse-resize', shapeCls: 'w-5 h-5 rounded-full' },
    { id: 'n', posCls: '-top-2 left-1/2 -translate-x-1/2', cursor: 'ns-resize', shapeCls: 'w-9 h-3.5 rounded-full' },
    { id: 'ne', posCls: '-top-2.5 -right-2.5', cursor: 'nesw-resize', shapeCls: 'w-5 h-5 rounded-full' },
    { id: 'e', posCls: 'top-1/2 -right-2 -translate-y-1/2', cursor: 'ew-resize', shapeCls: 'w-3.5 h-9 rounded-full' },
    { id: 'se', posCls: '-bottom-2.5 -right-2.5', cursor: 'nwse-resize', shapeCls: 'w-5 h-5 rounded-full' },
    { id: 's', posCls: '-bottom-2 left-1/2 -translate-x-1/2', cursor: 'ns-resize', shapeCls: 'w-9 h-3.5 rounded-full' },
    { id: 'sw', posCls: '-bottom-2.5 -left-2.5', cursor: 'nesw-resize', shapeCls: 'w-5 h-5 rounded-full' },
    { id: 'w', posCls: 'top-1/2 -left-2 -translate-y-1/2', cursor: 'ew-resize', shapeCls: 'w-3.5 h-9 rounded-full' },
  ];

  return (
    <DraggablePosterBlock
      blockId="speaker-photo"
      dragHandleOnly
      label="Drag speaker photo to reposition on poster"
      className="relative z-10 shrink-0"
      style={{
        transform: frameX || frameY ? `translate(${frameX}px, ${frameY}px)` : undefined,
      }}
    >
      <div
        ref={frameRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onDragOver={(e) => {
          if (!onImageDrop) return;
          e.preventDefault();
          setDropActive(true);
        }}
        onDragLeave={() => setDropActive(false)}
        onDrop={(e) => {
          if (!onImageDrop) return;
          e.preventDefault();
          setDropActive(false);
          const file = e.dataTransfer.files?.[0];
          if (file && file.type.startsWith('image/')) {
            onImageDrop(file);
          }
        }}
        title={
          interactive
            ? src
              ? 'Drag inside to move photo • Drag corner/edge points to expand or stretch frame • Scroll to zoom'
              : 'Drop speaker photo here'
            : undefined
        }
        className={`group relative shrink-0 flex items-center justify-center ${
          isUnclipped ? 'overflow-visible' : 'overflow-hidden'
        } ${radiusClass} ${
          interactive && src ? (dragging ? 'cursor-grabbing' : 'cursor-grab') : ''
        } ${dropActive ? 'ring-8 ring-[#F4C542]' : ''}`}
        style={{
          width: frameW,
          height: frameH,
          background: isSeamless ? 'transparent' : backdropGradient,
          border: isSeamless
            ? 'none'
            : `${bStyle === 'gold-crown' ? 7 : bStyle === 'double' ? 6 : 5}px solid ${effectiveBorderColor}`,
          boxShadow: boxShadowCss,
          clipPath: isUnclipped ? undefined : clipPathCss,
          filter: isSeamless ? 'drop-shadow(0 18px 26px rgba(6, 19, 61, 0.48))' : undefined,
          touchAction: interactive ? 'none' : undefined,
        }}
      >
      {src ? (
        <img
          src={src}
          alt={alt}
          draggable={false}
          onLoad={(e) => {
            const el = e.currentTarget;
            if (el.naturalWidth > 0 && el.naturalHeight > 0) {
              setNatSize({ w: el.naturalWidth, h: el.naturalHeight });
            }
          }}
          className="sdf-poster-photo select-none pointer-events-none"
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            width: isStretched ? frameW : baseW,
            height: isStretched ? frameH : baseH,
            maxWidth: 'none',
            maxHeight: 'none',
            objectFit: isStretched ? 'fill' : undefined,
            transform: `translate(calc(-50% + ${framing.offsetX}%), calc(-50% + ${framing.offsetY}%)) scale(${framing.zoom})`,
            transformOrigin: 'center center',
          }}
        />
      ) : (
        <div className="flex flex-col items-center justify-center text-white/90 px-3 text-center pointer-events-none">
          <span className="font-bold tracking-widest" style={{ fontSize: Math.max(24, sizePx * 0.24) }}>
            {fallbackInitials
              .split(' ')
              .filter(Boolean)
              .slice(0, 2)
              .map((w) => w[0])
              .join('')
              .toUpperCase() || 'SDF'}
          </span>
          <span
            className="uppercase tracking-wider opacity-75 mt-1"
            style={{ fontSize: Math.max(12, sizePx * 0.065) }}
          >
            {onImageDrop ? 'Drop Photo Here' : 'Speaker Photo'}
          </span>
        </div>
      )}

      {/* Interactive 8-Point Resize & Stretch Handles (Crossover Free-Resize Only — Hidden on Export) */}
      {allowFreeResize && interactive && onFramingChange && (
        <div
          data-editor-only="true"
          className={`pointer-events-none absolute inset-0 z-30 border-2 border-dashed border-[#FACC15]/90 transition-opacity ${
            resizingHandle ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
          } ${radiusClass}`}
        >
          {resizeHandleDefs.map((h) => (
            <div
              key={h.id}
              onPointerDown={(e) => startFrameResize(h.id, e)}
              onPointerMove={moveFrameResize}
              onPointerUp={endFrameResize}
              onPointerCancel={endFrameResize}
              title={`Drag to resize (${h.id.toUpperCase()})`}
              style={{ cursor: h.cursor, touchAction: 'none' }}
              className={`pointer-events-auto absolute ${h.posCls} ${h.shapeCls} bg-[#FACC15] border-2 border-[#06133D] shadow-[0_2px_10px_rgba(0,0,0,0.65)] hover:scale-125 transition-transform`}
            />
          ))}
        </div>
      )}

      {interactive && (
        <div
          data-editor-only="true"
          className={`transition-opacity absolute inset-x-0 bottom-2.5 flex flex-wrap items-center justify-center gap-1 px-2 z-40 ${
            resizingHandle ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
          }`}
        >
          {onFramingChange && (
            <>
              {allowFreeResize && (
                <button
                  type="button"
                  onPointerDown={(e) => startFrameResize('move', e)}
                  onPointerMove={moveFrameResize}
                  onPointerUp={endFrameResize}
                  onPointerCancel={endFrameResize}
                  className="px-2.5 py-1 rounded-full bg-[#0754C8] text-white text-xs font-bold shadow cursor-move inline-flex items-center gap-1"
                  title="Drag to move the whole photo frame anywhere"
                  style={{ touchAction: 'none' }}
                >
                  <Move className="w-3 h-3" />
                  <span>Move</span>
                </button>
              )}
              <button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => adjustFrameScale(-0.1, e)}
                className="px-2 py-1 rounded-full bg-[#06133D]/92 text-white text-xs font-bold shadow hover:bg-[#0754C8]"
                title="Smaller frame"
              >
                −
              </button>
              {src && (
                <button
                  type="button"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={fitFullPhoto}
                  className="px-2.5 py-1 rounded-full bg-[#06133D]/92 text-[#F4C542] text-xs font-bold shadow hover:bg-[#0754C8] inline-flex items-center gap-1"
                  title="Show whole uncropped photo"
                >
                  <Maximize2 className="w-3 h-3" />
                  <span>Fit</span>
                </button>
              )}
              {src && (
                <button
                  type="button"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={(e) => {
                    e.stopPropagation();
                    onFramingChange({
                      ...framing,
                      zoom: 1,
                      offsetX: 0,
                      offsetY: 0,
                      widthScale: 1,
                      heightScale: 1,
                      frameX: 0,
                      frameY: 0,
                    });
                  }}
                  className="px-2 py-1 rounded-full bg-[#06133D]/92 text-white text-xs font-bold shadow hover:bg-[#0754C8]"
                  title="Reset photo & frame size"
                >
                  <RotateCcw className="w-3 h-3" />
                </button>
              )}
              <button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => adjustFrameScale(0.1, e)}
                className="px-2 py-1 rounded-full bg-[#06133D]/92 text-white text-xs font-bold shadow hover:bg-[#0754C8]"
                title="Bigger frame"
              >
                +
              </button>
            </>
          )}
          {onAutoRemoveBg && src && (
            <button
              type="button"
              disabled={removingBg}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                onAutoRemoveBg();
              }}
              className="px-2.5 py-1 rounded-full bg-[#F4C542] text-[#06133D] text-xs font-extrabold shadow hover:bg-[#ffe074] inline-flex items-center gap-1 disabled:opacity-60"
              title="Automatically remove photo background"
            >
              <Eraser className="w-3 h-3" />
              <span>{removingBg ? 'Cleaning...' : 'Remove BG'}</span>
            </button>
          )}
        </div>
      )}
      </div>
    </DraggablePosterBlock>
  );
};

export function getFontFamilyCss(font: PosterEditorConfig['fontFamily']): string {
  switch (font) {
    case 'cinzel':
      return '"Cinzel", Georgia, serif';
    case 'playfair':
      return '"Playfair Display", Georgia, serif';
    case 'montserrat':
      return '"Montserrat", "Plus Jakarta Sans", system-ui, sans-serif';
    case 'outfit':
      return '"Outfit", "Plus Jakarta Sans", system-ui, sans-serif';
    case 'cormorant':
      return '"Cormorant Garamond", Georgia, serif';
    default:
      return '"Plus Jakarta Sans", system-ui, sans-serif';
  }
}

export function getBackgroundCss(config: PosterEditorConfig): React.CSSProperties {
  if (config.backgroundStyle === 'custom-image' && config.customBackgroundUrl) {
    const dim = Math.max(0, Math.min(0.85, config.bgOverlayOpacity ?? 0.36));
    const dimTop = Math.max(0, Math.min(0.85, dim * 0.72)).toFixed(2);
    const dimBot = dim.toFixed(2);
    return {
      backgroundImage: `linear-gradient(180deg, rgba(6,19,61,${dimTop}) 0%, rgba(6,19,61,${dimBot}) 100%), url("${config.customBackgroundUrl}")`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
    };
  }
  switch (config.backgroundStyle) {
    case 'deep-sanctuary':
      return {
        background:
          'radial-gradient(ellipse at 50% 0%, rgba(244, 197, 66, 0.16) 0%, transparent 45%), radial-gradient(circle at 50% 24%, #1572F2 0%, #0A2E7A 42%, #071B57 74%, #030B29 100%)',
      };
    case 'royal-radiance':
      return {
        background:
          'radial-gradient(ellipse at 85% 8%, rgba(244, 197, 66, 0.22) 0%, transparent 42%), radial-gradient(circle at 18% 78%, rgba(30, 128, 255, 0.28) 0%, transparent 48%), linear-gradient(155deg, #0962E2 0%, #072A75 48%, #04123C 100%)',
      };
    case 'navy-gold':
      return {
        background:
          'radial-gradient(circle at 82% 10%, rgba(244, 197, 66, 0.26) 0%, transparent 38%), radial-gradient(circle at 15% 45%, #1652C7 0%, transparent 45%), linear-gradient(168deg, #0B358C 0%, #071B57 52%, #030A26 100%)',
      };
    case 'sky-prayer':
      return {
        background:
          'radial-gradient(ellipse at 50% 0%, rgba(255, 245, 200, 0.55) 0%, transparent 46%), radial-gradient(circle at 18% 28%, rgba(59, 130, 246, 0.25) 0%, transparent 45%), linear-gradient(180deg, #6EB3FA 0%, #98CEFD 50%, #C2E2FF 100%)',
      };
    case 'emerald-chalkboard':
      return {
        background:
          'radial-gradient(ellipse at 50% 6%, rgba(244, 197, 66, 0.18) 0%, transparent 42%), radial-gradient(circle at 28% 28%, #1C886F 0%, #0D4A3E 52%, #05221C 100%)',
      };
    case 'imperial-burgundy':
      return {
        background:
          'radial-gradient(ellipse at 50% 6%, rgba(244, 197, 66, 0.20) 0%, transparent 40%), radial-gradient(circle at 75% 22%, #9B2256 0%, #5B1131 52%, #2B0616 100%)',
      };
    case 'teal-revival':
      return {
        background:
          'radial-gradient(ellipse at 20% 10%, rgba(244, 197, 66, 0.18) 0%, transparent 42%), radial-gradient(circle at 75% 85%, rgba(56, 189, 248, 0.22) 0%, transparent 45%), linear-gradient(155deg, #1091BE 0%, #0B5C7A 54%, #052639 100%)',
      };
    case 'ivory-silver':
      return {
        background:
          'radial-gradient(ellipse at 50% 0%, rgba(244, 197, 66, 0.22) 0%, transparent 48%), radial-gradient(circle at 88% 85%, rgba(7, 84, 200, 0.18) 0%, transparent 44%), linear-gradient(165deg, #D5E3FB 0%, #B8CCF0 52%, #9AB5E8 100%)',
      };
    case 'light-sky':
      return {
        background:
          'radial-gradient(ellipse at 50% 0%, rgba(254, 240, 138, 0.35) 0%, transparent 45%), linear-gradient(135deg, #AED6FE 0%, #7ABCF9 52%, #529FF0 100%)',
      };
    case 'warm-parchment':
      return {
        background:
          'radial-gradient(ellipse at 50% 8%, rgba(255, 232, 163, 0.45) 0%, transparent 48%), radial-gradient(circle at 12% 85%, rgba(180, 125, 32, 0.22) 0%, transparent 42%), linear-gradient(165deg, #EAD1A1 0%, #DDBB80 54%, #C99E59 100%)',
      };
    case 'sunlit-thanksgiving':
      return {
        background:
          'radial-gradient(circle at 50% 18%, rgba(255, 214, 10, 0.34) 0%, transparent 48%), radial-gradient(circle at 86% 78%, rgba(249, 115, 22, 0.16) 0%, transparent 42%), radial-gradient(circle at 14% 82%, rgba(21, 128, 61, 0.16) 0%, transparent 44%), linear-gradient(180deg, #FFFDF4 0%, #FEF6D8 52%, #ECFDF5 100%)',
      };
    case 'violet-dawn':
      return {
        background:
          'radial-gradient(ellipse at 82% 10%, rgba(103, 232, 249, 0.24) 0%, transparent 40%), radial-gradient(circle at 18% 82%, rgba(167, 139, 250, 0.28) 0%, transparent 44%), linear-gradient(150deg, #6D28D9 0%, #3B1A72 52%, #160D34 100%)',
      };
    case 'rose-blush':
      return {
        background:
          'radial-gradient(ellipse at 80% 10%, rgba(190, 24, 93, 0.14) 0%, transparent 42%), radial-gradient(circle at 12% 88%, rgba(251, 207, 220, 0.82) 0%, transparent 48%), linear-gradient(155deg, #FFF8FA 0%, #F7E5EB 52%, #EAC9D5 100%)',
      };
    case 'copper-sunset':
      return {
        background:
          'radial-gradient(ellipse at 50% 0%, rgba(253, 230, 138, 0.3) 0%, transparent 42%), radial-gradient(circle at 90% 82%, rgba(234, 88, 12, 0.28) 0%, transparent 46%), linear-gradient(160deg, #C2410C 0%, #7C2D12 55%, #35140B 100%)',
      };
    case 'ocean-jade':
      return {
        background:
          'radial-gradient(ellipse at 16% 12%, rgba(253, 186, 116, 0.22) 0%, transparent 42%), radial-gradient(circle at 82% 82%, rgba(45, 212, 191, 0.24) 0%, transparent 46%), linear-gradient(155deg, #0F766E 0%, #115E59 48%, #082F49 100%)',
      };
    case 'lavender-cloud':
      return {
        background:
          'radial-gradient(ellipse at 78% 12%, rgba(196, 181, 253, 0.72) 0%, transparent 44%), radial-gradient(circle at 8% 84%, rgba(244, 208, 255, 0.8) 0%, transparent 45%), linear-gradient(155deg, #FBF9FF 0%, #E9E1FF 54%, #D7C8F5 100%)',
      };
    case 'crossover-fire':
      return {
        background:
          'radial-gradient(ellipse at 12% 38%, rgba(255, 115, 0, 0.65) 0%, rgba(180, 48, 0, 0.42) 34%, transparent 62%), radial-gradient(ellipse at 86% 14%, rgba(255, 198, 52, 0.68) 0%, rgba(194, 78, 0, 0.38) 32%, transparent 58%), radial-gradient(circle at 50% 62%, rgba(130, 26, 0, 0.55) 0%, transparent 55%), linear-gradient(160deg, #3B0900 0%, #7C1E00 28%, #210400 58%, #090200 100%)',
      };
    case 'crossover-emerald':
      return {
        background:
          'repeating-linear-gradient(118deg, rgba(255, 224, 102, 0.14) 0px, rgba(255, 224, 102, 0.14) 24px, transparent 24px, transparent 62px), radial-gradient(ellipse at 84% 12%, rgba(255, 209, 64, 0.62) 0%, rgba(18, 110, 46, 0.25) 38%, transparent 65%), radial-gradient(ellipse at 18% 20%, rgba(250, 204, 21, 0.34) 0%, transparent 48%), linear-gradient(155deg, #003A12 0%, #055E1E 40%, #012E0F 82%, #001B08 100%)',
      };
    case 'crossover-royal-cobalt':
      return {
        background:
          'repeating-linear-gradient(122deg, rgba(96, 165, 250, 0.16) 0px, rgba(96, 165, 250, 0.16) 22px, transparent 22px, transparent 58px), radial-gradient(ellipse at 84% 14%, rgba(250, 204, 21, 0.52) 0%, rgba(29, 78, 216, 0.3) 38%, transparent 64%), radial-gradient(ellipse at 12% 38%, rgba(37, 99, 235, 0.6) 0%, transparent 56%), linear-gradient(160deg, #03123A 0%, #0B3A9E 38%, #041A54 78%, #020B26 100%)',
      };
    case 'crossover-crimson-flame':
      return {
        background:
          'repeating-linear-gradient(118deg, rgba(251, 146, 60, 0.13) 0px, rgba(251, 146, 60, 0.13) 20px, transparent 20px, transparent 54px), radial-gradient(ellipse at 84% 12%, rgba(251, 191, 36, 0.58) 0%, rgba(185, 28, 28, 0.35) 36%, transparent 64%), radial-gradient(ellipse at 14% 40%, rgba(220, 38, 38, 0.58) 0%, transparent 56%), linear-gradient(160deg, #2D030A 0%, #7F1D1D 36%, #3D070F 74%, #140104 100%)',
      };
    case 'crossover-purple-reign':
      return {
        background:
          'repeating-linear-gradient(122deg, rgba(216, 180, 254, 0.14) 0px, rgba(216, 180, 254, 0.14) 22px, transparent 22px, transparent 60px), radial-gradient(ellipse at 84% 14%, rgba(250, 204, 21, 0.54) 0%, rgba(107, 33, 168, 0.36) 38%, transparent 64%), radial-gradient(ellipse at 14% 38%, rgba(147, 51, 234, 0.55) 0%, transparent 56%), linear-gradient(160deg, #16052E 0%, #581C87 38%, #2E1065 76%, #0D021E 100%)',
      };
    case 'crossover-teal-eclipse':
      return {
        background:
          'repeating-linear-gradient(120deg, rgba(45, 212, 191, 0.14) 0px, rgba(45, 212, 191, 0.14) 22px, transparent 22px, transparent 58px), radial-gradient(ellipse at 84% 14%, rgba(250, 204, 21, 0.5) 0%, rgba(15, 118, 110, 0.32) 38%, transparent 64%), radial-gradient(ellipse at 14% 38%, rgba(13, 148, 136, 0.55) 0%, transparent 56%), linear-gradient(160deg, #022026 0%, #0F5C66 38%, #06313A 76%, #011418 100%)',
      };
    case 'crossover-midnight-obsidian':
      return {
        background:
          'radial-gradient(ellipse at 84% 14%, rgba(251, 191, 36, 0.6) 0%, rgba(120, 80, 10, 0.25) 36%, transparent 62%), radial-gradient(ellipse at 14% 42%, rgba(234, 179, 8, 0.28) 0%, transparent 54%), linear-gradient(165deg, #050507 0%, #141219 42%, #0A080C 76%, #020203 100%)',
      };
    case 'crossover-burgundy-wine':
      return {
        background:
          'repeating-linear-gradient(118deg, rgba(253, 224, 71, 0.11) 0px, rgba(253, 224, 71, 0.11) 20px, transparent 20px, transparent 58px), radial-gradient(ellipse at 84% 14%, rgba(250, 204, 21, 0.52) 0%, rgba(136, 19, 55, 0.32) 36%, transparent 62%), radial-gradient(ellipse at 14% 38%, rgba(159, 18, 57, 0.54) 0%, transparent 56%), linear-gradient(160deg, #240412 0%, #6D0F36 38%, #340619 76%, #120108 100%)',
      };
    default:
      return {
        background:
          'radial-gradient(circle at 50% 18%, #0E67E8 0%, #071B57 58%, #040D30 100%)',
      };
  }
}

export function isLightBackground(config: PosterEditorConfig): boolean {
  return (
    config.backgroundStyle === 'ivory-silver' ||
    config.backgroundStyle === 'light-sky' ||
    config.backgroundStyle === 'sky-prayer' ||
    config.backgroundStyle === 'warm-parchment' ||
    config.backgroundStyle === 'sunlit-thanksgiving' ||
    config.backgroundStyle === 'rose-blush' ||
    config.backgroundStyle === 'lavender-cloud'
  );
}

export interface PosterThemePalette {
  light: boolean;
  primaryDeep: string;
  primaryMid: string;
  primaryBright: string;
  accent: string;
  text: string;
  mutedText: string;
  borderTint: string;
  photoBackdrop: string;
  bannerGradient: string;
}

export function getThemePalette(config: PosterEditorConfig): PosterThemePalette {
  const light = isLightBackground(config);
  const accent = config.accentColor || (light ? '#0754C8' : '#F4C542');

  switch (config.backgroundStyle) {
    case 'emerald-chalkboard':
      return {
        light: false,
        primaryDeep: '#062822',
        primaryMid: '#0D4A3E',
        primaryBright: '#156B57',
        accent,
        text: config.primaryTextColor || '#FFFFFF',
        mutedText: '#D5EFE8',
        borderTint: '#9AD4C4',
        photoBackdrop: 'radial-gradient(circle at 50% 30%, #1C7C65 0%, #0D4A3E 65%, #062822 100%)',
        bannerGradient: 'linear-gradient(90deg, #062822 0%, #156B57 50%, #062822 100%)',
      };
    case 'imperial-burgundy':
      return {
        light: false,
        primaryDeep: '#310819',
        primaryMid: '#5B1131',
        primaryBright: '#881C4B',
        accent,
        text: config.primaryTextColor || '#FFFDF8',
        mutedText: '#F6D8E4',
        borderTint: '#E5B4C8',
        photoBackdrop: 'radial-gradient(circle at 50% 30%, #9E2457 0%, #5B1131 65%, #310819 100%)',
        bannerGradient: 'linear-gradient(90deg, #310819 0%, #881C4B 50%, #310819 100%)',
      };
    case 'teal-revival':
      return {
        light: false,
        primaryDeep: '#062D42',
        primaryMid: '#0B5C7A',
        primaryBright: '#0E7EA6',
        accent,
        text: config.primaryTextColor || '#FFFFFF',
        mutedText: '#D6EFF8',
        borderTint: '#9FD8EC',
        photoBackdrop: 'radial-gradient(circle at 50% 30%, #1496C4 0%, #0B5C7A 65%, #062D42 100%)',
        bannerGradient: 'linear-gradient(90deg, #062D42 0%, #0E7EA6 50%, #062D42 100%)',
      };
    case 'warm-parchment':
      return {
        light: true,
        primaryDeep: '#1E293B',
        primaryMid: '#071B57',
        primaryBright: '#B98924',
        accent: config.accentColor || '#B98924',
        text: config.primaryTextColor || '#1C1917',
        mutedText: '#44403C',
        borderTint: '#D6C7B2',
        photoBackdrop: 'radial-gradient(circle at 50% 30%, #FDFBF7 0%, #E7DCC8 72%, #C9B493 100%)',
        bannerGradient: 'linear-gradient(90deg, #1E293B 0%, #071B57 50%, #1E293B 100%)',
      };
    case 'sunlit-thanksgiving':
      return {
        light: true,
        primaryDeep: '#0B5340',
        primaryMid: '#15803D',
        primaryBright: '#EA580C',
        accent: config.accentColor || '#F59E0B',
        text: config.primaryTextColor || '#0D3B2E',
        mutedText: '#374151',
        borderTint: '#FBBF24',
        photoBackdrop: 'radial-gradient(circle at 50% 35%, #FEF3C7 0%, #FDE68A 68%, #F59E0B 100%)',
        bannerGradient: 'linear-gradient(90deg, #0D6E52 0%, #15803D 52%, #0F766E 100%)',
      };
    case 'violet-dawn':
      return {
        light: false,
        primaryDeep: '#160D34',
        primaryMid: '#4C1D95',
        primaryBright: '#7C3AED',
        accent,
        text: config.primaryTextColor || '#FFFFFF',
        mutedText: '#EDE9FE',
        borderTint: '#C4B5FD',
        photoBackdrop: 'radial-gradient(circle at 50% 30%, #8B5CF6 0%, #4C1D95 65%, #160D34 100%)',
        bannerGradient: 'linear-gradient(90deg, #2E1065 0%, #7C3AED 52%, #2E1065 100%)',
      };
    case 'rose-blush':
      return {
        light: true,
        primaryDeep: '#4C1D31',
        primaryMid: '#9D174D',
        primaryBright: '#BE185D',
        accent,
        text: config.primaryTextColor || '#4C1D31',
        mutedText: '#694355',
        borderTint: '#E8B4C7',
        photoBackdrop: 'radial-gradient(circle at 50% 30%, #FFF1F5 0%, #F7DCE6 72%, #DDA8BE 100%)',
        bannerGradient: 'linear-gradient(90deg, #701A3D 0%, #BE185D 52%, #701A3D 100%)',
      };
    case 'copper-sunset':
      return {
        light: false,
        primaryDeep: '#35140B',
        primaryMid: '#7C2D12',
        primaryBright: '#C2410C',
        accent,
        text: config.primaryTextColor || '#FFF8F0',
        mutedText: '#FCE7D5',
        borderTint: '#FDBA74',
        photoBackdrop: 'radial-gradient(circle at 50% 30%, #EA580C 0%, #9A3412 65%, #35140B 100%)',
        bannerGradient: 'linear-gradient(90deg, #7C2D12 0%, #C2410C 52%, #7C2D12 100%)',
      };
    case 'ocean-jade':
      return {
        light: false,
        primaryDeep: '#082F49',
        primaryMid: '#115E59',
        primaryBright: '#0F766E',
        accent,
        text: config.primaryTextColor || '#FFFFFF',
        mutedText: '#D6F5EE',
        borderTint: '#99E6D8',
        photoBackdrop: 'radial-gradient(circle at 50% 30%, #2DD4BF 0%, #0F766E 65%, #082F49 100%)',
        bannerGradient: 'linear-gradient(90deg, #082F49 0%, #0F766E 52%, #082F49 100%)',
      };
    case 'lavender-cloud':
      return {
        light: true,
        primaryDeep: '#32215E',
        primaryMid: '#5B3D96',
        primaryBright: '#7C3AED',
        accent,
        text: config.primaryTextColor || '#32215E',
        mutedText: '#51446E',
        borderTint: '#C9B8F2',
        photoBackdrop: 'radial-gradient(circle at 50% 30%, #FBF9FF 0%, #E9E1FF 72%, #C9B8F2 100%)',
        bannerGradient: 'linear-gradient(90deg, #3B216D 0%, #7C3AED 52%, #3B216D 100%)',
      };
    case 'crossover-fire':
      return {
        light: false,
        primaryDeep: '#210400',
        primaryMid: '#9A2500',
        primaryBright: '#EA580C',
        accent,
        text: config.primaryTextColor || '#FFFFFF',
        mutedText: '#FDE68A',
        borderTint: '#FACC15',
        photoBackdrop: 'radial-gradient(circle at 50% 30%, #EA580C 0%, #7C1E00 62%, #1C0400 100%)',
        bannerGradient: 'linear-gradient(90deg, #991B1B 0%, #EA580C 52%, #F59E0B 100%)',
      };
    case 'crossover-emerald':
      return {
        light: false,
        primaryDeep: '#01240C',
        primaryMid: '#055E1E',
        primaryBright: '#15803D',
        accent,
        text: config.primaryTextColor || '#FFFFFF',
        mutedText: '#FEF08A',
        borderTint: '#FACC15',
        photoBackdrop: 'radial-gradient(circle at 50% 30%, #15803D 0%, #055E1E 62%, #01240C 100%)',
        bannerGradient: 'linear-gradient(90deg, #023B12 0%, #15803D 55%, #023B12 100%)',
      };
    case 'crossover-royal-cobalt':
      return {
        light: false,
        primaryDeep: '#03123A',
        primaryMid: '#0B3A9E',
        primaryBright: '#2563EB',
        accent,
        text: config.primaryTextColor || '#FFFFFF',
        mutedText: '#DBEAFE',
        borderTint: '#FACC15',
        photoBackdrop: 'radial-gradient(circle at 50% 30%, #2563EB 0%, #0B3A9E 62%, #03123A 100%)',
        bannerGradient: 'linear-gradient(90deg, #062165 0%, #1D4ED8 55%, #062165 100%)',
      };
    case 'crossover-crimson-flame':
      return {
        light: false,
        primaryDeep: '#240208',
        primaryMid: '#991B1B',
        primaryBright: '#DC2626',
        accent,
        text: config.primaryTextColor || '#FFFFFF',
        mutedText: '#FED7AA',
        borderTint: '#FBBF24',
        photoBackdrop: 'radial-gradient(circle at 50% 30%, #DC2626 0%, #7F1D1D 62%, #240208 100%)',
        bannerGradient: 'linear-gradient(90deg, #450A0A 0%, #B91C1C 52%, #DC2626 100%)',
      };
    case 'crossover-purple-reign':
      return {
        light: false,
        primaryDeep: '#16052E',
        primaryMid: '#581C87',
        primaryBright: '#9333EA',
        accent,
        text: config.primaryTextColor || '#FFFFFF',
        mutedText: '#F3E8FF',
        borderTint: '#FACC15',
        photoBackdrop: 'radial-gradient(circle at 50% 30%, #9333EA 0%, #581C87 62%, #16052E 100%)',
        bannerGradient: 'linear-gradient(90deg, #2E1065 0%, #7E22CE 55%, #2E1065 100%)',
      };
    case 'crossover-teal-eclipse':
      return {
        light: false,
        primaryDeep: '#022026',
        primaryMid: '#0F5C66',
        primaryBright: '#0D9488',
        accent,
        text: config.primaryTextColor || '#FFFFFF',
        mutedText: '#CCFBF1',
        borderTint: '#FACC15',
        photoBackdrop: 'radial-gradient(circle at 50% 30%, #0D9488 0%, #0F5C66 62%, #022026 100%)',
        bannerGradient: 'linear-gradient(90deg, #06313A 0%, #0F766E 55%, #06313A 100%)',
      };
    case 'crossover-midnight-obsidian':
      return {
        light: false,
        primaryDeep: '#050507',
        primaryMid: '#1C1917',
        primaryBright: '#CA8A04',
        accent,
        text: config.primaryTextColor || '#FFFFFF',
        mutedText: '#FEF08A',
        borderTint: '#FACC15',
        photoBackdrop: 'radial-gradient(circle at 50% 30%, #44403C 0%, #1C1917 62%, #050507 100%)',
        bannerGradient: 'linear-gradient(90deg, #09090B 0%, #3F3F46 52%, #92400E 100%)',
      };
    case 'crossover-burgundy-wine':
      return {
        light: false,
        primaryDeep: '#240412',
        primaryMid: '#6D0F36',
        primaryBright: '#BE123C',
        accent,
        text: config.primaryTextColor || '#FFFFFF',
        mutedText: '#FFE4E6',
        borderTint: '#FACC15',
        photoBackdrop: 'radial-gradient(circle at 50% 30%, #BE123C 0%, #6D0F36 62%, #240412 100%)',
        bannerGradient: 'linear-gradient(90deg, #3B071C 0%, #9F1239 55%, #3B071C 100%)',
      };
    case 'ivory-silver':
    case 'light-sky':
    case 'sky-prayer':
      return {
        light: true,
        primaryDeep: '#06133D',
        primaryMid: '#071B57',
        primaryBright: '#0754C8',
        accent,
        text: config.primaryTextColor || '#06133D',
        mutedText: '#334155',
        borderTint: '#C5CEDB',
        photoBackdrop: 'radial-gradient(circle at 50% 30%, #EAF3FF 0%, #C5CEDB 72%, #94B8E8 100%)',
        bannerGradient: 'linear-gradient(90deg, #06133D 0%, #0754C8 50%, #06133D 100%)',
      };
    default:
      return {
        light: false,
        primaryDeep: '#06133D',
        primaryMid: '#071B57',
        primaryBright: '#0754C8',
        accent,
        text: config.primaryTextColor || '#FFFFFF',
        mutedText: '#DCE7F9',
        borderTint: '#C5CEDB',
        photoBackdrop: 'radial-gradient(circle at 50% 30%, #1565D8 0%, #071B57 65%, #040C2A 100%)',
        bannerGradient: 'linear-gradient(90deg, #06133D 0%, #0754C8 50%, #06133D 100%)',
      };
  }
}

export function getHeadlineStyleProps(config: PosterEditorConfig): React.CSSProperties {
  const hs = config.headlineStyle ?? 'classic';
  const ls =
    config.letterSpacingMode === 'tight'
      ? '-0.02em'
      : config.letterSpacingMode === 'wide'
      ? '0.1em'
      : undefined;

  if (hs === 'uppercase-impact') {
    return {
      textTransform: 'uppercase',
      letterSpacing: ls ?? '0.06em',
    };
  }
  if (hs === 'gold-foil') {
    return {
      color: '#F4C542',
      textShadow: '0 3px 16px rgba(244, 197, 66, 0.42), 0 2px 6px rgba(0,0,0,0.45)',
      ...(ls ? { letterSpacing: ls } : {}),
    };
  }
  return ls ? { letterSpacing: ls } : {};
}

export function computeScaledText(
  basePx: number,
  config: PosterEditorConfig,
  autoLayout: AutoLayoutResult,
  minPx = 18
): number {
  const readableMinimum = basePx >= 16 ? 20 : basePx >= 13 ? 16 : 13;
  const scaledPx = basePx * config.fontSizeScale * autoLayout.computedFontScale;
  const comfortablePx = basePx >= 13 && basePx <= 28 ? scaledPx * 1.1 : scaledPx;

  return Math.max(minPx, readableMinimum, Math.round(comfortablePx));
}

export function computeSabbathReadableText(
  basePx: number,
  config: PosterEditorConfig,
  autoLayout: AutoLayoutResult,
  minPx = 18
): number {
  const isBodyText = basePx >= 16 && basePx <= 24;
  const isSupportingText = basePx >= 13 && basePx < 16;
  const compactScreen = config.autoResizePage === false || autoLayout.compactMode;
  const readableMinimum = isBodyText
    ? compactScreen
      ? 20
      : 26
    : isSupportingText
      ? compactScreen
        ? 18
        : 20
      : minPx;
  const enlargedBase = basePx <= 24
    ? Math.round(basePx * (compactScreen ? 1.05 : 1.25))
    : basePx;

  return computeScaledText(
    enlargedBase,
    config,
    autoLayout,
    Math.max(minPx, readableMinimum)
  );
}
