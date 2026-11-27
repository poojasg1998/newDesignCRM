import { Component, computed, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { AppBarComponent } from '../../shared/appbar.component';
import { KIT } from '../../shared/kit';
import { NavService } from '../../core/nav.service';
import { SessionService } from '../../core/session.service';
import { TONE } from '../../core/ui';
import {
  ACT, AUD, AUDIT_FILTERS, AUDIT_TILES_EXEC, AUDIT_TILES_LEADER, ERR, ERR_TILES_EXEC, ERR_TILES_LEADER, ERR_TONE, SEV_TONE,
} from '../../data/logs.data';

@Component({
  selector: 'page-logs',
  standalone: true,
  imports: [AppBarComponent, ...KIT],
  host: { class: 'ion-page' },
  template: `<div class="sc-page">
    <sc-appbar title="Logs" [sub]="session.isLeader() ? 'Everyone in your team' : 'Only your own activity'">
      <a class="ib"><i class="ti ti-calendar"></i></a><a class="ib"><i class="ti ti-adjustments-horizontal"></i></a>
    </sc-appbar>
    <main class="view"><div class="pg">
      <sc-seg [items]="tabs()" [active]="tab()" (pick)="nav.setQuery({ tab: $event })" />
      <div class="chips" style="margin:12px -16px">
        @for (t of ranges; track t; let i = $index) { <a class="chp sm" [class.on]="i === (tab() === 'audit' ? 0 : 2)">{{ t }}</a> }
      </div>

      @if (tab() === 'audit') {
        <div class="tg2 mb2">
          @for (t of auditTiles(); track t[3]) { <div class="tcd" [style.background]="tone(t[1])[0]" [style.color]="tone(t[1])[1]"><span class="ti2"><i class="ti ti-{{ t[0] }}"></i></span><b>{{ t[2] }}</b><p>{{ t[3] }}</p><small>{{ t[4] }}</small></div> }
        </div>
        <sc-chips [items]="filters" [active]="f()" (pick)="nav.setQuery({ tab: 'audit', f: $event })" />
        <div class="grp" style="margin-top:14px">Today · 6 Nov 2026</div>
        @for (r of auditRows(); track $index) {
          <div class="lgr">
            <div class="t1"><sc-avatar [name]="r.user" size="sm" /><div style="min-width:0"><b>{{ r.user }}</b><div><span class="pill" [class]="'pill t-' + (r.role === 'Executive' ? 'blue' : r.role === 'Auto' ? 'gray' : 'violet')" style="font-size:10px;padding:1px 7px">{{ r.role }}</span></div></div><small>{{ r.time }}</small></div>
            <div class="t2"><sc-pill [tone]="ACT[r.act].tone" [icon]="ACT[r.act].icon">{{ ACT[r.act].label }}</sc-pill>@if (r.lead) { <span class="ldn">{{ r.lead }}</span> }</div>
            <div class="t2">
              @if (r.from) { <span class="pill old">{{ r.from }}</span><i class="ti ti-arrow-right" style="color:var(--ink3)"></i><span class="pill t-blue">{{ r.to }}</span> } @else { <span class="sec">{{ r.note }}</span> }
            </div>
            <div class="t3"><span class="pill" [class]="'pill t-' + (r.mode === 'Manual' ? 'orange' : r.mode === 'Auto' ? 'violet' : 'gray')">{{ r.mode }}</span><span class="pill t-gray"><i class="ti ti-{{ r.via === 'App' ? 'device-mobile' : r.via === 'Web' ? 'device-desktop' : 'database' }}"></i>{{ r.via }}</span></div>
          </div>
        } @empty {
          <div class="cd p" style="text-align:center;padding:24px 14px"><sc-itile icon="file-text" tone="gray" /><b style="display:block;margin-top:8px">No activity for this filter</b></div>
        }
      } @else {
        <div class="tg2 mb2">
          @for (t of errTiles(); track t[3]) { <div class="tcd" [style.background]="tone(t[1])[0]" [style.color]="tone(t[1])[1]"><span class="ti2"><i class="ti ti-{{ t[0] }}"></i></span><b>{{ t[2] }}</b><p>{{ t[3] }}</p><small>{{ t[4] }}</small></div> }
        </div>
        <div class="chips">@for (t of errChips; track t; let i = $index) { <a class="chp sm" [class.on]="i === 0">{{ t }}</a> }</div>
        <div class="grp" style="margin-top:14px">Today · 6 Nov 2026</div>
        @for (r of errRows(); track $index) {
          <div class="lgr">
            <div class="t1"><sc-pill [tone]="SEV[r.sev]">{{ cap(r.sev) }}</sc-pill><sc-pill [tone]="ERRT[r.state]">{{ cap(r.state) }}</sc-pill><small>{{ r.time }}</small></div>
            <b class="et">{{ r.title }}</b>
            @if (session.isLeader()) { <p class="ed">{{ r.code }}</p> } @else { <p class="ed" style="font-family:inherit;color:var(--ink2)"><i class="ti ti-info-circle" style="font-size:14px;vertical-align:-2px"></i> {{ r.hint }}</p> }
            <div class="t3">
              @if (session.isLeader()) { <span class="pill t-gray"><i class="ti ti-user"></i>{{ r.user }}</span> }
              <span class="pill t-gray"><i class="ti ti-{{ r.device.includes('Web') ? 'device-desktop' : 'device-mobile' }}"></i>{{ r.device }}</span>
            </div>
            @if (session.isLeader() && r.state !== 'resolved') {
              <div class="sbt" style="margin-top:10px"><a class="btn sm f1">Ignore</a><a class="btn sm pri f1"><i class="ti ti-check"></i>Resolve</a></div>
            }
          </div>
        }
      }
    </div></main>
  </div>`,
})
export class LogsPage {
  session = inject(SessionService);
  nav = inject(NavService);
  private q = toSignal(inject(ActivatedRoute).queryParamMap, { requireSync: false });
  tab = computed(() => this.q()?.get('tab') || 'audit');
  f = computed(() => this.q()?.get('f') || 'all');

  ACT = ACT; SEV = SEV_TONE; ERRT = ERR_TONE;
  filters = AUDIT_FILTERS;
  ranges = ['Today', 'Yesterday', 'Last 7 days', 'Custom'];
  errChips = ['Open', 'All', 'Critical', 'High', 'Resolved'];
  tone = (t: keyof typeof TONE) => TONE[t];
  cap = (s: string) => s[0].toUpperCase() + s.slice(1);

  tabs = computed<[string, string, (string | number)?, boolean?][]>(() => [['audit', 'Audit logs'], ['errors', 'Error logs', this.session.isLeader() ? 12 : 2, true]]);
  auditTiles = computed(() => (this.session.isLeader() ? AUDIT_TILES_LEADER : AUDIT_TILES_EXEC));
  errTiles = computed(() => (this.session.isLeader() ? ERR_TILES_LEADER : ERR_TILES_EXEC));
  auditRows = computed(() => (this.session.isLeader() ? AUD : AUD.filter(r => r.user === this.session.name())).filter(r => this.f() === 'all' || r.act === this.f()));
  errRows = computed(() => (this.session.isLeader() ? ERR : ERR.filter(r => r.user === this.session.name())));
}
