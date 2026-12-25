/* Level 40-60 data for the character guides. Load it BEFORE the other shared scripts: it adds the level 40-60 quests,
   dungeons, loot and crafted gear (data/l60/, built by tools/d60/build_overlay.py) to the shared data files as they load.
   Guides that don't load this file keep their level 10-39 data. */
(function () {
  const BASE = (document.currentScript && document.currentScript.src || '').replace(/[^/]*$/, ''), V = '1', real = window.fetch.bind(window), X = {};
  const extra = n => X[n] || (X[n] = real(BASE + 'data/l60/' + n + '.json?v=' + V).then(r => r.ok ? r.json() : null).catch(() => null));
  const MERGE = {
    quests: (a, b) => { Object.assign(a.q, b.q); Object.assign(a.zones, b.zones) },
    quest_rewards: (a, b) => { a.q = Object.assign({}, b.q, a.q); a.items = Object.assign({}, b.items, a.items) },
    quest_givers: (a, b) => { for (const k in b) if (!a[k]) a[k] = b[k] },
    dungeon_guides: (a, b) => { a.d = a.d.concat(b.d); for (const d of a.d) if (b.add[d.k]) d.quests = d.quests.concat(b.add[d.k]) },
    dungeon_loot: (a, b) => { Object.assign(a.d, b.d); a.items = Object.assign({}, b.items, a.items) },
    gear_alt: (a, b) => { for (const i of b.drop || []) delete a.c[i]; Object.assign(a.c, b.c); a.qi = Object.assign({}, b.qi, a.qi); for (const k in b.q) a.q[k] = (a.q[k] || []).concat(b.q[k].filter(x => !(a.q[k] || []).some(y => y[0] === x[0]))) },
    class_skills: (a, b) => { for (const c in b.c) { const L = a.c[c] && a.c[c].levels; if (!L) continue; let run = L[L.length - 1].run; for (const x of b.c[c]) { run += x.t; L.push(Object.assign({ run }, x)) } } }
  };
  window.fetch = (u, o) => {
    const m = /(?:^|\/)(quests|quest_rewards|quest_givers|dungeon_guides|dungeon_loot|gear_alt|class_skills)(?:-next)?\.json/.exec(String(u && u.url || u));
    if (!m || /\/l60\//.test(String(u && u.url || u))) return real(u, o);
    return Promise.all([real(u, o), extra(m[1])]).then(([r, b]) => !r.ok || !b ? r : r.json().then(a => { MERGE[m[1]](a, b); return { ok: true, status: 200, json: () => Promise.resolve(a) } }));
  };
  // Short names and level ranges, read by the dungeon and gear script: key: [name, short name, level range, word to spot in a source line]
  window.L60 = {
    krol: ["Krol'dok Stronghold", "Krol'dok Stronghold", [40, 47], "Krol'dok"], zf: ["Zul'Farrak", "Zul'Farrak", [44, 54], "Zul'Farrak"], mara: ['Maraudon', 'Maraudon', [46, 55], 'Maraudon'],
    alcaz: ['Alcaz Island Prison', 'Alcaz Prison', [48, 55], 'Alcaz'], st: ['The Sunken Temple', 'Sunken Temple', [50, 60], 'Sunken Temple'], brd: ['Blackrock Depths', 'Blackrock Depths', [52, 60], 'Blackrock Depths'],
    dme: ['Dire Maul East', 'Dire Maul East', [54, 60], 'Dire Maul East'], lbrs: ['Lower Blackrock Spire', 'Lower Blackrock Spire', [55, 60], 'Lower Blackrock Spire'], bmh: ['Blackmaw Hold', 'Blackmaw Hold', [55, 60], 'Blackmaw Hold'],
    dmw: ['Dire Maul West', 'Dire Maul West', [56, 60], 'Dire Maul West'], dmn: ['Dire Maul North', 'Dire Maul North', [56, 60], 'Dire Maul North'], sht: ["The Shaper's Terrace", "Shaper's Terrace", [58, 60], "Shaper's Terrace"],
    stl: ['Stratholme: Living side', 'Stratholme (Living)', [58, 60], 'Stratholme (Living)'], stu: ['Stratholme: Undead side', 'Stratholme (Undead)', [58, 60], 'Stratholme (Undead)'], scholo: ['Scholomance', 'Scholomance', [58, 60], 'Scholomance'], ubrs: ['Upper Blackrock Spire', 'Upper Blackrock Spire', [59, 60], 'Upper Blackrock Spire']
  };
})();
