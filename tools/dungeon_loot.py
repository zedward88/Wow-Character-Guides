"""Build data/dungeon_loot.json: each guide dungeon's bosses (run order) with their drops.
Drop lists: Dungeon Codex add-on (tools/dcx/boss_loot.json). Item details: data/loot_items.json (Blizzard API).
Trash is left out: gray/white items, except recipes and quest items. Items that many bosses share
(dungeon-wide random drops) go in a separate 'shared' list."""
import json, re, collections
G = json.load(open('data/dungeon_guides.json'))
BL = json.load(open('tools/dcx/boss_loot.json'))
I = {int(k): v for k, v in json.load(open('data/loot_items.json')).items()}
norm = lambda s: re.sub(r'[^a-z0-9]', '', s.lower())
cnt = collections.Counter(i for L in BL.values() for b in L for i in set(b['loot']))
keep = lambda i: i in I and (I[i]['q'] not in ('POOR', 'COMMON') or I[i].get('cls') in ('Recipe', 'Quest'))
used = set(); out = {}
for d in G['d']:
    src = BL.get(str(d['z']), [])
    by = {norm(b['n']): b for b in src}
    rows, taken = [], set()
    for i, ob in enumerate(d['bosses'], 1):
        k = norm(ob['n']); b = by.get(k)
        if not b:
            b = next((v for kk, v in by.items() if kk not in taken and (kk in k or k in kk)), None)
        if b: taken.add(norm(b['n']))
        loot = [x for x in (b['loot'] if b else []) if keep(x)]
        rows.append({'i': i, 'n': ob['n'], 'opt': ob['opt'], 'rare': bool(ob.get('mv') and ob['mv'][0] == 'r'),
                     'loot': [x for x in loot if cnt[x] < 3], 'shared': [x for x in loot if cnt[x] >= 3], 'nf': [x for x in (b['loot'] if b else []) if x not in I and cnt[x] < 3]})
    if not d.get('grp'):  # extra bosses the add-on knows that our list does not
        for b in src:
            if norm(b['n']) in taken: continue
            loot = [x for x in b['loot'] if keep(x)]
            if loot or [x for x in b['loot'] if x not in I]:
                rows.append({'i': None, 'n': b['n'], 'opt': True, 'rare': b['rare'], 'loot': [x for x in loot if cnt[x] < 3], 'shared': [x for x in loot if cnt[x] >= 3], 'nf': [x for x in b['loot'] if x not in I and cnt[x] < 3]})
    for r in rows: used.update(r['loot'] + r['shared'])
    out[d['k']] = rows
items = {}
for i in used:
    it = dict(I[i]); m = re.search(r'(\d+)', it.get('req') or ''); it['rl'] = int(m.group(1)) if m else None
    items[str(i)] = {k: v for k, v in it.items() if v not in (None, [], '')}
json.dump({'v': 1, 'src': 'Drops: Dungeon Codex add-on (GPL-2.0). Items: Blizzard WoW Forever game data.', 'd': out, 'items': items},
          open('data/dungeon_loot.json', 'w'), separators=(',', ':'), ensure_ascii=False)
print(len(items), 'items;', {k: sum(len(r['loot']) for r in v) for k, v in out.items()})
