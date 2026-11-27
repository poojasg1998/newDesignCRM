import { Injectable, signal } from '@angular/core';

/** Small dark pill at the bottom (the prototype's mtoast). */
@Injectable({ providedIn: 'root' })
export class ToastService {
  readonly text = signal('');
  private t: any;
  show(text: string, ms = 2400) { clearTimeout(this.t); this.text.set(text); this.t = setTimeout(() => this.text.set(''), ms); }
}
