"""Build preview-{class}-60.html: the class guide (preview-{class}.html, levels 10-39) with levels 40-60 added.
Usage: python3 tools/d60/build_class60.py mage [warrior ...]   Rebuild after any change to preview-{class}.html."""
import json, os, re, sys
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))) + '/'
sys.path.insert(0, R + 'tools/v2'); sys.path.insert(0, R + 'tools/d60')
from lit import get, put
from plan60 import pool, picks, tup, J, score, bop, HORDE, SPEC
from build_items import norm
from talents60 import extend
import classes60 as K, rot60
WHU = 'https://www.wowhead.com/forever/item=%s'
OUT = {int(k): v for k, v in J('tools/d60/out.json')['i'].items()}; WH = {int(k): v for k, v in J('tools/d60/wh.json').items()}; PI = J('data/prof_items.json')
GS = {'head': 'Head', 'neck': 'Neck', 'shoulder': 'Shoulder', 'back': 'Back', 'chest': 'Chest', 'wrist': 'Wrist', 'hand': 'Hands', 'waist': 'Waist', 'leg': 'Legs', 'foot': 'Feet', 'leftFinger': 'Rings', 'rightFinger': 'Rings', 'weapon': 'Weapon', 'offhand': 'Off hand', 'ranged': 'Ranged'}
BOLT = {'Robe': 'Chest', 'Finger': 'Rings', 'Two-Hand': 'Weapon', 'One-Hand': 'Weapon', 'Main Hand': 'Weapon', 'Ranged Right': 'Ranged', 'Off Hand': 'Off hand', 'Held In Off-hand': 'Off hand'}
def full(i, P):
    x = P[i]['it'] if i in P else None; f = dict(OUT.get(i) or PI.get(str(i)) or {}); w = WH.get(i)
    if w and w.get('n'): f.update({k: v for k, v in w.items() if v not in (None, '')}); f['stats'], f['spells'] = w.get('stats') or [], w.get('spells') or []
    if x and not f: f = dict(x)
    return norm(f) if f.get('n') else None
def build(c):
    s = open(R + 'preview-%s.html' % c).read(); CLS = c.capitalize(); out = R + 'preview-%s-60.html' % c
    def sub(a, b, n=1):
        nonlocal s
        assert a in s, (c, a[:90]); s = s.replace(a, b, n) if n else s.replace(a, b)
    # talents and rotations
    TAL = get(s, 'TAL')
    if c in K.GID:
        ext, have = extend(c, K.GID[c], TAL, K.BASE[c], K.KEY[c]); TAL = TAL + [[a, n, k, t, K.TALK.get(n, d)] for a, n, k, t, d in ext]; s = put(s, 'TAL', TAL)
        assert not [n for _, n, _, _, _ in ext if n not in K.TALK], ext
    if c in rot60.ROT: s = put(s, 'ROT', get(s, 'ROT') + rot60.ROT[c])
    s = s.replace('every new point goes into', 'new points go into').replace("new points go into Frost, following", "new points go into Frost first, following")
    if c == 'paladin':  # her play style (keep the Retribution points) has its own talent list; the full Protection choice keeps the old rotation text
        i = s.index('window.HOWPLAY=') + 15; H, n = json.JSONDecoder().raw_decode(s[i:]); rot_full = get(s, 'ROT')
        H['tal']['protkeep'] = TAL; H['rot']['prot'] = {'rows': rot_full}
        src = 'Whiter\'s Protection Paladin leveling guide (Mobalytics)'; u = s[s.index('"u": "', s.index('const TPLAN=')) + 6:]; u = u[:u.index('"')]
        pts = {x: sum(r[2] for r in TAL if r[3] == x) for x in ('Holy', 'Protection', 'Retribution')}
        H['tplan']['protkeep'] = {'src': {'n': src, 'u': u, 'd': 'Changed to keep the 15 Retribution points you already have: %d Holy / %d Protection / %d Retribution at 60' % tuple(pts.values())}}
        s = s[:i] + json.dumps(H, ensure_ascii=False) + s[i + n:]
        s = put(s, 'ROT', rot_full[:-2] + rot60.PALADIN)
    # count Forever's '1.0%' lines; casters only count spell hit and crit
    a, b = r"else if(m=s.match(/critical strike by (\d+)%/i))add('Crit%',+m[1]);", r"else if(m=s.match(/chance to hit by (\d+(?:\.\d+)?)%/i))add('Hit%',+m[1]);"
    if c in K.CASTER: sub(a, r"else if(m=s.match(/critical strike with spells by (\d+(?:\.\d+)?)%/i))add('Crit%',+m[1]);"); sub(b, r"else if(m=s.match(/chance to hit with spells by (\d+(?:\.\d+)?)%/i))add('Hit%',+m[1]);")
    else: sub(a, r"else if(m=s.match(/chance to get a critical strike(?: with (?!spells)[a-z ]+)? by (\d+(?:\.\d+)?)%/i))add('Crit%',+m[1]);"); sub(b, r"else if(m=s.match(/chance to hit(?: with (?!spells)[a-z ]+)? by (\d+(?:\.\d+)?)%/i))add('Hit%',+m[1]);")
    open(out, 'w').write(s)   # the scorer reads weights and talents from the page itself
    # gear
    def usable(x):
        sl, t = x.get('slot'), x.get('type')
        if sl in ('Head', 'Shoulder', 'Chest', 'Robe', 'Wrist', 'Hands', 'Waist', 'Legs', 'Feet'): return t in K.ARMOR[c]
        if sl in ('Neck', 'Finger', 'Back', 'Trinket'): return True
        return t in K.WEAP[c].get(sl, ())
    I, ENH, A = get(s, 'I'), get(s, 'ENH'), get(s, 'ARM')
    # Horde-only quest rewards that slipped into the 10-39 plan
    CR = {**J('data/gear_alt.json')['c'], **J('data/l60-next/gear_alt.json')['c']}
    # and crafts that bind when picked up, from a profession this character doesn't have: nobody can hand those over
    nogo = {int(i) for i in I if i.isdigit() and i in CR and CR[i][0] != K.OWN[c] and bop(int(i))}
    bad = (set(HORDE) | nogo) - {int(g[8]) for g in (A.get('gear') or {}).values() if len(g) > 8 and str(g[8]).isdigit()}
    gone = [I[str(i)][0] for i in bad if str(i) in I]
    if nogo: print(c, 'only the crafter can wear:', sorted(gone))
    SKILL = {x['n']: x['cur'] for x in get(s, 'PROF')}
    STEPS0 = [dict(x, rows=[r for r in x['rows'] if r[1] not in bad and str(r[1]) not in set(map(str, bad))]) for x in get(s, 'STEPS')]
    for x in STEPS0:
        for r in x['rows']:
            for n_ in gone:
                if len(r) > 2 and n_ in r[2]:
                    t_ = re.sub(r"(?:Better than|Skip if you have|Only if you can't get) the %s(?:\. |\.?$)" % re.escape(n_), '', r[2]); t_ = K.RETEXT.get(str(r[1]), t_) if n_ in t_ else t_
                    r[2] = t_.strip()
                    if n_ in r[2]: print("LEFT", c, r[1], I[str(r[1])][0], "|", r[2], "||", n_)
    for i in bad: I.pop(str(i), None)
    for b in (ENH if ENH and 'rows' in ENH[0] else [{'rows': ENH}]):
        for r_ in b['rows']:
            for k in 'dqcw':
                if r_.get(k): r_[k] = [i for i in r_[k] if i not in bad]
    DG0 = get(s, 'DG')
    for d in DG0:
        for r_ in d['rows']:
            for k in 'eh':
                if r_.get(k): r_[k] = [i for i in r_[k] if i not in bad]
        d['rows'] = [r_ for r_ in d['rows'] if r_.get('e') or r_.get('h')]
    drop = set(map(int, J('data/l60-next/gear_alt.json')['drop']))
    P = pool(CLS, usable, drop | {18282, 18283, 19043, 18951, 13209} | K.SKIP.get(c, set()), own=K.OWN[c], role=K.ROLE.get(c))
    flat = not (ENH and 'rows' in ENH[0]); rows0 = ENH if flat else [r for b in ENH for r in b['rows']]
    worn, seen = [], set()
    for r in rows0:
        for k in 'dqcw':
            for i in r.get(k) or []:
                t = I.get(str(i)); sl = {'Ring': 'Rings', 'Off-hand': 'Off hand'}.get(r['s'], r['s'])
                if t and i not in seen: seen.add(i); worn.append((sl, t[:8]))
    for k, g in (A.get('gear') or {}).items():
        if k in GS: worn.append(('Shield' if g[3] == 'Shield' else GS[k], g[:8]))
    js = ['node', R + 'tools/d60/score_page.js', out]
    import plan60; plan60.score = lambda _, e: json.loads(__import__('subprocess').run(js, input=json.dumps(e), capture_output=True, text=True, check=True).stdout)
    order = [x for x in K.SLOTS if x in {e['slot'] for e in P.values()}]
    G = picks(P, None, worn, [(a, a + 1) for a in range(40, 60, 2)], order=order)
    SRC, PL = get(s, 'SRC'), get(s, 'PL'); NEW, E2 = {}, {}
    for i in bad: SRC.pop(str(i), None); PL.pop(str(i), None)
    def need(i, src, lv):
        x = full(i, P)
        if not x: print(c, 'NO DATA', i, src); return False
        NEW[str(i)] = tup(x, x.get('rl') or 0) + [WHU % i]; I[str(i)] = NEW[str(i)]; SRC.setdefault(str(i), src)
        if lv and lv > (x.get('rl') or 0): PL.setdefault(str(i), lv)
        return True
    def enh(sl, k, i): r = E2.setdefault(sl, {}); i in r.get(k, []) or r.setdefault(k, []).append(i)
    def craft(e, i):
        """Craft line: who can make it, from what skill, which specialization, and where the recipe comes from."""
        own = e['prof'] == K.OWN[c]; sp = SPEC.get(i); t = '%s %d' % (e['prof'], e['learn']); mine = K.SPEC.get(c)
        if own and not (sp and mine and sp[1] in (1, 3) and mine not in sp[0]):
            t += '. ' + ('You can make this yourself' if e['learn'] <= SKILL.get(e['prof'], 0) else 'You can make this yourself once you reach %d' % e['learn'])
            if e.get('pt'): t += ' · recipe: ' + e['pt'][0].lower() + e['pt'][1:]
            if bop(i): t += ' · only you can wear it'
        else: t += '. ' + ('Not your specialization, so check the Auction House' if own else 'Ask %s, or check the Auction House' % K.CRAFTER[e['prof']])
        if sp: t += ' · ' + {1: 'needs %s', 2: 'needed a %s specialization in the original game. Not confirmed for WoW Forever', 3: 'probably needs %s, going by its name'}[sp[1]] % sp[0].replace(' (Blacksmithing)', '')
        return t
    cat = lambda sl: K.CAT[c].get(sl, 'Gear')
    STEPS, listed = [], set(); any_ = [x for x in STEPS0 if x['lv'] == 'Any']; old = [x for x in STEPS0 if x['lv'] != 'Any']
    nl, nz, nd = K.NOW[c]; pn = get(s, 'PLAN')
    if not nl <= A['level'] <= nl + 3: print(c, 'UPDATE K.NOW: level is', A['level'])
    pn['zones'], pn['next'] = nz, nd; s = put(s, 'PLAN', pn)
    lvn = A['level']; at = max([int(x['lv']) for x in old if int(x['lv']) <= lvn], default=0)
    old = [x for x in old if int(x['lv']) >= at]   # steps start at the character's level now
    # an item belongs in the step where you can wear it, not a few levels before
    LV = [int(x['lv']) for x in old] + [40]
    for n, x in enumerate(old):
        top = LV[n + 1] - 1; keep = []
        for r_ in x['rows']:
            t_ = I.get(str(r_[1])) or []; rl = t_[7] if len(t_) > 7 and str(r_[1]).isdigit() and isinstance(t_[7], int) else 0
            if rl > max(top, LV[n] + 1):
                to = next((y for m, y in enumerate(old) if m > n and LV[m + 1] - 1 >= rl), None)
                if to: to['rows'].insert(0, r_); print(c, 'moved', t_[0], 'from', x['lv'], 'to', to['lv']); continue
            if rl > LV[n] + 1 and not re.search(r'wear (it|this) at|\bat %d\b|\(%d\)|level %d' % (rl, rl, rl), r_[2] if len(r_) > 2 else ''): r_ = r_[:2] + [(r_[2] if len(r_) > 2 else '').rstrip('. ') + '. Wear it at %d' % rl]
            keep.append(r_)
        x['rows'] = keep
    old = [x for x in old if x['rows']]
    for x in old: x['t'] = x['t'].replace('Ice Block, the Sacrificial Sword and', 'Ice Block and').replace('Starfire and new leather', 'Starfire and new gear')
    for x in old: x['t'] = re.sub(r'^Right now: (.)', lambda m: 'Level %s: ' % x['lv'] + m.group(1), x['t'])
    best = {}
    for b in G:
        rows = []
        for sl, kind, i, lv, txt, v, base in b['rows']:
            if i in listed: continue
            e = next(x for x in P[i]['src'] if x['txt'] == txt)
            if kind == 'c': txt = craft(e, i)
            if not need(i, txt, lv): continue
            listed.add(i); enh(sl, kind, i); rep = best.get(sl)
            rows.append([cat(sl), i, txt + ('. Replaces %s' % rep if rep else '')])
            if kind in 'qd': best[sl] = NEW[str(i)][0]
        if rows: STEPS.append({'lv': str(b['lv'][0]), 't': K.TITLE[b['lv'][0]], 'rows': rows})
    if c == 'hunter': PRE = [(int(i), sl, k, t) for i, (sl, k, t) in J('tools/d60/chad_pre.json').items()]
    else: PRE = [(i, None, None, t) for i, t in K.PRE[c].items()]
    pr = []
    for i, sl, k, t in PRE:
        x = full(i, P)
        if not x: print(c, 'NO DATA', i, t); continue
        sl = sl or ('Shield' if x.get('type') == 'Shield' else BOLT.get(x['slot'], x['slot']))
        if i in P and not re.search('Reputation|Sold by|Set 2|tickets', t):   # our own source line is newer than the list's
            d_ = [x_ for x_ in P[i]['src'] if x_['kind'] == 'd'] if 'satyrs' not in t else []; boe = 'Binds when equipped' in t
            if d_ and t and d_[0]['txt'].split(' (')[0] not in t: print(c, 'PRE text', I.get(str(i), [x['n']])[0], '|', t, '->', d_[0]['txt']); t = d_[0]['txt'] + ('. Binds when equipped, so check the Auction House too' if boe else '')
        if t and SPEC.get(i) and not re.search('needs|needed|specializ', t): t = t.rstrip('. ') + ' · ' + {1: 'needs ', 2: 'needed in the original game: ', 3: 'probably needs '}[SPEC[i][1]] + SPEC[i][0].replace(' (Blacksmithing)', '')
        if not t:
            if i not in P: print(c, 'NO SOURCE', i, x['n']); continue
            e = P[i]['src'][0]; k = e['kind']; t = craft(e, i) if k == 'c' else e['txt']
        k = k or ('q' if any(w in t for w in ('quest', 'Reputation', 'Sold by', 'tickets')) else 'w' if 'World drop' in t or 'trash' in t else 'c' if t.startswith('Blacksmithing') else 'd')
        if need(i, t, 60 if k == 'q' and i not in P else 0): pr.append((K.SLOTS.index(sl) if sl in K.SLOTS else 99, [cat(sl), i, t])); enh(sl, k, i)
    pr = [r for _, r in sorted(pr, key=lambda r: r[0])]
    STEPS.append({'lv': '60', 't': K.TITLE[60], 'rows': pr})
    if flat or len(ENH) == 1:
        L = ENH if flat else ENH[0]['rows']
        for sl, r in E2.items():
            q = next((x for x in L if {'Ring': 'Rings', 'Off-hand': 'Off hand'}.get(x['s'], x['s']) == sl), None)
            if q is None: L.append({'s': sl, **r})
            else:
                for k, v in r.items(): q[k] = (q.get(k) or []) + [i for i in v if i not in (q.get(k) or [])]
    else: ENH.append({'t': 'Wear at 40–60', 'd': '', 'rows': [{'s': sl, **E2[sl]} for sl in K.SLOTS if sl in E2]})
    # by dungeon
    DG = DG0; L0, L1 = J('data/dungeon_loot.json')['d'], J('data/l60-next/dungeon_loot.json')['d']; LL = {**L0, **L1}; used = {int(i) for i in NEW}
    two = c not in ('shaman', 'paladin'); wp = lambda i: two and cat(('Shield' if I[str(i)][3] == 'Shield' else BOLT.get(I[str(i)][2], I[str(i)][2]))) != 'Gear' and (c != 'hunter' or I[str(i)][2].startswith('Ranged'))
    for d in [x for x in J('data/dungeon_guides.json')['d'] if x['k'] == 'ulda'] + J('data/l60-next/dungeon_guides.json')['d']:
        rows = []
        def row(b, ids):
            if ids: rows.append({'b': b, 'e': [i for i in ids if not wp(i)], **({'h': [i for i in ids if wp(i)]} if two or any(wp(i) for i in ids) else {})})
        for b in LL[d['k']]: row(b['n'] + (' (rare)' if b['rare'] else ''), [i for i in b['loot'] + [x_ for x_ in b.get('shared') or [] if d['k'] == 'scholo'] if i in used])
        for q in d['quests']: row('Quest: ' + q['n'], [i for i in used if i in P and any(x.get('qid') == q['id'] for x in P[i]['src'])])
        if rows: DG.append({'t': d['n'], 'lv': '%d–%d%s · %s' % (*d['lv'], ' · new in WoW Forever' if d['forever'] else '', d['entrance'][0]['zn']), 'rows': rows})
    s = put(s, 'I', I); s = put(s, 'SRC', SRC); s = put(s, 'PL', PL); s = put(s, 'ENH', ENH); s = put(s, 'DG', DG); s = put(s, 'STEPS', old + STEPS + any_)
    # professions
    PR = get(s, 'PROF'); F = get(s, 'FARM')
    for p in PR:
        if p['n'] == 'Enchanting': p['gath'][-1:] = J('tools/d60/chad_extra.json')['prof']['ench_gath']
        elif p['n'] in rot60.GATH:
            if p['n'] == 'Engineering': p['gath'][-1] = ['200-215', 'Unstable Trigger ×21', '', '1 Mithril Bar + 1 Mageweave Cloth + 1 Solid Blasting Powder each']
            if p['n'] == 'Herbalism' and not p['gath'][-1][0].endswith('230'): p['gath'].append(['205-230', 'Purple Lotus, Firebloom', 'Artisan at 200: Flora Silverwind, Booty Bay.', 'Tanaris, Searing Gorge'])
            p['gath'] += rot60.GATH[p['n']]
        if p['n'] in rot60.FARM and p['n'] in F: F[p['n']]['rows'] += rot60.FARM[p['n']]
    s = put(s, 'PROF', PR); s = put(s, 'FARM', F)
    # page text and scripts
    s = s.replace('10–39', '10–60'); s = re.sub(r'(?m)^const fix39=root=>.*$', 'const fix39=()=>{};', s)
    if '// Talents tab: the shared talent widget' in s:  # Shaman and Paladin relabel talent points to 39
        a = s.index('// Talents tab: the shared talent widget'); s = s[:a] + s[s.index('const render=k=>{', a):]
    assert 'by 39' not in s, c
    if 'Levels ${b*10}–${b*10+9} <span' in s: sub('Levels ${b*10}–${b*10+9} <span', '${b===6?"Level 60":`Levels ${b*10}–${b*10+9}`} <span')
    s = s.replace('checked Dec', 'checked Dec', 1)
    i = s.rindex('<footer'); s = s[:i] + re.sub(r'\n?</footer>', " Levels 40–60: dungeon drops, quests and crafts from Blizzard's and Wowhead's WoW Forever item data and Questie; pre-raid gear from %s gear lists (Dec 24, 2026).\n</footer>" % K.PRE_SRC[c], s[i:], count=1)
    for old_, new in (('quests-next', '<script src="lvl60-next.js?v=4"></script>\n<script src="quests-next.js?v=12"></script>'), ('skills', '<script src="skills-next.js?v=2"></script>'), ('dungeon-gp-next', '<script src="dungeon-gp-next.js?v=45"></script>')):
        s, n = re.subn(r'<script src="(?:https://zedward88\.github\.io/Wow-Character-Guides/)?%s\.js\?v=\w+"></script>' % old_, new, s, count=1); assert n == 1, (c, old_)
    s = re.sub(r'(?:https://zedward88\.github\.io/Wow-Character-Guides/)?talents(?:-next)?\.js(?:\?v=\w+)?"', 'talents-next.js?v=3"', s, count=1)
    s = s.replace('trainers-next.js?v=1', 'trainers-next.js?v=2')
    sub("DG.map(dtable).join('')", "DG.map(dtable).join('')+`<div id=\"dgrest\" data-key=\"%s\" data-have=\"${DG.map(d=>d.t).join('|').replace(/\"/g,'&quot;')}\"></div>`" % c)
    assert s.index('lvl60-next.js') < min(s.index(x) for x in ('quests-next.js', 'dungeon-gp-next.js', 'zone-next.js', 'skills-next.js'))
    open(out, 'w').write(s); print(c, {x['lv']: len(x['rows']) for x in STEPS}, 'dungeons', len(DG), 'items', len(I))
if __name__ == '__main__':
    for c in sys.argv[1:] or ['shaman', 'paladin', 'hunter', 'mage', 'warrior', 'druid']: build(c)
