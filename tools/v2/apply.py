"""Cleanup v2: apply the agreed fixes to a guide page and write it out (preview or live).
Usage: python3 tools/v2/apply.py <guide> <out.html>
Idempotent: it starts from the guide's current HTML each time, so the daily refresh's changes are kept."""
import json, re, sys
sys.path.insert(0, 'tools/v2')
import lit

# Stat priorities, checked against current WoW Forever guides (Method, Icy Veins, Mobalytics, Warcraft Tavern) on Dec 8.
# Forever shows hit/crit/dodge/parry as rating points ("+14 Critical Strike" = about 1% at 60), so rating weights sit
# a little above per-% weight / 14 because a point is worth more below 60.
GW = {
 'shaman': {"label": "Strength and your weapon's damage first, then Intellect (mana), Hit and Expertise, then Agility and Stamina",
            "Strength": 1, "Attack Power": 0.5, "Intellect": 0.65, "Agility": 0.4, "Stamina": 0.4, "Spirit": 0.1, "Spell Power": 0.2,
            "Crit%": 12, "Hit%": 12, "Critical Strike": 1.0, "Hit": 1.0, "Expertise": 0.9, "Haste": 0.6,
            "Mana every 5 sec": 1.0, "Mana Regeneration per 5 sec": 1.0, "Armor": 0.005, "MDPS": 5, "RDPS": 0},
 'paladin': {"label": "Stamina and Defense first, then Spell Power and Intellect (threat and mana), then armor, block and Strength",
            "Stamina": 1, "Defense": 1.5, "Spell Power": 0.6, "Spell Damage": 0.6, "Intellect": 0.5, "Strength": 0.4, "Agility": 0.4,
            "Armor": 0.03, "Bonus Armor": 0.03, "Block Value": 0.3, "Block%": 6, "Dodge%": 12, "Parry%": 10, "Hit%": 6,
            "Hit": 0.5, "Expertise": 0.6, "Dodge": 0.9, "Parry": 0.8, "Block": 0.5, "Spirit": 0.05, "MDPS": 0.5, "RDPS": 0},
 'warrior': {"label": "Stamina first, then Expertise and Hit (threat), then Defense and armor, then Agility and Strength",
            "Stamina": 1, "Expertise": 1.0, "Hit": 0.9, "Hit%": 12, "Defense": 1.3, "Armor": 0.03, "Bonus Armor": 0.03,
            "Block Value": 0.3, "Block%": 8, "Dodge%": 12, "Parry%": 10, "Dodge": 0.9, "Parry": 0.8, "Block": 0.5,
            "Critical Strike": 0.4, "Crit%": 5, "Agility": 0.55, "Strength": 0.5, "MDPS": 1.0, "RDPS": 0},
 'hunter': {"label": "Agility and Hit first, then your bow or gun, then Intellect and Stamina",
            "Agility": 1, "Hit%": 14, "Hit": 1.1, "Ranged Attack Power": 0.5, "Attack Power": 0.1, "Intellect": 0.4, "Stamina": 0.3,
            "Crit%": 14, "Critical Strike": 1.0, "Haste": 0.6, "Strength": 0.05, "Spirit": 0.05, "Dodge%": 3, "Armor": 0.005,
            "RDPS": 4, "MDPS": 0.4},
 'mage': {"label": "Spell Power and Hit first, then Crit and Haste, then Intellect and Stamina",
            "Spell Power": 1, "Spell Damage": 1, "Hit%": 10, "Hit": 0.9, "Crit%": 9, "Critical Strike": 0.7, "Haste": 0.7,
            "Intellect": 0.45, "Stamina": 0.25, "Spirit": 0.2, "Mana every 5 sec": 0.8, "Mana Regeneration per 5 sec": 0.8,
            "Frost Damage": 0.9, "Fire Damage": 0.3, "RDPS": 1.2, "MDPS": 0, "keep": ["Ranged"]},
 'druid': {"label": "Spell Power and Hit first, then Haste and Crit, then Intellect and Stamina",
            "Spell Power": 1, "Spell Damage": 1, "Hit%": 10, "Hit": 0.9, "Haste": 0.7, "Crit%": 9, "Critical Strike": 0.7,
            "Intellect": 0.5, "Stamina": 0.25, "Spirit": 0.25, "Mana every 5 sec": 0.8, "Mana Regeneration per 5 sec": 0.8,
            "Nature Damage": 0.9, "Arcane Damage": 0.9, "MDPS": 0, "RDPS": 0},
}

# Leather that a mail-wearing tank shouldn't be told to wear.
TANK_DROP = {'paladin', 'warrior'}

# Item fixes from the Dec 8 audit (Forever data): slots, types, wear levels, missing stats.
SLOT = {'2169': 'One-Hand', '9457': 'One-Hand', '7515': 'Held In Off-hand', '7685': 'Held In Off-hand', '249394': 'Held In Off-hand', '273027': 'Held In Off-hand'}
TYPE = {'271095': 'Dagger', '273827': 'Sword'}
WEAR = {'5201': 18, '6911': 26, '7685': 33, '5193': 20, '5200': 20, '10410': 18, '9458': 32, '10399': 19,
        '1310': 18, '270017': 18, '4744': 37, '1557': 18, '270065': 36}
ADD_STATS = {'279870': ['-3 Strength']}
# Row edits in My plan: id -> new note (None removes the row)
# Short-lived picks (replaced within ~2 levels and not on the way), from tools/v2/shortlived.py, checked by hand
EDIT_ROWS = {'shaman': {5194: "You have it: your healing weapon for dungeons. Swap to it when you heal",
                        2042: None, 273817: None, 252524: None, 2036: None,
                        7230: "Deadmines: Mr. Smite. Slow two-hander: 19.7 DPS at 3.50 speed"},
             'paladin': {250515: None, 250505: None, 273827: None},
             'warrior': {270230: None}}
# "How you play" panel defaults, from Colin's answers (Dec 8)
R = 1
HOWPLAY = {
 'shaman': dict(note='Set for you: damage first, healer backup, mana first.', lvlDef=['tank'],
   spec=[['enh','Enhancement',R]], role=[['damage+heal','Damage, healer backup',R],['damage','Damage only'],['heal','Healer']],
   lean=[['mana','More mana',R],['damage','More damage'],['survival','More survival']]),
 'paladin': dict(note='Set for you: Protection tank.', lvlDef=['damage'],
   spec=[['protkeep','Protection, keep your 15 Ret points',R],['prot','Full Protection respec (Holy Shield at 31)']], role=[['tank','Tank',R],['tank+heal','Tank, healer backup'],['heal','Healer'],['damage','Damage']],
   lean=[['survival','More survival',R],['damage','More threat and damage'],['mana','More mana']]),
 'hunter': dict(note='Set for you: Beast Mastery, solo with your pet tanking, damage in dungeons.', lvlDef=['solo'],
   spec=[['bm','Beast Mastery',R]], role=[['damage','Damage',R]],
   lean=[['damage','More damage',R],['survival','More survival'],['mana','More mana']]),
 'mage': dict(note='Set for you: Frost, AoE in group dungeons.', lvlDef=['solo'],
   spec=[['frost','Frost',R],['fire','Fire'],['arcane','Arcane']], role=[['damage','Damage (AoE)',R]],
   lean=[['damage','More damage',R],['mana','More mana'],['survival','More survival']]),
 'warrior': dict(note='Set for you: Protection tank with a one-hander and shield.', lvlDef=['solo'],
   spec=[['prot','Protection, one-hander and shield',R],['arms','Arms'],['fury','Fury']], role=[['tank','Tank',R],['damage','Damage']],
   lean=[['survival','More survival',R],['damage','More threat and damage']]),
 'druid': dict(note='Set for you: Balance talents to level solo, healer in dungeons with a healing set.', lvlDef=['solo'],
   spec=[['balance','Balance',R],['resto','Restoration'],['feral','Feral']], role=[['heal','Healer',R],['heal+damage','Healer, damage backup'],['damage','Damage']],
   lean=[['mana','More mana',R],['damage','More damage'],['survival','More survival']]),
}
# Plan gaps found by the slot check (items already in each guide's own gear lists)
ADD_STEPS = {
    'paladin': {'34': [["Gear", 9538, "Ironforge quest Gnome Improvement. +10 Stamina and +3 Defense: your best tanking ring in the 30s"],
                       ["Gear", 4114, "Stranglethorn quest Keep An Eye Out. Your plan had no cloak: this one replaces Wrangler's Cloak of Intellect"],
                       ["Weapon & shield", 270088, "Badlands quest An Ambassador of Evil (wear at 35). +38 spell power: your Holy Shield, Consecration and Seal of Righteousness hit harder, so you hold threat better. Your best one-hander until 40"]]},
    'warrior': {'33': [["Gear", 9538, "Ironforge quest Gnome Improvement. +10 Stamina and +3 Defense: your best tanking ring in the 30s"]]},
    'druid': {'35': [["Gear", 7746, "Ironforge quest Mythology of the Titans: the book is in the Scarlet Monastery Library. +9 Spirit helps your mana when you heal"]],
              '30': [["Gear", 7685, "Scarlet Monastery Library: Bloodmage Thalnos. +14 Spell Power, replaces Raptor's Gaze"]]},
}


def groupcraft(g):
    # Crafting professions in the group, from each guide's armory; the best skill per profession, not counting this character
    best = {}
    for o in ['shaman', 'paladin', 'hunter', 'mage', 'warrior', 'druid']:
        if o == g: continue
        A = lit.get(open(o + '.html').read(), 'ARM')
        name = A['name'].split()[0] if o not in ('shaman', 'paladin') else A['name']
        if g == 'shaman' and o == 'paladin': name = 'your Paladin partner'
        if g == 'paladin' and o == 'shaman': name = 'your Shaman partner'
        for p in A.get('prof', []):
            n, v = p.rsplit(' ', 1); cur = int(v.split('/')[0])
            if n in ('Blacksmithing', 'Leatherworking', 'Tailoring', 'Engineering') and cur + (10 if name.startswith('your ') else 0) > best.get(n, ('', -1, -1))[2]: best[n] = (name, cur, cur + (10 if name.startswith('your ') else 0))
    return [[n, m, c] for n, (m, c, _) in best.items()]


def run(g, out):
    s = open(g + '.html').read()
    s = lit.put(s, 'GW', GW[g])
    I = lit.get(s, 'I'); PL = lit.get(s, 'PL') or {}
    for i, v in SLOT.items():
        if i in I: I[i][2] = v
    for i, v in TYPE.items():
        if i in I: I[i][3] = v
    for i, v in ADD_STATS.items():
        if i in I:
            for x in v:
                if x not in I[i][5]: I[i][5].append(x)
    for i, v in WEAR.items():
        if i in I:
            if (int(PL.get(i) or 0) or int(I[i][7] or 0)) < v: PL[i] = v
            if int(I[i][7] or 0) < v: I[i][7] = v
    drop = set()
    if g in TANK_DROP:
        drop = {i for i, t in I.items() if t[3] == 'Leather' and t[2] not in ('Back',)}
    s = lit.put(s, 'I', I); s = lit.put(s, 'PL', PL)
    if drop:
        ENH = lit.get(s, 'ENH'); DG = lit.get(s, 'DG'); STEPS = lit.get(s, 'STEPS')
        def clean(o):
            if isinstance(o, dict):
                for k, v in list(o.items()):
                    if isinstance(v, list) and all(isinstance(x, (int, str)) for x in v) and k in ('d', 'q', 'c', 'h', 'e', 'o', 'a', 'w'):
                        o[k] = [x for x in v if str(x) not in drop]
                    else: clean(v)
            elif isinstance(o, list):
                for x in o: clean(x)
        clean(ENH); clean(DG)
        for sec in STEPS:
            sec['rows'] = [r for r in sec['rows'] if not (isinstance(r, list) and len(r) > 1 and str(r[1]) in drop)]
        s = lit.put(s, 'ENH', ENH); s = lit.put(s, 'DG', DG); s = lit.put(s, 'STEPS', STEPS)
    if g == 'paladin':
        # Two talent paths: keep the 15 Retribution points (default, Colin Dec 8) or a full Protection respec
        STEPS = lit.get(s, 'STEPS'); TAL = lit.get(s, 'TAL')
        keep = [["10–24", "Your 15 Retribution points", 15, "Retribution", "Already spent: Benediction 5, Conviction 3, Improved Judgement 2, Vindication 2, Pursuit of Justice 2, Seal of Command 1. Keep them"],
                ["25–29", "Redoubt", 5, "Protection", "More block chance after being hit"], ["30–32", "Precision", 3, "Protection", "Up to 3% more melee hit"],
                ["33–34", "Sacred Duty", 2, "Protection", "Shorter cooldowns on Divine Shield, Divine Protection and Templar's Bulwark"],
                ["35", "Templar's Bulwark", 1, "Protection", "Absorbs damage equal to 100% of your health for 8 seconds. Causes Forbearance"],
                ["36–37", "Shield Specialization", 2, "Protection", "Each block returns 4% of max mana, at most every 3 seconds"], ["38–39", "Toughness", 2, "Protection", "More armor from items (2/5)"],
                ["40", "Swift Judgement", 1, "Protection", "A second Judgement on its own cooldown"], ["41–43", "Improved Righteous Fury", 3, "Protection", "Less damage taken while Righteous Fury is on"],
                ["44–45", "Anticipation", 2, "Protection", "More Defense (2/5)"], ["46", "Holy Shield", 1, "Protection", "More block chance, and blocks deal Holy damage"]]
        NW = {'protkeep': '<b>Keep your 15 Retribution points.</b> Every new point goes into Protection: Redoubt 25–29, Precision 30–32, Sacred Duty 33–34, '
                          "Templar's Bulwark 35, Shield Specialization 36–37, Toughness 38–39. Holy Shield comes at 46. Want it at 31? Pick Full Protection respec in How you play at the top.",
              'prot': '<b>Full Protection respec.</b> A respec is cheap at your level. Your 15 points become Redoubt 5, Precision 3, Sacred Duty 2, Shield Specialization 2, '
                      "Templar's Bulwark 1 and Toughness 2, then one point per level down the Talents tab. You get Holy Shield at 31."}
        HOWPLAY['paladin']['tal'] = {'protkeep': keep, 'prot': TAL}; HOWPLAY['paladin']['nw'] = NW
        STEPS[0]['nw'] = NW['protkeep']; s = lit.put(s, 'STEPS', STEPS); s = lit.put(s, 'TAL', keep)
    if g in EDIT_ROWS:
        STEPS = lit.get(s, 'STEPS'); E = EDIT_ROWS[g]
        for sec in STEPS:
            rows = []
            for r in sec['rows']:
                k = r[1] if isinstance(r, list) and len(r) > 1 else None
                if k in E:
                    if E[k] is None: continue
                    r = list(r); r[2] = E[k]
                rows.append(r)
            sec['rows'] = rows
        s = lit.put(s, 'STEPS', STEPS)
    # Gear goes in the Gear box; profession boxes keep recipes and training only
    STEPS = lit.get(s, 'STEPS'); EQS = {'Head','Neck','Shoulder','Back','Chest','Wrist','Hands','Waist','Legs','Feet','One-Hand','Two-Hand','Main Hand','Off Hand','Held In Off-hand','Ranged','Thrown','Shield','Finger','Trinket'}
    for sec in STEPS:
        for r in sec['rows']:
            if isinstance(r, list) and len(r) > 2 and r[0] in ('Blacksmithing','Leatherworking','Tailoring','Engineering') and str(r[1]) in I and I[str(r[1])][2] in EQS:
                if r[0].lower() not in r[2].lower(): r[2] = 'You make this (' + r[0] + '). ' + r[2]
                r[0] = 'Gear'
    s = lit.put(s, 'STEPS', STEPS)
    if g in ADD_STEPS:
        STEPS = lit.get(s, 'STEPS')
        for sec in STEPS:
            for r in ADD_STEPS[g].get(sec['lv'], []):
                if not any(isinstance(x, list) and len(x) > 1 and x[1] == r[1] for x in sec['rows']):
                    sec['rows'].append(r)
        s = lit.put(s, 'STEPS', STEPS)
    if g in HOWPLAY:
        sp = lit.span(s, 'GW'); s = s[:sp[1]] + ';window.GWREF=GW' + s[sp[1]:]
        for n in ('TAL', 'STEPS', 'SRC', 'PL'):
            sp = lit.span(s, n); s = s[:sp[1]] + ';window.' + n + 'REF=' + n + s[sp[1]:]
        s = s.replace('</body>', '<script>window.HOWPLAY=' + json.dumps(HOWPLAY[g], ensure_ascii=False) + ';window.GROUPCRAFT=' + json.dumps(groupcraft(g), ensure_ascii=False) + ';window.DGKEY=' + json.dumps(g) + '</script><script src="howplay.js?v=4"></script></body>', 1)
    open(out, 'w').write(s)
    return sorted(I[i][0] for i in drop)


if __name__ == '__main__':
    print(run(sys.argv[1], sys.argv[2]))
