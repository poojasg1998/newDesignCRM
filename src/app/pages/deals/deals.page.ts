import { Component, computed, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { AppBarComponent } from '../../shared/appbar.component';
import { KIT } from '../../shared/kit';
import { LeadsStore, CloseRequest } from '../../core/leads.store';
import { AuthService } from '../../core/auth.service';
import { NavService } from '../../core/nav.service';
import { ToastService } from '../../core/toast.service';
import { LeadRow } from '../../data/mock';
import { Tone } from '../../core/ui';

/** One card on the Deals screen (a lead or a closing request), already worked out from the leads list. */
interface Card { leadId: string; name: string; project: string; a: [string, string]; b: [string, string]; c: [string, string]; req?: CloseRequest }

const CFG: Record<string, { label: string; title: string; tone: Tone; icon: string }> = {
  pending: { label: 'Pending', title: 'Pending deals', tone: 'amber', icon: 'clock' },
  requests: { label: 'Requests', title: 'Closing requests', tone: 'blue', icon: 'send' },
  rejected: { label: 'Rejected', title: 'Rejected requests', tone: 'red', icon: 'circle-x' },
  booked: { label: 'Booked', title: 'Booked deals', tone: 'green', icon: 'circle-check' },
};

/** Deals. Pending = leads in final negotiation; Requests = closing requests from executives; Booked = approved deals. All from the leads list. */
@Component({
  selector: 'page-deals',
  standalone: true,
  imports: [AppBarComponent, ...KIT],
  host: { class: 'ion-page' },
  styles: ['.dc .gd b{white-space:normal;line-height:1.3}'],
  template: `<div class="sc-page">
  <sc-appbar title="Deals" sub="Bookings and approvals" from="deals" />
  <main class="view"><div class="pg">
    <sc-chips [items]="tabs()" [active]="tab()" (pick)="nav.setQuery({ tab: $event })" />
    <div class="cd p" style="margin:12px 0;display:flex;gap:10px;align-items:center">
      <sc-itile [icon]="cfg().icon" [tone]="cfg().tone" />
      <div style="flex:1;min-width:0"><small class="sec nw" style="font-size:11.5px">{{ cfg().title }}</small><b style="display:block;font-size:19px">{{ cards().length }}</b></div>
    </div>
    @if (!cards().length) { <div class="cd plem"><i class="ti ti-file-dollar"></i><b>Nothing here yet</b>{{ empty() }}</div> }
    @for (d of cards(); track d.leadId + (d.req?.id ?? '')) {
      <div class="dc" (click)="nav.go('lead?id=' + d.leadId)">
        <div class="tp"><sc-avatar [name]="d.name" /><div class="tx"><b>{{ d.name }}</b><p>{{ d.project }}</p></div><sc-pill [tone]="cfg().tone" [icon]="cfg().icon">{{ cfg().label }}</sc-pill></div>
        <div class="gd"><div><label>{{ d.a[0] }}</label><b>{{ d.a[1] }}</b></div><div><label>{{ d.b[0] }}</label><b>{{ d.b[1] }}</b></div><div><label>{{ d.c[0] }}</label><b>{{ d.c[1] }}</b></div></div>
        <div class="ft">
          @switch (tab()) {
            @case ('requests') {
              @if (isAdmin) {
                <a class="btn sm f1" style="color:var(--red-d)" (click)="$event.stopPropagation(); decide(d.req!.id, false)"><i class="ti ti-x"></i>Reject</a>
                <a class="btn sm pri f1" (click)="$event.stopPropagation(); decide(d.req!.id, true)"><i class="ti ti-check"></i>Approve</a>
              } @else { <div class="nx"><i class="ti ti-clock" style="color:var(--amber)"></i><span>Waiting for your admin to approve</span></div> }
            }
            @case ('booked') { <div class="nx"><i class="ti ti-receipt" style="color:var(--green)"></i><span>Deal booked</span></div> }
            @case ('rejected') { <div class="nx"><i class="ti ti-message-2" style="color:var(--red)"></i><span>Closing request was rejected</span></div> }
            @default {
              <div class="nx"><i class="ti ti-clock" style="color:var(--amber)"></i><span>In final negotiation</span></div>
              <a class="rb c sm" (click)="$event.stopPropagation(); nav.call(d.name)"><i class="ti ti-phone"></i></a>
            }
          }
        </div>
      </div>
    }
  </div></main>
</div>`,
})
export class DealsPage {
  nav = inject(NavService);
  private store = inject(LeadsStore);
  private auth = inject(AuthService);
  private toast = inject(ToastService);
  isAdmin = this.auth.user()?.role !== 'executive';
  tab = toSignal(inject(ActivatedRoute).queryParamMap.pipe(map(p => (p.get('tab') && p.get('tab')! in CFG ? p.get('tab')! : 'pending'))), { initialValue: 'pending' });
  cfg = computed(() => CFG[this.tab()]);

  private fromLead = (l: LeadRow): Card => ({ leadId: l[10] ?? '', name: l[0], project: l[3], a: ['Configuration', l[2]], b: ['Budget', l[11] || '—'], c: ['Executive', l[8]] });
  private fromReq = (r: CloseRequest): Card => {
    const l = this.store.leads().find(x => x[10] === r.leadId);
    return { leadId: r.leadId, name: r.leadName, project: r.project, a: ['Configuration', l?.[2] ?? '—'], b: ['Closing', r.closing], c: ['Requested by', r.by], req: r };
  };

  /** the cards of the open tab */
  cards = computed<Card[]>(() => {
    const t = this.tab();
    if (t === 'booked') return this.store.leads().filter(l => l[5] === 'Booked').map(this.fromLead);
    if (t === 'requests') return this.store.requests().filter(r => r.status === 'pending').map(this.fromReq);
    if (t === 'rejected') return this.store.requests().filter(r => r.status === 'rejected').map(this.fromReq);
    return this.store.leads().filter(l => ['FN Fix', 'FN Done'].includes(l[5])).map(this.fromLead);
  });

  /** tab counts, from the same lists */
  tabs = computed<[string, string, number][]>(() => [
    ['pending', 'Pending', this.store.leads().filter(l => ['FN Fix', 'FN Done'].includes(l[5])).length],
    ['requests', 'Requests', this.store.requests().filter(r => r.status === 'pending').length],
    ['rejected', 'Rejected', this.store.requests().filter(r => r.status === 'rejected').length],
    ['booked', 'Booked', this.store.leads().filter(l => l[5] === 'Booked').length],
  ]);
  empty = computed(() => ({ pending: 'Leads in final negotiation show here.', requests: 'Closing requests from executives show here.', rejected: 'Rejected closing requests show here.', booked: 'Approved deals show here.' } as Record<string, string>)[this.tab()]);

  decide(id: string, approve: boolean) {
    this.store.resolve(id, approve);
    this.toast.show(approve ? 'Approved. The deal is booked' : 'Request rejected');
  }
}
