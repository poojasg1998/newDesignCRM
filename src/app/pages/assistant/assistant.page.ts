import { Component, ElementRef, ViewChild, computed, inject, signal } from '@angular/core';
import { NavService } from '../../core/nav.service';
import { SessionService } from '../../core/session.service';
import { AuthService } from '../../core/auth.service';
import { LeadsStore } from '../../core/leads.store';
import { crmBrain } from '../../core/crm-brain';
import { AiAnswerComponent } from '../../shared/ai-answer.component';
import { AiBlock } from '../../data/assistant.data';

type Msg = { k: 'user'; text: string } | { k: 'bot'; blocks: AiBlock[] } | { k: 'typing' };

/** Kept at module level so the conversation survives leaving and re-entering the page (like the prototype). */
const MSGS = signal<Msg[]>([]);

@Component({
  selector: 'page-assistant',
  standalone: true,
  imports: [AiAnswerComponent],
  host: { class: 'ion-page', style: 'background:#0A1429' },
  template: `<div class="sc-page navy-top" style="background:#0A1429">
    <main class="view" #view style="background:#0A1429">
      <div class="aiscr aidk">
        <header class="aihd">
          <a class="aigb" (click)="nav.back()"><i class="ti ti-arrow-left"></i></a>
          <span class="aiorb"><i class="ti ti-sparkles"></i></span>
          <div class="tt"><b>Assistant</b><small class="aion">Online · {{ session.isLeader() ? 'Team leader' : 'Sales executive' }} view</small></div>
          <a class="aigb" (click)="reset()"><i class="ti ti-edit"></i></a>
        </header>
        <div class="aim" #aim>
          @if (!msgs().length) {
            <div class="aiw"><span class="lg"><i class="ti ti-sparkles"></i></span><h4>Hi {{ session.name() }}, how can I help?</h4><p>Ask in plain words how anything in this CRM works, or about your own leads. I only talk about the features your login has.</p></div>
            @for (g of brain().groups(); track g.g) {
              <p class="aig">{{ g.g }}@if (g.sub) { <span>{{ g.sub }}</span> }</p>
              <div class="aicd">@for (x of g.items; track x.id) { <div class="air ais" (click)="send(x.id)"><i class="ti ti-{{ x.ic }}"></i><div><b>{{ x.q }}</b></div><i class="ti ti-chevron-right"></i></div> }</div>
            }
            <div class="airu"><p><i class="ti ti-lock"></i>Shows only what your login is allowed to see{{ session.isLeader() ? '' : ' (your own leads)' }}.</p><p><i class="ti ti-shield-check"></i>Changes nothing until you press Confirm.</p><p><i class="ti ti-mask"></i>Phone numbers stay hidden, the same as in the CRM.</p></div>
          } @else {
            @for (m of msgs(); track $index) {
              @switch (m.k) {
                @case ('user') { <div class="aiu">{{ m.text }}</div> }
                @case ('bot') { <div class="aia"><span class="av"><i class="ti ti-sparkles"></i></span><div class="bd"><sc-ai-answer [blocks]="m.blocks" (ask)="send($event)" /></div></div> }
                @case ('typing') { <div class="aia"><span class="av"><i class="ti ti-sparkles"></i></span><div class="bd"><span class="aity"><i></i><i></i><i></i></span></div></div> }
              }
            }
          }
        </div>
      </div>
    </main>
    <div class="aif aidk">
      @if (msgs().length) { <div class="aiqs">@for (c of brain().chips(); track c.id) { <span class="aich" (click)="send(c.id)">{{ c.label }}</span> }</div> }
      <div class="aii"><input #q placeholder="Ask how to add a lead, close a deal..." autocomplete="off" (keydown.enter)="send(q.value); q.value = ''"><span class="mic"><i class="ti ti-microphone"></i></span><span class="snd" (click)="send(q.value); q.value = ''"><i class="ti ti-send"></i></span></div>
    </div>
  </div>`,
})
export class AssistantPage {
  nav = inject(NavService);
  session = inject(SessionService);
  msgs = MSGS;
  private auth = inject(AuthService);
  private store = inject(LeadsStore);
  /** answers come from the built-in CRM guide and from the user's own leads */
  brain = computed(() => crmBrain({ auth: this.auth, session: this.session, store: this.store }));
  @ViewChild('view') view!: ElementRef<HTMLElement>;
  private busy = false;

  reset() { this.msgs.set([]); }

  send(x: string) {
    const b = this.brain(), text = b.q(x).trim();
    if (!text || this.busy) return;
    this.busy = true;
    this.msgs.update(m => [...m, { k: 'user', text }, { k: 'typing' }]);
    this.toBottom();
    setTimeout(() => {
      this.msgs.update(m => m.map(e => (e.k === 'typing' ? { k: 'bot', blocks: b.answer(x) } : e)));
      this.busy = false;
      setTimeout(() => {
        const us = this.view?.nativeElement.querySelectorAll<HTMLElement>('.aiu');
        if (us?.length) this.view.nativeElement.scrollTop = us[us.length - 1].offsetTop - 72;
      });
    }, 650);
  }

  private toBottom() { setTimeout(() => { const v = this.view?.nativeElement; if (v) v.scrollTop = v.scrollHeight; }); }
}
