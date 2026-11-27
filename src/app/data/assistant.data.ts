import { Tone } from '../core/ui';

/**
 * Assistant "brain" (prototype AIBRAIN) as typed data. Answers are lists of structured blocks, not HTML strings.
 * Sample answers only: later the API returns the same block shapes (or this file is replaced by the service call).
 */

/** Inline text segment of a paragraph. */
export type Seg = string | { b: string } | { hl: string } | { pill: [text: string, tone: Tone] };

export type AiRowPart =
  | { k: 'num'; n: number; tone: Tone }
  | { k: 'icon'; name: string }
  | { k: 'tx'; b: string; s: string; pill?: [string, Tone] }
  | { k: 'go'; route: string; label: string }
  | { k: 'val'; v: string }
  | { k: 'av'; name: string; tone: Tone; b: string; s: string; amt: string; tag: string };
export type AiRow = AiRowPart[];

export type AiBtn =
  | { k: 'go'; route: string; label: string; icon?: string; pri?: boolean }
  | { k: 'ask'; id: string; label: string; icon?: string }
  | { k: 'copy'; label: string };

export interface AiBars { title: string; right: string; vals: number[]; labs: string[] }

export type AiBlock =
  | { t: 'p'; segs: Seg[] }
  | { t: 'kpi'; items: [label: string, value: string, cls?: string][] }
  | { t: 'rows'; rows: AiRow[] }
  | { t: 'panel'; rows?: AiRow[]; bars?: AiBars }
  | { t: 'btns'; items: AiBtn[] }
  | { t: 'src'; text: string }
  | { t: 'note'; icon: string; text: string }
  | { t: 'next'; items: { id: string; label: string }[] }
  | { t: 'confirm'; icon: string; title: string; lines: [string, string][]; done: string }
  | { t: 'table'; head: string[]; rows: (string | number)[][]; lo?: { col: number; below: number } }
  | { t: 'wa'; text: string };

export interface AiCtx { tl: boolean; me: string; lead: string }
export interface AiRoutes { od: string; sv: string; leads: string; inv: string; rep: string; wa: string; lead: string; deals: string }
export const AI_ROUTES: AiRoutes = { od: 'followups', sv: 'visits', leads: 'leads', inv: 'inventory', rep: 'reports', wa: 'chat', lead: 'lead', deals: 'deals' };
export const AI_LEAD = 'Rahul Sharma';

export interface AiEntry {
  id: string; g?: 'Ask' | 'Write' | 'Do'; ic?: string; q: string; s: string; hide?: boolean; re: RegExp; a: () => AiBlock[];
}
export interface AiGroup { g: string; sub?: string; items: { id: string; ic: string; q: string }[] }

const R = AI_ROUTES;
const p = (...segs: Seg[]): AiBlock => ({ t: 'p', segs });
const kp = (items: [string, string, string?][]): AiBlock => ({ t: 'kpi', items });
const num = (n: number, tone: Tone = 'blue'): AiRowPart => ({ k: 'num', n, tone });
const tx = (b: string, s: string, pill?: [string, Tone]): AiRowPart => ({ k: 'tx', b, s, pill });
const go = (route: string, label: string): AiRowPart => ({ k: 'go', route, label });
const ico = (name: string): AiRowPart => ({ k: 'icon', name });
const val = (v: string): AiRowPart => ({ k: 'val', v });
const gob = (route: string, label: string, icon?: string, pri?: boolean): AiBtn => ({ k: 'go', route, label, icon, pri });
const askb = (id: string, label: string, icon?: string): AiBtn => ({ k: 'ask', id, label, icon });
const btns = (...items: (AiBtn | null | undefined | false)[]): AiBlock => ({ t: 'btns', items: items.filter(Boolean) as AiBtn[] });
const src = (t: string): AiBlock => ({ t: 'src', text: `From ${t} · as of 10:42 AM` });

/** Build the brain for one user (leader vs executive). */
export function aiBrain(ctx: AiCtx) {
  const { tl, me } = ctx, L = ctx.lead, F = L.split(' ')[0];
  const draft = (short: boolean) => short
    ? `Hi ${F}, the east-facing 3 BHK at GR Samskruthi is still available. Can you visit this Saturday at 11:00 AM? - ${me}`
    : `Hi ${F}, thank you for your time on the call. As discussed, the east-facing 3 BHK at GR Samskruthi is still available. Shall I block Saturday 11:00 AM for your site visit? I will share the location once you confirm. - ${me}, SiteCRM`;
  const waCard = (short: boolean): AiBlock[] => [
    { t: 'wa', text: draft(short) },
    btns({ k: 'copy', label: 'Copy' }, gob(R.wa, 'Open in WhatsApp', 'brand-whatsapp'), !short && askb('wa2', 'Make it shorter')),
    { t: 'note', icon: 'info-circle', text: 'Nothing is sent until you press send in WhatsApp.' },
  ];
  const next = (...ids: string[]): AiBlock => ({ t: 'next', items: ids.filter(k => A[k] && !A[k].hide).map(k => ({ id: k, label: A[k].s })) });
  const confirm = (icon: string, title: string, lines: [string, string][], done: string): AiBlock => ({ t: 'confirm', icon, title, lines, done });

  const A: Record<string, AiEntry> = {
    today: { id: 'today', g: 'Ask', ic: 'checklist', q: 'What should I do first today?', s: "Today's priorities", re: /today|first|priorit|plan my|what should/i, a: () => [
      kp([['Overdue follow-ups', '3', 'c-red'], ['Site visits today', '2'], ['Fresh, not called', tl ? '12' : '4']]),
      p('Here is what needs you first, in this order:'),
      { t: 'rows', rows: [
        [num(1, 'red'), tx('3 follow-ups are overdue', 'Oldest: Anitha R, due yesterday 4:00 PM'), go(R.od, 'Open')],
        [num(2, 'violet'), tx('2 site visits today', 'Karthik M 11:30 AM · Sneha Iyer 4:00 PM'), go(R.sv, 'Open')],
        [num(3), tl ? tx('12 fresh leads not called yet', 'Across the team. 5 are with Kiran') : tx('4 fresh leads not called yet', 'Assigned to you this morning'), go(R.leads, 'Open')],
        ...(tl ? [[num(4, 'amber'), tx('1 booking request is waiting for you', 'Unit A-301 with car parking P-04'), go(R.inv, 'Open')] as AiRow] : []),
      ] },
      src('Follow-ups, Site visits, Leads'), next('hot', 'pay', 'fu'),
    ] },
    hot: { id: 'hot', g: 'Ask', ic: 'flame', q: 'Which hot leads were not called in the last 3 days?', s: 'Hot leads not called', re: /hot|not called|no call|untouched|pending call/i, a: () => [
      p(`${tl ? '4 hot leads have' : '2 of your hot leads have'} had no call for 3 days or more:`),
      { t: 'rows', rows: [
        [tx('Meera Iyer', `GR Sitara · last call 5 days ago${tl ? ' · Kiran' : ''}`, ['USV Done', 'green'])],
        [tx('Arjun Rao', `GR Samskruthi · last call 4 days ago${tl ? ' · Hemanth' : ''}`, ['RSV Fix', 'violet'])],
        ...(tl ? [
          [tx('Sanjana Pillai', 'GR Swara · last call 4 days ago · Sridhar M', ['FN Fix', 'pink'])] as AiRow,
          [tx('Vikram Nair', 'Reviva By SSI · last call 3 days ago · Hemanth', ['USV Done', 'green'])] as AiRow,
        ] : []),
      ] },
      btns(gob(R.leads, 'Open these leads', 'users', true), tl && askb('assign', 'Assign to someone', 'user-share')),
      src('Leads and Call log'), next('lead', 'wa'),
    ] },
    lead: { id: 'lead', g: 'Write', ic: 'file-description', q: `Summarise ${L}`, s: `Summarise ${F}`, re: /summar|about this lead|tell me about|history of/i, a: () => [
      p({ b: L }, { pill: ['USV Fix', 'teal'] }),
      { t: 'rows', rows: [
        [ico('home'), tx('Looking for', '3 BHK, east facing, GR Samskruthi · budget ₹ 1.0 to 1.1 Cr')],
        [ico('phone'), tx('Calls', '7 calls, 4 connected, talk time 9m 24s')],
        [ico('brand-whatsapp'), tx('Last contact', 'WhatsApp today 10:42 AM: agreed to Saturday 11:00 AM, wife will also come')],
        [ico('map-pin'), tx('Site visit', 'First visit fixed for Saturday 11:00 AM')],
      ] },
      p({ b: 'Suggested next step:' }, ' send the location today and confirm the visit one day before.'),
      btns(gob(R.lead, 'Open lead', 'user', true), askb('wa', 'Write WhatsApp', 'brand-whatsapp'), askb('fu', 'Set follow-up', 'calendar-plus')),
      src('Lead history, Call log, WhatsApp'),
    ] },
    wa: { id: 'wa', g: 'Write', ic: 'brand-whatsapp', q: `Write a WhatsApp follow-up for ${L}`, s: 'Write a WhatsApp', re: /whatsapp|draft|write|message|reply/i, a: () => [
      p(`Here is a draft for ${L}. You can edit it before sending.`), ...waCard(false),
    ] },
    wa2: { id: 'wa2', hide: true, q: 'Make it shorter', s: 'Shorter', re: /shorter|short/i, a: () => [p('Shorter version:'), ...waCard(true)] },
    team: { id: 'team', g: 'Ask', ic: 'chart-bar', q: tl ? 'How did my team do this week?' : 'How did I do this week?', s: tl ? 'Team this week' : 'My week', re: /team|week|perform|my numbers|how did|report/i, a: () => tl ? [
      p('This week so far (Mon to Fri):'),
      { t: 'table', head: ['Executive', 'Calls', 'Connected', 'Visits', 'Booked'], lo: { col: 1, below: 150 },
        rows: [['Kiran', 212, 88, 6, 1], ['Shantha', 187, 79, 5, 1], ['Sridhar M', 143, 51, 3, 0], ['Hemanth', 121, 40, 2, 0]] },
      { t: 'panel', bars: { title: 'Team calls per day', right: '147 today', vals: [118, 131, 126, 139, 147], labs: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'] } },
      p('Calls are 8% higher than last week. ', { b: 'Sridhar M and Hemanth are below the 150 call target.' }, ' Kiran has the best connect rate (42%).'),
      btns(gob(R.rep, 'Open full report', 'chart-bar', true)), src('Reports: Activities and hourly'), next('hot', 'pay'),
    ] : [
      p('Your week so far (Mon to Fri):'),
      kp([['Calls', '121'], ['Connected', '40'], ['Site visits', '2'], ['Booked', '0']]),
      { t: 'panel', bars: { title: 'Your calls per day', right: '31 today', vals: [19, 24, 22, 25, 31], labs: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'] } },
      p('You are ', { b: '29 calls short' }, ' of the weekly target of 150. Your connect rate is 33%.'),
      btns(gob(R.rep, 'Open my report', 'chart-bar', true)), src('Reports: My activity'), next('today', 'hot'),
    ] },
    inv: { id: 'inv', g: 'Ask', ic: 'building', q: 'Which 3 BHK units are available?', s: 'Available units', re: /unit|inventory|available|bhk|parking|flat/i, a: () => [
      kp([['Available', '5', 'c-green'], ['On hold', '1', 'c-amber'], ['Booked', '4']]),
      p('3 of the five 3 BHK units are available in Tower A:'),
      { t: 'rows', rows: [
        [tx('A-102', '1st floor · West · 1,540 sq ft', ['Available', 'green']), val('₹ 1.05 Cr')],
        [tx('A-302', '3rd floor · West · 1,540 sq ft', ['Available', 'green']), val('₹ 1.08 Cr')],
        [tx('A-402', '4th floor · West · 1,540 sq ft', ['Available', 'green']), val('₹ 1.095 Cr')],
      ] },
      p('6 car parking slots are free. A-502 is booked and A-202 is booked with a payment overdue.'),
      btns(gob(R.inv, 'Open inventory', 'building', true)), src('Inventory'), next('pay'),
    ] },
    pay: { id: 'pay', g: 'Ask', ic: 'currency-rupee', q: 'Which payments are overdue?', s: 'Overdue payments', re: /payment|overdue|instal|collect|due amount/i, a: () => [
      kp([['Overdue', '₹ 22.7 L', 'c-red'], ['Due this month', '₹ 16.9 L', 'c-amber'], ['Received', '₹ 1.42 Cr']]),
      p({ hl: '1 payment is overdue' }, ' and 1 more is due this month.'),
      { t: 'panel',
        rows: [
          [{ k: 'av', name: 'Pooja Menon', tone: 'red', b: 'Pooja Menon · A-202', s: 'On agreement · due 03 Nov', amt: '₹ 22.7 L', tag: '3 days late' }],
          [{ k: 'av', name: 'Karthik Gowda', tone: 'amber', b: 'Karthik Gowda · A-401', s: 'On agreement · due 18 Nov', amt: '₹ 16.9 L', tag: 'Due soon' }],
        ],
        bars: { title: 'Payments received, last 6 months', right: '₹ 38 L in Nov', vals: [16, 23, 19, 30, 25, 38], labs: ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'] } },
      btns(gob(R.deals, 'Open deals', 'file-dollar', true), gob(R.wa, 'Send reminder', 'brand-whatsapp')), src('Deals: After booking'), next('inv', 'today'),
    ] },
    assign: { id: 'assign', g: 'Do', ic: 'user-share', q: 'Assign the 12 untouched leads to Shantha', s: 'Assign leads', hide: !tl, re: /assign|transfer|give .* leads/i, a: () => tl ? [
      p('I can do that. Please check and confirm:'),
      confirm('user-share', 'Assign leads', [['Leads', '12 untouched leads'], ['Give to', 'Shantha'], ['Her open leads', '38 now, 50 after'], ['She will be told', 'App notification']], '12 leads assigned to Shantha. She has been notified.'),
      { t: 'note', icon: 'shield-check', text: 'This is saved in the audit log under your name.' },
    ] : [
      p('Only a team leader can assign leads, so I cannot do this from your login.'),
      p('I can show your own leads that still need a call.'), next('hot', 'today'),
    ] },
    fu: { id: 'fu', g: 'Do', ic: 'calendar-plus', q: `Set a follow-up with ${L} tomorrow at 11 AM`, s: 'Set a follow-up', re: /(set|add|schedule|create|remind).*(follow|call|visit|remind)|remind me/i, a: () => [
      p('Ready to save. Please check and confirm:'),
      confirm('calendar-plus', 'New follow-up', [['Lead', L], ['When', 'Sat, 7 Nov 2026 · 11:00 AM'], ['Note', 'Confirm the site visit'], ['Reminder', '15 minutes before']], `Follow-up saved for ${L}. It is also in your planner.`),
    ] },
  };

  /** Match order (most specific first), same as the prototype. */
  const ORDER = ['assign', 'fu', 'wa2', 'wa', 'pay', 'inv', 'team', 'hot', 'lead', 'today'];
  const fallback = (): AiBlock[] => [
    p('I can only answer from your CRM: leads, follow-ups, calls, site visits, deals, payments, inventory and team reports. I could not match that question in this sample.'),
    p('Try one of these:'), next('today', 'hot', 'pay', 'inv', 'team'),
  ];
  const list = Object.values(A).filter(x => !x.hide);
  const groups = (): AiGroup[] => ([['Ask', ''], ['Write', ''], ['Do', 'asks you to confirm first']] as const)
    .map(([g, sub]) => ({ g, sub, items: list.filter(x => x.g === g).map(x => ({ id: x.id, ic: x.ic!, q: x.q })) }))
    .filter(x => x.items.length);

  return {
    /** Text shown as the user's bubble for an id or free text. */
    q: (id: string) => (Object.prototype.hasOwnProperty.call(A, id) ? A[id].q : id),
    answer: (x: string): AiBlock[] => {
      const k = Object.prototype.hasOwnProperty.call(A, x) ? x : ORDER.find(k => A[k].re.test(x));
      return k ? A[k].a() : fallback();
    },
    chips: () => ['today', 'hot', 'pay', 'inv', 'team'].map(k => ({ id: k, label: A[k].s })),
    groups,
  };
}
