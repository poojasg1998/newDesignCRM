/**
 * Records a walkthrough of the SiteCRM app: it drives a headless Chrome through the real screens
 * (super admin > admin > executive > approval), takes a screenshot at each step and then builds a WebM video from them.
 * Needs: the app running on BASE, Chrome installed, Node 22+. No extra packages.
 *   node docs/record-demo.js
 */
const { spawn } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');

const BASE = process.env.BASE || 'http://localhost:4310';
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const OUT = path.join(__dirname, 'demo');
fs.mkdirSync(OUT, { recursive: true });
for (const f of fs.readdirSync(OUT)) if (f.endsWith('.png')) fs.unlinkSync(path.join(OUT, f));

const sleep = ms => new Promise(r => setTimeout(r, ms));

async function main() {
  const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sc-demo-'));
  const chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--remote-debugging-port=9333', '--user-data-dir=' + userDir, 'about:blank'], { stdio: 'ignore' });
  let ver;
  for (let i = 0; i < 40; i++) { try { ver = await (await fetch('http://127.0.0.1:9333/json/version')).json(); break; } catch { await sleep(250); } }
  if (!ver) throw new Error('Chrome did not start');
  const targets = await (await fetch('http://127.0.0.1:9333/json/list')).json();
  const page = targets.find(t => t.type === 'page');
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise(r => (ws.onopen = r));
  let id = 0; const pending = new Map();
  ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id && pending.has(d.id)) { pending.get(d.id)(d); pending.delete(d.id); } };
  const send = (method, params = {}) => new Promise(res => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async expr => { const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); return r.result && r.result.result ? r.result.result.value : undefined; };

  await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  await send('Emulation.setTouchEmulationEnabled', { enabled: true });

  const frames = [];
  const shot = async (caption) => {
    const r = await send('Page.captureScreenshot', { format: 'png' });
    const name = 'f' + String(frames.length + 1).padStart(2, '0') + '.png';
    fs.writeFileSync(path.join(OUT, name), Buffer.from(r.result.data, 'base64'));
    frames.push({ file: name, role: caption[0], title: caption[1], text: caption[2] });
    console.log('frame', name, caption[1]);
  };
  const go = async p => { await send('Page.navigate', { url: BASE + p }); await sleep(2200); };
  const click = async (sel, text, wait = 900) => {
    const r = await ev('(()=>{const els=[...document.querySelectorAll(' + JSON.stringify(sel) + ')];const e=els.find(x=>x.textContent.trim().includes(' + JSON.stringify(text) + '));if(!e)return "NOTFOUND";e.click();return "ok"})()');
    if (r !== 'ok') console.log('  ! not found:', sel, text);
    await sleep(wait);
  };
  const type = async (sel, val, i = 0) => {
    const r = await ev('(()=>{const e=document.querySelectorAll(' + JSON.stringify(sel) + ')[' + i + '];if(!e)return "NOTFOUND";const proto=e.tagName==="TEXTAREA"?HTMLTextAreaElement.prototype:HTMLInputElement.prototype;Object.getOwnPropertyDescriptor(proto,"value").set.call(e,' + JSON.stringify(val) + ');e.dispatchEvent(new Event("input",{bubbles:true}));return "ok"})()');
    if (r !== 'ok') console.log('  ! no input:', sel);
    await sleep(250);
  };
  const scroll = async (sel, y) => { await ev('(()=>{const e=document.querySelector(' + JSON.stringify(sel) + ');if(e)e.scrollTop=' + y + '})()'); await sleep(500); };
  const signOut = async () => { await ev("sessionStorage.removeItem('sitecrm.session')"); await go('/login'); };
  const login = async (user, pwd) => {
    await type('input[name=username]', user); await type('input[name=password]', pwd);
  };

  // ---------- start clean ----------
  await go('/login');
  await ev('localStorage.clear(); sessionStorage.clear();');
  await go('/login');

  // 1. SUPER ADMIN
  await shot(['SUPER ADMIN', 'Sign in page', 'Everyone signs in on the same page. The account decides what they see.']);
  await login('superadmin', 'Super@123');
  await shot(['SUPER ADMIN', 'Sign in as the super admin', 'The super admin creates accounts for clients.']);
  await click('.lg-card .btn', 'Sign in', 1800);
  await shot(['SUPER ADMIN', 'Client accounts console', 'Every client admin account is listed here, with a switch to turn it on or off.']);
  await click('.lk', 'Add admin', 900);
  await type('input[name=company]', 'GR Properties'); await type('input[name=name]', 'Pooja'); await type('input[name=username]', 'pooja'); await type('input[name=password]', 'Pooja@123');
  await shot(['SUPER ADMIN', 'Add an admin account', 'Client name, admin name, username and password.']);
  await scroll('.sheet', 380);
  await click('.ph-row', 'Add executive', 600);
  await shot(['SUPER ADMIN', 'Choose the features', 'Switch on only what this client should get: add lead, add executive, stage updates and modules.']);
  await scroll('.sheet', 99999);
  await shot(['SUPER ADMIN', 'Save the admin', 'Then give the username and password to the client.']);
  await click('.sheet .btn', 'Create admin', 1200);
  await shot(['SUPER ADMIN', 'Admin created', 'The new admin now appears in the list.']);

  // 2. ADMIN
  await signOut();
  await login('pooja', 'Pooja@123');
  await shot(['ADMIN', 'The admin signs in', 'Pooja uses the username and password the super admin gave her.']);
  await click('.lg-card .btn', 'Sign in', 2200);
  await shot(['ADMIN', 'Home (admin view)', 'All numbers start at 0. The admin sees every lead of the team.']);
  await click('.tabbar a', 'More', 1200);
  await shot(['ADMIN', 'More: only allowed modules', 'Add executive is here because the super admin switched it on.']);
  await click('a.dse', 'Add executive', 900);
  await type('input[name=name]', 'Kiran'); await type('input[name=username]', 'kiran'); await type('input[name=password]', 'Kiran@123');
  await shot(['ADMIN', 'Add an executive', 'Name, username and password for the new executive.']);
  await click('.sheet .btn', 'Add executive', 1200);
  await click('.row', 'Team', 1200);
  await shot(['ADMIN', 'Team page', 'Kiran now appears. The admin can switch an executive on or off.']);
  await go('/home');
  await click('.tabbar .fab', '', 900);
  await shot(['ADMIN', 'Quick create', 'Add lead is available because the feature is on.']);
  await click('.qg a', 'Add lead', 1500);
  await type('input[name=name]', 'Anita Rao'); await type('input[name=phone]', '9845012367'); await type('input[name=budget]', 'Rs 90 L');
  await ev('document.querySelectorAll("sc-select .trg")[1].scrollIntoView({block:"center"})'); await sleep(300);
  await ev('document.querySelectorAll("sc-select .trg")[1].click()'); await sleep(600);
  await shot(['ADMIN', 'Add lead and assign', 'The dropdown lists only this admin\'s own executives, with search.']);
  await click('.opt', 'Kiran', 500);
  await click('.bbar .btn', 'Save lead', 1800);
  await shot(['ADMIN', 'Leads list', 'The new lead is in the New tab. Tabs follow the stages the admin may use.']);
  await click('.lc', 'Anita', 1800);
  await shot(['ADMIN', 'Lead details', 'Header, next action, stage steps, assignment and history.']);
  await click('.bbar .btn', 'Update status', 1000);
  await click('.ch3 a', 'Interested', 500);
  await shot(['ADMIN', 'Update status', 'Only the stage updates this account has are shown.']);
  await click('.sheet .btn', 'Save', 1500);
  await shot(['ADMIN', 'Stage updated', 'The lead moved to Interested and the history shows it.']);

  // 3. EXECUTIVE
  await signOut();
  await login('kiran', 'Kiran@123');
  await click('.lg-card .btn', 'Sign in', 2200);
  await shot(['EXECUTIVE', 'The executive signs in', 'Kiran sees only the leads assigned to him.']);
  await go('/leads');
  await shot(['EXECUTIVE', 'My leads', 'Anita Rao, assigned by the admin, is here.']);
  await click('.lc', 'Anita', 1800);
  await click('.bbar .btn', 'Update status', 1000);
  await click('.ch3 a', 'Closed', 600);
  await shot(['EXECUTIVE', 'Close the deal', 'An executive cannot book a deal alone. Closing needs a date and time, and goes to the admin.']);
  await click('.sheet .btn', 'Send request', 1600);
  await shot(['EXECUTIVE', 'Closing request sent', 'The lead waits for the admin to approve.']);

  // 4. ADMIN APPROVES
  await signOut();
  await login('pooja', 'Pooja@123');
  await click('.lg-card .btn', 'Sign in', 2200);
  await shot(['ADMIN', 'The admin sees the request', 'A card and the bell on Home show the waiting closing request.']);
  await click('a.dse', 'closing request', 900);
  await shot(['ADMIN', 'Approve or reject', 'Who asked, the closing date and time, then Approve or Reject.']);
  await click('.sheet .btn', 'Approve', 1500);
  await scroll('.view', 330);
  await shot(['ADMIN', 'Deal booked', 'Approved: the lead is Closed. The pipeline and the Deals page are updated.']);

  fs.writeFileSync(path.join(OUT, 'frames.json'), JSON.stringify(frames));

  // ---------- build the video in the browser from the screenshots ----------
  let saved = null;
  const server = http.createServer((req, res) => {
    if (req.method === 'POST' && req.url === '/save') {
      const chunks = []; req.on('data', c => chunks.push(c));
      req.on('end', () => { saved = Buffer.concat(chunks); fs.writeFileSync(path.join(OUT, 'SiteCRM-demo.webm'), saved); res.end('ok'); });
      return;
    }
    const f = path.join(__dirname, req.url === '/compose.html' ? 'compose.html' : path.join('demo', decodeURIComponent(req.url.slice(1))));
    if (!fs.existsSync(f)) { res.statusCode = 404; return res.end('no'); }
    res.setHeader('Content-Type', f.endsWith('.html') ? 'text/html' : f.endsWith('.json') ? 'application/json' : f.endsWith('.png') ? 'image/png' : 'application/octet-stream');
    fs.createReadStream(f).pipe(res);
  }).listen(9444);
  await send('Emulation.clearDeviceMetricsOverride');
  await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: 'http://127.0.0.1:9444/compose.html' });
  for (let i = 0; i < 600 && !saved; i++) await sleep(500);
  server.close(); ws.close(); chrome.kill();
  console.log(saved ? 'VIDEO SAVED ' + (saved.length / 1e6).toFixed(1) + ' MB' : 'video failed');
  process.exit(0);
}
main().catch(e => { console.error(e); process.exit(1); });
