import { Component } from '@angular/core';
import { AppBarComponent } from '../../shared/appbar.component';
import { KIT } from '../../shared/kit';
import { DOC_FOLDERS, DOC_RECENT } from '../../data/work.data';

@Component({
  selector: 'page-documents',
  standalone: true,
  imports: [AppBarComponent, ...KIT],
  host: { class: 'ion-page' },
  template: `<div class="sc-page">
    <sc-appbar title="Documents" sub="240 files · 1.8 GB"><a class="ib"><i class="ti ti-search"></i></a><a class="ib"><i class="ti ti-upload"></i></a></sc-appbar>
    <main class="view"><div class="pg">
      <div class="fo">@for (f of folders; track f[2]) { <a><sc-itile [icon]="f[0]" [tone]="f[1]" /><b>{{ f[2] }}</b><small>{{ f[3] }}</small></a> }</div>
      <sc-sh title="Recent files"><a>See all</a></sc-sh>
      <div class="cd">
        @for (r of recent; track r[2]) {
          <div class="row"><sc-itile [icon]="r[0]" [tone]="r[1]" size="sm" />
            <div class="tx"><b style="font-size:13px">{{ r[2] }}</b><small>{{ r[3] }} · {{ r[4] }}</small></div>
            <a class="rb w sm"><i class="ti ti-brand-whatsapp"></i></a><a class="rb g sm"><i class="ti ti-dots-vertical"></i></a></div>
        }
      </div>
    </div></main>
  </div>`,
})
export class DocumentsPage {
  folders = DOC_FOLDERS;
  recent = DOC_RECENT;
}
