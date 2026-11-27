import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { SessionService } from '../../core/session.service';
import { AppBarComponent } from '../../shared/appbar.component';
import { KIT } from '../../shared/kit';
import { NavService } from '../../core/nav.service';
import { ATT_TONE, TEAM, TEAM_WEEK, WEEK_COL } from '../../data/work.data';

@Component({
  selector: 'page-team',
  standalone: true,
  imports: [AppBarComponent, ...KIT],
  host: { class: 'ion-page' },
  template: `<div class="sc-page">
    <sc-appbar title="Team" sub="Team Kishor · Bangalore"><a class="ib"><i class="ti ti-user-plus"></i></a></sc-appbar>
    <main class="view"><div class="pg">
      <div class="st4" style="grid-template-columns:repeat(3,1fr);margin-bottom:12px">
        <div class="sc t-green" style="flex-direction:column;align-items:flex-start;gap:2px"><p>Online</p><b>5</b></div>
        <div class="sc t-amber" style="flex-direction:column;align-items:flex-start;gap:2px"><p>Late today</p><b>2</b></div>
        <div class="sc t-gray" style="flex-direction:column;align-items:flex-start;gap:2px"><p>On leave</p><b>1</b></div>
      </div>
      <sc-seg [items]="segs" [active]="tab()" (pick)="nav.setQuery({ tab: $event })" />
      <div style="height:12px"></div>
      @if (tab() === 'executives') {
        <div class="cd">
          @for (t of team; track t.name) {
            <div class="row"><sc-avatar [name]="t.name"><span class="on-dot" [class.busy]="t.status === 'busy'" [class.off]="t.status === 'off'"></span></sc-avatar>
              <div class="tx"><b>{{ t.name }}</b><small>{{ t.role }}</small>
                <p style="font-size:11.5px;font-weight:500" [style.color]="t.status === 'on' ? 'var(--green-d)' : t.status === 'busy' ? 'var(--amber-d)' : 'var(--ink3)'">{{ t.line }}</p></div>
              <div class="rt"><span class="pill t-blue"><i class="ti ti-phone"></i>{{ t.calls }}</span><span class="pill t-violet"><i class="ti ti-map-pin"></i>{{ t.visits }}</span></div></div>
          }
        </div>
      } @else {
        <div class="cd">
          @for (t of team; track t.name) {
            <div class="row"><sc-avatar [name]="t.name" size="sm" />
              <div class="tx"><b>{{ t.name }}</b><small>In {{ t.login }}{{ t.att === 'Leave' ? '' : ' · Out —' }}</small>
                <div class="wk" style="margin-top:6px">@for (d of week; track $index; let i = $index) { <span [style.background]="col(t.att, d[1], i)[0]" [style.color]="col(t.att, d[1], i)[1]">{{ d[0] }}</span> }</div></div>
              <sc-pill [tone]="attTone[t.att]">{{ t.att }}</sc-pill></div>
          }
        </div>
      }
    </div></main>
  </div>`,
})
export class TeamPage {
  constructor() { if (!inject(SessionService).isLeader()) inject(NavService).tab('more'); }
  nav = inject(NavService);
  tab = toSignal(inject(ActivatedRoute).queryParamMap.pipe(map(p => p.get('tab') || 'executives')), { initialValue: 'executives' });
  segs: [string, string, number?][] = [['executives', 'Executives', 7], ['attendance', 'Attendance']];
  team = TEAM;
  week = TEAM_WEEK;
  attTone = ATT_TONE;
  col(att: string, s: string, i: number) { return WEEK_COL[att === 'Leave' && i === 4 ? 'n' : s]; }
}
