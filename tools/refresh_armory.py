"""Usage: python3 tools/refresh_armory.py <guide.html> <armory.json> "<Mon D, YYYY>"
Updates only the Armory-driven parts of a guide built by the new builder: ARM, ARMX, OWN (adds new gear ids), ARM_IMG,
and PLAN.level / checked / now / prof. Everything else is left alone."""
import json, os
sys_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'v2')
import sys; sys.path.insert(0, sys_path)
from lit import span
import re
html, aj, date = sys.argv[1], sys.argv[2], sys.argv[3]
A = json.load(open(aj)); s = open(html).read()
J = lambda o: json.dumps(o, ensure_ascii=False)
st = A['stats']; ren = {'critical-strike': 'crit', 'attack-power': 'ap', 'spell-power': 'sp'}
stats = {ren.get(k, k): v for k, v in st.items() if k in ('health', 'mana', 'strength', 'agility', 'intellect', 'stamina', 'critical-strike', 'attack-power', 'spell-power', 'armor', 'dodge', 'parry', 'block')}
spec = ' · '.join('%s %d (%s)' % (x['n'], x['p'], ', '.join('%s %d' % (t[0], t[2]) for t in x['t'])) for x in A['armx']['specs'])
profs = A['armx']['prof']['p'] + A['armx']['prof']['s']
ARM = {"name": A['name'], "level": A['level'], "race": A['race'], "cls": A['cls'], "guild": A['guild'],
       "prof": ["%s %d/%d" % (p[0], p[2], p[3]) for p in profs], "spec": spec, "stats": stats,
       "gear": {k: g[:9] for k, g in A['gear'].items()}}
def sub(pat, new):
    global s
    s2, n = re.subn(pat, lambda m: new, s, count=1, flags=re.S); assert n == 1, pat; s = s2
def put(n, val):
    global s
    a, b = span(s, n); s = s[:a] + val + s[b:]
put('ARM', J(ARM))
put('ARMX', J(A['armx']))
if A.get('img') and not re.search(r'const ARM_IMG="data:', s): sub(r'const ARM_IMG="[^"]*";', 'const ARM_IMG="%s";' % A['img'])
m = re.search(r'const OWN=new Set\((\[.*?\])\);', s, re.S)
if m:
    own = json.loads(m.group(1).replace("'", '"')); own += [str(g[8]) for g in A['gear'].values() if str(g[8]) not in own]
    sub(r'const OWN=new Set\(\[.*?\]\);', 'const OWN=new Set(%s);' % J(own))
# PLAN is JSON on the newer guides and a JS object literal on the first three: update the same fields either way
pa, pb = span(s, 'PLAN'); plan = s[pa:pb]
vals = {'level': J(A['level']), 'checked': J(date), 'prof': J(' · '.join('%s %d/%d' % (p[0], p[2], p[3]) for p in profs)),
        'now': J(' · '.join(g[0] for k, g in A['gear'].items() if k != 'shirt'))}
for k, v in vals.items():
    plan = re.sub(r'((?<=[{,\s])"?%s"?\s*:\s*)("(?:[^"\\]|\\.)*"|\d+)' % k, lambda mm: mm.group(1) + v, plan, count=1)
s = s[:pa] + plan + s[pb:]
# Armory gear also needs item entries so tooltips work
i, j = span(s, 'I'); j -= 1  # just before the closing brace
have = set(re.findall(r'(?:^|[{,\s])"?(\w+)"?:\[', s[i:j]))
add = ''.join('\n%s:%s,' % (g[8], J(g[:8] + ['https://www.wowhead.com/forever/item=%s' % g[8]])) for g in A['gear'].values() if str(g[8]) not in have)
if add and not s[:j].rstrip().endswith((',', '{')): add = ',' + add  # the last entry may have no trailing comma
s = s[:j] + add + s[j:]
open(html, 'w').write(s); print('updated', html, 'level', A['level'])
