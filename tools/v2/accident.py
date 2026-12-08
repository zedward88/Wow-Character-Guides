"""Draft guide for It Was an Accident: Dwarf Beast Mastery Hunter, solo, level 10, no armory link yet.
Built from the v2 Hunter preview. Gear picks for 10-24 come from /tmp/acc rows (scored with the Hunter gear score);
25-39 keeps the Hunter guide's sections with notes about Tutoo's own gear and professions taken out."""
import json, re, sys
sys.path.insert(0, 'tools/v2'); import lit

h = open('preview-v2-hunter.html').read()
P = json.load(open('/tmp/acc/pool2.json')); ROWS = json.load(open('/tmp/acc/rows.json'))
I = lit.get(h, 'I'); SRC = lit.get(h, 'SRC') or {}; PL = lit.get(h, 'PL') or {}

def rep(s, name, val):
    sp = lit.span(s, name); return s[:sp[0]] + val + s[sp[1]:]

# Character: not on the armory yet
h = rep(h, 'ARM', json.dumps({"name": "It Was an Accident", "level": 10, "race": "Dwarf", "cls": "Hunter", "guild": "", "prof": [], "spec": "", "stats": {}, "gear": {}}))
h = rep(h, 'ARMX', json.dumps({"url": "", "specs": [], "prof": {"p": [], "s": []}}))
h = re.sub(r'const ARM_IMG="[^"]*"', 'const ARM_IMG=""', h)
h = rep(h, 'PLAN', json.dumps({"checked": "not yet (no armory link)", "level": 10, "zones": "Dun Morogh, then Loch Modan (quests for levels 10–20), then Wetlands or Westfall",
    "next": "Hall of Thanes at 13 (new dungeon, the entrance is under Ironforge)", "bags": "Buy 6-slot bags from any trade goods vendor until you find bigger ones", "now": "Armory not linked yet: your gear shows here once it is",
    "prof": "Not picked yet. Skinning and Leatherworking suit a solo Hunter: your pet's kills give you skins, and you can make your own leather armor"}, ensure_ascii=False))
h = rep(h, 'PROF', '[]')

# Talents: one Beast Mastery build, a point every level from 10 to 39 (checked against the Forever talent tree rows)
TAL = [["10–14", "Endurance Training", 5, "Beast Mastery", "Your pet gets more health and armor, so it can hold the monsters on itself while you shoot"],
       ["15–16", "Focused Fire", 2, "Beast Mastery", "You and your pet do more damage while your pet is out"],
       ["17–19", "Deadly Aspects", 3, "Beast Mastery", "WoW Forever talent: with Aspect of the Hawk on, your shots sometimes speed up"],
       ["20–24", "Unleashed Fury", 5, "Beast Mastery", "Your pet does more damage"],
       ["25–29", "Ferocity", 5, "Beast Mastery", "Your pet lands more critical hits"],
       ["30–31", "Spirit Bond", 2, "Beast Mastery", "You and your pet slowly heal while your pet is out, so you rest less between fights"],
       ["32", "Bestial Swiftness", 1, "Beast Mastery", "Your pet runs faster outdoors, so it catches up to you"],
       ["33", "Intimidation", 1, "Beast Mastery", "Your pet stuns the target for 3 seconds: use it when a monster runs at you"],
       ["34", "Pathfinding", 1, "Beast Mastery", "Aspect of the Cheetah makes you run a bit faster"],
       ["35–39", "Frenzy", 5, "Beast Mastery", "Your pet attacks faster after a critical hit. At 40 this unlocks Bestial Wrath"]]
h = rep(h, 'TAL', json.dumps(TAL, ensure_ascii=False))

# My plan
TITLES = {'10-13': 'Levels 10–13: Dun Morogh, then the Hall of Thanes', '14-17': 'Levels 14–17: Loch Modan and the Hall of Thanes',
          '18-21': 'Levels 18–21: Deadmines (Westfall) with a group', '22-24': 'Levels 22–24: Stockade, then Blackfathom Deeps'}
INTRO = {'10-13': [["Pet", "tame", "At 10, train Taming at your Hunter trainer in Kharanos and do the three Hunter quests to get your first pet. A bear or a boar is a good first pet: it holds monsters on itself while you shoot"]],
         '18-21': [], '14-17': [], '22-24': []}
I['tame'] = ['Tame your first pet', 1, 'Pet', 'Hunter quest', '', [], ['At 10 your Hunter trainer in Kharanos gives you the taming quests'], 10, 'https://www.wowhead.com/forever/guide/classes/hunter/pets']
for k, (t, w, s) in P.items():
    if k not in I: I[k] = t
    if k not in SRC: SRC[k] = s
    if k not in PL: PL[k] = w
steps = []
for key in ['10-13', '14-17', '18-21', '22-24']:
    rows = list(INTRO[key])
    for g, k in ROWS[key]:
        t, w, s = P[k]
        if s.startswith('You already have'): continue
        cat = 'Ranged' if g == 'Ranged' else 'Melee' if g == 'Melee' else 'Gear'
        dung = re.match(r'(Hall of Thanes|Deadmines|Stockade|Blackfathom)', s)
        rows.append([cat, int(k), s + ('' if dung or w <= int(key.split('-')[0]) else f'. Wear it at {w}')])
    steps.append({"lv": key.split('-')[0], "t": TITLES[key], "rows": rows})
old = lit.get(h, 'STEPS')
PROFCAT = {'Engineering', 'Mining', 'Cooking', 'First Aid', 'Fishing', 'Skinning', 'Leatherworking'}
for sec in old:
    if not sec['lv'].isdigit() or int(sec['lv']) < 26: continue
    rows = []
    for r in sec['rows']:
        if r[0] in PROFCAT or r[1] == 'hawk': continue
        if isinstance(r[1], int) and re.search(r'Engineering|Craft it', str(SRC.get(str(r[1]), '')) + r[2]): continue
        r = list(r); r[2] = re.sub(r'\s*(Replaces|Skip if you have|Wear it until)[^.]*\.?', '', r[2]).strip()
        rows.append(r)
    sec['rows'] = rows
    if rows: steps.append(sec)
h = rep(h, 'STEPS', json.dumps(steps, ensure_ascii=False))
h = rep(h, 'I', json.dumps(I, ensure_ascii=False)); h = rep(h, 'SRC', json.dumps(SRC, ensure_ascii=False)); h = rep(h, 'PL', json.dumps(PL, ensure_ascii=False))

# Words on the page
h = h.replace('<title>Beast Mastery Hunter Gear 10–39', '<title>It Was an Accident: Beast Mastery Hunter 10–39 (draft)')
h = h.replace('<h1>Beast Mastery Hunter gear, levels 10–39', '<h1>Beast Mastery Hunter gear, levels 10–39 <small style="font-size:.5em;opacity:.7">draft</small>')
h = h.replace('Your gear, pet, talents and Engineering plan for levels 10–39', 'Your gear, pet and talents for levels 10–39, for a Dwarf Hunter who levels solo with a pet')
h = re.sub(r'window\.HOWPLAY=\{[^<]*\}', 'window.HOWPLAY=' + json.dumps(dict(note='Set for you: Beast Mastery, solo with your pet tanking, damage in dungeons.', lvlDef=['solo'],
    spec=[['bm', 'Beast Mastery', 1]], role=[['damage', 'Damage', 1]], lean=[['damage', 'More damage', 1], ['survival', 'More survival'], ['mana', 'More mana']]), ensure_ascii=False), h)
h = h.replace('Your bow matters most.</b> Upgrade it before anything else', 'Your gun or bow matters most.</b> Upgrade it before anything else')
h = re.sub(r'window\.GROUPCRAFT=\[[^<]*?\](?=</script>)', 'window.GROUPCRAFT=[]', h)
h = h.replace('["Engineering",["Engineering"]]', '["Professions (pick later)",["Skinning","Leatherworking"]]')
open('preview-accident.html', 'w').write(h)
print('steps', [(s['lv'], len(s['rows'])) for s in steps])
