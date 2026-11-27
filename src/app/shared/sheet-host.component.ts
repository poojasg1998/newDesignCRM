import { Component, inject } from '@angular/core';
import { NgComponentOutlet } from '@angular/common';
import { SheetService } from '../core/sheet.service';

@Component({
  selector: 'app-sheet-host',
  standalone: true,
  imports: [NgComponentOutlet],
  template: `@if (sheets.current(); as s) {
    @if (s.centered) {
      <div class="ov ctr" (click)="$event.target === $event.currentTarget && sheets.close()"><ng-container *ngComponentOutlet="s.cmp; inputs: { data: s.data }" /></div>
    } @else {
      <div class="ov" (click)="$event.target === $event.currentTarget && sheets.close()">
        <div class="sheet"><ng-container *ngComponentOutlet="s.cmp; inputs: { data: s.data }" /></div>
      </div>
    }
  }`,
})
export class SheetHostComponent { sheets = inject(SheetService); }
