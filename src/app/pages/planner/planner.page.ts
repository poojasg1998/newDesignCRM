import { Component, computed, inject } from '@angular/core';
import { AppBarComponent } from '../../shared/appbar.component';
import { KIT } from '../../shared/kit';
import { SheetService } from '../../core/sheet.service';
import { ToastService } from '../../core/toast.service';
import { PDAYS, PSUG, PTODAY, PTY, PlanItem, PlanService, ptm } from '../../core/plan.service';
import { TONE } from '../../core/ui';

const GROUPS: [string, (x: PlanItem) => boolean][] = [
  ['Morning', x => x.f !== null && x.f < 720], ['Afternoon', x => x.f !== null && x.f >= 720 && x.f < 1020],
  ['Evening', x => x.f !== null && x.f >= 1020], ['Any time today', x => x.f === null],
];

@Component({
  selector: 'page-planner',
  standalone: true,
  imports: [AppBarComponent, ...KIT],
  host: { class: 'ion-page' },
  template: `<div class="sc-page">
  <sc-appbar title="My planner" [sub]="dayLong() + ', ' + plan.day() + ' Nov 2026 · only you can see this'"><a class="ib" (click)="add()"><i class="ti ti-plus"></i></a></sc-appbar>
  <main class="view"><div class="pg">
    <div class="plw">@for (d of days; track d[0]) { @let a = plan.planOf(d[0]);
      <a [class.on]="d[0] === plan.day()" (click)="plan.day.set(d[0])"><small>{{ d[0] === today ? 'Today' : d[1] }}</small><b>{{ d[0] }}</b><i [class]="a.length ? (all(a) ? 'g' : 'b') : ''"></i></a> }</div>
    <div class="prog" style="margin-top:12px"><div class="ring" [style.background]="'conic-gradient(#fff ' + pct() * 3.6 + 'deg,rgba(255,255,255,.2) 0)'"><span>{{ pct() }}%</span></div><div style="flex:1;min-width:0"><b>{{ done() }} of {{ its().length }} plans done</b>
      <small>@if (nx(); as n) { Next: {{ ptm(n.f!) }} · {{ n.title }} } @else if (its().length) { Nothing left with a time } @else { Nothing planned yet }</small></div></div>
    @if (its().length) {
      @for (g of groups(); track g.l) { <div class="lbl">{{ g.l }}</div><div class="lbx">@for (x of g.items; track x.id) {
        <div class="plr" [class.dn]="x.done"><a class="plck" (click)="tick(x)">@if (x.done) { <i class="ti ti-check"></i> }</a>
          <span class="it sm" [style.background]="tone[PTY[x.ty][2]][0]" [style.color]="tone[PTY[x.ty][2]][1]"><i class="ti ti-{{ PTY[x.ty][1] }}"></i></span>
          <a class="pltx" (click)="x.crm ? toast.show('From CRM. Update it on the lead') : edit(x.id)"><b>{{ x.title }}</b><small>
            <span><i class="ti ti-clock"></i>{{ x.f === null ? 'Any time' : ptm(x.f) + ' – ' + ptm(x.t!) }}</span>
            @if (x.crm) { <span><i class="ti ti-lock"></i>From CRM</span> }
            @if (x.carried) { <span style="color:var(--amber-d)"><i class="ti ti-history"></i>From yesterday</span> }
            @if (x.rem) { <span><i class="ti ti-bell"></i>10 min before</span> }
            @if (x.rep) { <span><i class="ti ti-repeat"></i>Every day</span> }</small></a>
          <i class="ti ti-{{ x.crm ? 'chevron-right' : 'pencil' }}" style="color:var(--ink3);font-size:17px"></i></div> }</div> }
    } @else {
      <div class="plem"><i class="ti ti-calendar-off"></i><b>Nothing planned for this day</b>Tap Add plan to write your first one.</div>
    }
    @if (sug().length) {
      <div class="lbl">Not in your plan yet</div><div class="lbx">@for (s of sug(); track s[1]) {
        <div class="plr"><sc-itile [icon]="PTY[s[0][0]][1]" [tone]="PTY[s[0][0]][2]" size="sm" /><div class="pltx"><b>{{ s[0][1] }}</b><small><span>From {{ s[0][2] }}</span></small></div><a class="btn sm soft" (click)="addSug(s[1])"><i class="ti ti-plus"></i>Add</a></div> }</div>
    }
    <div class="plpv"><i class="ti ti-lock"></i><div><b>Only you can see your planner</b>Your team leader still sees your calls, visits and reports, but not the plans you write here.</div></div>
  </div></main>
  <div class="bbar">@if (plan.day() === today && pend()) { <a class="btn f1" (click)="move()"><i class="ti ti-arrow-right"></i>Move {{ pend() }} to tomorrow</a> }
    @else if (plan.day() !== today) { <a class="btn f1" (click)="plan.day.set(today)"><i class="ti ti-calendar-event"></i>Today</a> }
    <a class="btn pri f1" (click)="add()"><i class="ti ti-plus"></i>Add plan</a></div>
</div>`,
})
export class PlannerPage {
  plan = inject(PlanService);
  sheets = inject(SheetService);
  toast = inject(ToastService);
  days = PDAYS; today = PTODAY; PTY = PTY; tone = TONE; ptm = ptm;

  its = computed(() => this.plan.planOf(this.plan.day()));
  done = computed(() => this.its().filter(x => x.done).length);
  pct = computed(() => (this.its().length ? Math.round(this.done() / this.its().length * 100) : 0));
  nx = computed(() => this.its().find(x => !x.done && x.f !== null));
  pend = computed(() => this.its().filter(x => !x.done && !x.crm).length);
  dayLong = computed(() => PDAYS.find(d => d[0] === this.plan.day())![2]);
  groups = computed(() => GROUPS.map(([l, f]) => ({ l, items: this.its().filter(f) })).filter(g => g.items.length));
  sug = computed(() => (this.plan.day() === PTODAY ? PSUG.map((s, i) => [s, i] as const).filter(([, i]) => !this.plan.plan().sug.includes(i)) : []));

  all(a: PlanItem[]) { return a.every(x => x.done); }
  tick(x: PlanItem) { const m = this.plan.tick(x.id); if (m) this.toast.show(m); }
  add() { this.plan.editing.set(null); this.sheets.open('planadd'); }
  edit(id: number) { this.plan.editing.set(id); this.sheets.open('planadd'); }
  addSug(i: number) { this.plan.addSug(i); this.toast.show('Added to today'); }
  move() { const n = this.plan.moveToTomorrow(); this.toast.show(`${n} moved to Saturday`); }
}
