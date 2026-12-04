import type * as React from 'react';
import { useRef } from 'react';
import { Calendar } from 'lucide-react';

const MONTHS_FULL = [
  'JANUARY',
  'FEBRUARY',
  'MARCH',
  'APRIL',
  'MAY',
  'JUNE',
  'JULY',
  'AUGUST',
  'SEPTEMBER',
  'OCTOBER',
  'NOVEMBER',
  'DECEMBER',
];

const MONTHS_SHORT = [
  'JAN',
  'FEB',
  'MAR',
  'APR',
  'MAY',
  'JUN',
  'JUL',
  'AUG',
  'SEP',
  'OCT',
  'NOV',
  'DEC',
];

const WEEKDAYS_FULL = [
  'SUNDAY',
  'MONDAY',
  'TUESDAY',
  'WEDNESDAY',
  'THURSDAY',
  'FRIDAY',
  'SATURDAY',
];

function getOrdinal(day: number): string {
  if (day > 3 && day < 21) return 'th';
  switch (day % 10) {
    case 1:
      return 'st';
    case 2:
      return 'nd';
    case 3:
      return 'rd';
    default:
      return 'th';
  }
}

export function formatPosterCalendarDate(isoDate: string): string {
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return isoDate;
  const [y, m, d] = parts;
  const dt = new Date(y, m - 1, d);
  const weekday = WEEKDAYS_FULL[dt.getDay()] ?? '';
  const monthName = MONTHS_FULL[m - 1] ?? '';
  return `${weekday}, ${d}${getOrdinal(d)} ${monthName} ${y}`;
}

export function extractCalendarBadge(dateText: string): {
  month: string;
  day: string;
  weekday: string;
} | null {
  if (!dateText || !dateText.trim()) return null;
  const upper = dateText.toUpperCase();
  const monthIdx = MONTHS_FULL.findIndex((m) => upper.includes(m)) !== -1
    ? MONTHS_FULL.findIndex((m) => upper.includes(m))
    : MONTHS_SHORT.findIndex((m) => new RegExp(`\\b${m}\\b`).test(upper));

  const dayMatch = upper.match(/\b(\d{1,2})(?:ST|ND|RD|TH)?\b/);
  const wdIdx = WEEKDAYS_FULL.findIndex((w) => upper.includes(w));

  if (monthIdx === -1 && !dayMatch) return null;
  return {
    month: monthIdx !== -1 ? MONTHS_SHORT[monthIdx] : 'EVENT',
    day: dayMatch ? dayMatch[1].padStart(2, '0') : '••',
    weekday: wdIdx !== -1 ? WEEKDAYS_FULL[wdIdx].slice(0, 3) : 'DATE',
  };
}

export function tryParseDateMatch(
  dateText: string,
  year: number,
  monthZeroBased: number
): number | null {
  if (!dateText) return null;
  const upper = dateText.toUpperCase();
  const targetMonthFull = MONTHS_FULL[monthZeroBased];
  const targetMonthShort = MONTHS_SHORT[monthZeroBased];

  // Match ISO format YYYY-MM-DD
  const isoMatch = upper.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (isoMatch) {
    const [, y, m, d] = isoMatch;
    if (Number(y) === year && Number(m) - 1 === monthZeroBased) {
      return Number(d);
    }
    return null;
  }

  const hasMonth =
    upper.includes(targetMonthFull) ||
    new RegExp(`\\b${targetMonthShort}\\b`).test(upper);
  if (!hasMonth) return null;

  const yearMatch = upper.match(/\b(20\d{2})\b/);
  if (yearMatch && Number(yearMatch[1]) !== year) return null;

  const dayMatch = upper.match(/\b(\d{1,2})(?:ST|ND|RD|TH)?\b/);
  return dayMatch ? Number(dayMatch[1]) : null;
}

export const DateCalendarField: React.FC<{
  label?: string;
  value: string;
  onChange: (nextValue: string) => void;
  placeholder?: string;
  compact?: boolean;
}> = ({
  label,
  value,
  onChange,
  placeholder = 'Pick from calendar or type date...',
  compact = false,
}) => {
  const pickerRef = useRef<HTMLInputElement>(null);

  const openPicker = () => {
    const el = pickerRef.current;
    if (!el) return;
    if (typeof el.showPicker === 'function') {
      try {
        el.showPicker();
        return;
      } catch {
        // fallback click
      }
    }
    el.focus();
    el.click();
  };

  return (
    <div>
      {label && (
        <label className="block text-xs font-semibold text-[#071B57] mb-1">
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={`w-full ${
            compact ? 'pl-3 pr-9 py-1.5' : 'pl-3 pr-10 py-2'
          } rounded-xl border border-[#C5CEDB] bg-white text-xs sm:text-sm text-[#06133D] focus:outline-none focus:ring-2 focus:ring-[#0754C8]`}
        />
        <input
          ref={pickerRef}
          type="date"
          aria-label={label ? `${label} calendar picker` : 'Pick date from calendar'}
          onChange={(e) => {
            if (e.target.value) {
              onChange(formatPosterCalendarDate(e.target.value));
            }
          }}
          className="sr-only"
          tabIndex={-1}
        />
        <button
          type="button"
          onClick={openPicker}
          title="Pick event date from calendar"
          className="absolute right-1.5 p-1.5 rounded-lg text-[#0754C8] hover:bg-[#EAF3FF] transition"
        >
          <Calendar className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
