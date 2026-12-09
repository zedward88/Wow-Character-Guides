"""Small quest lookup for the guides: who starts each quest and where.
Writes data/quest_givers.json = {qid: [name, level, min level, giver, zone name, zone id, x, y, npc id, short text]}."""
import json
d = json.load(open('quests.json')); Z = d['zones']; out = {}
for qid, q in d['q'].items():
    s = (q.get('s') or [{}])[0]; p = (s.get('p') or [[0, 0]])[0]
    z = s.get('z') or q.get('z') or 0
    txt = (q.get('txt') or '').strip()
    out[qid] = [q.get('n'), q.get('l') or 0, q.get('r') or 0, s.get('n') or '', Z.get(str(z), ''), z, p[0], p[1], s.get('id') or 0, txt[:220]]
json.dump(out, open('data/quest_givers.json', 'w'), separators=(',', ':'), ensure_ascii=False)
print(len(out), 'quests')
