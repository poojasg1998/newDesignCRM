import { Component, Input, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AccountsService } from '../../core/accounts.service';
import { AuthService } from '../../core/auth.service';
import { SheetService } from '../../core/sheet.service';
import { ToastService } from '../../core/toast.service';

/** Admin adds an executive (needs the "Add executive" feature). The executive gets the admin's features, minus admin-only ones. */
@Component({
  selector: 'sheet-addexec',
  standalone: true,
  imports: [FormsModule],
  styles: [`.fld input{border:0;outline:0;background:transparent;font:inherit;color:var(--ink);flex:1;min-width:0;height:100%}.fld input::placeholder{color:var(--ink3)}`],
  template: `<div class="grab"></div>
    <div class="shd"><div style="flex:1;min-width:0"><h3>Add executive</h3><small>They sign in with these details</small></div><a class="ib bg" (click)="sheets.close()"><i class="ti ti-x"></i></a></div>
    <div class="frm fld">
      <div class="lbl">Full name</div>
      <div class="inp"><i class="ti ti-user"></i><input type="text" placeholder="Executive name" [(ngModel)]="name" name="name" /></div>
      <div class="g2">
        <div><div class="lbl">Username</div><div class="inp"><input type="text" placeholder="Username" [(ngModel)]="username" name="username" autocapitalize="none" /></div></div>
        <div><div class="lbl">Password</div><div class="inp"><input type="text" placeholder="Password" [(ngModel)]="password" name="password" autocapitalize="none" /></div></div>
      </div>
      <div class="plpv"><i class="ti ti-info-circle"></i><div>The executive can use the same features as you, except adding executives, assigning leads, the team page and automation.</div></div>
      @if (error()) { <div class="alrt"><i class="ti ti-alert-circle"></i><span>{{ error() }}</span></div> }
      <div style="display:flex;gap:10px;margin-top:16px">
        <a class="btn f1" (click)="sheets.close()">Cancel</a>
        <a class="btn pri f1" (click)="save()"><i class="ti ti-check"></i>Add executive</a>
      </div>
    </div>`,
})
export class AddexecSheet {
  @Input() data: any = {};
  sheets = inject(SheetService);
  private accounts = inject(AccountsService);
  private auth = inject(AuthService);
  private toast = inject(ToastService);
  name = ''; username = ''; password = '';
  error = signal('');

  save() {
    const name = this.name.trim(), username = this.username.trim(), password = this.password.trim();
    if (!name || !username || !password) { this.error.set('Fill in the name, username and password.'); return; }
    if (password.length < 6) { this.error.set('Password must be at least 6 characters.'); return; }
    if (this.accounts.usernameTaken(username)) { this.error.set('That username is already taken. Choose another.'); return; }
    const me = this.accounts.find(this.auth.user()?.id ?? '');
    if (!me || me.role !== 'admin') { this.error.set('Only an admin can add executives.'); return; }
    this.accounts.upsert({ id: this.accounts.newId(), role: 'executive', company: me.company, name, username, password, active: true, permissions: [], parentId: me.id });
    this.toast.show(`Executive added. Username: ${username}  Password: ${password}`, 7000);
    this.sheets.close();
  }
}
