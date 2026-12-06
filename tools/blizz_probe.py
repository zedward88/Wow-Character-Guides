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
    for qid in (94373, 94374, 94375, 94449, 94465, 94466, 94467, 94468, 94494, 94495, 94497, 94499, 94500, 94501, 94502, 94503, 94505, 94789, 96264, 96135, 96016, 79358, 96243):
        s, j = get('%s/data/wow/quest/%d?namespace=static-forever-us&locale=en_US' % (B, qid), T)
        out['tries'].append({'quest': qid, 'status': s, 'body': {k: v for k, v in j.items() if k != '_links'}})
os.makedirs('data', exist_ok=True)
json.dump(out, open('data/api_test.json', 'w'), indent=1)
print(json.dumps(out, indent=1))
