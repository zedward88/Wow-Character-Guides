// Score items with a guide page's own scorer (GPARSE, GW, talents). node score_page.js <page.html> < [[id, item tuple, level]...]
const fs = require('fs'), L = fs.readFileSync(process.argv[2], 'utf8').split('\n');
const at = p => L.findIndex(x => x.includes(p));
const a = at('const GW='), b = at('const GSC='), t = L.findIndex(x => x.startsWith('const TAL='));
let te = t; while (te < L.length) { try { new Function(L.slice(t, te + 1).join('\n')); break } catch (e) { te++ } }
const src = 'var window={};var ARM={level:60};' + L.slice(t, te + 1).join('\n').replace(/^const TAL=/, 'var TAL=') + '\n;window.TALREF=TAL;\n' + L.slice(a, b + 1).join('\n');
const SL = { 'Ranged': 'Ranged', 'Ranged Right': 'Ranged' };
const f = new Function('P', src + "\nconst o={};for(const [id,t,lv] of P)o[id]=Math.round(GSC(t,/^Ranged/.test(t[2])?'Ranged':'Weapon',lv)*10)/10;return o");
console.log(JSON.stringify(f(JSON.parse(fs.readFileSync(0, 'utf8')))));
