"""Probe Blizzard's API: raw quest data for a few quests (how quest rewards are laid out), in the Forever and
Classic namespaces. Reads BLIZZ_ID and BLIZZ_SECRET from the environment. Writes data/api_test.json (no secrets)."""
import os, json, base64, urllib.request, urllib.error


def get(url, token=None, data=None, basic=None):
    req = urllib.request.Request(url, data=data)
    if token: req.add_header('Authorization', 'Bearer ' + token)
    if basic: req.add_header('Authorization', 'Basic ' + basic)
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return r.status, json.loads(r.read() or b'{}')
    except urllib.error.HTTPError as e:
        return e.code, {}


basic = base64.b64encode(('%s:%s' % (os.environ['BLIZZ_ID'], os.environ['BLIZZ_SECRET'])).encode()).decode()
st, tok = get('https://oauth.battle.net/token', data=b'grant_type=client_credentials', basic=basic)
out = {'token_status': st, 'quests': {}}
T = tok.get('access_token')
if T:
    for ns in ('static-forever-us', 'static-classic1x-us'):
        for q in (166, 2040, 214, 1654):
            s, j = get('https://us.api.blizzard.com/data/wow/quest/%d?namespace=%s&locale=en_US' % (q, ns), T)
            out['quests']['%s/%d' % (ns, q)] = {'status': s, 'rewards': j.get('rewards'), 'keys': list(j.keys())}
os.makedirs('data', exist_ok=True)
json.dump(out, open('data/api_test.json', 'w'), indent=1)
print(json.dumps(out, indent=1)[:3000])
