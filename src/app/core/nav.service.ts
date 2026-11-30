import { Injectable, inject } from '@angular/core';
import { Location } from '@angular/common';
import { Router } from '@angular/router';
import { NavController } from '@ionic/angular';
import { SheetService } from './sheet.service';
import { AuthService } from './auth.service';
import { ToastService } from './toast.service';

/** Where "back" goes (same map as the prototype's PARENT). */
export const PARENT: Record<string, string> = {
  lead: 'leads', addlead: 'leads', visits: 'followups', chat: 'whatsapp', daysummary: 'home', planner: 'home', inventory: 'more',
  assistant: 'more', deal: 'deals', callsby: 'reports', logs: 'more', messages: 'settings',
};

@Injectable({ providedIn: 'root' })
export class NavService {
  private router = inject(Router);
  private nav = inject(NavController);
  private sheets = inject(SheetService);
  private auth = inject(AuthService);
  private toast = inject(ToastService);
  private loc = inject(Location);

  /** go('lead'), go('calls?tab=missed') — same strings as the prototype's data-go. Closes any open sheet. */
  go(target: string) {
    this.sheets.close();
    const [path, q] = target.split('?');
    const queryParams: Record<string, string> = {};
    new URLSearchParams(q || '').forEach((v, k) => (queryParams[k] = v));
    this.nav.navigateForward('/' + path, { queryParams });
  }
  /**
   * Call button. With the "Call details and recordings" feature: opens the Calls screen (connected, recordings, history).
   * Without it: only places the call (static for now: a toast; later open the phone dialler with a tel: link) and shows no call screens.
   */
  call(name = '') {
    if (this.auth.can('call_tracking')) { this.go('calls'); return; }
    this.toast.show(name ? `Calling ${name}...` : 'Calling...');
  }
  /** Switch tab (no push animation). */
  tab(path: string) { this.sheets.close(); this.nav.navigateRoot('/' + path); }
  /** Go to the previous screen (like the prototype's history stack); falls back to the parent only when opened directly. */
  back(from?: string) {
    const nid = (history.state && history.state.navigationId) || 1;
    if (nid > 1) { this.loc.back(); return; }
    const id = from || this.router.url.replace(/^\//, '').split('?')[0];
    this.nav.navigateBack('/' + (PARENT[id] || 'home'));
  }
  /** Change ?tab= etc. without adding a history entry. */
  setQuery(params: Record<string, string>) {
    this.router.navigate([], { queryParams: params, queryParamsHandling: 'merge', replaceUrl: true });
  }
}
