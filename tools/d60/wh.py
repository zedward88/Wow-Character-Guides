"""Level 40-60 items that Blizzard's API lacks or only has with old Classic stats, from Wowhead's Forever tooltip feed.
Same reader and pace as tools/wh_items.py (one request every 4 seconds). Writes tools/d60/wh.json."""
import json, os, re, time
src = open('tools/wh_items.py').read().split("I = json.load(open('data/loot_items.json'))")[0]
exec(src)
P = 'tools/d60/wh.json'
O = json.load(open(P)) if os.path.exists(P) else {}
for i in json.load(open('tools/d60/wh60.json')):
    if str(i) in O: continue
    try:
        o = parse(fetch(i))
        if o.get('n'): O[str(i)] = o
    except Exception as e: print('skip', i, e)
    time.sleep(PACE)
json.dump(O, open(P, 'w'), separators=(',', ':'), ensure_ascii=False); print(len(O))
