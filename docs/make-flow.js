// Generates SiteCRM-role-flow.svg (swimlane flow: super admin / admin / executive)
const fs = require('fs');
const W = 1280, LANE = 400, GAP = 20, X0 = 20, TOP = 100, ROW = 84, BW = 320, BH = 58;
const lanes = [
  { name: 'SUPER ADMIN', c: '#7A5AF8', bg: '#F4F3FF' },
  { name: 'ADMIN', c: '#12B76A', bg: '#ECFDF3' },
  { name: 'EXECUTIVE', c: '#2563EB', bg: '#EEF4FF' },
];
const laneX = i => X0 + i * (LANE + GAP);
const cx = i => laneX(i) + LANE / 2;
const ry = r => TOP + 36 + r * ROW;
// [lane, row, title, subtitle, kind]
const steps = [
  [0, 0, 'Sign in', 'username: superadmin', 'start'],
  [0, 1, 'Client accounts console', 'list of all admin accounts', ''],
  [0, 2, 'Add admin account', 'client name, admin name, username, password', ''],
  [0, 3, 'Choose the features', 'add lead, add executive, stages, call details, modules', ''],
  [0, 4, 'Give the login to the client', 'username + password', 'ok'],
  [1, 5, 'Sign in', 'with the details from the super admin', 'start'],
  [1, 6, 'Home', 'sees ALL leads, filters by executive', ''],
  [1, 7, 'Add executive', 'More > Add executive, or Team > +', 'key'],
  [1, 8, 'Add lead and assign', 'pick one of their own executives', 'key'],
  [2, 8, 'Sign in', 'with the details from the admin', 'start'],
  [2, 9, 'Home', 'sees ONLY the leads assigned to them', ''],
  [2, 10, 'Open lead, call, update stage', 'Follow up, Interested, USV, RSV, FN', ''],
  [2, 11, 'Closed: send closing request', 'closing date + time. Lead keeps its stage', 'warn'],
  [1, 11, 'Closing request arrives', 'bell + card on Home, Deals > Requests', 'warn'],
  [1, 12, 'Approve or Reject', 'buttons on Home, Deals and the lead page', 'warn'],
  [2, 12, 'Result', 'Approved: lead is Booked. Rejected: back to its stage', 'ok'],
];
const fill = {
  start: ['#0E1E3D', '#fff', '#9FB0CF'], key: ['#fff', '#101828', '#475467'], warn: ['#FFFAEB', '#B54708', '#B54708'],
  ok: ['#ECFDF3', '#067647', '#067647'], '': ['#fff', '#101828', '#475467'],
};
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const wrap = (s, n) => {
  const w = s.split(' '); const out = []; let cur = '';
  for (const x of w) { if ((cur + ' ' + x).trim().length > n) { out.push(cur); cur = x; } else cur = (cur + ' ' + x).trim(); }
  if (cur) out.push(cur);
  return out;
};
const H = ry(13) + 30;
const p = [];
p.push('<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" font-family="Segoe UI, Poppins, Arial, sans-serif">');
p.push('<defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#475467"/></marker>');
p.push('<marker id="arw" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#F79009"/></marker></defs>');
p.push('<rect width="' + W + '" height="' + H + '" fill="#F5F7FB"/>');
p.push('<text x="' + W / 2 + '" y="36" text-anchor="middle" font-size="24" font-weight="700" fill="#0E1E3D">SiteCRM: who does what</text>');
p.push('<text x="' + W / 2 + '" y="60" text-anchor="middle" font-size="13" fill="#475467">Top to bottom is the order things happen. Dashed arrows between columns are hand-offs.</text>');
lanes.forEach((l, i) => {
  p.push('<rect x="' + laneX(i) + '" y="' + (TOP - 24) + '" width="' + LANE + '" height="' + (H - TOP - 6) + '" rx="18" fill="' + l.bg + '" stroke="' + l.c + '" stroke-opacity=".35"/>');
  p.push('<rect x="' + laneX(i) + '" y="' + (TOP - 24) + '" width="' + LANE + '" height="40" rx="18" fill="' + l.c + '"/><rect x="' + laneX(i) + '" y="' + (TOP - 4) + '" width="' + LANE + '" height="20" fill="' + l.c + '"/>');
  p.push('<text x="' + cx(i) + '" y="' + (TOP + 2) + '" text-anchor="middle" font-size="15" font-weight="700" fill="#fff" letter-spacing="1">' + l.name + '</text>');
});
// vertical connectors inside each lane
lanes.forEach((_, i) => {
  const mine = steps.filter(s => s[0] === i).sort((a, b) => a[1] - b[1]);
  for (let k = 0; k < mine.length - 1; k++) {
    const a = mine[k], b = mine[k + 1];
    p.push('<line x1="' + cx(i) + '" y1="' + (ry(a[1]) + BH) + '" x2="' + cx(i) + '" y2="' + (ry(b[1]) - 2) + '" stroke="#475467" stroke-width="2" marker-end="url(#ar)"/>');
  }
});
// hand-offs between lanes
const hand = [
  [[0, 4], [1, 5], 'login details'],
  [[1, 7], [2, 8], 'executive account created'],
  [[1, 8], [2, 9], 'lead appears for the executive'],
  [[2, 11], [1, 11], 'closing request'],
  [[1, 12], [2, 12], 'approve / reject'],
];
hand.forEach(([a, b, label]) => {
  const la = a[0], ra = a[1], lb = b[0], rb = b[1];
  const warn = label.indexOf('request') >= 0 || label.indexOf('approve') >= 0;
  const col = warn ? '#F79009' : '#475467';
  const mk = warn ? 'arw' : 'ar';
  const x1 = la < lb ? cx(la) + BW / 2 : cx(la) - BW / 2;
  const x2 = la < lb ? cx(lb) - BW / 2 : cx(lb) + BW / 2;
  const y1 = ry(ra) + BH / 2, y2 = ry(rb) + BH / 2;
  if (ra === rb) {
    p.push('<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + col + '" stroke-width="2.5" stroke-dasharray="7 5" marker-end="url(#' + mk + ')"/>');
  } else {
    const mx = (x1 + x2) / 2;
    p.push('<path d="M' + x1 + ',' + y1 + ' C' + mx + ',' + y1 + ' ' + mx + ',' + y2 + ' ' + x2 + ',' + y2 + '" fill="none" stroke="' + col + '" stroke-width="2.5" stroke-dasharray="7 5" marker-end="url(#' + mk + ')"/>');
  }
  const lx = (x1 + x2) / 2, ly = (y1 + y2) / 2 - 6;
  const tw = label.length * 6.6 + 16;
  p.push('<rect x="' + (lx - tw / 2) + '" y="' + (ly - 14) + '" width="' + tw + '" height="21" rx="10" fill="#fff" stroke="' + col + '"/><text x="' + lx + '" y="' + (ly + 1) + '" text-anchor="middle" font-size="11.5" font-weight="600" fill="' + (warn ? '#B54708' : '#344054') + '">' + esc(label) + '</text>');
});
// boxes
steps.forEach(([l, r, t, s, k]) => {
  const f = fill[k]; const bg = f[0], fg = f[1], sub = f[2];
  const x = cx(l) - BW / 2, y = ry(r);
  const stroke = k === 'start' ? '#0E1E3D' : k === 'warn' ? '#FEDF89' : k === 'ok' ? '#A6F4C5' : lanes[l].c;
  p.push('<rect x="' + x + '" y="' + y + '" width="' + BW + '" height="' + BH + '" rx="12" fill="' + bg + '" stroke="' + stroke + '" stroke-width="' + (k === 'key' ? 2.5 : 1.5) + '"/>');
  p.push('<text x="' + cx(l) + '" y="' + (y + 24) + '" text-anchor="middle" font-size="14" font-weight="700" fill="' + fg + '">' + esc(t) + '</text>');
  wrap(s, 46).slice(0, 2).forEach((ln, i) => { p.push('<text x="' + cx(l) + '" y="' + (y + 41 + i * 13) + '" text-anchor="middle" font-size="11" fill="' + sub + '">' + esc(ln) + '</text>'); });
});
p.push('</svg>');
fs.writeFileSync(__dirname + '/SiteCRM-role-flow.svg', p.join('\n'));
console.log('written');
