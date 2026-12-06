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
    B = 'https://us.api.blizzard.com'
    def q(path, ns='dynamic-forever-us'):
        return get('%s%s%snamespace=%s&locale=en_US' % (B, path, '&' if '?' in path else '?', ns), T)
    s, j = q('/data/wow/ruleset/index')
    out['tries'].append({'path': '/data/wow/ruleset/index', 'status': s, 'body': j})
    ids = [r.get('id') for r in j.get('rulesets', [])] or list(range(1, 9))
    for rid in ids[:8]:
        s, j = q('/data/wow/ruleset/%s/auctions/' % rid)
        out['tries'].append({'path': '/data/wow/ruleset/%s/auctions/' % rid, 'status': s, 'body': {k: v for k, v in j.items() if k != '_links'}})
        for h in j.get('auctions', [])[:3]:
            hid = h.get('id')
            s2, j2 = q('/data/wow/ruleset/%s/auctions/%s' % (rid, hid))
            a = j2.get('auctions', [])
            s3, j3 = q('/data/wow/ruleset/%s/auctions/%s/commodities' % (rid, hid))
            c = j3.get('auctions', [])
            out['tries'].append({'house': h, 'status': [s2, s3], 'auctions': len(a), 'commodities': len(c),
                                 'sample': (a[:2] + c[:2])})
os.makedirs('data', exist_ok=True)
json.dump(out, open('data/api_test.json', 'w'), indent=1)
print(json.dumps(out, indent=1))
