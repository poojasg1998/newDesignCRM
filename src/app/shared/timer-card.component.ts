import { Component, inject } from '@angular/core';
import { StatusService } from '../core/status.service';
import { clock12, mmss } from '../core/ui';

/** Running status card (the prototype's timerCard). Used on Home and inside the statusrun sheet. */
@Component({
  selector: 'sc-timer-card',
  standalone: true,
  template: `@if (st.active(); as a) { @if (st.def(); as c) {
    <div class="tmc" [class.over]="st.over()"><div class="big">{{ mmss(st.secs()) }}</div>
      <p>{{ c.l }} · started {{ clock12(a.at) }}@if (c.lim) { <br>{{ c.lim }} min allowed@if (a.k === 'tea') { · 1 of 2 today } }@if (a.note) { <br><b style="color:var(--ink)">{{ a.note }}</b> }</p>
      @if (c.lim) { <div class="pb"><i [style.width.%]="st.pct()"></i></div> }
      <p class="ovm">{{ st.overTxt() }}</p>
      <a class="btn pri blk" (click)="st.stop()"><i class="ti ti-phone"></i>Back to calling</a>
      <div class="nt"><i class="ti ti-info-circle"></i><span>Starting a call or logging out ends the break by itself.</span></div></div>
  } }`,
  styles: [':host{display:block}'],
})
export class TimerCardComponent {
  st = inject(StatusService);
  mmss = mmss; clock12 = clock12;
}
