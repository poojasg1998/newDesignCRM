import { Component, inject, signal } from '@angular/core';
import { AppBarComponent } from '../../shared/appbar.component';
import { ADD_CONFIGS, ADD_SOURCES } from '../../data/leads.data';
import { NavService } from '../../core/nav.service';

@Component({
  selector: 'page-addlead',
  standalone: true,
  imports: [AppBarComponent],
  host: { class: 'ion-page' },
  template: `<div class="sc-page">
    <sc-appbar title="Add lead" sub="New enquiry" />
    <main class="view"><div class="pg frm">
      <div class="lbl">Full name</div><div class="inp"><i class="ti ti-user"></i>Deepak Raj</div>
      <div class="lbl">Mobile number</div><div class="inp"><b style="font-weight:600">+91</b><span class="mut">|</span>98450 •••67</div>
      <div class="lbl">Project</div><div class="inp"><i class="ti ti-building"></i>GR Swara<i class="ti ti-chevron-down"></i></div>
      <div class="lbl">Configuration</div>
      <div class="wr">@for (t of configs; track t) { <a class="oc" [class.on]="config() === t" (click)="config.set(t)">{{ t }}</a> }</div>
      <div class="lbl">Source</div>
      <div class="wr">@for (t of sources; track t) { <a class="oc" [class.on]="source() === t" (click)="source.set(t)">{{ t }}</a> }</div>
      <div class="g2"><div><div class="lbl">Budget</div><div class="inp">₹ 85 L – 1 Cr</div></div><div><div class="lbl">Assign to</div><div class="inp">Shantha<i class="ti ti-chevron-down"></i></div></div></div>
      <div class="lbl">Remarks</div><div class="ta ph">Add any notes about the enquiry</div>
      <div class="tgl"><div class="tx"><b>Send welcome WhatsApp</b><small>Brochure and location of GR Swara</small></div><span class="toggle" [class.on]="welcome()" (click)="welcome.set(!welcome())"></span></div>
    </div></main>
    <div class="bbar"><a class="btn f1" (click)="nav.back()">Cancel</a><a class="btn pri f1" (click)="nav.go('lead')"><i class="ti ti-check"></i>Save lead</a></div>
  </div>`,
})
export class AddleadPage {
  nav = inject(NavService);
  configs = ADD_CONFIGS; sources = ADD_SOURCES;
  config = signal('3 BHK'); source = signal('Walk-in'); welcome = signal(true);
}
