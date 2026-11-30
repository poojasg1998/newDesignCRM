import { NgTemplateOutlet } from '@angular/common';
import { Component, Input, OnInit, computed, inject, signal } from '@angular/core';
import { LeadsStore } from '../../core/leads.store';
import { LeadRow } from '../../data/mock';
import { SheetService } from '../../core/sheet.service';
import { ST_LIST, StatusService } from '../../core/status.service';
import { KIT } from '../../shared/kit';
import { TimerCardComponent } from '../../shared/timer-card.component';

const TECH = ['No internet', 'System problem', 'Power cut', 'Phone or SIM', 'Website not opening'];
const OTHER = ['Team meeting', 'Training', 'Office work', 'Site work'];

/** One sheet, five steps (status / statusmeeting / statusother / statustech / statusrun) chosen by data.step. */
@Component({
  selector: 'sheet-status',
  standalone: true,
  imports: [...KIT, TimerCardComponent, NgTemplateOutlet],
  template: `
  @switch (step()) {
    @case ('statusmeeting') {
      <ng-container *ngTemplateOutlet="head; context: { t: 'Meeting', s: 'Pick the lead you are meeting', b: 'status' }" />
      <div class="srch"><i class="ti ti-search"></i><input type="text" placeholder="Search lead name or number" [value]="query()" (input)="query.set($any($event.target).value)" style="border:0;outline:0;background:transparent;font:inherit;color:var(--ink);flex:1;min-width:0;height:100%" /></div>
      @if (visits().length) {
        <div class="lbl">Today's visits</div>
        <div class="stl">@for (l of visits(); track l[10] ?? l[0]) {
          <a [class.on]="pick() === l[0]" (click)="pick.set(l[0])"><sc-avatar [name]="l[0]" size="sm" /><div class="tx"><b>{{ l[0] }}</b><small>{{ l[5] }} · {{ l[6].replace('Today, ', '') }} · {{ l[3] }}</small></div><i class="ti ti-circle-check"></i></a> }</div>
      }
      @if (others().length) {
        <div class="lbl">{{ visits().length ? 'Other leads' : 'Your leads' }}</div>
        <div class="stl">@for (l of others(); track l[10] ?? l[0]) {
          <a [class.on]="pick() === l[0]" (click)="pick.set(l[0])"><sc-avatar [name]="l[0]" size="sm" /><div class="tx"><b>{{ l[0] }}</b><small>{{ l[5] === 'Fresh' ? 'New lead' : l[5] }} · {{ l[3] }}</small></div><i class="ti ti-circle-check"></i></a> }</div>
      }
      @if (!visits().length && !others().length) {
        <div class="plem" style="padding:22px 10px"><i class="ti ti-users"></i><b>{{ query() ? 'No matching leads' : 'No leads yet' }}</b>{{ query() ? 'Try another name or number.' : 'You can still start a meeting without picking a lead.' }}</div>
      }
      <div class="sbt"><a class="btn f1" (click)="sheets.close()">Cancel</a><a class="btn pri f1" (click)="st.start('meeting', pick() ? 'With ' + pick() : '')">Start meeting</a></div>
    }
    @case ('statusother') {
      <ng-container *ngTemplateOutlet="head; context: { t: 'Other work', s: 'Add a short reason', b: 'status' }" />
      <input class="inp stin" maxlength="60" placeholder="For example: team meeting, training" [value]="note()" (input)="note.set($any($event.target).value)">
      <div class="wr" style="margin-top:10px">@for (t of other; track t) { <a class="oc" (click)="note.set(t)">{{ t }}</a> }</div>
      <div class="sbt"><a class="btn f1" (click)="sheets.close()">Cancel</a><a class="btn pri f1" (click)="st.start('other', note().trim() || 'Other work')">Start</a></div>
    }
    @case ('statustech') {
      <ng-container *ngTemplateOutlet="head; context: { t: 'Technical issue', s: 'What is the problem?', b: 'status' }" />
      <div class="str">@for (t of tech; track t) { <a [class.on]="pick() === t" (click)="pick.set(t)"><span class="rd"></span>{{ t }}</a> }</div>
      <div class="sbt"><a class="btn f1" (click)="sheets.close()">Cancel</a><a class="btn pri f1" (click)="st.start('tech', pick())">Start</a></div>
    }
    @case ('statusrun') {
      @if (st.def(); as c) {
        <ng-container *ngTemplateOutlet="head; context: { t: c.l, s: 'Your status right now', b: '' }" />
        <sc-timer-card />
      } @else { <ng-container *ngTemplateOutlet="list" /> }
    }
    @default { <ng-container *ngTemplateOutlet="list" /> }
  }

  <ng-template #list>
    <ng-container *ngTemplateOutlet="head; context: { t: 'I am going for', s: 'Your status also shows on the web', b: '' }" />
    <div class="sto">@for (c of all; track c.k) {
      <a (click)="choose(c.k, c.next)"><sc-itile [icon]="c.i" [tone]="c.t" size="sm" /><div class="tx"><b>{{ c.l }}</b><small>{{ c.s }}</small></div>@if (c.next) { <i class="ti ti-chevron-right"></i> }</a> }</div>
  </ng-template>

  <ng-template #head let-t="t" let-s="s" let-b="b">
    <div class="grab"></div><div class="shd">@if (b) { <a class="ib bg" (click)="go(b)"><i class="ti ti-arrow-left"></i></a> }<div style="flex:1;min-width:0"><h3>{{ t }}</h3>@if (s) { <small>{{ s }}</small> }</div><a class="ib bg" (click)="sheets.close()"><i class="ti ti-x"></i></a></div>
  </ng-template>`,
})
export class StatusSheet implements OnInit {
  @Input() data: any = {};
  st = inject(StatusService);
  sheets = inject(SheetService);
  step = signal('status');
  pick = signal('');
  note = signal('');
  private store = inject(LeadsStore);
  query = signal('');
  /** the leads of this person only (an executive sees their own), filtered by the search box */
  private found = computed<LeadRow[]>(() => {
    const q = this.query().trim().toLowerCase();
    return this.store.leads().filter(l => !q || l[0].toLowerCase().includes(q) || l[1].toLowerCase().replace(/s/g, '').includes(q.replace(/s/g, '')));
  });
  /** leads with a site visit due today */
  visits = computed(() => this.found().filter(l => ['USV Fix', 'RSV Fix', 'FN Fix'].includes(l[5]) && l[6].startsWith('Today')));
  others = computed(() => this.found().filter(l => !this.visits().includes(l)).slice(0, 20));
  tech = TECH; other = OTHER; all = ST_LIST;

  ngOnInit() { this.go(this.data?.step || 'status'); }
  go(step: string) {
    this.step.set(step);
    this.pick.set(step === 'statustech' ? TECH[0] : '');
    this.query.set('');
    this.note.set('');
  }
  choose(k: string, next?: string) { next ? this.go(next) : this.st.start(k); }
}

