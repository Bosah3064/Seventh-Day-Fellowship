import type {
  DimensionPresetId,
  PosterCategory,
  PosterDimensions,
  PosterEditorConfig,
} from '../types';

export const BRAND_COLORS = {
  royalBlue: '#0754C8',
  deepNavy: '#071B57',
  midnightBlue: '#06133D',
  white: '#FFFFFF',
  silver: '#C5CEDB',
  lightBlue: '#EAF3FF',
  goldAccent: '#F4C542',
  emeraldDeep: '#0D4A3E',
  burgundyRoyal: '#5B1131',
  tealBroadcast: '#0B5C7A',
} as const;

export const DIMENSION_PRESETS: Record<DimensionPresetId, PosterDimensions> = {
  tiktok_live: {
    presetId: 'tiktok_live',
    label: 'TikTok Vertical (9:16)',
    width: 1080,
    height: 1920,
  },
  whatsapp_status: {
    presetId: 'whatsapp_status',
    label: 'WhatsApp Status (9:16)',
    width: 1080,
    height: 1920,
  },
  instagram_portrait: {
    presetId: 'instagram_portrait',
    label: 'Portrait Feed (4:5)',
    width: 1080,
    height: 1350,
  },
  square_post: {
    presetId: 'square_post',
    label: 'Square Post (1:1)',
    width: 1080,
    height: 1080,
  },
  landscape_hd: {
    presetId: 'landscape_hd',
    label: 'Landscape Display (16:9)',
    width: 1920,
    height: 1080,
  },
  custom: {
    presetId: 'custom',
    label: 'Custom Size',
    width: 1200,
    height: 1500,
  },
};

export interface CategoryMeta {
  id: PosterCategory;
  label: string;
  shortLabel: string;
  description: string;
  defaultDimensions: DimensionPresetId;
}

export const POSTER_CATEGORIES: CategoryMeta[] = [
  {
    id: 'sabbath_programme',
    label: 'Sabbath Programme',
    shortLabel: 'Sabbath Prog.',
    description: 'Full Sabbath worship order with Morning Manna, Lesson Study & Divine Service.',
    defaultDimensions: 'tiktok_live',
  },
  {
    id: 'divine_service',
    label: 'Divine Service Poster',
    shortLabel: 'Divine Service',
    description: 'Flagship Royal Blue & Silver sermon poster with speaker portrait and order of service.',
    defaultDimensions: 'tiktok_live',
  },
  {
    id: 'sabbath_announcements',
    label: 'Sabbath Announcements',
    shortLabel: 'Announcements',
    description: 'Icon-medallion church notices, prayer sessions, TikTok Live info & summaries.',
    defaultDimensions: 'tiktok_live',
  },
  {
    id: 'morning_manna',
    label: 'Morning Manna',
    shortLabel: 'Morning Manna',
    description: 'Daily devotional spotlight with theme, Bible quotation, and guest speaker.',
    defaultDimensions: 'tiktok_live',
  },
  {
    id: 'lesson_discussion',
    label: 'Lesson Discussion',
    shortLabel: 'Lesson Study',
    description: 'Sabbath School lesson study panel, moderator, daily leaders, and quiz.',
    defaultDimensions: 'tiktok_live',
  },
  {
    id: 'mission_reading',
    label: 'SDA Mission Reading',
    shortLabel: 'Mission Story',
    description: 'Structured multi-block Mission Reading story poster with presenter & offering callout.',
    defaultDimensions: 'tiktok_live',
  },
  {
    id: 'mentorship_meeting',
    label: 'Mentorship & Fellowship Meeting',
    shortLabel: 'Mentorship',
    description: 'Curved split meeting poster with facilitator portrait, theme banner & schedule bar.',
    defaultDimensions: 'tiktok_live',
  },
  {
    id: 'appreciation',
    label: 'Vote of Thanks & Appreciation',
    shortLabel: 'Appreciation',
    description: 'Silver laurel & parchment tribute honoring guest speakers, ministries & teams.',
    defaultDimensions: 'tiktok_live',
  },
  {
    id: 'week_of_prayer',
    label: 'Week of Prayer',
    shortLabel: 'Week of Prayer',
    description: 'Daily revival card or multi-day schedule with TikTok Live times & solo artists.',
    defaultDimensions: 'tiktok_live',
  },
  {
    id: 'performance_report',
    label: 'TikTok & Outreach Report',
    shortLabel: 'Performance',
    description: 'Verified TikTok Live views, followers, likes, diamonds & per-session averages.',
    defaultDimensions: 'tiktok_live',
  },
  {
    id: 'thanksgiving_support',
    label: 'Thanksgiving & Outreach',
    shortLabel: 'Thanksgiving',
    description: 'Bright Thanksgiving support drives, charity items, family targets & real community photos.',
    defaultDimensions: 'instagram_portrait',
  },
  {
    id: 'youth_social',
    label: 'Youth & Social Sunday',
    shortLabel: 'Youth & Social',
    description: 'Bright Youth Social Sunday posters, Q&A discussions, topic pills & fellowship photos.',
    defaultDimensions: 'instagram_portrait',
  },
  {
    id: 'crossover',
    label: 'Crossover & New Year',
    shortLabel: 'Crossover',
    description: 'Cross Over Night Service & Crossing Over With God posters with timezones, image nameplates & attending badges.',
    defaultDimensions: 'tiktok_live',
  },
  {
    id: 'custom',
    label: 'Custom Church Poster',
    shortLabel: 'Custom Poster',
    description: 'Flexible layout for church anniversaries, camp meetings & user-defined fields.',
    defaultDimensions: 'tiktok_live',
  },
];

export const DEFAULT_EDITOR_CONFIG: PosterEditorConfig = {
  fontFamily: 'jakarta',
  fontSizeScale: 1,
  textAlign: 'center',
  primaryTextColor: '#FFFFFF',
  accentColor: '#F4C542',
  backgroundStyle: 'royal-radiance',
  logoPlacement: 'top-center',
  logoScale: 1,
  logoShape: 'badge',
  logoOffsetX: 0,
  logoOffsetY: 0,
  logoColorMode: 'original',
  logoTintColor: '#F4C542',
  logoTransparentBg: false,
  logoUseVector: false,
  showLogo: true,
  showBrandTitleAfterLogo: true,
  headlineStyle: 'classic',
  speakerFraming: {
    zoom: 1,
    offsetX: 0,
    offsetY: 0,
    shape: 'circle',
    frameScale: 1,
    adaptiveSize: true,
    borderStyle: 'double',
  },
  visibleSections: {
    logo: true,
    header: true,
    theme: true,
    scripture: true,
    speaker: true,
    programme: true,
    platform: true,
    footer: true,
  },
  sectionOrder: ['header', 'theme', 'speaker', 'scripture', 'programme', 'platform', 'footer'],
  autoResizePage: true,
};

export function getPosterEditorConfigForFormat(
  category: PosterCategory,
  dimensions: PosterDimensions,
  config: PosterEditorConfig
): PosterEditorConfig {
  const isVerticalSocialCanvas =
    Math.abs(dimensions.width / dimensions.height - 9 / 16) < 0.01;
  return category === 'sabbath_programme' && isVerticalSocialCanvas
    ? { ...config, autoResizePage: true }
    : config;
}

export function normalizePosterDimensionsForCategory(
  category: PosterCategory,
  dimensions: PosterDimensions
): PosterDimensions {
  if (category !== 'sabbath_programme') return dimensions;
  return {
    ...DIMENSION_PRESETS.tiktok_live,
  };
}

export function createId(prefix = 'id'): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}_${Date.now().toString(36)}`;
}
