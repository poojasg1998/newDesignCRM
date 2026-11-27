import { Component } from '@angular/core';
import { AppBarComponent } from '../../shared/appbar.component';
import { KIT } from '../../shared/kit';
import { HELP_FAQ, HELP_GUIDES } from '../../data/work.data';

@Component({
  selector: 'page-help',
  standalone: true,
  imports: [AppBarComponent, ...KIT],
  host: { class: 'ion-page' },
  template: `<div class="sc-page">
    <sc-appbar title="Help & support" />
    <main class="view"><div class="pg">
      <div class="prof" style="background:linear-gradient(135deg,#2563EB,#1D4ED8)"><span class="av" style="background:rgba(255,255,255,.2)"><i class="ti ti-headset" style="font-size:24px"></i></span>
        <div class="tx"><b>We are here to help</b><small style="color:#DCE7FE">Support 9 AM – 8 PM, all days</small></div></div>
      <div class="g2" style="margin-top:12px"><a class="btn"><i class="ti ti-phone" style="color:var(--blue)"></i>Call support</a><a class="btn"><i class="ti ti-brand-whatsapp" style="color:var(--wa)"></i>Chat with us</a></div>
      <sc-sh title="Common questions" />
      <div class="cd">@for (q of faq; track q) { <div class="row"><div class="tx"><b style="font-weight:500;white-space:normal">{{ q }}</b></div><i class="ti ti-chevron-right" style="color:var(--ink3)"></i></div> }</div>
      <sc-sh title="Guides" />
      <div class="fo">@for (g of guides; track g[2]) { <a><sc-itile [icon]="g[0]" [tone]="g[1]" /><b>{{ g[2] }}</b><small>{{ g[3] }}</small></a> }</div>
    </div></main>
  </div>`,
})
export class HelpPage {
  faq = HELP_FAQ;
  guides = HELP_GUIDES;
}
