import { Component, computed, inject, signal } from '@angular/core';
import { NavService } from '../../core/nav.service';
import { SessionService } from '../../core/session.service';
import { AppBarComponent } from '../../shared/appbar.component';
import { KIT } from '../../shared/kit';
import { AUTOMATION } from '../../data/work.data';

@Component({
  selector: 'page-automation',
  standalone: true,
  imports: [AppBarComponent, ...KIT],
  host: { class: 'ion-page' },
  template: `<div class="sc-page">
    <sc-appbar title="Automation" [sub]="active() + ' of 7 rules active'"><a class="ib"><i class="ti ti-plus"></i></a></sc-appbar>
    <main class="view"><div class="pg auto">
      <div class="cd p mb2" style="display:flex;gap:12px;align-items:center"><sc-itile icon="bolt" tone="blue" />
        <div style="flex:1;min-width:0"><b style="display:block">1,204 actions this week</b><small class="mut nw" style="font-size:11.5px">Saved about 18 hours of manual work</small></div></div>
      <div class="cd">
        @for (a of rules; track a.title; let i = $index) {
          <div class="ar"><sc-itile [icon]="a.icon" [tone]="a.tone" size="sm" />
            <div class="tx"><b>{{ a.title }}</b><p>{{ a.desc }}</p>
              <div class="tg"><span class="t-gray">{{ a.from }}</span><i class="ti ti-arrow-right"></i><span [class]="'t-' + a.tone">{{ a.to }}</span></div></div>
            <span class="toggle" [class.on]="on()[i]" (click)="flip(i)"></span></div>
        }
      </div>
    </div></main>
  </div>`,
})
export class AutomationPage {
  constructor() { if (!inject(SessionService).isLeader()) inject(NavService).tab('more'); }
  rules = AUTOMATION;
  on = signal(AUTOMATION.map(a => a.on));
  active = computed(() => this.on().filter(Boolean).length);
  flip(i: number) { this.on.update(s => s.map((v, k) => (k === i ? !v : v))); }
}
