import { Component, inject, signal, viewChild, ElementRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { KIT } from '../../shared/kit';
import { NavService } from '../../core/nav.service';
import { CHAT_MSGS, CHAT_QUICK, ChatMsg } from '../../data/work.data';
import { clock12 } from '../../core/ui';

@Component({
  selector: 'page-chat',
  standalone: true,
  imports: [FormsModule, ...KIT],
  host: { class: 'ion-page' },
  template: `<div class="sc-page">
    <header class="ab">
      <a class="ib" (click)="nav.back('chat')"><i class="ti ti-arrow-left"></i></a>
      <sc-avatar name="Rahul Sharma" size="sm"><span class="on-dot"></span></sc-avatar>
      <div class="tt" style="padding-left:4px;cursor:pointer" (click)="nav.go('lead')"><h1 style="font-size:16px">Rahul Sharma</h1><small>3 BHK · GR Samskruthi · online</small></div>
      <a class="ib" (click)="nav.call('Rahul Sharma')"><i class="ti ti-phone"></i></a><a class="ib"><i class="ti ti-dots-vertical"></i></a>
    </header>
    <main class="view" #scroller>
      <div class="chat">
        @for (m of msgs(); track $index) {
          @if (m.day) { <div class="day"><span>{{ m.day }}</span></div> }
          <div class="msg" [class.in]="m.dir === 'in'" [class.out]="m.dir === 'out'">
            @if (m.doc) { <div class="doc"><i class="ti ti-file-type-pdf"></i><div><b>{{ m.doc.name }}</b><span>{{ m.doc.meta }}</span></div></div> }
            @if (m.text) { {{ m.text }} }
            <small>{{ m.time }} @if (m.dir === 'out') { <i class="ti ti-checks"></i> }</small>
          </div>
        }
      </div>
    </main>
    <div class="cbar">
      @if (emojiOpen()) { <div style="display:grid;grid-template-columns:repeat(8,1fr);gap:2px;background:#fff;border-radius:14px;padding:8px;max-height:150px;overflow-y:auto">@for (e of emojis; track e) { <a style="font-size:22px;text-align:center;padding:4px 0;cursor:pointer" (click)="addEmoji(e)">{{ e }}</a> }</div> }
      <div class="qr">@for (q of quick; track q[1]) { <span (click)="draft = q[1]"><i class="ti ti-{{ q[0] }}" style="font-size:14px"></i>{{ q[1] }}</span> }</div>
      <div class="in">
        <div class="fld"><i class="ti ti-mood-smile" style="cursor:pointer" [style.color]="emojiOpen() ? 'var(--wa)' : ''" (click)="emojiOpen.set(!emojiOpen())"></i>
          <input style="flex:1;border:0;outline:0;background:transparent;font:inherit;min-width:0" placeholder="Type a message" [(ngModel)]="draft" (keyup.enter)="send()" />
          <i class="ti ti-paperclip" style="cursor:pointer" (click)="docInput.click()"></i><i class="ti ti-camera" style="cursor:pointer" (click)="camInput.click()"></i></div>
        <input #docInput type="file" hidden accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,image/*" (change)="attach($event, false)" />
        <input #camInput type="file" hidden accept="image/*" capture="environment" (change)="attach($event, true)" />
        <a class="snd" (click)="send()"><i class="ti" [class.ti-send]="draft.trim()" [class.ti-microphone]="!draft.trim()"></i></a>
      </div>
    </div>
  </div>`,
})
export class ChatPage {
  nav = inject(NavService);
  msgs = signal<ChatMsg[]>(CHAT_MSGS);
  quick = CHAT_QUICK;
  draft = '';
  emojiOpen = signal(false);
  emojis = ['😀','😃','😄','😁','😊','🙂','😉','😍','🥰','😘','😎','🤝','🙏','👍','👌','👏','🙌','💪','🎉','✨','🔥','❤️','😢','😮','🤔','😅','😂','🏠','🏡','🏢','📍','📞','📅','⏰','✅','❌','⭐','💰','🔑','📄'];
  scroller = viewChild<ElementRef<HTMLElement>>('scroller');

  addEmoji(e: string) { this.draft += e; }

  /** Static for now: shows the picked file as a sent message. Upload it to the API later. */
  attach(ev: Event, photo: boolean) {
    const input = ev.target as HTMLInputElement;
    const f = input.files?.[0];
    if (!f) return;
    const kb = f.size / 1024;
    const size = kb >= 1024 ? (kb / 1024).toFixed(1) + ' MB' : Math.round(kb) + ' KB';
    const kind = photo || f.type.startsWith('image/') ? 'Photo' : (f.name.split('.').pop() || 'file').toUpperCase();
    this.msgs.update(a => [...a, { dir: 'out', doc: { name: f.name, meta: size + ' · ' + kind }, time: clock12(Date.now()) } as ChatMsg]);
    input.value = '';
    setTimeout(() => { const el = this.scroller()?.nativeElement; if (el) el.scrollTop = el.scrollHeight; });
  }

  send() {
    const text = this.draft.trim();
    if (!text) return;
    this.msgs.update(a => [...a, { dir: 'out', text, time: clock12(Date.now()) }]);
    this.draft = '';
    setTimeout(() => { const el = this.scroller()?.nativeElement; if (el) el.scrollTop = el.scrollHeight; });
  }
}
