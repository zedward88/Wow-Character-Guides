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
short = lambda n: re.sub(r'^(Instructor|Doctor|Lorekeeper|Lord|Lady) ', '', n)
def tup(x, wear):
    a = x.get('armor') or ''
    if x.get('dps'): a = '|'.join(str(y) for y in (x.get('dmg') or '', x.get('spd') or '', x['dps']))
    q = x.get('q'); q = QN.get(q, q) if isinstance(q, str) else q
    return [x['n'], q, x.get('slot') or '', x.get('type') or '', a, x.get('stats') or [], x.get('spells') or [], wear]
HORDE = {280505, 251486, 251534, 270011, 275043, 279843, 279886, 271803, 19120, 20134}   # rewards of Horde-only quests (QuestieDB): never on an Alliance plan
SPEC = {int(k): v for k, v in J('tools/d60/specs60.json').items()}   # craft -> [specialization, 1 = Warcraft Tavern or the recipe says so, 2 = original game only, 3 = going by its name]
_B = {}
def bop(i):
    """Binds when picked up: only its crafter can wear it."""
    if not _B: _B.update(o=J('tools/d60/out.json')['i'], w=J('tools/d60/wh.json'), p=J('data/prof_items.json'))
    return any('pick' in str((_B[k].get(str(i)) or {}).get('bind') or '') for k in 'owp')
def points(it):
    """(melee and ranged points, caster points) of an item, to keep caster gear off melee plans and the other way round"""
    m = c = 0
    for t in it.get('stats') or []:
        r = re.match(r'\+?(-?\d+)\s+(?:to )?(.+)$', t)
        if not r: continue
        v, k = int(r[1]), r[2]
        if k in ('Strength', 'Agility'): m += v
        elif 'Attack Power' in k: m += v / 2
        elif k in ('Intellect', 'Spirit') or k.startswith('Spell') or k.endswith(' Damage'): c += v
        elif k == 'Healing': c += v / 2
    for t in it.get('spells') or []:
        r = re.search(r'damage and healing done by magical spells and effects by up to (\d+)', t) or re.search(r'damage done by up to (\d+)', t) or re.search(r'Increases damage done by \w+ spells and effects by up to (\d+)', t)
        if r: c += int(r[1])
        r = re.search(r'(critical strike|chance to hit)( with spells)?.*?by (\d+(?:\.\d+)?)%', t)
        if r and not r[2]: m += 12 * float(r[3])
        elif r: c += 12 * float(r[3])
        r = re.search(r'\+(\d+) Weapon Damage', t)
        if r: m += 3 * int(r[1])
        if t.startswith('Equip') and (r := re.search(r'\+(\d+) Attack Power', t)): m += int(r[1]) / 2
        if 'eighted' in t or 'Chance on hit' in t: m += 10
    for t in it.get('stats') or []:
        if re.search(r'\+\d+ (Critical Strike|Hit)$', t): (m, c) = (m + (0 if c > m else int(re.match(r'\+(\d+)', t)[1])), c + (int(re.match(r'\+(\d+)', t)[1]) if c > m else 0))
    return m, c
def suits(it, role):
    m, c = points(it)
    if role == 'melee': return not (c and c > 1.2 * m)   # nothing for either side (stamina, on-use) is fine
    if role == 'caster': return not (m and m > 1.2 * c)
    return True
def pool(cls, usable, skip=(), own=None, role=None):
    """id -> {it, slot, src: [(kind, level you can get it, text, sort)]}. own: the profession this character has. role: melee or caster."""
    out = {}
    PSR = {**J('data/pattern_src.json'), **J('data/l60-next/pattern_src.json')}
    def pt(c):
        if c[2] == 'T': return 'taught by a trainer'
        if c[4] and c[4][1]: return 'buy it from %s (%s)' % (c[4][1][0][0], c[4][1][0][2])
        x = PSR.get(str(c[5] if len(c) > 5 else 0)); return x[1].split('. Check the')[0] if x else 'source not known yet'
    def add(i, it, kind, lv, txt, **k):
        i = int(i)
        if i in skip or i in HORDE or not it or not it.get('n') or not usable(it) or not suits(it, role): return
        e = out.setdefault(i, {'it': it, 'slot': 'Shield' if it.get('type') == 'Shield' else SLOT.get(it['slot'], it['slot']), 'src': []}); e['src'].append(dict(kind=kind, lv=lv, txt=txt, **k))
    L0, L1 = J('data/dungeon_loot.json'), J('data/l60-next/dungeon_loot.json'); items = {**L0['items'], **L1['items']}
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
                for i in b.get('shared') or []:   # drops several bosses share: one source line for all of them
                    it = items.get(str(i))
                    if it and dk in L1['d'] and not (int(i) in out and any(x.get('sh') == dk for x in out[int(i)]['src'])): add(i, it, 'd', max(it.get('rl') or 0, DN[dk][1]), '%s: %s (any of them)' % (DN[dk][0], ', '.join(short(y['n']) for y in B if i in (y.get('shared') or []))), dk=dk, rare=False, sh=dk)
    A0, A1 = J('data/gear_alt.json'), J('data/l60-next/gear_alt.json'); IT = J('tools/d60/out.json')['i']
    ZQ = {**J('quests-next.json')['q'], **J('data/l60-next/quests.json')['q']}; Z = {**J('quests-next.json')['zones'], **J('data/l60-next/quests.json')['zones']}
    inst = {x['z']: x['k'] for x in J('data/l60-next/dungeon_guides.json')['d']}; dq = {q['id']: x['k'] for x in J('data/l60-next/dungeon_guides.json')['d'] for q in x['quests']}
    for x in J('data/dungeon_guides.json')['d']:
        for q in x['quests']: dq.setdefault(q['id'], x['k'])
    CH = {int(k): set(r['choice']) for src in (J('data/quest_rewards.json')['q'], J('tools/d60/out.json')['q']) for k, r in src.items() if len(r['choice']) > 1}
    for A in (A0, A1):
        for i, qs in A['q'].items():
            for qid, n, ql, rq, cl in qs:
                if cl and cls not in cl or ql < 38: continue
                it = A['qi'][i]; q = ZQ.get(str(qid)) or {}; dk = dq.get(qid)
                lv = max(it.get('rl') or 0, rq, ql - 2, DN[dk][1] if dk in DN else 0)
                full = IT.get(i) or it
                add(i, {**it, 'dmg': full.get('dmg'), 'spd': full.get('spd')}, 'q', min(lv, 60), '%s quest: %s' % (DN[dk][0] if dk in DN else Z.get(str(q.get('z')), ''), n), qid=qid, dk=dk, ql=ql, pick=int(i) in CH.get(qid, ()))
        for i, c in A['c'].items():
            it = c[3]; full = IT.get(i) or {}
            if bop(i) and c[0] != own: continue
            add(i, {**it, 'dmg': full.get('dmg'), 'spd': full.get('spd')}, 'c', max(it.get('rl') or 0, 1), '%s %d' % (c[0], c[1]), prof=c[0], learn=c[1], psrc=c[2], pt=pt(c))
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
    out = []; have = {'q': {}, 'd': {}}; prev = 0; took = {}   # took: quest -> the reward you chose
    for lo, hi in BR:
        ws = {}
        for sl, L in W.items():
            ws[sl] = sorted(score(js, [['%d' % n, t, hi] for n, t in enumerate(L)]).values(), reverse=True)
        lose = {}   # quest -> the reward that gains the most over what you have
        for i, e in P.items():
            for x in e['src']:
                if x.get('pick') and x['lv'] <= hi and x['qid'] not in took and e['slot'] in order:
                    sl = e['slot']; b = sorted(ws.get(sl, []) + [sc(j, hi) for j in have['q'].get(sl, [])], reverse=True) + [0, 0]
                    g = sc(i, hi) - b[1 if sl in ('Rings', 'Trinket') else 0]
                    if g > lose.get(('g', x['qid']), -1e9): lose[('g', x['qid'])] = g; lose[x['qid']] = i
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
                    s = [x for x in e['src'] if x['kind'] == kind and x['lv'] <= hi and not x.get('rare') and not (x.get('pick') and took.get(x['qid'], i) != i)]
                    if not s or i in have['q'].get(sl, []) + have['d'].get(sl, []): continue
                    C.append((sc(i, hi), i, min(s, key=lambda x: x['lv'])))
                C.sort(key=lambda x: -x[0]); b = base('q' if kind == 'q' else 'd'); k = 0
                for v, i, s in C:
                    if v <= b * gain + .4 or k >= n: break
                    if s.get('pick'):   # choose-one reward: only take it if no other slot gains more from the same quest
                        if (ban := lose.get(s['qid'])) and ban != i or took.get(s['qid'], i) != i: continue
                        took[s['qid']] = i
                    rows.append((sl, kind, i, max(s['lv'], P[i]['it'].get('rl') or 0), s['txt'], round(v, 1), round(b, 1))); k += 1
                    if kind != 'c': have[kind].setdefault(sl, []).append(i)
        out.append({'lv': (lo, hi), 'rows': rows}); prev = hi
    return out
