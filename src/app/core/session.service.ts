import { Injectable, signal, computed, inject, effect } from '@angular/core';
import { AuthService } from './auth.service';

/**
 * Who is using the app. Comes from the login (AuthService): admin gets the team-leader view, executive gets the executive view.
 * The "Preview as" switch in Settings can override the view for design review (not saved).
 */
export type Role = 'leader' | 'executive';

@Injectable({ providedIn: 'root' })
export class SessionService {
  private auth = inject(AuthService);
  private override = signal<Role | null>(null);
  /** a new sign-in clears any Settings preview override */
  private reset = effect(() => { this.auth.user(); this.override.set(null); });

  readonly role = computed<Role>(() => this.override() ?? (this.auth.user()?.role === 'executive' ? 'executive' : 'leader'));
  readonly isLeader = computed(() => this.role() === 'leader');
  private real = computed(() => !this.override() && !!this.auth.user());
  readonly name = computed(() => (this.real() ? this.auth.user()!.name.split(' ')[0] : this.isLeader() ? 'Kishor' : 'Hemanth'));
  readonly fullName = computed(() => (this.real() ? this.auth.user()!.name : this.isLeader() ? 'Kishor R' : 'Hemanth'));
  readonly initials = computed(() => {
    const n = this.fullName().trim().split(/\s+/);
    return ((n[0]?.[0] ?? '') + (n[1]?.[0] ?? n[0]?.[1] ?? '')).toUpperCase();
  });
  readonly title = computed(() => (this.isLeader() ? 'Team leader' : 'Sales executive'));

  setRole(r: Role) { this.override.set(r); }
}
