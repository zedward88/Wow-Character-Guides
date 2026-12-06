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
    ids = [r.get('id') for r in j.get('rulesets', [])]
    out['ruleset_ids'] = ids
    for rid in ids:
        s, j = q('/data/wow/ruleset/%s' % rid)
        out['tries'].append({'ruleset': rid, 'status': s, 'body': {k: v for k, v in j.items() if k != '_links'}})
        s, j = q('/data/wow/ruleset/%s/auctions/' % rid)
        houses = []
        for h in j.get('auctions', []):
            s2, j2 = q('/data/wow/ruleset/%s/auctions/%s' % (rid, h['id']))
            info = {k: v for k, v in j2.items() if k not in ('auctions', 'commodities', '_links')}
            s3, j3 = q('/data/wow/ruleset/%s/auctions/%s/commodities' % (rid, h['id']))
            # cheapest Linen Cloth (2589) and Copper Ore (2770) to compare with price sites
            cheap = {}
            for it in (2589, 2770, 2592, 2318):
                p = [a['unit_price'] for a in j3.get('auctions', []) if a['item']['id'] == it]
                cheap[it] = min(p) if p else None
            houses.append({'id': h['id'], 'name': h.get('name'), 'info': info, 'n': len(j2.get('auctions', [])), 'nc': len(j3.get('auctions', [])), 'cheapest': cheap})
        out['tries'].append({'ruleset': rid, 'houses': houses})
os.makedirs('data', exist_ok=True)
json.dump(out, open('data/api_test.json', 'w'), indent=1)
print(json.dumps(out, indent=1))
