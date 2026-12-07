"""Daily WoW Forever auction house prices for our auction house: US, Normal ruleset (2), Alliance house 111
(matched in game by Colin: Copper Ore and Wool Cloth prices). Also each item's vendor sell price.
Writes data/ah_prices.json: {"at": iso time, "house": ..., "p": {item id: [cheapest, typical, count]}, "v": {item id: vendor sell}}
- cheapest: lowest buyout per item (copper)
- typical: price of the cheapest 25% of everything listed (what you'd really pay / can sell at)
- count: how many are listed
Vendor prices are only looked up for items the profession guides use (cached in tools/sell_cache.json)."""
import os, json, re, base64, time, urllib.request, urllib.error, glob
from datetime import datetime, timezone

RULESET, HOUSE = 2, 111
B = 'https://us.api.blizzard.com/data/wow/'


def get(url, token=None, data=None, basic=None, tries=3):
    for i in range(tries):
        req = urllib.request.Request(url, data=data)
        if token: req.add_header('Authorization', 'Bearer ' + token)
        if basic: req.add_header('Authorization', 'Basic ' + basic)
        try:
            with urllib.request.urlopen(req, timeout=120) as r:
                return r.status, json.loads(r.read() or b'{}')
        except urllib.error.HTTPError as e:
            if e.code in (429, 500, 502, 503, 504): time.sleep(3 * (i + 1)); continue
            return e.code, {}
        except Exception:
            time.sleep(3 * (i + 1))
    return -1, {}


basic = base64.b64encode(('%s:%s' % (os.environ['BLIZZ_ID'], os.environ['BLIZZ_SECRET'])).encode()).decode()
st, tok = get('https://oauth.battle.net/token', data=b'grant_type=client_credentials', basic=basic)
T = tok['access_token']
ns = 'namespace=dynamic-forever-us&locale=en_US'
lists = {}
for path in ('ruleset/%d/auctions/%d' % (RULESET, HOUSE), 'ruleset/%d/auctions/%d/commodities' % (RULESET, HOUSE)):
    s, j = get(B + path + '?' + ns, T)
    print(path, s, len(j.get('auctions', [])))
    for a in j.get('auctions', []):
        iid = a['item']['id']; q = a.get('quantity', 1) or 1
        unit = a.get('unit_price') or (a.get('buyout') and a['buyout'] // q)
        if not unit: continue
        lists.setdefault(iid, []).append((unit, q))

P = {}
for iid, L in lists.items():
    L.sort(); n = sum(q for _, q in L); cut = max(1, n // 4); acc = 0; typ = L[0][0]
    for u, q in L:
        acc += q; typ = u
        if acc >= cut: break
    P[str(iid)] = [L[0][0], typ, n]

# vendor sell prices for every item the profession guides mention
ids = set()
for f in glob.glob('*.html'):
    s = open(f, encoding='utf-8').read()
    m = re.search(r'const PROF=(\[.*?\]);\n', s)
    if m: ids |= set(int(x) for x in re.findall(r'"[^"]+", (\d{3,6}), \d', m.group(1)))
if os.path.exists('data/prof_routes.json'):
    ids |= set(int(x) for x in re.findall(r'"id": ?(\d{3,6})', open('data/prof_routes.json').read()))
cache_p = 'tools/sell_cache.json'
cache = json.load(open(cache_p)) if os.path.exists(cache_p) else {}
for iid in sorted(ids):
    if str(iid) in cache: continue
    s, j = get(B + 'item/%d?namespace=static-forever-us&locale=en_US' % iid, T)
    if s == 200: cache[str(iid)] = {'n': j.get('name'), 'v': j.get('sell_price', 0), 'buy': j.get('purchase_price', 0), 'q': (j.get('quality') or {}).get('type')}
    time.sleep(0.05)
json.dump(cache, open(cache_p, 'w'), separators=(',', ':'), sort_keys=True)
out = {'at': datetime.now(timezone.utc).strftime('%Y-%m-%dT%H:%MZ'), 'house': 'US Normal, Alliance (house %d)' % HOUSE,
       'p': P, 'v': {k: v['v'] for k, v in cache.items() if v.get('v')}}
os.makedirs('data', exist_ok=True)
json.dump(out, open('data/ah_prices.json', 'w'), separators=(',', ':'))
print('items priced', len(P), 'vendor', len(out['v']), 'size', os.path.getsize('data/ah_prices.json'))
