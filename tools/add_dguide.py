"""Add the Dungeon Guide tab (How to play) to a guide page and rename the "Where to go" nav group.
Usage: python3 tools/add_dguide.py in.html out.html [preview-banner-text]"""
import re, sys
src, dst = sys.argv[1], sys.argv[2]
s = open(src).read()
s = s.replace('<div class="navt">Where to go</div>', '<div class="navt">Tailored to you</div>', 1)
if 'id="t-dguide"' not in s:
    s = re.sub(r'(<button role="tab" id="t-tal"[^>]*>Talents</button>)', r'\1\n        <button role="tab" id="t-dguide" aria-selected="false">Dungeon guide</button>', s, 1)
    s = s.replace("tabs.arm.onclick=()=>pick('arm');", "tabs.dguide.onclick=()=>pick('dguide');tabs.arm.onclick=()=>pick('arm');", 1)
    s = s.replace("let start='mine';", "window.GEARCTX={gsc:GSC,I,wl,cls:'%s',label:GW.label,level:ARM.level||PLAN.level,eq:Object.entries(ARM.gear||{}).map(([k,t])=>[GSLOT[k],t]).filter(e=>e[0])};let start='mine';" % re.search(r"zoneTab\(document\.getElementById\('zroot'\),\{cls:'(\w+)'", s).group(1), 1)
    s = s.replace("const tabs={", "const tabs={dguide:document.getElementById('t-dguide'),", 1)
    s = s.replace("k==='qst'?'<div id=\"qroot\"></div>':", "k==='qst'?'<div id=\"qroot\"></div>':k==='dguide'?'<div id=\"dgroot\"></div>':", 1)
    cls = re.search(r"zoneTab\(document\.getElementById\('zroot'\),\{cls:'(\w+)'", s).group(1)
    s = s.replace("if(k==='qst'){", "if(k==='dguide'){const go=()=>dungeonGuide(document.getElementById('dgroot'),{cls:'%s',level:ARM.level||PLAN.level,key:'%s',gear:{gsc:GSC,I,wl,cls:'%s',label:GW.label,eq:Object.entries(ARM.gear||{}).map(([k,t])=>[GSLOT[k],t]).filter(e=>e[0])}});window.dungeonGuide?go():addEventListener('load',go)}if(k==='qst'){" % (cls, cls.lower(), cls), 1)
    s = re.sub(r'(<script src="https://zedward88\.github\.io/Wow-Character-Guides/zone\.js[^"]*"></script>)', r'<script src="https://zedward88.github.io/Wow-Character-Guides/dungeon.js?v=22"></script>\n\1', s, 1)
if len(sys.argv) > 3:
    s = s.replace('Wow-Character-Guides/quests.js"', 'Wow-Character-Guides/quests-next.js?v=5"', 1)
    s = s.replace('<head>', '<head><meta name="robots" content="noindex">', 1)
    s = s.replace('<body>', '<body><div style="background:#f0c25a;color:#222;padding:8px 14px;font:600 14px system-ui;text-align:center">%s</div>' % sys.argv[3], 1)
assert ("tabs.dguide.onclick" in s or "Object.entries(tabs))b.onclick" in s) and "dungeonGuide(" in s and 't-dguide' in s
open(dst, 'w').write(s)
print('ok', dst)
