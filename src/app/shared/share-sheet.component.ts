import { Component, Input, inject } from '@angular/core';
import { SheetService } from '../core/sheet.service';
import { ToastService } from '../core/toast.service';

/**
 * WhatsApp share sheet layout (the prototype's shareSheet). Project the image card as content:
 * <sc-share-sheet title="Share on WhatsApp" sub="Day summary · image preview" team="GR Samskruthi Sales Team"><div class="wsc">...</div></sc-share-sheet>
 */
@Component({
  selector: 'sc-share-sheet',
  standalone: true,
  template: `<div class="grab"></div><div class="shd"><span class="it sm" style="background:#E7F8EE;color:#16A34A"><i class="ti ti-brand-whatsapp"></i></span><div style="flex:1;min-width:0"><h3>{{ title }}</h3><small>{{ sub }}</small></div><a class="ib" (click)="sheets.close()"><i class="ti ti-x"></i></a></div>
  <div class="wprev"><ng-content /></div>
  <p class="wnote"><i class="ti ti-info-circle"></i> Only this image is sent, with no text. It lists every name, so nothing is hidden behind a button.</p>
  <div class="selx"><i class="ti ti-users-group"></i><span style="flex:1">{{ team }}</span><i class="ti ti-chevron-down"></i></div>
  <div style="display:flex;gap:10px;margin-top:12px"><a class="btn f1" (click)="done('Image saved to your phone')"><i class="ti ti-download"></i>Download</a><a class="btn f1" (click)="done('Sent to ' + team)" style="background:#25D366;border-color:#25D366;color:#fff"><i class="ti ti-brand-whatsapp"></i>Send</a></div>`,
  styles: [':host{display:block}'],
})
export class ShareSheetComponent {
  @Input() title = 'Share on WhatsApp';
  @Input() sub = '';
  @Input() team = 'GR Samskruthi Sales Team';
  sheets = inject(SheetService);
  toast = inject(ToastService);
  done(msg: string) { this.sheets.close(); this.toast.show(msg); }
}
