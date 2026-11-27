import { Component, computed, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { AppBarComponent } from '../../shared/appbar.component';
import { KIT } from '../../shared/kit';
import { NavService } from '../../core/nav.service';
import { SheetService } from '../../core/sheet.service';
import { SessionService } from '../../core/session.service';
import { SRC, TONE } from '../../core/ui';
import {
  MY_BREAKS, MY_TIME_CARDS, MY_TIME_ROWS, REP_EXEC, REP_HOURS, REP_RANGES, REP_SOURCES, REP_SUMMARY, REP_TARGETS_EX, REP_TARGETS_TL,
  REP_TIME_CARDS, REP_TIME_ROWS,
} from '../../data/work.data';

@Component({
  selector: 'page-reports',
  standalone: true,
  imports: [AppBarComponent, ...KIT],
  host: { class: 'ion-page' },
  template: `<div class="sc-page">
    <sc-appbar title="Reports" [sub]="session.isLeader() ? 'Team Kishor · 7 executives' : 'My activity · Hemanth'">
      <a class="ib"><i class="ti ti-calendar"></i></a>
      <a class="ib" (click)="sheets.open(session.isLeader() ? 'reportshare' : 'dayshare')"><i class="ti ti-share"></i></a>
    </sc-appbar>
    <main class="view"><div class="pg">
      <sc-seg [items]="segs" [active]="tab()" (pick)="nav.setQuery({ tab: $event })" />
      <div class="chips" style="margin:12px -16px">@for (t of ranges; track t; let i = $index) { <a class="chp sm" [class.on]="i === 0">{{ t }}</a> }</div>

      @switch (tab()) {
        @case ('activities') {
          <div class="cd mb2"><div class="cdh"><h3>Targets today</h3><span class="sp"></span><small class="mut nw" style="font-size:11.5px">{{ session.isLeader() ? '7 executives · daily targets' : 'Your daily targets' }}</small></div>
            <div class="tg2" style="padding:0 14px 14px">
              @for (t of targets(); track t[3]) {
                <div class="tcd" [style.background]="tone(t[1])[0]" [style.color]="tone(t[1])[1]"><span class="ti2"><i class="ti ti-{{ t[0] }}"></i></span>
                  <b>{{ t[2] }}@if (t[5] === 0) { <span class="pc up"><i></i></span> } @else { <span class="pc dn"><i></i>{{ t[5] }}%</span> }</b><p>{{ t[3] }}</p><small>{{ t[4] }}</small></div>
              }
            </div></div>
          <div class="cd mb2"><div class="cdh"><h3>Activities summary</h3><span class="sp"></span><small class="mut nw" style="font-size:11.5px">Today</small></div>
            <div class="sg">@for (s of summary; track s[3]) { <div><i class="ti ti-{{ s[0] }}" [style.color]="tone(s[1])[1]"></i><b>{{ s[2] }}</b><p>{{ s[3] }}</p></div> }</div></div>
          <div class="cd"><div class="cdh"><h3>Executive-wise</h3><span class="sp"></span><a class="lk"><i class="ti ti-download" style="font-size:15px"></i>Export</a></div>
            <div style="display:flex;gap:12px;padding:6px 14px;background:#F9FAFB;border-top:1px solid var(--line);border-bottom:1px solid var(--line);font-size:11px;font-weight:600;color:var(--ink2)"><span style="flex:1">Executive</span><span style="width:40px;text-align:right">Calls</span><span style="width:40px;text-align:right">Conn.</span><span style="width:36px;text-align:right">Visits</span></div>
            @for (e of exec; track e[0]) {
              <div class="row" style="padding:9px 14px;cursor:pointer" (click)="nav.go('callsby?who=' + e[0])"><sc-avatar [name]="e[0]" size="sm" />
                <div class="tx"><b style="font-size:13px">{{ e[0] }}</b></div>
                <span style="width:40px;text-align:right;font-weight:600">{{ e[1] }}</span><span style="width:40px;text-align:right">{{ e[2] }}</span><span style="width:36px;text-align:right">{{ e[3] }}</span></div>
            }
          </div>
        }
        @case ('hourly') {
          <div class="cd mb2"><div class="cdh"><h3>Hourly calls</h3><span class="sp"></span><small class="mut nw" style="font-size:11.5px">Peak 11 AM · 26 calls</small></div>
            <div class="hb">@for (h of hours; track h[0]) { <div><i [style.height.%]="(h[1] - h[2]) / max * 100"></i><i class="c" [style.height.%]="h[2] / max * 100"></i></div> }</div>
            <div class="hl">@for (h of hours; track h[0]) { <span>{{ h[0] }}{{ h[0] >= 9 && h[0] < 12 ? 'a' : 'p' }}</span> }</div>
            <div class="lgd"><span><i style="background:var(--blue)"></i>Connected</span><span><i style="background:#BFD3FE"></i>Not connected</span></div></div>
          <div class="cd"><div class="cdh"><h3>Hour by hour</h3></div>
            @for (h of hours.slice(0, 6); track h[0]) {
              <div class="tr"><span class="nm" style="width:62px;color:var(--ink2);font-size:12px">{{ h[0] }}:00 {{ h[0] >= 9 && h[0] < 12 ? 'AM' : 'PM' }}</span>
                <span class="bar"><i [style.width.%]="h[1] / max * 100" style="background:var(--blue)"></i></span><span class="n" style="width:52px;font-size:12px">{{ h[1] }} / {{ h[2] }}</span></div>
            }<div style="height:8px"></div></div>
        }
        @case ('time') {
          @if (session.isLeader()) {
            <div class="tg2 mb2">@for (t of timeCards; track t[3]) {
              <div class="tcd" [style.background]="tone(t[1])[0]" [style.color]="tone(t[1])[1]"><span class="ti2"><i class="ti ti-{{ t[0] }}"></i></span><b>{{ t[2] }}</b><p>{{ t[3] }}</p></div> }</div>
            <div class="cd"><div class="cdh"><h3>Time &amp; breaks</h3><span class="sp"></span><a class="lk"><i class="ti ti-download" style="font-size:15px"></i>Export</a></div>
              <div style="display:flex;gap:6px;padding:6px 12px;background:#F9FAFB;border-top:1px solid var(--line);border-bottom:1px solid var(--line);font-size:10.5px;font-weight:600;color:var(--ink2)"><span style="flex:1">Executive</span><span style="width:52px;text-align:right">Working</span><span style="width:52px;text-align:right">Breaks</span><span style="width:52px;text-align:right">Exceeded</span><span style="width:52px;text-align:right">Unmarked</span></div>
              @for (r of timeRows; track r[0]) {
                <div class="row" style="padding:9px 12px;gap:6px;font-size:12px"><div class="tx"><b style="font-size:12.5px">{{ r[0] }}</b><small>{{ r[1] ? 'Login ' + r[1] : 'On leave' }}</small></div>
                  <span style="width:52px;text-align:right;flex:none">@if (r[2]) { {{ r[2] }} } @else { <span class="mut">–</span> }</span>
                  <span style="width:52px;text-align:right;flex:none">@if (r[3]) { {{ r[3] }} } @else { <span class="mut">–</span> }</span>
                  <span style="width:52px;text-align:right;flex:none" [style]="r[4] ? 'color:var(--red);font-weight:600' : ''">@if (r[4]) { {{ r[4] }} } @else { <span class="mut">–</span> }</span>
                  <span style="width:52px;text-align:right;flex:none" [style]="r[5] ? 'color:var(--red);font-weight:600' : ''">@if (r[5]) { {{ r[5] }} } @else { <span class="mut">–</span> }</span></div>
              }</div>
            <p class="mut" style="font-size:11px;margin:10px 4px 0">Exceeded is the minutes over the allowed break time. Unmarked is any gap over 10 minutes with no call and nothing marked.</p>
          } @else {
            <div class="dsh"><b>My time today</b><small>Login, breaks and unmarked time</small></div>
            <div class="tg3">@for (t of myCards; track t[3]) {
              <div class="tcd" [style.background]="tone(t[1])[0]" [style.color]="tone(t[1])[1]"><span class="ti2"><i class="ti ti-{{ t[0] }}"></i></span><b>{{ t[2] }}</b><p>{{ t[3] }}</p></div> }</div>
            <div class="lbx" style="margin-top:8px"><table class="btb">
              <thead><tr><th>Break type</th><th class="c">Times</th><th>Clock times</th><th class="r">Total</th><th class="r">Exceeded</th></tr></thead>
              <tbody>
                @for (b of breaks; track b.type) {
                  <tr><td><b>{{ b.type }}</b></td><td class="c">{{ b.times }}</td><td>@for (c of b.clocks; track c) { <small>{{ c }}</small> }</td><td class="r">{{ b.total }}</td><td class="r" [class.x]="b.exceeded">{{ b.exceeded || '–' }}</td></tr>
                }
                <tr class="tot"><td>Total</td><td class="c">4</td><td></td><td class="r">1h 20m</td><td class="r x">9m</td></tr></tbody></table></div>
            <div class="lbx" style="margin-top:8px">
              @for (r of myRows; track r[2]) {
                <div class="lr"><sc-itile [icon]="r[0]" [tone]="r[1]" size="sm" /><div class="n2"><b>{{ r[2] }}</b>@for (s of r[3]; track s) { <small>{{ s }}</small> }</div><span class="v" [style.color]="r[5] ? 'var(--red)' : ''">{{ r[4] }}</span></div>
              }</div>
          }
        }
        @default {
          <div class="cd"><div class="cdh"><h3>Leads by source</h3><span class="sp"></span><small class="mut nw" style="font-size:11.5px">This month</small></div>
            @for (s of sources; track s[0]) {
              <div class="tr"><i class="ti ti-{{ src[s[0]][0] }}" [style.font-size.px]="18" [style.color]="src[s[0]][1]"></i><span class="nm" style="width:110px;font-size:12px">{{ s[0] }}</span>
                <span class="bar"><i [style.width.%]="s[1] / 96 * 100" [style.background]="src[s[0]][1]"></i></span><span class="n">{{ s[1] }}</span></div>
            }<div style="height:8px"></div></div>
        }
      }
    </div></main>
  </div>`,
})
export class ReportsPage {
  nav = inject(NavService);
  sheets = inject(SheetService);
  session = inject(SessionService);
  tab = toSignal(inject(ActivatedRoute).queryParamMap.pipe(map(p => p.get('tab') || 'activities')), { initialValue: 'activities' });
  segs: [string, string][] = [['activities', 'Activities'], ['hourly', 'Hourly'], ['sources', 'Sources'], ['time', 'Time']];
  ranges = REP_RANGES;
  targets = computed(() => (this.session.isLeader() ? REP_TARGETS_TL : REP_TARGETS_EX));
  summary = REP_SUMMARY;
  exec = REP_EXEC;
  hours = REP_HOURS;
  max = 26;
  sources = REP_SOURCES;
  src = SRC;
  timeCards = REP_TIME_CARDS;
  timeRows = REP_TIME_ROWS;
  myCards = MY_TIME_CARDS;
  breaks = MY_BREAKS;
  myRows = MY_TIME_ROWS;
  tone = (t: string) => TONE[t as keyof typeof TONE];
}
