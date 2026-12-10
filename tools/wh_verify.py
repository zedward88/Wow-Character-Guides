"""Check our item stats against WoW Forever: read the Wowhead Forever tooltip feed for every gear item the guides
score (tools/item_fix_ids.json), slowly (one request every PACE seconds), and save the tooltip lines to
tools/item_fix_lines.json ({id: [name, quality, lines]}). Resumable. tools/item_fix.py turns it into data/item_fix.json."""
import json, re, time, html as H, urllib.request, urllib.error, os
PACE = 2.0
OUT = 'tools/item_fix_lines.json'
ids = json.load(open('tools/item_fix_ids.json'))
done = json.load(open(OUT)) if os.path.exists(OUT) else {}
def fetch(iid):
    req = urllib.request.Request('https://nether.wowhead.com/forever/tooltip/item/%d?locale=0' % iid,
                                 headers={'User-Agent': 'WoW-Character-Guides (github.com/zedward88; slow stat check)'})
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.loads(r.read())
def lines(t):
    t = re.sub(r'<br\s*/?>|</tr>|</table>|</div>|</p>|</td>|</th>', '\n', t or '')
    return [x for x in (re.sub(r'\s+', ' ', H.unescape(re.sub(r'<[^>]+>', '', y))).strip() for y in t.split('\n')) if x and not re.match(r'^(Sell Price|Dropped by|Drop Chance|Durability)', x)]
n = 0; fails = 0
for iid in ids:
    if str(iid) in done: continue
    try:
        j = fetch(iid); done[str(iid)] = [j.get('name'), j.get('quality'), lines(j.get('tooltip'))]; n += 1
    except urllib.error.HTTPError as e:
        if e.code == 404: done[str(iid)] = [None, None, []]; print('not on Wowhead Forever', iid)
        else:
            fails += 1; print('fail', iid, e)
            if fails > 10: break
    except Exception as e:
        fails += 1; print('fail', iid, e)
        if fails > 10: break
    if n % 100 == 0: json.dump(done, open(OUT, 'w'), separators=(',', ':'))
    time.sleep(PACE)
json.dump(done, open(OUT, 'w'), separators=(',', ':'))
print('read', n, 'total', len(done), 'fails', fails)
