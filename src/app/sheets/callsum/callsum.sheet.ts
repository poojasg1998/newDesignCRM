import { Component, Input, inject } from '@angular/core';
import { ITileComponent } from '../../shared/kit';
import { LEADS } from '../../data/mock';
import { callStat, dur } from '../../core/ui';
import { NavService } from '../../core/nav.service';
import { SheetService } from '../../core/sheet.service';

@Component({
  selector: 'sheet-callsum',
  standalone: true,
  imports: [ITileComponent],
  template: `<div class="grab"></div><div class="shd"><div style="flex:1;min-width:0"><h3>Calls to {{ first }}</h3><small>All time</small></div><a class="ib bg" (click)="sheets.close()"><i class="ti ti-x"></i></a></div>
    <div class="k3"><div style="background:var(--blue-50);color:var(--blue)"><b>{{ c.calls }}</b><small>Calls</small></div><div style="background:var(--green-50);color:var(--green-d)"><b>{{ c.conn }}</b><small>Connected</small></div><div style="background:var(--violet-50);color:var(--violet-d)"><b>{{ c.conn ? dur(c.secs) : '0s' }}</b><small>Talk time</small></div></div>
    <div class="lbl">Last {{ rows.length }} call{{ rows.length > 1 ? 's' : '' }}</div>
    <div class="cd">@for (r of rows; track $index) {
      <div class="row"><sc-itile [icon]="r[0] ? 'phone-check' : 'phone-x'" [tone]="r[0] ? 'green' : 'red'" size="sm" /><div class="tx"><b>{{ r[0] ? 'Connected' : 'Not connected' }}</b><small>{{ r[1] }} · {{ ex }}</small></div><b style="font-weight:600;font-size:12.5px" [style.color]="r[0] ? '' : 'var(--ink3)'">{{ r[0] ? dur(r[2]) : '–' }}</b></div>
    }</div>
    <a class="btn soft blk" style="margin-top:14px" (click)="nav.go('lead?tab=calls')"><i class="ti ti-history"></i>See full call history</a>`,
})
export class CallsumSheet {
  nav = inject(NavService);
  sheets = inject(SheetService);
  dur = dur;
  name = 'Rahul Sharma';
  @Input() set data(d: any) { this.name = d?.name || 'Rahul Sharma'; this.build(); }
  c = callStat(this.name);
  first = 'Rahul';
  ex = 'Kiran';
  rows: [boolean, string, number][] = [];
  constructor() { this.build(); }
  private build() {
    const n = this.name;
    this.c = callStat(n);
    this.first = n.split(' ')[0];
    this.ex = (LEADS.find(l => l[0] === n) || [])[8] || 'Kiran';
    const when = ['Today, 11:42 AM', 'Today, 10:20 AM', 'Yesterday, 5:04 PM'], dd = [252, 148, 88];
    let ok = this.c.conn, no = this.c.calls - this.c.conn;
    this.rows = [];
    for (let i = 0; i < Math.min(3, this.c.calls); i++) {
      const good = ok > 0 && (i % 2 === 0 || no === 0);
      if (good) ok--; else no--;
      this.rows.push([good, when[i], dd[i]]);
    }
  }
}
