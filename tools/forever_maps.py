"""Our own drawn maps for new WoW Forever dungeons with no public map (Excavation Site, The Drowned City).
Drawn from scratch in this site's style: land, water, paths, area names, entrance, stairs. Layout follows the
real dungeon; boss spots are placed by name and checked against the Dungeon Codex add-on's relative positions.
Writes data/maps/*.svg and sets 'fl' in data/dungeon_guides.json. Canvas is 1000 x 666 for every map."""
import json
W, H = 1000, 666
S = 1000 / 1028  # the layouts below were sketched on a 1028-wide grid


def P(pts): return ' '.join('%.0f,%.0f' % (x * S, y * S) for x, y in pts)


def smooth(pts):  # closed Catmull-Rom path through the points, for soft coastlines
    n = len(pts); p = [(x * S, y * S) for x, y in pts]; d = 'M%.1f,%.1f' % p[0]
    for i in range(n):
        p0, p1, p2, p3 = p[i - 1], p[i], p[(i + 1) % n], p[(i + 2) % n]
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6); c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        d += ' C%.1f,%.1f %.1f,%.1f %.1f,%.1f' % (c1 + c2 + p2)
    return d + 'Z'


def frame(title, bg_a, bg_b):
    return ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 %d %d" width="%d" height="%d">' % (W, H, W, H),
            '<defs><radialGradient id="bg" cx="50%%" cy="45%%" r="75%%"><stop offset="0" stop-color="%s"/><stop offset="1" stop-color="%s"/></radialGradient>' % (bg_a, bg_b),
            '<pattern id="hatch" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><path d="M0 7h14" stroke="#ffffff" stroke-opacity=".10" stroke-width="2"/></pattern>',
            '<filter id="sh"><feDropShadow dx="0" dy="2" stdDeviation="2.5" flood-color="#000" flood-opacity=".35"/></filter></defs>',
            '<rect width="%d" height="%d" fill="url(#bg)"/>' % (W, H)]


def finish(svg, title):
    svg.append('<rect x="8" y="8" width="%d" height="%d" fill="none" stroke="#3b2a12" stroke-width="3" rx="10"/>' % (W - 16, H - 16))
    svg.append('<g font-family="Georgia,serif" text-anchor="middle"><rect x="%d" y="18" width="%d" height="40" rx="6" fill="#2b2113" fill-opacity=".82" stroke="#c9a24a"/><text x="%d" y="46" font-size="22" fill="#f3dfa6" letter-spacing="2">%s</text></g>' % (W / 2 - 220, 440, W / 2, title.upper()))
    # compass
    svg.append('<g transform="translate(940,600)" stroke="#3b2a12" fill="#3b2a12"><circle r="26" fill="#f3e6c4" fill-opacity=".75"/><path d="M0,-22 L6,0 L0,22 L-6,0Z" fill="#7a2a1a"/><path d="M-22,0 L0,5 L22,0 L0,-5Z" fill="#3b2a12" fill-opacity=".6"/><text y="-30" font-family="Georgia,serif" font-size="13" text-anchor="middle" stroke="none">N</text></g>')
    svg.append('</svg>')
    return '\n'.join(svg)


def label(t, x, y, size=15, col='#2b1d08'):
    return '<text x="%.0f" y="%.0f" font-family="Georgia,serif" font-size="%d" font-style="italic" fill="%s" text-anchor="middle" stroke="#f6ecd0" stroke-width="3" paint-order="stroke">%s</text>' % (x * S, y * S, size, col, t)


def path(pts, w=7, col='#c8a86a', dash=None):
    return '<polyline points="%s" fill="none" stroke="%s" stroke-width="%d" stroke-linecap="round" stroke-linejoin="round"%s/>' % (P(pts), col, w, ' stroke-dasharray="%s"' % dash if dash else '')


def pct(x, y): return [round(x * S / W * 100, 1), round(y * S / H * 100, 1)]


MAPS = {}

# ---------- Excavation Site: Wetlands ----------
svg = frame('Excavation Site: Wetlands', '#b9c79a', '#7d8a58')
svg.append('<rect width="%d" height="%d" fill="#a3895a" opacity=".45"/>' % (W, H))
# mountains (ridges) as soft dark bands at the edges
for ridge in ([(0, 560), (180, 600), (380, 640), (600, 560), (760, 470), (940, 420), (1028, 440), (1028, 683), (0, 683)],
              [(0, 0), (1028, 0), (1028, 110), (900, 90), (760, 110), (600, 95), (430, 130), (260, 150), (100, 150), (0, 160)]):
    svg.append('<polygon points="%s" fill="#6d5a3a" opacity=".55"/>' % P(ridge))
svg.append('<path d="%s" fill="#8fa760" stroke="#4d5a2c" stroke-width="2.5"/>' % smooth([(15, 200), (130, 175), (260, 190), (400, 170), (450, 220), (455, 370), (430, 470), (370, 540), (280, 565), (180, 555), (100, 515), (40, 450), (15, 330)]))
svg.append('<path d="%s" fill="#93a866" stroke="#4d5a2c" stroke-width="2.5"/>' % smooth([(450, 140), (560, 120), (700, 125), (860, 150), (960, 160), (975, 220), (930, 300), (880, 360), (850, 410), (760, 420), (650, 380), (520, 400), (460, 360)]))
svg.append('<path d="%s" fill="#a9bcc0" stroke="#5d7176" stroke-width="2.5"/><path d="%s" fill="url(#hatch)"/>' % ((smooth([(460, 160), (540, 140), (690, 150), (720, 205), (800, 245), (855, 285), (855, 340), (830, 395), (770, 385), (700, 325), (620, 320), (555, 340), (505, 385), (468, 345), (455, 250)]),) * 2))
svg.append('<path d="%s" fill="#93a866" stroke="#4d5a2c" stroke-width="2"/>' % smooth([(545, 225), (600, 210), (640, 230), (615, 265), (560, 262)]))
svg.append(path([(912, 175), (850, 140), (760, 130), (690, 140), (600, 128), (480, 140), (445, 200), (440, 300), (330, 305), (250, 315), (160, 335), (90, 350), (60, 300)]))
svg.append(path([(440, 300), (420, 400), (380, 455), (330, 470), (260, 470), (190, 440), (120, 410), (90, 350)]))
svg.append(path([(600, 128), (585, 210)], 4, '#c8a86a', '6 6'))
for t, x, y in (('Lost Marsh', 630, 300), ("Stalker's Thicket", 330, 265), ('Lost Dig Site', 100, 395), ('Site of the Guardian', 395, 530)):
    svg.append(label(t, x, y))
# trees
for x, y in ((230, 210), (270, 230), (190, 240), (300, 520), (150, 470), (520, 470), (720, 200), (960, 300)):
    svg.append('<circle cx="%.0f" cy="%.0f" r="14" fill="#5f7a35" stroke="#3a4a1d" stroke-width="1.5"/>' % (x * S, y * S))
MAPS['exc'] = (finish(svg, 'Excavation Site: Wetlands'), {'Saltspine': pct(565, 245), 'Shadetooth': pct(312, 330), 'Relic Guardian': pct(333, 466), 'Highland Horror': pct(75, 275)}, [pct(912, 175)], [])

# ---------- The Drowned City: outside (level 2) ----------
svg = frame('The Drowned City', '#9fb7b5', '#5f7b7a')
svg.append('<rect width="%d" height="%d" fill="url(#hatch)"/>' % (W, H))
svg.append('<path d="%s" fill="#b9cbc4" opacity=".75"/>' % smooth([(110, 300), (160, 200), (330, 200), (430, 120), (600, 95), (760, 120), (900, 160), (990, 260), (960, 420), (860, 470), (760, 560), (640, 640), (420, 620), (250, 520), (120, 450)]))
svg.append('<path d="%s" fill="#c2a76c" stroke="#5a4320" stroke-width="2.5" filter="url(#sh)"/>' % smooth([(150, 335), (205, 300), (265, 312), (330, 300), (400, 330), (400, 385), (330, 405), (255, 412), (200, 435), (158, 400)]))
svg.append('<path d="%s" fill="#c2a76c" stroke="#5a4320" stroke-width="2.5" filter="url(#sh)"/>' % smooth([(385, 230), (455, 205), (520, 180), (555, 140), (610, 135), (650, 175), (700, 215), (705, 300), (700, 360), (690, 420), (645, 460), (655, 525), (620, 570), (590, 615), (535, 615), (495, 580), (460, 530), (420, 470), (395, 420), (385, 330)]))
svg.append('<path d="%s" fill="#c2a76c" stroke="#5a4320" stroke-width="2.5" filter="url(#sh)"/>' % smooth([(695, 310), (745, 280), (810, 282), (865, 305), (905, 342), (885, 368), (835, 352), (790, 335), (752, 338), (728, 372), (700, 395)]))
svg.append('<path d="%s" fill="#9fb7b5" stroke="#5a4320" stroke-width="1.5"/><path d="%s" fill="url(#hatch)"/>' % ((smooth([(505, 330), (590, 320), (600, 400), (560, 440), (510, 420)]),) * 2))
board = '#6b4a22'
for pts in ([(420, 250), (690, 250), (690, 405)], [(430, 250), (430, 415)], [(500, 310), (600, 310), (600, 455)], [(500, 310), (500, 560), (600, 560), (600, 455)], [(430, 415), (500, 470)], [(690, 405), (640, 455), (600, 455)], [(400, 360), (430, 360)], [(240, 360), (400, 360)]):
    svg.append(path(pts, 6, board))
svg.append('<rect x="%.0f" y="%.0f" width="%.0f" height="%.0f" fill="#a88a52" stroke="#5a4320" stroke-width="2"/>' % (550 * S, 158 * S, 50 * S, 42 * S))
svg.append('<rect x="%.0f" y="%.0f" width="%.0f" height="%.0f" fill="#a88a52" stroke="#5a4320" stroke-width="2"/>' % (250 * S, 335 * S, 70 * S, 52 * S))
for t, x, y in (('Abyssal Dais', 150, 440), ('Eternal Amphitheater', 345, 300), ('Altar of the Serpent', 575, 125), ('Sunken Hollow', 790, 395), ('Deep Archives', 660, 590)):
    svg.append(label(t, x, y, 14))
stairs2 = [pct(583, 405) + [2, 'Atal\'Byzal (temple below)'], pct(590, 570) + [2, 'Atal\'Byzal (temple below)']]
MAPS['drown-2'] = (finish(svg, 'The Drowned City'), {'Zul\'Alai': pct(714, 375), 'Captain Dreadrise': pct(565, 238), "Var'Taka": pct(527, 470), 'Deathless Marrow': pct(358, 368), "Min'loth the Serpent": pct(203, 370)}, [pct(870, 355)], stairs2)

# ---------- The Drowned City: Atal'Byzal (level 1) ----------
svg = frame("Atal'Byzal", '#7f9b98', '#3f5654')
svg.append('<rect width="%d" height="%d" fill="url(#hatch)"/>' % (W, H))
svg.append('<polygon points="%s" fill="#b9a47a" stroke="#3b2a12" stroke-width="3" filter="url(#sh)"/>' % P([(300, 470), (330, 410), (460, 290), (520, 220), (600, 170), (640, 120), (690, 90), (720, 110), (700, 170), (740, 210), (720, 270), (660, 300), (620, 360), (560, 440), (480, 530), (400, 560), (300, 560)]))
svg.append('<circle cx="%.0f" cy="%.0f" r="%.0f" fill="#c9b07a" stroke="#3b2a12" stroke-width="3" filter="url(#sh)"/><circle cx="%.0f" cy="%.0f" r="%.0f" fill="none" stroke="#7a2a1a" stroke-width="2" stroke-dasharray="5 5"/>' % (688 * S, 378 * S, 58 * S, 688 * S, 378 * S, 42 * S))
svg.append('<polygon points="%s" fill="#b9a47a" stroke="#3b2a12" stroke-width="2"/>' % P([(612, 345), (640, 330), (650, 360), (625, 372)]))
for k in range(3):
    x0, y0 = 390 + k * 35, 455 - k * 0
    svg.append('<line x1="%.0f" y1="%.0f" x2="%.0f" y2="%.0f" stroke="#5a4320" stroke-width="10" stroke-linecap="round"/>' % ((390 + k * 18) * S, (470 + k * 30) * S, (540 + k * 18) * S, (360 + k * 30) * S))
svg.append(label("Atal'Byzal", 760, 300, 16))
stairs1 = [pct(690, 70) + [1, 'The Drowned City (outside)'], pct(270, 540) + [1, 'The Drowned City (outside)']]
MAPS['drown-1'] = (finish(svg, "The Drowned City: Atal'Byzal"), {'Primeval Elemental': pct(688, 378)}, [], stairs1)

for k, (s, pins, ent, go) in MAPS.items():
    open('data/maps/%s.svg' % k, 'w').write(s)
G = json.load(open('data/dungeon_guides.json'))
for d in G['d']:
    if d['k'] == 'exc':
        s, pins, ent, go = MAPS['exc']
        d['fl'] = [{'lab': 'Map', 'src': 'data/maps/exc.svg', 'pins': pins, 'ent': ent, 'go': []}]
    if d['k'] == 'drown':
        a, b = MAPS['drown-2'], MAPS['drown-1']
        d['fl'] = [{'lab': 'The Drowned City (outside)', 'src': 'data/maps/drown-2.svg', 'pins': a[1], 'ent': a[2], 'go': a[3]},
                   {'lab': "Atal'Byzal (temple below)", 'src': 'data/maps/drown-1.svg', 'pins': b[1], 'ent': [], 'go': b[3]}]
json.dump(G, open('data/dungeon_guides.json', 'w'), separators=(',', ':'), ensure_ascii=False)
print('ok')
