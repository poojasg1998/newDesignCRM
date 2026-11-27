import { Component, computed, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { AppBarComponent } from '../../shared/appbar.component';
import { KIT } from '../../shared/kit';
import { NavService } from '../../core/nav.service';
import { SheetService } from '../../core/sheet.service';
import { IVP, IVS, IVU, UnitRow } from '../../data/inventory.data';

@Component({
  selector: 'page-inventory',
  standalone: true,
  imports: [AppBarComponent, ...KIT],
  host: { class: 'ion-page' },
  template: `<div class="sc-page">
  <sc-appbar title="Inventory" sub="GR Samskruthi · Tower A · 10 units" from="inventory">
    <a class="ib" (click)="sheets.open('booking')"><i class="ti ti-plus"></i></a>
  </sc-appbar>
  <main class="view"><div class="pg">
    <div class="st4 mb2">
      <div class="sc t-green"><sc-itile icon="home-check" tone="green" /><div><p>Available</p><b>{{ n('avail') }}</b></div></div>
      <div class="sc t-blue"><sc-itile icon="rosette-discount-check" tone="blue" /><div><p>Booked</p><b>{{ n('booked') }}</b></div></div>
      <div class="sc t-amber"><sc-itile icon="hourglass" tone="amber" /><div><p>On hold</p><b>{{ n('hold') }}</b></div></div>
      <div class="sc t-red"><sc-itile icon="circle-x" tone="red" /><div><p>Cancelled</p><b>1</b></div></div>
    </div>
    <sc-chips [items]="chips" [active]="f()" (pick)="nav.setQuery({ f: $event })" />
    @if (f() === 'cancel') {
      <div class="dbar">Cancelled bookings</div>
      <div class="cd p">
        <div style="display:flex;gap:10px;align-items:center"><sc-avatar name="Lavanya K" />
          <div style="flex:1;min-width:0"><b>Lavanya K</b><small class="mut" style="display:block">A-302 · P-06 · booked 28 Sep</small></div><sc-pill tone="red">Cancelled</sc-pill></div>
        <div class="ivr" style="margin-top:10px"><span>Cancelled on</span><b>21 Oct 2026</b></div>
        <div class="ivr"><span>Reason</span><b>Home loan was rejected</b></div>
        <div class="ivr"><span>Paid · deducted</span><b>₹ 11.15 L · ₹ 1.1 L</b></div>
        <div class="ivr"><span>Refund</span><b>₹ 10.05 L · refunded</b></div>
        <div class="ivr"><span>Unit now</span><b style="color:var(--green-d)">Available again</b></div>
      </div>
    }
    <div class="dbar">Units · tap a green unit to book</div>
    <div class="ivg">
      @for (u of units; track u[0]) {
        <a class="ivu {{ u[3] }}" [class.dim]="dim(u)" (click)="tap(u)">
          <b>{{ u[0] }}@if (u[4]) { <em><i class="ti ti-circle-x"></i>1 cancelled</em> }</b>
          <small>{{ u[1] }} · {{ status[u[3]][0] }}</small><span>{{ u[2] }}</span>
        </a>
      }
    </div>
    <div class="dbar">Car parking · 6 of 12 free</div>
    <div class="ivpg">
      @for (p of parking; track p[0]) {
        <span [class]="p[1] ? (p[1] === 'A-301' ? 'hold' : 'taken') : 'free'"><b>{{ p[0] }}</b><small>{{ p[1] || p[2] }}</small></span>
      }
    </div>
  </div></main>
</div>`,
})
export class InventoryPage {
  nav = inject(NavService);
  sheets = inject(SheetService);
  units = IVU; parking = IVP; status = IVS;
  f = toSignal(inject(ActivatedRoute).queryParamMap.pipe(map(p => p.get('f') || 'all')), { initialValue: 'all' });
  n(k: string) { return IVU.filter(u => u[3] === k).length; }
  chips: [string, string, number][] = [['all', 'All', 10], ['avail', 'Available', this.n('avail')], ['hold', 'On hold', this.n('hold')], ['booked', 'Booked', this.n('booked')], ['cancel', 'Cancelled', 1]];
  dim(u: UnitRow) { const f = this.f(); return f !== 'all' && f !== u[3] && !(f === 'cancel' && u[4]); }
  tap(u: UnitRow) { if (u[3] === 'avail') this.sheets.open('booking'); else this.nav.go('deal'); }
}
