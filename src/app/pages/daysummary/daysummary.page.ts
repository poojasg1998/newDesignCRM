import { Component, inject } from '@angular/core';
import { AppBarComponent } from '../../shared/appbar.component';
import { KIT } from '../../shared/kit';
import { DAY_KIT } from '../../shared/day-kit';
import { NavService } from '../../core/nav.service';
import { SheetService } from '../../core/sheet.service';
import { SessionService } from '../../core/session.service';
import { BREAKS, DAY, NOT_DONE, SCHEDULED } from '../../data/daysummary.data';

@Component({
  selector: 'page-daysummary',
  standalone: true,
  imports: [AppBarComponent, ...KIT, ...DAY_KIT],
  host: { class: 'ion-page' },
  template: `<div class="sc-page">
  <sc-appbar [title]="'Day summary, ' + session.name()" [sub]="day.date + ' · before check-out'"><a class="ib" (click)="sheets.open('dayshare')"><i class="ti ti-share"></i></a></sc-appbar>
  <main class="view"><div class="pg">
    <div class="cd p mb2" style="display:flex;align-items:center;gap:10px"><sc-itile icon="clock" tone="blue" size="sm" /><div style="flex:1;min-width:0"><b style="display:block">{{ day.shift }}</b><small class="mut">{{ day.onShift }} · {{ day.project }}</small></div><sc-pill tone="green" icon="point-filled">Checked in</sc-pill></div>
    <sc-dsh title="Calls" sub="31 calls today"><sc-arw [pct]="85" /><span class="tn">Target 200</span></sc-dsh>
    <div class="tg3"><sc-tcd icon="phone-check" tone="green" value="22" label="Active calls" /><sc-tcd icon="phone-x" tone="red" value="9" label="Inactive calls" /><sc-tcd icon="clock" tone="blue" value="1h 52m" label="Talk time" tag="Target 2h" [tagPct]="7" /></div>
    <sc-dsh title="Visits" sub="USV, RSV and FN" />
    <div class="tg2"><sc-tcd icon="calendar-plus" tone="violet" value="3" label="Fixed today" tag="Target 8" [pct]="63" /><sc-tcd icon="map-pin" tone="green" value="1" label="Done today" tag="Target 6" [pct]="83" /><sc-tcd icon="star" tone="amber" value="1" label="Interested today" tag="Target 1" [pct]="0" /><sc-tcd icon="home-check" tone="blue" value="1" label="Bookings this week" tag="Target 2" [pct]="50" /></div>
    <sc-dsh title="Scheduled today" sub="By scheduled date · 3 total" />
    <div class="lbx">@for (s of scheduled; track s.d) {
      <div class="lr"><div class="d">{{ s.d }}<small>{{ s.w }}</small></div><div class="n">@for (v of s.v; track v[1]) { <sc-nmv [type]="v[0]" [name]="v[1]" /> }</div><span class="cnt">{{ s.v.length }}</span></div> }</div>
    <sc-dsh title="Due today" sub="Scheduled for today on an earlier day" />
    <div class="tg3"><sc-tcd icon="calendar-due" tone="blue" value="4" label="Expected" /><sc-tcd icon="circle-check" tone="green" value="1" label="Done" /><sc-tcd icon="circle-x" tone="red" value="3" label="Not done" /></div>
    <div class="lbx" style="margin-top:8px">@for (n of notDone; track n[1]) {
      <div class="lr"><div class="n"><sc-nmv [type]="n[0]" [name]="n[1]" /></div><small class="sec nw" style="font-size:11.5px">Scheduled on {{ n[2] }}</small></div> }</div>
    <sc-dsh title="Pending" />
    <div class="tg2"><sc-tcd icon="clock-exclamation" tone="red" value="4" label="Overdue follow-ups" /><sc-tcd icon="user-exclamation" tone="amber" value="1" label="Untouched leads" /></div>
    <sc-dsh title="Time" sub="Login, breaks and unmarked time" />
    <div class="tg3"><sc-tcd icon="login" tone="blue" value="9:12 AM" label="Login time" /><sc-tcd icon="clock" tone="green" value="7h 56m" label="Working hours" /><sc-tcd icon="coffee" tone="amber" value="1h 20m" label="Total breaks" /></div>
    <div class="lbx" style="margin-top:8px"><table class="btb">
      <thead><tr><th>Break type</th><th class="c">Times</th><th>Clock times</th><th class="r">Total</th><th class="r">Exceeded</th></tr></thead>
      <tbody>@for (b of breaks; track b.t) {
        <tr><td><b>{{ b.t }}</b></td><td class="c">{{ b.n }}</td><td>@for (c of b.clock; track c) { <small>{{ c }}</small> }</td><td class="r">{{ b.total }}</td><td class="r" [class.x]="b.over !== '–'">{{ b.over }}</td></tr> }
        <tr class="tot"><td>Total</td><td class="c">4</td><td></td><td class="r">1h 20m</td><td class="r x">9m</td></tr></tbody></table></div>
    <div class="lbx" style="margin-top:8px">
      <div class="lr"><sc-itile icon="users" tone="violet" size="sm" /><div class="n2"><b>Meetings</b><small>12:05 – 12:30 PM · with Rahul Verma</small></div><span class="v">25m</span></div>
      <div class="lr"><sc-itile icon="wifi-off" tone="red" size="sm" /><div class="n2"><b>Technical issue</b><small>3:40 – 3:58 PM · No internet</small></div><span class="v">18m</span></div>
      <div class="lr"><sc-itile icon="hourglass" tone="amber" size="sm" /><div class="n2"><b>Unmarked time</b><small>10:15 – 10:31 AM, 2:20 – 2:38 PM</small><small>No call and nothing marked</small></div><span class="v" style="color:var(--red)">34m</span></div></div>
    <div class="alrt"><i class="ti ti-alert-triangle"></i><div><b>4 overdues and 1 untouched lead are pending.</b> Call them before you check out.</div></div>
    <p class="sec" style="font-size:12px;margin:10px 2px 12px"><i class="ti ti-calendar-event"></i> Tomorrow: 6 follow-ups · 1 site visit</p>
    <a class="btn blk" style="background:#25D366;border-color:#25D366;color:#fff" (click)="sheets.open('dayshare')"><i class="ti ti-brand-whatsapp"></i>Share on WhatsApp</a>
  </div></main>
  <div class="bbar"><a class="btn" (click)="sheets.open('dayshare')" style="flex:none;background:#25D366;border-color:#25D366;color:#fff" title="Share on WhatsApp"><i class="ti ti-brand-whatsapp"></i></a><a class="btn f1" (click)="nav.go('followups?tab=overdue')"><i class="ti ti-phone"></i>Call pending</a><a class="btn pri f1" (click)="nav.go('home')"><i class="ti ti-logout"></i>Check out</a></div>
</div>`,
})
export class DaysummaryPage {
  nav = inject(NavService);
  sheets = inject(SheetService);
  session = inject(SessionService);
  day = DAY; scheduled = SCHEDULED; notDone = NOT_DONE; breaks = BREAKS;
}
