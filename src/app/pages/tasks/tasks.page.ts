import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { AppBarComponent } from '../../shared/appbar.component';
import { KIT } from '../../shared/kit';
import { NavService } from '../../core/nav.service';
import { TASKS } from '../../data/work.data';

@Component({
  selector: 'page-tasks',
  standalone: true,
  imports: [AppBarComponent, ...KIT],
  host: { class: 'ion-page' },
  template: `<div class="sc-page">
    <sc-appbar title="Tasks" sub="Friday, 6 Nov 2026"><a class="ib"><i class="ti ti-plus"></i></a></sc-appbar>
    <main class="view"><div class="pg">
      <div class="prog"><div class="ring" [style.background]="'conic-gradient(#fff ' + (done() / 9 * 360) + 'deg,rgba(255,255,255,.2) 0)'"><span>{{ pct() }}%</span></div>
        <div style="flex:1;min-width:0"><b>{{ done() }} of 9 done today</b><small>3 high priority left · keep going</small></div></div>
      <div style="margin:12px 0"><sc-seg [items]="segs()" [active]="tab()" (pick)="nav.setQuery({ tab: $event })" /></div>
      <div class="cd">
        @for (t of list(); track t.i) {
          <div class="tk" [class.on]="t.done" (click)="toggle(t.i)"><span class="cbx"><i class="ti ti-check"></i></span>
            <div class="tx"><b>{{ t.title }}</b><p><i class="ti ti-clock"></i>{{ tab() === 'upcoming' ? 'Mon, ' : '' }}{{ t.time }}<span class="mut">·</span><i class="ti ti-user"></i><span class="ell">{{ t.who }}</span></p></div>
            <sc-pill [tone]="t.tone">{{ t.prio }}</sc-pill></div>
        }
      </div>
    </div></main>
  </div>`,
})
export class TasksPage {
  nav = inject(NavService);
  tab = toSignal(inject(ActivatedRoute).queryParamMap.pipe(map(p => p.get('tab') || 'today')), { initialValue: 'today' });
  state = signal(TASKS.map(t => t.done));
  done = computed(() => this.state().filter(Boolean).length);
  pct = computed(() => Math.round(this.done() / 9 * 100));
  segs = computed<[string, string, number][]>(() => [['today', 'Today', 9], ['upcoming', 'Upcoming', 14], ['done', 'Done', this.done()]]);
  list = computed(() => {
    const all = TASKS.map((t, i) => ({ ...t, i, done: this.state()[i] }));
    const tab = this.tab();
    return tab === 'done' ? all.filter(t => t.done) : tab === 'upcoming' ? all.slice(2, 8).map(t => ({ ...t, done: false })) : all;
  });
  toggle(i: number) { this.state.update(s => s.map((v, k) => (k === i ? !v : v))); }
}
