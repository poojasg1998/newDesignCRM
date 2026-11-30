import { Component, computed, inject } from '@angular/core';
import { AuthService } from '../../core/auth.service';
import { AppBarComponent } from '../../shared/appbar.component';
import { KIT } from '../../shared/kit';
import { SheetService } from '../../core/sheet.service';
import { NavService } from '../../core/nav.service';
import { SessionService } from '../../core/session.service';
import { MORE_GROUPS } from '../../data/work.data';
import { ROUTE_PERMS } from '../../core/permissions';

@Component({
  selector: 'page-more',
  standalone: true,
  imports: [AppBarComponent, ...KIT],
  host: { class: 'ion-page' },
  template: `<div class="sc-page">
    <sc-appbar title="More" [back]="false"><a class="ib"><i class="ti ti-search"></i></a></sc-appbar>
    <main class="view"><div class="pg ml">
      <div class="prof" style="cursor:pointer" (click)="nav.go('settings')"><span class="av">{{ session.initials() }}</span>
        <div class="tx"><b>{{ session.fullName() }}</b><small><span class="dot" style="background:var(--green)"></span>{{ session.title() }} · Online</small></div>
        <span class="ib"><i class="ti ti-chevron-right"></i></span></div>
      @if (auth.can('add_executive')) {
        <a class="cd p dse" style="margin-top:14px" (click)="sheets.open('addexec')"><sc-itile icon="user-plus" tone="blue" size="sm" /><div class="tx"><b>Add executive</b><small>Create a login for a new executive</small></div><i class="ti ti-chevron-right"></i></a>
      }
      @for (g of groups(); track g.group) {
        <div class="grp" style="margin-top:18px">{{ g.group }}</div>
        <div class="cd">
          @for (m of g.items; track m.go) {
            <a class="row" (click)="nav.go(m.go)"><sc-itile [icon]="m.icon" [tone]="m.tone" size="sm" />
              <div class="tx"><b>{{ m.label }}</b><small>{{ m.sub }}</small></div>
              @if (m.badge) { <div class="rt"><sc-pill [tone]="m.badgeTone || 'gray'">{{ m.badge }}</sc-pill></div> }
              <i class="ti ti-chevron-right"></i></a>
          }
        </div>
      }
    </div></main>
  </div>`,
})
export class MorePage {
  nav = inject(NavService);
  session = inject(SessionService);
  auth = inject(AuthService);
  sheets = inject(SheetService);
  groups = computed(() => MORE_GROUPS.map(g => ({ ...g, items: g.items.filter(i => (!i.leaderOnly || this.session.isLeader()) && (!ROUTE_PERMS[i.go] || this.auth.can(ROUTE_PERMS[i.go]))) })).filter(g => g.items.length));
}
