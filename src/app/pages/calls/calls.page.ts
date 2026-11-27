import { Component, computed, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { AppBarComponent } from '../../shared/appbar.component';
import { AvatarComponent, ITileComponent, PillComponent, SectionHeadComponent } from '../../shared/kit';
import { CALLS, CALLS_EXTRA_CONNECTED, CALLS_EXTRA_NC, CALL_RANGES, CALL_STATS, CallRow } from '../../data/leads.data';
import { NavService } from '../../core/nav.service';

@Component({
  selector: 'page-calls',
  standalone: true,
  imports: [AppBarComponent, AvatarComponent, ITileComponent, PillComponent, SectionHeadComponent],
  host: { class: 'ion-page' },
  template: `<div class="sc-page">
    <sc-appbar title="Calls" sub="Manual calls · Today"><a class="ib"><i class="ti ti-robot"></i></a><a class="ib"><i class="ti ti-adjustments-horizontal"></i></a></sc-appbar>
    <main class="view"><div class="pg">
      <div class="chips" style="margin-bottom:12px">@for (t of ranges; track t; let i = $index) { <a class="chp sm" [class.on]="i === 0">{{ t }}</a> }<a class="chp sm"><i class="ti ti-user"></i>All executives</a></div>
      <div class="st4">@for (s of stats; track s.key) {
        <a class="sc t-{{ s.tone }}" [class.on]="s.key === tab()" (click)="nav.setQuery({ tab: s.key })"><sc-itile [icon]="s.icon" [tone]="s.tone" /><div><p>{{ s.label }}</p><b>{{ s.n }}</b></div></a>
      }</div>
      <div class="ttm"><i class="ti ti-clock-hour-4"></i><div><div style="font-weight:600">Total talk time</div><small>36 active · 7 visits fixed</small></div><b>01h:15m:11s</b></div>
      @if (tab() === 'missed') {
        <sc-sh title="Missed calls" [count]="1" />
        <div class="cd"><div class="row" (click)="nav.go('lead')"><sc-avatar name="Santhosh" /><div class="tx"><b>Santhosh</b><p>90439 •••47 · Mcube Incoming Call</p><small>Missed 06 Nov 2026, 1:28 PM · Kiran</small></div></div>
          <div style="display:flex;gap:8px;padding:0 14px 14px"><a class="btn sm pri f1"><i class="ti ti-phone"></i>Call back</a><a class="btn sm wa f1"><i class="ti ti-brand-whatsapp"></i>WhatsApp</a></div></div>
        <div class="cd p" style="margin-top:12px;display:flex;align-items:center;gap:10px"><sc-itile icon="refresh" tone="green" size="sm" /><div style="flex:1"><b>Re-connected today</b><small class="mut" style="display:block">Missed calls returned within 30 min</small></div><b style="font-size:20px">0</b></div>
      } @else {
        <sc-sh [title]="heading()"><a><i class="ti ti-download" style="font-size:15px"></i>Export</a></sc-sh>
        <div class="cd">@for (c of list(); track c[0]) {
          <div class="row" style="display:block" (click)="nav.go('lead')"><div style="display:flex;align-items:center;gap:12px"><sc-avatar [name]="c[0]" size="sm" />
            <div class="tx" style="flex:1;min-width:0"><b>{{ c[0] }}</b><small><i class="ti ti-{{ c[4] === 'in' ? 'phone-incoming' : 'phone-outgoing' }}" style="font-size:13px;vertical-align:-2px" [style.color]="c[5] ? 'var(--green)' : 'var(--red)'"></i> {{ c[1] }} · {{ c[2] }}</small></div>
            <div class="rt"><sc-pill [tone]="c[5] ? 'green' : 'red'">{{ c[5] ? c[3] : 'Not connected' }}</sc-pill><small>06 Nov 2026</small></div></div>
            @if (c[5]) {
              <div class="rec"><span class="pl"><i class="ti ti-player-play-filled"></i></span><span class="trk"><i [style.width.%]="c[6] > 60 ? 35 : 0"></i></span><small>0:{{ played(c) }} / {{ total(c[6]) }}</small><i class="ti ti-volume"></i></div>
            }</div>
        }</div>
      }
    </div></main>
  </div>`,
})
export class CallsPage {
  nav = inject(NavService);
  ranges = CALL_RANGES; stats = CALL_STATS;
  tab = toSignal(inject(ActivatedRoute).queryParamMap.pipe(map(p => p.get('tab') || 'all')), { initialValue: 'all' });
  heading = computed(() => (this.tab() === 'connected' ? 'Connected calls' : this.tab() === 'nc' ? 'Not connected' : 'All calls'));
  list = computed<CallRow[]>(() => {
    if (this.tab() === 'connected') return CALLS.filter(c => c[5]).concat(CALLS_EXTRA_CONNECTED);
    if (this.tab() === 'nc') return CALLS.filter(c => !c[5]).concat(CALLS_EXTRA_NC);
    return CALLS;
  });
  played(c: CallRow) { return String(Math.round(c[6] * (c[6] > 60 ? 35 : 0) / 100)).padStart(2, '0'); }
  total(len: number) { return len >= 60 ? Math.floor(len / 60) + ':' + String(len % 60).padStart(2, '0') : '0:' + String(len).padStart(2, '0'); }
}
