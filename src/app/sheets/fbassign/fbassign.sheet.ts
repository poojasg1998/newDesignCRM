import { Component, Input, inject, signal } from '@angular/core';
import { SheetService } from '../../core/sheet.service';
import { ToastService } from '../../core/toast.service';
import { KIT } from '../../shared/kit';

/** Team leader only: assign feedback leads. */
@Component({
  selector: 'sheet-fbassign',
  standalone: true,
  imports: [...KIT],
  template: `<div class="grab"></div><div class="shd"><div style="flex:1;min-width:0"><h3>Assign feedback leads</h3><small>23 leads waiting for a feedback call</small></div><a class="ib bg" (click)="sheets.close()"><i class="ti ti-x"></i></a></div>
  <div class="lbl" style="margin-top:6px">Which leads</div><div class="wr">@for (t of which; track t) { <a class="oc" [class.on]="w() === t" (click)="w.set(t)">{{ t }}</a> }</div>
  <div class="lbl">Give to</div>
  <div class="stl">@for (p of people; track p[0]) { <a [class.on]="sel().includes(p[0])" (click)="toggle(p[0])"><sc-avatar [name]="p[0]" size="sm" /><div class="tx"><b>{{ p[0] }}</b><small>{{ p[1] }} feedback pending now</small></div><i class="ti ti-circle-check"></i></a> }</div>
  <div class="lbl">How to share</div><div class="wr">@for (t of how; track t) { <a class="oc" [class.on]="h() === t" (click)="h.set(t)">{{ t }}</a> }</div>
  <div class="tgl"><div class="tx"><b>Skip the RM who handled the visit</b><small>That lead goes to the next person ticked</small></div><span class="toggle" [class.on]="skip()" (click)="skip.set(!skip())"></span></div>
  <div class="sbt"><a class="btn f1" (click)="sheets.close()">Cancel</a><a class="btn pri f1" (click)="assign()"><i class="ti ti-user-check"></i>Assign leads</a></div>`,
})
export class FbassignSheet {
  @Input() data: any = {};
  sheets = inject(SheetService);
  private toast = inject(ToastService);
  which = ['All 23', 'First 10', 'First 5']; how = ['Equal share', 'Balance the load'];
  /** [name, pending feedback count] */
  people: [string, number][] = [['Poornima', 212], ['Rejoy', 96], ['Kavya S', 148], ['Kiran', 65]];
  w = signal('All 23'); h = signal('Equal share'); skip = signal(true);
  sel = signal<string[]>(['Poornima', 'Rejoy']);
  toggle(n: string) { this.sel.update(s => (s.includes(n) ? s.filter(x => x !== n) : [...s, n])); }
  assign() { this.sheets.close(); this.toast.show('Feedback leads assigned'); }
}
