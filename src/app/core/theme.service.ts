import { Injectable, signal } from '@angular/core';

/** Light / dark mode. Sets data-theme="dark" on <html>; the colours live in theme/dark.scss. */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  readonly dark = signal(false);
  constructor() {
    let d = false;
    try { d = localStorage.getItem('sitecrm-dark') === '1'; } catch { /* ignore */ }
    this.set(d);
  }
  set(d: boolean) {
    this.dark.set(d);
    document.documentElement.dataset['theme'] = d ? 'dark' : 'light';
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', d ? '#0A1020' : '#0E1E3D');
    try { localStorage.setItem('sitecrm-dark', d ? '1' : '0'); } catch { /* ignore */ }
  }
}
