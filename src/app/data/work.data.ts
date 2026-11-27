import { Tone } from '../core/ui';

/** Static sample data for WhatsApp, chat, tasks, reports, team, automation, documents, settings, help, more. Replace with API later. */

export interface WaChat { name: string; last: string; time: string; unread: number; read: boolean; icon?: string; }
export const WA_CHATS: WaChat[] = [
  { name: 'Rahul Sharma', last: 'Sure, Saturday 11 works for us.', time: '10:42 AM', unread: 2, read: false },
  { name: 'Priya Nair', last: 'Can you share the 2 BHK price sheet?', time: '10:15 AM', unread: 1, read: false },
  { name: 'Lokesh N', last: 'Location pin received, thanks', time: '9:58 AM', unread: 0, read: true },
  { name: 'Farah Khan', last: 'Brochure_GR_Swara.pdf', time: '9:30 AM', unread: 3, read: false, icon: 'file-type-pdf' },
  { name: 'Sneha Reddy', last: 'We will come with parents', time: 'Yesterday', unread: 0, read: true },
  { name: 'Manoj Patel', last: 'What is the possession date?', time: 'Yesterday', unread: 1, read: false },
  { name: 'Kavya S', last: 'Loan sanction letter attached', time: 'Wed', unread: 0, read: true, icon: 'paperclip' },
  { name: 'Arjun Rao', last: 'Call me after 6 pm please', time: 'Tue', unread: 0, read: true },
];
export const WA_CAMPAIGNS: { title: string; sub: string; tone: Tone; status: string }[] = [
  { title: 'Diwali offer · GR Samskruthi', sub: 'Sent to 1,240 · 38% read', tone: 'green', status: 'Completed' },
  { title: 'Weekend visit invite', sub: 'Scheduled Sat 7 Nov, 9:00 AM', tone: 'blue', status: 'Scheduled' },
  { title: 'GR Swara launch', sub: 'Sent to 860 · 41% read', tone: 'green', status: 'Completed' },
  { title: 'Price revision notice', sub: 'Draft · 3 templates', tone: 'gray', status: 'Draft' },
];

export interface ChatMsg { dir: 'in' | 'out'; text?: string; doc?: { name: string; meta: string }; time: string; day?: string; }
export const CHAT_MSGS: ChatMsg[] = [
  { dir: 'out', day: 'Yesterday', text: 'Hi Rahul, this is Shantha from SiteCRM. Sharing the GR Samskruthi brochure as discussed.', time: '6:40 PM' },
  { dir: 'out', doc: { name: 'GR_Samskruthi_Brochure.pdf', meta: '4.2 MB · 18 pages' }, time: '6:40 PM' },
  { dir: 'in', text: 'Thanks. Is east facing 3 BHK available on higher floors?', time: '7:02 PM' },
  { dir: 'out', day: 'Today', text: 'Yes, we have 4 east facing units between floors 9 and 14 in Tower B. Would you like to visit this Saturday?', time: '10:31 AM' },
  { dir: 'in', text: 'Sure, Saturday 11 works for us.', time: '10:42 AM' },
  { dir: 'in', text: 'My wife will also come. Please share the location.', time: '10:42 AM' },
];
export const CHAT_QUICK: [string, string][] = [['map-pin', 'Send location'], ['calendar-check', 'Confirm USV'], ['receipt', 'Price sheet'], ['template', 'Templates']];

export interface Task { title: string; who: string; time: string; prio: string; tone: Tone; done: boolean; }
export const TASKS: Task[] = [
  { title: 'Call back Priya Nair with 2 BHK price', who: 'Priya Nair', time: '11:30 AM', prio: 'High', tone: 'red', done: true },
  { title: 'Send floor plan to Rahul Sharma', who: 'Rahul Sharma', time: '12:00 PM', prio: 'Medium', tone: 'amber', done: true },
  { title: 'Confirm cab for Saturday USV', who: 'Ramesh Kumar', time: '01:00 PM', prio: 'Medium', tone: 'amber', done: false },
  { title: 'Collect KYC documents', who: 'Kavya S', time: '03:00 PM', prio: 'High', tone: 'red', done: false },
  { title: 'Update GR Swara price sheet in app', who: 'GR Swara', time: '04:00 PM', prio: 'Low', tone: 'gray', done: true },
  { title: 'Share loan partner list', who: 'Manoj Patel', time: '05:00 PM', prio: 'Low', tone: 'gray', done: false },
  { title: 'Review untouched leads with team', who: 'Team', time: '06:00 PM', prio: 'High', tone: 'red', done: true },
  { title: 'Weekend plan call with Sridhar M', who: 'Sridhar M', time: '06:30 PM', prio: 'Medium', tone: 'amber', done: true },
  { title: 'Send agreement draft to Neha Gupta', who: 'Neha Gupta', time: '07:00 PM', prio: 'Medium', tone: 'amber', done: true },
];

export const REP_HOURS: [number, number, number][] = [[9, 14, 5], [10, 22, 8], [11, 26, 9], [12, 18, 6], [1, 12, 4], [2, 20, 7], [3, 15, 4], [4, 9, 2], [5, 7, 2], [6, 3, 1], [7, 1, 0]];
export const REP_EXEC: [string, number, number, number][] = [['Kiran', 32, 12, 2], ['Shantha', 28, 11, 2], ['Sridhar M', 24, 8, 1], ['Hemanth', 21, 6, 1], ['Poornima', 18, 5, 1], ['Rejoy', 14, 4, 0], ['Vijay', 10, 2, 0]];
export const REP_SUMMARY: [string, Tone, number, string][] = [['phone', 'blue', 147, 'Calls'], ['phone-check', 'green', 48, 'Connected'], ['calendar-repeat', 'amber', 64, 'Follow-ups'], ['map-pin', 'violet', 7, 'USV done'], ['map-pin-check', 'teal', 2, 'RSV done'], ['discount', 'pink', 1, 'FN done'], ['trophy', 'green', 1, 'Bookings'], ['trash', 'red', 17, 'Junk']];
export const REP_SOURCES: [string, number][] = [['GR Meta - ig', 96], ['GR Meta - fb', 74], ['99acres', 48], ['Housing', 36], ['MagicBricks', 28], ['Google Ads', 22], ['Mcube Incoming Call', 9], ['Walk-in', 7]];
export const REP_RANGES = ['Today', 'Yesterday', 'This week', 'This month'];
/** [icon, tone, value, label, target, pct] */
export type RepTarget = [string, Tone, string, string, string, number];
export const REP_TARGETS_TL: RepTarget[] = [['phone', 'blue', '147', 'Calls', 'Target 1,400', 90], ['clock', 'violet', '1h 15m', 'Talk time', 'Target 14h', 91], ['calendar-plus', 'teal', '9', 'Visits scheduled', 'Target 56', 84], ['map-pin', 'green', '7', 'Visits done', 'Target 42', 83]];
export const REP_TARGETS_EX: RepTarget[] = [['phone', 'blue', '31', 'Calls', 'Target 200', 85], ['clock', 'violet', '1h 52m', 'Talk time', 'Target 2h', 7], ['calendar-plus', 'teal', '3', 'Visits scheduled', 'Target 8', 63], ['map-pin', 'green', '1', 'Visits done', 'Target 6', 83]];
export const REP_TIME_CARDS: [string, Tone, string, string][] = [['clock', 'green', '7h 41m', 'Avg working hours'], ['coffee', 'amber', '7h 02m', 'Total breaks'], ['alert-triangle', 'red', '46m', 'Exceeded break time'], ['hourglass', 'violet', '2h 14m', 'Unmarked time']];
/** name, login, working, breaks, exceeded, unmarked */
export const REP_TIME_ROWS: [string, string, string, string, string, string][] = [['Kiran', '9:02 AM', '8h 10m', '58m', '', '12m'], ['Shantha', '9:20 AM', '7h 48m', '1h 05m', '5m', '18m'], ['Sridhar M', '9:05 AM', '8h 02m', '52m', '', ''], ['Hemanth', '9:12 AM', '7h 56m', '1h 20m', '9m', '34m'], ['Poornima', '9:30 AM', '7h 30m', '1h 12m', '12m', '22m'], ['Rejoy', '10:02 AM', '6h 40m', '1h 35m', '20m', '48m'], ['Vijay', '', '', '', '', '']];
export const MY_TIME_CARDS: [string, Tone, string, string][] = [['login', 'blue', '9:12 AM', 'Login time'], ['clock', 'green', '7h 56m', 'Working hours'], ['coffee', 'amber', '1h 20m', 'Total breaks']];
export const MY_BREAKS: { type: string; times: number; clocks: string[]; total: string; exceeded: string }[] = [
  { type: 'Tea break', times: 2, clocks: ['11:02 – 11:19 AM', '4:10 – 4:24 PM'], total: '31m', exceeded: '2m' },
  { type: 'Lunch', times: 1, clocks: ['1:30 – 2:07 PM'], total: '37m', exceeded: '7m' },
  { type: 'Additional break', times: 1, clocks: ['5:10 – 5:22 PM'], total: '12m', exceeded: '' },
];
export const MY_TIME_ROWS: [string, Tone, string, string[], string, boolean][] = [
  ['users', 'violet', 'Meetings', ['12:05 – 12:30 PM · with Rahul Verma'], '25m', false],
  ['wifi-off', 'red', 'Technical issue', ['3:40 – 3:58 PM · No internet'], '18m', false],
  ['hourglass', 'amber', 'Unmarked time', ['10:15 – 10:31 AM, 2:20 – 2:38 PM', 'No call and nothing marked'], '34m', true],
];

export interface TeamMember { name: string; role: string; status: 'on' | 'busy' | 'off'; line: string; login: string; calls: number; visits: number; att: 'Present' | 'Late' | 'Leave'; }
export const TEAM: TeamMember[] = [
  { name: 'Kiran', role: 'Sr. sales executive', status: 'on', line: 'In a call · 3m', login: '09:12 AM', calls: 32, visits: 2, att: 'Present' },
  { name: 'Shantha', role: 'Sales executive', status: 'on', line: 'Online', login: '09:20 AM', calls: 28, visits: 2, att: 'Present' },
  { name: 'Sridhar M', role: 'Sales executive', status: 'busy', line: 'At GR Swara site', login: '09:05 AM', calls: 24, visits: 1, att: 'Present' },
  { name: 'Hemanth', role: 'Sales executive', status: 'on', line: 'Online', login: '09:48 AM', calls: 21, visits: 1, att: 'Late' },
  { name: 'Poornima', role: 'Pre-sales', status: 'on', line: 'Online', login: '09:30 AM', calls: 18, visits: 1, att: 'Present' },
  { name: 'Rejoy', role: 'Sales executive', status: 'off', line: 'Last seen 12:40 PM', login: '10:02 AM', calls: 14, visits: 0, att: 'Late' },
  { name: 'Vijay', role: 'Sales executive', status: 'off', line: 'On leave', login: '—', calls: 0, visits: 0, att: 'Leave' },
];
export const ATT_TONE: Record<string, Tone> = { Present: 'green', Late: 'amber', Leave: 'gray' };
export const TEAM_WEEK: [string, string][] = [['M', 'g'], ['T', 'g'], ['W', 'g'], ['T', 'a'], ['F', 'g'], ['S', 'n'], ['S', 'n']];
export const WEEK_COL: Record<string, [string, string]> = { g: ['#ECFDF3', '#067647'], a: ['#FFFAEB', '#B54708'], n: ['#F2F4F7', '#98A2B3'] };

export interface AutoRule { icon: string; tone: Tone; title: string; desc: string; from: string; to: string; on: boolean; }
export const AUTOMATION: AutoRule[] = [
  { icon: 'user-share', tone: 'blue', title: 'Auto-assign new leads', desc: 'Round robin across 6 executives, skipping anyone on leave.', from: 'New lead', to: 'Assign', on: true },
  { icon: 'brand-whatsapp', tone: 'green', title: 'Missed call auto reply', desc: 'Send a WhatsApp with brochure when a call is missed.', from: 'Missed call', to: 'WhatsApp', on: true },
  { icon: 'bell-ringing', tone: 'amber', title: 'Follow-up reminders', desc: 'Notify 15 min before every scheduled follow-up.', from: 'Follow-up due', to: 'Push', on: true },
  { icon: 'alert-triangle', tone: 'red', title: 'Untouched lead escalation', desc: 'Alert team leader if a lead is not called within 2 hours.', from: '2h idle', to: 'Alert TL', on: true },
  { icon: 'calendar-check', tone: 'violet', title: 'Site visit confirmation', desc: 'Send location pin and executive details a day before USV.', from: 'USV Fix', to: 'WhatsApp', on: true },
  { icon: 'sparkles', tone: 'pink', title: 'AI junk detection', desc: 'Flag wrong numbers and broker enquiries automatically.', from: 'New lead', to: 'AI score', on: false },
  { icon: 'mail', tone: 'teal', title: 'Weekly report email', desc: 'Activities and hourly report every Monday 9 AM.', from: 'Monday', to: 'Email', on: false },
];

export const DOC_FOLDERS: [string, Tone, string, string][] = [['book-2', 'blue', 'Brochures', '12 files'], ['receipt', 'green', 'Price sheets', '8 files'], ['layout', 'violet', 'Floor plans', '24 files'], ['file-certificate', 'amber', 'Agreements', '18 files'], ['id-badge-2', 'pink', 'KYC', '46 files'], ['photo', 'teal', 'Site photos', '132 files']];
export const DOC_RECENT: [string, Tone, string, string, string][] = [['file-type-pdf', 'red', 'GR_Samskruthi_Brochure.pdf', '4.2 MB · GR Samskruthi', 'Today'], ['file-spreadsheet', 'green', 'GR_Swara_Price_Nov26.xlsx', '320 KB · GR Swara', 'Today'], ['file-type-pdf', 'red', 'Tower_B_Floor_Plans.pdf', '8.9 MB · GR Samskruthi', 'Yesterday'], ['file-type-pdf', 'red', 'Kavya_S_Booking_Form.pdf', '1.1 MB · Agreement', 'Wed'], ['photo', 'teal', 'Reviva_Clubhouse.jpg', '2.4 MB · Reviva By SSI', 'Tue']];

export type SetRow = { icon: string; tone: Tone; label: string; sub?: string; toggle?: boolean; value?: string; };
export const SETTINGS_GROUPS: { group: string; rows: SetRow[] }[] = [
  { group: 'Account', rows: [
    { icon: 'user', tone: 'blue', label: 'Profile', sub: 'Name, photo, phone' },
    { icon: 'bell', tone: 'amber', label: 'Notifications', sub: 'Follow-ups, missed calls, leads' },
    { icon: 'lock', tone: 'gray', label: 'Password and security' },
    { icon: 'language', tone: 'teal', label: 'Language', value: 'English' }] },
  { group: 'Calling', rows: [
    { icon: 'microphone', tone: 'red', label: 'Record calls', sub: 'Upload after each call', toggle: true },
    { icon: 'device-mobile', tone: 'violet', label: 'Call widget', sub: 'Show after calls to update status', toggle: true },
    { icon: 'antenna-bars-5', tone: 'green', label: 'Calling SIM', value: 'SIM 1' }] },
  { group: 'App', rows: [
    { icon: 'moon', tone: 'gray', label: 'Dark mode', toggle: false },
    { icon: 'address-book', tone: 'blue', label: 'Sync contacts', toggle: true },
    { icon: 'cloud-off', tone: 'amber', label: 'Offline mode', sub: 'Work without data, sync later', toggle: false }] },
];

export const HELP_FAQ = ['How do I update a lead status after a call?', 'Why are my call recordings not uploading?', 'How to fix a weekend site visit plan?', 'How does lead auto-assignment work?', 'How to merge duplicate leads?'];
export const HELP_GUIDES: [string, Tone, string, string][] = [['player-play', 'red', 'Videos', '12 guides'], ['book', 'blue', 'Manual', 'PDF · 2 MB'], ['message-report', 'amber', 'Report bug', 'Send logs']];

export interface MoreItem { icon: string; tone: Tone; label: string; sub: string; go: string; badge?: string; badgeTone?: Tone; leaderOnly?: boolean; }
export const MORE_GROUPS: { group: string; items: MoreItem[] }[] = [
  { group: 'Sales', items: [
    { icon: 'address-book', tone: 'blue', label: 'Contacts', sub: 'Customers and channel partners', go: 'contacts', badge: '2,316' },
    { icon: 'building', tone: 'violet', label: 'Properties', sub: 'Projects, brochures, price sheets', go: 'properties', badge: '5' },
    { icon: 'file-dollar', tone: 'green', label: 'Deals', sub: 'Pending, requests, booked', go: 'deals', badge: '12' }] },
  { group: 'Communication', items: [
    { icon: 'phone', tone: 'blue', label: 'Calls', sub: 'Call log and recordings', go: 'calls', badge: '1', badgeTone: 'red' },
    { icon: 'brand-whatsapp', tone: 'green', label: 'WhatsApp', sub: 'Chats and campaigns', go: 'whatsapp', badge: '12', badgeTone: 'green' }] },
  { group: 'Work', items: [
    { icon: 'sparkles', tone: 'blue', label: 'Assistant', sub: 'Ask about leads, deals and reports', go: 'assistant' },
    { icon: 'calendar-time', tone: 'blue', label: 'My planner', sub: 'Your own plan for the day', go: 'planner' },
    { icon: 'building', tone: 'violet', label: 'Inventory', sub: 'Units, parking and bookings', go: 'inventory' },
    { icon: 'clipboard-check', tone: 'green', label: 'Day summary', sub: 'Your day before check-out', go: 'daysummary' },
    { icon: 'checklist', tone: 'amber', label: 'Tasks', sub: 'Your to-do list', go: 'tasks', badge: '4' },
    { icon: 'chart-bar', tone: 'teal', label: 'Reports', sub: 'Activities, hourly, sources', go: 'reports' },
    { icon: 'users-group', tone: 'pink', label: 'Team', sub: 'Executives and attendance', go: 'team', badge: '5 online', leaderOnly: true },
    { icon: 'bolt', tone: 'orange', label: 'Automation', sub: 'Rules and auto replies', go: 'automation', leaderOnly: true },
    { icon: 'folder', tone: 'violet', label: 'Documents', sub: 'Brochures, plans, KYC', go: 'documents' },
    { icon: 'logs', tone: 'blue', label: 'Logs', sub: 'Audit and error logs', go: 'logs' }] },
  { group: 'Account', items: [
    { icon: 'settings', tone: 'gray', label: 'Settings', sub: 'Profile, calling, app', go: 'settings' },
    { icon: 'lifebuoy', tone: 'blue', label: 'Help & support', sub: 'FAQs, guides, contact us', go: 'help' },
    { icon: 'message-report', tone: 'amber', label: 'System messages', sub: 'Popups shown when something fails', go: 'messages' }] },
];

/** Team day report (WhatsApp share preview): name, calls, connected, talk, fixed, done */
export const TEAM_DAY_ROWS: [string, number, number, string, number, number][] = [['Kiran', 214, 96, '2h 20m', 9, 6], ['Shantha', 162, 71, '1h 41m', 6, 4], ['Sridhar M', 148, 64, '1h 30m', 5, 3], ['Hemanth', 31, 22, '1h 52m', 3, 1], ['Poornima', 96, 40, '58m', 2, 1], ['Rejoy', 40, 15, '22m', 1, 0], ['Vijay', 0, 0, '0m', 0, 0]];
