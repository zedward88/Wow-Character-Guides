"""Money view for profession guides: joins the WoW Forever recipe data (data/prof_db.json), today's auction house
prices (data/ah_prices.json) and vendor recipe info (data/recipes.json). Writes data/prof_money.json, which the
guides' Professions tab reads (profmoney.js). Runs after the daily price job."""
import json, re, glob

DB = json.load(open('data/prof_db.json')); AH = json.load(open('data/ah_prices.json')); RC = json.load(open('data/recipes.json'))
I = DB['items']; PR = AH['p']
PROFS = ['Leatherworking', 'Blacksmithing', 'Mining', 'Tailoring', 'Engineering', 'Alchemy', 'Enchanting', 'Cooking', 'First Aid']
MINED = {2770, 2771, 2775, 2772, 2776, 3858, 7911, 10620, 11370, 2835, 2836, 2838, 7912, 12365, 2840, 3576, 2842, 3575, 3577, 6037, 3860, 12359, 3859, 2841, 3857, 774, 818, 1210, 1206, 1705, 1529, 7909, 3864, 7910, 12361, 12799, 12364, 12800}
SKINNED = {2934, 2318, 783, 2319, 4232, 4234, 4235, 4304, 8169, 8170, 8171, 8154, 8167, 15412, 15417, 15416, 15414, 15415}
VENDOR = {6217, 4470, 4399, 4400, 2678, 2692, 3713, 159, 1179, 2665, 30817, 2880, 3466, 2901, 5956, 3857, 2320, 2321, 4291, 8343, 14341, 4289, 15409, 2324, 2604, 2605, 4340, 4341, 4342, 6260, 6261, 2325, 10290, 3371, 3372, 8925}
# when the route itself uses a recipe at a lower skill than our estimate, trust the route
route_start = {}
for f in glob.glob('*.html'):
    s = open(f, encoding='utf-8').read(); m = re.search(r'const PROF=(\[.*?\]);\n', s)
    if not m: continue
    for p in json.loads(m.group(1)):
        for r in p.get('rows', []):
            if isinstance(r, list) and len(r) == 3 and isinstance(r[2], list) and r[2] and isinstance(r[2][0], list) and len(r[2][0]) > 2:
                a = int(str(r[0]).split('-')[0]); nm = r[2][0][1]
                route_start[(p['n'], nm)] = min(a, route_start.get((p['n'], nm), 999))


def ah(i):
    v = PR.get(str(i)); return [v[1], v[2]] if v else None


def own_value(i):
    """What one of your own items is worth if you sold it instead (after the 5% AH cut), or vendor."""
    a = ah(i); vend = (I.get(str(i)) or [0, 0, 0])[2]
    return max(int(a[0] * .95) if a and a[1] >= 3 else 0, vend)


def buy_cost(i):
    if i in VENDOR: return (I.get(str(i)) or [0, 0, 0, 0])[3]
    a = ah(i); return a[0] if a else None


PRODUCTS = {x['i'] for L in DB['p'].values() for x in L if x['r']}
GATHERED = {a for L in DB['p'].values() for x in L for a, c in x['r'] if a not in PRODUCTS}
out = {'at': AH['at'], 'house': AH['house'], 'p': {}, 'skin': {}}
vend_pat = {}
for prof, L in RC.items():
    for r in L: vend_pat[r['id']] = [r.get('sk'), r.get('c')]
for prof in PROFS:
    recs = []
    for r in DB['p'][prof]:
        if not r['r'] or (not r['i'] and prof != 'Enchanting'): continue
        it = I.get(str(r['i'])) or ['', 0, 0, 0, 0, 0]
        yellow, green, grey = r['c'][1], r['c'][2], r['c'][3]
        pat = r.get('p'); src = 'T'
        if pat:
            if pat[0] in vend_pat: src = 'V'; learn = vend_pat[pat[0]][0] or pat[1]
            else: src = 'P'; learn = pat[1]
        else:
            learn = max(1, yellow - 15)
        learn = min(learn, route_start.get((prof, r['n']), 999))
        mats = r['r']; mv = sum(own_value(a) * c for a, c in mats)
        bc = [buy_cost(a) for a, c in mats]
        mb = sum((b or 0) * c for (a, c), b in zip(mats, bc)) if all(b is not None for b in bc) else None
        own_set = SKINNED if prof == 'Leatherworking' else MINED if prof in ('Blacksmithing', 'Mining', 'Engineering') else GATHERED
        made_here = {x['i'] for x in DB['p'][prof] if x['r']}
        recs.append({'n': r['n'], 'i': r['i'], 'm': r['m'] or 1, 'q': it[1], 'l': learn, 'c': [yellow, green, grey], 's': src,
                     'r': mats, 'mv': mv, 'mb': mb, 'own': all(a in own_set or a in VENDOR or a in made_here for a, c in mats),
                     'ah': ah(r['i']), 'v': it[2], 'rl': it[4], 'eq': it[5] > 0})
    out['p'][prof] = recs
# skinned goods: what each sells for, and what it turns into
names = {}
for i in SKINNED | MINED | VENDOR | GATHERED | {x for p in out['p'].values() for rr in p for x, _ in rr['r']} | {rr['i'] for p in out['p'].values() for rr in p}:
    if str(i) in I: names[i] = I[str(i)][0]
out['n'] = names
RAW = SKINNED | MINED | {a for p in out['p'].values() for rr in p for a, _ in rr['r']}
out['skin'] = {i: {'ah': ah(i), 'v': (I.get(str(i)) or [0, 0, 0])[2]} for i in RAW}
out['vend'] = {i: (I.get(str(i)) or [0, 0, 0, 0])[3] for i in VENDOR}
json.dump(out, open('data/prof_money.json', 'w'), separators=(',', ':'))
import os; print('recipes', {k: len(v) for k, v in out['p'].items()}, 'bytes', os.path.getsize('data/prof_money.json'))
