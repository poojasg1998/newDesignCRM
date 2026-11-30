import { Component, computed, inject } from '@angular/core';
import { AccountsService, Account } from '../../core/accounts.service';
import { AuthService } from '../../core/auth.service';
import { SheetService } from '../../core/sheet.service';
import { ToastService } from '../../core/toast.service';
import { ALL_PERMS } from '../../core/permissions';
import { KIT } from '../../shared/kit';

/** Super admin console: create admin accounts for clients and choose which features each one gets. */
@Component({
  selector: 'page-superadmin',
  standalone: true,
  imports: [...KIT],
  host: { class: 'ion-page' },
  styles: [`
    .sa-hero{background:linear-gradient(160deg,#0E1E3D 0%,#16294F 70%,#1D3A73 100%);color:#fff;padding:calc(14px + env(safe-area-inset-top)) 16px 54px}
    .sa-top{display:flex;align-items:center;gap:10px}
    .sa-top small{color:#9FB0CF;font-size:11.5px;display:block}
    .sa-top b{font-size:17px;font-weight:700;display:block;line-height:1.25}
    .sa-top .av{background:var(--blue);color:#fff;width:44px;height:44px;border:2px solid rgba(255,255,255,.25)}
    .sa-out{width:40px;height:40px;border-radius:12px;background:rgba(255,255,255,.1);display:grid;place-items:center;font-size:20px;cursor:pointer}
    .sa-k{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:-38px;position:relative;z-index:2}
    .sa-k div{background:#fff;border:1px solid var(--line);border-radius:16px;padding:12px;box-shadow:var(--sh2)}
    .sa-k p{font-size:11.5px;color:var(--ink2)}
    .sa-k b{font-size:22px;font-weight:700;display:block;line-height:1.3}
    .sa-feat{font-size:11px;color:var(--ink3);white-space:nowrap}
    .sa-empty{text-align:center;padding:36px 20px;color:var(--ink3);font-size:12.5px}
    .sa-empty i{font-size:34px;display:block;margin-bottom:8px}
  `],
  template: `<div class="sc-page navy-top">
    <main class="view">
      <div class="sa-hero">
        <div class="sa-top"><span class="av">SA</span><div style="flex:1;min-width:0"><small>Super admin</small><b>Client accounts</b></div>
          <a class="sa-out" (click)="auth.logout()"><i class="ti ti-logout"></i></a></div>
      </div>
      <div class="pg" style="padding-top:0">
        <div class="sa-k">
          <div><p>Admins</p><b>{{ admins().length }}</b></div>
          <div><p>Active</p><b>{{ activeCount() }}</b></div>
          <div><p>Executives</p><b>{{ execCount() }}</b></div>
        </div>

        <sc-sh title="Admin accounts" [count]="admins().length"><a class="lk" (click)="add()"><i class="ti ti-plus"></i>Add admin</a></sc-sh>
        @if (admins().length) {
          <div class="cd">
            @for (a of admins(); track a.id) {
              <div class="row" style="cursor:pointer" (click)="edit(a)">
                <sc-avatar [name]="a.company || a.name" />
                <div class="tx"><b>{{ a.company || a.name }}</b><p>{{ a.name }} · {{ a.username }}</p>
                  <span class="sa-feat">{{ a.permissions.length }} of {{ total }} features · {{ execs(a) }} executives</span></div>
                <span class="toggle" [class.on]="a.active" (click)="toggle($event, a)"></span>
              </div>
            }
          </div>
        } @else {
          <div class="cd sa-empty"><i class="ti ti-building"></i><b style="display:block;color:var(--ink);font-size:14px;margin-bottom:2px">No admin accounts yet</b>Add an admin for your first client.</div>
        }
        <div class="plpv"><i class="ti ti-info-circle"></i><div><b>How it works</b>Create an admin, pick the features they get (add lead, add executive, stage updates, modules), then share the username and password with your client. They only see the features you switched on, and so do their executives.</div></div>
      </div>
    </main>
    <div class="bbar"><a class="btn pri f1" (click)="add()"><i class="ti ti-user-plus"></i>Add admin account</a></div>
  </div>`,
})
export class SuperadminPage {
  accounts = inject(AccountsService);
  auth = inject(AuthService);
  private sheets = inject(SheetService);
  private toast = inject(ToastService);
  total = ALL_PERMS.length;

  admins = this.accounts.admins;
  activeCount = computed(() => this.admins().filter(a => a.active).length);
  execCount = computed(() => this.accounts.all().filter(a => a.role === 'executive').length);

  execs(a: Account) { return this.accounts.executivesOf(a.id).length; }
  add() { this.sheets.open('adminform', {}); }
  edit(a: Account) { this.sheets.open('adminform', { id: a.id }); }
  toggle(ev: Event, a: Account) {
    ev.stopPropagation();
    this.accounts.upsert({ ...a, active: !a.active });
    this.toast.show(a.active ? `${a.company || a.name} switched off` : `${a.company || a.name} switched on`);
  }
}
