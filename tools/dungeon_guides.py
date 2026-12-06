"""Build data/dungeon_guides.json for dungeon.js (the Dungeon Guide).

Inputs: QuestieDB Forever (data/Forever/*.lua plus src/corrections/Forever/*), quests.json,
data/dungeons.json, data/routes.json. Boss lists and tips are written by hand below (classic
run order; Forever-only dungeons from warcrafttavern.com's WoW Forever guides).
QuestieDB stores every spawn inside an instance as (-1,-1), so boss map coordinates are not in
any source here: bosses carry "xy": null until someone places them (open the guide with
?dgpins=1 to click positions onto the map and copy them out).

Usage: python3 tools/dungeon_guides.py /path/to/QuestieDB [repo_dir]
"""
import json, re, sys, os

QDB = sys.argv[1] if len(sys.argv) > 1 else '/tmp/qdb'
REPO = sys.argv[2] if len(sys.argv) > 2 else os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ALLY, HORDE = 77, 178


def parse_db(path):
    s = open(path, encoding='utf-8', errors='ignore').read(); R = {}
    for m in re.finditer(r"^\[(\d+)\]\s*=\s*\{(.*)\},?\s*$", s, re.M):
        body = m.group(2); parts = []; d = 0; cur = ''; q = False; esc = False; qc = ''
        for ch in body:
            if q:
                cur += ch
                if esc: esc = False
                elif ch == '\\': esc = True
                elif ch == qc: q = False
                continue
            if ch in "'\"": q = True; qc = ch; cur += ch; continue
            if ch == '{': d += 1
            if ch == '}': d -= 1
            if ch == ',' and d == 0: parts.append(cur); cur = ''; continue
            cur += ch
        parts.append(cur); R[int(m.group(1))] = parts
    return R


def parse_corr(path, kind):
    R = {}; cur = None
    for line in open(path, encoding='utf-8', errors='ignore'):
        m = re.match(r'^\s{8}\[(\d+)\]\s*=\s*\{\s*(?:--\s*(.*?))?\s*$', line)
        if m:
            cur = int(m.group(1)); R.setdefault(cur, {})
            if m.group(2): R[cur].setdefault('_c', m.group(2).split(' : ')[0])
            continue
        if cur is None: continue
        if re.match(r'^\s{8}\},?\s*$', line): cur = None; continue
        m = re.match(r'^\s*\[%sKeys\.(\w+)\]\s*=\s*(.*?),?\s*(--.*)?$' % kind, line)
        if m: R[cur][m.group(1)] = m.group(2).rstrip(',')
    return R


ZE = {}
for line in open(QDB + '/src/corrections/enum/zones.lua', encoding='utf-8'):
    m = re.match(r'^\s+([A-Z_0-9]+)\s*=\s*(\d+),', line)
    if m: ZE.setdefault(m.group(1), int(m.group(2)))
ZE_NAME = {v: k for k, v in ZE.items()}


def subz(s):
    return re.sub(r'zoneIDs\.([A-Z_0-9]+)', lambda m: str(ZE.get(m.group(1), 0)), s or '')


def unq(s):
    s = (s or '').strip()
    if s in ('nil', ''): return None
    if s[0] in '"\'': return bytes(s[1:-1], 'utf-8').decode('unicode_escape').encode('latin-1').decode('utf-8')
    return s


def ival(s):
    try: return int(str(s).strip())
    except Exception: return None


def races(s):
    s = (s or '').strip()
    if s in ('', 'nil', 'raceIDs.NONE'): return 0
    if s == 'raceIDs.ALL_ALLIANCE': return ALLY
    if s == 'raceIDs.ALL_HORDE': return HORDE
    v = ival(s)
    return v if v is not None else -1


def spawns(s):
    out = {}
    for m in re.finditer(r'\[(\d+)\]\s*=\s*\{((?:\s*\{[^{}]*\}\s*,?)*)\}', subz(s)):
        pts = [(float(a), float(b)) for a, b in re.findall(r'\{\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*\}', m.group(2))]
        out.setdefault(int(m.group(1)), []).extend(pts)
    return out


def tbl_ids(s):
    """startedBy {{npcs},{objs},{items}} -> (npcs, objs, items)"""
    s = (s or '').strip()
    if not s or s == 'nil': return [], [], []
    inner = s[1:-1]; parts = []; d = 0; cur = ''
    for ch in inner:
        if ch == '{': d += 1
        if ch == '}': d -= 1
        if ch == ',' and d == 0: parts.append(cur); cur = ''; continue
        cur += ch
    parts.append(cur)
    parts += ['nil'] * (3 - len(parts))
    return [[int(x) for x in re.findall(r'\d+', p)] if p.strip() != 'nil' else [] for p in parts[:3]]


# ---------- load QuestieDB (data + Forever corrections) ----------
F = QDB + '/data/Forever/'; C = QDB + '/src/corrections/Forever/'
QD, ND = parse_db(F + 'foreverQuestDB.lua'), parse_db(F + 'foreverNpcDB.lua')
ID = parse_db(F + 'foreverItemDB.lua')
OD = parse_db(F + 'foreverObjectDB.lua')
QK = ['name', 'startedBy', 'finishedBy', 'requiredLevel', 'questLevel', 'requiredRaces', 'requiredClasses', 'objectivesText', 'triggerEnd', 'objectives', 'sourceItemId', 'preQuestGroup', 'preQuestSingle', 'childQuests', 'inGroupWith', 'exclusiveTo', 'zoneOrSort']
NK = ['name', 'minLevelHealth', 'maxLevelHealth', 'minLevel', 'maxLevel', 'rank', 'spawns', 'waypoints', 'zoneID', 'questStarts', 'questEnds', 'factionID', 'friendlyToFaction', 'subName', 'npcFlags']
Q = {k: {QK[i]: v for i, v in enumerate(f[:len(QK)])} for k, f in QD.items()}
N = {k: {NK[i]: v for i, v in enumerate(f[:len(NK)])} for k, f in ND.items()}
for path, kind, T in [(C + 'generated/foreverBaseQuest.lua', 'quest', Q), (C + 'foreverQuestFixes.lua', 'quest', Q),
                      (C + 'generated/foreverBaseNpc.lua', 'npc', N), (C + 'foreverNPCFixes.lua', 'npc', N)]:
    for k, fx in parse_corr(path, kind).items():
        T.setdefault(k, {})
        for f, v in fx.items():
            if f == '_c':
                T[k].setdefault('name', "'" + v.replace("'", "\\'") + "'")
            elif f.endswith('_add'):
                T[k][f[:-4]] = (T[k].get(f[:-4]) or '') + v
            else:
                T[k][f] = v
QJ = json.load(open(REPO + '/quests.json'))
QJQ, QJZ = QJ['q'], {int(k): v for k, v in QJ['zones'].items()}
DUN = {d['id']: d for d in json.load(open(REPO + '/data/dungeons.json'))}
ROUTES = json.load(open(REPO + '/data/routes.json'))


def zname(z):
    if z in QJZ: return QJZ[z]
    n = ZE_NAME.get(z)
    return n.replace('_', ' ').title().replace("'S", "'s") if n else str(z)


def npc_name(i):
    n = N.get(i); return unq(n.get('name')) if n else None


def npc_where(i):
    n = N.get(i)
    if not n: return None
    sp = spawns(n.get('spawns'))
    for z, pts in sp.items():
        good = [p for p in pts if p[0] >= 0]
        return {'z': z, 'zn': zname(z), 'p': [round(good[0][0], 1), round(good[0][1], 1)] if good else None}
    zid = ival(subz(n.get('zoneID')))
    return {'z': zid, 'zn': zname(zid), 'p': None} if zid else None


def item_name(i):
    it = ID.get(i); return unq(it[0]) if it else None


# ---------- dungeons (hand-written boss lists) ----------
# b: [name, tip, optional?]   lvsrc: 'warrior' = warrior.html DG, 'wct' = warcrafttavern Forever list
DEF = [
 dict(k='hot', n='Hall of Thanes', z=16919, ids=[16919], lv=[13, 18], lvsrc='warrior', forever=True,
      ent=[[1537, 43.5, 52.0]], entsrc='warcrafttavern', route_z=1537,
      how='Inside Ironforge: in the king\'s hall (The High Seat), turn left into the web-covered passage and follow it down.',
      b=[['Faldrim Anvilmar', 'Clear the ghosts in the room first. His curse goes on the tank: dispel it or heal through it.'],
         ['Magmatus', 'Kill the Dark Iron Summoner first. He pulses fire around him, so healers watch everyone in melee.'],
         ['Plunder', 'Tank him with your back to a wall so his knockback cannot throw you into more enemies.'],
         ['Durgen Dirgehammer', 'Clear the room first. Kill the two Lesser Stone Golems fast: his fear can run you into anything left.']]),
 dict(k='wc', n='Wailing Caverns', z=718, ids=[718, 6511], lv=[15, 24], lvsrc='wct',
      how='The entrance is a cave in the oasis southwest of the Crossroads, in the mouth of a big skull-shaped rock. This is Horde land, so watch for Horde players.',
      b=[['Lady Anacondra', 'Interrupt her Sleep and her healing.'],
         ['Lord Cobrahn', 'At low health he turns into a snake and poisons: cure poison or out-heal it.'],
         ['Kresh', 'Optional turtle in the river. Hits hard but has nothing special.', 1],
         ['Lord Pythas', 'Interrupt his healing and his Sleep.'],
         ['Skum', 'Optional. Hits fast; kill him in the water channel without pulling the nearby raptors.', 1],
         ['Lord Serpentis', 'Interrupt his healing. Kill him in his room before the adds join.'],
         ['Verdan the Everliving', 'Optional. His Grasping Vines knock everyone down: spread out.', 1],
         ['Mutanus the Devourer', 'Talk to the Disciple of Naralex at the start, then defend him. Mutanus sleeps a player: dispel it.'],
         ['Deviate Faerie Dragon', 'Rare. It sleeps and silences everyone nearby: kill it fast.', 1]]),
 dict(k='dm', n='The Deadmines', z=1581, ids=[1581, 10029], lv=[15, 26], lvsrc='warrior',
      how='The entrance is inside a house in Moonbrook, in the south of Westfall: go down the mine shaft at the back.',
      b=[['Rhahk\'Zor', 'Kill his two Defias Watchmen first, then the boss.'],
         ['Miner Johnson', 'Rare, not always up. Tank and spank.', 1],
         ['Sneed\'s Shredder', 'Clear the goblins first. When the Shredder dies, Sneed jumps out and disarms the tank.'],
         ['Gilnid', 'Clear his room\'s adds first. His Molten Metal drops the tank\'s threat, so DPS go slow.'],
         ['Mr. Smite', 'Kill the two Blackguards first. Save your big cooldowns for when he dual-wields at half health.'],
         ['Captain Greenskin', 'Easy to pull by accident on the ship. Kill his adds, then him.'],
         ['Edwin VanCleef', 'Kill Greenskin first. At half health more adds join: crowd control them or burn the boss.'],
         ['Cookie', 'Optional, on the ship. Interrupt Cookie\'s Cooking so he cannot heal.', 1]]),
 dict(k='sfk', n='Shadowfang Keep', z=209, ids=[209] + list(range(10014, 10020)), lv=[20, 30], lvsrc='wct',
      how='The keep is on the hill above Pyrewood Village, in the south of Silverpine Forest. This is Horde land.',
      b=[['Rethilgore', 'Simple tank and spank. Killing him opens the prisoners\' cell.'],
         ['Razorclaw the Butcher', 'Tank him away from the group. His Butcher Drain heals him.'],
         ['Baron Silverlaine', 'His Veil of Shadow halves healing: dispel the curse if you can.'],
         ['Commander Springvale', 'Interrupt his Holy Light. Dispel Hammer of Justice on the healer.'],
         ['Odo the Blindwatcher', 'He gets stronger as his worgen die: kill him fast or pull him alone.'],
         ['Deathsworn Captain', 'Rare, not always up. Hits hard: tank cooldown.', 1],
         ['Fenrus the Devourer', 'Poisons the tank: cure poison or heal through it.'],
         ['Wolf Master Nandos', 'Kill his wolves first, a few at a time.'],
         ['Archmage Arugal', 'He teleports and turns a player into a worgen. Stand on the ledge and burn him.']]),
 dict(k='stocks', n='The Stockade', z=717, ids=[717], lv=[22, 30], lvsrc='warrior',
      how='In the Mage Quarter of Stormwind, on the canal. Walk down the stairs to the prison door.',
      b=[['Targorr the Dread', 'He enrages at low health: save a stun or burst for the end.'],
         ['Kam Deepfury', 'Tank and spank. He is the target for the warrior quest The Fury Runs Deep.'],
         ['Hamhock', 'Chain lightning hits the whole group: spread out a little.'],
         ['Bazil Thredd', 'Throws smoke bombs that stun: heal through it.'],
         ['Dextren Ward', 'His fear can pull extra prisoners: fight him in his cell.'],
         ['Bruegal Ironknuckle', 'Rare, not always up. Tank and spank.', 1]]),
 dict(k='bfd', n='Blackfathom Deeps', z=719, ids=[719, 10020, 10021], lv=[22, 28], lvsrc='warrior',
      how='On the west coast of Ashenvale, at Zoram Strand. Swim down into the ruined temple and go through the underwater gap.',
      b=[['Ghamoo-ra', 'Big turtle with high armor. Casters do the damage.'],
         ['Lady Sarevess', 'Has a slowing arrow and two adds: kill the adds, then her.'],
         ['Gelihast', 'Murloc boss with lots of adds: pull carefully. His net roots the tank.'],
         ['Lorgus Jett', 'Walks around: watch for him so he does not join another pull.', 1],
         ['Baron Aquanis', 'Optional, from the Fathom Stone. Interrupt his Frostbolts.', 1],
         ['Twilight Lord Kelris', 'He sleeps a player: dispel it. Afterward, light the four fires to open the door.'],
         ['Old Serra\'kis', 'Shark in the flooded room: fight from the edge, everyone has to swim.'],
         ['Aku\'mai', 'Last boss. Her poison breath is a cone: only the tank in front.']]),
 dict(k='exc', n='Excavation Site: Wetlands', z=16732, ids=[16732], lv=[24, 28], lvsrc='warrior', forever=True,
      ent=[[11, 48.1, 56.5]], entsrc='warcrafttavern', route_z=11,
      how='In the Wetlands, up a winding path to the left of Thelgen Rock: the path starts near 53.9, 65.4. From Menethil Harbor, follow the road east.',
      b=[['Saltspine', 'Pull it from a dry spot. Ranged and healers stay away from its Dust Storm.'],
         ['Shadetooth', 'Clear the hidden raptors in the tall grass first. Spread out for its fear; it enrages at low health.'],
         ['Highland Horror', 'Optional, only for the Alliance quest Horrors in the Highland. Interrupt its healing.', 1],
         ['Relic Guardian', 'Wake it at the Archival Panel to the right. Heal through Thunderclap and knockbacks.']]),
 dict(k='dal', n='City of Dalaran', z=16544, ids=[16544], lv=[28, 33], lvsrc='warrior', forever=True,
      ent=[[130, 69.3, 45.6]], entsrc='warcrafttavern', route_z=267,
      how='You go in through the sewers: the entrance is in the east of Silverpine Forest, run there from Southshore. You need the Dalaran Sewer Key from Image of Archmage Modera first (Emissary Jaques in Southshore starts it).',
      b=[['Atrexis the Grave Knight', 'Clear the undead around him first. Tank holds his skeletons.'],
         ['Lyn the Ignored', 'Secret: use a Tome of Dalaran on the circle near the sewer exit. Heal through Curse of Thorns.', 1],
         ['Mana Devourer', 'Clear the Violet Hold mobs first, then heal through his drains.'],
         ['Arcane Anomaly', 'Everyone stands close behind it so you can step away from the rotating Focal Blast.'],
         ['Fel Ancient', 'Talk to Magus Fansy Goodbringer to open the barrier. Step out of the green void zones.'],
         ['Arcanic Enigma', 'Kill the two Mana Phantoms first. Ranged stay away from it.'],
         ['Unstable Sentinel', 'Spread out and step away when it casts Malfunction.'],
         ['Shade of the Archmage', 'Spread out, dodge the slow ball, and break each other out of Mass Polymorph.']]),
 dict(k='gnome', n='Gnomeregan', z=721, ids=[721, 133, 10030, 10031, 10032], lv=[29, 38], lvsrc='warrior',
      how='West of Ironforge in Dun Morogh. The front door is up the hill by the gnome camp; there is also a back door through the Deeprun Tram\'s workshop.',
      b=[['Grubbis', 'Talk to Blastmaster Emi Shortfuse and protect her while troggs pour in. Grubbis comes last.'],
         ['Viscous Fallout', 'Optional ooze. It poisons: cure it.', 1],
         ['Electrocutioner 6000', 'Hits everyone with chain lightning. Drops the workshop key.'],
         ['Crowd Pummeler 9-60', 'Spread out behind him: his knockback hits everyone in front.'],
         ['Dark Iron Ambassador', 'Rare, not always up. Kill his fire elementals.', 1],
         ['Mekgineer Thermaplugg', 'Gnomes run out of the walls: someone hits the buttons on the walls to stop them.']]),
 dict(k='rfk', n='Razorfen Kraul', z=491, ids=[491, 1717], lv=[29, 38], lvsrc='wct',
      how='In the far south of The Barrens, at the bramble maze by Thousand Needles. Fly to Thalanaar (Feralas border) or ride from Theramore.',
      b=[['Roogug', 'Kill his earth totems first.'],
         ['Aggem Thorncurse', 'Kill the boar he summons and interrupt his healing.'],
         ['Death Speaker Jargba', 'He mind-controls a player: crowd control or out-heal.'],
         ['Overlord Ramtusk', 'Pull him away from his guards if you can.'],
         ['Agathelos the Raging', 'Clear the boars in the pit first. He enrages: tank cooldown.'],
         ['Blind Hunter', 'Rare, in the bat cave. Not always up.', 1],
         ['Earthcaller Halmgar', 'Rare. Kill his totems.', 1],
         ['Charlga Razorflank', 'Interrupt her healing and kill her adds.']]),
 dict(k='smgy', n='Scarlet Monastery: Graveyard', z=796, ids=[796, 6109, 6386], lv=[28, 32], lvsrc='warrior', wing=True,
      how='In the far northeast of Tirisfal Glades. The Graveyard is the door on the left side of the monastery courtyard.',
      b=[['Interrogator Vishas', 'Fight him in his room. He hits harder at low health.'],
         ['Ironspine', 'Rare. Poisons: cure it.', 1],
         ['Azshir the Sleepless', 'Rare. Fears: stand away from walls of mobs.', 1],
         ['Fallen Champion', 'Rare. Hits hard.', 1],
         ['Bloodmage Thalnos', 'Fire and shadow caster: interrupt and burn.']]),
 dict(k='smlib', n='Scarlet Monastery: Library', z=796, ids=[10008], lv=[33, 41], lvsrc='wct', wing=True,
      how='In the far northeast of Tirisfal Glades. The Library is through the main doors of the monastery, then left.',
      b=[['Houndmaster Loksey', 'Kill his dogs first.'],
         ['Arcanist Doan', 'At half health he shields and blows up: run away from him, then come back.']]),
 dict(k='smarm', n='Scarlet Monastery: Armory', z=796, ids=[10009], lv=[32, 38], lvsrc='warrior', wing=True,
      how='In the far northeast of Tirisfal Glades. The Armory is the right-hand door in the monastery\'s main hall.',
      b=[['Herod', 'When he whirlwinds, melee run out. When he dies, a wave of trainees runs in: pull back and AoE.']]),
 dict(k='smcath', n='Scarlet Monastery: Cathedral', z=796, ids=[10010], lv=[35, 42], lvsrc='warrior', wing=True,
      how='In the far northeast of Tirisfal Glades. The Cathedral is the far door, past the Armory corridor.',
      b=[['High Inquisitor Fairbanks', 'Hidden boss behind the Cathedral; easy if you go back for him.', 1],
         ['Scarlet Commander Mograine', 'Kill him first. Whitemane comes in when he dies.'],
         ['High Inquisitor Whitemane', 'She sleeps everyone and brings Mograine back: interrupt her heals.']]),
 dict(k='drown', n='The Drowned City', z=16550, ids=[16550], lv=[35, 40], lvsrc='warrior', forever=True,
      ent=[[33, 21.4, 27.9]], entsrc='warcrafttavern', route_z=40,
      how='Underwater off the west coast of Stranglethorn Vale. Fly to Westfall, run past the Deadmines and swim south around the mountains to Yojamba Isle; dive from its south end.',
      b=[['Zul\'Alai', 'Dispel Rotted Strike. Ranged stay out of Monstrous Slam. He comes back once at 30%.'],
         ['Primeval Elemental', 'Optional, underwater. Kill the floating offerings to spawn it; you need water breathing.', 1],
         ['Var\'Taka', 'Interrupt or crowd control the two Priestesses. Only the tank in front.'],
         ['Captain Dreadrise', 'Swap to the bubble on your friend to free them. Interrupt the Waterbolt Volley.'],
         ['Deathless Marrow', 'Kill the naga adds, Deathless Guardians first (they stun), then burn him.'],
         ['Min\'loth the Serpent', 'Burn him as a troll. As a serpent he poisons: cure it or heal through it.'],
         ['Umbra', 'Rare, by the stairs to Var\'Taka, with five adds.', 1],
         ['Gill', 'Rare goblin. Spread out for his dynamite.', 1],
         ['"Pyromancer" Braxton', 'Rare, in the pirate part.', 1]]),
 dict(k='rfd', n='Razorfen Downs', z=722, ids=[722], lv=[37, 46], lvsrc='wct',
      how='In the far south of The Barrens on the Thousand Needles border, just east of Razorfen Kraul.',
      b=[['Tuten\'kash', 'Spider boss you summon by ringing the gong. Poisons: cure it.'],
         ['Mordresh Fire Eye', 'Fire caster: interrupt his Fireballs.'],
         ['Glutton', 'Tank and spank. He enrages at low health.'],
         ['Ragglesnout', 'Rare, not always up.', 1],
         ['Amnennar the Coldbringer', 'Last boss. At low health he makes copies of himself: kill them fast.']]),
 dict(k='ulda', n='Uldaman', z=1337, ids=[1337, 1517, 10033], lv=[41, 51], lvsrc='wct',
      how='In the north of the Badlands. Fly to Thelsamar and ride south through the gate. The front door is in the dig site at the north end.',
      b=[['Revelosh', 'Interrupt his chain lightning.'],
         ['The Lost Dwarves', 'Baelog, Olaf and Eric fight together: kill Baelog (ranged) first.'],
         ['Ironaya', 'Knocks people away: tank her against a wall.'],
         ['Obsidian Sentinel', 'Kill the small Obsidian Shards it splits off.'],
         ['Ancient Stone Keeper', 'Tank it in place; it leaves sand storms.'],
         ['Galgann Firehammer', 'Kill his fire nova totems.'],
         ['Grimlok', 'Kill his adds, then him.'],
         ['Archaedas', 'Use the Staff of Prehistoria. Kill the earthen guardians he wakes.']]),
]

# quests to add by hand per dungeon (id -> note) and quests to drop
EXTRA = {'smlib': [1050, 1951, 1053], 'smarm': [1053], 'smcath': [1053], 'smgy': [96800], 'hot': [98423], 'dal': [92432], 'dm': [373]}
GIVER_FIX = {98423: {'n': 'the Treaty of Understanding tablet in the last boss room', 't': 'item', 'z': None, 'zn': None, 'p': None}}
WING_SPLIT = {1050: 'smlib', 1951: 'smlib', 1053: 'smcath', 96800: 'smgy', 1048: 'smcath', 1049: 'smlib', 1051: 'smgy', 1113: 'smcath', 1160: 'smlib'}


def boss_npc(name, ids):
    best = None
    for k, n in N.items():
        nm = unq(n.get('name'))
        if not nm or nm.lower() != name.lower(): continue
        sp = spawns(n.get('spawns')); zid = ival(subz(n.get('zoneID')))
        inz = any(z in ids for z in sp) or zid in ids
        score = (inz, k < 200000)
        if best is None or score > best[0]: best = (score, k, n)
    if not best: return None
    k, n = best[1], best[2]
    return {'id': k, 'lv': [ival(n.get('minLevel')), ival(n.get('maxLevel'))], 'in': best[0][0]}


def objective_npcs(q):
    o = q.get('objectives') or ''
    o = (o or '').strip()
    if o in ('', 'nil'): return []
    first = tbl_ids(o)[0] if o.startswith('{{') else []
    kc = re.findall(r'\{\{\{([\d,\s]+)\}', o)
    return first + [int(x) for g in kc for x in re.findall(r'\d+', g)]


def q_zones_json(qj):
    zs = set()
    for o in qj.get('o', []):
        if o.get('z'): zs.add(o['z'])
        for f in o.get('from') or []:
            if f.get('z'): zs.add(f['z'])
    return zs


# keep boss pins already placed (Dungeon Codex fit or hand-placed with ?dgpins=1)
try:
    _old = json.load(open(REPO + '/data/dungeon_guides.json'))
    OLDXY = {(od['k'], ob['n']): ob.get('xy') for od in _old['d'] for ob in od['bosses']}
    PINSRC = _old.get('pinsrc')
    CROPS = _old.get('crops')
    OLDENT = {od['k']: od.get('ent_xy') for od in _old['d'] if od.get('ent_xy')}
    OLDFL = {od['k']: od.get('fl') for od in _old['d'] if od.get('fl')}
except Exception:
    OLDXY, PINSRC, CROPS, OLDENT, OLDFL = {}, None, None, {}, {}

out = []; dropped = []
for d in DEF:
    ids = set(d['ids'])
    dj = DUN.get(d['z'])
    if dj:
        ids |= set(dj.get('alt') or [])
    ent = d.get('ent') or (dj['loc'] if dj else [])
    entrance = [{'z': l[0], 'zn': zname(l[0]), 'x': l[1], 'y': l[2]} for l in ent]
    rz = d.get('route_z') or (ent[0][0] if ent else None)
    route = ROUTES.get(str(rz)) if rz else None
    bosses = []
    for b in d['b']:
        info = boss_npc(b[0], ids)
        bosses.append({'n': b[0], 'tip': b[1], 'opt': bool(len(b) > 2 and b[2]), 'id': info['id'] if info else None,
                       'lv': info['lv'] if info and info['lv'][0] else None, 'xy': OLDXY.get((d['k'], b[0]))})
    # quests
    cand = set()
    for k, q in Q.items():
        zs = ival(subz(q.get('zoneOrSort')))
        if zs in ids: cand.add(k)
        else:
            for nid in objective_npcs(q):
                n = N.get(nid)
                if n and (any(z in ids for z in spawns(n.get('spawns'))) or ival(subz(n.get('zoneID'))) in ids):
                    cand.add(k); break
    for k, qj in QJQ.items():
        if q_zones_json(qj) & ids: cand.add(int(k))
    cand |= set(EXTRA.get(d['k'], []))
    if d.get('wing'):
        cand = {c for c in cand if WING_SPLIT.get(c, 'smgy' if d['k'] == 'smgy' else None) == d['k']} | set(EXTRA.get(d['k'], []))
    quests = []
    for k in sorted(cand):
        q = Q.get(k, {}); qj = QJQ.get(str(k))
        rm = races(q.get('requiredRaces'))
        side = 'both' if rm == 0 else ('A' if rm > 0 and rm & ALLY and not (rm & HORDE and not rm & ALLY) else 'H')
        if rm > 0 and rm & HORDE and not rm & ALLY: side = 'H'
        if rm == -1: side = '?'
        if qj and side == 'H': side = '?'
        if side == 'H': continue
        name = (qj or {}).get('n') or unq(q.get('name'))
        if not name: continue
        if not qj and not (q.get('startedBy') or '').strip(' nil'): dropped.append((d['n'], k, name)); continue
        cls_mask = ival(q.get('requiredClasses')) or 0
        cat = (qj or {}).get('cat')
        lvl = (qj or {}).get('l') or ival(q.get('questLevel'))
        req = (qj or {}).get('r') or ival(q.get('requiredLevel'))
        npcs, objs, items = tbl_ids(q.get('startedBy'))
        giver = None; inside = False
        if qj and qj.get('s'):
            s0 = qj['s'][0]
            giver = {'n': s0.get('n'), 't': s0.get('t'), 'z': s0.get('z'), 'zn': zname(s0['z']) if s0.get('z') else None,
                     'p': (s0.get('p') or [None])[0]}
        elif npcs:
            w = npc_where(npcs[0]) or {}
            giver = {'n': npc_name(npcs[0]), 't': 'npc', 'z': w.get('z'), 'zn': w.get('zn'), 'p': w.get('p')}
        elif objs:
            o = OD.get(objs[0])
            giver = {'n': unq(o[0]) if o else 'an object', 't': 'obj', 'z': None, 'zn': None, 'p': None}
            sp = spawns(o[3]) if o and len(o) > 3 else {}
            for z, pts in sp.items():
                giver.update(z=z, zn=zname(z), p=[round(pts[0][0], 1), round(pts[0][1], 1)] if pts and pts[0][0] >= 0 else None); break
        elif items:
            giver = {'n': item_name(items[0]) or 'an item', 't': 'item', 'z': None, 'zn': None, 'p': None}
        if k in GIVER_FIX: giver = GIVER_FIX[k]
        if giver:
            if giver['t'] == 'item' or (giver.get('z') in ids) or (giver.get('z') and giver['p'] is None and giver['z'] in ids):
                inside = True
            if giver.get('p') and giver['p'][0] < 0: giver['p'] = None
        pre = [ival(x) for x in re.findall(r'\d+', (q.get('preQuestSingle') or '') + ' ' + (q.get('preQuestGroup') or ''))]
        pre = [{'id': p, 'n': (QJQ.get(str(p)) or {}).get('n') or unq(Q.get(p, {}).get('name'))} for p in pre if p]
        for p in pre:
            if p['n'] == ((qj or {}).get('n') or unq(q.get('name'))): p['n'] = 'the earlier steps of this quest chain'
        quests.append({'id': k, 'n': name, 'l': lvl, 'r': req, 'side': side, 'cls': cat if cat and cat not in ('Seasonal',) else (None if not cls_mask else 'class'),
                       'json': bool(qj), 'giver': giver, 'before': not inside, 'pre': pre})
    seen = {}; dq = []
    for q in sorted(quests, key=lambda q: (not q['json'], q['id'])):
        if q['n'] in seen: continue
        seen[q['n']] = 1; dq.append(q)
    quests = sorted(dq, key=lambda q: (not q['before'], q['l'] or 0, q['id']))
    lvsrc = {'warrior': 'warrior guide', 'wct': 'warcrafttavern WoW Forever list'}[d['lvsrc']]
    out.append({'k': d['k'], 'n': d['n'], 'z': d['z'], 'ids': sorted(ids), 'lv': d['lv'], 'lvsrc': lvsrc,
                'forever': bool(d.get('forever')), 'wing': bool(d.get('wing')),
                'entrance': entrance, 'entsrc': d.get('entsrc', 'QuestieDB'), 'how': d['how'], 'route': route,
                'map': None if d.get('forever') else d['z'], 'bosses': bosses, 'quests': quests})

MV = json.load(open(REPO + '/tools/boss_moves.json'))
AREAS = json.load(open(REPO + '/tools/boss_areas.json'))
for o in out:
    if o['k'] in OLDENT: o['ent_xy'] = OLDENT[o['k']]
    if o['k'] in OLDFL: o['fl'] = OLDFL[o['k']]
for o in out:
    for ob in o['bosses']:
        if ob['n'] in MV: ob['mv'] = MV[ob['n']]
        if ob['n'] in AREAS: ob['area'] = AREAS[ob['n']]
# wings of one dungeon share a picker chip with a wing sub-selector
for o in out:
    if o['k'].startswith('sm'):
        o['grp'], o['wn'] = 'Scarlet Monastery', o['n'].split(': ')[1]
json.dump({'v': 1, 'src': 'QuestieDB (WoW Forever) + quests.json; boss lists and tips hand-written (classic order; Forever-only dungeons from warcrafttavern.com WoW Forever guides)',
           'd': out, **({'pinsrc': PINSRC} if PINSRC else {}), **({'crops': CROPS} if CROPS else {})}, open(REPO + '/data/dungeon_guides.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print('dropped (no starter, not in quests.json):', dropped)
for d in out:
    print(f"{d['n']:32} {d['lv']} bosses={len(d['bosses'])} ids={sum(1 for b in d['bosses'] if b['id'])} quests={len(d['quests'])} json={sum(q['json'] for q in d['quests'])} before={sum(q['before'] for q in d['quests'])}")
    for q in d['quests']:
        g = q['giver'] or {}
        print(f"    {q['id']:>6} {q['n'][:34]:34} L{q['l']} {q['side']:4} {str(q['cls'] or ''):8} json={int(q['json'])} before={int(q['before'])} | {g.get('n')} @ {g.get('zn')} {g.get('p')}")
