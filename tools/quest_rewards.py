"""Fetch WoW Forever quest rewards (XP, money, items, reputation) and reward item tooltips from Blizzard's API.
Reads quest ids from quests.json. Writes data/quest_rewards.json. Needs BLIZZ_ID / BLIZZ_SECRET."""
import os, json, base64, time, urllib.request, urllib.error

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
ids = json.load(open('tools/quest_ids.json'))
Q, items_needed = {}, set()
for qid in ids:
    s, j = get('%s/data/wow/quest/%s?namespace=%s&locale=en_US' % (B, qid, NS), T)
    if s != 200:
        continue
    r = j.get('rewards', {}) or {}
    e = {'xp': r.get('experience'), 'money': (r.get('money') or {}).get('value'), 'type': (j.get('type') or {}).get('name')}
    it = r.get('items') or {}
    e['items'] = [x['item']['id'] for x in it.get('items', [])]
    e['choice'] = [x['item']['id'] for x in it.get('choice_of', [])]
    e['rep'] = [[x['reward']['name'], x['value']] for x in r.get('reputations', [])]
    items_needed.update(e['items'] + e['choice'])
    Q[qid] = e
    time.sleep(0.03)


def ds(x):
    return (x or {}).get('display_string') if isinstance(x, dict) else None


I = {}
for iid in sorted(items_needed):
    s, j = get('%s/data/wow/item/%d?namespace=%s&locale=en_US' % (B, iid, NS), T)
    if s != 200:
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
        'desc': p.get('description'),
    }
    time.sleep(0.03)

os.makedirs('data', exist_ok=True)
json.dump({'q': Q, 'items': I}, open('data/quest_rewards.json', 'w'), separators=(',', ':'))
print(len(Q), 'quests,', len(I), 'items')
