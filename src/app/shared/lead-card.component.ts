import { Component, Input, inject } from '@angular/core';
import { LeadRow } from '../data/mock';
import { AvatarComponent, PillComponent } from './kit';
import { SRC, STAGE, callStat } from '../core/ui';
import { NavService } from '../core/nav.service';
import { AuthService } from '../core/auth.service';
import { SheetService } from '../core/sheet.service';

/**
 * Lead card used by Leads / Follow-ups. Optional slots: [tag] replaces the "executive" label (top right),
 * [nx] replaces the "next action" line. Tap opens the lead; the call and WhatsApp buttons open calls / chat.
 */
@Component({
  selector: 'sc-lead-card',
  standalone: true,
  imports: [AvatarComponent, PillComponent],
  template: `<div class="lc" (click)="open()">
    <div class="tp">
      <sc-avatar [name]="lead[0]" />
      <div class="nm"><b>{{ lead[0] }}</b><p>{{ lead[2] }} · {{ lead[3] }}</p>
        <div class="src"><i class="ti ti-{{ src[0] }}" [style.color]="src[1]"></i><span class="ell">{{ lead[4] }}</span></div>
        @if (!auth.can('call_tracking')) { }
        @else if (cc.calls) { <a class="ccn" (click)="$event.stopPropagation(); sheets.open('callsum', { name: lead[0] })"><i class="ti ti-phone"></i>{{ cc.calls }} · <b [class]="cc.conn ? 'g' : 'r'">{{ cc.conn }}</b><i class="ti ti-chevron-down"></i></a> }
        @else { <span class="ccn no"><i class="ti ti-phone-off"></i>Not called yet</span> }
      </div>
      <div style="display:flex;flex-direction:column;align-items:flex-end;gap:6px">
        <sc-pill [tone]="tone">{{ stage || lead[5] }}</sc-pill>
        <ng-content select="[tag]"><small class="mut nw" style="font-size:11px"><i class="ti ti-user" style="font-size:13px;vertical-align:-2px"></i> {{ lead[8] }}</small></ng-content>
      </div>
    </div>
    <div class="bt">
      <div class="nx"><ng-content select="[nx]"><i class="ti ti-clock" style="color:var(--blue)"></i><b>{{ lead[6] }}</b><span>· {{ lead[7] }}</span></ng-content></div>
      <a class="rb c sm" (click)="$event.stopPropagation(); nav.call(lead[0])"><i class="ti ti-phone"></i></a>
      @if (auth.can('m_whatsapp')) { <a class="rb w sm" (click)="$event.stopPropagation(); nav.go('chat')"><i class="ti ti-brand-whatsapp"></i></a> }
    </div>
  </div>`,
  styles: [':host{display:block}'],
})
export class LeadCardComponent {
  @Input({ required: true }) lead!: LeadRow;
  /** Override the stage pill text (the prototype's o.st). */
  @Input() stage = '';
  nav = inject(NavService);
  sheets = inject(SheetService);
  auth = inject(AuthService);
  open() { this.nav.go(this.lead[10] ? 'lead?id=' + this.lead[10] : 'lead'); }
  get src() { return SRC[this.lead[4]] || ['world', '#475467']; }
  get cc() { return callStat(this.lead[0]); }
  get tone() { return STAGE[this.stage || this.lead[5]] || 'gray'; }
}
