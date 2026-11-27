import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { AppBarComponent } from '../../shared/appbar.component';
import { AvatarComponent, PillComponent, SegComponent } from '../../shared/kit';
import { LeadHistoryComponent, CallHistoryComponent } from './lead-history.component';
import { LEAD_ASSIGN, LEAD_EXECS, LEAD_REQUIREMENT, LEAD_STEPS, LEAD_TABS_DETAIL } from '../../data/leads.data';
import { NavService } from '../../core/nav.service';
import { SheetService } from '../../core/sheet.service';

@Component({
  selector: 'page-lead',
  standalone: true,
  imports: [AppBarComponent, AvatarComponent, PillComponent, SegComponent, LeadHistoryComponent, CallHistoryComponent],
  host: { class: 'ion-page' },
  template: `<div class="sc-page">
    <sc-appbar title="Lead details" sub="Lead #SC-20418"><a class="ib"><i class="ti ti-pencil"></i></a><a class="ib"><i class="ti ti-dots-vertical"></i></a></sc-appbar>
    <main class="view"><div class="pg">
      <div class="hc"><span class="ai"><sc-pill tone="violet" icon="sparkles">AI qualified</sc-pill></span><sc-avatar name="Rahul Sharma" size="lg" />
        <h2>Rahul Sharma</h2><div class="ph"><i class="ti ti-phone"></i>98765 •••10<span class="mut">·</span><i class="ti ti-mail"></i>rahul.s•••&#64;gmail.com</div>
        <div class="acts"><a (click)="nav.go('calls')"><span style="background:var(--blue-50);color:var(--blue)"><i class="ti ti-phone"></i></span>Call</a><a (click)="nav.go('chat')"><span style="background:var(--green-50);color:var(--wa)"><i class="ti ti-brand-whatsapp"></i></span>WhatsApp</a><a><span style="background:var(--teal-50);color:var(--teal-d)"><i class="ti ti-share"></i></span>Share</a><a><span style="background:var(--amber-50);color:var(--amber-d)"><i class="ti ti-git-merge"></i></span>Merge</a></div></div>
      <div class="srcbar"><i class="ti ti-brand-instagram"></i><span>Lead source: <b>GR Meta - ig</b></span><small>11 Jul 2026, 3:49 AM</small></div>
      <div style="margin:14px 0"><sc-seg [items]="tabs" [active]="tab()" (pick)="nav.setQuery({ tab: $event, f: 'all' })" /></div>
      @switch (tab()) {
        @case ('activity') { <sc-lead-history [filter]="f()" (pick)="nav.setQuery({ f: $event })" /> }
        @case ('calls') { <sc-call-history [filter]="f()" (pick)="nav.setQuery({ f: $event })" /> }
        @default {
          <div class="cd mb2"><div class="cdh"><h3>Stage</h3><span class="sp"></span><sc-pill tone="violet">USV Fix</sc-pill><a class="lk" style="margin-left:8px" (click)="sheets.open('update')"><i class="ti ti-pencil"></i>Change</a></div>
            <div class="step">@for (s of steps; track s.label; let i = $index) {
              <div [class]="s.state">@if (s.state === 'dn') { <span><i class="ti ti-check"></i></span> } @else if (s.state === 'cu') { <span>{{ i + 1 }}</span> } @else { <span></span> }{{ s.label }}</div>
            }</div></div>
          <div class="cd mb2"><div class="cdh"><h3>Requirement</h3><span class="sp"></span><a class="lk"><i class="ti ti-pencil" style="font-size:15px"></i>Edit</a></div>
            <div class="fg" style="padding-top:2px">@for (r of req; track r[0]) { <div><label>{{ r[0] }}</label><b>{{ r[1] }}</b></div> }</div></div>
          <div class="cd mb2"><div class="cdh"><h3>Executive assignment</h3><span class="sp"></span><a class="lk"><i class="ti ti-arrows-exchange" style="font-size:15px"></i>Reassign</a></div>
            <div class="ex">@for (e of execs; track e.name) { <a [class.on]="e.on"><sc-avatar [name]="e.name" />{{ e.name }}@if (e.done) { <i class="ti ti-circle-check-filled"></i> }</a> }</div>
            <div class="asg">@for (a of assign; track a.label) { <div><label>{{ a.label }}</label><b [style]="a.style || ''">{{ a.value }}</b></div> }</div>
            <a class="cft"><i class="ti ti-building-estate"></i>Suggest new properties</a></div>
        }
      }
    </div></main>
    <div class="bbar"><a class="btn" (click)="nav.go('calls')" style="width:52px;padding:0"><i class="ti ti-phone" style="color:var(--blue)"></i></a><a class="btn" (click)="nav.go('chat')" style="width:52px;padding:0"><i class="ti ti-brand-whatsapp" style="color:var(--wa)"></i></a><a class="btn pri f1" (click)="sheets.open('update')"><i class="ti ti-refresh"></i>Update status</a></div>
  </div>`,
})
export class LeadPage {
  nav = inject(NavService);
  sheets = inject(SheetService);
  private q = inject(ActivatedRoute).queryParamMap;
  tab = toSignal(this.q.pipe(map(p => p.get('tab') || 'details')), { initialValue: 'details' });
  f = toSignal(this.q.pipe(map(p => p.get('f') || 'all')), { initialValue: 'all' });
  tabs = LEAD_TABS_DETAIL();
  steps = LEAD_STEPS; req = LEAD_REQUIREMENT; execs = LEAD_EXECS; assign = LEAD_ASSIGN;
}
