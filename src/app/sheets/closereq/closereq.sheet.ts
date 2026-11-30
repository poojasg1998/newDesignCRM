import { Component, Input, inject } from '@angular/core';
import { LeadsStore } from '../../core/leads.store';
import { NavService } from '../../core/nav.service';
import { SheetService } from '../../core/sheet.service';
import { ToastService } from '../../core/toast.service';
import { AvatarComponent } from '../../shared/kit';

/** Admin: closing requests sent by executives. Approve books the deal; reject leaves the lead as it was. */
@Component({
  selector: 'sheet-closereq',
  standalone: true,
  imports: [AvatarComponent],
  template: `<div class="grab"></div>
    <div class="shd"><div style="flex:1;min-width:0"><h3>Closing requests</h3><small>{{ store.pending().length }} waiting for you</small></div><a class="ib bg" (click)="sheets.close()"><i class="ti ti-x"></i></a></div>
    @for (r of store.pending(); track r.id) {
      <div class="cd p mb">
        <div style="display:flex;gap:11px;align-items:center;cursor:pointer" (click)="open(r.leadId)">
          <sc-avatar [name]="r.leadName" />
          <div style="flex:1;min-width:0"><b style="display:block;font-size:14px">{{ r.leadName }}</b><small class="sec">{{ r.project }}</small></div>
          <i class="ti ti-chevron-right" style="color:var(--ink3)"></i>
        </div>
        <div class="asg" style="margin:12px 0 0">
          <div><label>Requested by</label><b>{{ r.by }}</b></div>
          <div><label>Closing</label><b>{{ r.closing }}</b></div>
        </div>
        @if (r.remarks) { <div style="margin-top:10px;font-size:12.5px;line-height:1.5;color:var(--ink2)">{{ r.remarks }}</div> }
        <div style="display:flex;gap:10px;margin-top:12px">
          <a class="btn f1" style="color:var(--red-d)" (click)="decide(r.id, false)"><i class="ti ti-x"></i>Reject</a>
          <a class="btn pri f1" (click)="decide(r.id, true)"><i class="ti ti-check"></i>Approve</a>
        </div>
      </div>
    } @empty { <div class="plem"><i class="ti ti-circle-check"></i><b>All caught up</b>No closing requests waiting.</div> }`,
})
export class ClosereqSheet {
  @Input() data: any = {};
  store = inject(LeadsStore);
  sheets = inject(SheetService);
  nav = inject(NavService);
  private toast = inject(ToastService);

  decide(id: string, approve: boolean) {
    this.store.resolve(id, approve);
    this.toast.show(approve ? 'Approved. The deal is booked' : 'Request rejected');
    if (!this.store.pending().length) this.sheets.close();
  }
  open(leadId: string) { this.nav.go('lead?id=' + leadId); }
}
