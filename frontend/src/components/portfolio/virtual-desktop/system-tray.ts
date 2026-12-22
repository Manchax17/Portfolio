/* DTE03 system tray (pure logic): real local clock formatting and a
   monthly calendar model. No DOM, timers or storage here — the tray
   component drives the single clock interval and renders. Week layout
   follows the locale (ES: Monday first, EN: Sunday first) via Intl. */
import type { ExperimentLang } from '../../../experiments/visual-foundation/copy.ts';

export const trayLocale = (lang: ExperimentLang): string => (lang === 'es' ? 'es-ES' : 'en-US');

/** "16:42" in the visitor's own locale/time zone (never a fixed zone). */
export function formatClockTime(date: Date, lang: ExperimentLang): string {
	return new Intl.DateTimeFormat(trayLocale(lang), { hour: '2-digit', minute: '2-digit' }).format(date);
}

/** Short date line under the clock: "lun, 21 dic 2026" / "Mon, Dec 21, 2026". */
export function formatClockDate(date: Date, lang: ExperimentLang): string {
	return new Intl.DateTimeFormat(trayLocale(lang), {
		weekday: 'short',
		day: 'numeric',
		month: 'short',
		year: 'numeric',
	}).format(date);
}

export function formatMonthTitle(year: number, month: number, lang: ExperimentLang): string {
	const title = new Intl.DateTimeFormat(trayLocale(lang), { month: 'long', year: 'numeric' }).format(
		new Date(year, month, 1),
	);
	return title.charAt(0).toUpperCase() + title.slice(1);
}

/** Weekday headers starting on the locale's first day (Mon for ES, Sun for EN). */
export function weekdayHeaders(lang: ExperimentLang): string[] {
	const fmt = new Intl.DateTimeFormat(trayLocale(lang), { weekday: 'short' });
	// 2024-01-01 was a Monday; generate a full week from there and rotate.
	const mondayBased: string[] = [];
	for (let i = 0; i < 7; i++) mondayBased.push(fmt.format(new Date(2024, 0, 1 + i)).replace(/\./g, ''));
	if (lang === 'es') return mondayBased;
	return [...mondayBased.slice(6), ...mondayBased.slice(0, 6)];
}

export interface CalendarCell {
	day: number | null;
	isToday: boolean;
}

export interface CalendarMonth {
	year: number;
	month: number;
	title: string;
	/** Rows of 7 cells (null = padding outside the month). */
	weeks: CalendarCell[][];
}

/** Number of days in a month (leap-year aware via Date overflow). */
export const daysInMonth = (year: number, month: number): number =>
	new Date(year, month + 1, 0).getDate();

/** Build a month grid; `today` is injected so tests are deterministic. */
export function buildCalendarMonth(year: number, month: number, today: Date, lang: ExperimentLang): CalendarMonth {
	const firstWeekday = new Date(year, month, 1).getDay(); // 0=Sun..6=Sat
	const startOffset = lang === 'es' ? (firstWeekday + 6) % 7 : firstWeekday;
	const total = daysInMonth(year, month);
	const weeks: CalendarCell[][] = [];
	let day: number | null = 1;
	while (day !== null && day <= total) {
		const week: CalendarCell[] = [];
		for (let i = 0; i < 7; i++) {
			if (weeks.length === 0 && i < startOffset) {
				week.push({ day: null, isToday: false });
				continue;
			}
			if (day > total) {
				week.push({ day: null, isToday: false });
				continue;
			}
			const isToday =
				year === today.getFullYear() && month === today.getMonth() && day === today.getDate();
			week.push({ day, isToday });
			day++;
		}
		weeks.push(week);
	}
	return { year, month, title: formatMonthTitle(year, month, lang), weeks };
}

/** Shift a month by delta (handles year rollover either direction). */
export function shiftMonth(year: number, month: number, delta: number): { year: number; month: number } {
	const base = year * 12 + month + delta;
	return { year: Math.floor(base / 12), month: ((base % 12) + 12) % 12 };
}
