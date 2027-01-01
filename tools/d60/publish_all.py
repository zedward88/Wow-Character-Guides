"""Make the seven live guides from the tested previews: preview-{class}-60.html -> {class}.html, preview-farmer-chadwick.html -> farmer-chadwick.html.
Copies data/l60-next and the changed -next.js files over the live ones. Bump V (and DATAV) whenever a file changes, so browsers fetch it again.
Usage: python3 tools/d60/publish_all.py   (Colin approved publishing on Dec 31, 2026)"""
import glob, os, re, shutil
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))) + '/'
V = {'lvl60': 5, 'quests': 9, 'dungeon-gp': 37, 'talents': 3, 'skills': 2, 'profmoney': 18, 'zone': 29, 'trainers': 3, 'howplay': 7}; DATAV = 5
for f in glob.glob(R + 'data/l60-next/*.json'): shutil.copy(f, R + 'data/l60/')
for k in V:
    t = open(R + k + '-next.js').read()
    if k == 'lvl60':
        i = t.index('/* PREVIEW copy'); j = t.index('\n', i) + 1; t = t[:i] + '/* ' + t[j:].lstrip()
        t, n = re.subn(r"V = '\d+', DIR = 'data/l60-next/'", "V = '%d', DIR = 'data/l60/'" % DATAV, t); assert n == 1
    if open(R + k + '.js').read() != t: open(R + k + '.js', 'w').write(t); print('updated', k + '.js')
for c in 'shaman paladin hunter mage warrior druid farmer-chadwick'.split():
    s = open(R + 'preview-%s.html' % (c if c == 'farmer-chadwick' else c + '-60')).read()
    for k, v in V.items():
        s, n = re.subn(r'src="(?:https://zedward88\.github\.io/Wow-Character-Guides/)?%s-next\.js\?v=\w+"' % k, 'src="%s.js?v=%d"' % (k, v), s); assert n == 1, (c, k, n)
    assert '-next.js' not in s and 'forever/us/armory/chara' in s, c
    open(R + c + '.html', 'w').write(s)
p = R + 'index.html'; t = open(p).read(); t = t.replace('levels 10–39', 'levels 10–60')
open(p, 'w').write(t)
