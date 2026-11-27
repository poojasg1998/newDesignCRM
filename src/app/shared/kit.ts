import { Component, EventEmitter, Input, Output } from '@angular/core';
import { NgStyle } from '@angular/common';
import { TONE, Tone, avatarTone, ini } from '../core/ui';

/** Round initials avatar, tinted from the name. <sc-avatar name="Rahul Sharma" size="sm" /> */
@Component({
  selector: 'sc-avatar',
  standalone: true,
  template: `<span class="av" [class]="size" [style.background]="bg" [style.color]="fg">{{ initials }}<ng-content /></span>`,
  styles: [':host{display:contents}'],
})
export class AvatarComponent {
  @Input({ required: true }) name = '';
  /** '' | 'sm' | 'lg' */
  @Input() size = '';
  get initials() { return ini(this.name); }
  get bg() { return TONE[avatarTone(this.name)][0]; }
  get fg() { return TONE[avatarTone(this.name)][1]; }
}

/** <sc-pill tone="green" icon="check">Booked</sc-pill> */
@Component({
  selector: 'sc-pill',
  standalone: true,
  template: `<span class="pill" [class]="'pill t-' + tone">@if (icon) { <i class="ti ti-{{ icon }}"></i> }<ng-content /></span>`,
  styles: [':host{display:contents}'],
})
export class PillComponent {
  @Input() tone: Tone = 'gray';
  @Input() icon = '';
}

/** Coloured square icon tile. <sc-itile icon="users" tone="blue" size="sm" /> */
@Component({
  selector: 'sc-itile',
  standalone: true,
  template: `<span class="it" [class.sm]="size === 'sm'" [style.background]="bg" [style.color]="fg"><i class="ti ti-{{ icon }}"></i></span>`,
  styles: [':host{display:contents}'],
})
export class ITileComponent {
  @Input({ required: true }) icon = '';
  @Input() tone: Tone = 'blue';
  @Input() size = '';
  get bg() { return TONE[this.tone][0]; }
  get fg() { return TONE[this.tone][1]; }
}

/** Segmented control. items: [key, label, count?, red?] */
@Component({
  selector: 'sc-seg',
  standalone: true,
  template: `<div class="seg" [class]="'seg ' + extra">@for (i of items; track i[0]) {
    <a [class.on]="i[0] === active" (click)="pick.emit(i[0])">{{ i[1] }}@if (i[2] !== undefined) { <em [class.r]="i[3]">{{ i[2] }}</em> }</a> }</div>`,
  styles: [':host{display:block}'],
})
export class SegComponent {
  @Input() items: [string, string, (string | number)?, boolean?][] = [];
  @Input() active = '';
  @Input() extra = '';
  @Output() pick = new EventEmitter<string>();
}

/** Scrolling chips row. items: [key, label, count?, icon?] */
@Component({
  selector: 'sc-chips',
  standalone: true,
  template: `<div class="chips">@for (i of items; track i[0]) {
    <a class="chp" [class.on]="i[0] === active" (click)="pick.emit(i[0])">@if (i[3]) { <i class="ti ti-{{ i[3] }}"></i> }{{ i[1] }}@if (i[2] !== undefined) { <em>{{ i[2] }}</em> }</a> }</div>`,
  styles: [':host{display:block}'],
})
export class ChipsComponent {
  @Input() items: [string, string, (string | number)?, string?][] = [];
  @Input() active = '';
  @Output() pick = new EventEmitter<string>();
}

/** Section heading with optional count pill and right-hand slot. <sc-sh title="Lead pipeline"><small>Conversion 7.4%</small></sc-sh> */
@Component({
  selector: 'sc-sh',
  standalone: true,
  template: `<div class="sh"><h3>{{ title }}@if (count !== undefined) { <em>{{ count }}</em> }</h3><ng-content /></div>`,
  styles: [':host{display:block}'],
})
export class SectionHeadComponent {
  @Input() title = '';
  @Input() count?: string | number;
}

export const KIT = [AvatarComponent, PillComponent, ITileComponent, SegComponent, ChipsComponent, SectionHeadComponent, NgStyle] as const;
