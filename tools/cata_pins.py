"""Boss and entrance spots on Wowhead's Cata Classic dungeon maps (the painted parchment maps, one per floor).
Floor rectangles and the room-to-floor table come from the Dungeon Codex add-on's FloorArtData (GPL-2.0); boss
and entrance spots from its Encounters/Data. The rectangles are the game's own map rectangles, so spots are exact."""
import re, json
S = open('/tmp/dcx/src/Data.lua').read(); F = open('/tmp/dcx/src/FloorArtData.lua').read(); E = open('/tmp/dcx/src/Encounters.lua').read()
body = F[F.index('ns.FloorArtData'):]
def fblock(mid):
    m = re.search(r'\n    \[%d\] = \{\n(.*?)\n    \},' % mid, body, re.S); return m.group(1) if m else ''
def floors(mid):
    return [dict(n=float(a), s=float(b), w=float(c), e=float(d)) for a, b, c, d in re.findall(r'north = ([-\d.]+), south = ([-\d.]+), west = ([-\d.]+), east = ([-\d.]+)', fblock(mid))]
def rooms(mid):
    m = re.search(r'rooms = \{(.*?)\n        \},', fblock(mid), re.S); out = {}
    if not m: return out
    for k, v in re.findall(r'\[(\d+)\] = (\{[\d, ]+\}|\d+)', m.group(1)):
        out[int(k)] = [int(x) for x in re.findall(r'\d+', v)]
    return out
def names(mid):
    m = re.search(r'names = \{(.*?)\},', fblock(mid)); return [x.strip().strip('"') if x.strip() != 'nil' else None for x in m.group(1).split(',')] if m else []
def dblock(mid):
    i = S.find('DungeonCodexData[%d]=' % mid); j = S.find('\nDungeonCodexData[', i + 10); return S[i:j if j > 0 else None]
def w2p(mid): return [float(x) for x in re.search(r'w2p=\{([-\d.,]+)\}', dblock(mid)).group(1).split(',')]
def boxes(mid): return [[float(x) for x in m.group(1).split(',')] for m in re.finditer(r'box=\{([-\d.,]+)\}', dblock(mid))]
def portals(mid):
    m = re.search(r'portals=\{(.*?)\n\},', dblock(mid), re.S); return [[float(x) for x in t.split(',')] for t in re.findall(r'\{([\d.,-]+)\}', m.group(1))] if m else []
def bosses(mid):
    p = re.split(r'DungeonCodexEncounters\[(\d+)\] = \{', E); i = p.index(str(mid)); out = []
    for m in re.finditer(r'\{ id = (\d+), name = "((?:[^"\\]|\\.)*)"(.*?)\},?\n', p[i + 1]):
        xm = re.search(r'x = ([-\d.]+), y = ([-\d.]+)', m.group(3))
        if xm: out.append((m.group(2).replace('\\"', '"'), float(xm.group(1)), float(xm.group(2))))
    return out
def world(mid, px, py):
    a, b, c, d, e, f = w2p(mid); det = a * e - b * d; X, Y = px - c, py - f
    return (e * X - b * Y) / det, (a * Y - d * X) / det
def pct(R, wx, wy): return [round((R['w'] - wy) / (R['w'] - R['e']) * 100, 1), round((R['n'] - wx) / (R['n'] - R['s']) * 100, 1)]
def floor_of(mid, px, py, FL):
    RM, BX = rooms(mid), boxes(mid); cand = [(b[2] * b[3], i + 1) for i, b in enumerate(BX) if b[0] <= px <= b[0] + b[2] and b[1] <= py <= b[1] + b[3]]
    for _, idx in sorted(cand):
        if idx in RM: return RM[idx]
    wx, wy = world(mid, px, py)
    return [i + 1 for i, R in enumerate(FL) if 0 <= pct(R, wx, wy)[0] <= 100 and 0 <= pct(R, wx, wy)[1] <= 100][:1] or [1]
FLOOR_FIX = {(33, 'Rethilgore'): 1}  # the cells by the entrance; stacked under the wall walk in the add-on data
# Stairs the room table misses (from the add-on's level links): (map, from floor, to floor, x%, y%)
LINKS = {33: [(1, 2, 15.0, 87.1), (2, 1, 26.7, 90.3), (1, 7, 56.2, 66.5), (7, 1, 50.6, 79.6), (2, 3, 86.7, 12.1), (3, 2, 52.8, 85.7)]}
EXTRA = {33: [(-229.13, 2109.18, None)], 36: [(-16.4, -383.07, None)]}  # zone-in spots (world x, y) the add-on lacks
def build(mid):
    FL = floors(mid); out = {'floors': len(FL), 'names': names(mid), 'pins': {}, 'ent': []}
    for n, px, py in bosses(mid):
        wx, wy = world(mid, px, py); fl = FLOOR_FIX.get((mid, n)) or floor_of(mid, px, py, FL)[0]; p = pct(FL[fl - 1], wx, wy)
        if not (3 <= p[0] <= 97 and 3 <= p[1] <= 97):  # off the edge of that floor: use a floor it sits well inside
            for i, R in enumerate(FL):
                q = pct(R, wx, wy)
                if 3 <= q[0] <= 97 and 3 <= q[1] <= 97: fl, p = i + 1, q; break
        out['pins'][n] = p + [fl]
    out['links'] = []
    RM, BX = rooms(mid), boxes(mid); seen = set()
    for idx, fls in RM.items():
        if len(fls) < 2 or idx - 1 >= len(BX): continue
        b = BX[idx - 1]; wx, wy = world(mid, b[0] + b[2] / 2, b[1] + b[3] / 2)
        for f in fls:
            for g in fls:
                if f == g or (f, g) in seen: continue
                p = pct(FL[f - 1], wx, wy)
                if 0 <= p[0] <= 100 and 0 <= p[1] <= 100: out['links'].append(p + [f, g]); seen.add((f, g))
    for f, g, x, y in LINKS.get(mid, []):
        if (f, g) not in seen: out['links'].append([x, y, f, g]); seen.add((f, g))
    ents = [world(mid, p[1], p[2]) for p in portals(mid)] + [(x, y) for x, y, _ in EXTRA.get(mid, [])]
    for wx, wy in ents:
        for i, R in enumerate(FL):
            p = pct(R, wx, wy)
            if 0 <= p[0] <= 100 and 0 <= p[1] <= 100: out['ent'].append(p + [i + 1]); break
    return out
if __name__ == '__main__':
    MAP = {36: 1581, 43: 718, 33: 209, 34: 717, 48: 719, 90: 721, 47: 491, 189: 796, 129: 722, 70: 1337}
    R = {z: build(m) for m, z in MAP.items()}
    json.dump(R, open('tools/dcx/cata_pins.json', 'w'), indent=0)
    WING = {'smgy': 1, 'smlib': 2, 'smarm': 3, 'smcath': 4}
    URL = 'https://wow.zamimg.com/images/wow/cata/maps/enus/zoom/%d-%d.jpg'
    G = json.load(open('data/dungeon_guides.json'))
    # Wailing Caverns: the Cata map leaves out the east caves (Pythas, Skum), so it keeps Wowhead's Classic map with
    # pins fitted to the add-on's room boxes.
    WC = {'src': 'https://wow.zamimg.com/images/wow/classicplus/maps/enus/zoom/718.jpg', 'crop': G['crops']['718'],
          'pins': {'Lady Anacondra': [35.1, 37.8], 'Lord Cobrahn': [26.5, 46.5], 'Kresh': [43.0, 34.2], 'Lord Pythas': [66.8, 29.3], 'Skum': [71.2, 58.8],
                   'Lord Serpentis': [53.4, 43.3], 'Verdan the Everliving': [50.0, 40.2], 'Mutanus the Devourer': [36.2, 19.7]}, 'ent': [[43.6, 48.0]], 'go': []}
    for d in G['d']:
        if d['k'] == 'wc':
            d['fl'] = [dict(WC, lab='Map')]; d.pop('ent_xy', None)
            for b in d['bosses']:
                b['xy'] = None
                if b['n'] == 'Lady Anacondra' and b.get('area'): b['area'] = [35.1, 37.8] + b['area'][2:]
            continue
        v = R.get(d['z'])
        if not v: continue
        floors = [WING[d['k']]] if d['k'] in WING else list(range(1, v['floors'] + 1))
        fl = []
        for f in floors:
            nm = (v['names'][f - 1] if f - 1 < len(v['names']) else None) or ({(209, 6): "Arugal's Chamber"}.get((d['z'], f)) or 'Level %d' % f)
            fl.append({'lab': nm if len(floors) > 1 else 'Map', 'src': URL % (d['z'], f), 'ar': 1.4990,
                       'pins': {n: p[:2] for n, p in v['pins'].items() if p[2] == f}, 'ent': [e[:2] for e in v['ent'] if e[2] == f],
                       'go': [[l[0], l[1], floors.index(l[3]) + 1, (v['names'][l[3] - 1] if l[3] - 1 < len(v['names']) else None) or {(209, 6): "Arugal's Chamber"}.get((d['z'], l[3])) or 'Level %d' % l[3]] for l in v.get('links', []) if l[2] == f and l[3] in floors]})
        d['fl'] = fl; d.pop('ent_xy', None)
        for b in d['bosses']: b['xy'] = None
        print(d['k'], [(x['lab'], len(x['pins']), len(x['ent'])) for x in fl])
    G['pinsrc'] = 'Maps: Wowhead (Cataclysm Classic dungeon maps). Boss and entrance spots: the Dungeon Codex add-on (GPL-2.0)'
    json.dump(G, open('data/dungeon_guides.json', 'w'), separators=(',', ':'), ensure_ascii=False)
