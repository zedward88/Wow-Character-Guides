"""Build data/class_skills.json: class spells taught by trainers, levels 1-40, with cost (copper) per level,
plus Alliance class trainers (and Hunter pet trainers) with map spots.
Spells: tools/class_spells_raw.txt (Wowhead WoW Forever ability lists, trainer source only).
Trainers: QuestieDB Forever NPC data (subName '<Class> Trainer').
Usage: python3 tools/class_spells.py [/path/to/QuestieDB]"""
import json, re, sys, os
REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
QDB = sys.argv[1] if len(sys.argv) > 1 else '/tmp/qdb'
HORDE = {'Teleport: Orgrimmar', 'Teleport: Undercity', 'Teleport: Thunder Bluff', 'Portal: Orgrimmar', 'Portal: Undercity', 'Portal: Thunder Bluff'}
# Rank 1 known when the character is made, so rank 2+ is a normal trainer purchase
START = {'Shaman': {'Lightning Bolt', 'Healing Wave'}, 'Paladin': {'Holy Light', 'Seal of Righteousness'},
         'Hunter': {'Raptor Strike'}, 'Mage': {'Fireball', 'Frost Armor'}, 'Warrior': {'Heroic Strike'},
         'Druid': {'Wrath', 'Healing Touch'}}
# Classic talents: higher ranks are sold, but only to characters who took the talent
TALENT = {'Pyroblast', 'Blast Wave', 'Mana Tide Totem', 'Holy Shield', 'Holy Shock', 'Seal of Command',
          'Trueshot Aura', 'Counterattack', 'Insect Swarm'}
PET = {'Great Stamina', 'Natural Armor', 'Arcane Resistance', 'Fire Resistance', 'Frost Resistance',
       'Nature Resistance', 'Shadow Resistance', 'Growl'}
QUEST = {('Shaman', 'Stoneskin Totem'): 'Earth', ('Shaman', 'Searing Totem'): 'Fire',
         ('Shaman', 'Healing Stream Totem'): 'Water', ('Druid', 'Maul'): 'Bear Form', ('Paladin', 'Redemption'): 'Redemption'}

cls, out = None, {}
for ln in open(REPO + '/tools/class_spells_raw.txt'):
    ln = ln.strip()
    if not ln or ln.startswith('# '): continue
    if ln.startswith('## '): cls = ln[3:]; out[cls] = {'levels': []}; continue
    lv, rest = ln.split('|', 1)
    out[cls]['levels'].append([int(lv), [r.split('~') for r in rest.split(';')]])

for c, d in out.items():
    seen = set(); levels = []
    for lv, rows in d['levels']:
        sp = []
        for r in rows:
            sid, name, rank, cost = r[0], r[1], r[2], int(r[3]); ch = len(r) > 4
            if name in HORDE: continue
            rk = int(rank) if rank.isdigit() else 0
            flag = ''
            if c == 'Hunter' and name in PET: flag = 'pet'
            elif name in TALENT: flag = 'talent'
            elif (c, name) in QUEST and (name, 1) not in seen: flag = 'quest'
            elif rk >= 2 and (name, rk - 1) not in seen and name not in START[c]: flag = 'other'
            seen.add((name, rk))
            e = {'id': int(sid), 'n': name, 'c': cost}
            if rk: e['r'] = rk
            elif rank: e['k'] = rank  # Passive / Shapeshift
            if ch: e['ch'] = 1
            if flag: e['f'] = flag
            if flag == 'quest': e['q'] = QUEST[(c, name)]
            sp.append(e)
        levels.append({'l': lv, 's': sp, 't': sum(e['c'] for e in sp if e.get('f') in (None, 'quest')),
                       'pt': sum(e['c'] for e in sp if e.get('f') == 'pet')})
    run = 0
    for L in levels: run += L['t']; L['run'] = run
    d['levels'] = levels

# ---------- trainers from QuestieDB ----------
src = open(REPO + '/tools/dungeon_guides.py').read().split('# ---------- load QuestieDB')[0]
sys.argv = ['x', QDB, REPO]; G = {}; exec(src, G)
F = QDB + '/data/Forever/'; C = QDB + '/src/corrections/Forever/'
NK = ['name', 'minLevelHealth', 'maxLevelHealth', 'minLevel', 'maxLevel', 'rank', 'spawns', 'waypoints', 'zoneID', 'questStarts', 'questEnds', 'factionID', 'friendlyToFaction', 'subName', 'npcFlags']
N = {k: {NK[i]: v for i, v in enumerate(f[:len(NK)])} for k, f in G['parse_db'](F + 'foreverNpcDB.lua').items()}
for path in [C + 'generated/foreverBaseNpc.lua', C + 'foreverNPCFixes.lua']:
    if not os.path.exists(path): continue
    for k, fx in G['parse_corr'](path, 'npc').items():
        N.setdefault(k, {})
        for f, v in fx.items():
            if f == '_c': N[k].setdefault('name', "'" + v.replace("'", "\\'") + "'")
            elif f.endswith('_add'): N[k][f[:-4]] = (N[k].get(f[:-4]) or '') + v
            else: N[k][f] = v
ZN = {int(k): v for k, v in json.load(open(REPO + '/quests.json'))['zones'].items()}
ZN.update({1519: 'Stormwind', 361: 'Felwood', 47: 'The Hinterlands', 331: 'Ashenvale', 1657: 'Darnassus', 1537: 'Ironforge'})
CAP = {1519: 0, 1537: 0, 1657: 0}
STARTZ = {12: 'Elwynn Forest', 1: 'Dun Morogh', 141: 'Teldrassil'}
unq = G['unq']; spawns = G['spawns']
for k, n in N.items():
    m = re.match(r'(Shaman|Paladin|Hunter|Mage|Warrior|Druid|Pet) Trainer$', unq(n.get('subName')) or '')
    if not m: continue
    fr = unq(n.get('friendlyToFaction')) or str(n.get('friendlyToFaction') or '')
    if 'A' not in fr: continue
    for z, pts in spawns(n.get('spawns')).items():
        g = [p for p in pts if p[0] >= 0]
        if z not in ZN or not g: continue
        t = {'n': unq(n['name']), 'sub': m.group(0), 'z': z, 'zn': ZN[z], 'x': round(g[0][0], 1), 'y': round(g[0][1], 1), 'id': k,
             'cap': 1 if z in CAP else 0}
        cc = 'Hunter' if m.group(1) == 'Pet' else m.group(1)
        out[cc].setdefault('pet' if m.group(1) == 'Pet' else 'tr', []).append(t)
for d in out.values():
    for key in ('tr', 'pet'):
        if key in d: d[key].sort(key=lambda t: (-t['cap'], t['zn'], t['n']))
json.dump({'v': 1, 'src': 'Spells and costs: Wowhead WoW Forever class ability lists (trainer). Trainers: QuestieDB (WoW Forever data), GPLv3.',
           'c': out}, open(REPO + '/data/class_skills.json', 'w'), separators=(',', ':'))
for c, d in out.items():
    print(c, len(d['levels']), 'levels; total to 40:', d['levels'][-1]['run'] // 10000, 'g;', len(d.get('tr', [])), 'trainers', len(d.get('pet', [])), 'pet',
          'flags:', sorted({(e['n'], e['f']) for L in d['levels'] for e in L['s'] if e.get('f') and e['f'] != 'pet'}))
