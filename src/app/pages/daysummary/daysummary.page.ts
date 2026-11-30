import { Component, computed, inject } from '@angular/core';
import { AppBarComponent } from '../../shared/appbar.component';
import { KIT } from '../../shared/kit';
import { DAY_KIT } from '../../shared/day-kit';
import { AuthService } from '../../core/auth.service';
import { LeadsStore } from '../../core/leads.store';
import { NavService } from '../../core/nav.service';
import { SessionService } from '../../core/session.service';
import { todayLabel } from '../../core/ui';
import { LeadRow } from '../../data/mock';

const VISIT_STAGES: Record<string, string> = { 'USV Fix': 'USV', 'RSV Fix': 'RSV', 'FN Fix': 'FN' };

/** Day summary: everything is worked out from the leads and what was done to them today, so it is 0 until there is activity. */
@Component({
  selector: 'page-daysummary',
  standalone: true,
  imports: [AppBarComponent, ...KIT, ...DAY_KIT],
  host: { class: 'ion-page' },
  template: `<div class="sc-page">
  <sc-appbar [title]="'Day summary, ' + session.name()" [sub]="date + ' · before check-out'" />
  <main class="view"><div class="pg">
    <sc-dsh title="Today" [sub]="'What happened on your leads today'" />
    <div class="tg2">
      <sc-tcd icon="user-plus" tone="blue" [value]="'' + addedToday().length" label="Leads added" />
      <sc-tcd icon="refresh" tone="violet" [value]="'' + updatesToday()" label="Updates made" />
      @if (auth.can('st_closed')) { <sc-tcd icon="trophy" tone="green" [value]="'' + bookedToday()" label="Deals booked" /> }
      <sc-tcd icon="calendar-due" tone="amber" [value]="'' + dueToday().length" label="Due today" />
    </div>

    @if (auth.can('call_tracking')) {
      <sc-dsh title="Calls" sub="Call details and recordings" />
      <div class="tg3"><sc-tcd icon="phone" tone="blue" value="0" label="Calls" /><sc-tcd icon="phone-check" tone="green" value="0" label="Connected" /><sc-tcd icon="clock" tone="pink" value="0m" label="Talk time" /></div>
    }

    @if (showVisits()) {
      <sc-dsh title="Site visits" [sub]="visitsToday().length + ' lined up for today'" />
      <div class="lbx">@for (l of visits(); track l[10] ?? l[0]) {
        <div class="lr"><div class="d">{{ whenShort(l) }}<small>{{ whenTime(l) }}</small></div><div class="n"><sc-nmv [type]="visitType(l)" [name]="l[0]" /></div></div>
      } @empty { <div class="plem" style="padding:18px"><i class="ti ti-map-pin"></i><b>No visits lined up</b>Visits you schedule show here.</div> }</div>
    }

    <sc-dsh title="Due today" [sub]="dueToday().length + ' to follow up'" />
    <div class="lbx">@for (l of dueToday(); track l[10] ?? l[0]) {
      <div class="lr" style="cursor:pointer" (click)="nav.go('lead?id=' + l[10])"><div class="n2"><b>{{ l[0] }}</b><small>{{ l[7] }} · {{ whenTime(l) }}</small></div></div>
    } @empty { <div class="plem" style="padding:18px"><i class="ti ti-circle-check"></i><b>Nothing due today</b>You are all caught up.</div> }</div>

    <sc-dsh title="Pending" />
    <div class="tg2"><sc-tcd icon="clock-exclamation" tone="red" value="0" label="Overdue follow-ups" /><sc-tcd icon="user-exclamation" tone="amber" [value]="'' + store.untouched()" label="Untouched leads" /></div>

    @if (store.untouched()) { <div class="alrt"><i class="ti ti-alert-triangle"></i><div><b>{{ store.untouched() }} untouched lead{{ store.untouched() > 1 ? 's are' : ' is' }} pending.</b> Call {{ store.untouched() > 1 ? 'them' : 'it' }} before you check out.</div></div> }
    <p class="sec" style="font-size:12px;margin:10px 2px 12px"><i class="ti ti-calendar-event"></i> Tomorrow: {{ tomorrow().length }} follow-up{{ tomorrow().length === 1 ? '' : 's' }}</p>
  </div></main>
  <div class="bbar"><a class="btn f1" (click)="nav.go('followups')"><i class="ti ti-calendar-event"></i>Follow-ups</a><a class="btn pri f1" (click)="nav.go('leads?tab=new')"><i class="ti ti-users"></i>Untouched leads</a></div>
</div>`,
})
export class DaysummaryPage {
  nav = inject(NavService);
  session = inject(SessionService);
  auth = inject(AuthService);
  store = inject(LeadsStore);
  date = todayLabel();

  private startOfDay = () => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()).getTime(); };
  addedToday = computed(() => this.store.leads().filter(l => (l[13] ?? 0) >= this.startOfDay()));
  /** every history line added today, apart from "Lead added" */
  updatesToday = computed(() => this.store.leads().reduce((n, l) => n + (l[14] ?? []).filter(e => e.at >= this.startOfDay() && e.title !== 'Lead added').length, 0));
  bookedToday = computed(() => this.store.leads().reduce((n, l) => n + (l[14] ?? []).filter(e => e.at >= this.startOfDay() && e.title === 'Deal closed').length, 0));

  private open = computed(() => this.store.leads().filter(l => !['Booked', 'Junk', 'Inactive', 'Not Interested'].includes(l[5]) && !this.store.isClosing(l)));
  dueToday = computed(() => this.open().filter(l => l[6].startsWith('Today')));
  tomorrow = computed(() => this.open().filter(l => l[6].startsWith('Tomorrow')));

  showVisits = computed(() => ['st_usv', 'st_rsv', 'st_fn'].some(p => this.auth.can(p)));
  visits = computed(() => this.open().filter(l => VISIT_STAGES[l[5]]));
  visitsToday = computed(() => this.visits().filter(l => l[6].startsWith('Today')));
  visitType(l: LeadRow) { return VISIT_STAGES[l[5]] ?? ''; }
  whenShort(l: LeadRow) { return l[6].split(', ')[0]; }
  whenTime(l: LeadRow) { return l[6].split(', ')[1] ?? ''; }
}
