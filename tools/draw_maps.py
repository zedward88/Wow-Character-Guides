"""Draw dungeon maps from the Dungeon Codex add-on's floor outlines and room boxes (GPL-2.0), for dungeons where
Wowhead's picture squeezes several floors or wings together. Boss spots and entrances sit at the add-on's own
positions, so they line up exactly. Writes data/maps/<key>-<n>.svg and adds 'fl' (floors) to data/dungeon_guides.json."""
import re, json, sys
S = open(sys.argv[1] if len(sys.argv) > 1 else '/tmp/dcx/src/Data.lua').read()
E = open('/tmp/dcx/src/Encounters.lua').read()
REPO = '.'


def block(mid):
    i = S.find('DungeonCodexData[%d]=' % mid); j = S.find('\nDungeonCodexData[', i + 10); return S[i:j if j > 0 else None]


def outlines(mid):
    m = re.search(r'outlines=\{\n(.*?)\n\},', block(mid), re.S); out = {}
    for lm in re.finditer(r'\[(\d+)\]=\{(.*?)\}\},?\n', m.group(1) + '\n', re.S):
        out[int(lm.group(1))] = [[float(x) for x in l.split(',') if x.strip()] for l in re.findall(r'\{([-\d.,]+)\}', lm.group(2) + '}')]
    return out


def boxes(mid):
    return [([float(x) for x in m.group(1).split(',')], [int(v) for v in m.group(2).split(',') if v])
            for m in re.finditer(r'box=\{([-\d.,]+)\}[^\n]*?levels=\{([\d,]*)\}', block(mid))]


EXTRA_PORTALS = {33: [[1, 3248.3, 2592.2]]}  # SFK zone-in spot (world -229.1, 2109.2), not in the add-on


def portals(mid):
    if mid in EXTRA_PORTALS: return EXTRA_PORTALS[mid]
    m = re.search(r'portals=\{(.*?)\n\},', block(mid), re.S)
    return [[float(x) for x in t.split(',')] for t in re.findall(r'\{([\d.,-]+)\}', m.group(1))] if m else []


def bosses(mid):
    p = re.split(r'DungeonCodexEncounters\[(\d+)\] = \{', E); i = p.index(str(mid))
    out = []
    for m in re.finditer(r'\{ id = (\d+), name = "((?:[^"\\]|\\.)*)"(.*?)\},?\n', p[i + 1]):
        xm = re.search(r'x = ([-\d.]+), y = ([-\d.]+)', m.group(3)); lv = re.search(r'levels = \{ ?([\d, ]*)\}', m.group(3))
        if xm: out.append((m.group(2).replace('\\"', '"'), float(xm.group(1)), float(xm.group(2)), [int(v) for v in lv.group(1).replace(' ', '').split(',') if v] if lv else [1]))
    return out


# key, add-on map id, floors: (label, levels, clip box x0,y0,x1,y1)
SPEC = [
    # Shadowfang Keep left out: its add-on outlines are too rough to read as a map (Colin, Dec 6).
    ('smgy', 189, [('Graveyard', [1, 2, 3], (0, 0, 1400, 1300))]),
    ('smcath', 189, [('Cathedral', [1, 2, 3], (0, 1700, 900, 2800))]),
    ('smarm', 189, [('Armory', [1, 2, 3], (3500, 0, 4300, 1400))]),
]
FILL = ['#5a4a32', '#4b5a3a', '#3a4b5a', '#5a3a4b', '#5a553a', '#3a5a55']


def inside(x, y, c): return c[0] <= x <= c[2] and c[1] <= y <= c[3]


G = json.load(open(REPO + '/data/dungeon_guides.json'))
for key, mid, floors in SPEC:
    O, BX, PT, BS = outlines(mid), boxes(mid), portals(mid), bosses(mid)
    fl = []
    for n, (lab, levels, clip) in enumerate(floors, 1):
        loops = [(L, l) for L in levels for l in O.get(L, []) if all(inside(l[i], l[i + 1], clip) for i in range(0, len(l), 2))]
        bx = [(b, lv) for b, lv in BX if set(lv) & set(levels) and inside(b[0], b[1], clip)]
        pts = [(x, y) for L, l in loops for x, y in zip(l[0::2], l[1::2])] + [(b[0] + dx, b[1] + dy) for b, _ in bx for dx in (0, b[2]) for dy in (0, b[3])]
        if not pts: continue
        x0, x1 = min(p[0] for p in pts), max(p[0] for p in pts); y0, y1 = min(p[1] for p in pts), max(p[1] for p in pts)
        pad = max(x1 - x0, y1 - y0) * 0.05; x0 -= pad; y0 -= pad; x1 += pad; y1 += pad; W, H = x1 - x0, y1 - y0
        sw = max(W, H) / 400
        svg = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="%.1f %.1f %.1f %.1f" width="%d" height="%d">' % (x0, y0, W, H, 1000, round(1000 * H / W)),
               '<rect x="%.1f" y="%.1f" width="%.1f" height="%.1f" fill="#14110c"/>' % (x0, y0, W, H)]
        for L, l in loops:
            svg.append('<polygon points="%s" fill="%s" stroke="#d2aa50" stroke-width="%.2f" stroke-linejoin="round"/>' % (' '.join('%.1f,%.1f' % (l[i], l[i + 1]) for i in range(0, len(l), 2)), FILL[(levels.index(L)) % len(FILL)] if len(levels) > 1 else FILL[0], sw))
        for b, lv in bx:
            if b[2] * b[3] > 0.08 * W * H: continue  # skip whole-area boxes
            svg.append('<rect x="%.1f" y="%.1f" width="%.1f" height="%.1f" fill="rgba(240,220,170,.10)" stroke="rgba(240,220,170,.35)" stroke-width="%.2f"/>' % (b[0], b[1], b[2], b[3], sw * 0.6))
        svg.append('</svg>')
        fn = 'data/maps/%s-%d.svg' % (key, n)
        open(REPO + '/' + fn, 'w').write('\n'.join(svg))
        pct = lambda x, y: [round((x - x0) / W * 100, 1), round((y - y0) / H * 100, 1)]
        pins = {nm: pct(x, y) for nm, x, y, lv in BS if set(lv) & set(levels) and inside(x, y, clip)}
        ent = [pct(p[1], p[2]) for p in PT if int(p[0]) in levels and inside(p[1], p[2], clip)]
        if not pins and not ent: continue
        if lab.startswith('Floor'): lab = 'Floor %d' % (len(fl) + 1)
        fl.append({'lab': lab, 'src': fn, 'ar': round(W / H, 4), 'pins': pins, 'ent': ent})
    for d in G['d']:
        if d['k'] == key:
            d['fl'] = fl
            print(key, [(f['lab'], len(f['pins']), len(f['ent'])) for f in fl])
json.dump(G, open(REPO + '/data/dungeon_guides.json', 'w'), separators=(',', ':'), ensure_ascii=False)
