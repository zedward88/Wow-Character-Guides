"""Level 40-60 build: quest rewards and item details from Blizzard's API (Forever, then Classic). Writes tools/d60/out.json."""
import os, json, base64, time, urllib.request, urllib.error
from concurrent.futures import ThreadPoolExecutor
B = 'https://us.api.blizzard.com'
def get(url, token=None, data=None, basic=None):
    r = urllib.request.Request(url, data=data)
    if token: r.add_header('Authorization', 'Bearer ' + token)
    if basic: r.add_header('Authorization', 'Basic ' + basic)
    for n in range(5):
        try:
            with urllib.request.urlopen(r, timeout=30) as f: return f.status, json.loads(f.read() or b'{}')
        except urllib.error.HTTPError as e:
            if e.code == 429: time.sleep(2 + n); continue
            return e.code, {}
        except Exception: time.sleep(1)
    return 0, {}
ds = lambda x: (x or {}).get('display_string') if isinstance(x, dict) else None
basic = base64.b64encode(('%s:%s' % (os.environ['BLIZZ_ID'], os.environ['BLIZZ_SECRET'])).encode()).decode()
T = get('https://oauth.battle.net/token', data=b'grant_type=client_credentials', basic=basic)[1]['access_token']
P = 'tools/d60/out.json'
O = json.load(open(P)) if os.path.exists(P) else {'q': {}, 'i': {}}
def quest(q):
    s, j = get('%s/data/wow/quest/%s?namespace=static-forever-us&locale=en_US' % (B, q), T)
    if s != 200: return q, None
    r = j.get('rewards') or {}; it = r.get('items') or {}
    return q, {'xp': r.get('experience'), 'money': (r.get('money') or {}).get('value'), 'type': (j.get('type') or {}).get('name'),
               'items': [x['item']['id'] for x in it.get('items', [])], 'choice': [x['item']['id'] for x in it.get('choice_of', [])],
               'rep': [[x['reward']['name'], x['value']] for x in r.get('reputations', [])]}
def item(i):
    for ns in ('static-forever-us', 'static-classic1x-us'):
        s, j = get('%s/data/wow/item/%s?namespace=%s&locale=en_US' % (B, i, ns), T)
        if s == 200: break
    else: return i, None
    p = j.get('preview_item') or {}; w = p.get('weapon') or {}
    o = {'n': j.get('name'), 'q': (j.get('quality') or {}).get('type'), 'slot': (p.get('inventory_type') or {}).get('name') or (j.get('inventory_type') or {}).get('name'),
         'type': (j.get('item_subclass') or {}).get('name'), 'bind': (p.get('binding') or {}).get('name'), 'armor': ds((p.get('armor') or {}).get('display')),
         'dmg': ds(w.get('damage')), 'spd': ds(w.get('attack_speed')), 'dps': ds(w.get('dps')),
         'stats': [ds(x.get('display')) for x in p.get('stats', []) if ds(x.get('display'))], 'spells': [x.get('description') for x in p.get('spells', []) if x.get('description')],
         'req': ds((p.get('requirements') or {}).get('level')), 'desc': p.get('description'), 'ilvl': j.get('level'), 'sell': (p.get('sell_price') or {}).get('value'),
         'unique': p.get('unique_equipped'), 'dur': ds(p.get('durability') or {}), 'cls': (j.get('item_class') or {}).get('name'), 'ns': ns.split('-')[1]}
    s2, m = get('%s/data/wow/media/item/%s?namespace=%s' % (B, i, ns), T)
    a = [x['value'] for x in (m or {}).get('assets', []) if x.get('key') == 'icon']
    if a: o['icon'] = a[0].rsplit('/', 1)[-1].replace('.jpg', '')
    return i, o
with ThreadPoolExecutor(8) as ex:
    for q, r in ex.map(quest, [q for q in json.load(open('tools/d60/quests60.json')) if str(q) not in O['q']]):
        if r: O['q'][str(q)] = r
    need = set(json.load(open('tools/d60/items60.json')))
    for r in O['q'].values(): need |= set(r['items'] + r['choice'])
    miss = []
    for i, r in ex.map(item, sorted(x for x in need if str(x) not in O['i'])):
        if r: O['i'][str(i)] = r
        else: miss.append(i)
O['miss'] = miss
json.dump(O, open(P, 'w'), separators=(',', ':'), ensure_ascii=False)
print(len(O['q']), 'quests', len(O['i']), 'items; missing', len(miss))
