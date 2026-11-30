import { Component, ElementRef, OnDestroy, inject, signal } from '@angular/core';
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
    @if (auth.can('m_assistant')) { <a class="aifab" [style.opacity]="atEnd() ? 0 : 1" [style.transform]="atEnd() ? 'scale(.6)' : 'scale(1)'" [style.pointer-events]="atEnd() ? 'none' : 'auto'" style="transition:opacity .2s,transform .2s" (click)="nav.go('assistant')"><i class="ti ti-sparkles"></i></a> }
  </div>`,
})
export class TabsShellComponent implements OnDestroy {
  /** true when the page is scrolled to its end: the Assistant button hides so it never covers the last content */
  atEnd = signal(false);
  private host = inject(ElementRef<HTMLElement>);
  private onScroll = (e: Event) => {
    const el = e.target as HTMLElement;
    if (!el || !el.classList || !el.classList.contains('view')) return;
    this.atEnd.set(el.scrollHeight > el.clientHeight + 24 && el.scrollTop + el.clientHeight >= el.scrollHeight - 48);
  };
  nav = inject(NavService);
  sheets = inject(SheetService);
  auth = inject(AuthService);
  store = inject(LeadsStore);
  private router = inject(Router);
  on = signal(this.id(this.router.url));
  constructor() {
    this.router.events.pipe(filter(e => e instanceof NavigationEnd)).subscribe(() => { this.on.set(this.id(this.router.url)); this.atEnd.set(false); });
    // scroll events do not bubble, so listen in the capture phase for the page's scrolling area
    (this.host.nativeElement as HTMLElement).addEventListener('scroll', this.onScroll, true);
  }
  ngOnDestroy() { (this.host.nativeElement as HTMLElement).removeEventListener('scroll', this.onScroll, true); }
  /** visits belongs to the Follow-ups tab */
  private id(url: string) { const p = url.replace(/^\//, '').split('?')[0]; return p === 'visits' ? 'followups' : p; }
}
