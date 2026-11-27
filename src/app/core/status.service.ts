import { Injectable, computed, inject, signal } from '@angular/core';
import { NavService } from './nav.service';
import { SheetService } from './sheet.service';
import { Tone } from './ui';

export interface StatusDef { l: string; i: string; t: Tone; lim: number; s: string; next?: string }
/** Status kinds (the prototype's ST). lim = minutes allowed (0 = no limit). */
export const ST: Record<string, StatusDef> = {
  tea: { l: 'Tea break', i: 'coffee', t: 'amber', lim: 15, s: '15 min allowed · 1 of 2 used today' },
  lunch: { l: 'Lunch', i: 'tools-kitchen-2', t: 'blue', lim: 30, s: '30 min allowed' },
  extra: { l: 'Additional break', i: 'plus', t: 'green', lim: 0, s: 'Short break, no limit' },
  meeting: { l: 'Meeting', i: 'users', t: 'violet', lim: 0, s: 'Pick the lead you are meeting', next: 'statusmeeting' },
  other: { l: 'Other work', i: 'pencil', t: 'gray', lim: 0, s: 'Add a short reason', next: 'statusother' },
  tech: { l: 'Technical issue', i: 'alert-triangle', t: 'red', lim: 0, s: 'Internet, system, power, phone', next: 'statustech' },
};
export const ST_LIST = Object.entries(ST).map(([k, c]) => ({ k, ...c }));

export interface ActiveStatus { k: string; at: number; note: string }
const KEY = 'sitecrm-status';

/** "My status" (Calling / break / meeting ...) with a running timer. Persisted in sessionStorage like the prototype. */
@Injectable({ providedIn: 'root' })
export class StatusService {
  private nav = inject(NavService);
  private sheets = inject(SheetService);

  readonly active = signal<ActiveStatus | null>(this.load());
  private readonly now = signal(Date.now());
  /** Elapsed seconds, ticks every second while a status is running. */
  readonly secs = computed(() => { const a = this.active(); return a ? Math.max(0, Math.floor((this.now() - a.at) / 1000)) : 0; });
  readonly def = computed(() => { const a = this.active(); return a ? ST[a.k] : null; });
  readonly over = computed(() => { const d = this.def(); return !!(d && d.lim && this.secs() > d.lim * 60); });
  readonly overTxt = computed(() => { const d = this.def(); return this.over() && d ? `Exceeded by ${Math.ceil((this.secs() - d.lim * 60) / 60)} min` : ''; });
  readonly pct = computed(() => { const d = this.def(); return d && d.lim ? Math.min(100, this.secs() / (d.lim * 60) * 100) : 0; });

  constructor() { setInterval(() => { if (this.active()) this.now.set(Date.now()); }, 1000); }

  /** Used by ?status= on home: begin a status that started 8m42s ago (prototype demo). */
  seed(k: string) { if (ST[k] && !this.active()) { this.set({ k, at: Date.now() - 522000, note: '' }); } }

  start(k: string, note = '') {
    this.set({ k, at: Date.now(), note });
    this.sheets.close();
    this.nav.tab('home');
  }
  stop() { this.set(null); this.sheets.close(); }

  private set(a: ActiveStatus | null) {
    this.now.set(Date.now());
    this.active.set(a);
    try { a ? sessionStorage.setItem(KEY, JSON.stringify(a)) : sessionStorage.removeItem(KEY); } catch { /* ignore */ }
  }
  private load(): ActiveStatus | null {
    try { const a = JSON.parse(sessionStorage.getItem(KEY) || 'null'); return a && ST[a.k] ? a : null; } catch { return null; }
  }
}
