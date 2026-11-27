import { Tone } from '../core/ui';

export type ActKey = 'stage_changed' | 'lead_received' | 'call_made' | 'lead_reassigned' | 'visit_fixed' | 'followup_set' | 'lead_edited' | 'whatsapp_shared' | 'login';
export const ACT: Record<ActKey, { label: string; icon: string; tone: Tone }> = {
  stage_changed: { label: 'Stage changed', icon: 'arrows-exchange', tone: 'violet' },
  lead_received: { label: 'Lead received', icon: 'inbox', tone: 'blue' },
  call_made: { label: 'Call made', icon: 'phone', tone: 'green' },
  lead_reassigned: { label: 'Lead reassigned', icon: 'user-share', tone: 'gray' },
  visit_fixed: { label: 'Site visit fixed', icon: 'map-pin', tone: 'orange' },
  followup_set: { label: 'Follow-up set', icon: 'bell', tone: 'amber' },
  lead_edited: { label: 'Lead edited', icon: 'pencil', tone: 'gray' },
  whatsapp_shared: { label: 'Shared on WhatsApp', icon: 'share', tone: 'green' },
  login: { label: 'Logged in', icon: 'login', tone: 'pink' },
};

export interface AuditRow { time: string; user: string; role: 'Executive' | 'Auto' | 'Team leader'; act: ActKey; lead: string; from: string; to: string; note: string; mode: 'Manual' | 'Auto' | 'System'; via: 'App' | 'Web' | 'Server' }
const A = (time: string, user: string, role: AuditRow['role'], act: ActKey, lead: string, from: string, to: string, note: string, mode: AuditRow['mode'], via: AuditRow['via']): AuditRow =>
  ({ time, user, role, act, lead, from, to, note, mode, via });

export const AUD: AuditRow[] = [
  A('4:32 PM', 'Shantha', 'Executive', 'stage_changed', 'Rahul Verma', 'USV Done', 'RSV Fix', '', 'Manual', 'App'),
  A('4:28 PM', 'System', 'Auto', 'lead_received', 'Kavya Rao', '', '', 'From Housing · assigned to Poornima (round robin)', 'Auto', 'Server'),
  A('4:21 PM', 'Hemanth', 'Executive', 'call_made', 'Sneha Iyer', '', '', 'Connected · 3m 12s · recording saved', 'System', 'App'),
  A('4:15 PM', 'Kishor R', 'Team leader', 'lead_reassigned', 'Arjun Nair', 'Rejoy', 'Shantha', '', 'Manual', 'Web'),
  A('4:09 PM', 'Poornima', 'Executive', 'visit_fixed', 'Meera Pillai', '', '', 'GR Samskruthi · Sat 7 Nov, 11:00 AM', 'Manual', 'App'),
  A('3:58 PM', 'Hemanth', 'Executive', 'followup_set', 'Mohan Kumar', '6 Nov, 3:30 PM', '7 Nov, 11:00 AM', '', 'Manual', 'App'),
  A('3:44 PM', 'Hemanth', 'Executive', 'lead_edited', 'Sneha Iyer', 'Budget 60 L', '75 L', '', 'Manual', 'App'),
  A('3:30 PM', 'Poornima', 'Executive', 'whatsapp_shared', 'Kavya Rao', '', '', 'Brochure · GR Swara', 'Manual', 'App'),
  A('9:12 AM', 'Hemanth', 'Executive', 'login', '', '', '', 'Logged in · app v4.2.0 · check-in GR Samskruthi', 'System', 'App'),
];

export const AUDIT_FILTERS: [string, string][] = [['all', 'All actions'], ['stage_changed', 'Stage changed'], ['lead_received', 'Lead received'], ['call_made', 'Call made'], ['visit_fixed', 'Site visit fixed'], ['followup_set', 'Follow-up set'], ['lead_edited', 'Lead edited'], ['login', 'Logged in']];

export type Sev = 'critical' | 'high' | 'medium' | 'low';
export type ErrState = 'open' | 'retrying' | 'resolved' | 'ignored';
export interface ErrRow { time: string; sev: Sev; title: string; code: string; user: string; device: string; state: ErrState; hint: string }
const E = (time: string, sev: Sev, title: string, code: string, user: string, device: string, state: ErrState, hint: string): ErrRow => ({ time, sev, title, code, user, device, state, hint });

export const ERR: ErrRow[] = [
  E('4:41 PM', 'critical', 'Call not connected, dialer did not open', 'CALL_INTENT_FAILED · SIM 2 selected, no network', 'Hemanth', 'Vivo Y21 · Android 12', 'open', 'Check that the calling SIM has network, then call again.'),
  E('4:18 PM', 'high', 'Call recording upload failed', 'UPLOAD_TIMEOUT · file 2.4 MB · retried 3 times', 'Rejoy', 'Redmi Note 11 · Android 13', 'retrying', 'It will upload by itself when the network is better.'),
  E('3:52 PM', 'medium', 'Update saved offline, waiting to sync', 'SYNC_PENDING · 2 updates queued', 'Hemanth', 'Vivo Y21 · Android 12', 'open', 'Keep the app open on mobile data or Wi-Fi to finish the sync.'),
  E('2:10 PM', 'high', 'Microphone permission is off', 'PERMISSION_DENIED · RECORD_AUDIO', 'Shantha', 'Oppo A57 · Android 13', 'open', 'Open phone Settings, Apps, SiteCRM and allow Microphone.'),
  E('1:05 PM', 'low', 'A page took too long to load', 'HTTP_ERROR · 504 · leadhistory', 'Kiran', 'Web · Chrome 141', 'resolved', 'Nothing to do. It was fixed.'),
];
export const SEV_TONE: Record<Sev, Tone> = { critical: 'red', high: 'orange', medium: 'amber', low: 'gray' };
export const ERR_TONE: Record<ErrState, Tone> = { open: 'red', retrying: 'amber', resolved: 'green', ignored: 'gray' };

/** Summary tiles: [icon, tone, value, label, sub] */
export type LogTile = [string, Tone, string, string, string];
export const AUDIT_TILES_LEADER: LogTile[] = [['file-text', 'blue', '1,248', 'Total activities', '18 users'], ['arrows-exchange', 'violet', '186', 'Stage changes', 'USV to RSV 14 · To booked 3'], ['inbox', 'teal', '94', 'Leads received', 'Auto 81 · Manual 13'], ['phone', 'green', '642', 'Calls logged', 'Connected 418'], ['pencil', 'amber', '23', 'Edits & deletes', 'Edits 19 · Deletes 4'], ['login', 'pink', '41', 'Logins', 'Web 17 · App 24']];
export const AUDIT_TILES_EXEC: LogTile[] = [['file-text', 'blue', '64', 'My activities', 'Today'], ['arrows-exchange', 'violet', '9', 'Stage changes', 'USV to RSV 1'], ['phone', 'green', '31', 'Calls logged', 'Connected 22'], ['pencil', 'amber', '2', 'Edits', 'No deletes']];
export const ERR_TILES_LEADER: LogTile[] = [['alert-circle', 'red', '12', 'Open errors', 'Last 7 days'], ['flame', 'orange', '3', 'Critical', 'High 5'], ['circle-check', 'green', '25', 'Resolved', 'Avg 3h 20m to fix'], ['users', 'violet', '6', 'Users affected', 'of 18 users']];
export const ERR_TILES_EXEC: LogTile[] = [['alert-circle', 'red', '2', 'Open for you', 'Last 7 days'], ['circle-check', 'green', '5', 'Fixed', 'This week']];
