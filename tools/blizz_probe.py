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
    for ns in ['forever', 'classic', 'classic1x', 'classicann']:
        for kind in ['static', 'dynamic']:
            n = '%s-%s-us' % (kind, ns)
            path = '/data/wow/item/2589' if kind == 'static' else '/data/wow/connected-realm/index'
            s, j = get('https://us.api.blizzard.com%s?namespace=%s&locale=en_US' % (path, n), T)
            sample = j.get('name') if kind == 'static' else [c.get('href', '').split('?')[0][-40:] for c in j.get('connected_realms', [])[:10]]
            out['tries'].append({'namespace': n, 'path': path, 'status': s, 'sample': sample})
os.makedirs('data', exist_ok=True)
json.dump(out, open('data/api_test.json', 'w'), indent=1)
print(json.dumps(out, indent=1))
