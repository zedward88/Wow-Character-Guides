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
    IDS = [728, 2697, 2698, 2699, 2700, 2701, 2889, 3678, 3679, 3680, 3681, 3682, 3683, 3734, 4355, 4609, 5485, 5489, 5528, 5640, 5642, 5643, 5771, 5772, 5786, 5787, 5788, 5789, 5973, 6039, 6047, 6053, 6054, 6055, 6056, 6057, 6068, 6270, 6272, 6274, 6275, 6325, 6326, 6328, 6329, 6330, 6342, 6349, 6368, 6369, 6377, 6401, 6474, 6475, 6892, 7087, 7088, 7089, 7114, 7289, 7290, 7361, 7362, 7451, 7560, 7561, 7613, 7742, 7995, 8030, 8385, 8409, 9300, 9301, 9302, 9303, 9304, 9305, 10311, 10314, 10317, 10318, 10321, 10323, 10325, 10326, 10602, 10607, 10609, 10728, 10858, 11039, 11101, 11163, 11223, 12162, 12163, 12164, 12228, 12229, 12231, 12233, 12239, 12240, 12703, 12819, 12823, 12958, 13288, 13308, 13309, 13310, 13311, 13477, 13478, 13480, 13482, 13483, 13485, 13501, 13939, 13940, 13941, 13942, 13943, 13945, 13946, 13947, 13948, 13949, 14468, 14469, 14472, 14481, 14483, 14488, 14526, 14627, 14630, 14634, 14635, 14639, 15724, 15725, 15726, 15729, 15734, 15735, 15740, 15741, 15751, 15756, 15758, 15759, 15762, 16041, 16042, 16046, 16047, 16050, 16072, 16083, 16084, 16110, 16111, 16112, 16113, 16217, 16221, 16224, 16243, 16767, 17017, 17018, 17022, 17023, 17025, 17049, 17051, 17052, 17053, 17059, 17060, 17062, 17200, 17201, 18046, 18160, 18239, 18487, 18648, 18649, 18650, 18651, 18652, 18656, 18731, 18949, 19027, 19203, 19205, 19206, 19207, 19208, 19209, 19210, 19211, 19212, 19216, 19217, 19219, 19220, 19328, 19329, 19330, 19331, 19332, 19333, 19442, 19444, 19446, 19447, 19448, 19449, 19764, 19765, 19766, 19769, 19770, 19771, 19772, 19773, 19776, 19777, 19778, 19779, 19780, 19781, 20000, 20001, 20011, 20012, 20013, 20014, 20040, 20382, 20506, 20507, 20508, 20509, 20510, 20511, 20576, 20732, 20733, 20752, 20753, 20754, 20755, 20756, 20757, 20758, 20761, 21099, 21219, 21358, 22209, 22214, 22307, 22308, 22310, 22312, 22683, 22766, 22767, 22768, 22769, 22770, 22771, 22772, 22773, 22774]
    for iid in IDS:
        s, j = get('%s/data/wow/item/%d?namespace=static-forever-us&locale=en_US' % (B, iid), T)
        out['tries'].append({'item': iid, 'status': s, 'body': {k: j.get(k) for k in ('id', 'name', 'quality', 'level', 'required_level', 'purchase_price', 'sell_price', 'preview_item') if k in j}})
os.makedirs('data', exist_ok=True)
json.dump(out, open('data/api_test.json', 'w'), indent=1)
print(json.dumps(out, indent=1))
