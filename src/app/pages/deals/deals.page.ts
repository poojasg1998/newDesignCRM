import { Component, computed, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { AppBarComponent } from '../../shared/appbar.component';
import { KIT } from '../../shared/kit';
import { NavService } from '../../core/nav.service';
import { DEALS, DEAL_CFG, DEAL_REJECT_REASONS, DealTab } from '../../data/followups.data';

@Component({
  selector: 'page-deals',
  standalone: true,
  imports: [AppBarComponent, ...KIT],
  host: { class: 'ion-page' },
  template: `<div class="sc-page">
  <sc-appbar title="Deals" sub="Bookings and approvals" from="deals">
    <a class="ib"><i class="ti ti-search"></i></a><a class="ib"><i class="ti ti-adjustments-horizontal"></i></a>
  </sc-appbar>
  <main class="view"><div class="pg">
    <sc-seg [items]="tabs" [active]="tab()" (pick)="nav.setQuery({ tab: $event })" />
    <div class="cd p" style="margin:12px 0;display:flex;gap:10px;align-items:center">
      <sc-itile icon="currency-rupee" [tone]="cfg().tone" />
      <div style="flex:1;min-width:0"><small class="sec nw" style="font-size:11.5px">{{ cfg().label }} value · Nov</small><b style="display:block;font-size:19px">{{ cfg().value }}</b></div>
      <sc-pill [tone]="cfg().tone">{{ cfg().count }}</sc-pill>
    </div>
    @for (d of list(); track d[0]; let r = $index) {
      <div class="dc" (click)="nav.go(tab() === 'booked' ? 'deal' : 'lead')">
        <div class="tp"><sc-avatar [name]="d[0]" /><div class="tx"><b>{{ d[0] }}</b><p>{{ d[1] }}</p></div><sc-pill [tone]="cfg().tone" [icon]="cfg().icon">{{ cfg().label }}</sc-pill></div>
        <div class="gd"><div><label>Unit</label><b>{{ d[2] }}</b></div><div><label>Deal value</label><b>{{ d[4] }}</b></div><div><label>Executive</label><b>{{ d[5] }}</b></div></div>
        <div class="ft">
          @switch (tab()) {
            @case ('requests') {
              <a class="btn sm f1" style="color:var(--red-d)" (click)="$event.stopPropagation()"><i class="ti ti-x"></i>Reject</a>
              <a class="btn sm pri f1" (click)="$event.stopPropagation()"><i class="ti ti-check"></i>Approve</a>
            }
            @case ('booked') {
              <div class="nx"><i class="ti ti-receipt" style="color:var(--green)"></i><span>Booking amt <b>₹ 2.0 L</b> paid · Registration {{ r % 2 ? 'done' : 'on 14 Nov' }}</span></div>
            }
            @case ('rejected') {
              <div class="nx"><i class="ti ti-message-2" style="color:var(--red)"></i><span>{{ reasons[r % 3] }}</span></div>
            }
            @default {
              <div class="nx"><i class="ti ti-clock" style="color:var(--amber)"></i><span>Waiting on <b>Kishor R</b> · {{ r + 1 }}d</span></div>
              <a class="rb c sm" (click)="$event.stopPropagation(); nav.go('calls')"><i class="ti ti-phone"></i></a>
            }
          }
        </div>
      </div>
    }
  </div></main>
</div>`,
})
export class DealsPage {
  nav = inject(NavService);
  reasons = DEAL_REJECT_REASONS;
  tabs: [string, string, number, boolean?][] = [['pending', 'Pending', 12], ['requests', 'Requests', 5], ['rejected', 'Rejected', 3], ['booked', 'Booked', 18]];
  tab = toSignal(inject(ActivatedRoute).queryParamMap.pipe(map(p => ((p.get('tab') as DealTab) in DEAL_CFG ? p.get('tab') : 'pending') as DealTab)), { initialValue: 'pending' as DealTab });
  cfg = computed(() => DEAL_CFG[this.tab()]);
  list = computed(() => (this.tab() === 'rejected' ? DEALS.slice(0, 3) : this.tab() === 'requests' ? DEALS.slice(1, 5) : DEALS));
}
