export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const;
export type DayName = (typeof DAYS)[number];
export interface Range { start: number; end: number }
export interface DayState { on: boolean; ranges: Range[] }
export type Week = Record<DayName, DayState>;

const h = (hr: number, min = 0) => hr * 60 + min;

export const DEFAULT_WEEK: Week = {
  Monday: { on: true, ranges: [{ start: h(10), end: h(13) }, { start: h(15), end: h(18) }] },
  Tuesday: { on: true, ranges: [{ start: h(10), end: h(13) }, { start: h(14), end: h(18) }] },
  Wednesday: { on: true, ranges: [{ start: h(10), end: h(18) }] },
  Thursday: { on: true, ranges: [{ start: h(11), end: h(13) }, { start: h(14), end: h(18) }] },
  Friday: { on: true, ranges: [{ start: h(10), end: h(16) }] },
  Saturday: { on: true, ranges: [{ start: h(11), end: h(14) }] },
  Sunday: { on: false, ranges: [] },
};

export function fmtTime(m: number, withPeriod = true): string {
  const hr24 = Math.floor(m / 60) % 24;
  const mm = m % 60;
  const period = hr24 >= 12 ? 'PM' : 'AM';
  const hr = hr24 % 12 === 0 ? 12 : hr24 % 12;
  return `${hr}:${String(mm).padStart(2, '0')}${withPeriod ? ` ${period}` : ''}`;
}
const period = (m: number) => (Math.floor(m / 60) >= 12 ? 'PM' : 'AM');

export function fmtRange(r: Range): string {
  return period(r.start) === period(r.end)
    ? `${fmtTime(r.start, false)} – ${fmtTime(r.end)}`
    : `${fmtTime(r.start)} – ${fmtTime(r.end)}`;
}
export const fmtRanges = (rs: Range[]) => rs.map(fmtRange).join(', ');
export const sameRanges = (a: Range[], b: Range[]) => a.length === b.length && a.every((r, i) => r.start === b[i].start && r.end === b[i].end);
export const overlaps = (a: Range, b: Range) => a.start < b.end && b.start < a.end;
export const sortRanges = (rs: Range[]) => [...rs].sort((a, b) => a.start - b.start);

export const SLOTS: number[] = Array.from({ length: 36 }, (_, i) => h(6) + i * 30); // 6:00 AM – 11:30 PM

export const RULE_DEFAULTS = { gap: '15 min', notice: '24 hours', ahead: '30 days ahead' } as const;
export const GAP_OPTIONS = ['None', '5 min', '10 min', '15 min', '30 min'];
export const NOTICE_OPTIONS = ['1 hour', '2 hours', '6 hours', '12 hours', '24 hours', '48 hours'];
export const AHEAD_OPTIONS = ['7 days ahead', '14 days ahead', '30 days ahead', '60 days ahead', '90 days ahead'];

export interface Unavailable { id: string; from: string; to: string; title: string }
export const DEFAULT_UNAVAILABLE: Unavailable[] = [{ id: 'trav', from: '2026-10-15', to: '2026-10-18', title: 'Travelling' }];

export const BOOKED = [
  { name: 'Ananya Rao', date: '2026-10-21', when: 'Wed, Oct 21 · 6:00 PM · Voice' },
  { name: 'Mamaearth', date: '2026-10-22', when: 'Thu, Oct 22 · 2:00 PM · Video' },
];
