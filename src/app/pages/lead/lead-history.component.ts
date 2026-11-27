import { Component, EventEmitter, Input, Output, computed, signal } from '@angular/core';
import { ChipsComponent, ITileComponent, PillComponent } from '../../shared/kit';
import { TONE, STAGE } from '../../core/ui';
import { CH, CHCall, LH, LHEvent, dayLabel } from '../../data/leads.data';

/** Lead history (timeline) tab. Filter `f` comes from the page (?f=). */
@Component({
  selector: 'sc-lead-history',
  standalone: true,
  imports: [ChipsComponent, ITileComponent, PillComponent],
  template: `<div class="st4 mb2">
      <div class="sc t-violet" style="grid-column:span 2"><sc-itile icon="map-pin" tone="violet" /><div><p>Current stage · since 6 Nov 2026</p><b>USV Fix</b></div></div>
      <div class="sc t-blue"><sc-itile icon="arrows-exchange" tone="blue" /><div><p>Stage changes</p><b>{{ n('stage') }}</b></div></div>
      <div class="sc t-red"><sc-itile icon="phone-x" tone="red" /><div><p>Missed calls</p><b>1</b></div></div></div>
    <sc-chips [items]="chips()" [active]="f" (pick)="pick.emit($event)" />
    @for (day of days(); track day[0]) {
      <div class="dbar">{{ label(day[0], day[1]) }}</div>
      <div class="cd" style="padding:0 12px">
        @for (e of day[2]; track $index) {
          <div class="hev"><span class="hi" [style.background]="bg(e[2])" [style.color]="fg(e[2])"><i class="ti ti-{{ e[1] }}"></i></span>
            <div class="hx"><b>{{ e[3] }}</b>
              @if (e[5]; as ch) {
                <div class="hch">
                  @if (ch[2]) { <sc-pill [tone]="st(ch[0])">{{ ch[0] }}</sc-pill> } @else { <sc-pill>{{ ch[0] }}</sc-pill> }
                  <i class="ti ti-arrow-right"></i>
                  @if (ch[2]) { <sc-pill [tone]="st(ch[1])">{{ ch[1] }}</sc-pill> } @else { <sc-pill tone="blue">{{ ch[1] }}</sc-pill> }
                </div>
              }
              @if (e[4]) { <p>{{ e[4] }}</p> }
              @if (e[6]) { <span class="rm">{{ e[6] }}</span> }
              <small>{{ e[7] }} · {{ e[8] }}</small></div></div>
        }
      </div>
    } @empty {
      <div class="cd p" style="text-align:center;margin-top:14px;padding:24px 14px"><sc-itile icon="history" tone="gray" /><b style="display:block;margin-top:8px">Nothing of this type yet</b><small class="mut">Updates will show here as they happen.</small></div>
    }`,
  styles: [':host{display:block}'],
})
export class LeadHistoryComponent {
  @Input() set filter(v: string) { this._f.set(v || 'all'); }
  get f() { return this._f(); }
  @Output() pick = new EventEmitter<string>();
  private _f = signal('all');
  n = (k: string) => LH.reduce((a, d) => a + d[2].filter(e => k === 'all' || e[0] === k).length, 0);
  chips = computed<[string, string, number][]>(() => [['all', 'All', this.n('all')], ['stage', 'Stage changes', this.n('stage')], ['call', 'Calls', this.n('call')], ['booking', 'Bookings', this.n('booking')], ['visit', 'Visits', this.n('visit')], ['fu', 'Follow-ups', this.n('fu')]]);
  days = computed<[string, string, LHEvent[]][]>(() => LH.map(([d, w, ev]) => [d, w, ev.filter(e => this._f() === 'all' || e[0] === this._f())] as [string, string, LHEvent[]]).filter(d => d[2].length));
  label = dayLabel;
  bg = (t: string) => (TONE as any)[t][0];
  fg = (t: string) => (TONE as any)[t][1];
  st = (s: string) => STAGE[s] || 'gray';
}

/** Call history tab. */
@Component({
  selector: 'sc-call-history',
  standalone: true,
  imports: [ChipsComponent, ITileComponent],
  template: `<div class="st4 mb2">
      <div class="sc t-blue"><sc-itile icon="phone" tone="blue" /><div><p>Total calls</p><b>{{ n('all') }}</b></div></div>
      <div class="sc t-green"><sc-itile icon="phone-check" tone="green" /><div><p>Connected</p><b>{{ n('connected') }}</b></div></div>
      <div class="sc t-red"><sc-itile icon="phone-x" tone="red" /><div><p>Not connected</p><b>{{ n('nc') }}</b></div></div>
      <div class="sc t-violet"><sc-itile icon="clock" tone="violet" /><div><p>Talk time</p><b>9m 24s</b></div></div></div>
    <sc-chips [items]="chips()" [active]="f" (pick)="pick.emit($event)" />
    @for (day of days(); track day[0]) {
      <div class="dbar">{{ label(day[0], day[1]) }}</div>
      <div class="cd dcd">
        @for (c of day[2]; track $index) {
          <div class="crow"><span class="cpl" [class.off]="!c[1]"><i class="ti ti-player-play-filled"></i></span>
            <div class="tx"><b>{{ name }} <em>- {{ c[4] }}</em></b><small>{{ c[0] }}{{ c[1] ? ' / ' + c[1] : '' }} / {{ c[2] === 'in' ? 'Incoming' : 'Outgoing' }}</small></div>
            @switch (c[3]) {
              @case ('Answered') { <span class="pill cs-a">Answered</span> }
              @case ('Busy') { <span class="pill cs-b">Busy</span> }
              @default { <span class="pill t-red">Not connected</span> }
            }
          </div>
        }
      </div>
    }`,
  styles: [':host{display:block}'],
})
export class CallHistoryComponent {
  @Input() name = 'Rahul Sharma';
  @Input() set filter(v: string) { this._f.set(v || 'all'); }
  get f() { return this._f(); }
  @Output() pick = new EventEmitter<string>();
  private _f = signal('all');
  private all = CH.flatMap(d => d[2]);
  private match = (c: CHCall, f: string) => f === 'all' || (f === 'connected' ? c[3] === 'Answered' : f === 'nc' ? c[3] !== 'Answered' : c[2] === f);
  n = (k: string) => this.all.filter(c => this.match(c, k)).length;
  chips = computed<[string, string, number, string?][]>(() => [['all', 'All', this.n('all')], ['connected', 'Connected', this.n('connected')], ['nc', 'Not connected', this.n('nc')], ['out', 'Outgoing', this.n('out'), 'phone-outgoing'], ['in', 'Incoming', this.n('in'), 'phone-incoming']]);
  days = computed<[string, string, CHCall[]][]>(() => CH.map(([d, w, cs]) => [d, w, cs.filter(c => this.match(c, this._f()))] as [string, string, CHCall[]]).filter(d => d[2].length));
  label = dayLabel;
}
