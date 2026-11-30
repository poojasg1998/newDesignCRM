import { Component, Input, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AccountsService } from '../../core/accounts.service';
import { SheetService } from '../../core/sheet.service';
import { ToastService } from '../../core/toast.service';
import { ALL_PERMS, PERM_GROUPS, PERM_NEEDS, PERM_REQUIRES, sanitize, unmetNeeds, withRequired } from '../../core/permissions';
import { ITileComponent } from '../../shared/kit';

/** Create or edit an admin account and choose the features it gets (super admin only). data.id = edit that admin. */
@Component({
  selector: 'sheet-adminform',
  standalone: true,
  imports: [FormsModule, ITileComponent],
  styles: [`
    .fld input{border:0;outline:0;background:transparent;font:inherit;color:var(--ink);flex:1;min-width:0;height:100%}
    .fld input::placeholder{color:var(--ink3)}
    .ph-row{display:flex;align-items:center;gap:11px;padding:9px 0;cursor:pointer}
    .ph-row+.ph-row{border-top:1px solid var(--line)}
    .ph-row .tx{flex:1;min-width:0}.ph-row b{display:block;font-weight:600;font-size:13px}.ph-row small{font-size:11.5px;color:var(--ink3)}
    .gh{display:flex;align-items:center;gap:8px;margin:16px 0 4px}
    .gh .lbl{margin:0;flex:1}
    .gh a{color:var(--blue);font-weight:600;font-size:12px}
  `],
  template: `<div class="grab"></div>
    <div class="shd"><div style="flex:1;min-width:0"><h3>{{ editing() ? 'Edit admin' : 'New admin account' }}</h3><small>{{ editing() ? 'Change details and features' : 'For a client. Choose what they can use' }}</small></div><a class="ib bg" (click)="sheets.close()"><i class="ti ti-x"></i></a></div>

    <div class="frm fld">
      <div class="lbl">Client / company name</div>
      <div class="inp"><i class="ti ti-building"></i><input type="text" placeholder="e.g. GR Properties" [(ngModel)]="company" name="company" /></div>
      <div class="lbl">Admin name</div>
      <div class="inp"><i class="ti ti-user"></i><input type="text" placeholder="Full name" [(ngModel)]="name" name="name" /></div>
      <div class="g2">
        <div><div class="lbl">Username</div><div class="inp"><input type="text" placeholder="Username" [(ngModel)]="username" name="username" autocapitalize="none" /></div></div>
        <div><div class="lbl">Password</div><div class="inp"><input type="text" placeholder="Password" [(ngModel)]="password" name="password" autocapitalize="none" /></div></div>
      </div>

      @for (g of groups; track g.group) {
        <div class="gh"><div class="lbl">{{ g.group }}</div><a (click)="setGroup(g.group, !groupAll(g.group))">{{ groupAll(g.group) ? 'Clear' : 'Select all' }}</a></div>
        <div class="cd" style="padding:2px 12px">
          @for (p of g.items; track p.key) {
            <div class="ph-row" [style.opacity]="blocked(p.key) ? .55 : 1" (click)="flip(p.key)">
              <sc-itile [icon]="p.icon" tone="blue" size="sm" />
              <div class="tx"><b>{{ p.label }}</b><small>{{ p.sub }}@if (req(p.key)) { · goes with {{ req(p.key) }} }</small>@if (needs(p.key)) { <small style="display:block;color:var(--amber-d)"><i class="ti ti-lock" style="font-size:12px;vertical-align:-1px"></i> {{ blocked(p.key) ? 'Turn on first: ' : 'Needs ' }}{{ needs(p.key) }}</small> }</div>
              <span class="toggle" [class.on]="perms().includes(p.key)"></span>
            </div>
          }
        </div>
      }

      @if (error()) { <div class="alrt"><i class="ti ti-alert-circle"></i><span>{{ error() }}</span></div> }
      <div style="display:flex;gap:10px;margin-top:16px">
        @if (editing()) { <a class="btn" style="color:var(--red-d)" (click)="remove()"><i class="ti ti-trash"></i></a> }
        <a class="btn f1" (click)="sheets.close()">Cancel</a>
        <a class="btn pri f1" (click)="save()"><i class="ti ti-check"></i>{{ editing() ? 'Save' : 'Create admin' }}</a>
      </div>
    </div>`,
})
export class AdminformSheet implements OnInit {
  @Input() data: any = {};
  sheets = inject(SheetService);
  private accounts = inject(AccountsService);
  private toast = inject(ToastService);
  groups = PERM_GROUPS;

  editing = signal(false);
  company = ''; name = ''; username = ''; password = '';
  perms = signal<string[]>([]);
  error = signal('');
  private id = '';

  ngOnInit() {
    const a = this.data?.id ? this.accounts.find(this.data.id) : undefined;
    if (a) {
      this.editing.set(true); this.id = a.id;
      this.company = a.company; this.name = a.name; this.username = a.username; this.password = a.password; this.perms.set([...a.permissions]);
    } else {
      this.perms.set(['add_lead', 'st_followup', 'st_interested', 'st_not_interested', 'st_usv', 'st_rsv', 'st_fn', 'st_closed', 'm_deals', 'm_reports']);
    }
  }

  /** Turning a feature on also turns on what it needs; turning off a needed feature turns off what depends on it. */
  req(k: string) { return (PERM_REQUIRES[k] || []).map(r => this.groups.flatMap(g => g.items).find(i => i.key === r)?.label).join(', '); }
  private label(k: string) { return this.groups.flatMap(g => g.items).find(i => i.key === k)?.label ?? k; }
  /** names of the features this one needs ("Closed (booked), Add executive") */
  needs(k: string) { return (PERM_NEEDS[k] || []).map(n => this.label(n)).join(' and '); }
  /** true while a prerequisite is still off, so it cannot be switched on */
  blocked(k: string) { return !this.perms().includes(k) && unmetNeeds(k, this.perms()).length > 0; }
  flip(k: string) {
    this.perms.update(p => {
      if (!p.includes(k)) return unmetNeeds(k, p).length ? p : sanitize(withRequired([...p, k]));
      const off = new Set([k]);
      for (const [dep, reqs] of Object.entries(PERM_REQUIRES)) if (reqs.includes(k)) off.add(dep);
      return sanitize(p.filter(x => !off.has(x)));
    });
  }
  private keys(group: string) { return this.groups.find(g => g.group === group)!.items.map(i => i.key); }
  groupAll(group: string) { return this.keys(group).every(k => this.perms().includes(k)); }
  setGroup(group: string, on: boolean) {
    const ks = this.keys(group);
    this.perms.update(p => {
      if (on) return sanitize(withRequired([...new Set([...p, ...ks.filter(x => !unmetNeeds(x, [...p, ...ks]).length)])]));
      const off = new Set(ks);
      for (const [dep, reqs] of Object.entries(PERM_REQUIRES)) if (reqs.some(r => off.has(r))) off.add(dep);
      return sanitize(p.filter(x => !off.has(x)));
    });
  }

  save() {
    const company = this.company.trim(), name = this.name.trim(), username = this.username.trim(), password = this.password.trim();
    if (!company || !name || !username || !password) { this.error.set('Fill in the client name, admin name, username and password.'); return; }
    if (password.length < 6) { this.error.set('Password must be at least 6 characters.'); return; }
    if (this.accounts.usernameTaken(username, this.id)) { this.error.set('That username is already taken. Choose another.'); return; }
    const old = this.id ? this.accounts.find(this.id) : undefined;
    this.accounts.upsert({
      id: this.id || this.accounts.newId(), role: 'admin', company, name, username, password,
      active: old ? old.active : true, permissions: ALL_PERMS.filter(k => sanitize(this.perms()).includes(k)),
    });
    this.toast.show(this.editing() ? 'Admin updated' : 'Admin created. Share the username and password with the client');
    this.sheets.close();
  }

  remove() {
    const a = this.accounts.find(this.id);
    if (!a) return;
    if (!confirm(`Delete ${a.company || a.name} and their executives? This cannot be undone.`)) return;
    this.accounts.remove(this.id);
    this.toast.show('Admin deleted');
    this.sheets.close();
  }
}
