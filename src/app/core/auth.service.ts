import { Injectable, computed, inject, signal } from '@angular/core';
import { NavController } from '@ionic/angular';
import { AccountsService, SUPER_ADMIN } from './accounts.service';
import { ALL_PERMS } from './permissions';

/**
 * STATIC login (no API) for the design phase. Three kinds of sign-in:
 *  - Super admin  : creates admin accounts and chooses which features each one gets
 *  - Admin        : the team-leader view, limited to the features the super admin switched on
 *  - Executive    : the executive view, limited to the features of their admin
 * Replace `signIn()` with the real login call later.
 */
export type AppRole = 'super' | 'admin' | 'executive';
export interface AuthUser { id: string; username: string; name: string; role: AppRole }

export class LoginError extends Error {}

const SESSION_KEY = 'sitecrm.session';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private nav = inject(NavController);
  private accounts = inject(AccountsService);

  readonly user = signal<AuthUser | null>(this.load());
  readonly loggedIn = computed(() => !!this.user());
  readonly isSuper = computed(() => this.user()?.role === 'super');
  /** admin = team-leader view; super also counts (they never open the CRM screens, but guards stay simple) */
  readonly isLeaderRole = computed(() => this.user()?.role !== 'executive');

  /** Features this user may use. Super admin: everything. */
  readonly permissions = computed<string[]>(() => {
    const u = this.user();
    if (!u) return [];
    if (u.role === 'super') return ALL_PERMS;
    const a = this.accounts.find(u.id);
    /** the Assistant is help for everyone, so it is always on (not a switchable feature) */
    return a ? [...this.accounts.effectivePerms(a), 'm_assistant'] : [];
  });
  /** can('a') or can('a|b') (any of them) */
  can(perm: string) { const p = this.permissions(); return perm.split('|').some(x => p.includes(x)); }

  /** Checks the credentials. Throws LoginError with a message to show. Returns where to go next. */
  signIn(username: string, password: string): '/superadmin' | '/home' {
    if (username.trim().toLowerCase() === SUPER_ADMIN.username && password === SUPER_ADMIN.password) {
      this.start({ id: 'super', username: SUPER_ADMIN.username, name: SUPER_ADMIN.name, role: 'super' });
      return '/superadmin';
    }
    const a = this.accounts.findLogin(username);
    if (!a || a.password !== password.trim()) throw new LoginError('Incorrect username or password. Please try again.');
    if (!this.accounts.isActive(a)) throw new LoginError('This account is switched off. Please contact your administrator.');
    this.start({ id: a.id, username: a.username, name: a.name, role: a.role });
    return '/home';
  }

  logout() {
    try { sessionStorage.removeItem(SESSION_KEY); } catch { /* ignore */ }
    this.user.set(null);
    this.nav.navigateRoot('/login');
  }

  private start(u: AuthUser) {
    try { sessionStorage.setItem(SESSION_KEY, JSON.stringify(u)); } catch { /* ignore */ }
    this.user.set(u);
  }
  private load(): AuthUser | null {
    try {
      const u = JSON.parse(sessionStorage.getItem(SESSION_KEY) || 'null');
      return u && u.id && u.username && ['super', 'admin', 'executive'].includes(u.role) ? u : null;
    } catch { return null; }
  }
}
