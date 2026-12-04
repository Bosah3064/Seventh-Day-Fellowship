import type * as React from 'react';
import { useMemo, useState } from 'react';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Plus,
  Sparkles,
} from 'lucide-react';
import type { PosterCategory, PosterDesign } from '../../types';
import { usePortal } from '../../context/PortalContext';
import { POSTER_CATEGORIES } from '../../data/constants';
import { formatPosterCalendarDate, tryParseDateMatch } from '../studio/DateCalendarField';

interface ChurchEventsCalendarProps {
  allowedCategories?: PosterCategory[];
  title?: string;
  subtitle?: string;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sab'];
const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

function extractDesignDateString(design: PosterDesign): string {
  const fd = design.formData as {
    date?: string;
    startDate?: string;
    eventDates?: string;
  };
  return fd.date || fd.startDate || fd.eventDates || '';
}

function toIsoDate(year: number, monthZero: number, day: number): string {
  const mm = String(monthZero + 1).padStart(2, '0');
  const dd = String(day).padStart(2, '0');
  return `${year}-${mm}-${dd}`;
}

export const ChurchEventsCalendar: React.FC<ChurchEventsCalendarProps> = ({
  allowedCategories,
  title = 'Fellowship Sabbath & Event Calendar',
  subtitle = 'Click any calendar date to view scheduled posters or launch a new event poster pre-dated to that day.',
}) => {
  const { designs, openDesignInStudio, startNewPoster, templates } = usePortal();

  const today = useMemo(() => new Date(), []);
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedDay, setSelectedDay] = useState<number>(today.getDate());

  const sabbathTemplates = useMemo(
    () => templates.filter((t) => t.category === 'sabbath_programme'),
    [templates]
  );

  const visibleDesigns = useMemo(() => {
    if (!allowedCategories || allowedCategories.length === 0) return designs;
    return designs.filter((d) => allowedCategories.includes(d.category));
  }, [designs, allowedCategories]);

  const eventsByDay = useMemo(() => {
    const map = new Map<number, PosterDesign[]>();
    for (const d of visibleDesigns) {
      const dateStr = extractDesignDateString(d);
      if (!dateStr) continue;
      const day = tryParseDateMatch(dateStr, viewYear, viewMonth);
      if (day) {
        const list = map.get(day) ?? [];
        list.push(d);
        map.set(day, list);
      }
    }
    return map;
  }, [visibleDesigns, viewYear, viewMonth]);

  const firstWeekday = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const shiftMonth = (delta: number) => {
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
    setSelectedDay(1);
  };

  const jumpToday = () => {
    setViewYear(today.getFullYear());
    setViewMonth(today.getMonth());
    setSelectedDay(today.getDate());
  };

  const selectedIso = toIsoDate(viewYear, viewMonth, selectedDay);
  const selectedFormatted = formatPosterCalendarDate(selectedIso);
  const selectedEvents = eventsByDay.get(selectedDay) ?? [];

  return (
    <div className="bg-white rounded-2xl border border-[#C5CEDB] shadow-xs overflow-hidden">
      <div className="px-5 py-4 bg-gradient-to-r from-[#06133D] via-[#071B57] to-[#0754C8] text-white flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/15 border border-white/25 flex items-center justify-center text-[#F4C542]">
            <CalendarIcon className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-extrabold tracking-tight">{title}</h3>
            <p className="text-xs text-[#DCE7F9]">{subtitle}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => shiftMonth(-1)}
            aria-label="Previous month"
            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="min-w-[140px] text-center text-sm font-extrabold text-[#F4C542]">
            {MONTH_NAMES[viewMonth]} {viewYear}
          </span>
          <button
            type="button"
            onClick={() => shiftMonth(1)}
            aria-label="Next month"
            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={jumpToday}
            className="ml-1 px-3 py-1.5 rounded-lg bg-[#F4C542] text-[#06133D] text-xs font-extrabold hover:bg-[#e8b832] transition"
          >
            Today
          </button>
        </div>
      </div>

      <div className="p-4 grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Monthly Grid */}
        <div className="lg:col-span-8">
          <div className="grid grid-cols-7 gap-1.5 mb-1.5">
            {WEEKDAYS.map((wd, idx) => (
              <div
                key={wd}
                className={`text-center py-1.5 text-[11px] font-extrabold uppercase tracking-wider rounded-lg ${
                  idx === 6
                    ? 'bg-[#071B57] text-[#F4C542]'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {wd}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {Array.from({ length: firstWeekday }).map((_, i) => (
              <div key={`empty-${i}`} className="min-h-[74px] rounded-xl bg-slate-50/60" />
            ))}

            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const day = idx + 1;
              const weekday = (firstWeekday + idx) % 7;
              const isSabbath = weekday === 6;
              const isSelected = selectedDay === day;
              const isToday =
                day === today.getDate() &&
                viewMonth === today.getMonth() &&
                viewYear === today.getFullYear();
              const dayEvents = eventsByDay.get(day) ?? [];

              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => setSelectedDay(day)}
                  className={`min-h-[74px] rounded-xl border p-1.5 text-left flex flex-col justify-between transition ${
                    isSelected
                      ? 'border-[#0754C8] bg-[#EAF3FF] ring-2 ring-[#0754C8]/30'
                      : isSabbath
                      ? 'border-[#F4C542]/60 bg-amber-50/45 hover:bg-amber-50'
                      : 'border-slate-200 bg-white hover:border-[#0754C8]/50 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 w-full">
                    <span
                      className={`text-xs font-extrabold px-1.5 py-0.5 rounded-md ${
                        isToday
                          ? 'bg-[#0754C8] text-white'
                          : isSabbath
                          ? 'text-[#071B57]'
                          : 'text-slate-700'
                      }`}
                    >
                      {day}
                    </span>
                    {isSabbath && (
                      <span className="text-[9px] font-extrabold uppercase tracking-wider text-amber-700">
                        Sabbath
                      </span>
                    )}
                  </div>

                  <div className="space-y-1 mt-1 w-full">
                    {dayEvents.slice(0, 2).map((ev) => (
                      <div
                        key={ev.id}
                        className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#071B57] text-white truncate"
                        title={ev.title}
                      >
                        {ev.title}
                      </div>
                    ))}
                    {dayEvents.length > 2 && (
                      <div className="text-[9px] font-extrabold text-[#0754C8] px-1">
                        +{dayEvents.length - 2} more
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Date Action Panel */}
        <div className="lg:col-span-4 rounded-2xl border border-[#C5CEDB] bg-slate-50/75 p-4 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="border-b border-[#C5CEDB] pb-2.5">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#0754C8]">
                Selected Event Date
              </p>
              <h4 className="text-base font-extrabold text-[#06133D] mt-0.5">
                {selectedFormatted}
              </h4>
            </div>

            {selectedEvents.length > 0 ? (
              <div className="space-y-2">
                <p className="text-xs font-bold text-slate-600">
                  Scheduled Designs ({selectedEvents.length})
                </p>
                {selectedEvents.map((ev) => (
                  <div
                    key={ev.id}
                    className="rounded-xl bg-white border border-[#C5CEDB] p-2.5 flex items-center justify-between gap-2 shadow-2xs"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-extrabold text-[#06133D] truncate">
                        {ev.title}
                      </p>
                      <p className="text-[11px] font-semibold text-slate-500">
                        {POSTER_CATEGORIES.find((cat) => cat.id === ev.category)?.label ||
                          ev.category}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => openDesignInStudio(ev)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#0754C8] text-white text-[11px] font-bold hover:bg-[#071B57] shrink-0"
                    >
                      <ExternalLink className="w-3 h-3" />
                      Edit
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-[#C5CEDB] bg-white/80 p-3 text-center">
                <p className="text-xs font-semibold text-slate-600">
                  No posters scheduled for {selectedFormatted} yet.
                </p>
              </div>
            )}
          </div>

          <div className="space-y-2 border-t border-[#C5CEDB] pt-3">
            <p className="text-xs font-extrabold text-[#06133D] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#0754C8]" />
              Create Poster for {selectedFormatted}
            </p>
            <div className="grid grid-cols-1 gap-1.5">
              <button
                type="button"
                onClick={() =>
                  startNewPoster(
                    'sabbath_programme',
                    sabbathTemplates[0]?.id || 'tpl-sabbath-royal-gold',
                    selectedFormatted
                  )
                }
                className="w-full inline-flex items-center justify-between px-3 py-2 rounded-xl bg-[#071B57] hover:bg-[#0754C8] text-white text-xs font-bold transition"
              >
                <span>Combined Sabbath Programme</span>
                <Plus className="w-3.5 h-3.5 text-[#F4C542]" />
              </button>
              <button
                type="button"
                onClick={() =>
                  startNewPoster(
                    'sabbath_programme',
                    'tpl-music-sabbath-royal',
                    selectedFormatted
                  )
                }
                className="w-full inline-flex items-center justify-between px-3 py-2 rounded-xl bg-white hover:bg-[#EAF3FF] border border-[#C5CEDB] text-[#06133D] text-xs font-bold transition"
              >
                <span>Music &amp; Choir Sabbath</span>
                <Plus className="w-3.5 h-3.5 text-[#0754C8]" />
              </button>
              <button
                type="button"
                onClick={() =>
                  startNewPoster('divine_service', 'tpl-divine-blue-silver', selectedFormatted)
                }
                className="w-full inline-flex items-center justify-between px-3 py-2 rounded-xl bg-white hover:bg-[#EAF3FF] border border-[#C5CEDB] text-[#06133D] text-xs font-bold transition"
              >
                <span>Divine Service Poster</span>
                <Plus className="w-3.5 h-3.5 text-[#0754C8]" />
              </button>
              <button
                type="button"
                onClick={() =>
                  startNewPoster(
                    'sabbath_announcements',
                    'tpl-announcement-white-blue',
                    selectedFormatted
                  )
                }
                className="w-full inline-flex items-center justify-between px-3 py-2 rounded-xl bg-white hover:bg-[#EAF3FF] border border-[#C5CEDB] text-[#06133D] text-xs font-bold transition"
              >
                <span>Sabbath Announcements Board</span>
                <Plus className="w-3.5 h-3.5 text-[#0754C8]" />
              </button>
              <button
                type="button"
                onClick={() =>
                  startNewPoster('week_of_prayer', undefined, selectedFormatted)
                }
                className="w-full inline-flex items-center justify-between px-3 py-2 rounded-xl bg-white hover:bg-[#EAF3FF] border border-[#C5CEDB] text-[#06133D] text-xs font-bold transition"
              >
                <span>Week of Prayer / Special Event</span>
                <Plus className="w-3.5 h-3.5 text-[#0754C8]" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
