import { Component, inject, signal } from '@angular/core';
import { AppBarComponent } from '../../shared/appbar.component';
import { BUILDING_HEIGHTS, PROPERTIES, PROPERTY_FILTERS } from '../../data/leads.data';
import { NavService } from '../../core/nav.service';

@Component({
  selector: 'page-properties',
  standalone: true,
  imports: [AppBarComponent],
  host: { class: 'ion-page' },
  template: `<div class="sc-page">
    <sc-appbar title="Properties" sub="5 projects · 1,272 units"><a class="ib"><i class="ti ti-search"></i></a><a class="ib"><i class="ti ti-plus"></i></a></sc-appbar>
    <main class="view"><div class="pg">
      <div class="chips" style="margin-bottom:12px">@for (t of filters; track t) { <a class="chp sm" [class.on]="filter() === t" (click)="filter.set(t)">{{ t }}</a> }</div>
      @for (p of props; track p.name) {
        <div class="prj" (click)="nav.go('properties')"><div class="im" [style.background]="'linear-gradient(135deg,' + p.grad[0] + ',' + p.grad[1] + ')'"><div class="tg"><span>{{ p.tag }}</span><span>RERA</span></div><div class="bld">@for (h of heights; track $index) { <span [style.height.px]="h"></span> }</div><h4>{{ p.name }}<small><i class="ti ti-map-pin" style="font-size:12px"></i> {{ p.loc }}, Bangalore</small></h4></div>
          <div class="bd"><div class="mt"><div><label>Configuration</label><b>{{ p.config }}</b></div><div><label>Price</label><b>{{ p.price }}</b></div><div><label>Available</label><b>{{ p.avail }}</b></div></div>
            <div class="dl"><a><i class="ti ti-book-2" style="color:var(--blue)"></i>Brochure</a><a><i class="ti ti-receipt" style="color:var(--green)"></i>Price sheet</a><a><i class="ti ti-layout" style="color:var(--violet)"></i>Floor plan</a></div></div></div>
      }
    </div></main>
  </div>`,
})
export class PropertiesPage {
  nav = inject(NavService);
  props = PROPERTIES; filters = PROPERTY_FILTERS; heights = BUILDING_HEIGHTS;
  filter = signal('All');
}
