import { Component, computed, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { AppBarComponent } from '../../shared/appbar.component';
import { KIT } from '../../shared/kit';
import { NavService } from '../../core/nav.service';
import { DOT, STAGE } from '../../core/ui';
import { FU_OVERDUE, FU_TODAY, FU_UPCOMING } from '../../data/followups.data';

@Component({
  selector: 'page-followups',
  standalone: true,
  imports: [AppBarComponent, ...KIT],
  host: { class: 'ion-page' },
  template: `<div class="sc-page">
  <sc-appbar title="Follow-ups" sub="Friday, 6 Nov 2026" [back]="false">
    <a class="ib"><i class="ti ti-calendar"></i></a><a class="ib"><i class="ti ti-adjustments-horizontal"></i></a>
  </sc-appbar>
  <main class="view"><div class="pg">
    <sc-seg [items]="tabs" [active]="tab()" (pick)="nav.setQuery({ tab: $event })" />
    <div class="fo" style="margin:12px 0 4px">
      <a (click)="nav.go('visits')"><sc-itile icon="map-pin" tone="violet" /><b>Site visits</b><small>7 today</small></a>
      <a (click)="nav.go('visits?tab=weekend')"><sc-itile icon="calendar-week" tone="teal" /><b>Visit plans</b><small>52 planned</small></a>
      <a (click)="nav.go('visits?tab=whatsapp')"><sc-itile icon="brand-whatsapp" tone="green" /><b>WA visits</b><small>9 fixed</small></a>
    </div>
    @if (tab() === 'overdue') {
      <div class="cd p mb2" style="display:flex;align-items:center;gap:12px;background:var(--red-50);border-color:#FECDCA">
        <sc-itile icon="alert-triangle" tone="red" />
        <div style="flex:1;min-width:0"><b style="display:block;white-space:nowrap">13 follow-ups overdue</b><small class="sec nw" style="font-size:11.5px">Oldest is 4 days old. Clear them first.</small></div>
      </div>
    }
    @for (g of groups(); track g.label) {
      <div class="grp">{{ g.label }}</div>
      @for (r of g.rows; track r.f[2]) {
        <div class="fc" (click)="nav.go('lead')">
          <div class="tm"><b>{{ r.f[0] }}</b><small>{{ r.f[1] }}</small></div>
          <span class="vl" [style.background]="dot[r.f[5]]"></span>
          <div class="tx"><b>{{ r.f[2] }}</b><p>{{ r.f[4] }}</p>
            <div class="mt"><sc-pill [tone]="stage[r.f[6]] || 'gray'">{{ r.f[6] }}</sc-pill><span class="pill t-gray"><i class="ti ti-user"></i>{{ r.f[7] }}</span>
              @if (r.extra; as x) { <span class="pill" [class]="'pill t-' + x.tone">@if (x.icon) { <i class="ti ti-{{ x.icon }}"></i> }{{ x.text }}</span> }
            </div>
          </div>
          <div class="ac">
            <a class="rb c sm" (click)="$event.stopPropagation(); nav.go('calls')"><i class="ti ti-phone"></i></a>
            <a class="rb w sm" (click)="$event.stopPropagation(); nav.go('chat')"><i class="ti ti-brand-whatsapp"></i></a>
          </div>
        </div>
      }
    }
  </div></main>
</div>`,
})
export class FollowupsPage {
  nav = inject(NavService);
  dot = DOT; stage = STAGE;
  tabs: [string, string, number, boolean?][] = [['today', 'Today', 8], ['upcoming', 'Upcoming', 24], ['overdue', 'Overdue', 13, true]];
  tab = toSignal(inject(ActivatedRoute).queryParamMap.pipe(map(p => p.get('tab') || 'today')), { initialValue: 'today' });
  groups = computed(() => (this.tab() === 'upcoming' ? FU_UPCOMING : this.tab() === 'overdue' ? FU_OVERDUE : FU_TODAY));
}
