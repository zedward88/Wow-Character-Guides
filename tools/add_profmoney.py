"""Add the profession sections (train / farm / leveling guide / recipes to buy) and money columns to a guide page.
Usage: python3 tools/add_profmoney.py in.html out.html [preview-banner-text]"""
import re, sys
src, dst = sys.argv[1], sys.argv[2]
s = open(src, encoding='utf-8').read()
CRAFT = "['Leatherworking','Blacksmithing','Tailoring','Engineering','Alchemy','Enchanting','Cooking','First Aid']"
a = "return `<div class=\"callout\"><b>New to this?</b> Pick a profession below. Each one starts with where to farm what it needs, then the step-by-step plan. Your current skill row is highlighted.</div>`+bar+(window.trainerBox?trainerBox(sel,P):'')"
assert a in s
b = ("if(window.profSubs&&%s.includes(sel)&&(P.rows||(P.gath&&P.gath.some(g=>/×/.test(g[1]))))){const sk=PROF.find(p=>p.n==='Skinning')||{};const mn=PROF.find(p=>p.n==='Mining')||{};"
     "const big=sel==='Leatherworking'?`<a class=\"bigbtn\" href=\"https://zedward88.github.io/Wow-Character-Guides/skinning-planner.html?level=${ARM.level||20}&skill=${sk.cur||1}&spec=melee\" target=\"_blank\" rel=\"noopener\">🗺 Open the Skinning Planner</a><p class=\"note\">Leather and hides come from Skinning. The Skinning Planner ranks the best zones for your level and Skinning skill. The short list:</p>`"
     ":['Blacksmithing','Engineering'].includes(sel)?`<a class=\"bigbtn\" href=\"https://zedward88.github.io/Wow-Character-Guides/mining-map.html\" target=\"_blank\" rel=\"noopener\">🗺 Open the Mining map</a><p class=\"note\">Ore and stone come from Mining. The Mining map shows every ore spot by zone. The short list:</p>`:'';"
     "return `<div class=\"callout\"><b>New to this?</b> Pick a profession, then a section: where to train, where to farm, the leveling guide, or recipes to buy. Your current skill row is highlighted.</div>`+bar+profSubs(sel,P,{train:()=>(window.trainerBox?trainerBox(sel,P):''),farm:()=>big+farmHTML(sel),level:()=>profMoney(sel,P)})}\n" % CRAFT) + ("if(window.profSubs&&['Skinning','Mining','Herbalism','Fishing'].includes(sel)&&P.gath){const su='https://zedward88.github.io/Wow-Character-Guides/skinning-planner.html?level='+(ARM.level||20)+'&skill='+(P.cur||1)+'&spec=melee';const gb=sel==='Skinning'?`<a class=\"bigbtn\" href=\"${su}\" target=\"_blank\" rel=\"noopener\">🗺 Open the Skinning Planner</a><p class=\"note\">The Skinning Planner ranks the best zones for your level and Skinning skill. The short list:</p>`:sel==='Mining'?`<a class=\"bigbtn\" href=\"https://zedward88.github.io/Wow-Character-Guides/mining-map.html\" target=\"_blank\" rel=\"noopener\">🗺 Open the Mining map</a><p class=\"note\">The Mining map shows every ore spot by zone. The short list:</p>`:'';"
     "return `<div class=\"callout\"><b>New to this?</b> Pick a profession, then a section: where to train, where to farm, or what it's worth. Your current skill row is highlighted.</div>`+bar+profSubs(sel,P,{train:()=>(window.trainerBox?trainerBox(sel,P):''),farm:()=>gb+farmHTML(sel)+body,worth:()=>profMoney(sel,P)})}\n") + a
s = s.replace(a, b, 1)
s = s.replace("(window.profRoute?profRoute(sel,P):'')+farmHTML(sel)+body", "(window.profRoute?profRoute(sel,P):'')+farmHTML(sel)+body", 1)
s = s.replace("</style>", ".bigbtn{display:inline-block;margin:4px 0 10px;padding:12px 22px;border-radius:12px;background:#f0c25a;color:#1a1300;font-weight:800;font-size:18px;text-decoration:none;box-shadow:0 2px 8px rgba(0,0,0,.25)}.bigbtn:hover{background:#ffd877}\n</style>", 1)
s = re.sub(r'(<script src="https://zedward88\.github\.io/Wow-Character-Guides/dungeon\.js\?v=\d+"></script>)', r'\1\n<script src="https://zedward88.github.io/Wow-Character-Guides/profmoney.js?v=17"></script>', s, 1)
assert 'profmoney.js' in s and 'profSubs' in s
if len(sys.argv) > 3:
    s = s.replace('<head>', '<head><meta name="robots" content="noindex">', 1)
    s = s.replace('<body>', '<body><div style="background:#f0c25a;color:#222;padding:8px 14px;font:600 14px system-ui;text-align:center">%s</div>' % sys.argv[3], 1)
open(dst, 'w', encoding='utf-8').write(s)
print('ok', dst)
