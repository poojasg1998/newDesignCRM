import { AiBlock, AiBtn, AiRow, AiRowPart, Seg } from '../data/assistant.data';
import { AuthService } from './auth.service';
import { LeadsStore } from './leads.store';
import { PERM_GROUPS, PIPELINE_STAGES } from './permissions';
import { SessionService } from './session.service';
import { LeadRow } from '../data/mock';

/**
 * The Assistant's brain. It answers two kinds of questions:
 *  - "How do I...?" about the app (a built-in guide that only talks about the features THIS account has), and
 *  - "How many...?" about the user's own leads (worked out live from the leads list, so it follows the same role rules as every screen).
 * It is rule based for now. When the AI API is ready, send the question + these facts to it and keep the same answer blocks.
 */
interface Entry { id: string; g: string; ic: string; q: string; s: string; kw: string[]; a: () => AiBlock[] }
export interface BrainEnv { auth: AuthService; session: SessionService; store: LeadsStore }

const p = (...segs: Seg[]): AiBlock => ({ t: 'p', segs });
const num = (n: number): AiRowPart => ({ k: 'num', n, tone: 'blue' });
const ico = (name: string): AiRowPart => ({ k: 'icon', name });
const tx = (b: string, s: string): AiRowPart => ({ k: 'tx', b, s });
const go = (route: string, label: string): AiRowPart => ({ k: 'go', route, label });
const rows = (r: AiRow[]): AiBlock => ({ t: 'rows', rows: r });
const gob = (route: string, label: string, icon?: string, pri?: boolean): AiBtn => ({ k: 'go', route, label, icon, pri });
const btns = (...items: (AiBtn | false | undefined)[]): AiBlock => ({ t: 'btns', items: items.filter(Boolean) as AiBtn[] });
const note = (icon: string, text: string): AiBlock => ({ t: 'note', icon, text });
const steps = (list: [string, string][]): AiBlock => rows(list.map(([b, s], i) => [num(i + 1), tx(b, s)]));

export function crmBrain(env: BrainEnv) {
  const { auth, session, store } = env;
  const can = (k: string) => auth.can(k);
  const isAdmin = () => auth.user()?.role !== 'executive';
  const locked = (what: string, feature: string): AiBlock[] => [
    p(`Your account does not have `, { b: what }, ' switched on, so you cannot do this.'),
    note('lock', `Ask your super admin to turn on "${feature}" for your account.`),
  ];
  const ask = (...ids: string[]): AiBlock => ({ t: 'next', items: ids.filter(k => A[k]).map(k => ({ id: k, label: A[k].s })) });
  const leadRow = (l: LeadRow): AiRow => [ico('user'), tx(l[0], `${l[3]} · ${l[6]}`), go('lead?id=' + (l[10] ?? ''), 'Open')];
  const stageName = (s: string) => (s === 'Fresh' ? 'New' : PIPELINE_STAGES.find(x => x[2].includes(s))?.[1] ?? s);

  const A: Record<string, Entry> = {
    about: { id: 'about', g: 'Learn the app', ic: 'info-circle', q: 'What is this CRM and how does it work?', s: 'About this CRM', kw: ['what', 'crm', 'about', 'app', 'overview', 'work', 'purpose', 'explain'], a: () => [
      p('SiteCRM helps a real-estate team take a lead from the first enquiry to a booked deal.'),
      steps([
        ['Add a lead', 'Name, mobile, project and source. It starts as New.'],
        ['Assign it to an executive', 'The executive then works the lead.'],
        ['Move it through the stages', 'Follow up, Interested, site visits (USV, RSV), final negotiation (FN).'],
        ['Close the deal', 'Executives send a closing request. The admin approves and the lead is Booked.'],
      ]),
      p('What you can use depends on the features your super admin switched on for your account.'),
      ask('roles', 'features', 'addlead', 'close'),
    ] },
    roles: { id: 'roles', g: 'Learn the app', ic: 'users', q: 'Who can do what? (super admin, admin, executive)', s: 'Roles', kw: ['role', 'roles', 'super', 'admin', 'executive', 'who', 'access', 'permission', 'rights'], a: () => [
      rows([
        [ico('crown'), tx('Super admin', 'Creates admin accounts for clients and chooses which features each admin gets. Can switch an admin on or off.')],
        [ico('shield-check'), tx('Admin', 'Sees all of their team\'s leads. Adds executives and leads, assigns leads, and approves closing requests.')],
        [ico('user'), tx('Executive', 'Sees only the leads assigned to them. Updates stages and sends a closing request. Cannot book a deal alone.')],
      ]),
      p('You are signed in as ', { b: isAdmin() ? 'an admin' : 'an executive' }, '.'),
      ask('features', 'superadmin'),
    ] },
    features: { id: 'features', g: 'Learn the app', ic: 'lock-open', q: 'What can I do with my login?', s: 'My features', kw: ['what can i do', 'what can i use', 'my features', 'what features', 'what do i have', 'my', 'features', 'feature', 'can', 'allowed', 'access', 'login', 'enabled', 'available'], a: () => {
      const out: AiBlock[] = [p('These are the features switched on for your account:')];
      const r: AiRow[] = [];
      for (const g of PERM_GROUPS) {
        const on = g.items.filter(i => can(i.key)).map(i => i.label);
        if (on.length) r.push([ico('check'), tx(g.group, on.join(', '))]);
      }
      out.push(r.length ? rows(r) : p('None yet.'));
      out.push(note('info-circle', 'Anything not listed is switched off. Ask your super admin if you need more.'));
      return out;
    } },
    addlead: { id: 'addlead', g: 'Learn the app', ic: 'user-plus', q: 'How do I add a lead?', s: 'Add a lead', kw: ['add lead', 'add a lead', 'new lead', 'create lead', 'create a lead', 'add', 'new', 'create', 'lead', 'enquiry', 'register', 'enter'], a: () => !can('add_lead') ? locked('Add lead', 'Add lead') : [
      steps([
        ['Tap the blue + button', 'Then choose Add lead. (Or Leads > the person icon.)'],
        ['Fill in the lead', 'Name and a 10-digit mobile are needed. Add project, configuration, source, budget and notes.'],
        ['Choose who gets it', isAdmin() ? 'The Assign to list shows only the executives you added.' : 'It is assigned to you.'],
        ['Tap Save lead', 'It appears in Leads > New and counts as Untouched until someone works it.'],
      ]),
      isAdmin() ? note('info-circle', 'No executives yet? The lead is saved as Not assigned. Add an executive first to assign it.') : note('info-circle', 'Admins can reassign a lead later.'),
      btns(gob('addlead', 'Add a lead now', 'user-plus', true)), ask('addexec', 'update'),
    ] },
    addexec: { id: 'addexec', g: 'Learn the app', ic: 'user-circle', q: 'How do I add an executive?', s: 'Add an executive', kw: ['add executive', 'add an executive', 'new executive', 'create executive', 'executive', 'add', 'create', 'team', 'member', 'staff', 'employee', 'user', 'salesperson'], a: () => !isAdmin() ? [p('Only an admin can add executives.')] : !can('add_executive') ? locked('Add executive', 'Add executive') : [
      steps([
        ['Open More > Add executive', 'Or Team > the person-with-plus icon.'],
        ['Enter name, username and password', 'The password needs at least 6 characters.'],
        ['Tap Add executive', 'Note the username and password shown, then give them to the executive.'],
      ]),
      p('The executive sees only the leads you assign to them and gets your features, except the admin-only ones. You can switch them off from the Team page.'),
      btns(gob('team', 'Open Team', 'users-group', true)), ask('assign'),
    ] },
    assign: { id: 'assign', g: 'Learn the app', ic: 'user-share', q: 'How do I assign or reassign a lead?', s: 'Assign a lead', kw: ['assign lead', 'assign a lead', 'reassign lead', 'change executive', 'assign', 'reassign', 'transfer', 'give', 'lead', 'owner', 'change', 'executive'], a: () => !isAdmin() ? [p('Only an admin can assign or reassign leads. Your leads were assigned to you by your admin.')] : !can('assign_leads') ? locked('Assign leads', 'Assign leads') : [
      steps([
        ['New lead', 'Pick the executive in the Assign to list on the Add lead form.'],
        ['Existing lead', 'Open the lead, scroll to Reassign to, and choose another executive.'],
      ]),
      p('The change is written in the lead\'s history.'), ask('addexec', 'addlead'),
    ] },
    stages: { id: 'stages', g: 'Learn the app', ic: 'sparkles', q: 'What do the stages mean? (USV, RSV, FN...)', s: 'Stages', kw: ['what is usv', 'what is rsv', 'what is fn', 'stage meaning', 'stage', 'stages', 'usv', 'rsv', 'fn', 'mean', 'meaning', 'status', 'interested', 'junk', 'closed', 'pipeline'], a: () => {
      const d: Record<string, string> = {
        st_followup: 'The lead needs another call. You set the next date and time.', st_interested: 'The lead showed interest.', st_not_interested: 'The lead said no. It ends here.',
        st_usv: 'Unique site visit: the lead\'s first visit to the project.', st_rsv: 'Repeat site visit: they come back for another look.', st_fn: 'Final negotiation on price and terms.',
        st_closed: 'The deal is booked (after the admin approves).', st_junk: 'Not a real or usable lead. It ends here.',
      };
      const r: AiRow[] = [[ico('sparkles'), tx('New', 'A fresh lead nobody has worked yet (shown as Untouched).')]];
      for (const [perm, label, , , icon] of PIPELINE_STAGES) if (can(perm)) r.push([ico(icon), tx(label, d[perm])]);
      return [p('Stages show how far a lead has got. These are the ones your account uses:'), rows(r), ask('update', 'close')];
    } },
    update: { id: 'update', g: 'Learn the app', ic: 'refresh', q: 'How do I update a lead\'s stage?', s: 'Update a stage', kw: ['update stage', 'change stage', 'update status', 'move lead', 'update', 'stage', 'status', 'change', 'move', 'follow', 'interested', 'lead'], a: () => !['st_followup', 'st_interested', 'st_not_interested', 'st_usv', 'st_rsv', 'st_fn', 'st_closed', 'st_junk'].some(can) ? locked('stage updates', 'a stage update') : [
      steps([
        ['Open the lead', 'From Leads, Follow-ups or Home.'],
        ['Tap Update status', 'Or Change on the Stage card.'],
        ['Pick the stage', 'Only the stages your account has are shown.'],
        ['Set the next date and time', 'Not needed for Junk or Not interested. Add a remark if you like.'],
        ['Tap Save', 'The stage changes and a line is added to the lead\'s history.'],
      ]),
      ask('stages', 'close'),
    ] },
    close: { id: 'close', g: 'Learn the app', ic: 'circle-check', q: 'How do I close a deal?', s: 'Close a deal', kw: ['close deal', 'close a deal', 'book a deal', 'closing request', 'close', 'closed', 'closing', 'book', 'booked', 'booking', 'deal', 'sale', 'sold'], a: () => !can('st_closed') ? locked('Closed (booked)', 'Closed (booked)') : isAdmin() ? [
      steps([['Open the lead', 'Then Update status > Closed.'], ['Pick the closing date and time', ''], ['Save', 'As an admin the deal is booked straight away.']]),
      p('Executives cannot book alone: they send you a closing request and you approve it.'), ask('approve'),
    ] : [
      steps([['Open the lead', 'Then Update status > Closed.'], ['Pick the closing date and time', ''], ['Tap Send request', 'The lead keeps its stage and moves to the Closing tab while it waits.']]),
      p('Your admin approves or rejects it. If approved the lead is Booked. If rejected it goes back to its stage.'), ask('approve'),
    ] },
    approve: { id: 'approve', g: 'Learn the app', ic: 'send', q: 'How does closing approval work?', s: 'Closing approval', kw: ['closing approval', 'approve request', 'reject request', 'approve', 'approval', 'reject', 'request', 'closing', 'pending', 'waiting', 'bell'], a: () => isAdmin() ? [
      p('When an executive wants to close a deal, you see it in three places:'),
      rows([[ico('bell'), tx('Home', 'The bell shows the count and an amber card opens the list.')], [ico('file-dollar'), tx('Deals > Requests', 'Approve or Reject on each card.')], [ico('user'), tx('The lead page', 'A banner with Approve and Reject.')]]),
      p('Approve books the deal. Reject sends the lead back to its stage and the request goes to Deals > Rejected.'), btns(gob('deals?tab=requests', 'Open requests', 'send', true)),
    ] : [
      p('After you send a closing request the lead waits for your admin. You can see it in Leads > Closing and Deals > Requests.'),
      p('If your admin approves, the lead becomes Booked. If they reject it, it goes back to the stage it was in and you can send a new request later.'),
    ] },
    followups: { id: 'followups', g: 'Learn the app', ic: 'calendar-event', q: 'How do follow-ups work?', s: 'Follow-ups', kw: ['follow', 'followup', 'followups', 'follow-up', 'call', 'due', 'overdue', 'upcoming', 'reminder', 'next'], a: () => [
      p('A lead shows in Follow-ups on the date and time you set when you last updated its stage.'),
      rows([[ico('sun'), tx('Today', 'Grouped into Morning, Afternoon and Evening.')], [ico('calendar'), tx('Upcoming', 'Tomorrow and later days.')], [ico('clock-exclamation'), tx('Overdue', 'Dates that have passed. Clear these first.')]]),
      p('Leads waiting for a closing approval are left out, because the next step is the admin\'s.'), btns(gob('followups', 'Open follow-ups', 'calendar-event', true)),
    ] },
    deals: { id: 'deals', g: 'Learn the app', ic: 'file-dollar', q: 'What are the Deals tabs?', s: 'Deals', kw: ['deal', 'deals', 'tab', 'tabs', 'pending', 'requests', 'rejected', 'booked'], a: () => !can('m_deals') ? locked('Deals', 'Deals') : [
      rows([[ico('clock'), tx('Pending', 'Leads in final negotiation (FN).')], [ico('send'), tx('Requests', 'Closing requests. The admin can approve or reject.')], [ico('circle-x'), tx('Rejected', 'Requests the admin rejected.')], [ico('circle-check'), tx('Booked', 'Approved deals.')]]),
      btns(gob('deals', 'Open Deals', 'file-dollar', true)),
    ] },
    reports: { id: 'reports', g: 'Learn the app', ic: 'chart-bar', q: 'What do the Reports show?', s: 'Reports', kw: ['report', 'reports', 'chart', 'numbers', 'statistics', 'stats', 'hourly', 'sources', 'analytics'], a: () => !can('m_reports') ? locked('Reports', 'Reports') : [
      p('Pick a period (Today, Yesterday, This week, This month, All time), then:'),
      rows([[ico('chart-bar'), tx('Activities', 'Leads added, untouched, visits and deals, plus leads by stage.')], [ico('clock'), tx('Hourly', 'Leads added in each hour.')], [ico('world'), tx('Sources', 'Which sources the leads came from.')], ...(isAdmin() ? [[ico('users-group'), tx('Executive-wise', 'Leads and closed deals per executive.')] as AiRow] : [])]),
      btns(gob('reports', 'Open Reports', 'chart-bar', true)),
    ] },
    untouched: { id: 'untouched', g: 'Learn the app', ic: 'hand-off', q: 'What does Untouched mean?', s: 'Untouched', kw: ['untouched', 'new', 'fresh', 'not called', 'nobody'], a: () => [
      p('An ', { b: 'untouched' }, ' lead is still at the first stage (New): nobody has worked it yet, and no closing request is waiting on it.'),
      p('Update its stage and it leaves Untouched.'), btns(gob('leads?tab=new', 'See untouched leads', 'hand-off', true)),
    ] },
    calls: { id: 'calls', g: 'Learn the app', ic: 'phone', q: 'What are call details and recordings?', s: 'Call details', kw: ['call', 'calls', 'recording', 'recordings', 'connected', 'missed', 'phone', 'dial'], a: () => can('call_tracking') ? [
      p('Your account has call details on: the Calls screen (connected, not connected, missed), call counters on lead cards, the Call history tab on a lead, and recordings.'),
    ] : [
      p('Your account has the plain call button only. Tapping it places the call. There are no call screens, counters or recordings.'),
      note('lock', 'Ask your super admin to switch on "Call details and recordings" if you need them.'),
    ] },
    signin: { id: 'signin', g: 'Learn the app', ic: 'login', q: 'How do I sign in, sign out or reset a password?', s: 'Sign in and out', kw: ['sign', 'login', 'log', 'logout', 'password', 'forgot', 'reset', 'username', 'credentials'], a: () => [
      rows([[ico('login'), tx('Sign in', 'Use the username and password your admin (or the super admin) gave you.')], [ico('logout'), tx('Sign out', 'Settings > Log out.')], [ico('key'), tx('Forgot your password?', 'Ask your admin. Admins ask the super admin.')]]),
      note('info-circle', 'A switched-off account cannot sign in.'),
    ] },
    superadmin: { id: 'superadmin', g: 'Learn the app', ic: 'crown', q: 'What does the super admin do?', s: 'Super admin', kw: ['super', 'superadmin', 'client', 'clients', 'create', 'admin', 'features'], a: () => [
      steps([['Sign in as the super admin', 'You land on the Client accounts console.'], ['Add admin', 'Client name, admin name, username, password.'], ['Choose the features', 'Add lead, add executive, stage updates, call details and modules.'], ['Share the login with the client', 'You can switch an admin off at any time.']]),
      p('Rules: Assign leads goes with Add executive. Deals needs both Closed (booked) and Add executive.'),
    ] },
    data: { id: 'data', g: 'Learn the app', ic: 'database', q: 'Where is my data saved?', s: 'Where data is saved', kw: ['data', 'saved', 'save', 'store', 'storage', 'where', 'server', 'api', 'backup'], a: () => [
      p('For now this app saves everything in this browser (accounts, leads, closing requests). Another device or browser will not see it.'),
      note('info-circle', 'Once the API is connected, the same screens will read and write on the server.'),
    ] },

    // ---------- live numbers ----------
    count: { id: 'count', g: 'My numbers', ic: 'users', q: 'How many leads do I have?', s: 'My lead count', kw: ['how many', 'my leads', 'lead count', 'total leads', 'how', 'many', 'count', 'total', 'leads', 'number', 'much'], a: () => {
      const l = store.leads();
      const r: AiRow[] = [[ico('sparkles'), tx('New (untouched)', String(store.untouched()))]];
      for (const [perm, label, st, , icon] of PIPELINE_STAGES) if (can(perm)) r.push([ico(icon), tx(label, String(store.countStages(st)))]);
      const closing = l.filter(x => store.isClosing(x)).length;
      if (closing) r.push([ico('send'), tx('Closing request waiting', String(closing))]);
      return [{ t: 'kpi', items: [['Total leads', String(l.length)], ['Untouched', String(store.untouched()), store.untouched() ? 'c-amber' : ''], ['Booked', String(store.won()), 'c-green']] }, l.length ? rows(r) : p('You have no leads yet.'), { t: 'src', text: isAdmin() ? 'From all of your leads' : 'From the leads assigned to you' }, btns(gob('leads', 'Open leads', 'users', true))];
    } },
    due: { id: 'due', g: 'My numbers', ic: 'calendar-due', q: 'What is due today?', s: 'Due today', kw: ['due today', 'what should i do', 'follow ups today', 'today', 'due', 'todo', 'schedule', 'scheduled', 'first', 'priority', 'priorities', 'next'], a: () => {
      const t = store.today();
      return t.length ? [p(`You have `, { b: String(t.length) }, t.length === 1 ? ' follow-up today:' : ' follow-ups today:'), rows(t.slice(0, 6).map(leadRow)), btns(gob('followups', 'Open follow-ups', 'calendar-event', true))]
        : [p('Nothing is due today.'), p('Add a lead or update a stage to schedule the next call.'), ask('addlead', 'update')];
    } },
    waiting: { id: 'waiting', g: 'My numbers', ic: 'send', q: 'Are any closing requests waiting?', s: 'Closing requests', kw: ['waiting', 'closing', 'request', 'requests', 'approve', 'pending'], a: () => {
      const r = store.requests().filter(x => x.status === 'pending');
      return r.length ? [p(`${r.length} closing request${r.length > 1 ? 's are' : ' is'} waiting:`), rows(r.slice(0, 6).map(x => [ico('send'), tx(x.leadName, `${x.by} · closing ${x.closing}`), go('lead?id=' + x.leadId, 'Open')])), isAdmin() && btns(gob('deals?tab=requests', 'Review requests', 'send', true))].filter(Boolean) as AiBlock[]
        : [p('No closing requests are waiting.')];
    } },
    mostleads: { id: 'mostleads', g: 'My numbers', ic: 'trophy', q: 'Which executive has the most leads?', s: 'Top executive', kw: ['executive', 'most', 'top', 'best', 'who', 'which', 'highest', 'leads'], a: () => {
      if (!isAdmin()) return [p('This is an admin view. As an executive you see only your own leads.')];
      const ex = store.executives();
      if (!ex.length) return [p('You have no executives yet.'), ask('addexec')];
      const r = ex.map(n => [n, store.forExec(n).length] as [string, number]).sort((a, b) => b[1] - a[1]);
      return [rows(r.map(([n, c], i) => [num(i + 1), tx(n, `${c} lead${c === 1 ? '' : 's'}`)])), btns(gob('team', 'Open Team', 'users-group', true))];
    } },
  };

  /**
   * "closed leads", "how many interested", "usv count": the user names a stage, so show how many leads are in it and which ones.
   * (A "how do I..." or "what is..." question is NOT handled here: those get the guide.)
   */
  const STAGE_WORDS: [RegExp, string, string, string[]][] = [
    [/\bnot[ -]?interested\b/, 'st_not_interested', 'Not interested', ['Not Interested']],
    [/\b(closed|booked|won|booking|bookings)\b/, 'st_closed', 'Closed', ['Booked']],
    [/\binterested\b/, 'st_interested', 'Interested', ['Interested']],
    [/\bfollow[ -]?ups?\b/, 'st_followup', 'Follow up', ['G.Followup']],
    [/\busv\b/, 'st_usv', 'USV', ['USV Fix', 'USV Done']],
    [/\brsv\b/, 'st_rsv', 'RSV', ['RSV Fix', 'RSV Done']],
    [/\bfn\b/, 'st_fn', 'FN', ['FN Fix', 'FN Done']],
    [/\bjunk\b/, 'st_junk', 'Junk', ['Junk']],
  ];
  const stageAnswer = (text: string): AiBlock[] | null => {
    const q = text.toLowerCase();
    if (/^\s*(how (do|to|can|should)|what is|what are|what does|explain|steps|where|why)\b/.test(q) || /\b(today|due|overdue|tomorrow)\b/.test(q)) return null;
    if (/\b(new|fresh|untouched)\b/.test(q) && /\b(lead|leads|count|how many|number)\b/.test(q)) {
      const l = store.leads().filter(x => store.isUntouched(x));
      return [{ t: 'kpi', items: [['New / untouched', String(l.length), l.length ? 'c-amber' : '']] }, l.length ? rows(l.slice(0, 8).map(leadRow)) : p('No untouched leads.'), btns(gob('leads?tab=new', 'Open New leads', 'hand-off', true))];
    }
    const hit = STAGE_WORDS.find(([re]) => re.test(q));
    if (!hit) return null;
    const [, perm, label, stages] = hit;
    if (!can(perm)) return locked(label + ' stage', label);
    const l = store.leads().filter(x => stages.includes(x[5]) && !store.isClosing(x));
    const out: AiBlock[] = [{ t: 'kpi', items: [[label + ' leads', String(l.length), l.length ? 'c-green' : '']] }];
    out.push(l.length ? rows(l.slice(0, 8).map(leadRow)) : p(`You have no ${label.toLowerCase()} leads yet.`));
    if (perm === 'st_closed') { const w = store.leads().filter(x => store.isClosing(x)).length; if (w) out.push(p({ b: String(w) }, w === 1 ? ' more is waiting for the admin to approve its closing.' : ' more are waiting for the admin to approve their closing.')); }
    out.push({ t: 'src', text: isAdmin() ? 'From all of your leads' : 'From the leads assigned to you' }, btns(gob('leads?tab=' + perm, 'Open ' + label + ' leads', 'users', true)));
    return out;
  };

  /** What the user sees when they type something we cannot match. */
  const fallback = (): AiBlock[] => [
    p('I can explain how this CRM works and answer questions about your own leads. I could not match that one.'),
    p('Try one of these:'), ask('addlead', 'close', 'features', 'count', 'due'),
  ];
  const greet = (): AiBlock[] => [p(`Hi ${session.name()}! Ask me how to do something in the CRM, or about your leads.`), ask('about', 'addlead', 'features', 'count')];

  const list = Object.values(A);
  const GROUPS = ['Learn the app', 'My numbers'];
  const score = (text: string, e: Entry) => {
    const q = text.toLowerCase();
    const toks = q.replace(/[^a-z0-9\- ]/g, ' ').split(/\s+/).filter(Boolean);
    let s = 0;
    for (const k of e.kw) if (toks.includes(k) || (k.length > 4 && q.includes(k))) s += k.length > 4 ? 2 : 1;
    if (q.includes(e.s.toLowerCase())) s += 5;
    return s;
  };

  return {
    q: (id: string) => (Object.prototype.hasOwnProperty.call(A, id) ? A[id].q : id),
    answer: (x: string): AiBlock[] => {
      if (Object.prototype.hasOwnProperty.call(A, x)) return A[x].a();
      if (/^\s*(hi|hello|hey|hii|good (morning|evening|afternoon))\b/i.test(x)) return greet();
      if (/\b(thanks|thank you|ok thanks)\b/i.test(x)) return [p('You are welcome! Ask me anything else about the CRM.')];
      const sa = stageAnswer(x); if (sa) return sa;
      let best: Entry | null = null, bs = 0;
      for (const e of list) { const s = score(x, e); if (s > bs) { bs = s; best = e; } }
      return best && bs >= 2 ? best.a() : fallback();
    },
    chips: () => ['addlead', 'close', 'features', 'count', 'due'].map(k => ({ id: k, label: A[k].s })),
    groups: () => GROUPS.map(g => ({ g, sub: '', items: list.filter(e => e.g === g).map(e => ({ id: e.id, ic: e.ic, q: e.q })) })),
  };
}
