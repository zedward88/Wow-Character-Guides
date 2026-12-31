"""Turn the pages wiki60.py saved (warcraft.wiki.gg) into quest givers, rewards and item sources.
Usage: python3 tools/d60/wiki_parse.py <wiki_quests.json> <questiedb pickle>. Writes wiki_starts.json, wiki_rewards.json."""
import json, pickle, re, sys, os
R = os.path.dirname(os.path.abspath(__file__)) + '/'
W = json.load(open(sys.argv[1])); D = pickle.load(open(sys.argv[2], 'rb')); I, Q, N, O = D['item'], D['quest'], D['npc'], D['object']
SODI = lambda i: 200000 <= i < 250000
def names(X):
    o = {}
    for i, x in X.items(): o.setdefault((x.get('name') or '').lower(), []).append(i)
    return o
NN, IN, ON = names(N), names(I), names(O)
ZE = lambda n: n.get('zoneID')
def clean(t):
    t = re.sub(r'\{\{[Ff]orever\|([^|}]*)[^}]*\}\}', r'\1', t); t = re.sub(r'\[\[([^|\]]*)(?:\|[^\]]*)?\]\]', r'\1', t)
    return re.sub(r'\s*\((?:Forever|Classic|quest|item|NPC)\)', '', re.sub(r'<br ?/?>.*|\{\{[^}]*\}\}|<!--.*?-->', '', t)).strip()
def who(t):
    t = clean(t)
    if not t or t.startswith('|'): return None
    k = t.lower()
    for kind, X, M in (('npc', N, NN), ('obj', O, ON), ('item', I, IN)):
        if k in M:
            L = [i for i in M[k] if isinstance(X[i].get('spawns'), dict) and X[i]['spawns']] or M[k]; return [kind, max(L), X[max(L)]['name']]
    return ['obj', 0, t]
S, RW = {}, {}
F = lambda w, a: (re.search(r'\|[ \t]*%s[ \t]*=[ \t]*([^\n]*)' % a, w) or [0, ''])[1]
num = lambda t: int(re.sub(r'\D', '', (re.search(r'(\d[\d,]*)\s*(?:\[\[XP|XP)', t) or [0, '0'])[1]) or 0)
for k, p in W.items():
    w = p['text']; sod = 'season=discovery' in w and 'forever=' not in w
    if not sod:
        s, e = who(F(w, 'start')), who(F(w, 'end')) or who(F(w, 'start'))
        if s and s[2]: S[k] = {'s': [s], 'e': [e] if e else []}
    m = re.search(r'==\s*Rewards\s*==(.*?)(?:\n==[^=]|$)', w, re.S)
    if not m or sod: continue
    items, choice, mode, ld = [], [], 0, []
    for ln in m[1].split('\n'):
        if re.search(r'choose|one of|choice', ln, re.I): mode = 1
        elif re.search(r'will (also )?(receive|be given|learn)', ln, re.I): mode = 0
        if not ln.startswith(('*', '{|', '|', ':', '#')) and '{{' not in ln: continue
        for n in re.findall(r'\[\[([^|\]]+)', ln) + re.findall(r'\{\{(?:[Ll]oot|[Ii]tem|[Ii]temlink|[Ff]orever|LootLink)\|(?:\w+\|)?([^|}]+)', ln):
            L = [i for i in IN.get(clean('[[' + n + ']]').lower(), []) if not SODI(i)]
            if L:
                i = max(L) if '(Forever)' in n else min(L)
                if i not in items + choice: (choice if mode else items).append(i)
        ld.append(ln)
    if items or choice: RW[k] = {'xp': num(m[1]), 'items': items, 'choice': choice, 'src': 'wiki'}
json.dump(S, open(R + 'wiki_starts.json', 'w'), ensure_ascii=False, separators=(',', ':')); json.dump(RW, open(R + 'wiki_rewards.json', 'w'), separators=(',', ':'))
print('givers', len(S), 'rewards', len(RW))
if '-v' in sys.argv:
    for k, r in RW.items(): print(k, Q[int(k)]['name'], [I[i]['name'] for i in r['items']], '| choose', [I[i]['name'] for i in r['choice']])
