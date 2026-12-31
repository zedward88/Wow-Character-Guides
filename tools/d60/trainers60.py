"""Build data/l60-next/trainers.json: data/trainers.json plus 'r', the ranks each trainer really teaches (1 Apprentice .. 4 Artisan),
and the trainers that list lacked. For crafting professions the title is one rank above what they teach ('Expert Leatherworker' teaches Journeyman).
Ranks: original game trainer data, checked against Warcraft Tavern's and wow-professions' WoW Forever trainer lists (Dec 31, 2026).
Usage: python3 tools/d60/trainers60.py <questiedb pickle> [<classic-db sqlite>]"""
import json, os, pickle, sqlite3, sys
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))) + '/'
N = pickle.load(open(sys.argv[1], 'rb'))['npc']; T = json.load(open(R + 'data/trainers.json'))
CRAFT = {'Alchemy', 'Blacksmithing', 'Enchanting', 'Engineering', 'Leatherworking', 'Tailoring'}; GATHER = {'Skinning', 'Mining', 'Herbalism'}
RANK = {'Apprentice': 1, 'Journeyman': 2, 'Expert': 3, 'Artisan': 4}
c = sqlite3.connect(sys.argv[2]); sp = {}
for i, n, r in c.execute("select Id,SpellName,Rank1 from spell_template where Rank1 in('Apprentice','Journeyman','Expert','Artisan')"): sp[i] = ('Herbalism' if n == 'Herb Gathering' else n, RANK[r])
teach = {k: {v} for k, v in sp.items()}
for r in c.execute('select Id,EffectTriggerSpell1,EffectTriggerSpell2,EffectTriggerSpell3 from spell_template'):
    for x in r[1:]:
        if x in sp: teach.setdefault(r[0], set()).add(sp[x])
def classic(e, p):
    q = c.execute('select TrainerTemplateId from creature_template where Entry=?', (e,)).fetchone()
    if not q: return []
    L = c.execute('select spell from npc_trainer where entry=?', (e,)).fetchall() + (c.execute('select spell from npc_trainer_template where entry=?', (q[0],)).fetchall() if q[0] else [])
    return sorted({r for (s,) in L for pp, r in teach.get(s, ()) if pp == p})
def title(s):
    for w, r in (('Master', 4), ('Artisan', 3), ('Expert', 2), ('Journeyman', 1)):
        if w in s: return [r]
    return []
SPECIAL = ('Dragonscale', 'Elemental', 'Tribal', 'Gnomish', 'Gnome', 'Goblin', 'Shadoweave', 'Weaponsmith', 'Armorsmith', 'Swordsmith', 'Axesmith', 'Hammersmith', 'Specialty', 'Mithril Order')
ZN = {16593: 'Zephras Isle', 36: 'Alterac Mountains (Dalaran)', 16591: 'Riverglades', 12: 'Elwynn Forest', 141: 'Teldrassil', 1: 'Dun Morogh', 361: 'Felwood (Emerald Sanctuary)', 616: 'Mount Hyjal', 1337: 'Uldaman (inside the dungeon)'}
# id: (profession, ranks) for trainers the old list lacked. z,x,y only where QuestieDB has none
NEW = {247223: ('Herbalism', [1]), 247226: ('Mining', [1]), 247227: ('Skinning', [1]), 267333: ('Skinning', [1]), 267334: ('Mining', [1]), 267335: ('Herbalism', [1]), 267336: ('Skinning', [1]), 267337: ('Mining', [1]), 267338: ('Herbalism', [1]),
       252388: ('Mining', [1, 2, 3, 4]), 257022: ('Mining', [1, 2, 3, 4]), 255891: ('Mining', [1, 2, 3, 4]), 257003: ('Skinning', [1, 2, 3, 4]), 257024: ('Skinning', [1, 2, 3, 4]), 257021: ('Herbalism', [1, 2, 3, 4]), 254345: ('Herbalism', [1, 2, 3, 4]), 275321: ('Herbalism', [1, 2, 3, 4]),
       253004: ('Alchemy', [1]), 257019: ('Alchemy', [1]), 257005: ('Alchemy', [1]), 246795: ('Alchemy', [3]), 275322: ('Alchemy', [3]), 259585: ('Alchemy', [4]), 251913: ('Blacksmithing', [1]), 252479: ('Blacksmithing', [1, 2]), 259250: ('Blacksmithing', [1]), 28694: ('Blacksmithing', [3]),
       257004: ('Enchanting', [1]), 257020: ('Enchanting', [1]), 259287: ('Enchanting', [3]), 251978: ('Enchanting', [3]), 11073: ('Enchanting', [4]), 249235: ('Engineering', [4]), 251993: ('Leatherworking', [1]), 252376: ('Leatherworking', [1, 2]), 252380: ('Tailoring', [1, 2]), 251991: ('Tailoring', [1, 2]), 251972: ('Tailoring', [3]),
       257006: ('Cooking', [1, 2]), 251905: ('Cooking', [1, 2]), 252084: ('Cooking', [1, 2]), 257008: ('Fishing', [1, 2]), 251992: ('Fishing', [1, 2]), 260558: ('Fishing', [1, 2]), 251977: ('First Aid', [1, 2])}
AT = {249235: (616, 60.2, 61.4), 11073: (1337, None, None)}
have = {t['id'] for t in T}; out = []
for t in T:
    if t['id'] == 12939: continue  # Doctor Gustaf VanHowzen gives the Artisan quest; he doesn't train
    t = dict(t); p, s = t['p'], t['sub']
    if any(w in s for w in SPECIAL): t['r'] = []; t['spec'] = 1
    elif p in GATHER: t['r'] = [1, 2, 3, 4]
    elif p not in CRAFT: t['r'] = [1, 2]
    else: t['r'] = classic(t['id'], p) or title(s)
    if p in CRAFT and not t['r'] and not t.get('spec'): print('no rank known', t['n'], s, p, t['zn'])
    out.append(t)
for i, (p, r) in NEW.items():
    if i in have: print('already listed', i); continue
    n = N[i]
    if i in AT: z, x, y = AT[i]
    else: z, P = next(iter(n['spawns'].items())); z = int(z); x, y = P[0]
    out.append({'n': n['name'], 'sub': n.get('subName') or p + ' trainer', 'p': p, 'z': z, 'zn': ZN[z], 'x': x, 'y': y, 'id': i, 'r': r})
json.dump(out, open(R + 'data/l60-next/trainers.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(T), '->', len(out))
for p in sorted(CRAFT): print(p, {k: [t['n'] for t in out if t['p'] == p and k in t['r']] for k in (3, 4)}, 'spec', [t['n'] for t in out if t['p'] == p and t.get('spec')], 'none', [(t['n'],t['sub']) for t in out if t['p'] == p and not t['r'] and not t.get('spec')])
