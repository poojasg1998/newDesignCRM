import { Component, computed, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { AppBarComponent } from '../../shared/appbar.component';
import { KIT } from '../../shared/kit';
import { NavService } from '../../core/nav.service';
import { STAGE, TONE } from '../../core/ui';
import { CBY, CBY_EXTRA_STAGE, CBY_RESULT, CBY_STAGE_KEY } from '../../data/followups.data';

@Component({
  selector: 'page-callsby',
  standalone: true,
  imports: [AppBarComponent, ...KIT],
  host: { class: 'ion-page' },
  template: `<div class="sc-page">
  <sc-appbar [title]="'Calls by ' + q().who" sub="Friday, 6 Nov 2026 · who was called, at which stage" from="callsby" />
  <main class="view"><div class="pg">
    <div class="tg3">
      <div class="tcd" style="background:#EEF4FF;color:#2563EB"><span class="ti2"><i class="ti ti-phone"></i></span><b>{{ all.length }}</b><p>Total calls</p></div>
      <div class="tcd" style="background:#ECFDF3;color:#067647"><span class="ti2"><i class="ti ti-phone-check"></i></span><b>{{ con }}</b><p>Connected</p></div>
      <div class="tcd" style="background:#F4F3FF;color:#5925DC"><span class="ti2"><i class="ti ti-clock"></i></span><b>1h 52m</b><p>Talk time</p></div>
    </div>
    <div class="dsh"><b>Stage when the call was made</b></div>
    <div class="csb">@for (s of stages; track s) { <i [style.flex]="count(s)" [style.background]="color(s)"></i> }</div>
    <div class="chips" style="margin:12px -16px">
      <a class="chp sm" [class.on]="!q().f" (click)="set('')">All {{ all.length }}</a>
      <a class="chp sm" [class.on]="q().f === 'c'" (click)="set('c')">Connected {{ con }}</a>
      <a class="chp sm" [class.on]="q().f === 'n'" (click)="set('n')">Not connected {{ all.length - con }}</a>
      @for (s of stages; track s) { <a class="chp sm" [class.on]="q().f === key[s]" (click)="set(key[s])">{{ s }} {{ count(s) }}</a> }
    </div>
    <div class="lbx">
      @for (c of list(); track $index) {
        <a class="cbr" (click)="nav.go('lead')">
          <sc-avatar [name]="c[1]" size="sm" />
          <div class="tx"><b>{{ c[1] }}</b><small>{{ c[0] }}@if (c[6] > 1) { · <span style="color:var(--amber-d);font-weight:600">{{ c[6] === 2 ? '2nd' : '3rd' }} call today</span> }</small>
            <div class="sg2"><sc-pill [tone]="tone(c[2])">{{ c[2] }}</sc-pill>@if (c[3]) { <i class="ti ti-arrow-right"></i><sc-pill [tone]="tone(c[3])">{{ c[3] }}</sc-pill> }</div></div>
          <div class="rs"><sc-pill [tone]="res[c[4]][1]">{{ res[c[4]][0] }}</sc-pill><small>@if (c[5]) { <i class="ti ti-player-play"></i>{{ c[5] }} } @else { No talk time }</small></div>
        </a>
      }
    </div>
    <p class="wnote" style="margin-top:12px"><i class="ti ti-info-circle"></i> The first tag is the stage when the call was made. The tag after the arrow is the stage now.</p>
  </div></main>
</div>`,
})
export class CallsbyPage {
  nav = inject(NavService);
  all = CBY; key = CBY_STAGE_KEY; res = CBY_RESULT;
  stages = Object.keys(CBY_STAGE_KEY);
  con = CBY.filter(c => c[4] === 'C').length;
  q = toSignal(inject(ActivatedRoute).queryParamMap.pipe(map(p => ({ who: p.get('who') || 'Hemanth', f: p.get('f') || '' }))), { initialValue: { who: 'Hemanth', f: '' } });
  list = computed(() => { const f = this.q().f; return CBY.filter(c => !f || (f === 'c' ? c[4] === 'C' : f === 'n' ? c[4] !== 'C' : CBY_STAGE_KEY[c[2]] === f)); });
  tone(s: string): any { return STAGE[s] || CBY_EXTRA_STAGE[s] || 'gray'; }
  color(s: string) { return TONE[this.tone(s) as keyof typeof TONE][1]; }
  count(s: string) { return CBY.filter(c => c[2] === s).length; }
  set(f: string) { this.nav.setQuery({ f }); }
}
