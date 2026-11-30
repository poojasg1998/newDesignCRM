import { Component, computed, inject, signal } from '@angular/core';
import { LeadsStore, UNASSIGNED } from '../../core/leads.store';
import { PIPELINE_STAGES } from '../../core/permissions';
import { AuthService } from '../../core/auth.service';
import { ActivatedRoute } from '@angular/router';
import { KIT } from '../../shared/kit';
import { TimerCardComponent } from '../../shared/timer-card.component';
import { NavService } from '../../core/nav.service';
import { SheetService } from '../../core/sheet.service';
import { SessionService } from '../../core/session.service';
import { StatusService } from '../../core/status.service';
import { PlanService, ptm } from '../../core/plan.service';
import { DOT, TONE, Tone, mmss, todayLabel } from '../../core/ui';
import { FU, PROJECTS } from '../../data/mock';
import { HOME_TEAM, KPIS, PIPE, TEAM_STATS } from '../../data/home.data';

@Component({
  selector: 'page-home',
  standalone: true,
  imports: [...KIT, TimerCardComponent],
  host: { class: 'ion-page' },
  template: `<div class="sc-page navy-top"><main class="view">
  <div class="hero">
    <div class="hrow"><span class="av">{{ session.initials() }}</span><div style="flex:1;min-width:0"><small>{{ date }}</small><b>Good morning, {{ session.name() }}</b></div>
      @if (auth.can('call_tracking')) { <a class="hib miss" (click)="nav.go('calls?tab=missed')"><i class="ti ti-phone-x"></i><b>0</b></a> }<a class="hib" (click)="store.pending().length ? sheets.open('closereq') : nav.go('followups?tab=overdue')"><i class="ti ti-bell"></i><b>{{ store.pending().length }}</b></a></div>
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
      @for (k of kpis(); track k[2]) {
        <a class="kc" (click)="nav.go(k[7])"><div class="t"><sc-itile [icon]="k[0]" [tone]="k[1]" /><span class="d" [style.background]="k[5] ? 'var(--green-50)' : 'var(--red-50)'" [style.color]="k[5] ? 'var(--green-d)' : 'var(--red-d)'"><i class="ti ti-arrow-up-right" style="font-size:13px"></i>{{ k[4] }}</span></div><p>{{ k[2] }}</p><div class="v">{{ k[3] }}</div><small>{{ k[6] }}</small></a>
      }
    </div>
    @if (auth.can('m_planner')) {
      <a class="cd p dse" (click)="nav.go('daysummary')"><sc-itile icon="clipboard-check" tone="green" size="sm" /><div class="tx"><b>Day summary</b><small>Calls, visits, breaks and targets before check-out</small></div><i class="ti ti-chevron-right"></i></a>
      <a class="cd p dse" (click)="nav.go('planner')"><sc-itile icon="calendar-time" tone="blue" size="sm" /><div class="tx"><b>My planner</b><small>{{ plan.todayDone() }} of {{ plan.today().length }} done@if (plan.next(); as n) { · next {{ ptm(n.f!) }} {{ n.title }} }</small></div><i class="ti ti-chevron-right"></i></a>
    }
    <sc-sh title="Lead pipeline">@if (showConversion()) { <small>Conversion {{ store.conversion() }}%</small> }</sc-sh>
    <div class="pipe">@for (p of pipe(); track p[0]) {
      <a class="ps" (click)="nav.go('leads')" [style.background]="tone[p[3]][0]" [style.border-color]="tone[p[3]][0]"><p [style.color]="tone[p[3]][1]"><i class="ti ti-{{ p[4] }}"></i>{{ p[0] }}</p><b>{{ p[1] }}</b><small>{{ p[2] }} of leads</small><div class="br"><i [style.width.%]="p[5]" [style.background]="tone[p[3]][1]"></i></div></a> }</div>
    @if (store.pending().length) {
      <a class="cd p dse" style="margin-top:14px;background:var(--amber-50);border-color:#FEDF89" (click)="sheets.open('closereq')"><sc-itile icon="send" tone="amber" size="sm" /><div class="tx"><b>{{ store.pending().length }} closing request{{ store.pending().length > 1 ? 's' : '' }}</b><small>Executives are waiting for you to approve</small></div><i class="ti ti-chevron-right"></i></a>
    }
    <div class="cd" style="margin-top:14px"><div class="cdh"><i class="ti ti-alert-triangle" style="font-size:19px;color:var(--amber)"></i><h3>Needs action</h3><span class="sp"></span><small class="mut nw" style="font-size:11.5px">Updated 2 min ago</small></div>
      @if (session.isLeader() && store.executives().length) {
        <div style="padding:0 14px 10px"><div class="chips" style="padding:0;margin:0"><a class="chp sm" [class.on]="!execSel()" (click)="execSel.set('')">All executives</a>@for (e of store.executives(); track e) { <a class="chp sm" [class.on]="execSel() === e" (click)="execSel.set(e)">{{ e }}</a> }</div></div>
      }
      @if (needsTiles().length) {
        <div class="na">@for (t of needsTiles(); track t.key) {
          <a (click)="nav.go(t.link)" [style.background]="t.bg" [style.color]="t.fg"><i class="ti ti-{{ t.icon }}"></i><b>{{ t.count }}</b><small style="overflow:hidden;text-overflow:ellipsis">{{ t.label }}</small></a>
        }</div>
      } @else { <div class="plem" style="padding:6px 16px 22px"><i class="ti ti-circle-check"></i><b>All caught up</b>Nothing needs your action right now.</div> }
    </div>
    <div class="cd" style="margin-top:14px"><div class="cdh"><h3>Today's follow-ups</h3><span class="pill t-blue">{{ store.today().length }}</span><span class="sp"></span><a class="lk" (click)="nav.go('followups')">View all</a></div>
      @if (!fu().length) { <div class="plem" style="padding:22px 16px 26px"><i class="ti ti-calendar-event"></i><b>No follow-ups today</b>Add a lead to see its first call here.</div> }
      @if (fu().length) {
      <div class="tl">
      @for (f of fu(); track f[2]) {
        <div class="tli" (click)="nav.go('lead?id=' + f[8])"><span class="tm">{{ f[0] }} {{ f[1] }}</span><span class="dot" [style.background]="dot[f[5]]"></span><div class="tx"><b>{{ f[2] }}</b><p>{{ f[4] }}</p></div>
          <a class="rb c sm" (click)="$event.stopPropagation(); call()"><i class="ti ti-phone"></i></a>@if (auth.can('m_whatsapp')) { <a class="rb w sm" (click)="$event.stopPropagation(); nav.go('chat')"><i class="ti ti-brand-whatsapp"></i></a> }</div> }</div>
      }
      @if (store.today().length > 4) { <a class="cft" (click)="nav.go('followups')">See {{ store.today().length - 4 }} more today <i class="ti ti-arrow-right"></i></a> }</div>
    @if (session.isLeader() && auth.can('view_team')) {
      <div class="cd" style="margin-top:14px" (click)="nav.go('team')"><div class="cdh"><h3>Team performance</h3><span class="sp"></span><span class="oc" style="height:28px;font-size:11.5px">Today <i class="ti ti-chevron-down"></i></span></div>
        <div class="tst">@for (s of stats; track s[0]) { <div><p>{{ s[0] }}</p><b>{{ s[1] }}</b></div> }</div>
        @for (t of team(); track t[0]) { <div class="tr"><sc-avatar [name]="t[0]" size="sm" /><span class="nm">{{ t[0] }}</span><span class="bar"><i [style.width.%]="t[1] ? t[1] / maxTeam() * 100 : 0" [style.background]="t[2]"></i></span><span class="n">{{ t[1] }}</span></div> }
        <a class="cft" (click)="nav.go('team')">Open team <i class="ti ti-arrow-right"></i></a></div>
    }
  </div>
  </main></div>`,
})
export class HomePage {
  nav = inject(NavService);
  auth = inject(AuthService);
  sheets = inject(SheetService);
  session = inject(SessionService);
  st = inject(StatusService);
  plan = inject(PlanService);
  tone = TONE; dot = DOT; mmss = mmss; ptm = ptm;
  project = signal('');
  pick(e: Event, p: string) { this.project.set(p); (e.currentTarget as HTMLElement).scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' }); }
  store = inject(LeadsStore);
  date = todayLabel();
  /** Needs action: admin sees all of their leads and can filter by executive; an executive only ever has their own leads */
  execSel = signal('');
  needs = computed(() => this.store.forExec(this.execSel()));
  /**
   * Needs action: one tile per thing that needs a next step (untouched leads, then each stage this account uses: follow up, interested, USV, RSV, FN,
   * closing waiting for approval, not assigned). A tile only shows when its count is above 0.
   */
  needsTiles = computed(() => {
    const list = this.needs();
    const tiles: { key: string; label: string; icon: string; count: number; link: string; bg: string; fg: string }[] = [];
    const add = (key: string, label: string, icon: string, count: number, link: string, tone: Tone) => { if (count > 0) tiles.push({ key, label, icon, count, link, bg: TONE[tone][0], fg: TONE[tone][1] }); };
    add('new', 'Untouched', 'hand-off', list.filter(l => this.store.isUntouched(l)).length, 'leads?tab=new', 'amber');
    for (const [perm, label, stages, tone, icon] of PIPELINE_STAGES) {
      // closed, junk and not interested are finished: nothing left to do on them
      if (!this.auth.can(perm) || ['st_closed', 'st_junk', 'st_not_interested'].includes(perm)) continue;
      add(perm, label, icon, list.filter(l => stages.includes(l[5]) && !this.store.isClosing(l)).length, 'leads?tab=' + perm, tone as Tone);
    }
    if (this.auth.can('st_closed')) add('closing', 'Closing pending', 'send', list.filter(l => this.store.isClosing(l)).length, 'leads?tab=closing', 'teal');
    if (this.session.isLeader()) add('unassigned', 'Not assigned', 'user-question', list.filter(l => l[8] === UNASSIGNED).length, 'leads?tab=all', 'violet');
    return tiles;
  });
  projects = PROJECTS;
  /** every number below is worked out from the leads list, so it shows 0 until a lead is added */
  kpis = computed<[string, Tone, string, string, string, boolean, string, string][]>(() => {
    const t = this.store.total();
    return [
      ['users', 'blue', 'Total leads', String(t), '0%', true, 'vs last month', 'leads'],
      ['user-plus', 'green', 'New this month', String(t), '0%', true, 'vs last month', 'leads?tab=unique'],
      ['calendar-due', 'red', 'Follow-ups due', String(this.store.dueCount()), '0%', true, '0 overdue', 'followups'],
      ['trophy', 'violet', 'Deals won', String(this.store.won()), '0%', true, 'vs last month', 'deals?tab=booked'],
    ].filter(k => k[7] !== 'deals?tab=booked' || this.auth.can('m_deals')) as [string, Tone, string, string, string, boolean, string, string][];
  });
  /** New + only the stages this account may use (Follow up, Interested, USV, ...) */
  pipe = computed(() => {
    const t = this.store.total();
    const cols: [string, number, string, string][] = [['New', this.store.untouched(), 'blue', 'sparkles']];
    for (const [perm, label, stages, tone, icon] of PIPELINE_STAGES) if (this.auth.can(perm)) cols.push([label, this.store.countStages(stages), tone, icon]);
    return cols.map(([label, n, tone, icon]) => {
      const pct = t ? Math.round((n / t) * 1000) / 10 : 0;
      return [label, n, pct + '%', tone as Tone, icon, Math.round(pct)] as [string, number, string, Tone, string, number];
    });
  });
  /** conversion only means something when the account can close deals */
  showConversion = computed(() => this.auth.can('st_closed'));
  /** today's follow-ups, first 4: [time, am/pm, name, project line, note, dot colour, stage, executive] */
  fu = computed(() => this.store.today().slice(0, 4).map(l => {
    const [time = '', ap = ''] = l[6].replace('Today, ', '').split(' ');
    return [time, ap, l[0], l[2] + ' · ' + l[3], l[7], l[5] === 'Fresh' ? 'blue' : 'amber', l[5], l[8], l[10] ?? ''] as [string, string, string, string, string, string, string, string, string];
  }));
  team = computed<[string, number, string][]>(() => HOME_TEAM.map(([n, , c]) => [n, this.store.leads().filter(l => l[8] === n).length, c]));
  maxTeam = computed(() => Math.max(1, ...this.team().map(t => t[1])));
  stats: [string, string][] = [['Calls', '0'], ['Connected', '0'], ['Visits', '0'], ['Talk time', '0m']];

  constructor() {
    const s = inject(ActivatedRoute).snapshot.queryParamMap.get('status');
    if (s) this.st.seed(s);
  }
  /** Starting a call ends a running status (prototype). */
  call() { if (this.st.active()) this.st.stop(); this.nav.call(); }
}
