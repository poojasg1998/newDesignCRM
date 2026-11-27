import { Injectable, signal, computed } from '@angular/core';

/**
 * Who is logged in. The two prototypes (team leader "Kishor" and sales executive "Hemanth") are the same app with a role flag.
 * Static for now: later set from the login API response. The role is remembered in localStorage so it can be flipped in Settings.
 */
export type Role = 'leader' | 'executive';

@Injectable({ providedIn: 'root' })
export class SessionService {
  readonly role = signal<Role>(this.load());
  readonly isLeader = computed(() => this.role() === 'leader');
  readonly name = computed(() => (this.isLeader() ? 'Kishor' : 'Hemanth'));
  readonly fullName = computed(() => (this.isLeader() ? 'Kishor R' : 'Hemanth'));
  readonly initials = computed(() => (this.isLeader() ? 'KR' : 'HM'));
  readonly title = computed(() => (this.isLeader() ? 'Team leader' : 'Sales executive'));

  setRole(r: Role) { this.role.set(r); try { localStorage.setItem('sitecrm-role', r); } catch { /* ignore */ } }
  private load(): Role { try { return localStorage.getItem('sitecrm-role') === 'executive' ? 'executive' : 'leader'; } catch { return 'leader'; } }
}
