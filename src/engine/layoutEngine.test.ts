import { describe, expect, it } from 'vitest';
import {
  DEFAULT_EDITOR_CONFIG,
  DIMENSION_PRESETS,
  getPosterEditorConfigForFormat,
  POSTER_CATEGORIES,
} from '../data/constants';
import { SAMPLE_CATEGORY_DATA } from '../data/sampleData';
import { INITIAL_TEMPLATES } from '../data/templates';
import { getPermissions } from '../services/authService';
import type { AppUser, PerformanceReportData, PosterDesign, SabbathProgrammeData } from '../types';
import { computePerformanceMetrics, runAutoLayoutEngine } from './layoutEngine';
import {
  computeAdaptivePhotoSize,
  computeSabbathReadableText,
  computeScaledText,
  normalizeCategoryContent,
} from '../components/studio/PosterContentBlocks';

describe('Automatic Layout Engine', () => {
  it('keeps schedule text readable when dense content triggers compact scaling', () => {
    const autoLayout = runAutoLayoutEngine(
      'sabbath_programme',
      SAMPLE_CATEGORY_DATA.sabbath_programme,
      DIMENSION_PRESETS.tiktok_live,
      'tpl-sabbath-royal-gold'
    );

    expect(autoLayout.compactMode).toBe(true);
    expect(computeScaledText(16, DEFAULT_EDITOR_CONFIG, autoLayout, 12)).toBeGreaterThanOrEqual(20);
    expect(computeScaledText(12, DEFAULT_EDITOR_CONFIG, autoLayout, 10)).toBeGreaterThanOrEqual(13);
    expect(
      computeSabbathReadableText(16, DEFAULT_EDITOR_CONFIG, autoLayout, 12)
    ).toBeGreaterThanOrEqual(20);
  });

  it('keeps Sabbath social posters on a fixed 9:16 canvas', () => {
    const config = getPosterEditorConfigForFormat(
      'sabbath_programme',
      DIMENSION_PRESETS.tiktok_live,
      DEFAULT_EDITOR_CONFIG
    );

    expect(config.autoResizePage).toBe(false);
    expect(
      getPosterEditorConfigForFormat(
        'divine_service',
        DIMENSION_PRESETS.tiktok_live,
        DEFAULT_EDITOR_CONFIG
      ).autoResizePage
    ).toBe(true);
  });

  it('preserves Sabbath section identifiers and drag offsets in poster rows', () => {
    const data: SabbathProgrammeData = {
      ...SAMPLE_CATEGORY_DATA.sabbath_programme,
      sections: SAMPLE_CATEGORY_DATA.sabbath_programme.sections.map((section, index) => ({
        ...section,
        offsetX: index * 12,
        offsetY: index * -8,
      })),
      posterBlockOffsets: {
        'section-programme': { offsetX: 24, offsetY: -18 },
      },
    };
    const content = normalizeCategoryContent(
      'sabbath_programme',
      data,
      'Seventh Day Fellowship'
    );

    expect(content.scheduleRows[0]).toMatchObject({
      id: data.sections[0].id,
      offsetX: 0,
      offsetY: 0,
    });
    expect(content.scheduleRows[1]).toMatchObject({
      id: data.sections[1].id,
      offsetX: 12,
      offsetY: -8,
    });
    expect(content.posterBlockOffsets['section-programme']).toEqual({
      offsetX: 24,
      offsetY: -18,
    });
  });

  it('keeps uploaded youth panelist portraits in the specialty poster content', () => {
    const data = {
      ...SAMPLE_CATEGORY_DATA.youth_social,
      panelists: [
        {
          id: 'moderator',
          name: 'Simon',
          roleOrChurch: 'Moderator',
          photo: 'https://example.test/moderator.jpg',
        },
      ],
    };
    const content = normalizeCategoryContent(
      'youth_social',
      data,
      'Seventh Day Fellowship'
    );

    expect(content.scheduleRows).toMatchObject([
      {
        id: 'moderator',
        title: 'Simon',
        assignee: 'Moderator',
        photo: 'https://example.test/moderator.jpg',
      },
    ]);
    expect(
      INITIAL_TEMPLATES.filter((template) => template.id.startsWith('tpl-youth-social-tuesday-'))
        .map((template) => template.layoutVariant)
    ).toEqual([
      'youth-panel-spotlight',
      'youth-panel-neon',
      'youth-panel-ivory',
      'youth-panel-emerald',
    ]);
  });

  it('handles normal divine service content without overflow warnings', () => {
    const result = runAutoLayoutEngine(
      'divine_service',
      SAMPLE_CATEGORY_DATA.divine_service,
      DIMENSION_PRESETS.instagram_portrait,
      'tpl-divine-blue-silver'
    );
    expect(result.densityScore).toBeGreaterThan(0);
    expect(result.computedFontScale).toBeGreaterThanOrEqual(0.78);
    expect(result.computedFontScale).toBeLessThanOrEqual(1);
  });

  it('detects long names and adjusts headerScale without truncating data', () => {
    const longSpeakerData: SabbathProgrammeData = {
      ...SAMPLE_CATEGORY_DATA.sabbath_programme,
      mainSpeaker:
        'Pastor Dr. Bartholomew Ebenezer-Christopher Montgomery III of Central Mission',
    };
    const result = runAutoLayoutEngine(
      'sabbath_programme',
      longSpeakerData,
      DIMENSION_PRESETS.square_post,
      'tpl-sabbath-royal-gold'
    );
    expect(result.headerScale).toBeLessThan(1);
    expect(result.warnings.some((w) => w.code === 'LONG_NAME')).toBe(true);
  });

  it('flags overflow risk and multipage suggestions for ultra-dense schedules', () => {
    const denseProgramme: SabbathProgrammeData = {
      ...SAMPLE_CATEGORY_DATA.sabbath_programme,
      sections: Array.from({ length: 14 }, (_, i) => ({
        id: `sec_${i}`,
        sectionTitle: `Extended Programme Segment Number ${i + 1}`,
        programmeItem:
          'Combined Sanctuary Choir Anthem, Scripture Exposition, and Congregational Testimonies',
        personResponsible: 'Assigned Ministry Coordinator & Elders',
        description: 'Full liturgical notes and platform coordination details included.',
        startTime: '09:00 AM',
        endTime: '09:30 AM',
      })),
    };
    const result = runAutoLayoutEngine(
      'sabbath_programme',
      denseProgramme,
      DIMENSION_PRESETS.square_post,
      'tpl-sabbath-royal-gold'
    );
    expect(result.compactMode).toBe(true);
    expect(result.warnings.some((w) => w.code === 'TEXT_OVERFLOW_RISK')).toBe(true);
    expect(result.warnings.some((w) => w.code === 'MULTIPAGE_SUGGESTED')).toBe(true);
    expect(result.suggestedTemplateIds.length).toBeGreaterThan(0);
  });
});

describe('Performance Report Calculations', () => {
  it('computes accurate totals and averages without inventing missing values', () => {
    const partialData: PerformanceReportData = {
      reportTitle: 'Test Report',
      periodLabel: 'Week 1',
      eventDates: 'Dec 1 - Dec 7',
      guestSpeakers: ['Pastor David'],
      totalViews: 1000,
      newFollowers: 50,
      comments: 40,
      likes: 210,
      diamonds: '',
      numberOfSessions: 5,
      highlightsNote: '',
    };
    const metrics = computePerformanceMetrics(partialData);
    expect(metrics.totalEngagement).toBe(300); // 50 + 40 + 210 + 0
    expect(metrics.avgViewsPerSession).toBe(200);
    expect(metrics.avgLikesPerSession).toBe(42);
    expect(metrics.avgCommentsPerSession).toBe(8);
    expect(metrics.engagementRatePercent).toBe(30);
  });

  it('returns null averages when sessions are omitted', () => {
    const emptySessions: PerformanceReportData = {
      ...SAMPLE_CATEGORY_DATA.performance_report,
      numberOfSessions: '',
      totalViews: '',
    };
    const metrics = computePerformanceMetrics(emptySessions);
    expect(metrics.avgViewsPerSession).toBeNull();
    expect(metrics.engagementRatePercent).toBeNull();
  });
});

describe('Templates & RBAC Security', () => {
  it('includes a luxury template for every poster category', () => {
    const luxuryTemplates = INITIAL_TEMPLATES.filter((template) =>
      template.tags.includes('Luxe Collection')
    );

    expect(luxuryTemplates).toHaveLength(26);
    expect(new Set(luxuryTemplates.map((template) => template.category)).size).toBe(
      POSTER_CATEGORIES.length
    );
    expect(INITIAL_TEMPLATES.length).toBeGreaterThanOrEqual(112);
  });

  it('keeps Divine Service song titles editable and separate from the performer', () => {
    const data = {
      ...SAMPLE_CATEGORY_DATA.divine_service,
      featuredSongItemId: 'song',
      items: [
        {
          id: 'song',
          label: 'Special Item',
          songTitle: 'A New Song',
          participant: 'Music Team',
        },
      ],
    };

    const content = normalizeCategoryContent('divine_service', data, 'Seventh Day Fellowship');

    expect(content.scheduleRows[0]).toMatchObject({
      id: 'song',
      title: 'Special Song',
      subtitle: 'A New Song',
      assignee: 'Music Team',
    });
    expect(content.featuredSongItemId).toBe('song');
    expect(content.platform).toBe(data.worshipPlatform);
    expect(content.footerNote).toBe(data.hymnalNumber);
  });

  it('renders Thanksgiving support items as editable photo cards', () => {
    const data = {
      ...SAMPLE_CATEGORY_DATA.thanksgiving_support,
      supportItems: [
        {
          id: 'rice',
          name: 'Rice',
          description: 'Family food packs',
          photo: 'data:image/png;base64,photo',
        },
      ],
    };

    const content = normalizeCategoryContent(
      'thanksgiving_support',
      data,
      'Seventh Day Fellowship'
    );

    expect(content.cards).toMatchObject([
      { title: 'Rice', description: 'Family food packs', photo: 'data:image/png;base64,photo' },
    ]);
  });

  it('passes editable pastor titles and biographies into Divine Service posters', () => {
    const data = {
      ...SAMPLE_CATEGORY_DATA.divine_service,
      speakerTitle: 'Guest Pastor',
      speakerBio: 'A short ministry introduction.',
    };

    const content = normalizeCategoryContent('divine_service', data, 'Seventh Day Fellowship');

    expect(content.speakerRole).toBe('Guest Pastor');
    expect(content.introText).toBe('A short ministry introduction.');
  });

  it('provides a multi-color template catalog with distinct layout variants', () => {
    expect(INITIAL_TEMPLATES.length).toBeGreaterThanOrEqual(100);
    const ids = new Set(INITIAL_TEMPLATES.map((t) => t.id));
    expect(ids.size).toBe(INITIAL_TEMPLATES.length);
    const variants = new Set(INITIAL_TEMPLATES.map((t) => t.layoutVariant));
    expect(variants.size).toBeGreaterThanOrEqual(21);
  });

  it('supports Mission Reading, Mentorship Meeting, custom fields, and additional guests in auto-layout', () => {
    const missionRes = runAutoLayoutEngine(
      'mission_reading',
      {
        ...SAMPLE_CATEGORY_DATA.mission_reading,
        customFields: [
          { id: 'c1', label: 'Offerings', value: 'Thirteenth Sabbath', placement: 'footer-pill' },
        ],
        additionalGuests: [
          { id: 'g1', name: 'Pr. Simon Munyao', roleOrChurch: 'Kigali English Church' },
        ],
      } as typeof SAMPLE_CATEGORY_DATA.mission_reading & { additionalGuests: Array<{ id: string; name: string; roleOrChurch?: string }> },
      DIMENSION_PRESETS.tiktok_live,
      'tpl-mission-reading'
    );
    expect(missionRes.densityScore).toBeGreaterThan(0);

    const mentorRes = runAutoLayoutEngine(
      'mentorship_meeting',
      SAMPLE_CATEGORY_DATA.mentorship_meeting,
      DIMENSION_PRESETS.whatsapp_status,
      'tpl-mentorship-meeting'
    );
    expect(mentorRes.computedFontScale).toBeGreaterThanOrEqual(0.78);
  });

  it('enforces strict role permissions for ADMIN, MEDIA_TEAM, and VIEWER', () => {
    const admin: AppUser = {
      uid: 'u1',
      email: 'a@sdf.org',
      displayName: 'Admin',
      role: 'ADMIN',
      active: true,
      createdAt: '',
    };
    const media: AppUser = { ...admin, uid: 'u2', role: 'MEDIA_TEAM' };
    const viewer: AppUser = { ...admin, uid: 'u3', role: 'VIEWER' };

    const ownDesign = { createdBy: 'u2' } as PosterDesign;
    const otherDesign = { createdBy: 'u1' } as PosterDesign;

    const pAdmin = getPermissions(admin);
    const pMedia = getPermissions(media);
    const pViewer = getPermissions(viewer);

    expect(pAdmin.canManageUsers).toBe(true);
    expect(pAdmin.canEditDesign(ownDesign)).toBe(true);

    expect(pMedia.canCreatePoster).toBe(true);
    expect(pMedia.canManageUsers).toBe(false);
    expect(pMedia.canEditDesign(ownDesign)).toBe(true);
    expect(pMedia.canEditDesign(otherDesign)).toBe(false);

    expect(pViewer.canCreatePoster).toBe(false);
    expect(pViewer.canEditDesign(ownDesign)).toBe(false);
    expect(pViewer.canManageMedia).toBe(false);
  });

  it('adaptively enlarges image circle when canvas has generous space and respects frameScale', () => {
    const lowDensity = {
      computedFontScale: 1,
      computedSpacingScale: 1,
      compactMode: false,
      headerScale: 1,
      densityScore: 22,
      warnings: [],
      suggestedTemplateIds: [],
    };
    const highDensity = { ...lowDensity, densityScore: 84 };

    const bigCircle = computeAdaptivePhotoSize(
      320,
      { zoom: 1, offsetX: 0, offsetY: 0, shape: 'circle', frameScale: 1.2, adaptiveSize: true },
      lowDensity,
      DIMENSION_PRESETS.tiktok_live
    );
    const compactCircle = computeAdaptivePhotoSize(
      320,
      { zoom: 1, offsetX: 0, offsetY: 0, shape: 'circle', frameScale: 1, adaptiveSize: true },
      highDensity,
      DIMENSION_PRESETS.tiktok_live
    );
    expect(bigCircle).toBeGreaterThan(380);
    expect(compactCircle).toBeLessThan(320);
  });
});
