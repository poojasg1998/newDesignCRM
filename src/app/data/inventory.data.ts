/** STATIC SAMPLE DATA for inventory / booking / deal. Replace with API calls later. */
/** [unit, bhk, price-or-buyer, status, cancelledOnce?] */
export type UnitRow = [unit: string, bhk: string, label: string, status: 'avail' | 'booked' | 'hold', cancelled?: number];
export const IVU: UnitRow[] = [
  ['A-501', '2 BHK', '₹ 82 L', 'avail'], ['A-502', '3 BHK', 'Sneha Pillai', 'booked'], ['A-401', '2 BHK', 'Karthik Gowda', 'booked'],
  ['A-402', '3 BHK', '₹ 1.095 Cr', 'avail'], ['A-301', '2 BHK', 'Mohammed Irfan', 'hold'], ['A-302', '3 BHK', '₹ 1.08 Cr', 'avail', 1],
  ['A-201', '2 BHK', '₹ 79 L', 'avail'], ['A-202', '3 BHK', 'Pooja Menon', 'booked'], ['A-101', '2 BHK', 'Aravind Shetty', 'booked'], ['A-102', '3 BHK', '₹ 1.05 Cr', 'avail'],
];
/** [parking no, unit, kind] */
export const IVP: [string, string, string][] = ['A-101', 'A-202', 'A-202', 'A-301', 'A-401', '', 'A-502', '', '', '', '', ''].map((u, i): [string, string, string] => ['P-' + String(i + 1).padStart(2, '0'), u, i < 8 ? 'Covered' : 'Open']);
export const IVS: Record<string, [string, any]> = { avail: ['Available', 'green'], hold: ['On hold', 'amber'], booked: ['Booked', 'blue'] };

/** After booking flow: [title, sub, state 0=todo 1=now 2=done] */
export const DEAL_FLOW: [string, string, number][] = [
  ['Booking request', '20 Oct 2026', 2], ['Booked', 'Approved 20 Oct · booking amount paid', 2], ['Agreement', 'Payment of ₹ 22.7 L overdue since 03 Nov', 1],
  ['Payments', '4 instalments', 0], ['Registration', 'Sale deed', 0], ['Handover', 'Keys and possession letter', 0],
];
/** [milestone, amount, date, status, tone] */
export const DEAL_SCHEDULE: [string, string, string, string, any][] = [
  ['Booking amount', '₹ 11.35 L', '20 Oct 2026', 'Paid', 'green'], ['On agreement', '₹ 22.7 L', '03 Nov 2026', 'Overdue', 'red'],
  ['On foundation', '₹ 17.03 L', '15 Dec 2026', 'Upcoming', 'gray'], ['On 5th floor slab', '₹ 28.38 L', '15 Feb 2027', 'Upcoming', 'gray'],
  ['On finishing', '₹ 22.7 L', '15 May 2027', 'Upcoming', 'gray'], ['On registration', '₹ 11.35 L', '31 Jul 2027', 'Upcoming', 'gray'],
];
