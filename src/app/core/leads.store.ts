import { Injectable, computed, inject, signal } from '@angular/core';
import { LeadEvent, LeadRow } from '../data/mock';
import { AuthService } from './auth.service';
import { AccountsService } from './accounts.service';

/**
 * STATIC leads store (saved in this browser's localStorage). Starts EMPTY: every count in the app is worked out from this list,
 * so numbers show 0 until a lead is added. Replace with API calls later (list / create lead) and keep the computed counts.
 *
 * Who sees what: leads belong to an admin (the 10th value, owner). An admin sees all of their own leads;
 * an executive sees only the leads assigned to them. `leads()` is already filtered that way, so every screen follows it.
 */
const KEY = 'sitecrm.leads';
const REQ_KEY = 'sitecrm.closereq';

/** An executive asks the admin to approve closing a deal. */
export interface CloseRequest { id: string; leadId: string; leadName: string; project: string; by: string; owner: string; closing: string; remarks: string; status: 'pending' | 'approved' | 'rejected'; at: number }
export const UNASSIGNED = 'Unassigned';

const STAGE_GROUPS: Record<string, string[]> = {
  new: ['Fresh'],
  contacted: ['G.Followup', 'NC'],
  visit: ['USV Fix', 'USV Done', 'RSV Fix', 'RSV Done'],
  proposal: [],
  negotiation: ['FN Fix', 'FN Done'],
  won: ['Booked'],
};

@Injectable({ providedIn: 'root' })
export class LeadsStore {
  private auth = inject(AuthService);
  private accounts = inject(AccountsService);
  private all = signal<LeadRow[]>(this.load());
  private reqs = signal<CloseRequest[]>(this.loadReqs());

  constructor() {
    /** Another tab or window changed the saved data (for example the executive sent a request): pick it up right away. */
    window.addEventListener('storage', e => {
      if (e.key === KEY) this.all.set(this.load());
      if (e.key === REQ_KEY) this.reqs.set(this.loadReqs());
    });
  }

  /** A lead whose closing request is waiting for the admin */
  isClosing = (l: LeadRow) => !!this.requestFor(l[10] ?? '');

  /** A lead nobody has worked on: still New and no closing request waiting. */
  isUntouched = (l: LeadRow) => l[5] === 'Fresh' && !this.requestFor(l[10] ?? '');

  /** The admin these leads belong to: the admin themself, or the admin an executive works for. */
  readonly ownerId = computed(() => {
    const u = this.auth.user();
    if (!u) return '';
    if (u.role === 'executive') return this.accounts.find(u.id)?.parentId ?? '';
    return u.id;
  });
  /** Executives (names) this admin has added: used for "Assign to" and the Home filter. */
  readonly executives = computed(() => this.accounts.executivesOf(this.ownerId()).filter(e => e.active).map(e => e.name));

  /** Leads this person may see. */
  readonly leads = computed<LeadRow[]>(() => {
    const u = this.auth.user();
    const owner = this.ownerId();
    return this.all().filter(l => {
      if (l[9] && owner && l[9] !== owner) return false;
      return u?.role === 'executive' ? l[8] === u.name : true;
    });
  });

  readonly total = computed(() => this.leads().length);
  /** leads nobody has called yet (stage Fresh) */
  readonly untouched = computed(() => this.leads().filter(l => this.isUntouched(l)).length);
  readonly won = computed(() => this.count('won'));
  /** leads with a call or visit due today */
  readonly today = computed(() => this.leads().filter(l => l[6].startsWith('Today') && l[5] !== 'Booked' && l[5] !== 'Junk' && !this.isClosing(l)));
  readonly dueCount = computed(() => this.leads().filter(l => !['Booked', 'Junk', 'Inactive'].includes(l[5]) && !this.isClosing(l)).length);
  readonly conversion = computed(() => (this.total() ? Math.round((this.won() / this.total()) * 1000) / 10 : 0));

  count(group: keyof typeof STAGE_GROUPS) { return this.leads().filter(l => STAGE_GROUPS[group].includes(l[5])).length; }
  countStages(stages: string[]) { return this.leads().filter(l => stages.includes(l[5]) && !this.isClosing(l)).length; }
  byStage(stage: string) { return this.leads().filter(l => l[5] === stage); }
  /** Leads of one executive ('' = everyone) among the ones this person can see. */
  forExec(name: string) { return name ? this.leads().filter(l => l[8] === name) : this.leads(); }

  /** Closing requests waiting for this admin (admins only; an executive never sees others' requests). */
  readonly pending = computed(() => this.auth.user()?.role === 'executive' ? [] : this.reqs().filter(r => r.status === 'pending' && (!this.ownerId() || r.owner === this.ownerId())));
  /** All closing requests this person can see: an admin sees their company's, an executive only the ones they sent. */
  readonly requests = computed(() => {
    const u = this.auth.user(); const owner = this.ownerId();
    return this.reqs().filter(r => (!owner || r.owner === owner) && (u?.role !== 'executive' || r.by === u.name));
  });
  /** the waiting request for a lead, if any */
  requestFor(leadId: string) { return this.reqs().find(r => r.leadId === leadId && r.status === 'pending'); }

  /** Executive: ask the admin to close this deal. The lead keeps its stage until the admin approves. */
  requestClose(leadId: string, closing: string, remarks: string) {
    const l = this.all().find(x => x[10] === leadId);
    if (!l) return;
    const by = this.auth.user()?.name ?? '';
    this.reqs.update(a => [{ id: 'R' + Date.now().toString(36).toUpperCase(), leadId, leadName: l[0], project: l[3], by, owner: this.ownerId(), closing, remarks, status: 'pending' as const, at: Date.now() }, ...a]);
    this.saveReqs();
    this.update(leadId, {}, { icon: 'send', tone: 'amber', title: 'Closing request sent to admin', text: ['Closing: ' + closing, remarks].filter(Boolean).join(' · ') });
  }
  /** Admin: approve (the lead becomes Booked) or reject a closing request. */
  resolve(reqId: string, approve: boolean) {
    const r = this.reqs().find(x => x.id === reqId);
    if (!r) return;
    this.reqs.update(a => a.map(x => (x.id === reqId ? { ...x, status: approve ? 'approved' as const : 'rejected' as const } : x)));
    this.saveReqs();
    if (approve) this.update(r.leadId, { stage: 'Booked' }, { icon: 'circle-check', tone: 'green', title: 'Deal closed', text: 'Approved by admin · Closing: ' + r.closing });
    else this.update(r.leadId, {}, { icon: 'circle-x', tone: 'red', title: 'Closing request rejected', text: 'Rejected by admin' });
  }

  find(id: string) { return this.leads().find(l => l[10] === id); }

  /** newest first. The lead is stamped with the owning admin, an id, the time it was added and its first history line. */
  add(l: LeadRow, extra: { budget?: string; remarks?: string } = {}): string {
    const id = 'L' + Date.now().toString(36).toUpperCase();
    const now = Date.now();
    const by = this.auth.user()?.name ?? '';
    const hist: LeadEvent[] = [{ icon: 'inbox', tone: 'blue', title: 'Lead added', text: `Source: ${l[4]} · Assigned to ${l[8]}`, by, at: now }];
    this.all.update(a => [[l[0], l[1], l[2], l[3], l[4], l[5], l[6], l[7], l[8], this.ownerId(), id, extra.budget ?? '', extra.remarks ?? '', now, hist] as LeadRow, ...a]);
    this.save();
    return id;
  }

  /** Change a lead (stage, next call, notes). Adds a line to its history. */
  update(id: string, patch: { stage?: string; next?: string; nextAction?: string; remarks?: string; executive?: string }, ev?: { icon: string; tone: string; title: string; text?: string }) {
    /** Safety rule: an executive can never book a deal directly, whichever screen asks. It always becomes a request for the admin. */
    if (this.auth.user()?.role === 'executive' && patch.stage === 'Booked') {
      const l = this.all().find(x => x[10] === id);
      this.requestClose(id, patch.next ?? 'Not set', patch.remarks ?? '');
      return;
    }
    const by = this.auth.user()?.name ?? '';
    this.all.update(list => list.map(l => {
      if (l[10] !== id) return l;
      const n = [...l] as LeadRow;
      if (patch.stage) n[5] = patch.stage;
      if (patch.next) n[6] = patch.next;
      if (patch.nextAction) n[7] = patch.nextAction;
      if (patch.executive) n[8] = patch.executive;
      if (patch.remarks !== undefined && patch.remarks) n[12] = patch.remarks;
      if (ev) n[14] = [{ ...ev, by, at: Date.now() }, ...(l[14] ?? [])];
      return n;
    }));
    this.save();
  }

  private saveReqs() { try { localStorage.setItem(REQ_KEY, JSON.stringify(this.reqs())); } catch { /* ignore */ } }
  private loadReqs(): CloseRequest[] { try { const v = JSON.parse(localStorage.getItem(REQ_KEY) || '[]'); return Array.isArray(v) ? v : []; } catch { return []; } }
  private save() { try { localStorage.setItem(KEY, JSON.stringify(this.all())); } catch { /* ignore */ } }
  /** Leads saved before ids existed get an id, a time added and a first history line, so they open and update like new ones. */
  private load(): LeadRow[] {
    try {
      const v = JSON.parse(localStorage.getItem(KEY) || '[]');
      if (!Array.isArray(v)) return [];
      let changed = false;
      const out = v.map((l: LeadRow, i: number) => {
        if (l[10]) return l;
        changed = true;
        const now = Date.now();
        const id = 'L' + (now + i).toString(36).toUpperCase();
        return [l[0], l[1], l[2], l[3], l[4], l[5], l[6], l[7], l[8], l[9], id, l[11] ?? '', l[12] ?? '', l[13] ?? now,
          l[14] ?? [{ icon: 'inbox', tone: 'blue', title: 'Lead added', text: `Source: ${l[4]} · Assigned to ${l[8]}`, by: '', at: now }]] as LeadRow;
      });
      if (changed) { try { localStorage.setItem(KEY, JSON.stringify(out)); } catch { /* ignore */ } }
      return out;
    } catch { return []; }
  }
}
