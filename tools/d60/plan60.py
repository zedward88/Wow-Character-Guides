"""Pick gear for each level bracket from 45 to 60 out of the shared data (dungeon loot, quest rewards, crafts), scored with a guide's own
gear weights. Prints a report, or import it: P = picks(...).
P.brackets: [{lv, rows:[(slot, kind d/q/c, id, wear level, source text, percent better)]}]"""
import json, os, re, subprocess
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))) + '/'
J = lambda f: json.load(open(R + f))
QN = {'POOR': 0, 'COMMON': 1, 'UNCOMMON': 2, 'RARE': 3, 'EPIC': 4, 'LEGENDARY': 5}
SLOT = {'Robe': 'Chest', 'Finger': 'Rings', 'Two-Hand': 'Weapon', 'One-Hand': 'Weapon', 'Main Hand': 'Weapon', 'Ranged Right': 'Ranged', 'Off Hand': 'Off hand', 'Held In Off-hand': 'Off hand'}
DN = {'ulda': ('Uldaman', 41), 'rfd': ('Razorfen Downs', 39), 'krol': ("Krol'dok Stronghold", 42), 'zf': ("Zul'Farrak", 45), 'mara': ('Maraudon', 47), 'alcaz': ('Alcaz Island Prison', 49), 'st': ('Sunken Temple', 51), 'brd': ('Blackrock Depths', 53),
      'dme': ('Dire Maul East', 55), 'lbrs': ('Lower Blackrock Spire', 56), 'bmh': ('Blackmaw Hold', 56), 'dmw': ('Dire Maul West', 57), 'dmn': ('Dire Maul North', 57), 'sht': ("Shaper's Terrace", 58), 'stl': ('Stratholme (Living)', 58), 'stu': ('Stratholme (Undead)', 58), 'scholo': ('Scholomance', 58), 'ubrs': ('Upper Blackrock Spire', 59)}
def tup(x, wear):
    a = x.get('armor') or ''
    if x.get('dps'): a = '|'.join(str(y) for y in (x.get('dmg') or '', x.get('spd') or '', x['dps']))
    q = x.get('q'); q = QN.get(q, q) if isinstance(q, str) else q
    return [x['n'], q, x.get('slot') or '', x.get('type') or '', a, x.get('stats') or [], x.get('spells') or [], wear]
def pool(cls, usable, skip=(), own=None):
    """id -> {it, slot, src: [(kind, level you can get it, text, sort)]}"""
    out = {}
    def add(i, it, kind, lv, txt, **k):
        i = int(i)
        if i in skip or not it or not it.get('n') or not usable(it): return
        e = out.setdefault(i, {'it': it, 'slot': 'Shield' if it.get('type') == 'Shield' else SLOT.get(it['slot'], it['slot']), 'src': []}); e['src'].append(dict(kind=kind, lv=lv, txt=txt, **k))
    L0, L1 = J('data/dungeon_loot.json'), J('data/l60/dungeon_loot.json'); items = {**L0['items'], **L1['items']}
    fix = J('data/item_fix.json')['items']
    for i in items:
        if i in fix and i not in L1['items']: items[i] = {**items[i], **{k: v for k, v in fix[i].items() if k != 'q'}}
    for D in (L0['d'], L1['d']):
        for dk, B in D.items():
            if dk not in DN: continue
            for b in B:
                for i in b['loot']:
                    it = items.get(str(i))
                    if it: add(i, it, 'd', max(it.get('rl') or 0, DN[dk][1]), '%s: %s%s' % (DN[dk][0], b['n'], ' (rare, not always up)' if b['rare'] else ''), dk=dk, rare=b['rare'])
    A0, A1 = J('data/gear_alt.json'), J('data/l60/gear_alt.json'); IT = J('tools/d60/out.json')['i']
    ZQ = {**J('quests-next.json')['q'], **J('data/l60/quests.json')['q']}; Z = {**J('quests-next.json')['zones'], **J('data/l60/quests.json')['zones']}
    inst = {x['z']: x['k'] for x in J('data/l60/dungeon_guides.json')['d']}; dq = {q['id']: x['k'] for x in J('data/l60/dungeon_guides.json')['d'] for q in x['quests']}
    for x in J('data/dungeon_guides.json')['d']:
        for q in x['quests']: dq.setdefault(q['id'], x['k'])
    for A in (A0, A1):
        for i, qs in A['q'].items():
            for qid, n, ql, rq, cl in qs:
                if cl and cls not in cl or ql < 38: continue
                it = A['qi'][i]; q = ZQ.get(str(qid)) or {}; dk = dq.get(qid)
                lv = max(it.get('rl') or 0, rq, ql - 2, DN[dk][1] if dk in DN else 0)
                full = IT.get(i) or it
                add(i, {**it, 'dmg': full.get('dmg'), 'spd': full.get('spd')}, 'q', min(lv, 60), '%s quest: %s' % (DN[dk][0] if dk in DN else Z.get(str(q.get('z')), ''), n), qid=qid, dk=dk, ql=ql)
        for i, c in A['c'].items():
            it = c[3]; full = IT.get(i) or {}
            if 'pick' in str(full.get('bind') or '') and c[0] != own: continue
            add(i, {**it, 'dmg': full.get('dmg'), 'spd': full.get('spd')}, 'c', max(it.get('rl') or 0, 1), '%s %d' % (c[0], c[1]), prof=c[0], learn=c[1], psrc=c[2])
    return out
def score(js, ents):
    r = subprocess.run(['node', js], input=json.dumps(ents), capture_output=True, text=True, check=True); return json.loads(r.stdout)
ORDER = ('Ranged', 'Head', 'Neck', 'Shoulder', 'Back', 'Chest', 'Wrist', 'Hands', 'Waist', 'Legs', 'Feet', 'Rings', 'Trinket', 'Weapon')
def picks(P, js, worn, BR, solo=True, gain=1.06, order=ORDER):
    S = {}
    def sc(i, lv):
        if (i, lv) not in S:
            for k, v in score(js, [[str(j), tup(e['it'], lv), lv] for j, e in P.items()]).items(): S[(int(k), lv)] = v
        return S[(i, lv)]
    W = {}
    for sl, t in worn: W.setdefault(sl, []).append(t)
    out = []; have = {'q': {}, 'd': {}}; prev = 0
    for lo, hi in BR:
        ws = {}
        for sl, L in W.items():
            ws[sl] = sorted(score(js, [['%d' % n, t, hi] for n, t in enumerate(L)]).values(), reverse=True)
        rows = []
        for sl in order:
            n = 2 if sl in ('Rings', 'Trinket') else 1
            def base(track):
                b = list(ws.get(sl, [])) + [sc(i, hi) for i in have['q'].get(sl, [])] + ([sc(i, hi) for i in have['d'].get(sl, [])] if track == 'd' else [])
                b = sorted(b, reverse=True) + [0, 0]; return b[n - 1]
            for kind in 'qdc':
                C = []
                for i, e in P.items():
                    if e['slot'] != sl: continue
                    s = [x for x in e['src'] if x['kind'] == kind and x['lv'] <= hi and not x.get('rare')]
                    if not s or i in have['q'].get(sl, []) + have['d'].get(sl, []): continue
                    C.append((sc(i, hi), i, min(s, key=lambda x: x['lv'])))
                C.sort(key=lambda x: -x[0]); b = base('q' if kind == 'q' else 'd'); k = 0
                for v, i, s in C:
                    if v <= b * gain + .4 or k >= n: break
                    rows.append((sl, kind, i, max(s['lv'], P[i]['it'].get('rl') or 0), s['txt'], round(v, 1), round(b, 1))); k += 1
                    if kind != 'c': have[kind].setdefault(sl, []).append(i)
        out.append({'lv': (lo, hi), 'rows': rows}); prev = hi
    return out
