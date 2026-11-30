import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { AppBarComponent } from '../../shared/appbar.component';
import { ChipsComponent } from '../../shared/kit';
import { LeadCardComponent } from '../../shared/lead-card.component';
import { LeadRow } from '../../data/mock';
import { LeadsStore } from '../../core/leads.store';
import { AuthService } from '../../core/auth.service';
import { PIPELINE_STAGES } from '../../core/permissions';
import { NavService } from '../../core/nav.service';
import { SheetService } from '../../core/sheet.service';

/** Older links used these tab names; they map onto the new stage tabs. */
const ALIAS: Record<string, string> = { untouched: 'new', unique: 'all', gfollowup: 'st_followup', junk: 'st_junk' };

/** Leads list. Tabs are All, New and only the stages this account can use (Follow up, Interested, USV ...). Everything comes from the leads list. */
@Component({
  selector: 'page-leads',
  standalone: true,
  imports: [AppBarComponent, ChipsComponent, LeadCardComponent, FormsModule],
  host: { class: 'ion-page' },
  styles: ['.sticky-sub{top:0}.srch input{border:0;outline:0;background:transparent;font:inherit;color:var(--ink);flex:1;min-width:0;height:100%}.srch input::placeholder{color:var(--ink3)}'],
  template: `<div class="sc-page">
    <sc-appbar title="Leads" [sub]="label() === 'All' ? count() + (count() === 1 ? ' lead' : ' leads') : count() + ' in ' + label()" [back]="false">
      @if (auth.can('add_lead')) { <a class="ib" (click)="sheets.open('create')"><i class="ti ti-user-plus"></i></a> }
    </sc-appbar>
    <main class="view">
      <div class="sticky-sub" style="padding-bottom:8px"><div class="srch"><i class="ti ti-search"></i><input type="text" placeholder="Search name, phone, project" [ngModel]="q()" (ngModelChange)="q.set($event)" name="q" />
        @if (q()) { <a class="ib" (click)="q.set('')"><i class="ti ti-x"></i></a> }</div>
        <div style="margin-top:10px"><sc-chips [items]="tabs()" [active]="active()" (pick)="nav.setQuery({ tab: $event })" /></div></div>
      <div class="pg" style="padding-top:4px">
        @if (!rows().length) { <div class="plem"><i class="ti ti-users"></i><b>{{ q() ? 'No matching leads' : 'No leads yet' }}</b>@if (!q() && auth.can('add_lead')) { Tap the + button to add your first lead. } @else if (!q()) { Leads will appear here. }</div> }
        @for (l of rows(); track l[10] ?? l[0]) {
          <sc-lead-card [lead]="l">
            @if (active() === 'closing') {
              <span nx style="display:contents"><i class="ti ti-send" style="color:var(--amber)"></i><span style="color:var(--amber-d);font-weight:500">Closing request sent · waiting for admin</span></span>
            } @else if (active() === 'new') {
              <span nx style="display:contents"><i class="ti ti-alert-circle" style="color:var(--red)"></i><span style="color:var(--red-d);font-weight:500">Added {{ ago(l[13]) }} · not called</span></span>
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
  auth = inject(AuthService);
  store = inject(LeadsStore);
  q = signal('');

  tab = toSignal(inject(ActivatedRoute).queryParamMap.pipe(map(p => { const t = p.get('tab') || 'all'; return ALIAS[t] ?? t; })), { initialValue: 'all' });

  private rowsFor(tab: string): LeadRow[] {
    const all = this.store.leads();
    if (tab === 'all') return all;
    if (tab === 'closing') return all.filter(l => this.store.isClosing(l));
    if (tab === 'new') return all.filter(l => this.store.isUntouched(l));
    const p = PIPELINE_STAGES.find(x => x[0] === tab);
    return p ? all.filter(l => p[2].includes(l[5]) && !this.store.isClosing(l)) : all;
  }

  /** All, New, then one tab per stage this account can use; counts come from the leads list. */
  tabs = computed<[string, string, number][]>(() => {
    const t: [string, string, number][] = [['all', 'All', this.rowsFor('all').length], ['new', 'New', this.rowsFor('new').length]];
    if (this.auth.can('st_closed')) t.push(['closing', 'Closing', this.rowsFor('closing').length]);
    for (const p of PIPELINE_STAGES) if (this.auth.can(p[0])) t.push([p[0], p[1], this.rowsFor(p[0]).length]);
    return t;
  });
  /** a link to a stage this account does not have falls back to All */
  active = computed(() => (this.tabs().some(t => t[0] === this.tab()) ? this.tab() : 'all'));
  label = computed(() => this.tabs().find(t => t[0] === this.active())?.[1] ?? 'All');

  rows = computed(() => {
    const q = this.q().trim().toLowerCase();
    const list = this.rowsFor(this.active());
    return q ? list.filter(l => [l[0], l[1], l[3], l[8]].some(v => v.toLowerCase().includes(q))) : list;
  });
  count = computed(() => this.rows().length);

  /** "5 min ago", "2 h ago" from the time the lead was added */
  ago(ms?: number) {
    if (!ms) return 'earlier';
    const m = Math.max(0, Math.round((Date.now() - ms) / 60000));
    return m < 1 ? 'just now' : m < 60 ? m + ' min ago' : m < 1440 ? Math.floor(m / 60) + ' h ago' : Math.floor(m / 1440) + ' d ago';
  }
}
