import { Component } from '@angular/core';
import { AppBarComponent } from '../../shared/appbar.component';
import { KIT } from '../../shared/kit';
import { DEAL_FLOW, DEAL_SCHEDULE } from '../../data/inventory.data';

@Component({
  selector: 'page-deal',
  standalone: true,
  imports: [AppBarComponent, ...KIT],
  host: { class: 'ion-page' },
  template: `<div class="sc-page">
  <sc-appbar title="Pooja Menon" sub="A-202 · 3 BHK · Parking P-02, P-03" from="deal" />
  <main class="view"><div class="pg">
    <div class="st4 mb2">
      <div class="sc t-blue"><div><p>Deal value</p><b>₹ 1.135 Cr</b></div></div>
      <div class="sc t-green"><div><p>Received</p><b>₹ 11.35 L</b></div></div>
      <div class="sc t-amber"><div><p>Balance</p><b>₹ 1.022 Cr</b></div></div>
      <div class="sc t-red"><div><p>Overdue</p><b>₹ 22.7 L</b></div></div>
    </div>
    <div class="dbar">After booking</div>
    <div class="cd" style="padding:4px 12px">
      @for (s of flow; track s[0]) {
        <div class="ivst" [class.done]="s[2] === 2" [class.cur]="s[2] === 1">
          <span class="d">@if (s[2] === 2) { <i class="ti ti-check"></i> }</span>
          <div><b>{{ s[0] }}</b><small>{{ s[1] }}</small></div>
          @if (s[2] === 1) { <sc-pill tone="blue">Now</sc-pill> }
        </div>
      }
    </div>
    <div class="dbar">Payment schedule · 1 of 6 paid</div>
    <div class="cd" style="padding:0 12px">
      @for (m of schedule; track m[0]) {
        <div class="ivr" style="padding:11px 0"><span><b style="display:block;color:var(--ink)">{{ m[0] }}</b>{{ m[2] }}</span><b style="text-align:right">{{ m[1] }}<br><sc-pill [tone]="m[4]">{{ m[3] }}</sc-pill></b></div>
      }
    </div>
  </div></main>
</div>`,
})
export class DealPage {
  flow = DEAL_FLOW; schedule = DEAL_SCHEDULE;
}
