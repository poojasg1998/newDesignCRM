import { Component, Input, inject } from '@angular/core';
import { AuthService } from '../../core/auth.service';
import { AvatarComponent, ITileComponent, PillComponent } from '../../shared/kit';
import { LeadsStore } from '../../core/leads.store';
import { STAGE } from '../../core/ui';
import { NavService } from '../../core/nav.service';
import { SheetService } from '../../core/sheet.service';

@Component({
  selector: 'sheet-create',
  standalone: true,
  imports: [AvatarComponent, ITileComponent, PillComponent],
  template: `<div class="grab"></div><div class="shd"><div style="flex:1"><h3>Quick create</h3><small>What would you like to add?</small></div><a class="ib bg" (click)="sheets.close()"><i class="ti ti-x"></i></a></div>
    <div class="qg">
      @if (auth.can('add_lead')) { <a (click)="nav.go('addlead')"><sc-itile icon="user-plus" tone="blue" /><b>Add lead</b><small>New enquiry</small></a> }
      @if (auth.can('call_tracking')) { <a (click)="nav.go('calls')"><sc-itile icon="phone-plus" tone="green" /><b>Log call</b><small>Record a call outcome</small></a> }
      @if (canVisit()) { <a (click)="sheets.open('update')"><sc-itile icon="map-pin" tone="violet" /><b>Schedule visit</b><small>USV, RSV or FN</small></a> }
      @if (auth.can('m_tasks')) { <a (click)="nav.go('tasks')"><sc-itile icon="checklist" tone="amber" /><b>Add task</b><small>Reminder or to-do</small></a> }
    </div>
    @if (recent.length) { <div class="lbl" style="margin-top:18px">Recent leads</div>
    <div class="cd">@for (l of recent; track l[0]) {
      <a class="row" (click)="nav.go('lead?id=' + l[10])"><sc-avatar [name]="l[0]" size="sm" /><div class="tx"><b>{{ l[0] }}</b><small>{{ l[2] }} · {{ l[3] }}</small></div><sc-pill [tone]="stage[l[5]] || 'gray'">{{ l[5] }}</sc-pill></a>
    }</div> }`,
})
export class CreateSheet {
  @Input() data: any = {};
  nav = inject(NavService);
  sheets = inject(SheetService);
  auth = inject(AuthService);
  canVisit = () => ['st_usv', 'st_rsv', 'st_fn'].some(p => this.auth.can(p));
  private store = inject(LeadsStore);
  recent = this.store.leads().slice(0, 3);
  stage = STAGE;
}
