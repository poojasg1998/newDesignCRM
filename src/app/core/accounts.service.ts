import { Injectable, computed, signal } from '@angular/core';
import { ALL_PERMS, LEADER_ONLY_PERMS, sanitize } from './permissions';

/**
 * STATIC accounts store (saved in this browser's localStorage). The super admin creates admin accounts and picks their features;
 * an admin creates executives. Replace with API calls later (list / create / update / delete accounts).
 */
export type AccountRole = 'admin' | 'executive';
export interface Account {
  id: string;
  role: AccountRole;
  company: string;      // client / company name (admins)
  name: string;
  username: string;
  password: string;
  active: boolean;
  permissions: string[]; // admins only; executives inherit from their admin
  parentId?: string;     // executives: the admin who owns them
}

export const SUPER_ADMIN = { username: 'superadmin', password: 'Super@123', name: 'Super Admin' };

const KEY = 'sitecrm.accounts';
const SEED: Account[] = [
  { id: 'a1', role: 'admin', company: 'GR Properties', name: 'Kishor R', username: 'admin', password: 'Admin@123', active: true, permissions: [...ALL_PERMS] },
  { id: 'e1', role: 'executive', company: 'GR Properties', name: 'Hemanth', username: 'executive', password: 'Exec@123', active: true, permissions: [], parentId: 'a1' },
];

@Injectable({ providedIn: 'root' })
export class AccountsService {
  readonly all = signal<Account[]>(this.load());

  constructor() {
    /** another tab changed the accounts (new executive, switched off ...): pick it up */
    window.addEventListener('storage', e => { if (e.key === KEY) this.all.set(this.load()); });
  }
  readonly admins = computed(() => this.all().filter(a => a.role === 'admin'));

  executivesOf(adminId: string) { return this.all().filter(a => a.role === 'executive' && a.parentId === adminId); }
  find(id: string) { return this.all().find(a => a.id === id); }
  findLogin(username: string) { const u = username.trim().toLowerCase(); return this.all().find(a => a.username.toLowerCase() === u); }
  usernameTaken(username: string, exceptId?: string) {
    const u = username.trim().toLowerCase();
    return u === SUPER_ADMIN.username || this.all().some(a => a.id !== exceptId && a.username.toLowerCase() === u);
  }

  /** The features an account really has: an admin's own list; an executive gets the admin's list without admin-only features. */
  effectivePerms(a: Account): string[] {
    if (a.role === 'admin') return sanitize(a.permissions);
    const parent = a.parentId ? this.find(a.parentId) : undefined;
    return (parent?.permissions ?? []).filter(p => !LEADER_ONLY_PERMS.includes(p));
  }
  /** An executive is blocked if their admin is switched off. */
  isActive(a: Account): boolean {
    if (!a.active) return false;
    const parent = a.parentId ? this.find(a.parentId) : undefined;
    return a.role === 'admin' || !parent || parent.active;
  }

  upsert(a: Account) {
    this.all.update(list => (list.some(x => x.id === a.id) ? list.map(x => (x.id === a.id ? a : x)) : [...list, a]));
    this.save();
  }
  remove(id: string) {
    this.all.update(list => list.filter(x => x.id !== id && x.parentId !== id));
    this.save();
  }
  newId() { return 'acc' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5); }

  private save() { try { localStorage.setItem(KEY, JSON.stringify(this.all())); } catch { /* ignore */ } }
  private load(): Account[] {
    try { const v = JSON.parse(localStorage.getItem(KEY) || 'null'); if (Array.isArray(v) && v.length) return v; } catch { /* ignore */ }
    return SEED.map(a => ({ ...a }));
  }
}
