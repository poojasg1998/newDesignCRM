import { Component, inject } from '@angular/core';
import { ToastService } from '../core/toast.service';

@Component({
  selector: 'app-toast-host',
  standalone: true,
  template: `@if (toast.text()) { <div class="mtoast" style="left:50%;transform:translateX(-50%)"><i class="ti ti-circle-check"></i>{{ toast.text() }}</div> }`,
})
export class ToastHostComponent { toast = inject(ToastService); }
