import { Component, computed, inject } from '@angular/core';
import { SheetService } from '../../core/sheet.service';
import { AuthService } from '../../core/auth.service';
import { ActivatedRoute } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { SessionService } from '../../core/session.service';
import { AppBarComponent } from '../../shared/appbar.component';
import { KIT } from '../../shared/kit';
import { NavService } from '../../core/nav.service';
import { AccountsService } from '../../core/accounts.service';
import { LeadsStore } from '../../core/leads.store';
import { ToastService } from '../../core/toast.service';

@Component({
  selector: 'page-team',
  standalone: true,
  imports: [AppBarComponent, ...KIT],
  host: { class: 'ion-page' },
  styles: ['.rm{cursor:pointer}'],
  template: `<div class="sc-page">
    <sc-appbar title="Team" [sub]="execs().length + (execs().length === 1 ? ' executive' : ' executives')">@if (auth.can('add_executive')) { <a class="ib" (click)="sheets.open('addexec')"><i class="ti ti-user-plus"></i></a> }</sc-appbar>
    <main class="view"><div class="pg">
      <div class="st4" style="grid-template-columns:repeat(3,1fr);margin-bottom:12px">
        <div class="sc t-blue" style="flex-direction:column;align-items:flex-start;gap:2px"><p>Executives</p><b>{{ execs().length }}</b></div>
        <div class="sc t-green" style="flex-direction:column;align-items:flex-start;gap:2px"><p>Active</p><b>{{ activeCount() }}</b></div>
        <div class="sc t-gray" style="flex-direction:column;align-items:flex-start;gap:2px"><p>Switched off</p><b>{{ execs().length - activeCount() }}</b></div>
      </div>
      <sc-seg [items]="segs()" [active]="tab()" (pick)="nav.setQuery({ tab: $event })" />
      <div style="height:12px"></div>
      @if (!execs().length) {
        <div class="cd plem"><i class="ti ti-users-group"></i><b>No executives yet</b>Add your first executive. They sign in with the username and password you give them.
          @if (auth.can('add_executive')) { <div style="margin-top:14px"><a class="btn pri" (click)="sheets.open('addexec')"><i class="ti ti-user-plus"></i>Add executive</a></div> }</div>
      } @else if (tab() === 'executives') {
        <div class="cd">
          @for (e of execs(); track e.id) {
            <div class="row"><sc-avatar [name]="e.name"><span class="on-dot" [class.off]="!e.active"></span></sc-avatar>
              <div class="tx"><b>{{ e.name }}</b><small>Sales executive · {{ e.username }}</small>
                <p style="font-size:11.5px;font-weight:500" [style.color]="e.active ? 'var(--green-d)' : 'var(--ink3)'">{{ e.active ? 'Active' : 'Switched off' }}</p></div>
              <div class="rt"><span class="pill t-blue"><i class="ti ti-users"></i>{{ leadsOf(e.name) }}</span><span class="toggle" [class.on]="e.active" (click)="toggle(e)"></span></div></div>
          }
        </div>
      } @else {
        <div class="cd">
          @for (e of execs(); track e.id) {
            <div class="row"><sc-avatar [name]="e.name" size="sm" />
              <div class="tx"><b>{{ e.name }}</b><small>No check-in recorded yet</small></div>
              <sc-pill [tone]="e.active ? 'gray' : 'red'">{{ e.active ? 'No data' : 'Off' }}</sc-pill></div>
          }
        </div>
      }
    </div></main>
  </div>`,
})
export class TeamPage {
  constructor() { if (!inject(SessionService).isLeader()) inject(NavService).tab('more'); }
  nav = inject(NavService);
  auth = inject(AuthService);
  sheets = inject(SheetService);
  private accounts = inject(AccountsService);
  private store = inject(LeadsStore);
  private toast = inject(ToastService);
  tab = toSignal(inject(ActivatedRoute).queryParamMap.pipe(map(p => p.get('tab') || 'executives')), { initialValue: 'executives' });

  /** only the executives this admin added */
  execs = computed(() => this.accounts.executivesOf(this.store.ownerId()));
  activeCount = computed(() => this.execs().filter(e => e.active).length);
  segs = computed<[string, string, number?][]>(() => [['executives', 'Executives', this.execs().length], ['attendance', 'Attendance']]);
  leadsOf(name: string) { return this.store.forExec(name).length; }
  toggle(e: { id: string; active: boolean; name: string }) {
    const a = this.accounts.find(e.id);
    if (!a) return;
    this.accounts.upsert({ ...a, active: !a.active });
    this.toast.show(a.active ? `${a.name} switched off` : `${a.name} switched on`);
  }
}
