import { Component, Input, inject } from '@angular/core';
import { NavService } from '../core/nav.service';

/**
 * Top bar (the prototype's appbar()). Project right-side buttons into the bar, e.g.
 * <sc-appbar title="Leads" sub="1,248 leads" [back]="false"><a class="ib"><i class="ti ti-search"></i></a></sc-appbar>
 */
@Component({
  selector: 'sc-appbar',
  standalone: true,
  template: `<header class="ab">
    @if (back) { <a class="ib" (click)="nav.back(from)"><i class="ti ti-arrow-left"></i></a> }
    <div class="tt" [class.nb]="!back"><h1>{{ title }}</h1>@if (sub) { <small>{{ sub }}</small> }</div>
    <ng-content />
  </header>`,
})
export class AppBarComponent {
  @Input() title = '';
  @Input() sub = '';
  @Input() back = true;
  /** Page id used to look up the parent when there is no history (defaults to the current route). */
  @Input() from?: string;
  nav = inject(NavService);
}
