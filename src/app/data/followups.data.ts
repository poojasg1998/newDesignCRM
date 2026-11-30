/** STATIC SAMPLE DATA for followups / visits / deals / calls-by. Replace with API calls later. */
import { FU } from './mock';

export type FuRow = (typeof FU)[number];
export { FU };

export interface FuGroup { label: string; rows: { f: FuRow; id?: string; extra?: { text: string; tone: 'blue' | 'red'; icon?: string } }[] }

const plain = (rows: FuRow[]) => rows.map(f => ({ f }));
const withTag = (rows: FuRow[], tags: string[], tone: 'blue' | 'red', icon?: string) => rows.map((f, i) => ({ f, extra: { text: tags[i], tone, icon } }));

export const FU_TODAY: FuGroup[] = [
  { label: 'Morning · 3', rows: plain(FU.slice(0, 3)) },
  { label: 'Afternoon · 3', rows: plain(FU.slice(3, 6)) },
  { label: 'Evening · 2', rows: plain(FU.slice(6)) },
];
export const FU_UPCOMING: FuGroup[] = [
  { label: 'Tomorrow · Sat 7 Nov', rows: withTag([FU[5], FU[6], FU[1]], ['Sat', 'Sat', 'Sat'], 'blue') },
  { label: 'Sun 8 Nov', rows: withTag([FU[0], FU[3]], ['Sun', 'Sun'], 'blue') },
  { label: 'Next week', rows: withTag([FU[7], FU[2]], ['Tue', 'Thu'], 'blue') },
];
export const FU_OVERDUE: FuGroup[] = [
  { label: 'Yesterday · 5', rows: withTag([FU[4], FU[1], FU[7]], ['1d', '1d', '1d'], 'red', 'clock-exclamation') },
  { label: 'Earlier this week · 8', rows: withTag([FU[2], FU[6], FU[3]], ['2d', '3d', '4d'], 'red', 'clock-exclamation') },
];

/** [time, lead, project, type, assignee, source, status] */
export type VisitRow = [time: string, lead: string, project: string, type: string, assignee: string, source: string, status: string];
export const VISITS: VisitRow[] = [
  ['10:00 AM', 'Ankita Gupta', 'GR Swara', 'USV', 'Sridhar M', 'GR Meta - fb', 'Confirmed'],
  ['11:00 AM', 'Ramesh Kumar', 'GR Samskruthi', 'USV', 'Kiran', 'GR Meta - ig', 'On the way'],
  ['11:00 AM', 'Jyothi R', 'GR Samskruthi', 'RSV', 'Kiran', 'GR Meta - ig', 'Confirmed'],
  ['12:00 PM', 'Rakesh Kamath', 'Reviva By SSI', 'USV', 'Poornima', 'Housing', 'Done'],
  ['02:30 PM', 'Prathyusha U', 'Ranav Tranquil Haven', 'FN', 'Rejoy', 'Walk-in', 'Confirmed'],
  ['04:00 PM', 'Aditya Singh', 'GR Swara', 'USV', 'Sridhar M', 'Google Ads', 'Pending'],
  ['05:30 PM', 'Sharad Gupta', 'GR Sitara', 'USV', 'Vijay', '99acres', 'Pending'],
];
export const VISIT_TYPE_TONE: Record<string, any> = { USV: 'violet', RSV: 'teal', FN: 'pink' };
export const VISIT_STATUS_TONE: Record<string, any> = { Confirmed: 'green', 'On the way': 'blue', Done: 'gray', Pending: 'amber' };
export const VISIT_PLAN = {
  weekend: { cnt: { usv: 50, rsv: 2, fn: 0 } as Record<string, number>, range: 'Next visits: 07 Nov – 08 Nov 2026', last: 'Last weekend', dates: ['Sat 7 Nov', 'Sat 7 Nov', 'Sun 8 Nov', 'Sun 8 Nov', 'Sun 8 Nov'] },
  weekday: { cnt: { usv: 18, rsv: 4, fn: 1 } as Record<string, number>, range: 'Next visits: 09 Nov – 13 Nov 2026', last: 'Last week', dates: ['Mon 9 Nov', 'Tue 10 Nov', 'Wed 11 Nov', 'Thu 12 Nov', 'Fri 13 Nov'] },
};
/** [lead, project, when, assignee, note] */
export const WA_VISITS: [string, string, string, string, string][] = [
  ['Lokesh N', 'GR Samskruthi', 'Sat 7 Nov, 11:00 AM', 'Kiran', 'Confirmed on WhatsApp'],
  ['Farah Khan', 'GR Swara', 'Sat 7 Nov, 12:30 PM', 'Sridhar M', 'Asked for location pin'],
  ['Suresh Babu', 'Reviva By SSI', 'Sun 8 Nov, 10:00 AM', 'Poornima', 'Coming with parents'],
  ['Meera J', 'GR Sitara', 'Sun 8 Nov, 04:00 PM', 'Vijay', 'Confirmed on WhatsApp'],
  ['Harish P', 'Ranav Tranquil Haven', 'Mon 9 Nov, 11:00 AM', 'Rejoy', 'Wants cab pickup'],
];

/** [lead, project, unit, bhk, value, executive, date] */
export type DealRow = [lead: string, project: string, unit: string, bhk: string, value: string, exec: string, date: string];
export const DEALS: DealRow[] = [
  ['Kavya S', 'GR Samskruthi', 'Tower B · 1204', '3 BHK', '₹ 1.12 Cr', 'Shantha', '05 Nov'],
  ['Manoj Patel', 'Ranav Tranquil Haven', 'Villa 27', '4 BHK', '₹ 2.35 Cr', 'Rejoy', '04 Nov'],
  ['Sneha Reddy', 'GR Swara', 'Block A · 702', '3 BHK', '₹ 98.5 L', 'Sridhar M', '03 Nov'],
  ['Arjun Rao', 'GR Sitara', 'Tower C · 1508', '2 BHK', '₹ 76.2 L', 'Kiran', '02 Nov'],
  ['Neha Gupta', 'Reviva By SSI', 'Wing 2 · 404', '2 BHK', '₹ 82.0 L', 'Vijay', '01 Nov'],
];
export type DealTab = 'pending' | 'requests' | 'rejected' | 'booked';
export const DEAL_CFG: Record<DealTab, { label: string; tone: any; icon: string; value: string; count: string }> = {
  pending: { label: 'Pending approval', tone: 'amber', icon: 'hourglass', value: '₹ 14.6 Cr', count: '12 deals' },
  requests: { label: 'Discount request', tone: 'blue', icon: 'discount', value: '₹ 6.1 Cr', count: '5 requests' },
  rejected: { label: 'Rejected', tone: 'red', icon: 'x', value: '₹ 3.4 Cr', count: '3 deals' },
  booked: { label: 'Booked', tone: 'green', icon: 'circle-check', value: '₹ 21.8 Cr', count: '18 units' },
};
export const DEAL_REJECT_REASONS = ['Discount above 3% not allowed', 'Unit already blocked', 'Payment plan not approved'];

/** Calls by executive: [time, lead, stage then, stage now, result, talk, nthCallToday] */
export type CbyRow = [time: string, lead: string, stage: string, now: string, res: string, talk: string, nth: number];
const CBY_RAW = ['9:18 AM|Rahul Verma|Fresh|Followup|C|3:42', '9:26 AM|Sneha Iyer|Fresh||N|', '9:31 AM|Mohan Das|Fresh|NC|N|', '9:40 AM|Karthik M|USV Fix||C|2:10', '9:52 AM|Anitha R|Followup|USV Fix|C|6:05', '10:04 AM|Sneha Iyer|Fresh||B|', '10:12 AM|Vinod Shetty|NC||N|',
  '10:20 AM|Deepak N|Followup|USV Fix|C|4:48', '10:33 AM|Lavanya P|Fresh|Followup|C|5:20', '10:47 AM|Suresh B|Followup|RSV Fix|C|7:12', '11:02 AM|Meena L|USV Fix||C|1:35', '11:15 AM|Imran Khan|NC|Followup|C|3:02', '11:24 AM|Pooja Hegde|Fresh|Junk|C|0:48',
  '12:40 PM|Prakash T|RSV Fix||C|2:26', '12:52 PM|Farhan A|FN Fix||C|8:40', '1:05 PM|Ganesh Rao|Followup||C|2:58', '2:10 PM|Ritu Sharma|USV Fix||N|', '2:18 PM|Nikhil J|Followup||C|3:30', '2:31 PM|Sneha Iyer|Fresh|Followup|C|4:15', '2:44 PM|Asha Bhat|RSV Fix||C|5:02',
  '2:58 PM|Gopal K|NC||N|', '3:10 PM|Tejas Shetty|Fresh|Followup|C|6:44', '3:22 PM|Divya Menon|Followup||C|2:12', '4:05 PM|Vinod Shetty|NC||S|', '4:16 PM|Neha Gupta|Booked||C|3:18', '4:29 PM|Arjun Nair|Fresh|NC|N|', '4:41 PM|Kavitha Rao|Followup||C|4:50',
  '4:55 PM|Lakshmi N|USV Fix||C|5:36', '5:20 PM|Manoj P|NC||N|', '5:38 PM|Bhavana Rao|Followup||C|5:01', '6:10 PM|Sowmya B|NC|Followup|C|4:22'];
export const CBY: CbyRow[] = (() => {
  const seen: Record<string, number> = {};
  return CBY_RAW.map(x => {
    const c = x.split('|');
    seen[c[1]] = (seen[c[1]] || 0) + 1;
    return [c[0], c[1], c[2], c[3], c[4], c[5], seen[c[1]]] as CbyRow;
  });
})();
export const CBY_STAGE_KEY: Record<string, string> = { 'Fresh': 'fresh', 'Followup': 'fu', 'NC': 'nc', 'USV Fix': 'usv', 'RSV Fix': 'rsv', 'FN Fix': 'fn', 'Booked': 'bk' };
export const CBY_RESULT: Record<string, [string, any]> = { C: ['Connected', 'green'], N: ['Not answered', 'red'], B: ['Busy', 'amber'], S: ['Switched off', 'gray'] };
export const CBY_EXTRA_STAGE: Record<string, any> = { 'Followup': 'amber', 'Junk': 'red' };
