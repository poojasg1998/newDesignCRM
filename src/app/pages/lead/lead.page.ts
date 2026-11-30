import { AfterViewChecked, Component, ElementRef, computed, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { AvatarComponent, SegComponent } from '../../shared/kit';
import { SelectComponent } from '../../shared/select.component';
import { PIPELINE_STAGES, STAGE_OPTIONS } from '../../core/permissions';
import { AuthService } from '../../core/auth.service';
import { LeadsStore } from '../../core/leads.store';
import { NavService } from '../../core/nav.service';
import { SheetService } from '../../core/sheet.service';
import { ToastService } from '../../core/toast.service';
import { SRC, TONE, Tone } from '../../core/ui';
import { LeadRow } from '../../data/mock';

/** Lead details: everything here comes from the lead you opened (?id=...), nothing is sample text. */
@Component({
  selector: 'page-lead',
  standalone: true,
  imports: [AvatarComponent, SegComponent, SelectComponent],
  host: { class: 'ion-page' },
  styles: [`
    .step{overflow-x:auto;scrollbar-width:none;padding-left:4px;padding-right:4px}.step::-webkit-scrollbar{display:none}
    .step div{flex:0 0 74px;min-width:0;text-align:center;white-space:normal;line-height:1.25;padding:0 2px}
    .step .cu.bad{color:var(--red-d)}.step .cu.bad span{border-color:var(--red);background:var(--red);box-shadow:0 0 0 4px var(--red-50)}
    .ld-hero{background:linear-gradient(160deg,#0E1E3D 0%,#16294F 70%,#1D3A73 100%);color:#fff;padding:8px 16px 44px;position:relative;overflow:hidden}
    .ld-hero::after{content:"";position:absolute;right:-60px;top:-50px;width:220px;height:220px;border-radius:50%;background:radial-gradient(circle,rgba(37,99,235,.45),transparent 70%)}
    .ld-hero>*{position:relative;z-index:1}
    .ld-top{display:flex;align-items:center;gap:10px;font-size:12px;color:#9FB0CF}
    .ld-back{width:40px;height:40px;border-radius:12px;background:rgba(255,255,255,.1);display:grid;place-items:center;font-size:21px;color:#fff;cursor:pointer}
    .ld-id{display:flex;align-items:center;gap:14px;margin-top:10px}
    .ld-id .av{width:64px;height:64px;font-size:21px;border:3px solid rgba(255,255,255,.25)}
    .ld-id h2{font-size:20px;font-weight:700;line-height:1.2;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    .ld-id p{font-size:12.5px;color:#C9D3E6;margin-top:3px;display:flex;align-items:center;gap:6px}
    .ld-chips{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}
    .ld-chip{height:28px;padding:0 11px;border-radius:14px;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.16);font-size:11.5px;font-weight:600;display:inline-flex;align-items:center;gap:6px;white-space:nowrap}
    .ld-chip.st{background:#fff;color:var(--navy);border-color:#fff}
    .ld-body{margin-top:-28px;position:relative;z-index:2}
    .ld-next{display:flex;align-items:center;gap:12px;padding:12px 14px}
    .ld-next .tx{flex:1;min-width:0}.ld-next small{font-size:11px;color:var(--ink3);display:block}.ld-next b{font-size:14px;font-weight:600;display:block}
    .ld-facts{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:10px 0 14px}
    .ld-facts div{background:#fff;border:1px solid var(--line);border-radius:14px;padding:10px 11px;min-width:0;box-shadow:var(--sh)}
    .ld-facts label{font-size:10.5px;color:var(--ink3);display:flex;align-items:center;gap:4px;white-space:nowrap}
    .ld-facts b{font-size:12.5px;font-weight:600;display:block;margin-top:3px;line-height:1.3;word-break:break-word}
    .ld-rows .r{display:flex;align-items:center;gap:12px;padding:12px 14px}
    .ld-rows .r+.r{border-top:1px solid var(--line)}
    .ld-rows .r .it{width:34px;height:34px;border-radius:10px;font-size:18px}
    .ld-rows .r .tx{flex:1;min-width:0}.ld-rows .r small{font-size:11px;color:var(--ink3);display:block}
    .ld-rows .r b{font-size:13px;font-weight:600;display:block;line-height:1.4}
    .tlx{position:relative;padding:6px 14px 6px 14px}
    .tlx .ev{display:flex;gap:12px;padding:10px 0;position:relative}
    .tlx .ev::before{content:"";position:absolute;left:17px;top:46px;bottom:-6px;width:1.5px;background:#E4E7EC}
    .tlx .ev:last-child::before{display:none}
    .tlx .ev .hi{width:36px;height:36px;border-radius:50%;display:grid;place-items:center;font-size:17px;flex:none;position:relative;z-index:1}
    .tlx .ev .hx{flex:1;min-width:0}.tlx .ev .hx b{font-size:13px;font-weight:600;display:block}
    .tlx .ev .hx p{font-size:12px;color:var(--ink2);margin-top:2px;line-height:1.45}.tlx .ev .hx small{font-size:11px;color:var(--ink3);display:block;margin-top:3px}
  `],
  template: `<div class="sc-page navy-top">
    @if (lead(); as l) {
    <main class="view">
      <div class="ld-hero">
        <div class="ld-top"><a class="ld-back" (click)="nav.back('lead')"><i class="ti ti-arrow-left"></i></a><span>Lead #{{ l[10] }}</span></div>
        <div class="ld-id"><sc-avatar [name]="l[0]" size="lg" />
          <div style="min-width:0"><h2>{{ l[0] }}</h2><p><i class="ti ti-phone"></i>{{ l[1] }}</p></div></div>
        <div class="ld-chips">
          <span class="ld-chip st"><i class="ti ti-{{ stageIcon(l[5]) }}"></i>{{ stageName(l[5]) }}</span>
          <span class="ld-chip"><i class="ti ti-{{ src(l)[0] }}"></i>{{ l[4] }}</span>
          <span class="ld-chip"><i class="ti ti-user"></i>{{ l[8] }}</span>
        </div>
      </div>

      <div class="pg ld-body" style="padding-top:0">
        @if (store.requestFor(l[10]!); as rq) {
          <div class="cd p mb2" style="background:var(--amber-50);border-color:#FEDF89">
            <div style="display:flex;gap:10px;align-items:flex-start"><i class="ti ti-send" style="font-size:20px;color:var(--amber-d);margin-top:1px"></i>
              <div style="flex:1;min-width:0;font-size:12.5px;line-height:1.5;color:var(--amber-d)">
                @if (auth.user()?.role === 'executive') { <b>Closing request sent</b><br>For {{ rq.closing }}. Waiting for your admin to approve it. }
                @else { <b>{{ rq.by }} wants to close this deal</b><br>On {{ rq.closing }}@if (rq.remarks) { · {{ rq.remarks }} } }
              </div></div>
            @if (auth.user()?.role !== 'executive') {
              <div style="display:flex;gap:10px;margin-top:12px">
                <a class="btn sm f1" style="color:var(--red-d)" (click)="decide(rq.id, false)"><i class="ti ti-x"></i>Reject</a>
                <a class="btn sm pri f1" (click)="decide(rq.id, true)"><i class="ti ti-check"></i>Approve</a>
              </div>
            }
          </div>
        }

        <div class="cd ld-next"><span class="it" style="background:var(--blue-50);color:var(--blue)"><i class="ti ti-clock"></i></span>
          <div class="tx"><small>Next action</small><b>{{ l[7] }} · {{ l[6] }}</b></div></div>

        <div class="ld-facts">
          <div><label><i class="ti ti-building"></i>Project</label><b>{{ l[3] }}</b></div>
          <div><label><i class="ti ti-home"></i>Config</label><b>{{ l[2] }}</b></div>
          <div><label><i class="ti ti-currency-rupee"></i>Budget</label><b>{{ l[11] || '—' }}</b></div>
        </div>

        <sc-seg [items]="tabs()" [active]="tab()" (pick)="nav.setQuery({ tab: $event })" />
        <div style="height:14px"></div>

        @switch (tab()) {
          @case ('activity') {
            <div class="cd tlx">
              @for (e of l[14] ?? []; track e.at) {
                <div class="ev"><span class="hi" [style.background]="tone(e.tone)[0]" [style.color]="tone(e.tone)[1]"><i class="ti ti-{{ e.icon }}"></i></span>
                  <div class="hx"><b>{{ e.title }}</b>@if (e.text) { <p>{{ e.text }}</p> }<small>{{ e.by }} · {{ fmt(e.at) }}</small></div></div>
              } @empty { <div class="plem"><i class="ti ti-history"></i><b>No activity yet</b>Updates to this lead will show here.</div> }
            </div>
          }
          @case ('calls') { <div class="cd plem"><i class="ti ti-phone-off"></i><b>No calls yet</b>Calls made to this lead will show here with their recordings.</div> }
          @default {
            <div class="cd mb2"><div class="cdh"><h3>Stage</h3><span class="sp"></span>@if (canStage()) { <a class="lk" (click)="sheets.open('update', { id: l[10] })"><i class="ti ti-pencil"></i>Change</a> }</div>
              <div class="step">@for (s of steps(); track s.label; let i = $index) {
                <div [class]="s.state + (s.bad ? ' bad' : '')">@if (s.state === 'dn') { <span><i class="ti ti-check"></i></span> } @else if (s.state === 'cu') { <span>{{ i + 1 }}</span> } @else { <span></span> }{{ s.label }}</div>
              }</div></div>

            <div class="cd mb2 ld-rows">
              <div class="r"><span class="it" style="background:var(--violet-50);color:var(--violet-d)"><i class="ti ti-user"></i></span><div class="tx"><small>Assigned to</small><b>{{ l[8] }}</b></div></div>
              <div class="r"><span class="it" style="background:var(--teal-50);color:var(--teal-d)"><i class="ti ti-{{ src(l)[0] }}"></i></span><div class="tx"><small>Lead source</small><b>{{ l[4] }}</b></div></div>
              <div class="r"><span class="it" style="background:var(--green-50);color:var(--green-d)"><i class="ti ti-calendar"></i></span><div class="tx"><small>Added on</small><b>{{ fmt(l[13]) }}</b></div></div>
              @if (l[12]) { <div class="r"><span class="it" style="background:var(--amber-50);color:var(--amber-d)"><i class="ti ti-note"></i></span><div class="tx"><small>Remarks</small><b style="font-weight:500">{{ l[12] }}</b></div></div> }
            </div>

            @if (auth.can('assign_leads') && store.executives().length) {
              <div class="cd p mb2"><label style="font-size:11px;color:var(--ink3);display:block;margin-bottom:6px">Reassign to another executive</label>
                <sc-select [options]="store.executives()" [value]="l[8]" (valueChange)="reassign(l[10]!, $event)" icon="user-share" placeholder="Select executive" /></div>
            }
          }
        }
      </div>
    </main>
    <div class="bbar"><a class="btn" (click)="nav.call(l[0])" style="width:52px;padding:0"><i class="ti ti-phone" style="color:var(--blue)"></i></a>@if (auth.can('m_whatsapp')) { <a class="btn" (click)="nav.go('chat')" style="width:52px;padding:0"><i class="ti ti-brand-whatsapp" style="color:var(--wa)"></i></a> }@if (canStage()) { <a class="btn pri f1" (click)="sheets.open('update', { id: l[10] })"><i class="ti ti-refresh"></i>Update status</a> }</div>
    } @else {
      <main class="view"><div class="pg"><a class="ib" (click)="nav.back('lead')"><i class="ti ti-arrow-left"></i></a><div class="cd plem" style="margin-top:10px"><i class="ti ti-user-question"></i><b>Lead not found</b>Open a lead from the Leads list.</div></div></main>
    }
  </div>`,
})
export class LeadPage implements AfterViewChecked {
  nav = inject(NavService);
  sheets = inject(SheetService);
  auth = inject(AuthService);
  store = inject(LeadsStore);
  private toast = inject(ToastService);
  private host = inject(ElementRef<HTMLElement>);
  private shown = '';

  /** keep the current stage in view when the stage row scrolls */
  ngAfterViewChecked() {
    const cu = (this.host.nativeElement as HTMLElement).querySelector<HTMLElement>('.step .cu');
    const key = cu?.textContent ?? '';
    if (cu && key !== this.shown) { this.shown = key; cu.scrollIntoView({ inline: 'center', block: 'nearest' }); }
  }

  canStage = () => STAGE_OPTIONS.some(o => this.auth.can(o[0]));
  private q = inject(ActivatedRoute).queryParamMap;
  id = toSignal(this.q.pipe(map(p => p.get('id') || '')), { initialValue: '' });
  tab = toSignal(this.q.pipe(map(p => p.get('tab') || 'details')), { initialValue: 'details' });
  lead = computed(() => this.store.find(this.id()));

  tabs = computed<[string, string, (string | number)?][]>(() => {
    const t: [string, string, (string | number)?][] = [['details', 'Details'], ['activity', 'History', this.lead()?.[14]?.length ?? 0]];
    if (this.auth.can('call_tracking')) t.push(['calls', 'Calls', 0]);
    return t;
  });

  /**
   * The path a lead takes: Fresh, then the stages this account uses (Follow up, Interested, USV, RSV, FN, Closed).
   * A step is ticked only if the lead really went through it (read from its history), so a lead that jumps from Follow up to RSV does not
   * tick Interested. "Not interested" and "Junk" are not steps on the path: they show as a final red step only when the lead ends there.
   */
  steps = computed(() => {
    const l = this.lead();
    const cur = this.stageName(l?.[5] ?? 'Fresh');
    const curLabel = cur === 'New' ? 'Fresh' : cur;
    const visited = new Set<string>(['Fresh']);
    for (const e of l?.[14] ?? []) {
      if (e.title.startsWith('Stage changed to ')) visited.add(e.title.slice('Stage changed to '.length));
      if (e.title === 'Deal closed') visited.add('Closed');
    }
    const ends = ['Not interested', 'Junk'];
    const labels = ['Fresh', ...PIPELINE_STAGES.filter(p => this.auth.can(p[0]) && !ends.includes(p[1])).map(p => p[1])];
    if (ends.includes(curLabel)) labels.push(curLabel);
    return labels.map(label => ({
      label,
      bad: ends.includes(label),
      state: label === curLabel ? 'cu' : visited.has(label) ? 'dn' : '',
    }));
  });
  stageName(s: string) { const p = PIPELINE_STAGES.find(x => x[2].includes(s)); return s === 'Fresh' ? 'New' : (p ? p[1] : s); }
  stageIcon(s: string) { const p = PIPELINE_STAGES.find(x => x[2].includes(s)); return s === 'Fresh' ? 'sparkles' : (p ? p[4] : 'sparkles'); }
  src(l: LeadRow): [string, string] { return SRC[l[4]] || ['world', '#475467']; }
  tone(t: string) { return TONE[(t as Tone)] || TONE.gray; }
  fmt(ms?: number) {
    if (!ms) return '';
    const d = new Date(ms); const h = d.getHours();
    return `${d.getDate()} ${d.toLocaleString('en-GB', { month: 'short' })} ${d.getFullYear()}, ${h % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
  }
  decide(reqId: string, approve: boolean) {
    this.store.resolve(reqId, approve);
    this.toast.show(approve ? 'Approved. The deal is booked' : 'Request rejected');
  }
  reassign(id: string, name: string) {
    this.store.update(id, { executive: name }, { icon: 'user-share', tone: 'gray', title: 'Lead reassigned', text: 'Assigned to ' + name });
    this.toast.show('Reassigned to ' + name);
  }
}
