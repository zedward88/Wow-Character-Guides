"""Dungeon quests that are new in WoW Forever and missing from QuestieDB (so missing from quests.json): add a
basic entry so the dungeon guide can open them inline. Quest text from Wowhead's WoW Forever tooltip feed
(slow, approved by Colin), giver and spot from data/dungeon_guides.json. Never overwrites an existing quest."""
import json, re, time, html as H, urllib.request
QJ = json.load(open('quests.json')); Q = QJ['q']
G = json.load(open('data/dungeon_guides.json'))


def fetch(qid):
    req = urllib.request.Request('https://nether.wowhead.com/forever/tooltip/quest/%d?locale=0' % qid,
                                 headers={'User-Agent': 'WoW-Character-Guides (github.com/zedward88; slow batch, missing quests only)'})
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.loads(r.read())


added = 0
for d in G['d']:
    for q in d['quests']:
        if str(q['id']) in Q: q['json'] = True; continue
        try:
            j = fetch(q['id'])
        except Exception as e:
            print('skip', q['id'], e); time.sleep(4); continue
        time.sleep(4)
        t = re.sub(r'<br\s*/?>|</p>|</div>|</tr>|</table>|</li>', '\n', j.get('tooltip') or '')
        lines = [x for x in (H.unescape(re.sub(r'<[^>]+>', '', y)).strip() for y in t.split('\n')) if x]
        body = [x for x in lines[1:] if not re.match(r'^(Requires level|Level \d|Rewards|You will|Experience|Reputation)', x, re.I)]
        gv = q.get('giver') or {}
        Q[str(q['id'])] = {'n': j.get('name') or q['n'], 'l': q.get('l'), 'r': q.get('r'), 'z': d['z'], 'cls': [], 'txt': ' '.join(body)[:600] or None,
                           's': [{'t': gv.get('t') or 'npc', 'n': gv.get('n'), 'z': gv.get('z'), 'p': [gv['p']] if gv.get('p') else []}] if gv.get('n') else [],
                           'e': [], 'o': [], 'pre': [p['id'] for p in q.get('pre') or [] if p.get('id')], 'next': None, 'xp': None, 'rep': False,
                           'trig': None, 'cat': None, 'src': 'wowhead-forever'}
        q['json'] = True; added += 1
json.dump(QJ, open('quests.json', 'w'), separators=(',', ':'), ensure_ascii=False)
json.dump(G, open('data/dungeon_guides.json', 'w'), separators=(',', ':'), ensure_ascii=False)
print('added', added, 'dungeon quests')
