import { Component, Input } from '@angular/core';
import { TONE, Tone } from '../core/ui';
import { PillComponent } from './kit';

/** Target arrow: pct 0 = green up arrow, otherwise red down arrow with %. <sc-arw [pct]="85" /> */
@Component({
  selector: 'sc-arw', standalone: true,
  template: `@if (pct === 0) { <span class="pc up"><i></i></span> } @else { <span class="pc dn"><i></i>{{ pct }}%</span> }`,
})
export class ArwComponent { @Input() pct = 0; }

/** Tinted stat card. <sc-tcd icon="phone" tone="green" value="22" label="Active calls" tag="Target 2h" [tagPct]="7" /> */
@Component({
  selector: 'sc-tcd', standalone: true, imports: [ArwComponent],
  template: `<div class="tcd" [style.background]="bg" [style.color]="fg"><span class="ti2"><i class="ti ti-{{ icon }}"></i></span><b>{{ value }}@if (pct !== undefined) { <sc-arw [pct]="pct" /> }</b><p>{{ label }}</p>
    @if (tag) { <small>@if (tagPct !== undefined) { <sc-arw [pct]="tagPct" /> } {{ tag }}</small> }</div>`,
  styles: [':host{display:contents}'],
})
export class TcdComponent {
  @Input() icon = ''; @Input() tone: Tone = 'blue'; @Input() value: string | number = ''; @Input() label = '';
  /** small line under the label */
  @Input() tag = '';
  /** arrow shown after the value */
  @Input() pct?: number;
  /** arrow shown before the tag (the 'Talk time' card) */
  @Input() tagPct?: number;
  get bg() { return TONE[this.tone][0]; }
  get fg() { return TONE[this.tone][1]; }
}

/** Section heading of the day summary. <sc-dsh title="Calls" sub="31 calls today"> extra </sc-dsh> */
@Component({
  selector: 'sc-dsh', standalone: true,
  template: `<div class="dsh"><b>{{ title }}</b>@if (sub) { <small>{{ sub }}</small> }<ng-content /></div>`,
  styles: [':host{display:block}'],
})
export class DshComponent { @Input() title = ''; @Input() sub = ''; }

export const VP_TONE: Record<string, Tone> = { USV: 'violet', RSV: 'blue', FN: 'amber' };

/** Visit type pill + name. <sc-nmv type="USV" name="Anitha R" /> */
@Component({
  selector: 'sc-nmv', standalone: true, imports: [PillComponent],
  template: `<span class="nmv"><sc-pill [tone]="tone">{{ type }}</sc-pill>{{ name }}</span>`,
})
export class NmvComponent {
  @Input() type = 'USV';
  @Input() name = '';
  get tone(): Tone { return VP_TONE[this.type] || 'gray'; }
}

export const DAY_KIT = [ArwComponent, TcdComponent, DshComponent, NmvComponent] as const;
