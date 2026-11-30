import { Component, inject, signal } from '@angular/core';
import { AppBarComponent } from '../../shared/appbar.component';
import { KIT } from '../../shared/kit';
import { AuthService } from '../../core/auth.service';
import { ThemeService } from '../../core/theme.service';
import { NavService } from '../../core/nav.service';
import { SessionService } from '../../core/session.service';
import { SETTINGS_GROUPS } from '../../data/work.data';

@Component({
  selector: 'page-settings',
  standalone: true,
  imports: [AppBarComponent, ...KIT],
  host: { class: 'ion-page' },
  template: `<div class="sc-page">
    <sc-appbar title="Settings" />
    <main class="view"><div class="pg">
      <div class="prof"><span class="av">{{ session.initials() }}</span>
        <div class="tx"><b>{{ session.fullName() }}</b><small>{{ session.title() }} · {{ session.isLeader() ? 'kishor.r•••@sitecrm.in' : 'hemanth•••@sitecrm.in' }}</small></div>
        <a class="ib"><i class="ti ti-pencil"></i></a></div>

      <div class="grp" style="margin-top:18px">Preview as</div>
      <div class="cd" style="padding:10px 12px">
        <sc-seg [items]="roles" [active]="session.role()" (pick)="setRole($event)" />
        <small class="mut" style="display:block;margin-top:8px;font-size:11px">Switch the design between the two roles to check both.</small>
      </div>

      @for (g of groups; track g.group; let gi = $index) {
        <div class="grp">{{ g.group }}</div>
        <div class="cd">
          @for (r of g.rows; track r.label; let ri = $index) {
            <div class="row"><sc-itile [icon]="r.icon" [tone]="r.tone" size="sm" />
              <div class="tx"><b style="font-weight:500">{{ r.label }}</b>@if (r.sub) { <small>{{ r.sub }}</small> }</div>
              @if (r.toggle !== undefined) { <span class="toggle" [class.on]="r.label === 'Dark mode' ? theme.dark() : tg()[gi + '-' + ri]" (click)="flip(gi + '-' + ri)"></span> }
              @else if (r.value) { <small class="mut nw">{{ r.value }}</small> }
              @else { <i class="ti ti-chevron-right" style="color:var(--ink3);font-size:18px"></i> }</div>
          }
        </div>
      }
      <div class="grp">Support</div>
      <div class="cd">
        <a class="row" (click)="nav.go('logs')"><sc-itile icon="logs" tone="violet" size="sm" /><div class="tx"><b style="font-weight:500">Logs</b><small>Audit and error logs</small></div><i class="ti ti-chevron-right"></i></a>
        <a class="row" (click)="nav.go('messages')"><sc-itile icon="message-report" tone="amber" size="sm" /><div class="tx"><b style="font-weight:500">System messages</b><small>What you see when something fails</small></div><i class="ti ti-chevron-right"></i></a>
      </div>
      <div class="cd" style="margin-top:14px"><div class="row" style="color:var(--red-d);cursor:pointer" (click)="auth.logout()"><sc-itile icon="logout" tone="red" size="sm" /><div class="tx"><b>Log out</b></div></div></div>
      <p class="mut" style="text-align:center;font-size:11px;margin-top:14px">SiteCRM for Android · v4.2.0 (418)</p>
    </div></main>
  </div>`,
})
export class SettingsPage {
  nav = inject(NavService);
  session = inject(SessionService);
  groups = SETTINGS_GROUPS;
  roles: [string, string][] = [['leader', 'Team leader'], ['executive', 'Sales executive']];
  tg = signal<Record<string, boolean>>(Object.fromEntries(SETTINGS_GROUPS.flatMap((g, gi) => g.rows.map((r, ri) => [gi + '-' + ri, !!r.toggle]))));
  theme = inject(ThemeService);
  auth = inject(AuthService);
  flip(k: string) {
    const row = this.groups.flatMap((g, gi) => g.rows.map((r, ri) => ({ r, key: gi + '-' + ri }))).find(x => x.key === k);
    if (row?.r.label === 'Dark mode') { this.theme.set(!this.theme.dark()); return; }
    this.tg.update(s => ({ ...s, [k]: !s[k] }));
  }
  setRole(r: string) { this.session.setRole(r === 'executive' ? 'executive' : 'leader'); }
}
