import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { AppBarComponent } from '../../shared/appbar.component';
import { KIT } from '../../shared/kit';
import { NavService } from '../../core/nav.service';
import { WA_CAMPAIGNS, WA_CHATS } from '../../data/work.data';

@Component({
  selector: 'page-whatsapp',
  standalone: true,
  imports: [AppBarComponent, ...KIT],
  host: { class: 'ion-page' },
  template: `<div class="sc-page">
    <sc-appbar title="WhatsApp" sub="958 conversations">
      <a class="ib"><i class="ti ti-speakerphone"></i></a><a class="ib"><i class="ti ti-edit"></i></a>
    </sc-appbar>
    <main class="view"><div class="pg">
      <div class="srch"><i class="ti ti-search"></i><span>Search chats</span></div>
      <div style="margin:12px 0"><sc-seg [items]="segs" [active]="tab()" (pick)="nav.setQuery({ tab: $event })" /></div>
      @if (tab() === 'campaigns') {
        @for (c of campaigns; track c.title) {
          <div class="cd mb"><div class="row"><sc-itile icon="speakerphone" [tone]="c.tone" />
            <div class="tx"><b>{{ c.title }}</b><small>{{ c.sub }}</small></div><sc-pill [tone]="c.tone">{{ c.status }}</sc-pill></div></div>
        }
      } @else {
        <div class="cd wl">
          @for (w of list(); track w.name) {
            <a class="row" (click)="nav.go('chat')"><sc-avatar [name]="w.name" />
              <div class="tx"><b>{{ w.name }}</b><p>
                @if (!w.read) { <i class="ti ti-checks" style="font-size:14px;color:#34B7F1;vertical-align:-2px"></i> }
                @if (w.icon) { <i class="ti ti-{{ w.icon }}" style="font-size:14px;vertical-align:-2px"></i> }
                {{ w.last }}</p></div>
              <div class="rt"><small [style]="w.unread ? 'color:var(--wa);font-weight:600' : ''">{{ w.time }}</small>
                @if (w.unread) { <span class="ub">{{ w.unread }}</span> } @else { <span style="height:20px"></span> }</div></a>
          }
        </div>
      }
    </div></main>
  </div>`,
})
export class WhatsappPage {
  nav = inject(NavService);
  tab = toSignal(inject(ActivatedRoute).queryParamMap.pipe(map(p => p.get('tab') || 'all')), { initialValue: 'all' });
  segs: [string, string, number][] = [['all', 'All', 958], ['unread', 'Unread', 12], ['campaigns', 'Campaigns', 4]];
  campaigns = WA_CAMPAIGNS;
  list = () => (this.tab() === 'unread' ? WA_CHATS.filter(w => w.unread) : WA_CHATS);
}
