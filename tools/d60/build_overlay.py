"""Build data/l60-next/*.json: the level 40-60 additions to the shared guide data. lvl60.js merges them into the live files
in the browser, so guides that don't load lvl60.js are not affected.
Usage: python3 tools/d60/build_overlay.py <questiedb pickle from qdb.py> <questiedb dir>
Reads tools/d60/out.json (Blizzard quest rewards + items) and tools/d60/wh.json (Wowhead Forever tooltips), wt.json (Forever dungeon drops)."""
import json, pickle, re, sys, os
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))) + '/'
sys.path.insert(0, R + 'tools/d60')
from dungeons60 import D60
import fixes60 as F, sources60 as SO
for x in D60:   # bosses the review found missing
    for after, row in F.BOSSES.get(x['k'], []): x['b'].insert(next(j for j, b in enumerate(x['b']) if b[0] == after) + 1, row)
    for b in x['b']: b[1] = F.TIPS.get((x['k'], b[0]), b[1])
d = pickle.load(open(sys.argv[1], 'rb')); I, N, Q, O = d['item'], d['npc'], d['quest'], d['object']
J = lambda f: json.load(open(R + f))
ZE = {}
for l in open(sys.argv[2] + '/src/corrections/enum/zones.lua'):
    m = re.match(r'\s+([A-Z_0-9]+)\s*=\s*(\d+)', l)
    if m: ZE.setdefault(m[1], int(m[2]))
zid = lambda z: ZE.get(z[8:]) if isinstance(z, str) and z.startswith('zoneIDs.') else z
OQ = J('quests.json'); HAVE = OQ['q']; out = J('tools/d60/out.json'); RW = J('data/quest_rewards.json'); L0 = J('data/dungeon_loot.json'); G0 = J('data/gear_alt.json')
ROUTES = J('data/routes.json')
QN = {'POOR': 0, 'COMMON': 1, 'UNCOMMON': 2, 'RARE': 3, 'EPIC': 4, 'LEGENDARY': 5}
NQ = {v: k for k, v in QN.items()}
AP = re.compile(r'^Equip: \+(\d+) (ranged )?attack power\.?$', re.I)
def norm(x):
    """Older item texts say 'Equip: +20 Attack Power.': the guides read that from the stats list."""
    x = dict(x); st = list(x.get('stats') or []); sp = []
    for s in x.get('spells') or []:
        m = AP.match(s.strip())
        if m: st.append('+%s %sAttack Power' % (m[1], 'Ranged ' if m[2] else ''))
        else: sp.append(s)
    x['stats'], x['spells'] = st, sp
    if isinstance(x.get('q'), int): x['q'] = NQ[x['q']]
    m = re.search(r'(\d+)', str(x.get('req') or '')); x['rl'] = int(m[1]) if m else 0
    return x
# Blizzard's quest data leaves some rewards out: QuestieDB knows them
# Quests that real players have picked up (Questie's play data): tells old Season of Discovery quests and cut quests apart from live ones
SEEN = set(re.findall(r'(?m)^        \[(\d+)\] = \{', open(sys.argv[2] + '/src/corrections/Forever/traces/foreverQuestTraces.lua').read()))
for i, x in I.items():
    for k in x.get('questRewards') or [] if isinstance(x.get('questRewards'), list) else []:
        if str(k) in SEEN and (Q.get(k) or {}).get('questLevel', 99) < 40 and str(k) not in RW['q']: out['q'].setdefault(str(k), {'xp': 0, 'items': [], 'choice': []})
        r = out['q'].get(str(k))
        if r and i not in r['items'] + r['choice']: r['choice'].append(i)
IT = {int(i): norm(x) for i, x in out['i'].items()}
for i, x in J('data/quest_rewards.json')['items'].items(): IT.setdefault(int(i), norm(x))
for i, x in J('data/prof_items.json').items(): IT.setdefault(int(i), norm(x))
try: WH = {int(i): x for i, x in J('tools/d60/wh.json').items()}
except FileNotFoundError: WH = {}
for i, x in WH.items():
    if not x or not x.get('n'): continue
    o = dict(IT.get(i) or {}); o.update({k: v for k, v in x.items() if v not in (None, '')}); o['stats'] = x.get('stats') or []; o['spells'] = x.get('spells') or []; IT[i] = norm(o)
EQ = {'Head', 'Neck', 'Shoulder', 'Back', 'Chest', 'Robe', 'Wrist', 'Hands', 'Waist', 'Legs', 'Feet', 'Finger', 'Trinket', 'One-Hand', 'Two-Hand', 'Main Hand', 'Off Hand', 'Held In Off-hand', 'Shield', 'Ranged', 'Ranged Right', 'Thrown', 'Relic'}
HARD = {}
for k, B in J('tools/d60/wt.json').items():
    for b, L in B.items():
        for i in L: HARD.setdefault(k, {}).setdefault(b, []).append(i)
# ---------- quests
CLS = {1: 'Warrior', 2: 'Paladin', 4: 'Hunter', 8: 'Rogue', 16: 'Priest', 64: 'Shaman', 128: 'Mage', 256: 'Warlock', 1024: 'Druid'}
PROF = {164: 'Blacksmithing', 165: 'Leatherworking', 171: 'Alchemy', 182: 'Herbalism', 185: 'Cooking', 186: 'Mining', 197: 'Tailoring', 202: 'Engineering', 333: 'Enchanting', 356: 'Fishing', 393: 'Skinning', 129: 'First Aid'}
def ally(q):
    r = q.get('requiredRaces')
    if r in (None, 0): return True
    if isinstance(r, str): return r == 'raceIDs.NONE' or any(a in r for a in ('ALLIANCE', 'HUMAN', 'DWARF', 'GNOME', 'NIGHT_ELF'))
    return bool(int(r) & 1101)
def classes(q):
    c = q.get('requiredClasses')
    if not c: return []
    if isinstance(c, str): return [n for n in CLS.values() if n.upper() in c]
    return [n for b, n in CLS.items() if c & b]
SKIPZ = {3456, 3428, 3429, 1977, 19, 2677, 2717, 2159, 2597, 3277, 3358, 16941, 1637, 1638, 1497, 16606, 14, 215, 85, 3217, 16597, 17845, 2437}
OKNEG = {-61, -81, -82, -121, -141, -161, -162, -181, -182, -201, -261, -262, -263, -264, -304, -101, -24}
def spots(sp, prefer=None):
    if not isinstance(sp, dict): return None, []
    best = None
    for z, P in sp.items():
        try: z = int(z)
        except ValueError: z = zid(z)
        if not z: continue
        P = [[round(p[0], 1), round(p[1], 1)] for p in P or [] if isinstance(p, list) and len(p) >= 2 and isinstance(p[0], (int, float)) and p[0] > 0]
        s = (z == prefer, len(P))
        if best is None or s > best[0]: best = (s, z, P[:24])
    return (best[1], best[2]) if best else (None, [])
def ref(t, i, pz=None):
    src = {'npc': N, 'obj': O, 'item': I}[t].get(i) or {}
    o = {'t': t, 'id': i, 'n': src.get('name') or ''}
    if t != 'item':
        z, p = spots(src.get('spawns'), pz)
        if not z: z = zid(src.get('zoneID')) or None
        if z: o['z'] = z
        if p: o['p'] = p
    return o
def refs(L, pz=None):
    r = []
    for t, X in zip(('npc', 'obj', 'item'), L or []):
        for i in X or []:
            if isinstance(i, int): r.append(ref(t, i, pz))
    return [x for x in r if x['n']]
def repeat(q):
    f = q.get('specialFlags') or 0
    return 'REPEATABLE' in f if isinstance(f, str) else bool(f & 1)
Q[95250].update(startedBy=[[265701]], finishedBy=[[265701]])  # Captain Truman, inside the Ruins of Lordaeron: missing in QuestieDB
for k, (st, en) in F.QUESTS.items(): Q[k]['_s'], Q[k]['_e'] = st, en
NOTSOD = {79945, 81766, 81944, 84377}   # Season of Discovery quests on the wiki
WK = {}
try: WK = {int(k): v for k, v in J('tools/d60/wiki_starts.json').items()}   # quest givers read from warcraft.wiki.gg
except FileNotFoundError: pass
for k, v in WK.items():
    if k in Q and '_s' not in Q[k] and k not in NOTSOD and not Q[k].get('startedBy'):
        mk = lambda L: [ref(t, i) if i else {'t': t, 'id': 0, 'n': n} for t, i, n in L]
        Q[k]['_s'], Q[k]['_e'], Q[k]['_w'] = mk(v['s']), mk(v.get('e') or []), 1
QOUT = {}
for k, q in Q.items():
    if str(k) in HAVE or not q.get('name') or not (q.get('startedBy') or q.get('_s')) or not ally(q): continue
    lv = q.get('questLevel') or 0
    if not 1 <= lv <= 60 or (q.get('requiredLevel') or 0) > 60 or (repeat(q) and k not in F.RINGREP): continue
    if (lv < 40 or 76000 <= k < 90000) and str(k) not in SEEN and not q.get('_w'): continue
    z = zid(q.get('zoneOrSort'))
    if z in ('sortKeys.INVASION', 'zoneIDs.CRAFTING'): continue
    if isinstance(z, str) or z is None: z = 0
    if z in SKIPZ or (z < 0 and z not in OKNEG): continue
    if re.search(r'<|UNUSED|DEPRECATED|\bTEST\b|\[PH\]|^REUSE', q['name'], re.I): continue
    s = refs(q.get('startedBy')) or q.get('_s') or []; e = refs(q.get('finishedBy')) or q.get('_e') or []
    if not s: continue
    zone = z if z > 0 else (s[0].get('z') or next((y['z'] for y in e if y.get('z')), 0))
    if zone in (1637, 1638, 1497, 14, 215): continue  # Horde places
    ob = q.get('objectives') or []; ob = ob + [None] * 6 if isinstance(ob, list) else [None] * 6
    o = []
    for x in ob[0] or []:
        if isinstance(x, list) and x and isinstance(x[0], int): r = ref('npc', x[0], zone); r.update(do='kill', txt=x[1] if len(x) > 1 and isinstance(x[1], str) else None); o.append(r)
    for x in ob[1] or []:
        if isinstance(x, list) and x and isinstance(x[0], int): r = ref('obj', x[0], zone); r.update(do='use', txt=x[1] if len(x) > 1 and isinstance(x[1], str) else None); o.append(r)
    for x in ob[2] or []:
        if isinstance(x, list) and x and isinstance(x[0], int):
            r = ref('item', x[0]); src = I.get(x[0]) or {}; fr = []
            for t, kk in (('npc', 'npcDrops'), ('obj', 'objectDrops'), ('npc', 'vendors')):
                L = src.get(kk) or []
                if isinstance(L, list): fr += [ref(t, y, zone) | ({'t': 'vendor'} if kk == 'vendors' else {}) for y in L[:6] if isinstance(y, int) and not (kk == 'vendors' and (N.get(y) or {}).get('friendlyToFaction') == 'H')]
            r.update(do='collect'); r['from'] = [f for f in fr if f['n']]; o.append(r)
    o = [x for x in o if x['n']]
    pre = [x for x in (q.get('preQuestSingle') or []) + (q.get('preQuestGroup') or []) if isinstance(x, int)]
    cl = classes(q); sk = q.get('requiredSkill'); cat = cl[0] if len(cl) == 1 else PROF.get(sk[0]) if isinstance(sk, list) and sk else None
    tx = q.get('objectivesText'); tx = ' '.join(t for t in tx if t) if isinstance(tx, list) else ''
    tr = q.get('triggerEnd'); tr = tr[0] if isinstance(tr, list) and tr and isinstance(tr[0], str) else None
    rw = out['q'].get(str(k)) or {}
    QOUT[str(k)] = {'n': q['name'], 'l': lv, 'r': q.get('requiredLevel') or 0, 'z': zone, 'cls': cl, 'txt': tx, 's': s, 'e': e, 'o': o, 'pre': pre, 'next': q.get('nextQuestInChain'), 'xp': rw.get('xp') or 0, 'rep': False, 'trig': tr, 'cat': cat}
ZN = {47: 'The Hinterlands', 361: 'Felwood', 618: 'Winterspring', 490: "Un'Goro Crater", 1377: 'Silithus', 2557: 'Dire Maul', 1417: 'The Sunken Temple', 1477: 'The Sunken Temple', 4: 'Blasted Lands', 16: 'Azshara', 41: 'Deadwind Pass',
      1584: 'Blackrock Depths', 1585: 'Blackrock Depths', 1583: 'Blackrock Spire', 2057: 'Scholomance', 2017: 'Stratholme', 616: 'Mount Hyjal', 16554: 'Blackmaw Hold', 16651: "Shen'dralas", 16591: 'Riverglades', 16842: "Krol'dok Stronghold",
      16620: 'Alcaz Island Prison', 16667: "The Shaper's Terrace", 16985: "The Shaper's Terrace", 1176: "Zul'Farrak", 1337: 'Uldaman', 16550: 'The Drowned City', 16560: 'City of Dalaran', 16848: 'Elderwild', 16593: 'Zephras Isle', 16611: 'Ruins of Lordaeron', 2437: 'Ragefire Chasm', 16732: 'Excavation Site: Wetlands', 16919: 'Hall of Thanes', 16544: 'City of Dalaran'}
ALIAS = {978: 1176, 1517: 1337, 1216: 16, 1769: 361, 35: 33, 'x': 0, 2079: 15, 976: 440, 1477: 1417, 1585: 1584, 16985: 16667, 1116: 357, 702: 141, 25: 46, 2317: 440, 987: 440, 348: 47, 2839: 46, 2837: 41,
         188: 141, 132: 1, 77: 1, 9: 12, 24: 12, 87: 12}
KZ = set(map(int, OQ['zones'])) | set(ZN)
for q in QOUT.values(): q['z'] = ALIAS.get(q['z'], q['z'])
drop = {k for k, q in QOUT.items() if q['z'] not in KZ}
print('quests dropped for unknown zone:', [(k, QOUT[k]['n'], QOUT[k]['z']) for k in drop][:20])
for k in drop: del QOUT[k]
ALLQ = {**HAVE, **QOUT}
zones = {str(k): v for k, v in ZN.items() if str(k) not in OQ['zones']}
PMON = {}   # item id -> (profession, skill): what players can make
for p, L in J('data/prof_money.json')['p'].items():
    for r in L: PMON.setdefault(r['i'], (p, r['l']))
for p, L in J('data/prof_db.json')['p'].items():
    for r in L:
        if r.get('i') and r.get('l'): PMON.setdefault(r['i'], (p, r['l']))
try: WHOW = {int(k): v for k, v in J('tools/d60/wiki_items.json').items()}   # quest item sources read from warcraft.wiki.gg
except FileNotFoundError: WHOW = {}
HOW, GAP = {}, []
DROPS = {}
for dk, B in {**L0['d'], **{k: [{'n': b, 'loot': L} for b, L in B.items()] for k, B in J('tools/d60/need60.json').items()}}.items():
    for b in B:
        for i in b['loot']: DROPS.setdefault(i, 'Drops from %s in %s' % (b['n'], next((x['n'] for x in D60 if x['k'] == dk), 'a dungeon')))
for k, q in ALLQ.items():
    for o in q.get('o') or []:
        if o.get('do') != 'collect' or o.get('from') or str(o['id']) in HOW: continue
        t = SO.how(q, o, I, PMON, WHOW.get(o['id']) or DROPS.get(o['id']), Q)
        if t: HOW[str(o['id'])] = t
        else: GAP.append((int(k), q['n'], q['l'], o['id'], o['n'], (q.get('txt') or '')[:150]))
print('quest items with a source line', len(HOW), 'still without', len({g[3] for g in GAP}), 'of them at 40+', len({g[3] for g in GAP if g[2] >= 40}))
json.dump(GAP, open('/tmp/gap.json', 'w'))
json.dump({'q': QOUT, 'zones': zones, 'how': HOW}, open(R + 'data/l60-next/quests.json', 'w'), ensure_ascii=False, separators=(',', ':'))
# ---------- quest rewards
rq = {}; ri = {}; fix = {k: v for k, v in J('tools/d60/rewards60.json').items() if k in ALLQ}   # gear rewards the review found missing
for k, v in J('tools/d60/wiki_rewards.json').items():
    if k in ALLQ and k not in fix and not (76000 <= int(k) < 84000) and k not in RW['q'] and not ((out['q'].get(k) or {}).get('items') or (out['q'].get(k) or {}).get('choice')): fix[k] = v
for v in fix.values():
    for w in ('items', 'choice'):
        for i in [i for i in v[w] if i not in IT]: print('reward without item details', i); v[w].remove(i)
for k in ALLQ:
    r = fix.get(k) or out['q'].get(k)
    if not r or (k in RW['q'] and k not in fix): continue
    rq[k] = r
    for i in r['items'] + r['choice']:
        if i in IT and str(i) not in RW['items']: ri[str(i)] = {kk: IT[i].get(kk) for kk in ('n', 'q', 'slot', 'type', 'bind', 'armor', 'dmg', 'spd', 'dps', 'stats', 'spells', 'req', 'desc', 'icon')}
json.dump({'q': rq, 'items': ri, 'fix': fix}, open(R + 'data/l60-next/quest_rewards.json', 'w'), ensure_ascii=False, separators=(',', ':'))
# ---------- quest givers
Zn = {**OQ['zones'], **{str(k): v for k, v in ZN.items()}}; qg = {}
for k, q in QOUT.items():
    s = q['s'][0]; p = (s.get('p') or [[0, 0]])[0]
    if s.get('z'): qg[k] = [q['n'], q['l'], q['r'], s['n'], Zn.get(str(s['z']), ''), s['z'], p[0], p[1], s['id'], (q['txt'] or '')[:140]]
json.dump(qg, open(R + 'data/l60-next/quest_givers.json', 'w'), ensure_ascii=False, separators=(',', ':'))
# ---------- dungeon guides + loot
byname = {}
for i, n in N.items(): byname.setdefault((n.get('name') or '').lower(), []).append(i)
drops = {}
for i, x in I.items():
    for n in (x.get('npcDrops') or []) if isinstance(x.get('npcDrops'), list) else []: drops.setdefault(n, []).append(i)
MULTI = {'The six troll mini-bosses': ["Gasher", "Mijan", "Zolo", "Zul'Lor", "Loro", "Hukku"], 'Ring of Law': ['Gorosh the Dervish', 'Grizzle', 'Hedrum the Creeper', "Ok'thor the Breaker", "Anub'shiah", 'Eviscerator'],
         'The Seven': ["Anger'rel", "Seeth'rel", "Dope'rel", "Gloom'rel", "Vile'rel", "Hate'rel", "Doom'rel"], 'Zarla Ober and Blazeroar': ['Zarla Ober', 'Blazeroar'], "Tor'Rel and Izha'Rel": ["Tor'Rel", "Izha'Rel"], 'Balnazzar': ['Balnazzar', 'Grand Crusader Dathrohan'],
         'Warder Stilgiss': ['Warder Stilgiss', 'Verek'], 'Warchief Rend Blackhand': ['Warchief Rend Blackhand']}
WTB = {'Zarla Ober': 'Zarla Ober and Blazeroar'}
DG, LD, LI, miss = [], {}, {}, {}
try: FL60 = J('tools/d60/floors60.json')   # floor maps with boss spots (floors60.py)
except FileNotFoundError: FL60 = {}
FLSRC = "Maps: Wowhead (Cataclysm Classic dungeon maps). Boss spots: worked out from the original game's spawn points, so in WoW Forever a boss can stand somewhere else. Bosses we weren't sure about say 'Not on map'"
NEED = {}   # drops the review found missing: dungeon -> boss -> ids (tools/d60/need60.json)
for k, B in J('tools/d60/need60.json').items(): NEED[k] = {b: L for b, L in B.items()}
def lit(i):
    x = IT[i]; return {k: x.get(k) for k in ('n', 'q', 'slot', 'type', 'bind', 'armor', 'dmg', 'spd', 'dps', 'stats', 'spells', 'req', 'ilvl', 'sell', 'unique', 'cls', 'icon', 'rl') if x.get(k) not in (None, '')} | {'stats': x['stats'], 'spells': x['spells']}
for x in D60:
    ids = set(x['ids']); bosses, loot, seen = [], [], set(); hard = HARD.get(x['k'], {})
    for j, b in enumerate(x['b']):
        nm = b[0]; nids = [i for q in MULTI.get(nm, [nm]) for i in sorted(byname.get(q.lower(), [])) if i < 200000 or x.get('fw')]
        n0 = N.get(nids[0]) if nids else {}; opt = bool(len(b) > 2 and b[2]); rare = b[1].startswith('Rare')
        lv = [n0.get('minLevel'), n0.get('maxLevel')] if n0.get('minLevel') else None
        o = {'n': nm, 'tip': b[1], 'opt': opt, 'id': nids[0] if len(MULTI.get(nm, [1])) == 1 and nids else None, 'lv': lv, 'xy': None}
        if rare: o['mv'] = ['r', 'Rare: not every run.']
        bosses.append(o)
        L = list(hard.get(nm, []))
        for n in nids:
            for i in drops.get(n, []):
                dd = I[i].get('npcDrops'); same = [y for y in dd if y in nids]
                if i not in L and i in IT and IT[i].get('slot') in EQ and len(dd) - len(same) <= 3 and QN.get(IT[i].get('q'), 0) >= 2 and (not hard or 'pick' in str(IT[i].get('bind'))): L.append(i)
        for n in F.NPCS.get(nm, []) if not nids else []:
            for i in drops.get(n, []):
                if i in IT and len(I[i].get('npcDrops') or []) <= 4 and i not in L: L.append(i)
        L += [i for i in F.ADD.get(x['k'], {}).get(nm, []) + NEED.get(x['k'], {}).get(nm, []) if i not in L]
        L = [i for i in L if i not in F.DROP.get(x['k'], {}).get(nm, [])]
        nf = [i for i in L if i not in IT]   # we know it drops, but have no item details yet
        L = [i for i in L if i in IT and IT[i].get('slot') in EQ and IT[i]['rl'] <= 60 and IT[i]['n']]
        SH = [i for i in F.SHARED.get(x['k'], {}).get(nm, []) if i in IT and i not in L]
        for i in SH: LI[str(i)] = lit(i)
        for i in L: LI[str(i)] = lit(i)
        miss[x['k']] = miss.get(x['k'], 0) + (not L)
        loot.append({'i': j + 1, 'n': nm, 'opt': opt, 'rare': rare, 'loot': L, 'shared': SH, 'nf': nf})
    for key, label in F.CHESTS.get(x['k'], []):
        L = NEED[x['k']][key]; loot.append({'i': len(loot) + 1, 'n': label, 'opt': False, 'rare': False, 'loot': [i for i in L if i in IT], 'shared': [], 'nf': [i for i in L if i not in IT]})
        for i in loot[-1]['loot']: LI[str(i)] = lit(i)
    got = {i for b in loot for i in b['loot'] + b['shared'] + b['nf']}
    T = [i for i in dict.fromkeys(hard.get('Trash', []) + NEED.get(x['k'], {}).get('Trash', [])) if i in IT and IT[i].get('slot') in EQ and i not in got]
    if T:
        loot.append({'i': len(loot) + 1, 'n': 'Trash mobs', 'opt': True, 'rare': False, 'loot': T, 'shared': [], 'nf': []})
        for i in T: LI[str(i)] = lit(i)
    LD[x['k']] = loot
    qs = []
    bn = {n for b in x['b'] for q in MULTI.get(b[0], [b[0]]) for n in byname.get(q.lower(), [])}
    for k, q in ALLQ.items():
        inz = q['z'] in ids or any(y.get('z') in ids for y in q['o']) or any(f.get('z') in ids for y in q['o'] for f in y.get('from') or [])
        hits = any(y['id'] in bn for y in q['o'] if y['t'] == 'npc') or any(f['id'] in bn for y in q['o'] for f in y.get('from') or [] if len(y.get('from') or []) <= 3)
        if int(k) not in F.WINGQ.get(x['k'], ()):
            if x.get('wing') and not hits: continue
            if not (inz or hits): continue
        s = q['s'][0]; g = {'n': s['n'], 't': s['t'], 'z': s.get('z'), 'zn': Zn.get(str(s.get('z'))), 'p': (s.get('p') or [None])[0]}
        qs.append({'id': int(k), 'n': q['n'], 'l': q['l'], 'r': q['r'], 'side': 'both' if Q.get(int(k), {}).get('requiredRaces') in (None, 0) else 'A', 'cls': q['cat'] if q['cat'] in CLS.values() else None, 'json': True, 'giver': g, 'before': g['z'] not in ids, 'pre': [{'id': p, 'n': ALLQ[str(p)]['n']} for p in q['pre'] if str(p) in ALLQ]})
    if x['k'] == 'rol':  # all four start inside: an item you find there, or Captain Truman
        for y in qs: y['before'] = False
    qs.sort(key=lambda y: (y['cls'] is not None, y['l'], y['id']))
    ent = [{'z': e[0], 'zn': Zn[str(e[0])], 'x': e[1], 'y': e[2]} for e in x.get('ent') or [[440, 38.7, 20.1]]]
    DG.append({'k': x['k'], 'n': x['n'], 'z': x['z'], 'ids': x['ids'], 'lv': x['lv'], 'lvsrc': 'warcrafttavern WoW Forever list', 'forever': bool(x.get('fw')), 'wing': False, 'entrance': ent, 'entsrc': 'QuestieDB' if not x.get('fw') else 'warcrafttavern', 'how': x['how'], 'route': None if x['k'] in ('rfc', 'rol') else ROUTES.get(str(ent[0]['z'])), 'map': None if x.get('fw') else x['z'], 'bosses': bosses, 'quests': qs, **({'walk': F.ROUTE[x['k']][1], 'imap': [F.MAPURL % m for m in F.ROUTE[x['k']][0]]} if x['k'] in F.ROUTE else {}), **({'fl': FL60[x['k']], 'pinsrc': FLSRC} if x['k'] in FL60 else {})})
    print(x['k'], 'bosses', len(bosses), 'no loot', [b['n'] for b in loot if not b['loot']], 'items', sum(len(b['loot']) for b in loot), 'quests', len(qs))
# Dungeons already in the live data: add the quests it lacks
OD = {x['k']: x for x in J('data/dungeon_guides.json')['d']}; ADD = {}
for k0 in [k for k, x in OD.items() if not k.startswith('sm')]:
    ids = set(OD[k0]['ids']); has = {q['id'] for q in OD[k0]['quests']}; qs = []
    for k, q in QOUT.items():
        if int(k) in has or not (q['z'] in ids or any(y.get('z') in ids for y in q['o']) or any(f.get('z') in ids for y in q['o'] for f in y.get('from') or [])): continue
        s = q['s'][0]; g = {'n': s['n'], 't': s['t'], 'z': s.get('z'), 'zn': Zn.get(str(s.get('z'))), 'p': (s.get('p') or [None])[0]}
        qs.append({'id': int(k), 'n': q['n'], 'l': q['l'], 'r': q['r'], 'side': 'A', 'cls': q['cat'] if q['cat'] in CLS.values() else None, 'json': True, 'giver': g, 'before': g['z'] not in ids, 'pre': [{'id': p, 'n': ALLQ[str(p)]['n']} for p in q['pre'] if str(p) in ALLQ]})
    if qs: ADD[k0] = qs; print('more quests for', k0, [(y['n'], y['l']) for y in qs])
BO = {}
EXTRA = {'rfd': ('Glutton', {'n': 'Plaguemaw the Rotting', 'tip': 'A quilboar outside the main path. Clear the ones around him first.', 'opt': True, 'id': 7356, 'lv': [40, 40], 'xy': None}),
         'drown': ('Umbra', {'n': "Zin'aka", 'tip': 'Rare. The game data has this one, but no guide says yet where it stands or what it drops.', 'opt': True, 'id': 263742, 'lv': None, 'xy': None, 'mv': ['r', 'Rare: not every run.']})}
for k, (after, row) in EXTRA.items():
    B = list(OD[k]['bosses'])
    if any(b['n'] == row['n'] for b in B): continue
    B.insert(next(j for j, b in enumerate(B) if b['n'] == after) + 1, row); BO[k] = B
for k in ('ulda', 'rfd', 'drown', 'dm', 'rfk', 'sfk'):
    B = [dict(b, loot=list(b['loot'])) for b in L0['d'][k]]; new = NEED.get(k, {})
    if k == 'ulda':   # Baelog, Eric and Olaf are the Lost Dwarves
        d3 = [b for b in B if b['n'] in ('Baelog', 'Eric "The Swift"', 'Olaf')]; ld = next(b for b in B if b['n'] == 'The Lost Dwarves')
        for b in d3: ld['loot'] += [i for i in b['loot'] if i not in ld['loot']]; ld['shared'] = list(dict.fromkeys(ld['shared'] + b['shared'])); B.remove(b)
    for b in B:
        for i in new.get(b['n'], []):
            if i in IT and i not in b['loot']: b['loot'].append(i); LI[str(i)] = lit(i)
            elif i not in IT: b['nf'] = list(dict.fromkeys(b['nf'] + [i]))
    order = [b['n'] for b in BO.get(k, OD[k]['bosses'])]
    for b in B:
        if b['n'] in order: b['i'] = order.index(b['n']) + 1
    if k == 'drown': B.append({'i': order.index("Zin'aka") + 1, 'n': "Zin'aka", 'opt': True, 'rare': True, 'loot': [], 'shared': [], 'nf': []})
    B.sort(key=lambda b: (b['i'] is None, b['i'] or 0))
    got = {i for b in B for i in b['loot']}; T = [i for i in new.get('Trash', []) if i in IT and i not in got]
    if T:
        B.append({'i': None, 'n': 'Trash mobs', 'opt': True, 'rare': False, 'loot': T, 'shared': [], 'nf': []})
        for i in T: LI[str(i)] = lit(i)
    LD[k] = B
json.dump({'d': DG, 'add': ADD, 'bosses': BO}, open(R + 'data/l60-next/dungeon_guides.json', 'w'), ensure_ascii=False, separators=(',', ':'))
json.dump({'d': LD, 'items': LI}, open(R + 'data/l60-next/dungeon_loot.json', 'w'), ensure_ascii=False, separators=(',', ':'))
# ---------- crafted and quest gear (same shape as data/gear_alt.json)
def item(x):
    if not x or x.get('slot') not in EQ: return None
    o = {'n': x['n'], 'q': QN.get(x.get('q'), 1), 'slot': x['slot'], 'type': x.get('type') or '', 'stats': x['stats'], 'spells': x['spells'], 'rl': x['rl']}
    for k in ('armor', 'dps'):
        if x.get(k): o[k] = x[k]
    return o
PM = J('data/prof_money.json')['p']; RC = J('data/recipes.json'); DB = J('data/prof_db.json')['p']
VEN = {r['id']: [r.get('c') or 0, [[v['n'], v.get('sub') or '', v.get('zn') or '', v.get('z') or 0, round(v.get('x') or 0, 1), round(v.get('y') or 0, 1), v.get('id') or 0] for v in (r.get('v') or [])[:4]]] for L in RC.values() if isinstance(L, list) for r in L}
PAT = {(p, r['i']): r.get('p') for p, L in DB.items() for r in L if r.get('i')}
# Season of Discovery recipes sit in the same database: only keep one when we know where its pattern comes from in WoW Forever
PSRC = J('data/pattern_src.json'); PSRC = PSRC.get('p', PSRC)
sod = lambda i, pid: 200000 <= int(i) < 250000 and str(pid) not in PSRC
# Epics made with raid materials (Molten Core and later) don't count as gear you can get before raids. 18168 is fine.
RAIDCRAFT = {16982, 16983, 16984, 16988, 16989, 17013, 17014, 16979, 16980, 19157, 18509}
raidmade = lambda i, it: int(i) in RAIDCRAFT or (it.get('q') == 4 and it['rl'] >= 60 and int(i) != 18168)
C = {}
for p in ('Blacksmithing', 'Leatherworking', 'Tailoring', 'Engineering'):
    for r in PM.get(p, []):
        it = item(IT.get(r['i']))
        if it and 45 < it['rl'] <= 60 and not raidmade(r['i'], it) and r['l'] <= 300 and not sod(r['i'], (PAT.get((p, r['i'])) or [0])[0]) and str(r['i']) not in G0['c'] and str(r['i']) not in C:
            pt = PAT.get((p, r['i'])) or []; C[str(r['i'])] = [p, r['l'], r['s'], it, VEN.get(pt[0]) if pt else None, pt[0] if pt else 0]
GQ, GI = {}, {}
RAIDQ = {7490, 7491, 7495, 7496, 7781, 7782, 7784, 7787, 7202, 7203, 7181, 7182, 7141, 7142, 7162, 7163, 7164, 7165, 7166, 7167, 7168, 7169, 7170, 7171, 7172, 7848, 8183}  # raid heads and Alterac Valley
for k, q in ALLQ.items():
    r = fix.get(k) or out['q'].get(k) or RW['q'].get(k)
    for i in (r['items'] + r['choice']) if r else []:
        if (str(i) in G0['qi'] and k in HAVE and k not in fix) or int(k) in RAIDQ or 8500 <= int(k) <= 9300: continue  # 8500-9300: Ahn'Qiraj, Naxxramas and old Dungeon Set 2 quests
        it = item(IT.get(i))
        if not it or it['rl'] > 60: continue
        GI[str(i)] = it; GQ.setdefault(str(i), []).append([int(k), q['n'], q['l'], q['r'], q['cls']])
DROP = [i for i, c in G0['c'].items() if c[3]['rl'] >= 40 and sod(i, c[5])]
# recipe sources and trainers for the craft cards
BN = {}
for x in DG + list(OD.values()):
    for b in x['bosses']:
        nm = re.sub(r':.*| \(.*', '', x['n']) if not x['k'].startswith('sm') else 'Scarlet Monastery'
        for q in MULTI.get(b['n'], [b['n']]): BN[q] = nm
for b in ('Baelog', 'Eric "The Swift"', 'Olaf'): BN[b] = 'Uldaman'
def spot(sp): return spots(sp)
PS2 = SO.patterns({**{k: v for k, v in G0['c'].items() if k not in DROP}, **C}, PSRC, I, N, Q, zid, Zn, BN, spot)
json.dump(PS2, open(R + 'data/l60-next/pattern_src.json', 'w'), ensure_ascii=False, separators=(',', ':'))
from collections import Counter
print('recipe sources', Counter(v[0] for v in PS2.values()))
TR = SO.trainer_rows(J('data/l60-next/trainers.json'))
sys.path.insert(0, R + 'tools/d60'); from plan60 import bop
json.dump({'c': C, 'q': GQ, 'qi': GI, 'drop': DROP, 'tr': TR, 'spec': J('tools/d60/specs60.json'), 'bop': [int(i) for i in {**G0['c'], **C} if bop(int(i))]}, open(R + 'data/l60-next/gear_alt.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print('quests', len(QOUT), 'rewards', len(rq), 'crafts', len(C), 'quest gear', len(GI), 'wowhead items', len(WH))

# ---------- class skills 42-60 (tools/d60/class_skills60.txt, same line format as tools/class_spells_raw.txt)
TAL = {'Trueshot Aura', 'Counterattack', 'Summon Hawk', 'Sniper Shot', 'Pyroblast', 'Blast Wave', 'Mana Tide Totem', 'Holy Shield', 'Holy Shock', 'Seal of Command', 'Insect Swarm'}
CS = {}; cur = None
for ln in open(R + 'tools/d60/class_skills60.txt'):
    ln = ln.strip()
    if not ln or ln.startswith('# '): continue
    if ln.startswith('## '): cur = CS.setdefault(ln[3:], []); continue
    lv, rest = ln.split('|', 1); sp = []
    for r in rest.split(';'):
        i, n, rk, cost = r.split('~')[:4]; e = {'id': int(i), 'n': n, 'c': int(cost)}
        if rk: e['r'] = int(rk)
        if n in TAL: e['f'] = 'talent'
        sp.append(e)
    cur.append({'l': int(lv), 's': sp, 't': sum(e['c'] for e in sp if 'f' not in e), 'pt': 0})
json.dump({'c': CS}, open(R + 'data/l60-next/class_skills.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print('class skills', {k: len(v) for k, v in CS.items()})
