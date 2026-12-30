export type UserRole = 'ADMIN' | 'MEDIA_TEAM' | 'VIEWER';

export interface AppUser {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  department?: string;
  avatarUrl?: string;
  active: boolean;
  createdAt: string;
  lastLoginAt?: string;
}

export type PosterCategory =
  | 'sabbath_programme'
  | 'divine_service'
  | 'sabbath_announcements'
  | 'morning_manna'
  | 'lesson_discussion'
  | 'mission_reading'
  | 'mentorship_meeting'
  | 'appreciation'
  | 'week_of_prayer'
  | 'performance_report'
  | 'thanksgiving_support'
  | 'youth_social'
  | 'crossover'
  | 'custom';

export type TemplateCategory =
  | 'blue_silver_divine_service'
  | 'royal_gold_sabbath_programme'
  | 'white_blue_announcement'
  | 'speaker_appreciation'
  | 'morning_manna'
  | 'sabbath_school_programme'
  | 'lesson_discussion'
  | 'mission_reading'
  | 'mentorship_meeting'
  | 'week_of_prayer'
  | 'week_of_prayer_emerald'
  | 'church_anniversary'
  | 'camp_meeting'
  | 'social_media_appreciation'
  | 'performance_statistics';

export type DimensionPresetId =
  | 'tiktok_live'
  | 'whatsapp_status'
  | 'instagram_portrait'
  | 'square_post'
  | 'landscape_hd'
  | 'custom';

export interface PosterDimensions {
  presetId: DimensionPresetId;
  label: string;
  width: number;
  height: number;
}

export type CustomFieldPlacement = 'header-badge' | 'body-card' | 'footer-pill' | 'top' | 'bottom';

export interface CustomFieldItem {
  id: string;
  label: string;
  value: string;
  placement: CustomFieldPlacement;
  offsetX?: number;
  offsetY?: number;
}

export interface CustomSectionField {
  id: string;
  label: string;
  value: string;
}

export type CustomSectionPlacement = 'above-all' | 'body' | 'above-footer';

export interface CustomSectionItem {
  id: string;
  title: string;
  subtitle?: string;
  placement: CustomSectionPlacement;
  fields: CustomSectionField[];
  offsetX?: number;
  offsetY?: number;
}

export interface GuestSpeakerItem {
  id: string;
  name: string;
  roleOrChurch?: string;
  photo?: string;
  offsetX?: number;
  offsetY?: number;
}

export interface ProgrammeSectionItem {
  id: string;
  sectionTitle: string;
  programmeItem: string;
  personResponsible: string;
  description?: string;
  startTime?: string;
  endTime?: string;
  column?: 'left' | 'right';
  offsetX?: number;
  offsetY?: number;
  subItems?: string[];
  customFields?: CustomSectionField[];
}

export interface PosterBlockOffset {
  offsetX: number;
  offsetY: number;
}

export interface PosterCustomExtras {
  customFields?: CustomFieldItem[];
  customSections?: CustomSectionItem[];
  additionalGuests?: GuestSpeakerItem[];
  guestsLayout?: 'horizontal' | 'vertical';
  guestsPlacement?: 'default' | 'above-all' | 'above-footer';
  guestsOffsetX?: number;
  guestsOffsetY?: number;
  posterBlockOffsets?: Record<string, PosterBlockOffset>;
}

export interface SabbathProgrammeData extends PosterCustomExtras {
  programmeTitle: string;
  churchName: string;
  date: string;
  startingTime: string;
  endingTime: string;
  theme: string;
  bibleVerse: string;
  mainSpeaker: string;
  speakerPhoto?: string;
  worshipPlatform: string;
  programmeIntroduction: string;
  additionalNotes: string;
  showSectionTimes: boolean;
  sections: ProgrammeSectionItem[];
  customFields?: CustomFieldItem[];
  customSections?: CustomSectionItem[];
  additionalGuests?: GuestSpeakerItem[];
  guestsLayout?: 'horizontal' | 'vertical';
  guestsPlacement?: 'default' | 'above-all' | 'above-footer';
  guestsOffsetX?: number;
  guestsOffsetY?: number;
}

export interface DivineServiceItem {
  id: string;
  label: string;
  participant: string;
  songTitle?: string;
  time?: string;
}

export interface DivineServiceData extends PosterCustomExtras {
  title: string;
  churchName: string;
  date: string;
  time: string;
  mainSpeaker: string;
  speakerTitle?: string;
  speakerBio?: string;
  speakerPhoto?: string;
  keyBibleText: string;
  theme: string;
  mainBibleQuotation: string;
  hymnalNumber: string;
  worshipPlatform: string;
  items: DivineServiceItem[];
  featuredSongItemId?: string;
  customFields?: CustomFieldItem[];
  additionalGuests?: GuestSpeakerItem[];
  guestsLayout?: 'horizontal' | 'vertical';
}

export interface AnnouncementCardItem {
  id: string;
  title: string;
  description: string;
  photoOrIcon?: string;
  iconName?: string;
  date?: string;
  time?: string;
  statistics?: string;
}

export interface SabbathAnnouncementsData extends PosterCustomExtras {
  headerTitle: string;
  subtitle: string;
  date: string;
  churchName: string;
  worshipPlatform: string;
  cards: AnnouncementCardItem[];
  customFields?: CustomFieldItem[];
  additionalGuests?: GuestSpeakerItem[];
  guestsLayout?: 'horizontal' | 'vertical';
}

export interface MorningMannaData extends PosterCustomExtras {
  theme: string;
  dailyTopic: string;
  bibleReference: string;
  bibleQuotation: string;
  guestSpeaker: string;
  speakerPhoto?: string;
  churchOrOrganisation: string;
  date: string;
  time: string;
  platform: string;
  customFields?: CustomFieldItem[];
  additionalGuests?: GuestSpeakerItem[];
  guestsLayout?: 'horizontal' | 'vertical';
}

export interface PanelistItem {
  id: string;
  name: string;
  roleOrChurch?: string;
  photo?: string;
  photoCrop?: PosterImageCrop;
}

export interface PosterImageCrop {
  zoom: number;
  offsetX: number;
  offsetY: number;
  frameScale?: number;
}

export interface DailyLeaderItem {
  id: string;
  day: string;
  leader: string;
}

export interface LessonDiscussionData extends PosterCustomExtras {
  lessonNumber: string;
  lessonTitle: string;
  mainTopic: string;
  date: string;
  time: string;
  platform: string;
  introductionAndModerator: string;
  panelists: PanelistItem[];
  dailyDiscussionLeaders: DailyLeaderItem[];
  quizAndAnswersLeader: string;
  closingPrayer: string;
  customFields?: CustomFieldItem[];
  additionalGuests?: GuestSpeakerItem[];
  guestsLayout?: 'horizontal' | 'vertical';
}

export interface MissionStoryBlock {
  id: string;
  heading: string;
  body: string;
}

export interface MissionReadingData extends PosterCustomExtras {
  seriesLabel: string;
  storyTitle: string;
  date: string;
  divisionOrAgeGroup: string;
  country: string;
  presenter: string;
  subtitleBanner: string;
  greetingLine: string;
  blocks: MissionStoryBlock[];
  bibleVerse: string;
  offeringNote: string;
  closingBlessing: string;
  customFields?: CustomFieldItem[];
  additionalGuests?: GuestSpeakerItem[];
  guestsLayout?: 'horizontal' | 'vertical';
}

export interface MentorshipMeetingData extends PosterCustomExtras {
  programTitle: string;
  meetingSubtitle: string;
  theme: string;
  subTheme: string;
  date: string;
  time: string;
  facilitator: string;
  facilitatorPhoto?: string;
  greetingTitle: string;
  messageBody: string;
  reachOutNote: string;
  closingCallout: string;
  platform: string;
  customFields?: CustomFieldItem[];
  additionalGuests?: GuestSpeakerItem[];
  guestsLayout?: 'horizontal' | 'vertical';
}

export interface AppreciationData extends PosterCustomExtras {
  appreciationTitle: string;
  recipientName: string;
  recipientPhoto?: string;
  eventName: string;
  appreciationMessage: string;
  achievements: string[];
  bibleVerse: string;
  date: string;
  churchName: string;
  customFields?: CustomFieldItem[];
  additionalGuests?: GuestSpeakerItem[];
  guestsLayout?: 'horizontal' | 'vertical';
}

export interface DailyPrayerScheduleItem {
  id: string;
  dayLabel: string;
  topic: string;
  speaker: string;
  time?: string;
}

export interface WeekOfPrayerData extends PosterCustomExtras {
  eventTitle: string;
  dayLabel?: string;
  theme: string;
  keyText?: string;
  themeSong?: string;
  leadersOnDuty?: string;
  soloArtists?: string;
  startDate: string;
  endDate: string;
  platform: string;
  guestSpeakers: string[];
  speakerPhoto?: string;
  dailyProgramme: DailyPrayerScheduleItem[];
  attendance: number | '';
  views: number | '';
  newFollowers: number | '';
  comments: number | '';
  likes: number | '';
  diamonds: number | '';
  appreciationMessage: string;
  customFields?: CustomFieldItem[];
  additionalGuests?: GuestSpeakerItem[];
  guestsLayout?: 'horizontal' | 'vertical';
}

export interface PerformanceReportData extends PosterCustomExtras {
  reportTitle: string;
  periodLabel: string;
  eventDates: string;
  guestSpeakers: string[];
  totalViews: number | '';
  newFollowers: number | '';
  comments: number | '';
  likes: number | '';
  diamonds: number | '';
  numberOfSessions: number | '';
  highlightsNote: string;
  customFields?: CustomFieldItem[];
  additionalGuests?: GuestSpeakerItem[];
  guestsLayout?: 'horizontal' | 'vertical';
}

export interface DonationSupportItem {
  id: string;
  name: string;
  description: string;
  photo?: string;
}

export interface CrossoverTimezoneItem {
  id: string;
  label: string;
  value: string;
  side?: 'left' | 'right';
}

export interface CrossoverProgramScheduleItem {
  id: string;
  time: string;
  title: string;
  icon?: 'music' | 'book' | 'prayer' | 'mic' | 'party' | 'star';
}

export interface PosterGalleryImage {
  id: string;
  url: string;
  caption?: string;
  role?: string;
}

export interface CustomPosterData extends PosterCustomExtras {
  headline: string;
  subheadline: string;
  date: string;
  time: string;
  venueOrPlatform: string;
  bodyText: string;
  bibleVerse: string;
  featuredSpeaker: string;
  speakerPhoto?: string;
  panelists?: PanelistItem[];
  highlights: string[];
  supportItems?: DonationSupportItem[];
  footerNote: string;
  customFields?: CustomFieldItem[];
  additionalGuests?: GuestSpeakerItem[];
  guestsLayout?: 'horizontal' | 'vertical';
  // Crossover & enhanced poster fields (all optional for full backward compatibility)
  churchDisplayName?: string;
  eyebrowText?: string;
  headlineLine1?: string;
  headlineLine2?: string;
  headlineLine3?: string;
  headlineScript?: string;
  speakerSubtitle?: string;
  timeZoneBadge?: string;
  showTimezones?: boolean;
  timezoneBoxTitle?: string;
  timezoneRightTitle?: string;
  timezoneRows?: CrossoverTimezoneItem[];
  showClockGraphic?: boolean;
  showVenueIcon?: 'tiktok' | 'video' | 'pin' | 'none';
  imageName?: string;
  imageRoleLabel?: string;
  showPhotoNameplate?: boolean;
  showAttendingBadge?: boolean;
  attendingBadgeText?: string;
  showHostCircle?: boolean;
  hostPhoto?: string;
  hostName?: string;
  hostLabel?: string;
  hostHandle?: string;
  hostCircleSize?: number;
  hostCircleWidth?: number;
  hostCircleHeight?: number;
  hostCircleX?: number;
  hostCircleY?: number;
  hostPhotoZoom?: number;
  hostPhotoOffsetX?: number;
  hostPhotoOffsetY?: number;
  hostPhotoUnclipped?: boolean;
  hostCirclePosition?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left';
  galleryImages?: PosterGalleryImage[];
  // Crossover Program Schedule fields (all optional for backward compatibility)
  programYears?: string;
  themeLabel?: string;
  scriptureLabel?: string;
  scriptureRef?: string;
  showCalendarCards?: boolean;
  calendarLeftYear?: string;
  calendarLeftText?: string;
  calendarRightYear?: string;
  calendarRightText?: string;
  programScheduleTitle?: string;
  programScheduleRows?: CrossoverProgramScheduleItem[];
  showOpenBibleGraphic?: boolean;
  welcomeBannerText?: string;
  programHeroArt?: 'cross-dove' | 'sunrise-rays' | 'flame-cross' | 'none';
}

export type CategoryFormDataMap = {
  sabbath_programme: SabbathProgrammeData;
  divine_service: DivineServiceData;
  sabbath_announcements: SabbathAnnouncementsData;
  morning_manna: MorningMannaData;
  lesson_discussion: LessonDiscussionData;
  mission_reading: MissionReadingData;
  mentorship_meeting: MentorshipMeetingData;
  appreciation: AppreciationData;
  week_of_prayer: WeekOfPrayerData;
  performance_report: PerformanceReportData;
  thanksgiving_support: CustomPosterData;
  youth_social: CustomPosterData;
  crossover: CustomPosterData;
  custom: CustomPosterData;
};

export type AnyPosterFormData = CategoryFormDataMap[PosterCategory];

export type FontFamilyOption =
  | 'cinzel'
  | 'playfair'
  | 'jakarta'
  | 'cormorant'
  | 'montserrat'
  | 'outfit';
export type TextAlignOption = 'left' | 'center' | 'right';
export type LogoPlacementOption = 'top-left' | 'top-center' | 'top-right' | 'bottom-center';
export type BackgroundStyleOption =
  | 'royal-radiance'
  | 'deep-sanctuary'
  | 'navy-gold'
  | 'sky-prayer'
  | 'emerald-chalkboard'
  | 'imperial-burgundy'
  | 'teal-revival'
  | 'ivory-silver'
  | 'light-sky'
  | 'warm-parchment'
  | 'sunlit-thanksgiving'
  | 'violet-dawn'
  | 'rose-blush'
  | 'copper-sunset'
  | 'ocean-jade'
  | 'lavender-cloud'
  | 'crossover-fire'
  | 'crossover-emerald'
  | 'crossover-royal-cobalt'
  | 'crossover-crimson-flame'
  | 'crossover-purple-reign'
  | 'crossover-teal-eclipse'
  | 'crossover-midnight-obsidian'
  | 'crossover-burgundy-wine'
  | 'custom-image';

export type ImageFrameShape =
  | 'free'
  | 'circle'
  | 'portrait'
  | 'rounded'
  | 'soft-square'
  | 'hexagon'
  | 'banner-cutout';

export type ImageFrameBorderStyle =
  | 'solid'
  | 'double'
  | 'glow'
  | 'gold-crown'
  | 'glass-pedestal'
  | 'seamless-cutout';

export interface ImageFraming {
  zoom: number;
  offsetX: number;
  offsetY: number;
  shape: ImageFrameShape;
  frameScale?: number;
  widthScale?: number;
  heightScale?: number;
  frameX?: number;
  frameY?: number;
  unclipped?: boolean;
  stretchImage?: boolean;
  adaptiveSize?: boolean;
  borderStyle?: ImageFrameBorderStyle;
}

export type LogoColorMode = 'original' | 'auto-theme' | 'custom';

export interface PosterEditorConfig {
  fontFamily: FontFamilyOption;
  fontSizeScale: number;
  textAlign: TextAlignOption;
  primaryTextColor: string;
  accentColor: string;
  backgroundStyle: BackgroundStyleOption;
  customBackgroundUrl?: string;
  logoPlacement: LogoPlacementOption;
  logoScale: number;
  logoShape?: 'badge' | 'circle' | 'square';
  logoOffsetX?: number;
  logoOffsetY?: number;
  logoColorMode?: LogoColorMode;
  logoTintColor?: string;
  logoTransparentBg?: boolean;
  logoUseVector?: boolean;
  showLogo: boolean;
  showBrandTitleAfterLogo?: boolean;
  headlineStyle?: 'classic' | 'uppercase-impact' | 'gold-foil';
  letterSpacingMode?: 'tight' | 'normal' | 'wide';
  bgOverlayOpacity?: number;
  speakerFraming: ImageFraming;
  visibleSections: Record<string, boolean>;
  sectionOrder: string[];
  customLogoOverrideUrl?: string;
  autoResizePage?: boolean;
}

export type PosterLayoutVariant =
  | 'divine-arch-silver'
  | 'sabbath-royal-gold'
  | 'sabbath-advanced-executive'
  | 'sabbath-three-session'
  | 'sabbath-cathedral-columns'
  | 'sabbath-modern-bulletin'
  | 'sabbath-timeline-ladder'
  | 'sabbath-mosaic-dashboard'
  | 'lesson-timeline-study'
  | 'lesson-spotlight-cards'
  | 'prayer-altar-rays'
  | 'announcement-bento-board'
  | 'music-sabbath-symphony'
  | 'announcement-grid-ivory'
  | 'appreciation-honor-seal'
  | 'morning-manna-sunrise'
  | 'sabbath-school-ribbon'
  | 'lesson-panel-cards'
  | 'mission-reading-editorial'
  | 'mentorship-curved-split'
  | 'week-of-prayer-timeline'
  | 'week-prayer-chalkboard'
  | 'anniversary-crest'
  | 'camp-meeting-banner'
  | 'social-gratitude-spotlight'
  | 'performance-metrics-board'
  | 'tiktok-live-neon'
  | 'ig-editorial-quote'
  | 'youth-vespers-split'
  | 'youth-panel-spotlight'
  | 'youth-panel-neon'
  | 'youth-panel-ivory'
  | 'youth-panel-emerald'
  | 'choir-worship-spotlight'
  | 'prayer-fasting-vigil'
  | 'celebration-homecoming-crest'
  | 'modern-split-editorial'
  | 'glassmorphic-sanctuary'
  | 'editorial-serif-magazine'
  | 'bold-typographic-poster'
  | 'widescreen-broadcast-cover'
  | 'thanksgiving-blessings'
  | 'thanksgiving-harvest-gold'
  | 'social-sunday-youth'
  | 'youth-connect-mosaic'
  | 'speaker-solo-flier'
  | 'tiktok-stage-spotlight'
  | 'crossover-night-service'
  | 'crossover-with-god'
  | 'crossover-night-host'
  | 'crossover-god-host'
  | 'manna-crossover-luxe'
  | 'solo-crossover-luxe'
  | 'crossover-program-schedule'
  | 'luxury-spotlight'
  | 'luxury-bento'
  | 'luxury-timeline';

export interface PosterTemplate {
  id: string;
  name: string;
  category: PosterCategory;
  templateCategory: TemplateCategory;
  layoutVariant: PosterLayoutVariant;
  description: string;
  recommendedDimensions: DimensionPresetId;
  accentSwatch: string;
  surfaceSwatch: string;
  defaultConfig: PosterEditorConfig;
  isApproved: boolean;
  isSample?: boolean;
  tags: string[];
}

export interface PosterDesign {
  id: string;
  title: string;
  category: PosterCategory;
  templateId: string;
  dimensions: PosterDimensions;
  formData: AnyPosterFormData;
  editorConfig: PosterEditorConfig;
  status: 'draft' | 'final' | 'approved';
  createdBy: string;
  createdByName: string;
  createdAt: string;
  updatedAt: string;
  publicShareEnabled: boolean;
  publicShareSlug?: string;
  isSample?: boolean;
}

export type MediaCategory =
  | 'church_logo'
  | 'speaker_photo'
  | 'church_photo'
  | 'background_image'
  | 'event_image'
  | 'decorative_element';

export interface MediaItem {
  id: string;
  name: string;
  category: MediaCategory;
  url: string;
  mimeType: string;
  sizeBytes: number;
  uploadedBy: string;
  uploadedAt: string;
  isSample?: boolean;
}

export interface ChurchSettings {
  churchName: string;
  tagline: string;
  officialLogoUrl: string;
  primaryPlatform: string;
  websiteOrHandle: string;
  contactEmail: string;
  allowPublicShareLinks: boolean;
  defaultWorshipTime: string;
  updatedAt: string;
}

export interface ActivityLogItem {
  id: string;
  action: string;
  targetTitle: string;
  actorName: string;
  actorRole: UserRole;
  timestamp: string;
  category?: PosterCategory;
}

export interface LayoutWarning {
  severity: 'info' | 'warning';
  code: 'LONG_NAME' | 'DENSE_LIST' | 'TEXT_OVERFLOW_RISK' | 'MULTIPAGE_SUGGESTED';
  message: string;
  suggestion: string;
}

export interface AutoLayoutResult {
  computedFontScale: number;
  computedSpacingScale: number;
  compactMode: boolean;
  headerScale: number;
  densityScore: number;
  warnings: LayoutWarning[];
  suggestedTemplateIds: string[];
}

export type NavSection =
  | 'dashboard'
  | 'studio'
  | 'templates'
  | 'programmes'
  | 'announcements'
  | 'appreciation_reports'
  | 'saved_designs'
  | 'media'
  | 'countdown'
  | 'users'
  | 'settings';
