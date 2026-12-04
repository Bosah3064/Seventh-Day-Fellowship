import type * as React from 'react';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  Award,
  BarChart3,
  BookOpen,
  CalendarDays,
  Clock,
  FileText,
  Flame,
  FolderHeart,
  Heart,
  Layers,
  LayoutTemplate,
  Megaphone,
  Palette,
  Sparkles,
  Sun,
  Users,
} from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { POSTER_CATEGORIES } from '../../data/constants';
import type { PosterCategory } from '../../types';
import { BrandLogo, SampleBadge, StatusBadge } from '../common/UI';

interface QuickActionDef {
  id: string;
  label: string;
  subtitle: string;
  category: PosterCategory;
  templateId?: string;
  icon: React.ComponentType<{ className?: string }>;
}

const QUICK_ACTIONS: QuickActionDef[] = [
  {
    id: 'qa_1',
    label: 'Combined Sabbath Programme',
    subtitle: 'Morning Manna to Divine Service',
    category: 'sabbath_programme',
    templateId: 'tpl-sabbath-royal-gold',
    icon: CalendarDays,
  },
  {
    id: 'qa_2',
    label: 'Create Divine Service Poster',
    subtitle: 'Royal Blue & Silver sermon flyer',
    category: 'divine_service',
    templateId: 'tpl-divine-blue-silver',
    icon: Sparkles,
  },
  {
    id: 'qa_3',
    label: 'Create Sabbath Announcement',
    subtitle: 'Icon medallions & TikTok updates',
    category: 'sabbath_announcements',
    templateId: 'tpl-announcement-white-blue',
    icon: Megaphone,
  },
  {
    id: 'qa_mission',
    label: 'Create Mission Reading',
    subtitle: 'Editorial story & offering card',
    category: 'mission_reading',
    templateId: 'tpl-mission-reading',
    icon: BookOpen,
  },
  {
    id: 'qa_mentorship',
    label: 'Create Mentorship Meeting',
    subtitle: 'Curved split & facilitator card',
    category: 'mentorship_meeting',
    templateId: 'tpl-mentorship-meeting',
    icon: Users,
  },
  {
    id: 'qa_4',
    label: 'Create Morning Manna Poster',
    subtitle: 'Daily scripture & speaker',
    category: 'morning_manna',
    templateId: 'tpl-morning-manna',
    icon: Sun,
  },
  {
    id: 'qa_5',
    label: 'Create Lesson Discussion Poster',
    subtitle: 'Panelists & daily leaders',
    category: 'lesson_discussion',
    templateId: 'tpl-lesson-discussion',
    icon: Users,
  },
  {
    id: 'qa_6',
    label: 'Vote of Thanks / Appreciation',
    subtitle: 'Silver laurel & parchment tribute',
    category: 'appreciation',
    templateId: 'tpl-speaker-appreciation',
    icon: Award,
  },
  {
    id: 'qa_7',
    label: 'Create Week of Prayer Poster',
    subtitle: 'Sky Azure or Emerald & Gold',
    category: 'week_of_prayer',
    templateId: 'tpl-week-of-prayer',
    icon: Flame,
  },
  {
    id: 'qa_9',
    label: 'TikTok & Outreach Report',
    subtitle: 'Verified metrics & averages',
    category: 'performance_report',
    templateId: 'tpl-performance-statistics',
    icon: BarChart3,
  },
  {
    id: 'qa_8',
    label: 'Thanksgiving Support Drive',
    subtitle: 'Bright charity & support poster',
    category: 'thanksgiving_support',
    templateId: 'tpl-thanksgiving-blessings',
    icon: Heart,
  },
  {
    id: 'qa_11',
    label: 'Youth & Social Sunday',
    subtitle: 'Bright pills, Q&A & group photo',
    category: 'youth_social',
    templateId: 'tpl-social-sunday-youth',
    icon: Users,
  },
  {
    id: 'qa_12',
    label: 'Solo Speaker Alone Flier',
    subtitle: 'Cutout portrait, Theme & Song',
    category: 'divine_service',
    templateId: 'tpl-speaker-solo-flier',
    icon: Sparkles,
  },
  {
    id: 'qa_10',
    label: 'Create Custom Poster',
    subtitle: 'Add unlimited custom fields',
    category: 'custom',
    templateId: 'tpl-camp-meeting',
    icon: Palette,
  },
];

export const DashboardView: React.FC = () => {
  const {
    user,
    permissions,
    churchSettings,
    designs,
    templates,
    activities,
    startNewPoster,
    openDesignInStudio,
    setActiveSection,
  } = usePortal();

  const totalGenerated = designs.length;
  const approvedCount = designs.filter((d) => d.status === 'approved' || d.status === 'final').length;
  const availableTemplates = templates.filter((t) => t.isApproved || permissions.canManageTemplates).length;

  const categoryCounts = POSTER_CATEGORIES.slice(0, 6).map((cat) => ({
    label: cat.shortLabel,
    count: designs.filter((d) => d.category === cat.id).length,
  }));
  const maxCatCount = Math.max(1, ...categoryCounts.map((c) => c.count));

  const recentDesigns = [...designs]
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 4);

  const recommendedTemplates = templates.slice(0, 4);

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-3xl bg-gradient-to-r from-[#0754C8] via-[#071B57] to-[#06133D] text-white p-6 sm:p-8 shadow-xl border border-[#0754C8]/30 relative overflow-hidden"
      >
        <div className="absolute right-0 top-0 h-full w-72 bg-gradient-to-l from-[#F4C542]/12 to-transparent pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start sm:items-center gap-4">
            <BrandLogo
              logoUrl={churchSettings.officialLogoUrl}
              churchName={churchSettings.churchName}
              size="lg"
              className="ring-2 ring-[#F4C542]"
            />
            <div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/10 text-[#F4C542] text-[11px] font-bold uppercase tracking-wider mb-1.5">
                {churchSettings.churchName} Media Studio
              </span>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight">
                Welcome back, {user?.displayName.split(' ')[0] ?? 'Team'}
              </h1>
              <p className="text-xs sm:text-sm text-[#EAF3FF]/85 mt-1 max-w-2xl">
                Design, customize, and export publication-ready Sabbath posters, devotionals,
                appreciation tributes, and verified outreach reports.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {permissions.canCreatePoster && (
              <button
                type="button"
                onClick={() => startNewPoster('divine_service')}
                className="px-4 py-2.5 rounded-xl bg-[#F4C542] hover:bg-[#eab82f] text-[#06133D] text-xs font-bold flex items-center gap-2 shadow-md transition"
              >
                <Palette className="w-4 h-4" />
                <span>Open Poster Studio</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setActiveSection('templates')}
              className="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-semibold border border-white/25 flex items-center gap-1.5 transition"
            >
              <LayoutTemplate className="w-4 h-4" />
              <span>Browse Templates</span>
            </button>
          </div>
        </div>
      </motion.section>

      {/* KPI Metrics Row */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          {
            label: 'Total Posters Generated',
            value: totalGenerated,
            sub: 'Across all church ministries',
            icon: Layers,
            accent: 'text-[#0754C8] bg-[#EAF3FF]',
          },
          {
            label: 'Saved & Ready Designs',
            value: approvedCount,
            sub: 'Finalized or Board-approved',
            icon: FolderHeart,
            accent: 'text-[#071B57] bg-[#EAF3FF]',
          },
          {
            label: 'Available Templates',
            value: availableTemplates,
            sub: 'Portrait, Square & Landscape',
            icon: LayoutTemplate,
            accent: 'text-[#0754C8] bg-[#EAF3FF]',
          },
          {
            label: 'Recent Team Actions',
            value: activities.length,
            sub: 'Tracked workflow updates',
            icon: Clock,
            accent: 'text-[#071B57] bg-[#F4C542]/20',
          },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="bg-white rounded-2xl border border-[#C5CEDB] p-5 shadow-xs hover:shadow-md transition"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-semibold text-slate-500">{kpi.label}</p>
                  <p className="text-3xl font-extrabold text-[#06133D] mt-1">{kpi.value}</p>
                  <p className="text-[11px] text-slate-500 mt-1">{kpi.sub}</p>
                </div>
                <div className={`w-11 h-11 rounded-2xl flex items-center justify-center ${kpi.accent}`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
            </div>
          );
        })}
      </section>

      {/* 10 Quick Creation Actions */}
      <section className="bg-white rounded-2xl border border-[#C5CEDB] p-5 sm:p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-base font-bold text-[#06133D]">Quick Poster Creation</h2>
            <p className="text-xs text-slate-500">
              Launch any Seventh Day Fellowship poster category directly in the split-screen studio.
            </p>
          </div>
          {!permissions.canCreatePoster && (
            <span className="text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-200 px-3 py-1 rounded-full">
              Viewer Role: Read &amp; Download only
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {QUICK_ACTIONS.map((qa) => {
            const Icon = qa.icon;
            return (
              <button
                key={qa.id}
                type="button"
                disabled={!permissions.canCreatePoster}
                onClick={() => startNewPoster(qa.category, qa.templateId)}
                className="group text-left p-3.5 rounded-2xl border border-[#C5CEDB]/80 bg-[#F8FAFF] hover:bg-[#EAF3FF] hover:border-[#0754C8] transition flex flex-col justify-between gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <div className="flex items-center justify-between">
                  <div className="w-9 h-9 rounded-xl bg-white border border-[#C5CEDB] text-[#0754C8] group-hover:bg-[#0754C8] group-hover:text-white flex items-center justify-center transition">
                    <Icon className="w-4 h-4" />
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-[#0754C8] transition" />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#06133D] leading-snug">{qa.label}</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">{qa.subtitle}</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Main Grid: Recently Generated Posters + Analytics & Recent Activity */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Recently Generated Posters */}
        <section className="xl:col-span-7 bg-white rounded-2xl border border-[#C5CEDB] p-5 sm:p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-[#06133D]">Recently Generated Posters</h2>
              <p className="text-xs text-slate-500">
                Click any saved design to preview, edit, or export PNG/PDF.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveSection('saved_designs')}
              className="text-xs font-semibold text-[#0754C8] hover:underline"
            >
              View All ({designs.length})
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {recentDesigns.map((design) => {
              const tpl = templates.find((t) => t.id === design.templateId);
              return (
                <div
                  key={design.id}
                  onClick={() => openDesignInStudio(design)}
                  className="cursor-pointer group rounded-2xl border border-[#C5CEDB] hover:border-[#0754C8] p-4 bg-[#F8FAFF] hover:bg-white transition flex flex-col justify-between gap-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center text-white shrink-0 font-bold text-xs shadow-xs"
                      style={{
                        backgroundColor: tpl?.surfaceSwatch ?? '#0754C8',
                        color: tpl?.accentSwatch === '#0754C8' ? '#071B57' : '#FFFFFF',
                        border: '1px solid #C5CEDB',
                      }}
                    >
                      <FileText className="w-4 h-4" />
                    </div>
                    <div className="flex items-center gap-1.5 flex-wrap justify-end">
                      {design.isSample && <SampleBadge />}
                      <StatusBadge status={design.status} />
                    </div>
                  </div>

                  <div>
                    <h3 className="text-sm font-bold text-[#06133D] group-hover:text-[#0754C8] truncate">
                      {design.title}
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5 truncate">
                      {tpl?.name ?? design.category} • {design.dimensions.width}×{design.dimensions.height}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-[#C5CEDB]/60 flex items-center justify-between text-[11px] text-slate-500">
                    <span>By {design.createdByName}</span>
                    <span>{new Date(design.updatedAt).toLocaleDateString()}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Category Mix Chart + Recent Activity */}
        <section className="xl:col-span-5 space-y-6">
          {/* Chart */}
          <div className="bg-white rounded-2xl border border-[#C5CEDB] p-5 sm:p-6 shadow-xs">
            <h2 className="text-base font-bold text-[#06133D]">Poster Output by Category</h2>
            <p className="text-xs text-slate-500 mb-4">
              Live count across your saved church media designs.
            </p>
            <div className="space-y-3">
              {categoryCounts.map((item) => {
                const pct = Math.round((item.count / maxCatCount) * 100);
                return (
                  <div key={item.label} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#071B57]">{item.label}</span>
                      <span className="font-bold text-[#0754C8]">{item.count}</span>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-[#EAF3FF] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#0754C8] to-[#071B57] transition-all duration-500"
                        style={{ width: `${Math.max(item.count > 0 ? 12 : 4, pct)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Activity Feed */}
          <div className="bg-white rounded-2xl border border-[#C5CEDB] p-5 sm:p-6 shadow-xs">
            <h2 className="text-base font-bold text-[#06133D] mb-3">Recent Activity</h2>
            <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
              {activities.slice(0, 6).map((act) => (
                <div
                  key={act.id}
                  className="flex items-start gap-3 pb-2.5 border-b border-slate-100 last:border-none last:pb-0"
                >
                  <div className="w-2 h-2 rounded-full bg-[#0754C8] mt-1.5 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-[#06133D]">
                      <span className="font-bold">{act.actorName}</span> {act.action.toLowerCase()}{' '}
                      <span className="font-semibold text-[#0754C8]">{act.targetTitle}</span>
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {new Date(act.timestamp).toLocaleString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Template Recommendations */}
      <section className="bg-white rounded-2xl border border-[#C5CEDB] p-5 sm:p-6 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base font-bold text-[#06133D]">Recommended Templates</h2>
            <p className="text-xs text-slate-500">
              Curated Royal Blue, Silver, White &amp; Gold templates tailored for Seventh Day Fellowship.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveSection('templates')}
            className="text-xs font-semibold text-[#0754C8] hover:underline"
          >
            Explore All 12+ Templates
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {recommendedTemplates.map((tpl) => (
            <div
              key={tpl.id}
              className="rounded-2xl border border-[#C5CEDB] overflow-hidden bg-white flex flex-col justify-between hover:border-[#0754C8] hover:shadow-md transition"
            >
              <div
                className="h-24 p-4 flex flex-col justify-between"
                style={{
                  background: `linear-gradient(135deg, ${tpl.surfaceSwatch}, #0754C8)`,
                }}
              >
                <div className="flex items-center justify-between">
                  <span
                    className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/90 text-[#071B57]"
                  >
                    {tpl.recommendedDimensions.replace('_', ' ')}
                  </span>
                  <span
                    className="w-3.5 h-3.5 rounded-full border border-white"
                    style={{ backgroundColor: tpl.accentSwatch }}
                  />
                </div>
                <p
                  className={`text-xs font-bold truncate ${
                    tpl.surfaceSwatch === '#FFFFFF' || tpl.surfaceSwatch === '#EAF3FF'
                      ? 'text-white drop-shadow'
                      : 'text-white'
                  }`}
                >
                  {tpl.name}
                </p>
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <p className="text-xs text-slate-600 line-clamp-2">{tpl.description}</p>
                <button
                  type="button"
                  disabled={!permissions.canCreatePoster}
                  onClick={() => startNewPoster(tpl.category, tpl.id)}
                  className="w-full py-2 rounded-xl bg-[#EAF3FF] hover:bg-[#0754C8] text-[#0754C8] hover:text-white text-xs font-bold transition disabled:opacity-50"
                >
                  Use Template
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
