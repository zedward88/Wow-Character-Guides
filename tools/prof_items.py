"""Fetch WoW Forever item details + icons for profession recipes (what they make and their reagents), for the
hover cards in the Professions tab. Ids from data/prof_money.json. Items already in data/loot_items.json are
skipped. Writes data/prof_items.json (cached: only new items are fetched). Needs BLIZZ_ID / BLIZZ_SECRET."""
import os, json, collections, base64, time, urllib.request, urllib.error

NS = 'static-forever-us'
B = 'https://us.api.blizzard.com'


def get(url, token=None, data=None, basic=None):
    req = urllib.request.Request(url, data=data)
    if token:
        req.add_header('Authorization', 'Bearer ' + token)
    if basic:
        req.add_header('Authorization', 'Basic ' + basic)
    for attempt in range(3):
        try:
            with urllib.request.urlopen(req, timeout=30) as r:
                return r.status, json.loads(r.read() or b'{}')
        except urllib.error.HTTPError as e:
            if e.code == 429:
                time.sleep(2)
                continue
            return e.code, {}
        except Exception:
            time.sleep(1)
    return 0, {}


basic = base64.b64encode(('%s:%s' % (os.environ['BLIZZ_ID'], os.environ['BLIZZ_SECRET'])).encode()).decode()
_, tok = get('https://oauth.battle.net/token', data=b'grant_type=client_credentials', basic=basic)
T = tok['access_token']
PM = json.load(open('data/prof_money.json'))
items_needed = {r['i'] for L in PM['p'].values() for r in L} | {a for L in PM['p'].values() for r in L for a, c in r['r']} | {int(k) for k in PM.get('skin', {})}
try:
    LOOT = {int(k) for k in json.load(open('data/loot_items.json'))}
except Exception:
    LOOT = set()
items_needed -= LOOT

def ds(x):
    return (x or {}).get('display_string') if isinstance(x, dict) else None


try:
    I = {int(k): v for k, v in json.load(open('data/prof_items.json')).items()}
except Exception:
    I = {}
fails = {}
for iid in sorted(items_needed):
    if iid in I:
        continue
    for ns in (NS, 'static-classic1x-us', 'static-classic-us'):
        for tries in range(5):
            s, j = get('%s/data/wow/item/%d?namespace=%s&locale=en_US' % (B, iid, ns), T)
            if s in (200, 404):
                break
            time.sleep(2 + tries * 3)
        if s == 200:
            break
    if s != 200:
        fails[iid] = s
        continue
    p = j.get('preview_item', {}) or {}
    w = p.get('weapon') or {}
    I[iid] = {
        'n': j.get('name'), 'q': (j.get('quality') or {}).get('type'),
        'slot': (p.get('inventory_type') or {}).get('name') or (j.get('inventory_type') or {}).get('name'),
        'type': (j.get('item_subclass') or {}).get('name'),
        'bind': (p.get('binding') or {}).get('name'),
        'armor': ds((p.get('armor') or {}).get('display')),
        'dmg': ds(w.get('damage')), 'spd': ds(w.get('attack_speed')), 'dps': ds(w.get('dps')),
        'stats': [ds(x.get('display')) for x in p.get('stats', []) if ds(x.get('display'))],
        'spells': [x.get('description') for x in p.get('spells', []) if x.get('description')],
        'req': ds(((p.get('requirements') or {}).get('level'))),
        'desc': p.get('description'), 'ilvl': j.get('level'), 'sell': (p.get('sell_price') or {}).get('value'),
        'unique': p.get('unique_equipped'), 'dur': ds((p.get('durability') or {})),
        'cls': (j.get('item_class') or {}).get('name'), 'ns': ns.split('-')[1],
    }
    s2, m = get('%s/data/wow/media/item/%d?namespace=%s&locale=en_US' % (B, iid, ns), T)
    if s2 == 200:
        a = [x.get('value') for x in m.get('assets', []) if x.get('key') == 'icon']
        if a:
            I[iid]['icon'] = a[0].rsplit('/', 1)[-1].replace('.jpg', '')
    time.sleep(0.12)
json.dump(I, open('data/prof_items.json', 'w'), separators=(',', ':'), ensure_ascii=False)
print(len(I), 'of', len(items_needed), 'fails', collections.Counter(fails.values()))
