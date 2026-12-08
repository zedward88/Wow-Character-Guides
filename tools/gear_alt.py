"""Gear you can make or get from quests, for the guides' "Craft rival" / "Quest rival" and best-in-slot %.
Writes data/gear_alt.json:
  c: {item id: [prof, learn skill, source T/V/P, item]}   craftable gear (Blacksmithing, Leatherworking, Tailoring, Engineering)
  q: {item id: [[quest id, quest name, quest level, min level, classes (empty = any)], ...], ...} and qi: {item id: item}   quest reward gear
item = {n, q, slot, type, armor, dps, stats, spells, rl} (WoW Forever data from Blizzard)."""
import json, re
PM = json.load(open('data/prof_money.json'))['p']
PI = json.load(open('data/prof_items.json'))
QR = json.load(open('data/quest_rewards.json'))
QQ = json.load(open('quests.json'))['q']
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
        if it and it['rl'] <= 45 and str(r['i']) not in C: C[str(r['i'])] = [prof, r['l'], r['s'], it]
QI, QS = {}, {}
for qid, rw in QR['q'].items():
    q = QQ.get(qid)
    if not q: continue
    for iid in (rw.get('items') or []) + (rw.get('choice') or []):
        it = item(QR['items'].get(str(iid)) or PI.get(str(iid)))
        if not it or it['rl'] > 45: continue
        QI[str(iid)] = it
        QS.setdefault(str(iid), []).append([int(qid), q['n'], q.get('l') or 0, q.get('r') or 0, q.get('cls') or []])
json.dump({'c': C, 'q': QS, 'qi': QI}, open('data/gear_alt.json', 'w'), separators=(',', ':'), ensure_ascii=False)
print('crafts', len(C), 'quest reward gear', len(QI))
