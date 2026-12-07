"""Probe: does Blizzard's API serve WoW Forever (and Classic) auction houses? Lists connected realms per namespace
and the auction houses of the first few, with a count of auctions. Writes data/ah_probe.json (no secrets)."""
import os, json, base64, urllib.request, urllib.error


def get(url, token=None, data=None, basic=None):
    req = urllib.request.Request(url, data=data)
    if token: req.add_header('Authorization', 'Bearer ' + token)
    if basic: req.add_header('Authorization', 'Basic ' + basic)
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            return r.status, json.loads(r.read() or b'{}')
    except urllib.error.HTTPError as e:
        return e.code, {}
    except Exception as e:
        return -1, {'err': str(e)}


basic = base64.b64encode(('%s:%s' % (os.environ['BLIZZ_ID'], os.environ['BLIZZ_SECRET'])).encode()).decode()
st, tok = get('https://oauth.battle.net/token', data=b'grant_type=client_credentials', basic=basic)
T = tok.get('access_token'); out = {'token_status': st, 'ns': {}}
B = 'https://us.api.blizzard.com/data/wow/'
for ns in ('dynamic-forever-us', 'dynamic-classic-us', 'dynamic-classic1x-us'):
    s, idx = get(B + 'connected-realm/index?namespace=%s&locale=en_US' % ns, T)
    o = {'status': s, 'realms': []}
    for cr in (idx.get('connected_realms') or [])[:40]:
        cid = cr['href'].split('connected-realm/')[1].split('?')[0]
        s2, j = get(B + 'connected-realm/%s?namespace=%s&locale=en_US' % (cid, ns), T)
        names = [r.get('name') for r in j.get('realms', [])]
        s3, ah = get(B + 'connected-realm/%s/auctions/index?namespace=%s&locale=en_US' % (cid, ns), T)
        houses = [{'id': a.get('id'), 'name': a.get('name')} for a in ah.get('auctions', [])]
        r = {'id': cid, 'names': names, 'ah_status': s3, 'houses': houses}
        if houses:
            s4, a = get(B + 'connected-realm/%s/auctions/%s?namespace=%s&locale=en_US' % (cid, houses[0]['id'], ns), T)
            r['first_house'] = {'status': s4, 'count': len(a.get('auctions', [])), 'sample': (a.get('auctions') or [])[:2]}
        o['realms'].append(r)
    out['ns'][ns] = o
os.makedirs('data', exist_ok=True)
json.dump(out, open('data/ah_probe.json', 'w'), indent=1)
print(json.dumps(out, indent=1)[:4000])
