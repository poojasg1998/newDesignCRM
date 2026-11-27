import { Component, Input, OnInit, inject, signal } from '@angular/core';
import { PDAYS, PTY, PTYPES, PlanService, PlanType, ptm } from '../../core/plan.service';
import { SheetService } from '../../core/sheet.service';
import { ToastService } from '../../core/toast.service';

/** Add / edit a plan (the planner's planadd sheet). Editing is decided by PlanService.editing. */
@Component({
  selector: 'sheet-planadd',
  standalone: true,
  template: `<div class="grab"></div><div class="shd"><div style="flex:1;min-width:0"><h3>{{ edit ? 'Edit plan' : 'Add a plan' }}</h3><small>{{ day[2] }}, {{ day[0] }} Nov · only you can see this</small></div><a class="ib bg" (click)="sheets.close()"><i class="ti ti-x"></i></a></div>
  <div class="lbl" style="margin-top:6px">What do you plan to do?</div>
  <input class="inp stin" maxlength="80" placeholder="For example: Call 40 fresh leads" [value]="title()" (input)="title.set($any($event.target).value); bad.set(false)" [style.border-color]="bad() ? 'var(--red)' : null">
  <div class="lbl">Type</div><div class="wr">@for (k of types; track k) { <a class="oc" [class.on]="ty() === k" (click)="ty.set(k)"><i class="ti ti-{{ PTY[k][1] }}"></i>{{ PTY[k][0] }}</a> }</div>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
    <div><div class="lbl">From</div><select class="inp stin" (change)="setFrom($any($event.target).value)">
      <option value="" [selected]="from() === null">Any time</option>@for (m of opts; track m) { <option [value]="m" [selected]="from() === m">{{ ptm(m) }}</option> }</select></div>
    <div><div class="lbl">To</div><select class="inp stin" (change)="to.set($any($event.target).value === '' ? null : +$any($event.target).value)">
      <option value="" [selected]="to() === null">Any time</option>@for (m of opts; track m) { <option [value]="m" [selected]="to() === m">{{ ptm(m) }}</option> }</select></div></div>
  <div class="lbl">Options</div><div class="wr"><a class="oc" [class.on]="rem()" (click)="rem.set(!rem())"><i class="ti ti-bell"></i>Remind me 10 min before</a><a class="oc" [class.on]="rep()" (click)="rep.set(!rep())"><i class="ti ti-repeat"></i>Every day</a></div>
  <div class="sbt">@if (edit) { <a class="btn" (click)="del()" style="color:var(--red)"><i class="ti ti-trash"></i></a> }<a class="btn f1" (click)="sheets.close()">Cancel</a><a class="btn pri f1" (click)="save()">{{ edit ? 'Save changes' : 'Add to my planner' }}</a></div>`,
})
export class PlanaddSheet implements OnInit {
  @Input() data: any = {};
  private plan = inject(PlanService);
  sheets = inject(SheetService);
  private toast = inject(ToastService);
  PTY = PTY; types = PTYPES; ptm = ptm;
  opts = Array.from({ length: 25 }, (_, i) => 480 + i * 30);
  edit = this.plan.editing() ? this.plan.plan().items.find(x => x.id === this.plan.editing()) : undefined;
  day = PDAYS.find(d => d[0] === this.plan.day())!;
  title = signal(''); ty = signal<PlanType>('calls');
  from = signal<number | null>(null); to = signal<number | null>(null);
  rem = signal(false); rep = signal(false); bad = signal(false);

  ngOnInit() {
    const e = this.edit;
    if (e) { this.title.set(e.title); this.ty.set(e.ty); this.from.set(e.f); this.to.set(e.t); this.rem.set(!!e.rem); this.rep.set(!!e.rep); }
  }
  setFrom(v: string) {
    const f = v === '' ? null : +v; this.from.set(f);
    const t = this.to();
    if (f === null) this.to.set(null); else if (t === null || t <= f) this.to.set(Math.min(f + 30, 1200));
  }
  save() {
    const title = this.title().trim();
    if (!title) { this.bad.set(true); return; }
    const f = this.from(); let t = this.to();
    if (f === null) t = null; else if (t === null || t <= f) t = f + 30;
    const editing = !!this.edit;
    this.plan.save({ f, t, ty: this.ty(), title, rem: this.rem(), rep: this.rep() });
    this.sheets.close();
    this.toast.show(editing ? 'Plan updated' : `Added${f === null ? '' : ' at ' + ptm(f)}`);
    this.plan.editing.set(null);
  }
  del() { if (this.edit) { this.plan.del(this.edit.id); this.sheets.close(); this.toast.show('Plan deleted'); this.plan.editing.set(null); } }
}
