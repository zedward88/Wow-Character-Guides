"""Build preview-farmer-chadwick.html (gear from the character's level to 60, general info 1-60) from preview-hunter.html.
Usage: python3 tools/d60/build_chadwick.py <armory json from tools/armory_extract.js> <gear-weights scorer js>"""
import json, os, re, subprocess, sys
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))) + '/'
sys.path.insert(0, R + 'tools/v2'); sys.path.insert(0, R + 'tools/d60')
from lit import get, put, span
from plan60 import pool, picks, tup, J, QN, SLOT, SPEC, bop
AJ, JS = sys.argv[1], sys.argv[2]
A = json.load(open(AJ)); s = open(R + 'preview-hunter.html').read(); mage = open(R + 'preview-mage.html').read(); sham = open(R + 'preview-shaman.html').read()
WHU = 'https://www.wowhead.com/forever/item=%s'
def sub(a, b, n=1):
    global s
    assert a in s, a[:80]; s = s.replace(a, b) if n == 0 else s.replace(a, b, n)
# ---------- gear
def usable(x):
    t, sl = x.get('type'), x.get('slot')
    if sl in ('Head', 'Shoulder', 'Chest', 'Robe', 'Wrist', 'Hands', 'Waist', 'Legs', 'Feet'): return t in ('Mail', 'Leather')
    if sl in ('Neck', 'Finger', 'Back', 'Trinket'): return True
    if sl in ('Ranged', 'Ranged Right'): return t in ('Bow', 'Gun', 'Crossbow')
    return sl == 'Two-Hand' and t in ('Axe', 'Sword', 'Polearm', 'Staff')
GS = {'head': 'Head', 'neck': 'Neck', 'shoulder': 'Shoulder', 'back': 'Back', 'chest': 'Chest', 'wrist': 'Wrist', 'hand': 'Hands', 'waist': 'Waist', 'leg': 'Legs', 'foot': 'Feet', 'leftFinger': 'Rings', 'rightFinger': 'Rings', 'weapon': 'Weapon', 'ranged': 'Ranged'}
worn = [(GS[k], g[:8]) for k, g in A['gear'].items() if k in GS]
own = {int(g[8]) for g in A['gear'].values()}
drop = set(map(int, J('data/l60-next/gear_alt.json')['drop'])); RAIDMAT = {18282, 18283, 19043}
SKIP = own | drop | RAIDMAT | {18951, 276337, 11815, 13209}
P = pool('Hunter', usable, SKIP, own='Enchanting', role='melee')
LV = A['level']  # gear and level advice runs from this level to 60; everything else covers every level
BR = [(LV, LV | 1)] + [(b, b + 1) for b in range((LV | 1) + 1, 60, 2)]
worn = [w for w in worn if w[1][0] != 'Carrot on a Stick']  # riding only
G = picks(P, JS, worn, BR)
WH = {int(k): v for k, v in J('tools/d60/wh.json').items()}; OUT = {int(k): v for k, v in J('tools/d60/out.json')['i'].items()}
# Pre-raid gear at 60: Warcraft Tavern's WoW Forever ranged hunter pre-raid list (Alliance picks), checked against our item data. id: (slot, kind, source)
PRE = json.load(open(R + 'tools/d60/chad_pre.json'))
ITEMS, SRCT, PLV = {}, {}, {}
def item(i):
    from build_items import norm
    x = P[i]['it'] if i in P else None
    full = dict(OUT.get(i) or {}); w = WH.get(i)
    if w and w.get('n'): full.update({k: v for k, v in w.items() if v not in (None, '')}); full['stats'] = w.get('stats') or []; full['spells'] = w.get('spells') or []
    if x and not full: full = dict(x)
    if not full.get('n'): return None
    return norm(full)
def need(i, src, lv):
    x = item(i)
    if not x: print('NO DATA', i, src); return False
    ITEMS[str(i)] = tup(x, x.get('rl') or 0) + [WHU % i]; SRCT.setdefault(str(i), src)
    if lv and lv > (x.get('rl') or 0): PLV.setdefault(str(i), lv)
    return True
TITLE = {46: "Levels 46–47: Maraudon and Zul'Farrak", 48: 'Levels 48–49: a better gun', 50: "Levels 50–51: Un'Goro and the Sunken Temple", 52: 'Levels 52–53: Blackrock Depths', 54: 'Levels 54–55: Winterspring and the Plaguelands', 56: 'Levels 56–57: getting ready for 60', 58: 'Levels 58–59: the last dungeons', 60: 'Level 60: gear to start raiding'}
TITLE[LV] = 'Right now: the best upgrades you can get'
nameof = lambda i: ITEMS[str(i)][0]
WORNN = {}
for sl, t in worn: WORNN.setdefault(sl, []).append(t[0])
STEPS, ENH, listed = [], {}, set()
cur = {k: list(v) for k, v in WORNN.items()}
def enh(sl, k, i): r = ENH.setdefault(sl, {}); (r.setdefault(k, []).append(i) if i not in r.get(k, []) else None)
for b in G:
    rows = []
    for sl, kind, i, lv, txt, v, base in b['rows']:
        e = next(x for x in P[i]['src'] if x['txt'] == txt)
        if kind == 'c': txt = '%s %d. Ask %s or check the Auction House' % (e['prof'], e['learn'], {'Leatherworking': 'a leatherworker', 'Blacksmithing': 'a blacksmith', 'Engineering': 'an engineer', 'Tailoring': 'a tailor'}[e['prof']])
        if kind == 'c' and i in SPEC: txt += ' · ' + {1: 'needs %s', 2: 'needed a %s specialization in the original game. Not confirmed for WoW Forever', 3: 'probably needs %s, going by its name'}[SPEC[i][1]] % SPEC[i][0].replace(' (Blacksmithing)', '')
        if i in listed: continue
        if not need(i, txt, lv): continue
        w_ = max(ITEMS[str(i)][7] or 0, PLV.get(str(i), 0))
        if w_ > b['lv'][0]: txt += '. Wear it at %d' % w_
        listed.add(i); enh(sl, kind, i); rep = cur.get(sl) or []
        if sl == 'Trinket' and len(rep) < 2: note = 'Fills an empty trinket slot'
        elif rep: note = 'Replaces %s' % rep[-1 if sl in ('Rings', 'Trinket') else 0]
        else: note = 'Fills an empty slot'
        rows.append([{'Ranged': 'Ranged', 'Weapon': 'Melee'}.get(sl, 'Gear'), i, '%s. %s' % (txt, note)])
        if kind in 'qd' and not (kind == 'q' and any(r[0] == sl and r[1] == 'd' for r in b['rows'])):
            cur[sl] = ([nameof(i)] + rep)[:2] if sl in ('Rings', 'Trinket') else [nameof(i)]
    STEPS.append({'lv': str(b['lv'][0]), 't': TITLE[b['lv'][0]], 'rows': rows})
pr = []
for i, (sl, kind, txt) in PRE.items():
    n_ = int(i)
    if n_ in P and not re.search('Reputation|Sold by|Set 2|satyrs|World drop', txt):   # our own source line is newer than the list's
        k_ = next((x for x in P[n_]['src'] if x['kind'] == kind), None)
        if k_ is None: print('PRE kind', i, kind, txt, '->', [x['txt'] for x in P[n_]['src']])
        elif kind in 'dq' and k_['txt'].split(' (')[0] not in txt: print('PRE text', txt, '->', k_['txt']); txt = k_['txt'] + ('. ' + txt.split('. ', 1)[1] if '. ' in txt else '')
    elif n_ not in P and kind != 'w' and not re.search('Reputation|Sold by|Set 2', txt): print('PRE not in our data', i, txt)
    if kind == 'c' and n_ in SPEC: txt = txt.rstrip('. ') + ' · ' + ('needs ' if SPEC[n_][1] == 1 else 'probably needs ') + SPEC[n_][0]
    if need(int(i), txt.split('. ')[0], 60 if kind in 'qc' or 'Exalted' in txt else 0): pr.append([{'Ranged': 'Ranged', 'Weapon': 'Melee'}.get(sl, 'Gear'), int(i), txt]); enh(sl, kind, int(i))
STEPS.append({'lv': '60', 't': TITLE[60], 'rows': pr})
# ---------- extra steps and the little cards they use
X = json.load(open(R + 'tools/d60/chad_extra.json'))
for k, v in X['cards'].items(): ITEMS[k] = v
OI = get(s, 'I')
for k in ('feed', 'hawk', '6290', '6529'): ITEMS[k] = OI[k]
for st in STEPS: st['rows'] += X['steps'].get(st['lv'], [])
for st in STEPS:
    for r in st['rows']: assert str(r[1]) in ITEMS, r
SO = ['Ranged', 'Head', 'Neck', 'Shoulder', 'Back', 'Chest', 'Wrist', 'Hands', 'Waist', 'Legs', 'Feet', 'Rings', 'Trinket', 'Weapon']
ENHL = [{'t': '', 'd': '', 'rows': [{'s': sl, **ENH[sl]} for sl in SO if sl in ENH]}]
# ---------- by dungeon
DG = []; L0, L1 = J('data/dungeon_loot.json')['d'], J('data/l60-next/dungeon_loot.json')['d']
GD = [x for x in J('data/dungeon_guides.json')['d'] + J('data/l60-next/dungeon_guides.json')['d'] if x['lv'][1] >= LV]
used = set(map(int, ITEMS.keys() & {str(i) for i in P} | {i for i in PRE}))
lr = lambda i: ITEMS[str(i)][2].startswith('Ranged')
for d in GD:
    rows = []
    for b in {**L0, **L1}[d['k']]:
        ids = [i for i in b['loot'] + (b.get('shared') or [] if d['k'] == 'scholo' else []) if i in used]
        if ids: rows.append({'b': b['n'] + (' (rare)' if b['rare'] else ''), 'e': [i for i in ids if not lr(i)], 'h': [i for i in ids if lr(i)]})
    for q in d['quests']:
        ids = [i for i in used if i in P and any(x.get('qid') == q['id'] for x in P[i]['src'])]
        if ids: rows.append({'b': 'Quest: ' + q['n'], 'e': [i for i in ids if not lr(i)], 'h': [i for i in ids if lr(i)]})
    if rows: DG.append({'t': d['n'], 'lv': '%d–%d%s%s' % (*d['lv'], ' · new in WoW Forever' if d['forever'] else '', ' · ' + d['entrance'][0]['zn']), 'rows': rows})
# ---------- write the constants
I = {}
I.update(ITEMS)
for g in A['gear'].values(): I.setdefault(str(g[8]), g[:8] + [WHU % g[8]])
s = put(s, 'I', I); s = put(s, 'SRC', SRCT); s = put(s, 'PL', PLV); s = put(s, 'ENH', ENHL); s = put(s, 'DG', DG); s = put(s, 'STEPS', STEPS)
s = put(s, 'PLAN', X['plan']); s = put(s, 'ROT', X['rot']); s = put(s, 'TAL', X['tal'])
s = put(s, 'CATS', X['cats']); s = put(s, 'GROUPS', X['groups']); s = put(s, 'CRATE_MINE', X['crate_mine'])
s = re.sub(r'const CRATE_NOTE="[^"]*"', lambda m: 'const CRATE_NOTE=' + json.dumps(X['crate_note'], ensure_ascii=False), s, count=1)
s = re.sub(r'const OWN=new Set\(\[.*?\]\)', 'const OWN=new Set([])', s, count=1)
PH = {p['n']: p for p in get(s, 'PROF')}
sk = next(p for p in get(sham, 'PROF') if p['n'] == 'Skinning'); en = next(p for p in get(mage, 'PROF') if p['n'] == 'Enchanting')
SKL = {x[0]: x[2] for x in A['armx']['prof']['p'] + A['armx']['prof']['s']}
sk.update(cur=SKL['Skinning'], cap=300, note=X['prof']['skin']); en.update(cur=SKL['Enchanting'], cap=300, note=X['prof']['ench']); en['gath'] = [g for g in en['gath'] if int(g[0].split('-')[0]) < 200] + X['prof']['ench_gath']
ck, fa, fi = PH['Cooking'], PH['First Aid'], PH['Fishing']; ck.update(cur=20, cap=75); fa.update(cur=225, cap=225); fi.update(cur=22, cap=75, note=X['prof']['fish'])
s = put(s, 'PROF', [sk, en, ck, fa, fi])
F = get(s, 'FARM'); F = {k: v for k, v in F.items() if k in ('Cooking', 'First Aid', 'Fishing')}; FS = get(sham, 'FARM')['Skinning']; FE = get(mage, 'FARM')['Enchanting']
FS['rows'][-1:] = X['prof']['skin_farm']; FE['rows'].append(X['prof']['ench_farm']); FE['how'] = X['prof']['ench_how']; F.update({'Skinning': FS, 'Enchanting': FE}); s = put(s, 'FARM', F)
# weights: Attack Power counts for bows and guns too; Careful Aim (level 48-52) turns Intellect into Attack Power
g = get(s, 'GW'); g['Attack Power'] = 0.5; s = put(s, 'GW', g)
sub('"stronger Aspects"]]', '"stronger Aspects"],["Careful Aim",{"Intellect":["+",0.5]},"Careful Aim turns Intellect into Attack Power"]]')
# Forever tooltips write '1.0%' and 'with ranged weapons': count those lines too
sub(r"""else if(m=s.match(/critical strike by (\d+)%/i))add('Crit%',+m[1]);""", r"""else if(m=s.match(/chance to get a critical strike(?: with (?!spells)[a-z ]+)? by (\d+(?:\.\d+)?)%/i))add('Crit%',+m[1]);""")
sub(r"""else if(m=s.match(/chance to hit by (\d+(?:\.\d+)?)%/i))add('Hit%',+m[1]);""", r"""else if(m=s.match(/chance to hit(?: with (?!spells)[a-z ]+)? by (\d+(?:\.\d+)?)%/i))add('Hit%',+m[1]);""")
# ---------- page text
sub('<title>Beast Mastery Hunter Gear 10–39</title>', '<title>Farmer Chadwick: Beast Mastery Hunter Guide to 60</title>')
sub('<h1>Beast Mastery Hunter gear, levels 10–39</h1>', '<h1>Beast Mastery Hunter guide to level 60</h1>')
s = re.sub(r'<p class="lead">.*?</p>', lambda m: '<div class="first60"><b>%s</b> %s</div>\n    <p class="lead">%s</p>' % (X['first'][0], X['first'][1], X['lead']), s, count=1, flags=re.S)
sub('</style>', '.first60{margin:12px 0 4px;padding:11px 14px;border:2px solid #f0c25a;border-radius:10px;background:#fff6dc;color:#3a2a00;font-size:15px;line-height:1.45;max-width:70ch}\n</style>')
s = re.sub(r'<div class="keys">.*?</div>\s*</div>\s*</div>\s*</div></header>', lambda m: '<div class="keys">\n' + ''.join('      <div>%s</div>\n' % k for k in X['keys']) + '    </div>\n  </div>\n</div></header>', s, count=1, flags=re.S)
s = re.sub(r'<footer class="band">.*?</footer>', lambda m: '<footer class="band">\n  %s\n</footer>' % X['footer'], s, count=1, flags=re.S)
i = s.index('const pre={'); j = s.index('\npre.arm=', i); s = s[:i] + 'const pre=' + json.dumps(X['pre'], ensure_ascii=False) + ';' + s[j:]
i = s.index('const TPLAN={'); j = s.index('tal:TAL};', i) + 9; s = s[:i] + 'const TPLAN=' + json.dumps(X['tplan'], ensure_ascii=False)[:-1] + ',tal:TAL};' + s[j:]
s = re.sub(r"<div class=\"callout\"><b>You keep the 16 points you have</b>.*?</div></div>", lambda m: X['talnote'], s, count=1)
i = s.index('<section class="bracket"><div class="bh"><h2>Example: should you sell Iron Ore'); j = s.index('</section>', i) + 10; s = s[:i] + s[j:]
sub('TAGS={d:"Dungeon",q:"Quest",c:"Engineering"', 'TAGS={d:"Dungeon",q:"Quest",c:"Craft"')
sub('Quest, World drop or Engineering.', 'Quest, World drop or Craft.')
sub('extra ore and bars into gold', 'extra leather, dust and cloth into gold')
sub('Levels ${b*10}–${b*10+9} <span', '${b===6?"Level 60":`Levels ${b*10}–${b*10+9}`} <span')
i = s.index('const fix39=root=>{'); j = s.index('\nconst pick=', i); s = s[:i] + 'const fix39=()=>{};' + s[j:]
for a, b in (("'htab'", "'cw_tab'"), ("'hlvr'", "'cw_lvr'"), ("'hprof'", "'cw_prof'"), ("key:'h'}", "key:'cw'}"), ('key:"h"}', 'key:"cw"}'), ("key:'zhunter'", "key:'zcw'"), ("key:'hunter',gear", "key:'chadwick',gear")): sub(a, b, 0)
i = s.index('<script>window.HOWPLAY='); j = s.index('</script>', i); s = s[:i] + '<script>window.HOWPLAY=' + json.dumps(X['howplay'], ensure_ascii=False) + ';window.GROUPCRAFT=[];window.DGKEY="chadwick"' + s[j:]
s = re.sub(r'<script src="https://zedward88\.github\.io/Wow-Character-Guides/quests-next\.js\?v=\w+"></script>', '<script src="lvl60-next.js?v=4"></script>\n<script src="quests-next.js?v=12"></script>', s, count=1)
s = re.sub(r'<script src="https://zedward88\.github\.io/Wow-Character-Guides/skills\.js\?v=\d+"></script>', '<script src="skills-next.js?v=2"></script>', s, count=1)
s = re.sub(r'<script src="https://zedward88\.github\.io/Wow-Character-Guides/dungeon-gp-next\.js\?v=\w+"></script>', '<script src="dungeon-gp-next.js?v=45"></script>', s, count=1)
s = s.replace('trainers-next.js?v=1', 'trainers-next.js?v=2')
sub('https://zedward88.github.io/Wow-Character-Guides/talents.js', 'talents-next.js?v=3')
sub("DG.map(dtable).join('')", "DG.map(dtable).join('')+`<div id=\"dgrest\" data-key=\"chadwick\" data-have=\"${DG.map(d=>d.t).join('|').replace(/\"/g,'&quot;')}\"></div>`")
assert s.index('lvl60-next.js') < s.index('quests-next.js') and 'skills-next.js' in s
open(R + 'preview-farmer-chadwick.html', 'w').write(s)
subprocess.run([sys.executable, R + 'tools/refresh_armory.py', R + 'preview-farmer-chadwick.html', AJ, X['plan']['checked']], check=True)
print({x['lv']: len(x['rows']) for x in STEPS}, 'dungeons', len(DG), 'items', len(I))
