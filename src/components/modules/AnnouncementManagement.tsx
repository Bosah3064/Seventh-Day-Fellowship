import type * as React from 'react';
import { Flame, Megaphone, Sun } from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { ChurchEventsCalendar } from './ChurchEventsCalendar';
import { SavedDesignsView } from './SavedDesignsView';

export const AnnouncementManagement: React.FC = () => {
  const { startNewPoster, permissions } = usePortal();

  return (
    <div className="space-y-5">
      {permissions.canCreatePoster && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <button
            type="button"
            onClick={() =>
              startNewPoster('sabbath_announcements', 'tpl-announcement-white-blue')
            }
            className="p-4 rounded-2xl bg-white border border-[#C5CEDB] hover:border-[#0754C8] text-left flex items-center gap-3.5 shadow-xs transition"
          >
            <div className="w-11 h-11 rounded-xl bg-[#EAF3FF] text-[#0754C8] flex items-center justify-center shrink-0">
              <Megaphone className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-[#06133D]">New Sabbath Announcements</p>
              <p className="text-xs text-slate-500">Multi-card notice board poster</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => startNewPoster('morning_manna', 'tpl-morning-manna')}
            className="p-4 rounded-2xl bg-white border border-[#C5CEDB] hover:border-[#0754C8] text-left flex items-center gap-3.5 shadow-xs transition"
          >
            <div className="w-11 h-11 rounded-xl bg-[#EAF3FF] text-[#0754C8] flex items-center justify-center shrink-0">
              <Sun className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-[#06133D]">New Morning Manna</p>
              <p className="text-xs text-slate-500">Daily devotional &amp; speaker</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => startNewPoster('week_of_prayer', 'tpl-week-of-prayer')}
            className="p-4 rounded-2xl bg-white border border-[#C5CEDB] hover:border-[#0754C8] text-left flex items-center gap-3.5 shadow-xs transition"
          >
            <div className="w-11 h-11 rounded-xl bg-[#071B57] text-[#F4C542] flex items-center justify-center shrink-0">
              <Flame className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-[#06133D]">New Week of Prayer</p>
              <p className="text-xs text-slate-500">Daily revival lineup &amp; stats</p>
            </div>
          </button>
        </div>
      )}

      <ChurchEventsCalendar
        allowedCategories={['sabbath_announcements', 'morning_manna', 'week_of_prayer', 'custom']}
        title="Announcements, Devotionals & Prayer Calendar"
        subtitle="Browse scheduled Week of Prayer, Morning Manna & Sabbath Announcement dates, or pick a day to start a new notice."
      />

      <SavedDesignsView
        title="Announcements & Devotional Posters"
        subtitle="Manage multi-card Sabbath announcements, Morning Manna devotionals, and Week of Prayer notices."
        allowedCategories={['sabbath_announcements', 'morning_manna', 'week_of_prayer', 'custom']}
      />
    </div>
  );
};
