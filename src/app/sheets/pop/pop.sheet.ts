import { Component, Input, inject } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { SheetService } from '../../core/sheet.service';
import { POPS } from '../../data/messages.data';

/** Centred error popup. Opened with SheetService.open('pop', { k: 'offline' }); the host renders it inside `.ov.ctr` (no .sheet wrapper). */
@Component({
  selector: 'sheet-pop',
  standalone: true,
  template: `@if (pop; as p) {
    <div class="epop"><span [innerHTML]="art"></span><h3>{{ p.title }}</h3><p>{{ p.text }}</p><span class="tagc">{{ p.tag }}</span>
      <div class="sbt"><a class="btn f1" (click)="sheets.close()">{{ p.closeLabel }}</a><a class="btn pri f1" (click)="sheets.close()">{{ p.actionLabel }}</a></div></div>
  }`,
})
export class PopSheet {
  @Input() data: any = {};
  sheets = inject(SheetService);
  private san = inject(DomSanitizer);
  get pop() { return POPS.find(p => p.key === this.data?.k); }
  /** Static illustration constants from data/messages.data.ts (not user input). */
  get art(): SafeHtml { return this.san.bypassSecurityTrustHtml(this.pop?.art || ''); }
}
