/** Features a super admin can switch on or off for each admin account (real-estate CRM). */
export interface PermDef { key: string; label: string; sub: string; icon: string; leaderOnly?: boolean }
export interface PermGroup { group: string; items: PermDef[] }

export const PERM_GROUPS: PermGroup[] = [
  { group: 'Leads', items: [
    { key: 'add_lead', label: 'Add lead', sub: 'Create new enquiries', icon: 'user-plus' },
    { key: 'assign_leads', label: 'Assign leads', sub: 'Give leads to executives', icon: 'user-share', leaderOnly: true },
  ] },
  { group: 'Team', items: [
    { key: 'add_executive', label: 'Add executive', sub: 'Create executive accounts', icon: 'user-circle', leaderOnly: true },
    { key: 'view_team', label: 'Team and attendance', sub: 'See executives and their activity', icon: 'users-group', leaderOnly: true },
  ] },
  { group: 'Calling', items: [
    { key: 'call_tracking', label: 'Call details and recordings', sub: 'Connected, missed, recordings and call history. Off = only the call button', icon: 'phone-call' },
  ] },
  { group: 'Stage updates', items: [
    { key: 'st_followup', label: 'Follow up', sub: 'Schedule the next call', icon: 'calendar-repeat' },
    { key: 'st_interested', label: 'Interested', sub: 'Mark the lead as interested', icon: 'thumb-up' },
    { key: 'st_not_interested', label: 'Not interested', sub: 'Mark the lead as not interested', icon: 'thumb-down' },
    { key: 'st_usv', label: 'USV', sub: 'Unique site visit', icon: 'map-pin' },
    { key: 'st_rsv', label: 'RSV', sub: 'Repeat site visit', icon: 'map-pins' },
    { key: 'st_fn', label: 'FN', sub: 'Final negotiation', icon: 'arrows-exchange' },
    { key: 'st_closed', label: 'Closed (booked)', sub: 'Close the deal as booked', icon: 'circle-check' },
    { key: 'st_junk', label: 'Junk', sub: 'Mark the lead as junk', icon: 'trash' },
  ] },
  { group: 'Modules', items: [
    { key: 'm_inventory', label: 'Inventory', sub: 'Units, parking and bookings', icon: 'building' },
    { key: 'm_deals', label: 'Deals', sub: 'Pending, requests and booked deals', icon: 'file-dollar' },
    { key: 'm_reports', label: 'Reports', sub: 'Activities, hourly and sources', icon: 'chart-bar' },
    { key: 'm_automation', label: 'Automation', sub: 'Rules and auto replies', icon: 'bolt', leaderOnly: true },
    { key: 'm_assistant', label: 'Assistant', sub: 'Ask about leads and reports', icon: 'sparkles' },
    { key: 'm_documents', label: 'Documents', sub: 'Brochures, plans, KYC', icon: 'folder' },
    { key: 'm_whatsapp', label: 'WhatsApp', sub: 'Chats, campaigns and the WhatsApp buttons', icon: 'brand-whatsapp' },
    { key: 'm_contacts', label: 'Contacts', sub: 'Customers and channel partners', icon: 'address-book' },
    { key: 'm_properties', label: 'Properties', sub: 'Projects, brochures, price sheets', icon: 'building-community' },
    { key: 'm_tasks', label: 'Tasks', sub: 'To-do list and reminders', icon: 'checklist' },
    { key: 'm_planner', label: 'Planner and day summary', sub: 'My planner and the end-of-day summary', icon: 'calendar-time' },
    { key: 'm_logs', label: 'Logs', sub: 'Audit and error logs', icon: 'logs', leaderOnly: true },
  ] },
];

export const ALL_PERMS: string[] = PERM_GROUPS.flatMap(g => g.items.map(i => i.key));
/** Features only an admin can ever have. An executive never gets these, even if their admin has them. */
export const LEADER_ONLY_PERMS: string[] = PERM_GROUPS.flatMap(g => g.items.filter(i => i.leaderOnly).map(i => i.key));

/** Stage options shown in the Update status sheet: [permission, label, tabler icon] */
export const STAGE_OPTIONS: [string, string, string][] = [
  ['st_followup', 'Follow up', 'calendar-repeat'], ['st_interested', 'Interested', 'thumb-up'], ['st_not_interested', 'Not interested', 'thumb-down'],
  ['st_usv', 'USV', 'map-pin'], ['st_rsv', 'RSV', 'map-pins'], ['st_fn', 'FN', 'arrows-exchange'],
  ['st_closed', 'Closed', 'circle-check'], ['st_junk', 'Junk', 'trash'],
];

/** Which page / module needs which permission (used by route guard, More list and tab bar) */
export const ROUTE_PERMS: Record<string, string> = {
  addlead: 'add_lead', team: 'view_team|add_executive', automation: 'm_automation', inventory: 'm_inventory', deals: 'm_deals', deal: 'm_deals',
  reports: 'm_reports', whatsapp: 'm_whatsapp', chat: 'm_whatsapp', contacts: 'm_contacts', properties: 'm_properties', tasks: 'm_tasks', planner: 'm_planner', daysummary: 'm_planner', logs: 'm_logs', callsby: 'call_tracking', calls: 'call_tracking', assistant: 'm_assistant', documents: 'm_documents',
};

/** A feature that needs other features: switching it on also switches those on (Assign leads and Add executive always go together). */
export const PERM_REQUIRES: Record<string, string[]> = { assign_leads: ['add_executive'], add_executive: ['assign_leads'] };
/** Makes a chosen list consistent: adds anything a chosen feature requires. */
export function withRequired(list: string[]): string[] {
  const s = new Set(list);
  for (const k of list) (PERM_REQUIRES[k] || []).forEach(r => s.add(r));
  return [...s];
}

/**
 * Hard prerequisites: a feature that can only be switched on while these are already on (it is NOT turned on for you).
 * Deals (pending, requests, booked) only makes sense when deals can be closed and the admin has executives.
 */
export const PERM_NEEDS: Record<string, string[]> = { m_deals: ['st_closed', 'add_executive'] };
/** The prerequisites of `k` that are not in `list`. */
export function unmetNeeds(k: string, list: string[]): string[] { return (PERM_NEEDS[k] || []).filter(n => !list.includes(n)); }
/** Pair-sync, then drop anything whose prerequisites are missing (repeats until nothing changes). */
export function sanitize(list: string[]): string[] {
  let cur = withRequired(list);
  for (;;) {
    const next = cur.filter(k => !unmetNeeds(k, cur).length);
    if (next.length === cur.length) return next;
    cur = next;
  }
}

/**
 * Lead pipeline on Home: "New" is always there; every other column appears only if the account has that stage update switched on.
 * [permission, label, lead stages counted in it, tone, tabler icon]
 */
export const PIPELINE_STAGES: [string, string, string[], string, string][] = [
  ['st_followup', 'Follow up', ['G.Followup'], 'amber', 'calendar-repeat'],
  ['st_interested', 'Interested', ['Interested'], 'green', 'thumb-up'],
  ['st_not_interested', 'Not interested', ['Not Interested'], 'red', 'thumb-down'],
  ['st_usv', 'USV', ['USV Fix', 'USV Done'], 'orange', 'map-pin'],
  ['st_rsv', 'RSV', ['RSV Fix', 'RSV Done'], 'violet', 'map-pins'],
  ['st_fn', 'FN', ['FN Fix', 'FN Done'], 'pink', 'arrows-exchange'],
  ['st_closed', 'Closed', ['Booked'], 'green', 'trophy'],
  ['st_junk', 'Junk', ['Junk'], 'gray', 'trash'],
];

/** The lead stage each stage-update feature sets (used by the Update status sheet). */
export const STAGE_SET: Record<string, string> = {
  st_followup: 'G.Followup', st_interested: 'Interested', st_not_interested: 'Not Interested', st_usv: 'USV Fix', st_rsv: 'RSV Fix',
  st_fn: 'FN Fix', st_closed: 'Booked', st_junk: 'Junk',
};
