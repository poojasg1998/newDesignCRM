// Builds docs/SiteCRM-flow.pdf: the "who does what" swimlane image first, then the detailed flow sections.
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const dir = __dirname;
let html = fs.readFileSync(path.join(dir, 'SiteCRM-flow-chart.html'), 'utf8');
const svg = fs.readFileSync(path.join(dir, 'SiteCRM-role-flow.svg'), 'utf8').replace(/<svg /, '<svg style="width:100%;height:auto;display:block" ');

const extraCss = `
  @page{size:A4;margin:12mm}
  .pg1{page-break-after:always;break-after:page}
  .pg1 h1{font-size:22px;margin-bottom:2px}
  .pg1 .sub{margin-bottom:10px}
  .card,.row,.split,table{page-break-inside:avoid;break-inside:avoid}
  h2{page-break-after:avoid;break-after:avoid}
  body{padding:0;background:#fff}
`;
html = html.replace('</style>', extraCss + '</style>');
// first page: title + the swimlane picture
html = html.replace(/<h1>[\s\S]*?<\/p>\s*<div class="legend">/, m => m); // keep structure, we build our own head below
const start = html.indexOf('<div class="wrap">') + '<div class="wrap">'.length;
const afterHead = html.indexOf('<h2>1. Sign in and who goes where</h2>');
const page1 = '<div class="pg1"><h1>SiteCRM mobile app: who does what</h1><p class="sub">Super admin, admin and executive. Top to bottom is the order things happen.</p>' + svg + '</div>';
html = html.slice(0, start) + page1 + html.slice(afterHead);
const out = path.join(dir, 'SiteCRM-flow-print.html');
fs.writeFileSync(out, html);

const chrome = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const pdf = path.join(dir, 'SiteCRM-flow.pdf');
execFileSync(chrome, ['--headless=new', '--disable-gpu', '--no-pdf-header-footer', '--print-to-pdf=' + pdf, 'file:///' + out.replace(/\\/g, '/')], { stdio: 'ignore' });
console.log('PDF written', fs.statSync(pdf).size, 'bytes');
