import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { KIT } from '../../shared/kit';
import { TimerCardComponent } from '../../shared/timer-card.component';
import { NavService } from '../../core/nav.service';
import { SheetService } from '../../core/sheet.service';
import { SessionService } from '../../core/session.service';
import { StatusService } from '../../core/status.service';
import { PlanService, ptm } from '../../core/plan.service';
import { DOT, TONE, mmss } from '../../core/ui';
import { FU, PROJECTS } from '../../data/mock';
import { HOME_TEAM, KPIS, PIPE, TEAM_STATS } from '../../data/home.data';

@Component({
  selector: 'page-home',
  standalone: true,
  imports: [...KIT, TimerCardComponent],
  host: { class: 'ion-page' },
  template: `<div class="sc-page navy-top"><main class="view">
  <div class="hero">
    <div class="hrow"><span class="av">{{ session.initials() }}</span><div style="flex:1;min-width:0"><small>Friday, 6 Nov 2026</small><b>Good morning, {{ session.name() }}</b></div>
      <a class="hib miss" (click)="nav.go('calls?tab=missed')"><i class="ti ti-phone-x"></i><b>1</b></a><a class="hib" (click)="nav.go('followups?tab=overdue')"><i class="ti ti-bell"></i><b>3</b></a></div>
    <div class="msr"><span>My status</span>
      @if (st.active(); as a) {
        <a class="stp" [class.over]="st.over()" [class.brk]="!st.over()" (click)="sheets.open('statusrun')"><span class="d"></span>{{ st.def()!.l }}<b>{{ mmss(st.secs()) }}</b></a>
      } @else {
        <a class="stp" (click)="sheets.open('status')"><span class="d"></span>Calling<i class="ti ti-chevron-down"></i></a>
      }
    </div>
    <div class="hsrch"><i class="ti ti-search"></i>Search leads, contacts, projects</div>
    <div class="pch"><a [class.on]="!project()" (click)="pick($event, '')"><i class="ti ti-building-community" style="font-size:14px"></i>All projects</a>@for (p of projects; track p) { <a [class.on]="project() === p" (click)="pick($event, p)">{{ p }}</a> }</div>
  </div>
  <div class="pg" style="padding-top:0">
    @if (st.active()) { <div style="margin-top:-40px;position:relative;z-index:2"><sc-timer-card /></div> }
    <div class="kg" [style.margin-top]="st.active() ? '12px' : null">
      @for (k of kpis; track k[2]) {
        <a class="kc" (click)="nav.go(k[7])"><div class="t"><sc-itile [icon]="k[0]" [tone]="k[1]" /><span class="d" [style.background]="k[5] ? 'var(--green-50)' : 'var(--red-50)'" [style.color]="k[5] ? 'var(--green-d)' : 'var(--red-d)'"><i class="ti ti-arrow-up-right" style="font-size:13px"></i>{{ k[4] }}</span></div><p>{{ k[2] }}</p><div class="v">{{ k[3] }}</div><small>{{ k[6] }}</small></a>
      }
    </div>
    <a class="cd p dse" (click)="nav.go('daysummary')"><sc-itile icon="clipboard-check" tone="green" size="sm" /><div class="tx"><b>Day summary</b><small>Calls, visits, breaks and targets before check-out</small></div><i class="ti ti-chevron-right"></i></a>
    <a class="cd p dse" (click)="nav.go('planner')"><sc-itile icon="calendar-time" tone="blue" size="sm" /><div class="tx"><b>My planner</b><small>{{ plan.todayDone() }} of {{ plan.today().length }} done@if (plan.next(); as n) { · next {{ ptm(n.f!) }} {{ n.title }} }</small></div><i class="ti ti-chevron-right"></i></a>
    <sc-sh title="Lead pipeline"><small>Conversion 7.4%</small></sc-sh>
    <div class="pipe">@for (p of pipe; track p[0]) {
      <a class="ps" (click)="nav.go('leads')" [style.background]="tone[p[3]][0]" [style.border-color]="tone[p[3]][0]"><p [style.color]="tone[p[3]][1]"><i class="ti ti-{{ p[4] }}"></i>{{ p[0] }}</p><b>{{ p[1] }}</b><small>{{ p[2] }} of leads</small><div class="br"><i [style.width.%]="p[5]" [style.background]="tone[p[3]][1]"></i></div></a> }</div>
    <div class="cd" style="margin-top:14px"><div class="cdh"><i class="ti ti-alert-triangle" style="font-size:19px;color:var(--amber)"></i><h3>Needs action</h3><span class="sp"></span><small class="mut nw" style="font-size:11.5px">Updated 2 min ago</small></div>
      <div class="na">
        <a (click)="nav.go('calls?tab=missed')" style="background:var(--red-50);color:var(--red-d)"><i class="ti ti-phone-x"></i><b>1</b><small>Missed calls</small></a>
        <a (click)="nav.go('leads?tab=untouched')" style="background:var(--amber-50);color:var(--amber-d)"><i class="ti ti-hand-off"></i><b>11</b><small>Untouched</small></a>
        <a (click)="nav.go('leads?tab=all')" style="background:var(--violet-50);color:var(--violet-d)"><i class="ti ti-user-question"></i><b>2</b><small>Not assigned</small></a>
      </div></div>
    <div class="cd" style="margin-top:14px"><div class="cdh"><h3>Today's follow-ups</h3><span class="pill t-blue">8</span><span class="sp"></span><a class="lk" (click)="nav.go('followups')">View all</a></div>
      <div class="tl">@for (f of fu; track f[2]) {
        <div class="tli" (click)="nav.go('lead')"><span class="tm">{{ f[0] }} {{ f[1] }}</span><span class="dot" [style.background]="dot[f[5]]"></span><div class="tx"><b>{{ f[2] }}</b><p>{{ f[4] }}</p></div>
          <a class="rb c sm" (click)="$event.stopPropagation(); call()"><i class="ti ti-phone"></i></a><a class="rb w sm" (click)="$event.stopPropagation(); nav.go('chat')"><i class="ti ti-brand-whatsapp"></i></a></div> }</div>
      <a class="cft" (click)="nav.go('followups')">See 4 more today <i class="ti ti-arrow-right"></i></a></div>
    @if (session.isLeader()) {
      <div class="cd" style="margin-top:14px" (click)="nav.go('team')"><div class="cdh"><h3>Team performance</h3><span class="sp"></span><span class="oc" style="height:28px;font-size:11.5px">Today <i class="ti ti-chevron-down"></i></span></div>
        <div class="tst">@for (s of stats; track s[0]) { <div><p>{{ s[0] }}</p><b>{{ s[1] }}</b></div> }</div>
        @for (t of team; track t[0]) { <div class="tr"><sc-avatar [name]="t[0]" size="sm" /><span class="nm">{{ t[0] }}</span><span class="bar"><i [style.width.%]="t[1] / 35 * 100" [style.background]="t[2]"></i></span><span class="n">{{ t[1] }}</span></div> }
        <a class="cft" (click)="nav.go('team')">Open team <i class="ti ti-arrow-right"></i></a></div>
    }
  </div>
  </main></div>`,
})
export class HomePage {
  nav = inject(NavService);
  sheets = inject(SheetService);
  session = inject(SessionService);
  st = inject(StatusService);
  plan = inject(PlanService);
  tone = TONE; dot = DOT; mmss = mmss; ptm = ptm;
  project = signal('');
  pick(e: Event, p: string) { this.project.set(p); (e.currentTarget as HTMLElement).scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' }); }
  projects = PROJECTS; kpis = KPIS; pipe = PIPE; team = HOME_TEAM; stats = TEAM_STATS;
  fu = FU.slice(0, 4);

  constructor() {
    const s = inject(ActivatedRoute).snapshot.queryParamMap.get('status');
    if (s) this.st.seed(s);
  }
  /** Starting a call ends a running status (prototype). */
  call() { if (this.st.active()) this.st.stop(); this.nav.go('calls'); }
}
