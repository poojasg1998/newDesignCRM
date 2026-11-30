/** STATIC SAMPLE DATA for leads / lead detail / calls / contacts / properties. Replace with API calls later. */
import { Tone } from '../core/ui';

/** [key, label, count] */
export const LEAD_TABS: [string, string, string | number][] = [
  ['all', 'All', '1,248'], ['unique', 'Unique', '1,102'], ['duplicate', 'Duplicate', 146], ['untouched', 'Untouched', 11],
  ['gfollowup', 'G.Followups', 64], ['nc', 'NC', 99], ['inactive', 'Inactive', 67], ['junk', 'Junk', 17], ['feedback', 'Feedback', 23],
];
export const JUNK_REASONS = ['Wrong number', 'Not interested', 'Budget mismatch', 'Broker enquiry', 'Location issue', 'Duplicate enquiry'];
export const DUP_AGO = ['2d', '5d', '1w', '3d', '2w', '6d', '4d'];
export const UNTOUCHED_MIN = [25, 40, 55, 70, 95, 120, 150, 180];
export const FEEDBACK_NOTES = ['Liked clubhouse', 'Wants east facing', 'Price is high', 'Loved the views', 'Needs parking', 'Visiting again', 'Discussing at home'];

/* ---------- lead detail ---------- */
export const LEAD_TABS_DETAIL = (): [string, string, (string | number)?][] => [['details', 'Details'], ['activity', 'Lead history', 8], ['calls', 'Call history', '7 · 4']];
export const LEAD_STEPS: { label: string; state: 'dn' | 'cu' | '' }[] = [
  { label: 'Fresh', state: 'dn' }, { label: 'Follow-up', state: 'dn' }, { label: 'USV', state: 'cu' }, { label: 'RSV', state: '' }, { label: 'FN', state: '' }, { label: 'Booked', state: '' },
];
export const LEAD_REQUIREMENT: [string, string][] = [
  ['Enquired project', 'GR Samskruthi'], ['Preferred location', 'Sarjapur Road'], ['Property type', 'Apartment'], ['Size', '3 BHK · 1,650 sq.ft'],
  ['Budget', '₹ 95 L – 1.1 Cr'], ['Possession', 'By Dec 2027'], ['Purpose', 'Self use'], ['Loan', 'Pre-approved'],
];
export const LEAD_EXECS: { name: string; on: boolean; done: boolean }[] = [
  { name: 'Kiran', on: false, done: true }, { name: 'Shantha', on: true, done: true }, { name: 'Poornima', on: false, done: false }, { name: 'Hemanth', on: false, done: false },
];
export const LEAD_ASSIGN: { label: string; value: string; style?: string }[] = [
  { label: 'Stage', value: 'Fresh' }, { label: 'Assigned to', value: 'Shantha' }, { label: 'Assigned on', value: '06 Nov 2026, 11:13 AM' },
  { label: 'Status', value: 'Not visited' }, { label: 'Project', value: 'GR Samskruthi' }, { label: 'Registration', value: 'REGISTERED', style: 'color:var(--green-d)' },
];

/* ---------- lead history / call history ---------- */
/** [kind, icon, tone, title, desc, change [from, to, isStage] | null, remark, who, time] */
export type LHEvent = [string, string, Tone, string, string, [string, string, number] | null, string, string, string];
export const LH: [date: string, weekday: string, events: LHEvent[]][] = [
  ['6 Nov 2026', 'Friday', [
    ['visit', 'map-pin', 'violet', 'Site visit fixed', 'USV at GR Samskruthi · Sat 8 Nov, 11:00 AM', null, 'Coming with spouse', 'Shantha', '10:10 AM'],
    ['stage', 'arrows-exchange', 'violet', 'Stage changed', '', ['G.Followup', 'USV Fix', 1], '', 'Shantha', '10:09 AM'],
    ['call', 'phone-check', 'green', 'Call connected · 4m 12s', '', null, 'Interested in 3 BHK east facing', 'Shantha', '10:05 AM']]],
  ['5 Nov 2026', 'Thursday', [
    ['fu', 'calendar-time', 'amber', 'Follow-up set', 'Call back on 6 Nov, 10:00 AM', null, '', 'Kiran', '5:10 PM'],
    ['call', 'phone-x', 'red', 'Missed incoming call', 'The client called and the call was not picked up.', null, 'Kiran was busy', 'Kiran', '4:12 PM'],
    ['other', 'user-share', 'blue', 'Lead reassigned', '', ['Kiran', 'Shantha', 0], '', 'Kishor R', '11:00 AM']]],
  ['4 Nov 2026', 'Wednesday', [
    ['stage', 'arrows-exchange', 'violet', 'Stage changed', '', ['Fresh', 'G.Followup', 1], 'Asked to call after 6 PM', 'Kiran', '6:20 PM']]],
  ['11 Jul 2026', 'Saturday', [
    ['other', 'sparkles', 'blue', 'Lead created · AI qualified', 'From GR Meta - ig for GR Samskruthi', null, '', 'System', '3:49 AM']]],
];
/** [time, duration, in|out, status, executive] */
export type CHCall = [string, string, string, string, string];
export const CH: [date: string, weekday: string, calls: CHCall[]][] = [
  ['6 Nov 2026', 'Friday', [['10:05 AM', '00:04:12', 'out', 'Answered', 'Shantha']]],
  ['5 Nov 2026', 'Thursday', [['5:04 PM', '00:02:32', 'in', 'Answered', 'Kiran'], ['4:12 PM', '', 'in', 'Not connected', 'Kiran'], ['4:10 PM', '', 'out', 'Busy', 'Kiran']]],
  ['4 Nov 2026', 'Wednesday', [['6:15 PM', '00:00:52', 'out', 'Answered', 'Kiran']]],
  ['3 Nov 2026', 'Tuesday', [['11:20 AM', '00:01:48', 'in', 'Answered', 'Kiran'], ['11:02 AM', '', 'out', 'Not connected', 'Kiran']]],
];
export const MONF: Record<string, string> = { Jan: 'January', Feb: 'February', Mar: 'March', Apr: 'April', May: 'May', Jun: 'June', Jul: 'July', Aug: 'August', Sep: 'September', Oct: 'October', Nov: 'November', Dec: 'December' };
export function dayLabel(d: string, w: string) {
  const p = d.split(' ');
  return d === '6 Nov 2026' ? 'Today' : d === '5 Nov 2026' ? 'Yesterday' : `${w}, ${p[0]} ${MONF[p[1]] || p[1]}`;
}

/* ---------- update status sheet ---------- */
export const UPD_OUTCOMES = ['Interested', 'Call back later', 'Busy', 'Not reachable', 'Needs loan help'];
export const UPD_DATES = ['Today', 'Tomorrow', 'Sat, 8 Nov', 'Mon, 10 Nov'];
export const UPD_TIMES = ['10:00 AM', '11:30 AM', '02:00 PM', '04:30 PM', '06:00 PM'];

/* ---------- add lead ---------- */
export const ADD_CONFIGS = ['1 BHK', '2 BHK', '3 BHK', '4 BHK', 'Villa'];
export const ADD_SOURCES = ['Walk-in', 'GR Meta - ig', '99acres', 'Housing', 'Homes247'];

/* ---------- calls ---------- */
/** [name, executive, time, duration, in|out, connected(1/0), seconds] */
export type CallRow = [string, string, string, string, string, number, number];
export const CALLS: CallRow[] = [
  ['Harshaprasad', 'Sridhar M', '1:58 PM', '00:00:18', 'out', 1, 18], ['Manisha Kumari', 'Sridhar M', '1:57 PM', '00:00:15', 'out', 1, 15],
  ['Ramakrishna', 'Kiran', '1:55 PM', '00:00:00', 'out', 0, 0], ['Suraj Kumar', 'Shantha', '1:52 PM', '00:02:41', 'in', 1, 161],
  ['Vijay Thayappa', 'Hemanth', '1:50 PM', '00:00:00', 'out', 0, 0], ['Lakshmi Devi', 'Poornima', '1:46 PM', '00:01:05', 'out', 1, 65],
  ['Naveen K', 'Rejoy', '1:41 PM', '00:00:00', 'out', 0, 0],
];
export const CALLS_EXTRA_CONNECTED: CallRow[] = [['Gowtham S', 'Vijay', '1:38 PM', '00:03:12', 'in', 1, 192]];
export const CALLS_EXTRA_NC: CallRow[] = [['Bhavana R', 'Kiran', '1:35 PM', '00:00:00', 'out', 0, 0], ['Imran Pasha', 'Shantha', '1:31 PM', '00:00:00', 'out', 0, 0]];
export const CALL_STATS: { key: string; label: string; n: number; icon: string; tone: Tone }[] = [
  { key: 'all', label: 'Total', n: 147, icon: 'phone', tone: 'blue' }, { key: 'connected', label: 'Connected', n: 48, icon: 'phone-check', tone: 'green' },
  { key: 'nc', label: 'Not connected', n: 99, icon: 'phone-off', tone: 'violet' }, { key: 'missed', label: 'Missed', n: 1, icon: 'phone-x', tone: 'red' },
];
export const CALL_RANGES = ['Today', 'Yesterday', 'Last 7 days', 'Custom'];

/* ---------- contacts ---------- */
export type Contact = [name: string, kind: string, phone: string];
export const CONTACT_GROUPS: Record<string, Contact[]> = {
  A: [['Aditya Singh', 'Customer', '98111 •••24'], ['Ankita Gupta', 'Customer', '99022 •••81']],
  B: [['Bhavana R', 'Customer', '90876 •••12'], ['BuildRight Realty', 'Channel partner', '80951 •••30']],
  D: [['Deepak Raj', 'Customer', '98450 •••67'], ['Divya Menon', 'Customer', '93456 •••45']],
  H: [['HomeKey Associates', 'Channel partner', '80412 •••55'], ['Harish P', 'Customer', '97311 •••09']],
  K: [['Kavya S', 'Customer', '99876 •••21']],
};
export const CONTACT_EXTRA_CP: Contact = ['Asha Properties', 'Channel partner', '80224 •••71'];
export const CONTACT_KIND_TONE: Record<string, Tone> = { Customer: 'blue', 'Channel partner': 'violet' };

/* ---------- properties ---------- */
export interface Property { name: string; loc: string; config: string; price: string; avail: string; grad: [string, string]; tag: string }
export const PROPERTIES: Property[] = [
  { name: 'GR Samskruthi', loc: 'Sarjapur Road', config: '2, 3 BHK', price: '₹ 78 L – 1.2 Cr', avail: '86 of 420', grad: ['#2563EB', '#0E1E3D'], tag: 'Ready by Dec 2027' },
  { name: 'GR Sitara', loc: 'Whitefield', config: '2, 3 BHK', price: '₹ 72 L – 1.1 Cr', avail: '42 of 312', grad: ['#7A5AF8', '#2E1A78'], tag: 'Under construction' },
  { name: 'GR Swara', loc: 'Hennur Road', config: '3 BHK', price: '₹ 95 L – 1.4 Cr', avail: '64 of 280', grad: ['#0BA5EC', '#0B3B66'], tag: 'New launch' },
  { name: 'Reviva By SSI', loc: 'Electronic City', config: '2 BHK', price: '₹ 64 – 82 L', avail: '21 of 196', grad: ['#12B76A', '#064E3B'], tag: 'Ready to move' },
  { name: 'Ranav Tranquil Haven', loc: 'Devanahalli', config: '4 BHK Villa', price: '₹ 2.1 – 2.9 Cr', avail: '9 of 64', grad: ['#F79009', '#7A2E0E'], tag: 'Villas · Gated' },
];
export const PROPERTY_FILTERS = ['All', 'Apartments', 'Villas', 'Ready to move', 'New launch'];
export const BUILDING_HEIGHTS = [54, 86, 70, 100, 62];
