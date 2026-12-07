"""Reagent finder data: every crafting recipe in WoW Forever and what goes into it, plus today's prices.
Writes data/reagents.json, read by reagents.js (the "Reagents" tab). Runs after the daily price job."""
import json
DB = json.load(open('data/prof_db.json')); AH = json.load(open('data/ah_prices.json'))
I = DB['items']; P = AH['p']
R = []; ids = set()
for prof, L in DB['p'].items():
    for r in L:
        if not r['r']: continue
        if not r['i'] and prof != 'Enchanting': continue
        R.append([prof, r['n'], r['i'], r['m'] or 1, r['c'][1:], r['r']])
        ids.add(r['i']); ids |= {a for a, c in r['r']}
ids.discard(0)
items = {i: [I[str(i)][0], I[str(i)][1]] for i in ids if str(i) in I}
price = {}
for i in ids:
    a = P.get(str(i)); v = (I.get(str(i)) or [0, 0, 0])[2]
    if a or v: price[i] = [a[1] if a else 0, a[2] if a else 0, v]
json.dump({'at': AH['at'], 'items': items, 'R': R, 'price': price}, open('data/reagents.json', 'w'), separators=(',', ':'))
import os; print(len(R), 'recipes', len(items), 'items', os.path.getsize('data/reagents.json'), 'bytes')
