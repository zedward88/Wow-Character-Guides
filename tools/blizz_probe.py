"""Test whether Blizzard's API has WoW Forever data.
Reads BLIZZ_ID and BLIZZ_SECRET from the environment (GitHub repo secrets).
Writes data/api_test.json, which contains no secrets."""
import os, json, base64, urllib.request, urllib.error


def get(url, token=None, data=None, basic=None):
    req = urllib.request.Request(url, data=data)
    if token:
        req.add_header('Authorization', 'Bearer ' + token)
    if basic:
        req.add_header('Authorization', 'Basic ' + basic)
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return r.status, json.loads(r.read() or b'{}')
    except urllib.error.HTTPError as e:
        return e.code, {}


basic = base64.b64encode(('%s:%s' % (os.environ['BLIZZ_ID'], os.environ['BLIZZ_SECRET'])).encode()).decode()
st, tok = get('https://oauth.battle.net/token', data=b'grant_type=client_credentials', basic=basic)
out = {'token_status': st, 'tries': []}
T = tok.get('access_token')
if T:
    paths = ['/data/wow/realm/index', '/data/wow/connected-realm/index', '/data/wow/auctions/commodities',
             '/data/wow/auctions', '/data/wow/auction-house/index', '/data/wow/region/index']
    for ns in ['dynamic-forever-us', 'dynamic-us', 'dynamic-classicforever-us', 'dynamic-wowforever-us', 'dynamic-classic-forever-us']:
        for path in paths:
            s, j = get('https://us.api.blizzard.com%s?namespace=%s&locale=en_US' % (path, ns), T)
            keys = list(j.keys())[:8]
            sample = {}
            for k in ('realms', 'connected_realms', 'auctions', 'auction_houses', 'regions'):
                if k in j:
                    v = j[k]
                    sample[k + '_count'] = len(v)
                    sample[k + '_first'] = [(x.get('name') or x.get('href', '')[-50:] or str(x)[:120]) if isinstance(x, dict) else str(x)[:80] for x in v[:5]]
            out['tries'].append({'namespace': ns, 'path': path, 'status': s, 'keys': keys, 'sample': sample})
os.makedirs('data', exist_ok=True)
json.dump(out, open('data/api_test.json', 'w'), indent=1)
print(json.dumps(out, indent=1))
