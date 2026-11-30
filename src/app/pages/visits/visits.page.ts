import { Component, computed, inject } from '@angular/core';
import { AuthService } from '../../core/auth.service';
import { SheetService } from '../../core/sheet.service';
import { NgTemplateOutlet } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { AppBarComponent } from '../../shared/appbar.component';
import { KIT } from '../../shared/kit';
import { NavService } from '../../core/nav.service';
import { SRC } from '../../core/ui';
import { VISITS, VISIT_PLAN, VISIT_STATUS_TONE, VISIT_TYPE_TONE, VisitRow, WA_VISITS } from '../../data/followups.data';

@Component({
  selector: 'page-visits',
  standalone: true,
  imports: [AppBarComponent, NgTemplateOutlet, ...KIT],
  host: { class: 'ion-page' },
  template: `
<ng-template #vc let-v let-date="date">
  <div class="dc" (click)="nav.go('lead')">
    <div class="tp">
      <sc-avatar [name]="v[1]" />
      <div class="tx"><b>{{ v[1] }}</b><p><i class="ti ti-building" style="font-size:13px;vertical-align:-2px"></i> {{ v[2] }}</p>
        <div class="src"><i class="ti ti-{{ srcOf(v[5])[0] }}" [style.color]="srcOf(v[5])[1]"></i><span class="ell">{{ v[5] }}</span></div></div>
      <div style="display:flex;flex-direction:column;align-items:flex-end;gap:6px">
        <sc-pill [tone]="typeTone[v[3]]">{{ v[3] + (v[6] === 'Done' ? ' Done' : ' Fix') }}</sc-pill>
        <sc-pill [tone]="statusTone[v[6]]">{{ v[6] }}</sc-pill>
      </div>
    </div>
    <div class="gd">
      <div><label>{{ date ? 'Date' : 'Time' }}</label><b>{{ date || v[0] }}</b></div>
      <div><label>{{ date ? 'Time' : 'Assignee' }}</label><b>{{ date ? v[0] : v[4] }}</b></div>
      <div><label>{{ date ? 'Assignee' : 'Remarks' }}</label><b>{{ date ? v[4] : 'With family' }}</b></div>
    </div>
    <div class="ft">
      <div class="nx"><i class="ti ti-message-2" style="color:var(--ink3)"></i><span>{{ date ? 'No remarks' : 'Pickup from Bellandur' }}</span></div>
      <a class="rb c sm" (click)="$event.stopPropagation(); nav.call()"><i class="ti ti-phone"></i></a>
      <a class="btn sm soft" (click)="$event.stopPropagation()"><i class="ti ti-navigation"></i>Directions</a>
    </div>
  </div>
</ng-template>
<div class="sc-page">
  <sc-appbar title="Site visits" sub="Visits and visit plans" from="visits"><a class="ib"><i class="ti ti-map-2"></i></a></sc-appbar>
  <main class="view"><div class="pg">
    <sc-seg [items]="tabs" [active]="tab()" (pick)="nav.setQuery({ tab: $event, type: '' })" />
    <div style="height:12px"></div>

    @if (tab() === 'today') {
      <div class="st4 mb2" style="grid-template-columns:repeat(3,1fr)">
        <div class="sc t-violet" style="flex-direction:column;align-items:flex-start;gap:2px"><p>Scheduled</p><b>7</b></div>
        <div class="sc t-green" style="flex-direction:column;align-items:flex-start;gap:2px"><p>Done</p><b>1</b></div>
        <div class="sc t-amber" style="flex-direction:column;align-items:flex-start;gap:2px"><p>Pending</p><b>6</b></div>
      </div>
      @for (v of visits; track $index) { <ng-container *ngTemplateOutlet="vc; context: { $implicit: v, date: '' }" /> }
    }

    @if (plan(); as pl) {
      <sc-chips [items]="typeChips()" [active]="type()" (pick)="nav.setQuery({ type: $event })" />
      <div style="display:flex;align-items:center;gap:8px;margin:12px 2px 10px;font-size:12px;color:var(--ink2);white-space:nowrap">
        <i class="ti ti-calendar" style="font-size:15px"></i>{{ pl.range }}<span class="sp"></span><a class="lk">{{ pl.last }}</a>
      </div>
      @if (type() === 'fn' && pl.cnt['fn'] === 0) {
        <div class="cd p" style="text-align:center;padding:26px 14px">
          <sc-itile icon="calendar-off" tone="gray" /><b style="display:block;margin-top:8px">No FN visits planned this weekend</b>
          <small class="mut">Fix a final negotiation from a lead&#39;s Update status.</small>
          <div style="margin-top:12px"><a class="btn sm pri" (click)="sheets.open('update')"><i class="ti ti-plus"></i>Schedule FN</a></div>
        </div>
      } @else {
        @for (v of planRows(); track $index) { <ng-container *ngTemplateOutlet="vc; context: { $implicit: v, date: pl.dates[$index % 5] }" /> }
      }
    }

    @if (tab() === 'whatsapp') {
      <div class="cd p mb2" style="display:flex;align-items:center;gap:12px;background:var(--green-50);border-color:#ABEFC6">
        <sc-itile icon="brand-whatsapp" tone="green" />
        <div style="flex:1;min-width:0"><b style="display:block;white-space:nowrap">9 visits fixed over WhatsApp</b><small class="sec nw" style="font-size:11.5px">Auto-confirmed from chat replies</small></div>
      </div>
      @for (w of wa; track w[0]) {
        <div class="dc" (click)="auth.can('m_whatsapp') && nav.go('chat')">
          <div class="tp"><sc-avatar [name]="w[0]" />
            <div class="tx"><b>{{ w[0] }}</b><p><i class="ti ti-building" style="font-size:13px;vertical-align:-2px"></i> {{ w[1] }}</p>
              <p class="mut" style="font-size:11.5px"><i class="ti ti-message-circle" style="font-size:13px;vertical-align:-2px;color:var(--wa)"></i> {{ w[4] }}</p></div>
            <sc-pill tone="violet">USV Fix</sc-pill>
          </div>
          <div class="ft">
            <div class="nx"><i class="ti ti-calendar" style="color:var(--blue)"></i><b>{{ w[2] }}</b><span>· {{ w[3] }}</span></div>
            @if (auth.can('m_whatsapp')) { <a class="rb w sm" (click)="$event.stopPropagation(); nav.go('chat')"><i class="ti ti-brand-whatsapp"></i></a> }
            <a class="btn sm soft" (click)="$event.stopPropagation()"><i class="ti ti-navigation"></i>Directions</a>
          </div>
        </div>
      }
    }
  </div></main>
</div>`,
})
export class VisitsPage {
  nav = inject(NavService);
  auth = inject(AuthService);
  sheets = inject(SheetService);
  visits = VISITS; wa = WA_VISITS; typeTone = VISIT_TYPE_TONE; statusTone = VISIT_STATUS_TONE;
  tabs: [string, string, number?][] = [['today', 'Today', 7], ['weekend', 'Weekend'], ['weekday', 'Weekday'], ['whatsapp', 'WhatsApp']];
  private q = toSignal(inject(ActivatedRoute).queryParamMap.pipe(map(p => ({ tab: p.get('tab') || 'today', type: p.get('type') || 'usv' }))), { initialValue: { tab: 'today', type: 'usv' } });
  tab = computed(() => this.q().tab);
  type = computed(() => this.q().type || 'usv');
  plan = computed(() => (this.tab() === 'weekend' ? VISIT_PLAN.weekend : this.tab() === 'weekday' ? VISIT_PLAN.weekday : null));
  typeChips = computed((): [string, string, number][] => { const c = this.plan()?.cnt || {}; return [['usv', 'USV', c['usv']], ['rsv', 'RSV', c['rsv']], ['fn', 'FN', c['fn']]]; });
  planRows = computed((): VisitRow[] => {
    const t = this.type();
    const list = VISITS.filter(v => v[3].toLowerCase() === t);
    const src = list.length ? list : VISITS.slice(0, 2).map(v => [v[0], v[1], v[2], t.toUpperCase(), v[4], v[5], v[6]] as VisitRow);
    return src.map(v => [v[0], v[1], v[2], v[3], v[4], v[5], 'Confirmed'] as VisitRow);
  });
  srcOf(s: string) { return SRC[s] || ['world', '#475467']; }
}
