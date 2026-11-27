/** STATIC SAMPLE DATA for Home. Replace with API data later. */
import { Tone } from '../core/ui';

/** [icon, tone, label, value, delta, up, sub, go] */
export const KPIS: [string, Tone, string, string, string, boolean, string, string][] = [
  ['users', 'blue', 'Total leads', '1,248', '12%', true, 'vs last month', 'leads'],
  ['user-plus', 'green', 'New this month', '320', '18%', true, 'vs last month', 'leads?tab=unique'],
  ['calendar-due', 'red', 'Follow-ups due', '48', '6%', false, '13 overdue', 'followups'],
  ['trophy', 'violet', 'Deals won', '92', '27%', true, 'vs last month', 'deals?tab=booked'],
];
/** [label, count, share, tone, icon, bar width %] */
export const PIPE: [string, number, string, Tone, string, number][] = [
  ['New', 420, '33.7%', 'blue', 'sparkles', 54], ['Contacted', 312, '25.0%', 'green', 'phone-check', 44], ['Site visit', 228, '18.3%', 'orange', 'map-pin', 44],
  ['Proposal', 156, '12.5%', 'violet', 'file-description', 50], ['Negotiation', 86, '6.9%', 'red', 'arrows-exchange', 35], ['Won', 92, '7.4%', 'green', 'trophy', 30],
];
/** [name, leads, colour] */
export const HOME_TEAM: [string, number, string][] = [['Kiran', 32, '#2563EB'], ['Shantha', 28, '#12B76A'], ['Sridhar M', 18, '#7A5AF8']];
export const TEAM_STATS: [string, string][] = [['Calls', '147'], ['Connected', '48'], ['Visits', '7'], ['Talk time', '1h 15m']];
