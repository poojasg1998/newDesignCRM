import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AppBarComponent } from '../../shared/appbar.component';
import { KIT } from '../../shared/kit';
import { SheetService } from '../../core/sheet.service';
import { POPS } from '../../data/messages.data';

@Component({
  selector: 'page-messages',
  standalone: true,
  imports: [AppBarComponent, ...KIT],
  host: { class: 'ion-page' },
  template: `<div class="sc-page">
    <sc-appbar title="System messages" sub="What users see when something fails" />
    <main class="view"><div class="pg">
      <p class="sec" style="font-size:12.5px;line-height:1.55;margin:0 2px 12px">Only one message shows at a time. Tap any row to preview it.</p>
      <div class="cd">
        @for (v of pops; track v.key) {
          <a class="row" (click)="sheets.open('pop', { k: v.key })"><sc-itile [icon]="v.icon" [tone]="v.tone" size="sm" /><div class="tx"><b>{{ v.title }}</b><small>{{ v.tag }}</small></div><i class="ti ti-chevron-right"></i></a>
        }
      </div>
      <div class="grp">Not a popup</div>
      <div class="cd p"><b style="font-weight:600">Slow loading</b><p class="sec" style="font-size:12px;margin:2px 0 10px">If a request is still running after 8 seconds, a small notice shows at the top. Data may still arrive.</p><div class="toastx"><i class="ti ti-alert-triangle"></i>Low network. Loading is taking longer than usual…</div></div>
    </div></main>
  </div>`,
})
export class MessagesPage {
  sheets = inject(SheetService);
  pops = POPS;
  constructor() {
    const show = inject(ActivatedRoute).snapshot.queryParamMap.get('show');
    if (show && POPS.some(p => p.key === show)) this.sheets.open('pop', { k: show });
  }
}
