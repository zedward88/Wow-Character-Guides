"""Every crafting recipe in WoW Forever from the game client's own tables, via wago.tools (a public export of the
client's DB2 tables). Writes data/prof_db.json:
{"build": "...", "p": {"Leatherworking": [{"s": spell, "n": recipe name, "i": item made, "m": how many made,
  "c": [orange, yellow, green, grey], "r": [[item, count], ...], "a": acquire (1 = known/trainer auto)}]},
 "items": {id: [name, quality, sell price, buy price, required level, inventory type]}}"""
import csv, io, json, urllib.request
UA = {'User-Agent': 'WowCharacterGuides/1.0 (https://zedward88.github.io/Wow-Character-Guides/)'}
def get(u):
    with urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=180) as r:
        return r.read().decode('utf8')
builds = json.loads(get('https://wago.tools/api/builds'))
B = builds['wowf'][0]['version']
def table(t):
    return list(csv.DictReader(io.StringIO(get('https://wago.tools/db2/%s/csv?build=%s' % (t, B)))))
LINES = {165: 'Leatherworking', 164: 'Blacksmithing', 197: 'Tailoring', 202: 'Engineering', 171: 'Alchemy',
         333: 'Enchanting', 185: 'Cooking', 129: 'First Aid', 186: 'Mining'}
sla = [r for r in table('SkillLineAbility') if int(r['SkillLine']) in LINES]
spells = {int(r['Spell']) for r in sla}
names = {int(r['ID']): r['Name_lang'] for r in table('SpellName') if int(r['ID']) in spells}
reag = {}
for r in table('SpellReagents'):
    sid = int(r['SpellID'])
    if sid in spells:
        reag[sid] = [[int(r['Reagent_%d' % i]), int(r['ReagentCount_%d' % i])] for i in range(8) if int(r['Reagent_%d' % i] or 0) > 0]
made = {}
for r in table('SpellEffect'):
    sid = int(r['SpellID'])
    if sid in spells and int(r['Effect']) == 24 and int(r.get('EffectItemType') or 0):
        lo = int(r.get('EffectBasePoints') or 0) + 1
        made[sid] = [int(r['EffectItemType']), max(1, lo)]
P = {v: [] for v in LINES.values()}
need = set()
for r in sla:
    sid = int(r['Spell']); hi = int(r['TrivialSkillLineRankHigh']); lo = int(r['TrivialSkillLineRankLow']); mn = int(r['MinSkillLineRank'])
    it = made.get(sid)
    rec = {'s': sid, 'n': names.get(sid, ''), 'i': it[0] if it else 0, 'm': it[1] if it else 0,
           'c': [mn, lo, (lo + hi) // 2 if hi else 0, hi], 'r': reag.get(sid, []), 'a': int(r['AcquireMethod'])}
    P[LINES[int(r['SkillLine'])]].append(rec)
    need |= {x[0] for x in rec['r']}; need.add(rec['i'])
items = {}; pats = {}
PRE = ('Pattern: ', 'Plans: ', 'Recipe: ', 'Schematic: ', 'Formula: ', 'Manual: ', 'Blueprint: ', 'Design: ')
for r in table('ItemSparse'):
    i = int(r['ID']); nm = r.get('Display_lang', '')
    if i in need: items[i] = [nm, int(r.get('OverallQualityID') or 0), int(r.get('SellPrice') or 0), int(r.get('BuyPrice') or 0), int(r.get('RequiredLevel') or 0), int(r.get('InventoryType') or 0)]
    for pre in PRE:
        if nm.startswith(pre):
            pats.setdefault(nm[len(pre):].strip(), []).append([i, int(r.get('RequiredSkillRank') or 0), int(r.get('BuyPrice') or 0)])
for v in P.values():
    for rec in v:
        pp = pats.get(rec['n'])
        if pp: rec['p'] = sorted(pp, key=lambda x: x[1])[0]
# In-game corrections (data/prof_overrides.json): reagent counts by item id, and crafting stations like a Tanning Rack
try: OV = json.load(open('data/prof_overrides.json'))
except FileNotFoundError: OV = {}
for v in P.values():
    for rec in v:
        o = OV.get(rec['n'])
        if not o: continue
        for iid, n in o.get('r', {}).items():
            for rr in rec['r']:
                if str(rr[0]) == iid: rr[1] = n
        if o.get('tool'): rec['tool'] = o['tool']
for v in P.values(): v.sort(key=lambda x: (x['c'][0], x['n']))
json.dump({'build': B, 'p': P, 'items': items}, open('data/prof_db.json', 'w'), separators=(',', ':'))
print(B, {k: len(v) for k, v in P.items()}, len(items))
