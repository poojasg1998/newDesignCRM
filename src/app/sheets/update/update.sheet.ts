import { Component, Input, inject, signal } from '@angular/core';
import { AvatarComponent } from '../../shared/kit';
import { UPD_DATES, UPD_OUTCOMES, UPD_TIMES } from '../../data/leads.data';
import { NavService } from '../../core/nav.service';
import { SheetService } from '../../core/sheet.service';

@Component({
  selector: 'sheet-update',
  standalone: true,
  imports: [AvatarComponent],
  template: `<div class="grab"></div><div class="shd"><sc-avatar name="Rahul Sharma" size="sm" /><div style="flex:1;min-width:0"><h3>Update status</h3><small>Rahul Sharma · currently USV Fix</small></div><a class="ib bg" (click)="sheets.close()"><i class="ti ti-x"></i></a></div>
    <div class="ch3">
      @for (a of actions; track a[0]) { <a [class.on]="action() === a[0]" (click)="action.set(a[0])"><i class="ti ti-{{ a[2] }}"></i>{{ a[1] }}</a> }
    </div>
    <div class="lbl">Call outcome</div>
    <div class="wr">@for (t of outcomes; track t) { <a class="oc" [class.on]="outcome() === t" (click)="outcome.set(t)">{{ t }}</a> }</div>
    <div class="lbl"><i class="ti ti-calendar" style="font-size:15px"></i>Next follow-up date</div>
    <div class="wr">@for (t of dates; track t) { <a class="oc" [class.on]="date() === t" (click)="date.set(t)">{{ t }}</a> }<a class="oc"><i class="ti ti-calendar-plus"></i>Pick</a></div>
    <div class="lbl"><i class="ti ti-clock" style="font-size:15px"></i>Time</div>
    <div class="wr">@for (t of times; track t) { <a class="oc" [class.on]="time() === t" (click)="time.set(t)">{{ t }}</a> }</div>
    <div class="lbl">Remarks</div>
    <div class="ta">Interested in 3 BHK east facing. Wife will join for the visit. Share revised price sheet before the call.</div>
    <div class="tgl"><div class="tx"><b>Remind me 15 min before</b><small>Push notification and call widget</small></div><span class="toggle" [class.on]="remind()" (click)="remind.set(!remind())"></span></div>
    <div style="display:flex;gap:10px;margin-top:4px"><a class="btn f1" (click)="sheets.close()">Cancel</a><a class="btn pri f1" (click)="nav.go('lead?tab=activity')"><i class="ti ti-check"></i>Save</a></div>`,
})
export class UpdateSheet {
  @Input() data: any = {};
  nav = inject(NavService);
  sheets = inject(SheetService);
  actions: [string, string, string][] = [['followup', 'Follow up', 'calendar-repeat'], ['usv', 'USV', 'map-pin'], ['junk', 'Junk', 'trash']];
  outcomes = UPD_OUTCOMES; dates = UPD_DATES; times = UPD_TIMES;
  action = signal('followup');
  outcome = signal(UPD_OUTCOMES[0]);
  date = signal(UPD_DATES[1]);
  time = signal(UPD_TIMES[1]);
  remind = signal(true);
}
