/** Shared look-up tables and tiny helpers ported from the design prototype (no UI here). */
export type Tone = 'blue' | 'green' | 'red' | 'amber' | 'violet' | 'teal' | 'pink' | 'gray' | 'orange';

export const TONE: Record<Tone, [bg: string, fg: string]> = {
  blue: ['#EEF4FF', '#2563EB'], green: ['#ECFDF3', '#067647'], red: ['#FEF3F2', '#B42318'], amber: ['#FFFAEB', '#B54708'],
  violet: ['#F4F3FF', '#5925DC'], teal: ['#F0F9FF', '#026AA2'], pink: ['#FDF2FA', '#C11574'], gray: ['#F2F4F7', '#475467'], orange: ['#FFF6ED', '#C4320A'],
};
export const AVT: Tone[] = ['blue', 'violet', 'teal', 'pink', 'amber', 'green', 'orange'];
export const STAGE: Record<string, Tone> = {
  'Fresh': 'blue', 'Interested': 'green', 'Not Interested': 'red', 'G.Followup': 'amber', 'NC': 'gray', 'USV Fix': 'violet', 'USV Done': 'teal', 'RSV Fix': 'violet', 'RSV Done': 'teal',
  'FN Fix': 'pink', 'FN Done': 'green', 'Booked': 'green', 'Inactive': 'gray', 'Junk': 'red',
};
/** Lead source -> [tabler icon name, brand colour] */
export const SRC: Record<string, [string, string]> = {
  'GR Meta - ig': ['brand-instagram', '#E1306C'], 'GR Meta - fb': ['brand-facebook', '#1877F2'], '99acres': ['square-rounded-number-9', '#0B5CD7'],
  'MagicBricks': ['letter-m', '#D8232A'], 'Housing': ['home', '#7A5AF8'], 'Mcube Incoming Call': ['phone-incoming', '#0BA5EC'],
  'Google Ads': ['brand-google', '#EA4335'], 'Walk-in': ['walk', '#475467'], 'Homes247': ['world', '#2563EB'],
};
export const DOT: Record<string, string> = {
  red: '#F04438', amber: '#F79009', blue: '#2563EB', violet: '#7A5AF8', gray: '#98A2B3', pink: '#EE46BC', teal: '#0BA5EC', green: '#12B76A',
};

export const ini = (n: string) => n.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
export const hash = (s: string) => [...s].reduce((a, c) => a + c.charCodeAt(0), 0);
export const avatarTone = (n: string): Tone => AVT[hash(n) % AVT.length];
export const mmss = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
export const dur = (s: number) => (s >= 60 ? `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, '0')}s` : `${s}s`);
export const clock12 = (ms: number) => {
  const d = new Date(ms); const h = d.getHours();
  return `${h % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
};

/** Call counter shown on lead cards (static: derived from the name until the API gives real numbers). */
const CALLFIX: Record<string, [number, number, number]> = { 'Rahul Sharma': [7, 4, 564] };
export function callStat(n: string) {
  if (CALLFIX[n]) return { calls: CALLFIX[n][0], conn: CALLFIX[n][1], secs: CALLFIX[n][2] };
  const h = hash(n), calls = h % 6, conn = calls ? (h >> 2) % (calls + 1) : 0;
  return { calls, conn, secs: conn * 148 + (conn ? h % 50 : 0) };
}

/** e.g. "Monday, 30 Nov 2026" (today's real date) */
export const todayLabel = () => new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' });
