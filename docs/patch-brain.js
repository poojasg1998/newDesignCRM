// The first version of the stage-question code lost its backslashes (\b became a backspace character, \s became s). Put them back.
const fs = require('fs');
const f = 'G:/NewDesign/sitecrm-app/src/app/core/crm-brain.ts';
let s = fs.readFileSync(f, 'utf8');
const BS = String.fromCharCode(92);   // backslash
const BK = String.fromCharCode(8);    // backspace
const before = (s.match(new RegExp(BK, 'g')) || []).length;
s = s.split(BK).join(BS + 'b');
s = s.split('/^s*(how (do|to|can|should)').join('/^' + BS + 's*(how (do|to|can|should)');
fs.writeFileSync(f, s);
console.log('fixed backspaces:', before);
const lines = s.split('\n').filter(l => l.includes('STAGE_WORDS') || l.includes('how (do|to'));
console.log(lines.map(l => l.slice(0, 160)).join('\n'));
