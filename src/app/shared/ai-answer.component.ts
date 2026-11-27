import { Component, EventEmitter, Input, Output, inject, signal } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { NavService } from '../core/nav.service';
import { ToastService } from '../core/toast.service';
import { AiBars, AiBlock, AiRow, AiRowPart, Seg } from '../data/assistant.data';

/** Confirm card: Confirm / Cancel turn it into a result line (local state only; nothing is saved). */
@Component({
  selector: 'sc-ai-confirm',
  standalone: true,
  template: `@switch (state()) {
    @case ('ok') { <div class="aicf ok"><div class="h" style="margin:0"><i class="ti ti-circle-check"></i><b>{{ done }}</b></div></div> }
    @case ('no') { <div class="aicf no"><div class="h" style="margin:0"><i class="ti ti-circle-x"></i><b>Cancelled. Nothing was changed.</b></div></div> }
    @default {
      <div class="aicf"><div class="h"><i class="ti ti-{{ icon }}"></i><b>{{ title }}</b><span class="pill t-amber">Needs your OK</span></div>
        @for (l of lines; track l[0]) { <p><span>{{ l[0] }}</span><b>{{ l[1] }}</b></p> }
        <div class="aibs" style="margin:10px 0 0"><span class="aib pri" (click)="ok()"><i class="ti ti-check"></i>Confirm</span><span class="aib" (click)="state.set('no')">Cancel</span></div>
      </div>
    }
  }`,
  styles: [':host{display:block}'],
})
export class AiConfirmComponent {
  @Input() icon = '';
  @Input() title = '';
  @Input() lines: [string, string][] = [];
  @Input() done = '';
  state = signal<'pending' | 'ok' | 'no'>('pending');
  private toast = inject(ToastService);
  ok() { this.state.set('ok'); this.toast.show('Saved'); }
}

/** Renders an assistant answer (typed blocks) with the .ai* classes. */
@Component({
  selector: 'sc-ai-answer',
  standalone: true,
  imports: [AiConfirmComponent, NgTemplateOutlet],
  template: `@for (b of blocks; track $index) {
    @switch (b.t) {
      @case ('p') { <p>@for (s of b.segs; track $index) { @if (isStr(s)) { {{ s }} } @else if (has(s, 'b')) { <b>{{ $any(s).b }}</b> } @else if (has(s, 'hl')) { <b class="aihl">{{ $any(s).hl }}</b> } @else { <span class="pill t-{{ $any(s).pill[1] }}">{{ $any(s).pill[0] }}</span> } }</p> }
      @case ('kpi') { <div class="aikp">@for (k of b.items; track k[0]) { <div><small>{{ k[0] }}</small><b [class]="k[2] || ''">{{ k[1] }}</b></div> }</div> }
      @case ('rows') { <div class="aicd">@for (r of b.rows; track $index) { <ng-container [ngTemplateOutlet]="row" [ngTemplateOutletContext]="{ r: r }" /> }</div> }
      @case ('panel') { <div class="aicd aipd">
        @if (b.rows) { <div class="aicd">@for (r of b.rows; track $index) { <ng-container [ngTemplateOutlet]="row" [ngTemplateOutletContext]="{ r: r }" /> }</div> }
        @if (b.bars; as br) { <div class="aict"><span>{{ br.title }}</span><b>{{ br.right }}</b></div>
          <div class="aibars">@for (v of br.vals; track $index) { <i [class.on]="$last" [style.height.%]="h(br, v)"></i> }</div>
          <div class="aimo">@for (l of br.labs; track l) { <span>{{ l }}</span> }</div> }
      </div> }
      @case ('btns') { <div class="aibs">@for (x of b.items; track $index) {
        @switch (x.k) {
          @case ('go') { <span class="aib" [class.pri]="x.pri" (click)="nav.go(x.route)">@if (x.icon) { <i class="ti ti-{{ x.icon }}"></i> }{{ x.label }}</span> }
          @case ('ask') { <span class="aib" (click)="ask.emit(x.id)">@if (x.icon) { <i class="ti ti-{{ x.icon }}"></i> }{{ x.label }}</span> }
          @case ('copy') { <span class="aib pri" (click)="copy()"><i class="ti ti-copy"></i>{{ x.label }}</span> }
        } }</div> }
      @case ('src') { <p class="aisrc"><i class="ti ti-database"></i>{{ b.text }}</p> }
      @case ('note') { <p class="aisrc"><i class="ti ti-{{ b.icon }}"></i>{{ b.text }}</p> }
      @case ('next') { <div class="ainx">@for (n of b.items; track n.id) { <span class="aich" (click)="ask.emit(n.id)">{{ n.label }}</span> }</div> }
      @case ('confirm') { <sc-ai-confirm [icon]="b.icon" [title]="b.title" [lines]="b.lines" [done]="b.done" /> }
      @case ('table') { <div class="aicd aitb"><table><tr>@for (h of b.head; track h) { <th>{{ h }}</th> }</tr>
        @for (r of b.rows; track $index) { <tr>@for (v of r; track $index) { <td [class.lo]="!!b.lo && $index === b.lo.col && +v < b.lo.below">{{ v }}</td> }</tr> }</table></div> }
      @case ('wa') { <div class="aidr">{{ b.text }}</div> }
    }
  }
  <ng-template #row let-r="r"><div class="air">@for (x of r; track $index) {
    @switch (x.k) {
      @case ('num') { <span class="ain t-{{ x.tone }}">{{ x.n }}</span> }
      @case ('icon') { <i class="ti ti-{{ x.name }}"></i> }
      @case ('tx') { <div><b>{{ x.b }}@if (x.pill) { <span class="pill t-{{ x.pill[1] }}">{{ x.pill[0] }}</span> }</b><small>{{ x.s }}</small></div> }
      @case ('go') { <span class="aib" (click)="nav.go(x.route)">{{ x.label }}</span> }
      @case ('val') { <b class="aiv">{{ x.v }}</b> }
      @case ('av') { <span class="aiav t-{{ x.tone }}">{{ ini(x.name) }}</span><div><b>{{ x.b }}</b><small>{{ x.s }}</small></div><em class="aiamt c-{{ x.tone }}">{{ x.amt }}<span class="t-{{ x.tone }}">{{ x.tag }}</span></em> }
    }
  }</div></ng-template>`,
  styles: [':host{display:block}'],
})
export class AiAnswerComponent {
  @Input({ required: true }) blocks: AiBlock[] = [];
  @Output() ask = new EventEmitter<string>();
  nav = inject(NavService);
  private toast = inject(ToastService);

  isStr = (s: Seg): s is string => typeof s === 'string';
  has = (s: Seg, k: string) => typeof s !== 'string' && k in s;
  h = (b: AiBars, v: number) => Math.round((v / Math.max(...b.vals)) * 92);
  ini = (n: string) => n.split(' ').map(w => w[0]).join('').slice(0, 2);

  /** Copies the WhatsApp draft of this answer. */
  copy() {
    const wa = this.blocks.find(b => b.t === 'wa');
    try { navigator.clipboard.writeText(wa && wa.t === 'wa' ? wa.text : ''); } catch { /* ignore */ }
    this.toast.show('Message copied');
  }
}

export type { AiRow, AiRowPart };
