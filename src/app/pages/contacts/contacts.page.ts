import { Component, computed, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { AppBarComponent } from '../../shared/appbar.component';
import { AvatarComponent, PillComponent, SegComponent } from '../../shared/kit';
import { CONTACT_EXTRA_CP, CONTACT_GROUPS, CONTACT_KIND_TONE, Contact } from '../../data/leads.data';
import { NavService } from '../../core/nav.service';

@Component({
  selector: 'page-contacts',
  standalone: true,
  imports: [AppBarComponent, AvatarComponent, PillComponent, SegComponent],
  host: { class: 'ion-page' },
  template: `<div class="sc-page">
    <sc-appbar title="Contacts" sub="2,316 contacts"><a class="ib"><i class="ti ti-user-plus"></i></a></sc-appbar>
    <main class="view"><div class="pg">
      <div class="srch"><i class="ti ti-search"></i><span>Search contacts</span><a class="ib"><i class="ti ti-adjustments-horizontal"></i></a></div>
      <div style="margin:12px 0 4px"><sc-seg [items]="tabs" [active]="tab()" (pick)="nav.setQuery({ tab: $event })" /></div>
      @for (g of groups(); track g[0]) {
        <div class="grp">{{ g[0] }}</div>
        <div class="cd">@for (c of g[1]; track c[0]) {
          <div class="row" (click)="nav.go('lead')"><sc-avatar [name]="c[0]" /><div class="tx"><b>{{ c[0] }}</b><p>{{ c[2] }}</p></div><sc-pill [tone]="tone[c[1]]">{{ c[1] }}</sc-pill><a class="rb c sm" (click)="$event.stopPropagation(); nav.go('calls')"><i class="ti ti-phone"></i></a></div>
        } @empty { <div class="row"><div class="tx"><p class="mut">No contacts in this group</p></div></div> }</div>
      }
    </div></main>
  </div>`,
})
export class ContactsPage {
  nav = inject(NavService);
  tone = CONTACT_KIND_TONE;
  tabs: [string, string, (string | number)?][] = [['all', 'All', '2,316'], ['customers', 'Customers', '2,180'], ['cp', 'Partners', 136]];
  tab = toSignal(inject(ActivatedRoute).queryParamMap.pipe(map(p => p.get('tab') || 'all')), { initialValue: 'all' });
  groups = computed<[string, Contact[]][]>(() => {
    const t = this.tab();
    return Object.entries(CONTACT_GROUPS).map(([k, arr]) => [
      k,
      arr.filter(c => t === 'all' || (t === 'cp') === (c[1] !== 'Customer')).concat(t === 'cp' && k === 'A' ? [CONTACT_EXTRA_CP] : []),
    ] as [string, Contact[]]);
  });
}
