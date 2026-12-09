"""Build data/pattern_src.json: where each crafting pattern really comes from (Wowhead WoW Forever recipe lists, Dec 9 2026).
{pattern id: [kind, text, map or null]}; kind is favor | vendor | drop | world | quest | mixed | none.
map = {n, sub, zn, z, x, y, id} for a vendor the guide can show on its map."""
import json, re
Z = json.load(open('quests.json'))['zones']
Z.update({'1637': 'Orgrimmar', '1584': 'Blackrock Depths', '721': 'Gnomeregan', '2557': 'Dire Maul', '2017': 'Stratholme', '796': 'Scarlet Monastery',
          '209': 'Shadowfang Keep', '405': 'Desolace', '215': 'Mulgore', '1519': 'Stormwind', '1537': 'Ironforge'})
# Merchant's Favor vendors in Three Corners, Redridge (Alliance side), from Wowhead NPC tooltips
FAV = {'Leatherworking': ['Daniel Stitchsong', 256734, 10.0, 72.5], 'Blacksmithing': ['Stondry Darkhammer', 256730, 10.4, 74.5],
       'Tailoring': ['Mivin Shadowweave', 256735, 10.0, 72.6], 'Engineering': ['Fritz Fizzle', 256733, 10.4, 74.4]}
# Drop details read from Wowhead item pages (Dec 9 2026). Chances are Wowhead's sample counts.
DETAIL = {
 4299: "A rare world drop (under 1%) from hundreds of enemies, so check the Auction House",
 4300: "A rare world drop (under 1%) from hundreds of enemies, so check the Auction House",
 4346: "A rare world drop (under 1%) from hundreds of enemies, so check the Auction House",
}
# Which dungeons' bosses drop each pattern: Dungeon Codex add-on loot tables (tools/dcx/boss_loot.json, GPL-2.0)
DN = {1581: 'the Deadmines', 717: 'the Stockade', 719: 'Blackfathom Deeps', 721: 'Gnomeregan', 796: 'Scarlet Monastery', 16919: 'Hall of Thanes',
      16732: 'the Excavation Site', 16544: 'City of Dalaran', 16550: 'the Drowned City', 1337: 'Uldaman',
      718: 'Wailing Caverns', 209: 'Shadowfang Keep', 491: 'Razorfen Kraul', 722: 'Razorfen Downs', 2437: 'Ragefire Chasm'}
HORDE = {718, 209, 491, 722, 2437, 16611}
BLD = {}
for z, L in json.load(open('tools/dcx/boss_loot.json')).items():
    for b in L:
        for i in b['loot']: BLD.setdefault(i, set()).add(int(z))
def dungeon_text(pid):
    zs = BLD.get(pid)
    if not zs: return None
    al = [DN[z] for z in sorted(zs, key=lambda z: list(DN).index(z) if z in DN else 99) if z in DN and z not in HORDE]
    hz = [z for z in zs if z in HORDE]
    if not al and not hz: return None
    t = 'A rare drop from any boss in ' + (', '.join(al[:-1]) + ' or ' + al[-1] if len(al) > 1 else al[0]) if al else 'A rare drop from bosses in Horde-side dungeons only'
    if al and hz: t += ' (and some Horde-side dungeons)'
    return t + '. Check the Auction House too'
RC = json.load(open('data/recipes.json'))
VEND = {}
for prof, L in RC.items():
    for r in L:
        if r.get('id') and r.get('v'): VEND[r['id']] = r['v']
out = {}; prof = None
for line in open('tools/pattern_src_raw.txt'):
    line = line.rstrip('\n')
    if line.startswith('## '): prof = line[3:].strip(); continue
    if not line or line.startswith('#'): continue
    head, ids = line.split(' = '); srcs, _, more = head.partition(':')
    S = set(filter(None, srcs.split(',')))
    who = []
    for m in filter(None, more.split('^')):
        n, _, rest = m.partition('@'); nid, _, z = rest.partition('/'); boss = z.endswith('b'); z = z.rstrip('b')
        who.append((n, nid, z, boss))
    for pid in map(int, ids.split()):
        kind, text, mp = 'none', 'Source not known yet', None
        names = [w for w in who if w[0]]
        if S == {'5'} or (S >= {'5'} and not names and pid >= 250000):
            if not names and pid >= 250000:
                f = FAV[prof]; kind = 'favor'; text = f"Buy it with Merchant's Favor from {f[0]}, Three Corners (Redridge)"
                mp = {'n': f[0], 'sub': prof + " patterns for Merchant's Favor", 'zn': 'Redridge Mountains', 'z': 44, 'x': f[2], 'y': f[3], 'id': f[1]}
            elif not names and pid in VEND:
                v = VEND[pid][0]; kind = 'vendor'; text = f"Buy it from {v['n']} ({v.get('zn', '')})"
                mp = {'n': v['n'], 'sub': v.get('sub', ''), 'zn': v.get('zn', ''), 'z': v.get('z'), 'x': v.get('x'), 'y': v.get('y'), 'id': v.get('id')}
            elif names:
                n = names[0]; kind = 'vendor'; text = f"Buy it from {n[0]}" + (f" ({Z.get(n[2], '')})" if Z.get(n[2]) else '')
            else: kind = 'vendor'; text = 'Sold by a vendor'
        elif S == {'4'} or (S >= {'4'} and names and '2' not in S):
            kind = 'quest'; text = 'Quest reward' + (f": {names[0][0]}" if names else '')
        elif '2' in S and not names:
            dt = dungeon_text(pid); kind = 'dungeon' if dt else 'world'; text = dt or DETAIL.get(pid) or 'A rare drop (under 2%) from many different enemies, so check the Auction House'
        elif '2' in S and names:
            n = names[0]; zn = Z.get(n[2], '')
            kind = 'drop'; text = f"Drops from {n[0]}" + (f" in {zn}" if zn else '') + (' (a boss)' if n[3] else '')
            if len(names) > 1 and '5' in S: text += f", or buy it from {names[1][0]}"
        if S >= {'2', '5'} and not names:
            kind = 'mixed'; text = 'Drops from enemies, and some vendors sell it'
            if pid in VEND:
                v = VEND[pid][0]; text = f"Buy it from {v['n']} ({v.get('zn', '')}), or find it as a drop"
                mp = {'n': v['n'], 'sub': v.get('sub', ''), 'zn': v.get('zn', ''), 'z': v.get('z'), 'x': v.get('x'), 'y': v.get('y'), 'id': v.get('id')}
        out[pid] = [kind, text, mp]
json.dump(out, open('data/pattern_src.json', 'w'), separators=(',', ':'), ensure_ascii=False)
from collections import Counter
print(len(out), Counter(v[0] for v in out.values()))
for k in (252817, 252801, 252823, 251430, 7361, 253896, 280326): print(k, out.get(k))
