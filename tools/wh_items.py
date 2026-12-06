"""Slowly fill in WoW Forever items that Blizzard's API does not have yet, from Wowhead's tooltip feed.
Colin approved this (Dec 6, 2026): small batches, paced, only items we are missing. Each run takes at most
BATCH items from the queue (dungeon loot ids not in data/loot_items.json), waits PACE seconds between
requests, then rebuilds data/dungeon_loot.json."""
import json, re, time, html as H, urllib.request, subprocess
BATCH, PACE = 25, 4
QN = {0: 'POOR', 1: 'COMMON', 2: 'UNCOMMON', 3: 'RARE', 4: 'EPIC', 5: 'LEGENDARY'}
SLOTS = {'Head', 'Neck', 'Shoulder', 'Back', 'Chest', 'Robe', 'Wrist', 'Hands', 'Waist', 'Legs', 'Feet', 'Finger', 'Trinket',
         'One-Hand', 'Two-Hand', 'Main Hand', 'Off Hand', 'Held In Off-hand', 'Ranged', 'Thrown', 'Relic', 'Shirt', 'Tabard'}


def fetch(iid):
    req = urllib.request.Request('https://nether.wowhead.com/forever/tooltip/item/%d?locale=0' % iid,
                                 headers={'User-Agent': 'WoW-Character-Guides (github.com/zedward88; slow batch, missing items only)'})
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.loads(r.read())


def parse(j):
    t = j.get('tooltip') or ''
    t = re.sub(r'<br\s*/?>|</tr>|</table>|</div>|</p>', '\n', t)
    t = re.sub(r'<table', '\n<table', t)
    t = re.sub(r'</td>\s*<th[^>]*>', '\t', t)
    t = re.sub(r'</td>', '\n', t)
    lines = [x for x in (H.unescape(re.sub(r'<[^>]+>', '', y)).strip() for y in t.split('\n')) if x]
    o = {'n': j.get('name'), 'q': QN.get(j.get('quality')), 'icon': j.get('icon'), 'stats': [], 'spells': [], 'src': 'wowhead'}
    for x in lines[1:]:
        a, _, b = x.partition('\t')
        if a in SLOTS:
            o['slot'] = a; o['type'] = b or None
        elif x.startswith('Binds '): o['bind'] = x
        elif x.startswith('Unique'): o['unique'] = x
        elif re.search(r'^\d+ Armor$', x): o['armor'] = x
        elif 'Damage' in a and b.startswith('Speed'): o['dmg'], o['spd'] = a, b
        elif re.match(r'^\(.*damage per second\)$', x): o['dps'] = x
        elif re.match(r'^[+-]\d+ ', x): o['stats'].append(x)
        elif re.match(r'^(Equip|Use|Chance on hit):', x): o['spells'].append(x)
        elif x.startswith('Durability'): o['dur'] = x
        elif x.startswith('Requires Level'): o['req'] = x
        elif x.startswith('Item Level'):
            m = re.search(r'(\d+)', x); o['ilvl'] = int(m.group(1)) if m else None
        elif x.startswith('"') and x.endswith('"'): o['desc'] = x.strip('"')
    if re.match(r'^(Pattern|Plans|Recipe|Schematic|Formula|Manual|Design):', o['n'] or ''):
        o = {k: v for k, v in o.items() if k in ('n', 'q', 'icon', 'src', 'bind', 'req', 'ilvl')}
        o.update({'slot': 'Non-equippable', 'cls': 'Recipe', 'stats': [], 'spells': [x for x in lines if x.startswith('Use: Teaches')][:1]})
    elif not o.get('slot'):
        o['slot'] = 'Non-equippable'
    return o


I = json.load(open('data/loot_items.json'))
ids = json.load(open('tools/dcx/loot_ids.json'))
queue = [i for i in ids if str(i) not in I]
done = 0
for iid in queue[:BATCH]:
    try:
        o = parse(fetch(iid))
        if o.get('n'):
            I[str(iid)] = o; done += 1
    except Exception as e:
        print('skip', iid, e)
    time.sleep(PACE)
json.dump(I, open('data/loot_items.json', 'w'), separators=(',', ':'), ensure_ascii=False)
print('added', done, 'left in queue', len(queue) - done)
subprocess.run(['python3', 'tools/dungeon_loot.py'], check=True)
