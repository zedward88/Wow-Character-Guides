"""Item stats as WoW Forever has them (Wowhead Forever tooltips, read slowly in a browser: 1 per second).
Build:  python3 tools/item_fix.py build tools/item_fix_lines.json   -> data/item_fix.json (only items whose stats differ
        from ours, or that we lack) + prints a diff report.
Pages:  python3 tools/item_fix.py pages page.html [...]   -> rewrites those items in each page's const I.
item_fix_lines.json: {id: [name, quality, [tooltip lines]]}"""
import json, re, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from wh_tooltip import parse, t4
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'v2'))
REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
norm = lambda xs: sorted(re.sub(r'\s+', ' ', str(x)).strip().rstrip('.') for x in (xs or []))
QN = {0: 'POOR', 1: 'COMMON', 2: 'UNCOMMON', 3: 'RARE', 4: 'EPIC'}

def entry(v):
    n, q, lines = v; o = parse(lines)
    return {'n': n, 'q': q, 'slot': o['slot'], 'type': o['type'], 't4': t4(o), 'armor': (', '.join(x for x in [('%d Armor' % o['armor']) if o['armor'] else '', ('%d Block' % o['block']) if o['block'] else ''] if x)) or None,
            'dmg': o['dmg'], 'spd': o['spd'], 'dps': o['dps'], 'stats': o['stats'], 'spells': [s for s in o['spells'] if s.startswith('Equip:') or s.startswith('Chance on hit:') or s.startswith('Use:')], 'rl': o['rl'], 'ilvl': o['ilvl']}

def build(src):
    raw = json.load(open(src)); F = {k: entry(v) for k, v in raw.items()}
    L = json.load(open(REPO + '/data/loot_items.json')); A = json.load(open(REPO + '/data/gear_alt.json'))
    out = {}; rep = []
    def cmp(where, id, stats, spells, armor, dps, nm=None):
        f = F.get(str(id))
        if not f or not f['n']: return
        if where.startswith('page:') and nm and nm != f['n']: return  # random-suffix item: keep the character's own stats
        a = (norm(stats), norm([s for s in (spells or []) if not s.startswith('Use:')]), re.sub(r'\s', '', armor or ''), (re.search(r'[\d.]+', dps or '') or [None])[0])
        b = (norm(f['stats']), norm([s for s in f['spells'] if not s.startswith('Use:')]), re.sub(r'\s', '', f['armor'] or ''), (re.search(r'[\d.]+', f['dps'] or '') or [None])[0])
        if a != b:
            out[str(id)] = f
            rep.append((where, id, f['n'], [x for x, y, k in zip(a, b, ('stats', 'spells', 'armor', 'dps')) if x != y and True]))
    for id, it in L.items():
        if it.get('slot') and it['slot'] != 'Non-equippable': cmp('loot', id, it.get('stats'), it.get('spells'), it.get('armor'), it.get('dps'))
    for id, c in A['c'].items(): cmp('craft', id, c[3].get('stats'), c[3].get('spells'), c[3].get('armor'), c[3].get('dps'))
    for id, it in A['qi'].items(): cmp('quest', id, it.get('stats'), it.get('spells'), it.get('armor'), it.get('dps'))
    from lit import get
    for g in ['shaman', 'paladin', 'hunter', 'mage', 'warrior', 'druid']:
        s = open(REPO + '/' + g + '.html').read(); I = get(s, 'I')
        for id, t in I.items():
            if not isinstance(t, list) or not str(id).isdigit(): continue
            arm = t[4] if t[4] and 'Damage' not in t[4] else ''; dps = (re.search(r'\(([\d.]+) damage per second\)', t[4] or '') or [None, None])[1]
            cmp('page:' + g, id, t[5], t[6], arm, '(%s)' % dps if dps else None, t[0])
    json.dump({'v': 1, 'src': 'Wowhead WoW Forever item tooltips (stats only), read one per second', 'items': out}, open(REPO + '/data/item_fix.json', 'w'), separators=(',', ':'))
    print('fixed items:', len(out), 'of', len(F))
    return rep

def pages(paths):
    from lit import span
    X = json.load(open(REPO + '/data/item_fix.json'))['items']
    for p in paths:
        s = open(p).read(); i, j = span(s, 'I'); txt = s[i:j]; n = 0
        for id, f in X.items():
            m = re.search(r'"%s":\[' % id, txt)
            if not m: continue
            k = m.end() - 1; d = 0; e = k; inq = False
            while e < len(txt):
                ch = txt[e]
                if inq:
                    if ch == '\\': e += 2; continue
                    if ch == '"': inq = False
                elif ch == '"': inq = True
                elif ch == '[': d += 1
                elif ch == ']':
                    d -= 1
                    if d == 0: break
                e += 1
            t = json.loads(txt[k:e + 1])
            if t[0] != f['n']: continue
            t4s = f['t4'] or t[4]
            nt = [t[0], t[1], t[2], t[3], t4s, f['stats'], [x for x in f['spells'] if not x.startswith('Use:')] or [x for x in t[6] if str(x).startswith('Use:')], t[7] or f['rl']] + t[8:]
            if nt != t: txt = txt[:k] + json.dumps(nt, ensure_ascii=False, separators=(',', ':')) + txt[e + 1:]; n += 1
        s = s[:i] + txt + s[j:]; open(p, 'w').write(s); print(p, 'items rewritten', n)

if __name__ == '__main__':
    if sys.argv[1] == 'build':
        for r in build(sys.argv[2])[:400]: print(r)
    else: pages(sys.argv[2:])
