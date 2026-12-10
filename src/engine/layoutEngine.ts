import type {
  AnyPosterFormData,
  AutoLayoutResult,
  LayoutWarning,
  PerformanceReportData,
  PosterCategory,
  PosterDimensions,
} from '../types';

export interface ComputedPerformanceMetrics {
  totalEngagement: number;
  avgViewsPerSession: number | null;
  avgLikesPerSession: number | null;
  avgCommentsPerSession: number | null;
  avgEngagementPerSession: number | null;
  engagementRatePercent: number | null;
}

export function computePerformanceMetrics(
  data: PerformanceReportData
): ComputedPerformanceMetrics {
  const views = typeof data.totalViews === 'number' ? data.totalViews : 0;
  const likes = typeof data.likes === 'number' ? data.likes : 0;
  const comments = typeof data.comments === 'number' ? data.comments : 0;
  const followers = typeof data.newFollowers === 'number' ? data.newFollowers : 0;
  const diamonds = typeof data.diamonds === 'number' ? data.diamonds : 0;
  const sessions = typeof data.numberOfSessions === 'number' ? data.numberOfSessions : 0;

  const totalEngagement = likes + comments + followers + diamonds;

  return {
    totalEngagement,
    avgViewsPerSession: sessions > 0 && data.totalViews !== '' ? Math.round(views / sessions) : null,
    avgLikesPerSession: sessions > 0 && data.likes !== '' ? Math.round(likes / sessions) : null,
    avgCommentsPerSession:
      sessions > 0 && data.comments !== '' ? Number((comments / sessions).toFixed(1)) : null,
    avgEngagementPerSession:
      sessions > 0 ? Math.round(totalEngagement / sessions) : null,
    engagementRatePercent:
      views > 0 ? Number(((totalEngagement / views) * 100).toFixed(1)) : null,
  };
}

function collectTextMetrics(
  category: PosterCategory,
  data: AnyPosterFormData
): {
  totalChars: number;
  itemCount: number;
  longestTitleOrName: number;
} {
  const rec = data as unknown as Record<string, unknown>;
  let totalChars = 0;
  let itemCount = 0;
  let longestTitleOrName = 0;

  const inspectValue = (val: unknown, key?: string) => {
    if (typeof val === 'string') {
      if (val.startsWith('data:')) return; // skip image data URLs
      totalChars += val.length;
      if (
        key &&
        (key.toLowerCase().includes('name') ||
          key.toLowerCase().includes('speaker') ||
          key.toLowerCase().includes('title') ||
          key.toLowerCase().includes('headline'))
      ) {
        if (val.length > longestTitleOrName) {
          longestTitleOrName = val.length;
        }
      }
    } else if (Array.isArray(val)) {
      itemCount += val.length;
      for (const item of val) {
        if (typeof item === 'string') {
          totalChars += item.length;
        } else if (item && typeof item === 'object') {
          for (const [k, v] of Object.entries(item as Record<string, unknown>)) {
            inspectValue(v, k);
          }
        }
      }
    }
  };

  for (const [k, v] of Object.entries(rec)) {
    inspectValue(v, k);
  }

  // Category-specific weight tuning
  if (category === 'sabbath_programme') {
    const prog = rec as { sections?: unknown[]; showSectionTimes?: boolean };
    itemCount = Math.max(itemCount, (prog.sections?.length ?? 0) * 1.2);
  }

  return { totalChars, itemCount, longestTitleOrName };
}

export function runAutoLayoutEngine(
  category: PosterCategory,
  formData: AnyPosterFormData,
  dimensions: PosterDimensions,
  currentTemplateId: string
): AutoLayoutResult {
  const { totalChars, itemCount, longestTitleOrName } = collectTextMetrics(category, formData);
  const warnings: LayoutWarning[] = [];

  // Aspect area capacity factor relative to 1080x1350 baseline
  const baselineArea = 1080 * 1350;
  const actualArea = Math.max(dimensions.width * dimensions.height, 400 * 400);
  const areaRatio = Math.min(1.35, Math.max(0.75, actualArea / baselineArea));

  // Normalize density (0 - 100)
  const charPressure = (totalChars / (900 * areaRatio)) * 55;
  const listPressure = (itemCount / (10 * areaRatio)) * 45;
  const densityScore = Math.min(100, Math.round(charPressure + listPressure));

  let computedFontScale = 1.0;
  let computedSpacingScale = 1.0;
  let headerScale = 1.0;
  let compactMode = false;

  if (longestTitleOrName > 34) {
    headerScale = Math.max(0.78, 1 - (longestTitleOrName - 34) * 0.008);
    warnings.push({
      severity: 'info',
      code: 'LONG_NAME',
      message: `Long heading or speaker name detected (${longestTitleOrName} characters).`,
      suggestion: 'Header typography automatically scaled down to prevent awkward wrapping.',
    });
  }

  if (densityScore > 58 || itemCount >= 7) {
    compactMode = true;
    computedFontScale = Math.max(0.82, 1 - (densityScore - 55) * 0.0045);
    computedSpacingScale = Math.max(0.74, 1 - (densityScore - 50) * 0.006);
  }

  if (itemCount >= 9) {
    warnings.push({
      severity: 'info',
      code: 'DENSE_LIST',
      message: `High number of schedule/list items (${Math.round(itemCount)} items).`,
      suggestion: 'Compact two-column or tightened spacing enabled while keeping text readable.',
    });
  }

  const suggestedTemplateIds: string[] = [];

  if (densityScore >= 86 || totalChars > 1350) {
    warnings.push({
      severity: 'warning',
      code: 'TEXT_OVERFLOW_RISK',
      message: 'Content volume is nearing the safe readability limit for this frame.',
      suggestion:
        category === 'sabbath_programme'
          ? 'Keep each programme poster at 1080×1920. Split very long schedules into Part 1 and Part 2 to preserve readable text.'
          : 'Try switching to WhatsApp Status (1080×1920) for extra vertical space, or shorten non-essential notes.',
    });
    warnings.push({
      severity: 'warning',
      code: 'MULTIPAGE_SUGGESTED',
      message: 'Consider splitting long programmes or announcements across 2 poster pages.',
      suggestion:
        'Duplicate this design and split Part 1 / Part 2 so every line remains large and clear.',
    });
    if (currentTemplateId !== 'tpl-week-of-prayer') {
      suggestedTemplateIds.push('tpl-week-of-prayer');
    }
    if (currentTemplateId !== 'tpl-sabbath-royal-gold') {
      suggestedTemplateIds.push('tpl-sabbath-royal-gold');
    }
  }

  return {
    computedFontScale: Number(computedFontScale.toFixed(3)),
    computedSpacingScale: Number(computedSpacingScale.toFixed(3)),
    compactMode,
    headerScale: Number(headerScale.toFixed(3)),
    densityScore,
    warnings,
    suggestedTemplateIds,
  };
}
