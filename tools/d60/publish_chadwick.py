"""Make farmer-chadwick.html (live) from preview-farmer-chadwick.html: copies the tested -next.js files over the live ones and points the page at them.
Usage: python3 tools/d60/publish_chadwick.py   (Colin approved publishing on Dec 31, 2026)"""
import os, re, shutil
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))) + '/'
V = {'quests': 8, 'dungeon-gp': 36, 'talents': 3, 'skills': 2, 'profmoney': 18, 'zone': 29, 'trainers': 2, 'howplay': 7}
s = open(R + 'preview-farmer-chadwick.html').read()
for k, v in V.items():
    if open(R + k + '.js').read() != open(R + k + '-next.js').read(): shutil.copy(R + k + '-next.js', R + k + '.js'); print('updated', k + '.js')
    s, n = re.subn(r'src="(?:https://zedward88\.github\.io/Wow-Character-Guides/)?%s-next\.js\?v=\w+"' % k, 'src="%s.js?v=%d"' % (k, v), s); assert n == 1, (k, n)
assert '-next.js' not in s and 'forever/us/armory/chara' in s
open(R + 'farmer-chadwick.html', 'w').write(s)
for c in 'shaman paladin hunter mage warrior druid'.split():   # same shared files, so bump their versions too
    p = R + c + '.html'; t = open(p).read()
    for k in ('quests', 'dungeon-gp', 'talents', 'skills'): t = re.sub(r'(/%s\.js\?v=)\d+"' % k, lambda m: '%s%d"' % (m.group(1), V[k]), t)
    open(p, 'w').write(t)
p = R + 'index.html'; t = open(p).read()
if 'farmer-chadwick.html' not in t:
    a = '<a class="c" href="mage.html">'; assert a in t
    t = t.replace(a, '<a class="c" href="farmer-chadwick.html"><b>Beast Mastery Hunter · levels 1–60</b>Farmer Chadwick · Human</a>\n' + a)
    open(p, 'w').write(t)
