import { Injectable, computed, signal } from '@angular/core';
import { Tone } from './ui';

export type PlanType = 'calls' | 'followup' | 'visit' | 'meeting' | 'personal' | 'other';
export interface PlanItem { id: number; day: number; f: number | null; t: number | null; ty: PlanType; title: string; done: boolean; crm?: boolean; carried?: boolean; rem?: boolean; rep?: boolean }
export interface PlanState { n: number; sug: number[]; items: PlanItem[] }

/** type -> [label, icon, tone] */
export const PTY: Record<PlanType, [string, string, Tone]> = {
  calls: ['Calls', 'phone', 'blue'], followup: ['Follow-up', 'calendar-check', 'amber'], visit: ['Site visit', 'map-pin', 'violet'],
  meeting: ['Meeting', 'users', 'teal'], personal: ['Personal', 'user', 'pink'], other: ['Other', 'note', 'gray'],
};
export const PTYPES = Object.keys(PTY) as PlanType[];
/** [date, short, long] */
export const PDAYS: [number, string, string][] = [[2, 'Mon', 'Monday'], [3, 'Tue', 'Tuesday'], [4, 'Wed', 'Wednesday'], [5, 'Thu', 'Thursday'], [6, 'Fri', 'Friday'], [7, 'Sat', 'Saturday']];
export const PTODAY = 6;
/** [type, title, from] */
export const PSUG: [PlanType, string, string][] = [['followup', 'Call 6 follow-ups due today', 'Follow-ups'], ['calls', 'Call 12 fresh leads assigned today', 'Leads'], ['calls', 'Call 1 untouched lead', 'Leads']];
export const ptm = (m: number) => { const h = Math.floor(m / 60), mm = m % 60; return `${h % 12 || 12}:${String(mm).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`; };

type Raw = [number, number | null, number | null, PlanType, string, number, string];
const RAW: Raw[] = [
  [2, 600, 690, 'calls', 'Call 40 fresh leads', 1, ''], [2, 840, 900, 'followup', 'Call back the weekend site visitors', 1, ''],
  [3, 570, 600, 'meeting', 'Team huddle', 1, 'r'], [3, 660, 720, 'visit', 'Site visit: Ravi Kumar', 1, 'c'], [3, 900, 960, 'calls', 'Call 30 MagicBricks leads', 1, ''],
  [4, 570, 600, 'meeting', 'Team huddle', 1, 'r'], [4, 630, 720, 'calls', 'Call 40 fresh leads', 1, ''], [4, 960, 1020, 'followup', 'Send brochures to 5 interested leads', 1, ''],
  [5, 570, 600, 'meeting', 'Team huddle', 1, 'r'], [5, 600, 690, 'calls', 'Call 40 fresh leads', 1, ''], [5, 720, 780, 'visit', 'Site visit: Deepak N', 1, 'c'], [5, 930, 960, 'followup', 'Send price sheet to Anitha R', 0, ''],
  [6, 570, 600, 'meeting', 'Team huddle', 1, 'r'], [6, 600, 690, 'calls', 'Call 40 fresh leads (99acres and Meta)', 1, 'b'], [6, 690, 750, 'visit', 'Site visit: Karthik M, Tower B', 0, 'cb'],
  [6, 750, 780, 'followup', 'Send price sheet to Anitha R', 0, 'y'], [6, 840, 930, 'followup', 'Call 4 overdue follow-ups', 0, 'b'], [6, 960, 1020, 'visit', 'Revisit: Prakash T', 0, 'c'],
  [6, 1050, 1080, 'other', 'Update lead statuses before check-out', 0, 'r'], [6, null, null, 'personal', 'Collect cheque copy from accounts', 0, ''], [6, null, null, 'personal', 'Recharge office phone', 1, ''],
  [7, 660, 720, 'visit', 'Site visit: Anitha R', 0, 'c'], [7, 900, 960, 'visit', 'Revisit: Suresh B', 0, 'c'], [7, null, null, 'calls', 'Call 50 fresh leads', 0, ''],
];
const SEED = (): PlanState => ({
  n: 200, sug: [],
  items: RAW.map((x, i) => ({ id: i + 1, day: x[0], f: x[1], t: x[2], ty: x[3], title: x[4], done: !!x[5], crm: x[6].includes('c'), carried: x[6].includes('y'), rem: x[6].includes('b'), rep: x[6].includes('r') })),
});
const KEY = 'sitecrm-planner-m';

/** The user's own private plan for the day. Static seed, persisted in sessionStorage. Replace with API later. */
@Injectable({ providedIn: 'root' })
export class PlanService {
  readonly plan = signal<PlanState>(this.load());
  readonly day = signal(PTODAY);
  /** id of the plan being edited in the planadd sheet (null = adding) */
  readonly editing = signal<number | null>(null);

  readonly today = computed(() => this.planOf(PTODAY));
  readonly todayDone = computed(() => this.today().filter(x => x.done).length);
  readonly next = computed(() => this.today().find(x => !x.done && x.f !== null));

  planOf(d: number): PlanItem[] {
    return this.plan().items.filter(x => x.day === d).sort((a, b) => +(a.f === null) - +(b.f === null) || (a.f ?? 0) - (b.f ?? 0) || a.id - b.id);
  }
  /** Returns a toast message when the item cannot be ticked by hand. */
  tick(id: number): string | void {
    const it = this.plan().items.find(x => x.id === id); if (!it) return;
    if (it.crm) return 'Ticks itself when you update the lead';
    this.mutate(p => { const x = p.items.find(y => y.id === id)!; x.done = !x.done; });
  }
  del(id: number) { this.mutate(p => { p.items = p.items.filter(x => x.id !== id); }); }
  addSug(i: number) {
    const s = PSUG[i];
    this.mutate(p => { p.sug.push(i); p.items.push({ id: ++p.n, day: PTODAY, f: null, t: null, ty: s[0], title: s[1], done: false }); });
  }
  /** Moves pending items to tomorrow, returns how many. */
  moveToTomorrow(): number {
    let n = 0;
    this.mutate(p => p.items.filter(x => x.day === PTODAY && !x.done && !x.crm).forEach(x => { x.day = PTODAY + 1; x.carried = true; n++; }));
    return n;
  }
  save(o: { f: number | null; t: number | null; ty: PlanType; title: string; rem: boolean; rep: boolean }) {
    const e = this.editing(), day = this.day();
    this.mutate(p => {
      if (e) Object.assign(p.items.find(x => x.id === e)!, o);
      else p.items.push({ id: ++p.n, day, done: false, ...o });
    });
  }
  private mutate(fn: (p: PlanState) => void) {
    const p: PlanState = JSON.parse(JSON.stringify(this.plan()));
    fn(p);
    this.plan.set(p);
    try { sessionStorage.setItem(KEY, JSON.stringify(p)); } catch { /* ignore */ }
  }
  private load(): PlanState {
    try { const s = JSON.parse(sessionStorage.getItem(KEY) || 'null'); if (s && s.items) return s; } catch { /* ignore */ }
    return SEED();
  }
}
