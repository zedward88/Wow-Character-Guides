"""Fetch the "Notes" section of each quest page on warcraft.wiki.gg (openly licensed, CC BY-SA).
Uses the MediaWiki API politely: one request about every 1.5 seconds, with a descriptive User-Agent.
Reads tools/wiki_titles.json, writes data/wiki_notes.json ({title: notes wikitext}).
Already-fetched titles are skipped, so the job can be rerun to continue."""
import json, os, re, time, urllib.request, urllib.parse, urllib.error

API = 'https://warcraft.wiki.gg/api.php'
UA = 'WowCharacterGuides/1.0 (https://zedward88.github.io/Wow-Character-Guides/; quest tips for a small guild guide site)'
titles = json.load(open('tools/wiki_titles.json'))
out_path = 'data/wiki_notes.json'
out = json.load(open(out_path)) if os.path.exists(out_path) else {}
start = time.time()


def fetch(title):
    q = urllib.parse.urlencode({'action': 'parse', 'page': title, 'prop': 'wikitext', 'format': 'json', 'redirects': 1, 'formatversion': 2})
    req = urllib.request.Request(API + '?' + q, headers={'User-Agent': UA})
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.loads(r.read())


for t in titles:
    if t in out:
        continue
    if time.time() - start > 50 * 60:
        break
    try:
        j = fetch(t)
        if 'error' in j:
            out[t] = None
        else:
            w = j['parse']['wikitext']
            m = re.search(r'^==\s*Notes\s*==\s*\n(.*?)(?=^==[^=]|\Z)', w, re.S | re.M)
            out[t] = m.group(1).strip()[:2500] if m else ''
    except urllib.error.HTTPError as e:
        if e.code == 429:
            time.sleep(30)
            continue
        out[t] = None
    except Exception:
        out[t] = None
    time.sleep(1.5)

os.makedirs('data', exist_ok=True)
json.dump(out, open(out_path, 'w'), indent=0, ensure_ascii=False)
print(len(out), 'of', len(titles), 'done;', sum(1 for v in out.values() if v), 'have notes')
