import { Component, ElementRef, EventEmitter, HostListener, Input, Output, inject, signal } from '@angular/core';

/**
 * Dropdown with a search box, styled like the other inputs.
 * <sc-select [options]="names" [value]="who" (valueChange)="who = $event" placeholder="Select executive" icon="user" />
 */
@Component({
  selector: 'sc-select',
  standalone: true,
  styles: [`
    :host{display:block;position:relative}
    .trg{cursor:pointer}
    .trg .v{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    .trg .v.ph{color:var(--ink3)}
    .trg .ti-chevron-down{transition:transform .15s}
    .trg.open{border-color:var(--blue);box-shadow:0 0 0 3px var(--blue-50)}
    .trg.open .ti-chevron-down{transform:rotate(180deg)}
    .pnl{position:absolute;left:0;right:0;top:calc(100% + 6px);z-index:60;background:var(--card,#fff);border:1px solid var(--line);border-radius:14px;box-shadow:0 12px 30px rgba(16,24,40,.16);overflow:hidden}
    .pnl.up{top:auto;bottom:calc(100% + 6px)}
    .sr{display:flex;align-items:center;gap:8px;padding:0 12px;height:42px;border-bottom:1px solid var(--line);color:var(--ink3)}
    .sr i{font-size:17px}
    .sr input{border:0;outline:0;background:transparent;font:inherit;font-size:13px;color:var(--ink);flex:1;min-width:0;height:100%}
    .sr input::placeholder{color:var(--ink3)}
    .lst{max-height:210px;overflow-y:auto}
    .opt{display:flex;align-items:center;gap:8px;padding:11px 14px;font-size:13px;color:var(--ink);cursor:pointer}
    .opt+.opt{border-top:1px solid var(--line)}
    .opt:hover{background:var(--gray-50)}
    .opt.on{background:var(--blue-50);color:var(--blue);font-weight:600}
    .opt .ti-check{margin-left:auto;font-size:16px}
    .none{padding:16px;text-align:center;color:var(--ink3);font-size:12.5px}
  `],
  template: `<div class="inp trg" [class.open]="open()" (click)="toggle()">
      @if (icon) { <i class="ti ti-{{ icon }}"></i> }
      <span class="v" [class.ph]="!value">{{ value || placeholder }}</span>
      <i class="ti ti-chevron-down"></i>
    </div>
    @if (open()) {
      <div class="pnl" [class.up]="up()" (click)="$event.stopPropagation()">
        @if (options.length > 0) {
          <div class="sr"><i class="ti ti-search"></i><input #q type="text" placeholder="Search" [value]="query()" (input)="query.set($any($event.target).value)" autofocus /></div>
        }
        <div class="lst">
          @for (o of filtered(); track o) {
            <div class="opt" [class.on]="o === value" (click)="pick(o)">{{ o }}@if (o === value) { <i class="ti ti-check"></i> }</div>
          } @empty { <div class="none">{{ options.length ? 'No match' : emptyText }}</div> }
        </div>
      </div>
    }`,
})
export class SelectComponent {
  @Input() options: string[] = [];
  @Input() value = '';
  @Input() placeholder = 'Select';
  @Input() icon = '';
  @Input() emptyText = 'Nothing to choose from';
  @Output() valueChange = new EventEmitter<string>();

  private el = inject(ElementRef<HTMLElement>);
  open = signal(false);
  up = signal(false);
  query = signal('');

  filtered() { const q = this.query().trim().toLowerCase(); return q ? this.options.filter(o => o.toLowerCase().includes(q)) : this.options; }

  toggle() {
    if (this.open()) { this.open.set(false); return; }
    // open upwards when there is not enough room below
    const r = (this.el.nativeElement as HTMLElement).getBoundingClientRect();
    this.up.set(window.innerHeight - r.bottom < 280 && r.top > 280);
    this.query.set(''); this.open.set(true);
    setTimeout(() => (this.el.nativeElement as HTMLElement).querySelector<HTMLInputElement>('.sr input')?.focus(), 50);
  }
  pick(o: string) { this.valueChange.emit(o); this.open.set(false); }

  @HostListener('document:click', ['$event'])
  outside(e: Event) { if (this.open() && !(this.el.nativeElement as HTMLElement).contains(e.target as Node)) this.open.set(false); }
}
