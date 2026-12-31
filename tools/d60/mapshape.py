"""Which floor maps exist for the level 40-60 dungeons, and their rough shape (a small brightness grid, not the picture), to place boss markers on the right floor."""
import io, json, time, urllib.request
from PIL import Image
O = {}
def grab(u):
    try:
        with urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'WoW-Character-Guides (small guild guide site)'}), timeout=30) as r: return r.read()
    except Exception: return None
for z, n in ((2437, 1), (1176, 1), (2100, 2), (1477, 1), (1417, 1), (1584, 2), (2557, 6), (1583, 7), (2017, 2), (2057, 4)):
    for u in ['cata/maps/enus/zoom/%d-%d' % (z, i + 1) for i in range(n)] + ['cata/maps/enus/zoom/%d' % z, 'classicplus/maps/enus/zoom/%d' % z]:
        b = grab('https://wow.zamimg.com/images/wow/%s.jpg' % u); time.sleep(1)
        if not b: continue
        im = Image.open(io.BytesIO(b)); g = im.convert('L').resize((150, 100))
        O[u] = {'size': im.size, 'g': [''.join('0123456789'[min(9, g.getpixel((x, y)) * 10 // 256)] for x in range(150)) for y in range(100)]}
json.dump(O, open('tools/d60/mapshape.json', 'w'), separators=(',', ':')); print({k: v['size'] for k, v in O.items()})
