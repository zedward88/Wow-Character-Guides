"""Quest givers, item sources and rewards for quests our data lacks, from warcraft.wiki.gg (CC BY-SA).
Reads up to 50 pages per request, one request every 2 seconds. In: tools/d60/wiki_q.json {id: name}. Out: tools/d60/wiki_quests.json {id: {page, text}}."""
import json, re, time, urllib.request, urllib.parse
UA = 'WowCharacterGuides/1.0 (quest details for a small guild guide site)'
W = json.load(open('tools/d60/wiki_q.json')); T = []
for n in dict.fromkeys(W.values()): T += [n, n + ' (quest)', n + ' (1)', n + ' (2)', n + ' (3)', n + ' (Alliance)', n + ' (Forever)']
P = {}
for i in range(0, len(T), 50):
    q = urllib.parse.urlencode({'action': 'query', 'prop': 'revisions', 'rvprop': 'content', 'rvslots': 'main', 'format': 'json', 'formatversion': 2, 'redirects': 1, 'titles': '|'.join(T[i:i + 50])}).encode()
    for t in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request('https://warcraft.wiki.gg/api.php', data=q, headers={'User-Agent': UA}), timeout=40) as r: j = json.loads(r.read())
            for p in j['query']['pages']:
                if p.get('revisions'): P[p['title']] = p['revisions'][0]['slots']['main']['content']
            break
        except Exception as e: print(i, e); time.sleep(20)
    time.sleep(2)
O = {}
for t, x in P.items():
    m = re.search(r'\|\s*id\s*=\s*([\d, ]+)', x)
    for k in re.findall(r'\d+', m[1]) if m else []:
        if k in W: O[k] = {'page': t, 'text': x[:6000]}
json.dump(O, open('tools/d60/wiki_quests.json', 'w'), ensure_ascii=False, separators=(',', ':')); print(len(P), 'pages', len(O), 'of', len(W))
