"""Blizzard's WoW Forever item data gives icons as file numbers (e.g. 134743), but the icon images are served by
name (e.g. inv_misc_pelt_wolf_01). This looks the numbers up in the game client's own file list
(ManifestInterfaceData, via wago.tools) and rewrites the icon fields in data/loot_items.json and
data/prof_items.json to names. Safe to run again: names are left alone. Also writes data/icon_names.json."""
import csv, io, json, os, urllib.request
UA = {'User-Agent': 'WowCharacterGuides/1.0 (https://zedward88.github.io/Wow-Character-Guides/)'}
def get(u):
    with urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=300) as r:
        return r.read().decode('utf8')
FILES = ['data/loot_items.json', 'data/prof_items.json']
need = set()
data = {}
for f in FILES:
    if os.path.exists(f):
        data[f] = json.load(open(f))
        need |= {str(v.get('icon')) for v in data[f].values() if str(v.get('icon') or '').isdigit()}
cache_p = 'data/icon_names.json'
names = json.load(open(cache_p)) if os.path.exists(cache_p) else {}
if need - set(names):
    B = json.loads(get('https://wago.tools/api/builds'))['wowf'][0]['version']
    for r in csv.DictReader(io.StringIO(get('https://wago.tools/db2/ManifestInterfaceData/csv?build=%s' % B))):
        if r['ID'] in need:
            names[r['ID']] = r['FileName'].rsplit('.', 1)[0].lower()
fixed = 0
for f, d in data.items():
    for v in d.values():
        k = str(v.get('icon') or '')
        if k.isdigit() and k in names: v['icon'] = names[k]; fixed += 1
    json.dump(d, open(f, 'w'), separators=(',', ':'))
json.dump(names, open(cache_p, 'w'), separators=(',', ':'), sort_keys=True)
print('icons named', fixed, 'still numeric', len(need - set(names)))
