import { Component, computed, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { AppBarComponent } from '../../shared/appbar.component';
import { ChipsComponent } from '../../shared/kit';
import { LeadCardComponent } from '../../shared/lead-card.component';
import { LEADS, LeadRow } from '../../data/mock';
import { SRC } from '../../core/ui';
import { DUP_AGO, FEEDBACK_NOTES, JUNK_REASONS, LEAD_TABS, UNTOUCHED_MIN } from '../../data/leads.data';
import { NavService } from '../../core/nav.service';
import { SheetService } from '../../core/sheet.service';
import { SessionService } from '../../core/session.service';

interface Row { l: LeadRow; st: string; i: number }

@Component({
  selector: 'page-leads',
  standalone: true,
  imports: [AppBarComponent, ChipsComponent, LeadCardComponent],
  host: { class: 'ion-page' },
  styles: ['.sticky-sub{top:0}'],
  template: `<div class="sc-page">
    <sc-appbar [title]="'Leads'" [sub]="label()[2] + ' ' + label()[1].toLowerCase() + ' leads'" [back]="false">
      <a class="ib"><i class="ti ti-arrows-sort"></i></a><a class="ib" (click)="sheets.open('create')"><i class="ti ti-user-plus"></i></a>
    </sc-appbar>
    <main class="view">
      <div class="sticky-sub" style="padding-bottom:8px"><div class="srch"><i class="ti ti-search"></i><span>Search name, phone, project</span><a class="ib"><i class="ti ti-adjustments-horizontal"></i></a></div>
        <div style="margin-top:10px"><sc-chips [items]="tabs" [active]="tab()" (pick)="nav.setQuery({ tab: $event })" /></div></div>
      <div class="pg" style="padding-top:4px">
        <div style="display:flex;align-items:center;gap:8px;margin:0 2px 10px;color:var(--ink2);font-size:12px;white-space:nowrap"><i class="ti ti-building" style="font-size:15px"></i>All projects<span class="mut">·</span>All executives<span class="sp"></span>
          @if (tab() === 'feedback' && session.isLeader()) { <a class="lk" style="margin-right:12px" (click)="sheets.open('fbassign')">Assign</a> }
          <a class="lk">Bulk select</a></div>
        @for (r of rows(); track r.l[0] + r.i) {
          <sc-lead-card [lead]="r.l" [stage]="r.st">
            @if (tab() === 'duplicate') { <span tag class="tag t-orange">{{ r.i % 3 + 2 }} enquiries</span> }
            @if (hasNx()) {
              <span nx style="display:contents">
                @switch (tab()) {
                  @case ('duplicate') { <i class="ti ti-copy" style="color:var(--orange)"></i><span>Also from {{ otherSrc(r.i) }} · {{ dupAgo[r.i] }} ago</span> }
                  @case ('untouched') { <i class="ti ti-alert-circle" style="color:var(--red)"></i><span style="color:var(--red-d);font-weight:500">Assigned {{ untouchedMin[r.i] }} min ago · not called</span> }
                  @case ('nc') { <i class="ti ti-phone-off" style="color:var(--ink3)"></i><span>Not connected · <b>{{ r.i % 4 + 2 }} attempts</b>, last {{ r.i + 1 }}h ago</span> }
                  @case ('inactive') { <i class="ti ti-moon" style="color:var(--ink3)"></i><span>No activity for <b>{{ 14 + r.i * 3 }} days</b></span> }
                  @case ('junk') { <i class="ti ti-ban" style="color:var(--red)"></i><span>{{ junk[r.i] }} · marked by {{ r.l[8] }}</span> }
                  @case ('feedback') {
                    <span style="color:var(--amber);display:flex;gap:1px">@for (k of stars; track k) { <i class="ti ti-{{ k <= 5 - r.i % 3 ? 'star-filled' : 'star' }}" style="font-size:13px"></i> }</span><span>{{ fbNotes[r.i] }}</span>
                  }
                }
              </span>
            }
          </sc-lead-card>
        }
      </div>
    </main>
  </div>`,
})
export class LeadsPage {
  nav = inject(NavService);
  sheets = inject(SheetService);
  session = inject(SessionService);
  tabs = LEAD_TABS;
  junk = JUNK_REASONS; dupAgo = DUP_AGO; untouchedMin = UNTOUCHED_MIN; fbNotes = FEEDBACK_NOTES; stars = [1, 2, 3, 4, 5];
  tab = toSignal(inject(ActivatedRoute).queryParamMap.pipe(map(p => p.get('tab') || 'all')), { initialValue: 'all' });
  label = computed(() => LEAD_TABS.find(t => t[0] === this.tab()) || LEAD_TABS[0]);
  hasNx = computed(() => ['duplicate', 'untouched', 'nc', 'inactive', 'junk', 'feedback'].includes(this.tab()));
  otherSrc(i: number) { return Object.keys(SRC)[(i + 3) % 9]; }
  rows = computed<Row[]>(() => {
    const mk = (arr: LeadRow[], st = (l: LeadRow, _i: number) => ''): Row[] => arr.map((l, i) => ({ l, st: st(l, i), i }));
    switch (this.tab()) {
      case 'unique': return mk(LEADS.slice().reverse());
      case 'duplicate': return mk(LEADS.slice(0, 7));
      case 'untouched': return mk(LEADS.slice(0, 8), () => 'Fresh');
      case 'gfollowup': return mk(LEADS, () => 'G.Followup');
      case 'nc': return mk(LEADS.slice(0, 8), () => 'NC');
      case 'inactive': return mk(LEADS.slice(0, 8), () => 'Inactive');
      case 'junk': return mk(LEADS.slice(0, 6), () => 'Junk');
      case 'feedback': return mk(LEADS.slice(0, 7), (_l, i) => (i % 2 ? 'RSV Done' : 'USV Done'));
      default: return mk(LEADS);
    }
  });
}
