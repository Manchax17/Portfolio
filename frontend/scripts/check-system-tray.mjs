/**
 * DTE03 check: system tray pure date/calendar logic (system-tray.ts).
 * Run: node frontend/scripts/check-system-tray.mjs (no browser needed)
 * Covers ES/EN formatting, weekday headers, month grids (leap years,
 * first-day offsets per locale, today marking), and month shifting
 * across year boundaries.
 */
const {
	formatClockTime,
	formatClockDate,
	formatMonthTitle,
	weekdayHeaders,
	daysInMonth,
	buildCalendarMonth,
	shiftMonth,
} = await import('../src/components/portfolio/virtual-desktop/system-tray.ts');

let failures = 0;
const check = (name, ok, detail = '') => {
	console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
	if (!ok) failures++;
};

const d = new Date(2026, 11, 21, 16, 42); // 21 Dec 2026 16:42 local
check('ES time 24h', formatClockTime(d, 'es') === '16:42', formatClockTime(d, 'es'));
check('EN time has AM/PM or 24h consistent', /16:42|4:42\s*PM/i.test(formatClockTime(d, 'en')), formatClockTime(d, 'en'));
check('ES date contains 2026 and dic', /2026/.test(formatClockDate(d, 'es')) && /dic/i.test(formatClockDate(d, 'es')), formatClockDate(d, 'es'));
check('EN date contains 2026 and Dec', /2026/.test(formatClockDate(d, 'en')) && /Dec/i.test(formatClockDate(d, 'en')), formatClockDate(d, 'en'));
check('midnight formats', formatClockTime(new Date(2026, 0, 1, 0, 5), 'es') === '00:05');

check('ES weekdays Monday-first', weekdayHeaders('es').length === 7 && /lun/i.test(weekdayHeaders('es')[0]));
check('EN weekdays Sunday-first', weekdayHeaders('en').length === 7 && /sun/i.test(weekdayHeaders('en')[0]));
check('ES/EN weekday sets differ in order', weekdayHeaders('es')[0] !== weekdayHeaders('en')[0]);

check('days Feb leap 2024 = 29', daysInMonth(2024, 1) === 29);
check('days Feb 2025 = 28', daysInMonth(2025, 1) === 28);
check('days Dec = 31', daysInMonth(2026, 11) === 31);

{
	const today = new Date(2024, 1, 29); // leap day
	const feb = buildCalendarMonth(2024, 1, today, 'es');
	check('leap Feb grid has 29 days', feb.weeks.flat().filter(c => c.day !== null).length === 29);
	check('leap day marked today', feb.weeks.flat().some(c => c.day === 29 && c.isToday));
	check('ES Feb2024 starts Thursday (offset 3)', feb.weeks[0].slice(0, 3).every(c => c.day === null) && feb.weeks[0][3].day === 1);
	const febEn = buildCalendarMonth(2024, 1, today, 'en');
	check('EN Feb2024 starts Thursday (offset 4)', febEn.weeks[0].slice(0, 4).every(c => c.day === null) && febEn.weeks[0][4].day === 1);
	check('all rows have 7 cells', feb.weeks.every(w => w.length === 7));
	check('title ES capitalized month', /febrero/i.test(feb.title) && /2024/.test(feb.title), feb.title);
}
{
	const dec = buildCalendarMonth(2026, 11, new Date(2026, 11, 21), 'es');
	check('today Dec 21 marked', dec.weeks.flat().some(c => c.day === 21 && c.isToday));
	check('no today in other month', buildCalendarMonth(2026, 10, new Date(2026, 11, 21), 'es').weeks.flat().every(c => !c.isToday));
}
check('shiftMonth forward year rollover', (() => { const r = shiftMonth(2026, 11, 1); return r.year === 2027 && r.month === 0; })());
check('shiftMonth backward year rollover', (() => { const r = shiftMonth(2026, 0, -1); return r.year === 2025 && r.month === 11; })());
check('shiftMonth +14 months', (() => { const r = shiftMonth(2026, 5, 14); return r.year === 2027 && r.month === 7; })());
check('shiftMonth -13 months', (() => { const r = shiftMonth(2026, 5, -13); return r.year === 2025 && r.month === 4; })());

console.log(failures ? `\n${failures} FAILURE(S)` : '\nALL PASS');
process.exit(failures ? 1 : 0);
