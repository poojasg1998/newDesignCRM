/** STATIC SAMPLE DATA for the day summary and its WhatsApp share image. Replace with API data later. */
export const DAY = {
  date: 'Friday, 6 Nov 2026', shift: '9:12 AM – 6:28 PM', onShift: 'On shift 9h 16m', project: 'GR Samskruthi', generated: '6 Nov 2026, 6:28 PM',
  team: 'GR Samskruthi Sales Team',
};
/** [visit type, name] per date: [date, weekday, visits] */
export const SCHEDULED: { d: string; w: string; v: [string, string][] }[] = [
  { d: '7 Nov', w: 'Saturday', v: [['USV', 'Anitha R'], ['RSV', 'Suresh B']] },
  { d: '8 Nov', w: 'Sunday', v: [['USV', 'Deepak N']] },
];
/** [type, name, scheduled on] */
export const NOT_DONE: [string, string, string][] = [['USV', 'Meena L', '3 Nov'], ['FN', 'Farhan A', '4 Nov'], ['RSV', 'Prakash T', '5 Nov']];
/** [break type, times, clock times, total, exceeded] */
export const BREAKS: { t: string; n: number; clock: string[]; total: string; over: string }[] = [
  { t: 'Tea break', n: 2, clock: ['11:02 – 11:19 AM', '4:10 – 4:24 PM'], total: '31m', over: '2m' },
  { t: 'Lunch', n: 1, clock: ['1:30 – 2:07 PM'], total: '37m', over: '7m' },
  { t: 'Additional break', n: 1, clock: ['5:10 – 5:22 PM'], total: '12m', over: '–' },
];
