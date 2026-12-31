// Usage: node tools/armory_fetch.js <outdir>
// Reads the Blizzard Armory page of every published guide (top-folder *.html, not preview-*) and saves
// <outdir>/<guide>.json, using the same extractor as the browser (tools/armory_extract.js).
// Prints one line per guide; a guide that fails is skipped. Exits 1 only if every guide failed.
const fs = require('fs'), vm = require('vm');
const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
const extract = fs.readFileSync('tools/armory_extract.js', 'utf8');
const LINK = /https:\/\/worldofwarcraft\.blizzard\.com\/en-us\/forever\/us\/armory\/character\/[a-z0-9-]+/;
const UA = 'Mozilla/5.0 (WoW Forever guides; github.com/zedward88/Wow-Character-Guides)';
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  let ok = 0, bad = 0;
  for (const f of fs.readdirSync('.').filter(f => f.endsWith('.html') && !f.startsWith('preview-')).sort()) {
    const s = fs.readFileSync(f, 'utf8'), a = s.indexOf('const ARMX=');
    const m = (a >= 0 && s.slice(a).match(LINK)) || s.match(LINK);
    if (!m) continue;
    const url = m[0];
    let err;
    for (let i = 0; i < 2; i++) {
      try {
        const r = await fetch(url, { headers: { 'User-Agent': UA } });
        if (!r.ok) throw new Error('HTTP ' + r.status);
        const h = await r.text();
        const title = ((h.match(/<title[^>]*>([^<]*)/) || [])[1] || '').replace(/&#x27;|&#39;/g, "'").replace(/&amp;/g, '&').trim();
        const j = vm.runInNewContext(extract, { document: { title, documentElement: { innerHTML: h } }, location: { href: url } });
        const o = JSON.parse(j);
        if (!o.name || !o.level || !Object.keys(o.gear).length || !o.armx.specs.length) throw new Error('page is missing the character data');
        fs.writeFileSync(`${out}/${f.replace('.html', '.json')}`, j);
        console.log(`OK ${f} ${o.name} level ${o.level} gear ${Object.keys(o.gear).length}`); ok++; err = null; break;
      } catch (e) { err = e; await sleep(5000); }
    }
    if (err) { console.log(`::warning::SKIPPED ${f} ${url} ${err.message}`); bad++; }
    await sleep(3000);
  }
  if (!ok) { console.log('::error::No Armory page could be read'); process.exit(1); }
})();
