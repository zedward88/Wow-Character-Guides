"""Where things come from: recipe sources (pattern_src.json), trainers for the craft cards (gear_alt.json 'tr') and quest items (quests.json 'how').
Used by build_overlay.py. Sources: QuestieDB for WoW Forever; the crafts in data/prof_money.json; the original game's trade goods."""
import re
ZI = {2557: 'Dire Maul', 1584: 'Blackrock Depths', 1583: 'Blackrock Spire', 2017: 'Stratholme', 2057: 'Scholomance', 1176: "Zul'Farrak", 2100: 'Maraudon', 1477: 'the Sunken Temple', 1417: 'the Sunken Temple', 1337: 'Uldaman', 209: 'Shadowfang Keep', 796: 'Scarlet Monastery',
      722: 'Razorfen Downs', 491: 'Razorfen Kraul', 133: 'Gnomeregan', 717: 'the Stockade', 719: 'Blackfathom Deeps', 1581: 'the Deadmines', 718: 'Wailing Caverns'}
RAID = {2717, 1977, 19, 2677, 2159, 3428, 3429, 3456, 1977, 309}
AH = 'Check the Auction House too'
def join(L): L = list(L); return L[0] if len(L) == 1 else ', '.join(L[:-1]) + ' and ' + L[-1]
def zone_of(n, zid, Zn):
    z = zid(n.get('zoneID')); z = z if isinstance(z, int) else None
    if not z and isinstance(n.get('spawns'), dict):
        for k in n['spawns']:
            z = int(k) if str(k).isdigit() else zid(k); break
    return z, ZI.get(z) or Zn.get(str(z))
def patterns(C, old, I, N, Q, zid, Zn, bosses, spot):
    """C: crafts (gear_alt shape). bosses: boss name -> dungeon name. Returns {pattern id: [kind, text, map or null]} for those without a known source."""
    known = {v[2]['n']: v[2] for v in old.values() if v[0] == 'favor' and v[2]}; out = {}
    for i, x in C.items():
        pid = x[5] if len(x) > 5 else 0
        if not pid or x[4] or (str(pid) in old and old[str(pid)][0] != 'none'): continue
        r = I.get(int(pid)) or {}; nd = [n for n in r.get('npcDrops') or [] if n in N]; vd = [v for v in r.get('vendors') or [] if v in N]; qr = [q for q in r.get('questRewards') or [] if q in Q] if isinstance(r.get('questRewards'), list) else []
        src = None
        if 200000 <= int(i) < 250000: src = ['none', 'Source not known yet', None]   # Season of Discovery leftovers: their old sources aren't in WoW Forever
        fav = next((v for v in vd if N[v]['name'] in known), None)
        if not src and fav: k = known[N[fav]['name']]; src = ['favor', "Buy it with Merchant's Favor from %s, Three Corners (Redridge)" % k['n'], k]
        ok = [v for v in vd if N[v].get('friendlyToFaction') != 'H']
        if not src and ok:
            v = ok[0]; z, p = spot(N[v].get('spawns')); zn = Zn.get(str(z)) or zone_of(N[v], zid, Zn)[1]; nm = N[v]['name']
            src = ['vendor', 'Buy it from %s%s%s' % (nm, ' (%s)' % zn if zn else '', '. You need reputation with the Timbermaw furbolgs' if nm == 'Meilosh' else ''), {'n': nm, 'sub': N[v].get('subName') or 'Vendor', 'zn': zn, 'z': z, 'x': p[0][0], 'y': p[0][1], 'id': v} if z and p and zn else None]
        if not src and nd:
            D = [bosses[N[n]['name']] for n in nd if N[n]['name'] in bosses]; names = list(dict.fromkeys(N[n]['name'] for n in nd))
            zs = [zone_of(N[n], zid, Zn) for n in nd]; pre = [z for z in zs if z[0] not in RAID and z[1]]; zn = list(dict.fromkeys(z[1] for z in pre))
            if len(nd) > 4 and len(D) >= .7 * len(nd): src = ['dungeon', 'A rare drop from any boss in %s. %s' % (join(sorted(set(D))), AH), None]
            elif len(names) <= 4 and zn: src = ['drop', 'Drops from %s in %s' % (join(names), join(zn[:3])), None]
            elif len(names) <= 4: src = ['drop', 'Drops from %s' % join(names), None]
            elif 0 < len(zn) <= 3: src = ['drop', 'Drops from many enemies in %s. %s' % (join(zn), AH), None]
            elif len(nd) >= 15: src = ['world', 'A rare drop from many different enemies%s, so check the Auction House' % (' around level %d and up' % min((N[n].get('minLevel') or 60) for n in nd) if min((N[n].get('minLevel') or 60) for n in nd) >= 30 else ''), None]
            else: src = ['drop', 'Drops from enemies in %s%s. %s' % (join(zn[:4]), ', and in raids' if len(pre) < len(zs) else '', AH), None] if zn else ['world', 'A rare drop, mostly in raids. Check the Auction House', None]
        if not src and qr: src = ['quest', 'Quest reward: %s' % Q[qr[0]]['name'], None]
        if int(pid) == 18515: src = None   # Mongoose Boots: a Dire Maul book reward in the original game, not confirmed
        out[str(pid)] = src or ['none', 'Source not known yet', None]
    return out
def trainer_rows(T):
    out = {}
    for t in T:
        if t['p'] in ('Skinning', 'Mining', 'Herbalism', 'Fishing') or not t.get('r') or t.get('spec'): continue
        out.setdefault(t['p'], []).append([t['n'], t['sub'], t['zn'], t['z'] if t.get('x') else 0, round(t.get('x') or 0, 1), round(t.get('y') or 0, 1), t['id'], max(t['r'])])
    for L in out.values(): L.sort(key=lambda t: t[7])
    return out
# plain trade goods the quests ask for
GOODS = [(r'\b(Copper|Tin|Bronze|Iron|Steel|Silver|Gold|Mithril|Truesilver|Thorium|Arcanite) Bar$', 'Smelted by miners. Buy it on the Auction House if you can\'t make it'), (r'\bOre$|Dense Stone|Solid Stone|Heavy Stone|Rough Stone|Coarse Stone', 'Mined from ore veins. Also on the Auction House'),
         (r'(Leather|Hide|Scale|Scales)$', 'Skinned from animals. Also on the Auction House'), (r'(Linen|Wool|Silk|Mageweave|Runecloth|Felcloth)( Cloth)?$', 'Drops from humanoid enemies around that level. Also on the Auction House'),
         (r'(Dust|Essence|Shard)$', 'From taking apart (disenchanting) magic gear. Also on the Auction House'), (r'Mark of Honor', 'You get it from battlegrounds')]
KNOWN = {12844: 'Turn in Scourgestones to the Argent Dawn in the Plaguelands to get these', 20725: 'From taking apart (disenchanting) epic gear. Also on the Auction House', 11562: "Made from Un'Goro power crystals"}
FISH = {16967, 16968, 16969, 16970, 13755}
def how(q, o, I, PROF, wiki=None, Q={}):
    """One line for a quest item with no known source."""
    i = o['id']; x = I.get(i) or {}; n = o['n']
    if wiki or i in KNOWN: return wiki or KNOWN[i]
    if i in FISH: return 'Fish it up. The quest text says where'
    if i in PROF: return 'Made with %s %d. You can also check the Auction House' % PROF[i]
    if x.get('itemDrops'):
        c = [I[y]['name'] for y in x['itemDrops'][:3] if y in I]
        if c: return 'Inside: ' + join(c)
    if x.get('class') != 12:
        for p, t in GOODS:
            if re.search(p, n): return t
    if n == 'Pristine Hide of the Beast': return 'Skin The Beast in Upper Blackrock Spire'
    t = q.get('txt') or ''
    if x.get('class') == 12 and re.search(r'\b(use|using|combine|capture|collect a sample|fill|charge|energi[sz]e|imbue|snapshot|create|enchant|place|activate|complete|examine|read)\b', t, re.I): return 'You get it by doing what the quest says, not from a drop'
    if x.get('class') == 12 and (x.get('questStarts') or i in {s.get('id') for s in q.get('s') or []}): return 'You already have it when you take this quest'
    qr = [y for y in x.get('questRewards') or [] if y in Q] if isinstance(x.get('questRewards'), list) else []
    if qr: return 'Reward from the quest ' + Q[qr[0]]['name']
    if re.search(r'Mark of Honor$', n): return 'You get it from battlegrounds'
    if x.get('class') == 12 and re.search(r'\b(find|collect|gather|recover|retrieve|locate|steal|bring|acquire|obtain|take)\b', t, re.I): return "No enemy is listed for this one, so look for it at the place the quest names"
    return None
