"""Add the Reagents tab (How to play) to a guide page.
Usage: python3 tools/add_reagents.py in.html out.html [preview-banner-text]"""
import re, sys
src, dst = sys.argv[1], sys.argv[2]
s = open(src, encoding='utf-8').read()
if 'id="t-reag"' not in s:
    s, n = re.subn(r'(<button role="tab" id="t-prof"[^>]*>[^<]*</button>)', r'\1\n        <button role="tab" id="t-reag" aria-selected="false">Reagents</button>', s, count=1); assert n
    s = s.replace("const tabs={", "const tabs={reag:document.getElementById('t-reag'),", 1)
    if "Object.entries(tabs))b.onclick" not in s:
        s = s.replace("tabs.dguide.onclick=()=>pick('dguide');", "tabs.dguide.onclick=()=>pick('dguide');tabs.reag.onclick=()=>pick('reag');", 1)
    s = s.replace("k==='dguide'?'<div id=\"dgroot\"></div>':", "k==='dguide'?'<div id=\"dgroot\"></div>':k==='reag'?'<div id=\"rgroot\"></div>':", 1)
    s = s.replace("if(k==='dguide'){", "if(k==='reag'){const go=()=>reagentsTab(document.getElementById('rgroot'),{profs:PROF.map(p=>p.n)});window.reagentsTab?go():addEventListener('load',go)}if(k==='dguide'){", 1)
    s = re.sub(r'(<script src="https://zedward88\.github\.io/Wow-Character-Guides/dungeon\.js\?v=\d+"></script>)', r'\1\n<script src="https://zedward88.github.io/Wow-Character-Guides/reagents.js?v=3"></script>', s, count=1)
if len(sys.argv) > 3:
    s = s.replace('<head>', '<head><meta name="robots" content="noindex">', 1)
    s = s.replace('<body>', '<body><div style="background:#f0c25a;color:#222;padding:8px 14px;font:600 14px system-ui;text-align:center">%s</div>' % sys.argv[3], 1)
assert 'reagentsTab(' in s and 'reagents.js' in s and "k==='reag'" in s and ("tabs.reag.onclick" in s or "Object.entries(tabs))b.onclick" in s)
open(dst, 'w', encoding='utf-8').write(s)
print('ok', dst)
