"""One-off: which WoW Forever client builds does wago.tools (public DB2 export service) have, and can we get the
crafting tables as CSV? Writes data/wago_probe.json (small)."""
import json, urllib.request
UA = {'User-Agent': 'WowCharacterGuides/1.0 (https://zedward88.github.io/Wow-Character-Guides/)'}
def get(u, n=None):
    try:
        with urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=60) as r:
            b = r.read(); return r.status, b if n is None else b[:n]
    except Exception as e:
        return str(e), b''
out = {}
s, b = get('https://wago.tools/api/builds')
out['builds_status'] = s
try:
    j = json.loads(b); out['products'] = {k: [x.get('version') for x in v[:3]] for k, v in j.items()}
except Exception as e:
    out['builds_raw'] = b[:500].decode('utf8', 'replace')
prods = [k for k in out.get('products', {}) if 'forever' in k.lower() or 'classic' in k.lower()]
out['tables'] = {}
for k in prods:
    v = out['products'][k][0]
    for t in ('SkillLineAbility', 'SpellReagents'):
        s, b = get('https://wago.tools/db2/%s/csv?build=%s' % (t, v), 600)
        out['tables']['%s/%s/%s' % (k, v, t)] = [s, b.decode('utf8', 'replace')]
json.dump(out, open('data/wago_probe.json', 'w'), indent=1)
print(json.dumps(out, indent=1)[:3000])
