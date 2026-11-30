import { Component, inject, signal } from '@angular/core';
import { LeadsStore } from '../core/leads.store';
import { AuthService } from '../core/auth.service';
import { Router, NavigationEnd } from '@angular/router';
import { IonRouterOutlet } from '@ionic/angular';
import { filter } from 'rxjs';
import { NavService } from '../core/nav.service';
import { SheetService } from '../core/sheet.service';

/** Bottom tab bar + Assistant button. Screens under this shell show the bar; every other route is a pushed page without it. */
@Component({
  selector: 'app-tabs-shell',
  standalone: true,
  imports: [IonRouterOutlet],
  host: { class: 'ion-page' },
  template: `<div class="sc-page" style="padding-top:0">
    <div style="flex:1;position:relative;min-height:0"><ion-router-outlet /></div>
    <nav class="tabbar">
      <a [class.on]="on() === 'home'" (click)="nav.tab('home')"><i class="ti ti-home"></i>Home</a>
      <a [class.on]="on() === 'leads'" (click)="nav.tab('leads')"><i class="ti ti-users"></i>Leads@if (store.untouched()) { <b>{{ store.untouched() }}</b> }</a>
      <div class="fabw"><a class="fab" (click)="sheets.open('create')"><i class="ti ti-plus"></i></a></div>
      <a [class.on]="on() === 'followups'" (click)="nav.tab('followups')"><i class="ti ti-calendar-event"></i>Follow-ups@if (store.today().length) { <b>{{ store.today().length }}</b> }</a>
      <a [class.on]="on() === 'more'" (click)="nav.tab('more')"><i class="ti ti-layout-grid"></i>More</a>
    </nav>
    @if (auth.can('m_assistant')) { <a class="aifab" (click)="nav.go('assistant')"><i class="ti ti-sparkles"></i></a> }
  </div>`,
})
export class TabsShellComponent {
  nav = inject(NavService);
  sheets = inject(SheetService);
  auth = inject(AuthService);
  store = inject(LeadsStore);
  private router = inject(Router);
  on = signal(this.id(this.router.url));
  constructor() {
    this.router.events.pipe(filter(e => e instanceof NavigationEnd)).subscribe(() => this.on.set(this.id(this.router.url)));
  }
  /** visits belongs to the Follow-ups tab */
  private id(url: string) { const p = url.replace(/^\//, '').split('?')[0]; return p === 'visits' ? 'followups' : p; }
}
