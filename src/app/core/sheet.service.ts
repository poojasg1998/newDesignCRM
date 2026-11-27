import { Injectable, signal } from '@angular/core';
import { SHEET_REGISTRY } from './sheet-registry';

/**
 * Bottom sheets (the prototype's SHEETS).
 * open('callsum', { name: 'Rahul Sharma' }); calling open() again switches sheets; close() dismisses.
 */
@Injectable({ providedIn: 'root' })
export class SheetService {
  readonly current = signal<{ name: string; cmp: any; data: any; centered?: boolean } | null>(null);
  private seq = 0;

  async open(name: string, data: any = {}) {
    const reg = SHEET_REGISTRY[name];
    if (!reg) { console.warn('Unknown sheet', name); return; }
    const id = ++this.seq;
    const cmp = await reg.load();
    if (id !== this.seq) return;
    this.current.set({ name, cmp, data: { ...(reg.data || {}), ...data }, centered: !!reg.centered });
  }
  close() { this.seq++; this.current.set(null); }
}
