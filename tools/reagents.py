"""Reagent finder data: for every crafting material in WoW Forever, what you can make with it, at what skill, where
to get the recipe and what it costs, and whether crafting beats just selling the materials. Uses data/prof_money.json
(recipes + today's prices), data/recipes.json (vendor patterns) and item icons. Writes data/reagents.json for
reagents.js (the "Reagents" tab). Runs after the daily price job."""
import json, os
PM = json.load(open('data/prof_money.json')); DB = json.load(open('data/prof_db.json')); RC = json.load(open('data/recipes.json'))
I = DB['items']; AHP = json.load(open('data/ah_prices.json'))['p']
icons = {}; what = {}
for f in ('data/loot_items.json', 'data/prof_items.json'):
    if os.path.exists(f):
        for k, v in json.load(open(f)).items():
            if v.get('icon') and not str(v['icon']).isdigit(): icons[int(k)] = v['icon']
            bits = [x for x in (v.get('slot') if v.get('slot') not in (None, 'Non-equippable') else None, v.get('type') if v.get('type') not in (None, 'Junk', 'Miscellaneous') else None) if x]
            line = ' · '.join(bits + (v.get('stats') or [])[:3])
            use = '; '.join(v.get('spells') or [])[:160]
            what[int(k)] = [line, use, v.get('req') or '']
# trainers by profession, with the highest rank each one teaches
RANK = [('Artisan', 4), ('Expert', 3), ('Journeyman', 2), ('Apprentice', 1)]
TR = {}
for t in json.load(open('data/trainers.json')):
    rk = next((r for w, r in RANK if w in (t.get('sub') or '')), 1)
    TR.setdefault(t['p'], []).append([t['n'], t.get('sub') or '', t.get('zn') or '', round(t.get('x') or 0), round(t.get('y') or 0), rk, t.get('z') or 0, t.get('id') or 0, round(t.get('x') or 0, 1), round(t.get('y') or 0, 1)])
vend = {}
for prof, L in RC.items():
    for r in L:
        nm = r['n'].split(': ', 1)[-1]
        vend[(prof, nm)] = [r.get('c') or 0, r.get('sk') or 0, [[v['n'], v.get('zn', ''), round(v.get('x', 0)), round(v.get('y', 0)), v.get('z') or 0, v.get('id') or 0, v.get('sub') or '', round(v.get('x', 0), 1), round(v.get('y', 0), 1)] for v in r.get('v', [])[:4]]]
AHP = json.load(open('data/ah_prices.json'))['p']
PATID = {(prof, r.get('i') or r['n']): r['p'][0] for prof, L in DB['p'].items() for r in L if r.get('p')}
R = []; ids = set()
try: OV = json.load(open('data/prof_overrides.json'))
except FileNotFoundError: OV = {}
for prof, L in PM['p'].items():
    for r in L:
        o = OV.get(r['n'])
        if o: r['r'] = [[a, o.get('r', {}).get(str(a), c)] for a, c in r['r']]
        pat = vend.get((prof, r['n'])) if r['s'] == 'V' else None
        ah = r.get('ah') or [0, 0]
        pid = PATID.get((prof, r['i'] or r['n'])) if r['s'] == 'P' else None
        pah = AHP.get(str(pid)) if pid else None
        R.append([prof, r['n'], r['i'], r['m'], r['c'], r['r'], r['l'], r['s'], r['mv'], ah[0], ah[1], r.get('v', 0), pat, [pid, pah[0] if pah else 0, pah[2] if pah else 0] if pid else None])
        ids.add(r['i']); ids |= {a for a, c in r['r']}
ids.discard(0)
items = {i: [I[str(i)][0], I[str(i)][1], icons.get(i, ''), what.get(i, ['', '', ''])] for i in ids if str(i) in I}
price = {}
for i in ids:
    a = AHP.get(str(i)); v = (I.get(str(i)) or [0, 0, 0])[2]
    if a or v: price[i] = [a[1] if a else 0, a[2] if a else 0, v]
json.dump({'at': PM['at'], 'items': items, 'R': R, 'price': price, 'tr': TR}, open('data/reagents.json', 'w'), separators=(',', ':'))
print(len(R), 'recipes', len(items), 'items', sum(1 for v in items.values() if v[2]), 'with icons', os.path.getsize('data/reagents.json'), 'bytes')
