import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { AppBarComponent } from '../../shared/appbar.component';
import { KIT } from '../../shared/kit';
import { AuthService } from '../../core/auth.service';
import { LeadsStore } from '../../core/leads.store';
import { NavService } from '../../core/nav.service';
import { PIPELINE_STAGES } from '../../core/permissions';
import { SessionService } from '../../core/session.service';
import { SRC, TONE, Tone } from '../../core/ui';
import { LeadRow } from '../../data/mock';

const RANGES: [string, string][] = [['today', 'Today'], ['yesterday', 'Yesterday'], ['week', 'This week'], ['month', 'This month'], ['all', 'All time']];

/** Reports. Every number is worked out from the leads list (and the date each lead was added), so it is 0 until leads exist. */
@Component({
  selector: 'page-reports',
  standalone: true,
  imports: [AppBarComponent, ...KIT],
  host: { class: 'ion-page' },
  template: `<div class="sc-page">
    <sc-appbar title="Reports" [sub]="session.isLeader() ? store.executives().length + (store.executives().length === 1 ? ' executive' : ' executives') : 'My activity'" />
    <main class="view"><div class="pg">
      <sc-seg [items]="segs" [active]="tab()" (pick)="nav.setQuery({ tab: $event })" />
      <div class="chips" style="margin:12px -16px">@for (r of ranges; track r[0]) { <a class="chp sm" [class.on]="range() === r[0]" (click)="range.set(r[0])">{{ r[1] }}</a> }</div>

      @switch (tab()) {
        @case ('activities') {
          <div class="cd mb2"><div class="cdh"><h3>Overview</h3><span class="sp"></span><small class="mut nw" style="font-size:11.5px">{{ rangeLabel() }}</small></div>
            <div class="tg2" style="padding:0 14px 14px">
              @for (t of overview(); track t[2]) {
                <div class="tcd" [style.background]="tone(t[1])[0]" [style.color]="tone(t[1])[1]"><span class="ti2"><i class="ti ti-{{ t[0] }}"></i></span><b>{{ t[3] }}</b><p>{{ t[2] }}</p></div>
              }
            </div></div>

          <div class="cd mb2"><div class="cdh"><h3>Leads by stage</h3><span class="sp"></span><small class="mut nw" style="font-size:11.5px">{{ rangeLabel() }}</small></div>
            @if (!inRange().length) { <div class="plem" style="padding:20px"><i class="ti ti-chart-bar"></i><b>No leads in this period</b>Add a lead to see the numbers.</div> }
            @else { <div class="sg" style="grid-template-columns:repeat(3,1fr)">@for (s of stages(); track s[2]) { <div><i class="ti ti-{{ s[0] }}" [style.color]="tone(s[1])[1]"></i><b>{{ s[3] }}</b><p>{{ s[2] }}</p></div> }</div> }
          </div>

          @if (session.isLeader()) {
            <div class="cd"><div class="cdh"><h3>Executive-wise</h3></div>
              <div style="display:flex;gap:12px;padding:6px 14px;background:var(--gray-50);border-top:1px solid var(--line);border-bottom:1px solid var(--line);font-size:11px;font-weight:600;color:var(--ink2)"><span style="flex:1">Executive</span><span style="width:48px;text-align:right">Leads</span><span style="width:48px;text-align:right">Closed</span></div>
              @for (e of execRows(); track e[0]) {
                <div class="row" style="padding:9px 14px"><sc-avatar [name]="e[0]" size="sm" /><div class="tx"><b style="font-size:13px">{{ e[0] }}</b></div>
                  <span style="width:48px;text-align:right;font-weight:600">{{ e[1] }}</span><span style="width:48px;text-align:right">{{ e[2] }}</span></div>
              } @empty { <div class="plem" style="padding:20px"><i class="ti ti-users-group"></i><b>No executives yet</b>Add executives from the Team page.</div> }
            </div>
          }
        }
        @case ('hourly') {
          <div class="cd mb2"><div class="cdh"><h3>Leads added by hour</h3><span class="sp"></span><small class="mut nw" style="font-size:11.5px">@if (peak().n) { Peak {{ peak().label }} · {{ peak().n }} } @else { {{ rangeLabel() }} }</small></div>
            @if (!inRange().length) { <div class="plem" style="padding:20px"><i class="ti ti-chart-bar"></i><b>No leads in this period</b>Nothing to chart yet.</div> }
            @else {
              <div class="hb">@for (h of hours(); track h[0]) { <div><i class="c" [style.height.%]="peak().n ? h[1] / peak().n * 100 : 0"></i></div> }</div>
              <div class="hl">@for (h of hours(); track h[0]) { <span>{{ h[2] }}</span> }</div><div style="height:12px"></div>
            }
          </div>
        }
        @case ('time') {
          <div class="cd plem"><i class="ti ti-clock"></i><b>No time data yet</b>Login time and breaks show here once check-in is switched on.</div>
        }
        @default {
          <div class="cd"><div class="cdh"><h3>Leads by source</h3><span class="sp"></span><small class="mut nw" style="font-size:11.5px">{{ rangeLabel() }}</small></div>
            @for (s of sources(); track s[0]) {
              <div class="tr"><i class="ti ti-{{ src(s[0])[0] }}" [style.font-size.px]="18" [style.color]="src(s[0])[1]"></i><span class="nm" style="width:110px;font-size:12px">{{ s[0] }}</span>
                <span class="bar"><i [style.width.%]="s[1] / maxSrc() * 100" [style.background]="src(s[0])[1]"></i></span><span class="n">{{ s[1] }}</span></div>
            } @empty { <div class="plem" style="padding:20px"><i class="ti ti-chart-bar"></i><b>No leads in this period</b>Add a lead to see its source here.</div> }
            <div style="height:8px"></div></div>
        }
      }
    </div></main>
  </div>`,
})
export class ReportsPage {
  nav = inject(NavService);
  auth = inject(AuthService);
  store = inject(LeadsStore);
  session = inject(SessionService);
  segs: [string, string][] = [['activities', 'Activities'], ['hourly', 'Hourly'], ['sources', 'Sources'], ['time', 'Time']];
  ranges = RANGES;
  range = signal('today');
  tab = toSignal(inject(ActivatedRoute).queryParamMap.pipe(map(p => p.get('tab') || 'activities')), { initialValue: 'activities' });
  rangeLabel = computed(() => RANGES.find(r => r[0] === this.range())?.[1] ?? '');
  tone = (t: string) => TONE[t as Tone] ?? TONE.gray;
  src = (s: string): [string, string] => SRC[s] || ['world', '#475467'];

  /** the leads added in the chosen period (by the time each lead was added) */
  inRange = computed<LeadRow[]>(() => {
    const now = new Date(); const start = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime(); const day = 86400000;
    const r = this.range();
    const from = r === 'today' ? start : r === 'yesterday' ? start - day : r === 'week' ? start - ((now.getDay() + 6) % 7) * day : r === 'month' ? new Date(now.getFullYear(), now.getMonth(), 1).getTime() : 0;
    const to = r === 'yesterday' ? start : Infinity;
    return this.store.leads().filter(l => (l[13] ?? 0) >= from && (l[13] ?? 0) < to);
  });

  /** top cards: leads added, still untouched, visits lined up, deals booked. Calls and talk time only for accounts with call details. */
  overview = computed<[string, string, string, number][]>(() => {
    const l = this.inRange();
    const cards: [string, string, string, number][] = [
      ['users', 'blue', 'Leads added', l.length],
      ['hand-off', 'amber', 'Untouched', l.filter(x => this.store.isUntouched(x)).length],
    ];
    if (['st_usv', 'st_rsv', 'st_fn'].some(p => this.auth.can(p))) cards.push(['map-pin', 'violet', 'Visits lined up', l.filter(x => ['USV Fix', 'RSV Fix', 'FN Fix'].includes(x[5])).length]);
    if (this.auth.can('st_closed')) cards.push(['trophy', 'green', 'Deals booked', l.filter(x => x[5] === 'Booked').length]);
    if (this.auth.can('call_tracking')) cards.push(['phone', 'teal', 'Calls', 0], ['clock', 'pink', 'Talk time', 0]);
    return cards;
  });

  /** one tile per stage this account uses */
  stages = computed<[string, string, string, number][]>(() => {
    const l = this.inRange();
    const out: [string, string, string, number][] = [['sparkles', 'blue', 'New', l.filter(x => x[5] === 'Fresh').length]];
    for (const [perm, label, st, tone, icon] of PIPELINE_STAGES) if (this.auth.can(perm)) out.push([icon, tone, label, l.filter(x => st.includes(x[5])).length]);
    return out;
  });

  /** executive -> [name, leads, closed] */
  execRows = computed<[string, number, number][]>(() => this.store.executives().map(n => {
    const mine = this.inRange().filter(l => l[8] === n);
    return [n, mine.length, mine.filter(l => l[5] === 'Booked').length];
  }));

  /** leads added per hour of the day: [hour, count, label] for 9 AM to 8 PM */
  hours = computed<[number, number, string][]>(() => {
    const out: [number, number, string][] = [];
    for (let h = 9; h <= 20; h++) {
      const n = this.inRange().filter(l => new Date(l[13] ?? 0).getHours() === h).length;
      out.push([h, n, (h % 12 || 12) + (h < 12 ? 'a' : 'p')]);
    }
    return out;
  });
  peak = computed(() => {
    const best = this.hours().reduce((a, b) => (b[1] > a[1] ? b : a), [0, 0, ''] as [number, number, string]);
    return { n: best[1], label: best[0] ? (best[0] % 12 || 12) + (best[0] < 12 ? ' AM' : ' PM') : '' };
  });

  sources = computed<[string, number][]>(() => {
    const m = new Map<string, number>();
    for (const l of this.inRange()) m.set(l[4], (m.get(l[4]) ?? 0) + 1);
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  });
  maxSrc = computed(() => Math.max(1, ...this.sources().map(s => s[1])));
}
