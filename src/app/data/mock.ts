/** STATIC SAMPLE DATA. Replace with API calls (see the matching services) once the API is ready. */
export type LeadRow = [name: string, phone: string, bhk: string, project: string, source: string, stage: string, next: string, nextAction: string, executive: string, owner?: string, id?: string, budget?: string, remarks?: string, created?: number, hist?: LeadEvent[]];

/** One line in a lead's history */
export interface LeadEvent { icon: string; tone: string; title: string; text?: string; by: string; at: number }

export const PROJECTS = ['GR Samskruthi', 'GR Sitara', 'GR Swara', 'Reviva By SSI', 'Ranav Tranquil Haven'];
export const EXEC = ['Kiran', 'Shantha', 'Sridhar M', 'Hemanth', 'Poornima', 'Rejoy', 'Vijay'];
export const LEADS: LeadRow[] = [
  ['Rahul Sharma', '98765 •••10', '3 BHK', 'GR Samskruthi', 'GR Meta - ig', 'USV Fix', 'Today, 11:30 AM', 'Site visit', 'Shantha'],
  ['Priya Nair', '87654 •••09', '2 BHK', 'GR Sitara', '99acres', 'G.Followup', 'Today, 12:00 PM', 'Follow up call', 'Kiran'],
  ['Amit Kumar', '99887 •••54', '4 BHK Villa', 'Ranav Tranquil Haven', 'MagicBricks', 'Fresh', 'Today, 02:00 PM', 'First call', 'Hemanth'],
  ['Sneha Reddy', '91234 •••89', '3 BHK', 'GR Swara', 'Housing', 'RSV Fix', 'Today, 03:30 PM', 'Revisit', 'Sridhar M'],
  ['Vikram Mehta', '90987 •••32', '2 BHK', 'Reviva By SSI', 'Google Ads', 'NC', 'Today, 04:15 PM', 'Retry call', 'Poornima'],
  ['Kavya S', '99876 •••21', '3 BHK', 'GR Samskruthi', 'GR Meta - fb', 'FN Fix', 'Tomorrow, 10:00 AM', 'Final negotiation', 'Shantha'],
  ['Manoj Patel', '88990 •••23', '3 BHK', 'Ranav Tranquil Haven', 'Mcube Incoming Call', 'USV Done', 'Tomorrow, 11:00 AM', 'Send price sheet', 'Rejoy'],
  ['Neha Gupta', '77654 •••21', '2 BHK', 'GR Sitara', 'Walk-in', 'Booked', 'Sat, 10:30 AM', 'Agreement signing', 'Vijay'],
  ['Arjun Rao', '96543 •••78', '3 BHK', 'GR Swara', 'Homes247', 'G.Followup', 'Sat, 12:00 PM', 'Follow up call', 'Kiran'],
  ['Divya Menon', '93456 •••45', '2 BHK', 'Reviva By SSI', 'GR Meta - ig', 'Fresh', 'Sat, 04:00 PM', 'First call', 'Hemanth'],
];
/** [time, am/pm, lead, project line, note, dot tone, stage, executive] */
export const FU: [string, string, string, string, string, string, string, string][] = [
  ['10:00', 'AM', 'Rahul Sharma', '3 BHK · GR Samskruthi', 'Confirm Saturday site visit', 'red', 'USV Fix', 'Shantha'],
  ['11:30', 'AM', 'Priya Nair', '2 BHK · GR Sitara', 'Share revised price sheet', 'amber', 'G.Followup', 'Kiran'],
  ['12:00', 'PM', 'Amit Kumar', '4 BHK Villa · Ranav Tranquil Haven', 'First call, budget check', 'blue', 'Fresh', 'Hemanth'],
  ['02:00', 'PM', 'Sneha Reddy', '3 BHK · GR Swara', 'Revisit with family', 'violet', 'RSV Fix', 'Sridhar M'],
  ['03:30', 'PM', 'Vikram Mehta', '2 BHK · Reviva By SSI', 'Not connected twice, retry', 'gray', 'NC', 'Poornima'],
  ['05:00', 'PM', 'Kavya S', '3 BHK · GR Samskruthi', 'Loan approval update', 'pink', 'FN Fix', 'Shantha'],
  ['06:00', 'PM', 'Manoj Patel', '3 BHK · Ranav Tranquil Haven', 'Feedback after site visit', 'teal', 'USV Done', 'Rejoy'],
  ['07:15', 'PM', 'Arjun Rao', '3 BHK · GR Swara', 'Call back as requested', 'amber', 'G.Followup', 'Kiran'],
];
