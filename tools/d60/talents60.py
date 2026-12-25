"""Extend a guide's talent plan from its last level to 60: follow a leveling guide's order (data/talents/{class}-tree.json) for the
talents the plan doesn't have yet, checking tree rows (5 points per row) and required talents. extend(class, spec guide id, TAL, base points)"""
import json, os, re
from collections import Counter
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))) + '/'
def extend(cls, gid, TAL, base, key=()):
    trees = json.load(open(R + 'data/talents/%s.json' % cls))['talents']['trees']; info = {t['name']: (tr['name'], t) for tr in trees for t in tr['talents']}
    G = [g for g in json.load(open(R + 'data/talents/%s-tree.json' % cls))['guides'] if g['id'] == gid][0]
    have = Counter(base)
    for t in TAL: have[t[1]] += t[2]
    for n in have: assert n in info, n
    lv = max(int(x) for x in re.findall(r'\d+', TAL[-1][0])); assert sum(have.values()) == lv - 9, (sum(have.values()), lv)
    want = Counter(n for _, n in G['steps']); order = list(dict.fromkeys(n for _, n in G['steps'])); out = []
    def ok(n):
        tr, t = info[n]; pts = sum(v for k, v in have.items() if info[k][0] == tr)
        rq = t.get('req') or t.get('requires') or t.get('prereq'); rq = rq.get('name') if isinstance(rq, dict) else rq
        return have[n] < t['max'] and pts >= 5 * (t['row'] - 1) and (not rq or rq not in info or have[rq] >= info[rq][1]['max'])
    main = G['spec']
    while lv < 60:
        lv += 1
        n = next((n for n in key if have[n] < info[n][1]['max'] and ok(n)), None) or next((n for n in order if have[n] < want[n] and ok(n)), None) or next((t['name'] for tr in trees if tr['name'] == main for t in sorted(tr['talents'], key=lambda t: -t['row']) if ok(t['name'])), None)
        have[n] += 1; out.append((lv, n))
    rows = []
    for l, n in out:
        if rows and rows[-1][1] == n: rows[-1][0][1] = l
        else: rows.append([[l, l], n])
    res = []
    for (a, b), n in rows:
        tr, t = info[n]; r = sum(x[2] for x in TAL if x[1] == n) + base.get(n, 0) + sum(1 for l, m in out if m == n and l <= b)
        res.append(['%d–%d' % (a, b) if b > a else str(a), n, b - a + 1, tr, t['desc'][r - 1].split('\n')[0]])
    return res, have
if __name__ == '__main__':
    import sys; sys.path.insert(0, R + 'tools/v2'); from lit import get
    from classes60 import BASE, GID, KEY
    for c in BASE:
        r, h = extend(c, GID[c], get(open(R + 'preview-%s.html' % c).read(), 'TAL'), BASE[c], KEY[c]); print('==', c); [print('  ', x) for x in r]
