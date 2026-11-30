import { Component, computed, inject } from '@angular/core';
import { AuthService } from '../../core/auth.service';
import { ActivatedRoute } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { AppBarComponent } from '../../shared/appbar.component';
import { KIT } from '../../shared/kit';
import { NavService } from '../../core/nav.service';
import { DOT, STAGE } from '../../core/ui';
import { FuGroup, FuRow } from '../../data/followups.data';
import { LeadsStore } from '../../core/leads.store';
import { LeadRow } from '../../data/mock';
import { todayLabel } from '../../core/ui';

@Component({
  selector: 'page-followups',
  standalone: true,
  imports: [AppBarComponent, ...KIT],
  host: { class: 'ion-page' },
  template: `<div class="sc-page">
  <sc-appbar title="Follow-ups" [sub]="date" [back]="false">
    <a class="ib"><i class="ti ti-calendar"></i></a><a class="ib"><i class="ti ti-adjustments-horizontal"></i></a>
  </sc-appbar>
  <main class="view"><div class="pg">
    <sc-seg [items]="tabs()" [active]="tab()" (pick)="nav.setQuery({ tab: $event })" />
    @if (showVisits() || auth.can('m_whatsapp')) {
    <div class="fo" style="margin:12px 0 4px">
      @if (showVisits()) {
        <a (click)="nav.go('visits')"><sc-itile icon="map-pin" tone="violet" /><b>Site visits</b><small>{{ visitsToday() }} today</small></a>
        <a (click)="nav.go('visits?tab=weekend')"><sc-itile icon="calendar-week" tone="teal" /><b>Visit plans</b><small>{{ visitsPlanned() }} planned</small></a>
      }
      @if (auth.can('m_whatsapp')) { <a (click)="nav.go('visits?tab=whatsapp')"><sc-itile icon="brand-whatsapp" tone="green" /><b>WA visits</b><small>0 fixed</small></a> }
    </div>
    }
    @if (tab() === 'overdue' && overdue().length) {
      <div class="cd p mb2" style="display:flex;align-items:center;gap:12px;background:var(--red-50);border-color:#FECDCA">
        <sc-itile icon="alert-triangle" tone="red" />
        <div style="flex:1;min-width:0"><b style="display:block;white-space:nowrap">{{ overdue().length }} follow-ups overdue</b><small class="sec nw" style="font-size:11.5px">Clear them first.</small></div>
      </div>
    }
    @if (!groups().length) {
      <div class="cd plem" style="margin-top:12px"><i class="ti ti-calendar-event"></i><b>No {{ tab() }} follow-ups</b>{{ tab() === 'today' ? 'Add a lead to see its first call here.' : 'Nothing here yet.' }}</div>
    }
    @for (g of groups(); track g.label) {
      <div class="grp">{{ g.label }}</div>
      @for (r of g.rows; track r.f[2]) {
        <div class="fc" (click)="nav.go(r.id ? 'lead?id=' + r.id : 'lead')">
          <div class="tm"><b>{{ r.f[0] }}</b><small>{{ r.f[1] }}</small></div>
          <span class="vl" [style.background]="dot[r.f[5]]"></span>
          <div class="tx"><b>{{ r.f[2] }}</b><p>{{ r.f[4] }}</p>
            <div class="mt"><sc-pill [tone]="stage[r.f[6]] || 'gray'">{{ r.f[6] }}</sc-pill><span class="pill t-gray"><i class="ti ti-user"></i>{{ r.f[7] }}</span>
              @if (r.extra; as x) { <span class="pill" [class]="'pill t-' + x.tone">@if (x.icon) { <i class="ti ti-{{ x.icon }}"></i> }{{ x.text }}</span> }
            </div>
          </div>
          <div class="ac">
            <a class="rb c sm" (click)="$event.stopPropagation(); nav.call()"><i class="ti ti-phone"></i></a>
            @if (auth.can('m_whatsapp')) { <a class="rb w sm" (click)="$event.stopPropagation(); nav.go('chat')"><i class="ti ti-brand-whatsapp"></i></a> }
          </div>
        </div>
      }
    }
  </div></main>
</div>`,
})
export class FollowupsPage {
  nav = inject(NavService);
  auth = inject(AuthService);
  private store = inject(LeadsStore);
  dot = DOT; stage = STAGE;
  date = todayLabel();

  /** Everything below comes from the leads list (the next call date on each lead), so it is 0 until a lead is added. */
  private open = computed(() => this.store.leads().filter(l => !['Booked', 'Junk', 'Inactive'].includes(l[5])));
  today = computed(() => this.open().filter(l => l[6].startsWith('Today')));
  overdue = computed(() => this.open().filter(l => /^(Yesterday|Earlier)/.test(l[6])));
  upcoming = computed(() => this.open().filter(l => !l[6].startsWith('Today') && !/^(Yesterday|Earlier)/.test(l[6])));
  tabs = computed<[string, string, number, boolean?][]>(() => [['today', 'Today', this.today().length], ['upcoming', 'Upcoming', this.upcoming().length], ['overdue', 'Overdue', this.overdue().length, this.overdue().length > 0]]);
  tab = toSignal(inject(ActivatedRoute).queryParamMap.pipe(map(p => p.get('tab') || 'today')), { initialValue: 'today' });

  showVisits = computed(() => ['st_usv', 'st_rsv', 'st_fn'].some(p => this.auth.can(p)));
  private isVisit = (l: LeadRow) => ['USV Fix', 'RSV Fix', 'FN Fix'].includes(l[5]);
  visitsToday = computed(() => this.today().filter(this.isVisit).length);
  visitsPlanned = computed(() => this.open().filter(this.isVisit).length);

  private row(l: LeadRow): FuRow {
    const [time = '', ap = ''] = (l[6].split(', ')[1] ?? '').split(' ');
    return [time, ap, l[0], l[2] + ' · ' + l[3], l[7], l[5] === 'Fresh' ? 'blue' : 'amber', l[5], l[8]];
  }
  groups = computed<FuGroup[]>(() => {
    const t = this.tab();
    if (t === 'overdue') return this.overdue().length ? [{ label: 'Overdue · ' + this.overdue().length, rows: this.overdue().map(l => ({ f: this.row(l), id: l[10], extra: { text: 'Late', tone: 'red' as const, icon: 'clock-exclamation' } })) }] : [];
    if (t === 'upcoming') {
      const by = new Map<string, FuGroup>();
      for (const l of this.upcoming()) {
        const k = l[6].split(',')[0];
        if (!by.has(k)) by.set(k, { label: k, rows: [] });
        by.get(k)!.rows.push({ f: this.row(l), id: l[10], extra: { text: k, tone: 'blue' as const } });
      }
      return [...by.values()];
    }
    /** 24-hour hour of the call time, e.g. "Today, 03:15 PM" -> 15 */
    const hr = (l: LeadRow) => { const [t = '12:00', ap = 'PM'] = (l[6].split(', ')[1] ?? '').split(' '); return (parseInt(t, 10) % 12) + (ap === 'PM' ? 12 : 0); };
    const part = (a: number, b: number) => this.today().filter(l => hr(l) >= a && hr(l) < b);
    return ([['Morning', part(0, 12)], ['Afternoon', part(12, 17)], ['Evening', part(17, 24)]] as [string, LeadRow[]][])
      .filter(([, r]) => r.length).map(([label, r]) => ({ label: label + ' · ' + r.length, rows: r.map(l => ({ f: this.row(l), id: l[10] })) }));
  });
}
