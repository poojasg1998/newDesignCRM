import { Component, Input, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { STAGE_OPTIONS, STAGE_SET } from '../../core/permissions';
import { AuthService } from '../../core/auth.service';
import { LeadsStore } from '../../core/leads.store';
import { AvatarComponent } from '../../shared/kit';
import { SelectComponent } from '../../shared/select.component';
import { UPD_OUTCOMES, UPD_TIMES } from '../../data/leads.data';
import { SheetService } from '../../core/sheet.service';
import { ToastService } from '../../core/toast.service';

/** Update a lead's stage, next follow-up and notes. data.id = the lead (if missing, the first field lets you pick one). */
@Component({
  selector: 'sheet-update',
  standalone: true,
  imports: [FormsModule, AvatarComponent, SelectComponent],
  styles: ['.ta textarea{border:0;outline:0;background:transparent;font:inherit;color:var(--ink);width:100%;min-height:62px;resize:none;line-height:1.5}.ta textarea::placeholder{color:var(--ink3)}.ta{padding:0}.ta textarea{padding:11px 12px}'],
  template: `<div class="grab"></div>
    <div class="shd">@if (lead(); as l) { <sc-avatar [name]="l[0]" size="sm" /> }<div style="flex:1;min-width:0"><h3>Update status</h3><small>{{ lead() ? lead()![0] + ' · now ' + stageText() : 'Pick a lead' }}</small></div><a class="ib bg" (click)="sheets.close()"><i class="ti ti-x"></i></a></div>

    @if (!id()) {
      <div class="lbl" style="margin-top:0">Lead</div>
      @if (leadOptions().length) { <sc-select [options]="leadOptions()" [value]="''" (valueChange)="pickLead($event)" icon="user" placeholder="Search a lead" /> }
      @else { <div class="cd plem" style="padding:20px"><i class="ti ti-users"></i><b>No leads yet</b>Add a lead first.</div> }
    }

    @if (lead()) {
      @if (!actions.length) { <div class="alrt"><i class="ti ti-lock"></i><span>Your account has no stage updates switched on.</span></div> }
      <div class="ch3">
        @for (a of actions; track a[0]) { <a [class.on]="action() === a[0]" [class.r]="a[0] === 'st_not_interested' || a[0] === 'st_junk'" (click)="action.set(a[0])"><i class="ti ti-{{ a[2] }}"></i>{{ a[1] }}</a> }
      </div>
      @if (auth.can('call_tracking')) {
        <div class="lbl">Call outcome</div>
        <div class="wr">@for (t of outcomes; track t) { <a class="oc" [class.on]="outcome() === t" (click)="outcome.set(outcome() === t ? '' : t)">{{ t }}</a> }</div>
      }
      @if (needsNext()) {
        <div class="lbl"><i class="ti ti-calendar" style="font-size:15px"></i>{{ isClosing() ? 'Closing date' : 'Next follow-up date' }}</div>
        <div class="wr">@for (t of dates(); track t) { <a class="oc" [class.on]="date() === t" (click)="date.set(t)">{{ t }}</a> }</div>
        <div class="lbl"><i class="ti ti-clock" style="font-size:15px"></i>{{ isClosing() ? 'Closing time' : 'Time' }}</div>
        <div class="wr">@for (t of times; track t) { <a class="oc" [class.on]="time() === t" (click)="time.set(t)">{{ t }}</a> }</div>
      }
      @if (isClosing() && isExec) { <div class="alrt" style="background:var(--amber-50);color:var(--amber-d);margin-top:12px"><i class="ti ti-send"></i><span>As an executive, closing a deal sends a request to your admin. The lead is booked once they approve it.</span></div> }
      <div class="lbl">Remarks</div>
      <div class="ta"><textarea placeholder="Add a note about this update" [(ngModel)]="remarks" name="remarks"></textarea></div>
      @if (error()) { <div class="alrt" style="margin-top:10px"><i class="ti ti-alert-circle"></i><span>{{ error() }}</span></div> }
      <div style="display:flex;gap:10px;margin-top:14px"><a class="btn f1" (click)="sheets.close()">Cancel</a><a class="btn pri f1" (click)="save()"><i class="ti ti-check"></i>{{ isClosing() && isExec ? 'Send request' : 'Save' }}</a></div>
    }`,
})
export class UpdateSheet implements OnInit {
  @Input() data: any = {};
  sheets = inject(SheetService);
  auth = inject(AuthService);
  private store = inject(LeadsStore);
  private toast = inject(ToastService);

  id = signal('');
  lead = computed(() => this.store.find(this.id()));
  /** Only the stage updates this account is allowed to use */
  actions: [string, string, string][] = STAGE_OPTIONS.filter(o => this.auth.can(o[0]));
  outcomes = UPD_OUTCOMES; times = UPD_TIMES;
  action = signal(this.actions[0]?.[0] ?? '');
  outcome = signal('');
  date = signal('Tomorrow');
  time = signal(UPD_TIMES[1]);
  remarks = '';
  error = signal('');

  leadOptions = computed(() => this.store.leads().map(l => `${l[0]} · ${l[1]}`));
  /** Junk and not interested need no date. Closed needs the closing date and time. */
  needsNext = computed(() => !['st_junk', 'st_not_interested'].includes(this.action()));
  isClosing = computed(() => this.action() === 'st_closed');
  /** an executive cannot close a deal alone: it is sent to the admin to approve */
  isExec = this.auth.user()?.role === 'executive';

  /** Today, Tomorrow, then the next two days by name */
  dates = computed(() => {
    const out = ['Today', 'Tomorrow'];
    for (const n of [2, 3]) { const d = new Date(); d.setDate(d.getDate() + n); out.push(d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })); }
    return out;
  });
  stageText() { const l = this.lead(); return l ? (l[5] === 'Fresh' ? 'New' : l[5]) : ''; }

  ngOnInit() { this.id.set(this.data?.id ?? ''); }
  pickLead(label: string) {
    const l = this.store.leads().find(x => `${x[0]} · ${x[1]}` === label);
    if (l?.[10]) this.id.set(l[10]);
  }

  save() {
    const id = this.id(), act = this.action();
    if (!id || !act) { this.error.set('Choose what you are updating.'); return; }
    if (act === 'st_closed' && this.isExec) {
      this.store.requestClose(id, `${this.date()}, ${this.time()}`, this.remarks.trim());
      this.toast.show('Closing request sent to your admin');
      this.sheets.close();
      return;
    }
    const stage = STAGE_SET[act];
    const label = STAGE_OPTIONS.find(o => o[0] === act)?.[1] ?? stage;
    const patch: { stage: string; next?: string; nextAction?: string; remarks?: string } = { stage, remarks: this.remarks.trim() };
    if (this.needsNext() && !this.isClosing()) { patch.next = `${this.date()}, ${this.time()}`; patch.nextAction = label === 'Follow up' ? 'Follow up call' : label; }
    const parts = [this.outcome() && 'Outcome: ' + this.outcome(), (this.isClosing() ? 'Closing: ' + this.date() + ', ' + this.time() : patch.next && 'Next: ' + patch.next), this.remarks.trim()].filter(Boolean) as string[];
    this.store.update(id, patch, { icon: 'arrows-exchange', tone: 'violet', title: 'Stage changed to ' + label, text: parts.join(' · ') });
    this.toast.show('Updated');
    this.sheets.close();
  }
}
