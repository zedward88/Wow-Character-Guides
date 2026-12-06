"""Fetch details (Blizzard API, Forever then Classic namespaces) for quest reward items that
data/quest_rewards.json lists but has no details for. Needs BLIZZ_ID / BLIZZ_SECRET."""
import os, json, base64, time, urllib.request, urllib.error
B = 'https://us.api.blizzard.com'


def get(url, token=None, data=None, basic=None):
    req = urllib.request.Request(url, data=data)
    if token: req.add_header('Authorization', 'Bearer ' + token)
    if basic: req.add_header('Authorization', 'Basic ' + basic)
    for _ in range(4):
        try:
            with urllib.request.urlopen(req, timeout=30) as r:
                return r.status, json.loads(r.read() or b'{}')
        except urllib.error.HTTPError as e:
            if e.code == 429: time.sleep(3); continue
            return e.code, {}
        except Exception:
            time.sleep(2)
    return 0, {}


ds = lambda x: (x or {}).get('display_string') if isinstance(x, dict) else None
basic = base64.b64encode(('%s:%s' % (os.environ['BLIZZ_ID'], os.environ['BLIZZ_SECRET'])).encode()).decode()
T = get('https://oauth.battle.net/token', data=b'grant_type=client_credentials', basic=basic)[1]['access_token']
R = json.load(open('data/quest_rewards.json'))
need = sorted({i for v in R['q'].values() for i in (v.get('items') or []) + (v.get('choice') or []) if str(i) not in R['items']})
got = 0
for iid in need:
    for ns in ('static-forever-us', 'static-classic1x-us'):
        s, j = get('%s/data/wow/item/%d?namespace=%s&locale=en_US' % (B, iid, ns), T)
        if s == 200: break
    time.sleep(0.12)
    if s != 200: continue
    p = j.get('preview_item', {}) or {}; w = p.get('weapon') or {}
    R['items'][str(iid)] = {'n': j.get('name'), 'q': (j.get('quality') or {}).get('type'),
        'slot': (p.get('inventory_type') or {}).get('name') or (j.get('inventory_type') or {}).get('name'),
        'type': (j.get('item_subclass') or {}).get('name'), 'bind': (p.get('binding') or {}).get('name'),
        'armor': ds((p.get('armor') or {}).get('display')), 'dmg': ds(w.get('damage')), 'spd': ds(w.get('attack_speed')), 'dps': ds(w.get('dps')),
        'stats': [ds(x.get('display')) for x in p.get('stats', []) if ds(x.get('display'))],
        'spells': [x.get('description') for x in p.get('spells', []) if x.get('description')],
        'req': ds(((p.get('requirements') or {}).get('level'))), 'desc': p.get('description')}
    got += 1
json.dump(R, open('data/quest_rewards.json', 'w'), separators=(',', ':'), ensure_ascii=False)
print('reward items: needed', len(need), 'fetched', got)
