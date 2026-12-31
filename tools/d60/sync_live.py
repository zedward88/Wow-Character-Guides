"""Copy the daily Armory data (gear, level, professions, owned items) from each live guide into its preview base.
Usage: python3 tools/d60/sync_live.py [class ...]   Then rebuild with build_class60.py."""
import os, re, sys
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))) + '/'
def block(s, n):  # from 'const X=' to the line that ends the statement
    a = s.index('\nconst %s=' % n) + 1; b = re.compile(r';[ \t]*$', re.M).search(s, a).end(); return a, b
for c in sys.argv[1:] or ['shaman', 'paladin', 'hunter', 'mage', 'warrior', 'druid']:
    L = open(R + c + '.html').read(); f = R + 'preview-%s.html' % c; P = open(f).read(); ch = []
    for n in ('I', 'PLAN', 'OWN', 'ARM', 'PROF', 'ARMX'):
        if '\nconst %s=' % n not in L: continue
        a, b = block(L, n); x, y = block(P, n)
        if L[a:b] != P[x:y]: ch.append('%s %+d' % (n, (b - a) - (y - x))); P = P[:x] + L[a:b] + P[y:]
    open(f, 'w').write(P); print(c, ch)
