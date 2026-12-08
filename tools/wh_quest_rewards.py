"""Usage: python3 tools/wh_quest_rewards.py --todo            (prints the next 15 quest ids to read)
       python3 tools/wh_quest_rewards.py --merge pages.json  (pages.json: {quest id: page HTML or its Rewards part,
                                                               or "missing" for a quest page Wowhead doesn't have})
Wowhead refuses GitHub's servers, so the pages are read in the built-in browser on Colin's computer by a scheduled
task, 15 a run, 20 seconds apart. Quest item rewards for the quests that Blizzard's Forever data and Warcraft Wiki don't cover, read from each
quest's Wowhead WoW Forever page. Slow and small on purpose (approved by Colin): at most 15 pages a run, one every
20 seconds, and the run stops at the first refusal or bot check. Progress is kept in tools/wh_quest_rewards.json,
so each run picks up where the last one stopped. Fills data/quest_rewards.json only where it has no items yet."""
import json, os, re, time, html as H, urllib.request, urllib.error
Q = json.load(open('quests.json'))['q']
R = json.load(open('data/quest_rewards.json'))
W = json.load(open('tools/wiki_quest_rewards.json'))
CACHE = 'tools/wh_quest_rewards.json'
C = json.load(open(CACHE)) if os.path.exists(CACHE) else {}
UA = 'WoW-Character-Guides (github.com/zedward88; slow batch of 15 quest pages, 20 s apart)'
PER_RUN, PACE = 15, 20

todo = sorted({q for q, v in W.items() if v.get('page') is None} | {q for q in Q if q not in R['q']}, key=int)
todo = [q for q in todo if q not in C]


def parse(page):
    m = re.search(r'>Rewards</h2>(.*?)(?:<h2|$)', page, re.S)
    if not m: return {'items': [], 'choice': [], 'names': []}
    sec = m.group(1)
    out = {'items': [], 'choice': [], 'names': []}
    # "You will be able to choose one of these rewards:" ... "You will also receive:" / "You will receive:"
    parts = re.split(r'(You will be able to choose one of these rewards:|You will (?:also )?receive:)', sec)
    key = 'items'
    for p in parts:
        if p.startswith('You will be able to choose'): key = 'choice'; continue
        if p.startswith('You will'): key = 'items'; continue
        for iid, name in re.findall(r'href="/forever/item=(\d+)[^"]*"[^>]*>([^<]*)<', p):
            iid = int(iid)
            if iid not in out[key]: out[key].append(iid)
            if name.strip(): out['names'].append(H.unescape(name.strip()))
    return out


import sys
if '--todo' in sys.argv:
    print(' '.join(todo[:PER_RUN])); sys.exit()
done = 0
if '--merge' in sys.argv:
    P = json.load(open(sys.argv[sys.argv.index('--merge') + 1]))
    for qid, page in P.items():
        C[str(qid)] = {'items': [], 'choice': [], 'names': [], 'missing': True} if page == 'missing' else parse(page if '>Rewards</h2>' in page else '>Rewards</h2>' + page)
        done += 1
json.dump(C, open(CACHE, 'w'), indent=0, ensure_ascii=False)
added = 0
for qid, v in C.items():
    if v.get('items') or v.get('choice'):
        e = R['q'].setdefault(qid, {'items': [], 'choice': []})
        if not (e.get('items') or e.get('choice')):
            e['items'], e['choice'], e['src'] = v['items'], v['choice'], 'wowhead'; added += 1
json.dump(R, open('data/quest_rewards.json', 'w'), separators=(',', ':'), ensure_ascii=False)
print('read', done, 'pages this run; filled', added, 'quests so far; left', len(todo) - done)
