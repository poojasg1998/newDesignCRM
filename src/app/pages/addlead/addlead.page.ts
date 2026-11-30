import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AppBarComponent } from '../../shared/appbar.component';
import { SelectComponent } from '../../shared/select.component';
import { ADD_CONFIGS, ADD_SOURCES } from '../../data/leads.data';
import { PROJECTS } from '../../data/mock';
import { LeadsStore, UNASSIGNED } from '../../core/leads.store';
import { SheetService } from '../../core/sheet.service';
import { AuthService } from '../../core/auth.service';
import { NavService } from '../../core/nav.service';
import { ToastService } from '../../core/toast.service';

@Component({
  selector: 'page-addlead',
  standalone: true,
  imports: [AppBarComponent, FormsModule, SelectComponent],
  host: { class: 'ion-page' },
  styles: [`
    .frm input,.frm select,.frm textarea{border:0;outline:0;background:transparent;font:inherit;color:var(--ink);flex:1;min-width:0;width:100%;height:100%}
    .frm input::placeholder,.frm textarea::placeholder{color:var(--ink3)}
    .frm textarea{height:auto;resize:none;line-height:1.5}
    .frm select{appearance:none;-webkit-appearance:none;cursor:pointer}
    .frm .ta{padding:0;display:flex}.frm .ta textarea{padding:11px 12px;min-height:76px}
  `],
  template: `<div class="sc-page">
    <sc-appbar title="Add lead" sub="New enquiry" />
    <main class="view"><div class="pg frm">
      <div class="lbl">Full name</div><div class="inp"><i class="ti ti-user"></i><input type="text" placeholder="Enter full name" [(ngModel)]="name" name="name" /></div>
      <div class="lbl">Mobile number</div><div class="inp"><b style="font-weight:600">+91</b><span class="mut">|</span><input type="tel" inputmode="numeric" maxlength="10" placeholder="10-digit mobile number" [ngModel]="phone()" (ngModelChange)="phone.set(($event || '').replace(/\\D/g, '').slice(0, 10))" name="phone" /></div>
      <div class="lbl">Project</div><sc-select [options]="projects" [value]="project" (valueChange)="project = $event" icon="building" placeholder="Select project" />
      <div class="lbl">Configuration</div>
      <div class="wr">@for (t of configs; track t) { <a class="oc" [class.on]="config() === t" (click)="config.set(t)">{{ t }}</a> }</div>
      <div class="lbl">Source</div>
      <div class="wr">@for (t of sources; track t) { <a class="oc" [class.on]="source() === t" (click)="source.set(t)">{{ t }}</a> }</div>
      <div class="g2"><div><div class="lbl">Budget</div><div class="inp"><input type="text" placeholder="e.g. ₹ 85 L – 1 Cr" [(ngModel)]="budget" name="budget" /></div></div>
        <div><div class="lbl">Assign to</div>
          @if (isExec) { <div class="inp"><i class="ti ti-user"></i>You</div> }
          @else if (execs().length) { <sc-select [options]="execs()" [value]="assignTo || execs()[0]" (valueChange)="assignTo = $event" icon="user" placeholder="Select executive" /> }
          @else { <div class="inp ph">No executives yet</div> }
        </div></div>
      @if (!isExec && !execs().length) {
        <div class="alrt" style="margin-top:12px;background:var(--amber-50);color:var(--amber-d)"><i class="ti ti-user-exclamation"></i><div style="flex:1"><b style="display:block">Add an executive first</b>You have no executives yet, so this lead will be saved as not assigned.
          @if (auth.can('add_executive')) { <a class="lk" style="margin-top:6px" (click)="sheets.open('addexec')"><i class="ti ti-user-plus"></i>Add executive</a> }
          @else { <span style="display:block;margin-top:4px">Ask your super admin to switch on "Add executive".</span> }</div></div>
      }
      <div class="lbl">Remarks</div><div class="ta"><textarea placeholder="Add any notes about the enquiry" [(ngModel)]="remarks" name="remarks"></textarea></div>
      <div class="tgl"><div class="tx"><b>Send welcome WhatsApp</b><small>Brochure and location of the project</small></div><span class="toggle" [class.on]="welcome()" (click)="welcome.set(!welcome())"></span></div>
      @if (error()) { <div class="alrt"><i class="ti ti-alert-circle"></i><span>{{ error() }}</span></div> }
    </div></main>
    <div class="bbar"><a class="btn f1" (click)="nav.back()">Cancel</a><a class="btn pri f1" (click)="save()"><i class="ti ti-check"></i>Save lead</a></div>
  </div>`,
})
export class AddleadPage {
  nav = inject(NavService);
  private store = inject(LeadsStore);
  auth = inject(AuthService);
  sheets = inject(SheetService);
  store0 = inject(LeadsStore);
  private toast = inject(ToastService);

  configs = ADD_CONFIGS; sources = ADD_SOURCES; projects = PROJECTS;
  isExec = this.auth.user()?.role === 'executive';
  /** only the executives this admin added */
  execs = this.store0.executives;
  name = ''; project = PROJECTS[0]; budget = ''; remarks = '';
  assignTo = '';
  phone = signal('');
  config = signal('3 BHK'); source = signal('Walk-in'); welcome = signal(true);
  error = signal('');

  /** executive: themself; admin: the chosen executive (or the first one), or Unassigned when there are none */
  private target() {
    if (this.isExec) return this.auth.user()!.name;
    const list = this.execs();
    return list.includes(this.assignTo) ? this.assignTo : (list[0] ?? UNASSIGNED);
  }

  save() {
    const name = this.name.trim();
    if (!name) { this.error.set('Enter the lead\'s name.'); return; }
    if (this.phone().length !== 10) { this.error.set('Enter a valid 10-digit mobile number.'); return; }
    const p = this.phone();
    const masked = `${p.slice(0, 5)} •••${p.slice(8)}`;
    this.store.add([name, masked, this.config(), this.project, this.source(), 'Fresh', 'Today, ' + this.timeNow(), 'First call', this.target()], { budget: this.budget.trim(), remarks: this.remarks.trim() });
    this.toast.show('Lead added');
    this.nav.tab('leads');
  }

  private timeNow() {
    const d = new Date(); const h = d.getHours();
    return `${String(h % 12 || 12).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
  }
}
