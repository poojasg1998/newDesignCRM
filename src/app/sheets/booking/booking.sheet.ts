import { Component, Input, inject, signal } from '@angular/core';
import { SheetService } from '../../core/sheet.service';
import { ToastService } from '../../core/toast.service';
import { IVP, IVU } from '../../data/inventory.data';

/** Booking request: pick a unit, optional parking, amount and mode. Rendered inside <div class="sheet"> by SheetHost. */
@Component({
  selector: 'sheet-booking',
  standalone: true,
  template: `<div class="grab"></div>
  <div class="shd"><div style="flex:1;min-width:0"><h3>Booking request</h3><small>Rohan Desai · GR Samskruthi · Tower A</small></div><a class="ib bg" (click)="sheets.close()"><i class="ti ti-x"></i></a></div>
  <div class="lbl" style="margin-top:6px">Select the unit</div>
  <div class="wr">@for (u of units; track u[0]) {
    <a class="oc" [class.on]="unit() === u[0]" (click)="unit.set(u[0])" style="height:auto;padding:7px 12px;flex-direction:column;align-items:flex-start;gap:0"><b>{{ u[0] }} · {{ u[1] }}</b><small style="font-size:11px;opacity:.8">{{ u[2] }}</small></a>
  }</div>
  <div class="lbl">Car parking <span class="mut" style="font-weight:400">one or more, or none</span></div>
  <div class="wr">@for (x of parking; track x[0]) {
    <a class="oc" [class.on]="park().includes(x[0])" (click)="togPark(x[0])">{{ x[0] }} · {{ x[2] }}</a>
  }</div>
  <div class="lbl">Booking amount received</div><input class="inp stin" placeholder="Amount in rupees" inputmode="numeric">
  <div class="lbl">Paid by</div>
  <div class="wr">@for (t of modes; track t) { <a class="oc" [class.on]="mode() === t" (click)="mode.set(t)">{{ t }}</a> }</div>
  <p class="sec" style="font-size:11.5px;margin-top:12px">The unit and parking go on hold until the team leader approves. Booked and on-hold units are not shown here.</p>
  <div class="sbt"><a class="btn f1" (click)="sheets.close()">Cancel</a><a class="btn pri f1" (click)="send()"><i class="ti ti-send"></i>Send request</a></div>`,
})
export class BookingSheet {
  @Input() data: any = {};
  sheets = inject(SheetService);
  toast = inject(ToastService);
  units = IVU.filter(u => u[3] === 'avail');
  parking = IVP.filter(x => !x[1]);
  modes = ['UPI', 'Cheque', 'Bank transfer', 'Cash'];
  unit = signal(this.units[0][0]);
  park = signal<string[]>([this.parking[1][0]]);
  mode = signal('UPI');
  togPark(p: string) { this.park.update(a => (a.includes(p) ? a.filter(x => x !== p) : [...a, p])); }
  send() { this.sheets.close(); this.toast.show('Booking request sent. The unit is on hold'); }
}
