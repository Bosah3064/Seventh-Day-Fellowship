import type * as React from 'react';
import { Award, BarChart3 } from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import type { PerformanceReportData } from '../../types';
import { SavedDesignsView } from './SavedDesignsView';

export const AppreciationReports: React.FC = () => {
  const { designs, permissions, startNewPoster } = usePortal();

  const reportDesigns = designs.filter((d) => d.category === 'performance_report');
  const totals = reportDesigns.reduce(
    (acc, d) => {
      const f = d.formData as PerformanceReportData;
      acc.views += typeof f.totalViews === 'number' ? f.totalViews : 0;
      acc.followers += typeof f.newFollowers === 'number' ? f.newFollowers : 0;
      acc.likes += typeof f.likes === 'number' ? f.likes : 0;
      acc.comments += typeof f.comments === 'number' ? f.comments : 0;
      acc.diamonds += typeof f.diamonds === 'number' ? f.diamonds : 0;
      return acc;
    },
    { views: 0, followers: 0, likes: 0, comments: 0, diamonds: 0 }
  );

  return (
    <div className="space-y-5">
      {/* Aggregate Verified Stats Across Saved Reports */}
      <div className="bg-gradient-to-r from-[#0754C8] to-[#071B57] rounded-2xl p-5 text-white shadow-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <div>
            <h2 className="text-base font-bold">Verified Outreach &amp; Appreciation Overview</h2>
            <p className="text-xs text-[#EAF3FF]/80">
              Aggregated strictly from your saved Performance Reports ({reportDesigns.length}{' '}
              report{reportDesigns.length === 1 ? '' : 's'}).
            </p>
          </div>
          {permissions.canCreatePoster && (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => startNewPoster('appreciation', 'tpl-speaker-appreciation')}
                className="px-3.5 py-2 rounded-xl bg-white text-[#071B57] text-xs font-bold inline-flex items-center gap-1.5"
              >
                <Award className="w-3.5 h-3.5 text-[#0754C8]" />
                <span>New Appreciation</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  startNewPoster('performance_report', 'tpl-performance-statistics')
                }
                className="px-3.5 py-2 rounded-xl bg-[#F4C542] text-[#06133D] text-xs font-bold inline-flex items-center gap-1.5"
              >
                <BarChart3 className="w-3.5 h-3.5" />
                <span>New Performance Report</span>
              </button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {[
            { label: 'Total Views', value: totals.views },
            { label: 'New Followers', value: totals.followers },
            { label: 'Likes', value: totals.likes },
            { label: 'Comments', value: totals.comments },
            { label: 'Diamonds', value: totals.diamonds },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl bg-white/10 border border-white/15 p-3 text-center"
            >
              <p className="text-xl font-extrabold text-[#F4C542]">
                {stat.value.toLocaleString()}
              </p>
              <p className="text-[11px] text-[#EAF3FF] mt-0.5">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>

      <SavedDesignsView
        title="Appreciation Posters & Performance Reports"
        subtitle="Manage speaker tributes, community appreciation cards, and social media impact reports."
        allowedCategories={['appreciation', 'performance_report']}
      />
    </div>
  );
};
