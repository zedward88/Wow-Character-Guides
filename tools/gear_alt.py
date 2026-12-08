"""Gear you can make or get from quests, for the guides' "Craft rival" / "Quest rival" and best-in-slot %.
Writes data/gear_alt.json:
  c: {item id: [prof, learn skill, source T/V/P, item, [pattern cost, vendors [[n, sub, zone, z, x, y, npc id]]] or None, pattern item id]}
  tr: {prof: [[n, sub, zone, z, x, y, npc id, rank 1-4]]}   craftable gear (Blacksmithing, Leatherworking, Tailoring, Engineering)
  q: {item id: [[quest id, quest name, quest level, min level, classes (empty = any)], ...], ...} and qi: {item id: item}   quest reward gear
item = {n, q, slot, type, armor, dps, stats, spells, rl} (WoW Forever data from Blizzard)."""
import json, re
PM = json.load(open('data/prof_money.json'))['p']
PI = json.load(open('data/prof_items.json'))
QR = json.load(open('data/quest_rewards.json'))
QQ = json.load(open('quests.json'))['q']
DB = json.load(open('data/prof_db.json'))['p']
RC = json.load(open('data/recipes.json'))
VEN = {r['id']: [r.get('c') or 0, [[v['n'], v.get('sub') or '', v.get('zn') or '', v.get('z') or 0, round(v.get('x') or 0, 1), round(v.get('y') or 0, 1), v.get('id') or 0] for v in (r.get('v') or [])[:4]]] for L in RC.values() for r in L}
PAT = {(prof, r['i']): r.get('p') for prof, L in DB.items() for r in L if r.get('i')}
RANK = [('Artisan', 4), ('Expert', 3), ('Journeyman', 2), ('Apprentice', 1)]
TR = {}
for t in json.load(open('data/trainers.json')):
    rk = next((r for w, r in RANK if w in (t.get('sub') or '')), 1)
    TR.setdefault(t['p'], []).append([t['n'], t.get('sub') or '', t.get('zn') or '', t.get('z') or 0, round(t.get('x') or 0, 1), round(t.get('y') or 0, 1), t.get('id') or 0, rk])
Q = {'POOR': 0, 'COMMON': 1, 'UNCOMMON': 2, 'RARE': 3, 'EPIC': 4}
EQ = {'Head', 'Neck', 'Shoulder', 'Back', 'Chest', 'Robe', 'Wrist', 'Hands', 'Waist', 'Legs', 'Feet', 'Finger', 'Trinket', 'One-Hand', 'Two-Hand',
      'Main Hand', 'Off Hand', 'Held In Off-hand', 'Shield', 'Ranged', 'Ranged Right', 'Thrown', 'Relic'}


def item(d):
    if not d or d.get('slot') not in EQ: return None
    m = re.search(r'(\d+)', d.get('req') or '')
    o = {'n': d['n'], 'q': Q.get(d.get('q'), d.get('q') if isinstance(d.get('q'), int) else 1), 'slot': d['slot'], 'type': d.get('type') or '',
         'stats': d.get('stats') or [], 'spells': d.get('spells') or [], 'rl': int(m.group(1)) if m else 0}
    for k in ('armor', 'dps'):
        if d.get(k): o[k] = d[k]
    return o


C = {}
for prof in ('Blacksmithing', 'Leatherworking', 'Tailoring', 'Engineering'):
    for r in PM.get(prof, []):
        it = item(PI.get(str(r['i'])))
        if it and it['rl'] <= 45 and str(r['i']) not in C:
            pat = PAT.get((prof, r['i'])) or []
            C[str(r['i'])] = [prof, r['l'], r['s'], it, VEN.get(pat[0]) if pat else None, pat[0] if pat else 0]
QI, QS = {}, {}
for qid, rw in QR['q'].items():
    q = QQ.get(qid)
    if not q: continue
    for iid in (rw.get('items') or []) + (rw.get('choice') or []):
        it = item(QR['items'].get(str(iid)) or PI.get(str(iid)))
        if not it or it['rl'] > 45: continue
        QI[str(iid)] = it
        QS.setdefault(str(iid), []).append([int(qid), q['n'], q.get('l') or 0, q.get('r') or 0, q.get('cls') or []])
json.dump({'c': C, 'q': QS, 'qi': QI, 'tr': {p: TR.get(p, []) for p in ('Blacksmithing', 'Leatherworking', 'Tailoring', 'Engineering')}}, open('data/gear_alt.json', 'w'), separators=(',', ':'), ensure_ascii=False)
print('crafts', len(C), 'quest reward gear', len(QI))
