"""Fill quest item rewards that Blizzard's WoW Forever data leaves out, from warcraft.wiki.gg (CC BY-SA).
For each quest with no item rewards in data/quest_rewards.json, find its wiki page (the one whose Questbox id
matches), read the Rewards section ("choose one of" vs "you will receive"), and map item names to item ids with
the QuestieDB Forever item list. Paced: one request about every 1.5 s. Resumable: pages already looked at are
cached in tools/wiki_quest_rewards.json. Item details for new ids are then fetched by tools/reward_items.py."""
import json, os, re, time, urllib.request, urllib.parse, urllib.error
API = 'https://warcraft.wiki.gg/api.php'
UA = 'WowCharacterGuides/1.0 (https://zedward88.github.io/Wow-Character-Guides/; quest rewards for a small guild guide site)'
Q = json.load(open('quests.json'))['q']
R = json.load(open('data/quest_rewards.json'))
CACHE = 'tools/wiki_quest_rewards.json'
C = json.load(open(CACHE)) if os.path.exists(CACHE) else {}
NAMES = json.load(open('tools/item_names.json'))  # name -> id (QuestieDB Forever)
start = time.time()
done_to = 0


def wikitext(title):
    q = urllib.parse.urlencode({'action': 'parse', 'page': title, 'prop': 'wikitext', 'format': 'json', 'redirects': 1, 'formatversion': 2})
    for _ in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(API + '?' + q, headers={'User-Agent': UA}), timeout=30) as r:
                j = json.loads(r.read())
            time.sleep(1.5)
            return None if 'error' in j else j['parse']['wikitext']
        except urllib.error.HTTPError as e:
            if e.code == 429: time.sleep(30); continue
            time.sleep(1.5); return None
        except Exception:
            time.sleep(3)
    return None


def page_for(qid, name):
    for t in [name] + ['%s (%d)' % (name, n) for n in range(1, 10)] + [name + ' (quest)']:
        w = wikitext(t)
        if w is None:
            if t != name and re.search(r'\(\d\)$', t): break  # numbered pages ran out
            continue
        m = re.search(r'\|\s*id\s*=\s*([\d, ]+)', w)
        if m and str(qid) in re.findall(r'\d+', m.group(1)): return t, w
    return None, None


def parse(w):
    sec = re.search(r'^==\s*Rewards?\s*==\s*\n(.*?)(?=^==[^=]|\Z)', w, re.S | re.M)
    out = {'items': [], 'choice': [], 'names': []}
    if not sec: return out
    for m in re.finditer(r'\{\{Itembox\|(.*?)\}\}', sec.group(1), re.S | re.I):
        parts = [p.strip() for p in m.group(1).split('|')]
        head, names = parts[0], [p for p in parts[1:] if p and '=' not in p]
        key = 'choice' if re.search(r'choose', head, re.I) else 'items'
        for n in names:
            n = re.sub(r'\[\[|\]\]', '', n).split('#')[0].strip()
            out['names'].append(n)
            if n in NAMES: out[key].append(NAMES[n])
    return out


def batch(titles):
    """Up to 50 pages per request (MediaWiki query API), returns {asked title: wikitext}."""
    q = urllib.parse.urlencode({'action': 'query', 'prop': 'revisions', 'rvprop': 'content', 'rvslots': 'main', 'titles': '|'.join(titles),
                                'redirects': 1, 'format': 'json', 'formatversion': 2})
    for _ in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(API + '?' + q, headers={'User-Agent': UA}), timeout=60) as r:
                j = json.loads(r.read())
            break
        except urllib.error.HTTPError as e:
            if e.code == 429: time.sleep(30); continue
            return None
        except Exception:
            time.sleep(3)
    else:
        return None
    time.sleep(1.5)
    back = {}
    for n in j.get('query', {}).get('normalized', []) + j.get('query', {}).get('redirects', []): back[n['to']] = back.get(n['from'], n['from'])
    out = {}
    for pg in j.get('query', {}).get('pages', []):
        if pg.get('missing') or not pg.get('revisions'): continue
        t = pg['title']; src = t
        while src in back and back[src] != src: src = back[src]
        out[src] = pg['revisions'][0]['slots']['main']['content']
    return out


todo = [q for q in Q if q in R['q'] and not (R['q'][q]['items'] or R['q'][q]['choice']) and q not in C]
# every candidate page title for every quest still to do, fetched 50 at a time
# the wiki keeps Classic versions under "(Classic)", "(Classic 2)"..., chains under "(1)", "(2)"..., and modern ones often take the plain name
cands = {q: [Q[q]['n'], Q[q]['n'] + ' (Classic)'] + ['%s (Classic %d)' % (Q[q]['n'], n) for n in range(2, 5)] + ['%s (%d)' % (Q[q]['n'], n) for n in range(1, 15)] + [Q[q]['n'] + ' (quest)'] for q in todo}
titles = sorted({t for v in cands.values() for t in v})
POS = {t: i for i, t in enumerate(titles)}
TEXT = {}
FAILED = set()
for i in range(0, len(titles), 50):
    if time.time() - start > 45 * 60: break
    got = batch(titles[i:i + 50])
    if got is None: FAILED.update(titles[i:i + 50])
    else: TEXT.update(got)
    done_to = i + 50
for qid in todo:
    if any(t in FAILED for t in cands[qid]) or not all(t in TEXT or POS[t] < done_to for t in cands[qid]): continue
    hit = None
    for t in cands[qid]:
        w = TEXT.get(t)
        if not w: continue
        m = re.search(r'\|\s*id\s*=\s*([\d, ]+)', w)
        if m and str(qid) in re.findall(r'\d+', m.group(1)): hit = (t, w); break
    C[qid] = dict(parse(hit[1]), page=hit[0]) if hit else {'page': None}
json.dump(C, open(CACHE, 'w'), indent=0, ensure_ascii=False)
added = 0
for qid, v in C.items():
    if v.get('items') or v.get('choice'):
        e = R['q'].setdefault(qid, {'items': [], 'choice': []})
        if not (e.get('items') or e.get('choice')):
            e['items'], e['choice'], e['src'] = v.get('items', []), v.get('choice', []), 'wiki'; added += 1
json.dump(R, open('data/quest_rewards.json', 'w'), separators=(',', ':'), ensure_ascii=False)
print('looked up', len(C), 'quests; filled rewards for', added, '; left to look up', len([q for q in todo if q not in C]))
