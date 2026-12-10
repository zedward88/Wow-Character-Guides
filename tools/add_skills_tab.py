"""Add the 'Class skills' tab (skills.js) to guide pages. Idempotent.
Usage: python3 tools/add_skills_tab.py page.html [...]"""
import re, sys
for p in sys.argv[1:]:
    s = open(p).read()
    if 'id="t-skl"' in s: print(p, 'already has it'); continue
    cls = re.search(r"window\.GEARCTX=\{[^;]*?cls:'([A-Za-z]+)'", s).group(1)
    reps = [
        ('<button role="tab" id="t-tal" aria-selected="false">Talents</button>',
         '<button role="tab" id="t-tal" aria-selected="false">Talents</button>\n        <button role="tab" id="t-skl" aria-selected="false">Class skills</button>'),
        ('const tabs={', "const tabs={skl:document.getElementById('t-skl'),"),
        ("k==='qst'?'<div id=\"qroot\"></div>':", "k==='qst'?'<div id=\"qroot\"></div>':k==='skl'?'<div id=\"skroot\"></div>':"),
        ("render(k);", "render(k);if(k==='skl'){const go=()=>skillsTab(document.getElementById('skroot'),{cls:'%s',level:ARM.level||PLAN.level});window.skillsTab?go():addEventListener('load',go)}" % cls),
        ('<script src="https://zedward88.github.io/Wow-Character-Guides/trainers.js"></script>',
         '<script src="https://zedward88.github.io/Wow-Character-Guides/trainers.js"></script>\n<script src="https://zedward88.github.io/Wow-Character-Guides/skills.js?v=1"></script>'),
    ]
    for a, b in reps:
        assert s.count(a) == 1, (p, a[:50], s.count(a))
        s = s.replace(a, b)
    if "tabs.tal.onclick=()=>pick('tal');" in s:
        s = s.replace("tabs.tal.onclick=()=>pick('tal');", "tabs.tal.onclick=()=>pick('tal');tabs.skl.onclick=()=>pick('skl');")
    open(p, 'w').write(s); print(p, 'ok', cls)
