"""Our own simple 'boss layout' maps for new WoW Forever dungeons that have no public map: each boss at its real
spot (Dungeon Codex add-on coordinates), drawn on a plain parchment with the run order joined by a dotted path.
Not a full map of the rooms. Writes data/maps/<key>.svg and sets 'fl' in data/dungeon_guides.json."""
import json, re, sys
sys.path.insert(0, 'tools')
from cata_pins import bosses
G = json.load(open('data/dungeon_guides.json'))
SPEC = {'drown': 2970, 'exc': 2998}
norm = lambda s: re.sub(r'[^a-z0-9]', '', s.lower())
for d in G['d']:
    if d['k'] not in SPEC: continue
    B = {norm(n): (x, y) for n, x, y in bosses(SPEC[d['k']])}
    pts = [(ob['n'], B.get(norm(ob['n']))) for ob in d['bosses']]
    pts = [(n, p) for n, p in pts if p]
    xs = [p[0] for _, p in pts]; ys = [p[1] for _, p in pts]
    x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys); w = max(x1 - x0, 1); h = max(y1 - y0, 1)
    pad = max(w, h) * 0.18; x0 -= pad; y0 -= pad; W = w + 2 * pad; H = h + 2 * pad
    if W / H < 1.4: d_ = (1.4 * H - W) / 2; x0 -= d_; W = 1.4 * H
    elif W / H > 1.9: d_ = (W / 1.9 - H) / 2; y0 -= d_; H = W / 1.9
    sw = W / 500
    svg = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="%.1f %.1f %.1f %.1f" width="1000" height="%d">' % (x0, y0, W, H, round(1000 * H / W)),
           '<defs><radialGradient id="p" cx="50%%" cy="50%%" r="75%%"><stop offset="0" stop-color="#efe2bd"/><stop offset="1" stop-color="#c9b07a"/></radialGradient></defs>',
           '<rect x="%.1f" y="%.1f" width="%.1f" height="%.1f" fill="url(#p)"/>' % (x0, y0, W, H),
           '<rect x="%.1f" y="%.1f" width="%.1f" height="%.1f" fill="none" stroke="#6b4e22" stroke-width="%.1f"/>' % (x0 + sw * 4, y0 + sw * 4, W - sw * 8, H - sw * 8, sw * 2)]
    path = ' '.join('%s%.1f,%.1f' % ('M' if i == 0 else 'L', p[0], p[1]) for i, (_, p) in enumerate(pts))
    svg.append('<path d="%s" fill="none" stroke="#6b4e22" stroke-width="%.1f" stroke-dasharray="%.1f %.1f" stroke-linecap="round"/>' % (path, sw * 2.2, sw * 6, sw * 5))
    svg.append('<text x="%.1f" y="%.1f" font-family="Georgia,serif" font-size="%.1f" fill="#4a3412" text-anchor="middle">%s: boss layout</text>' % (x0 + W / 2, y0 + sw * 26, sw * 18, d['n']))
    svg.append('</svg>')
    fn = 'data/maps/%s.svg' % d['k']; open(fn, 'w').write('\n'.join(svg))
    pc = lambda p: [round((p[0] - x0) / W * 100, 1), round((p[1] - y0) / H * 100, 1)]
    d['fl'] = [{'lab': 'Boss layout', 'src': fn, 'pins': {n: pc(p) for n, p in pts}, 'ent': [], 'go': [], 'layout': True}]
    print(d['k'], d['fl'][0]['pins'])
json.dump(G, open('data/dungeon_guides.json', 'w'), separators=(',', ':'), ensure_ascii=False)
