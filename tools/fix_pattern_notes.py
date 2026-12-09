"""Rewrite where-to-get-the-pattern wording in a guide from data/pattern_src.json (Wowhead WoW Forever, Dec 9 2026).
SRC notes for crafted gear become: "Craft: <Prof> <skill>. <where the pattern comes from>".
Plan notes keep their own words but any "Pattern: ..." / "Plans: ..." / "pattern is ..." clause is replaced.
Usage: python3 tools/fix_pattern_notes.py in.html out.html"""
import json, re, sys
sys.path.insert(0, 'tools/v2'); import lit
A = json.load(open('data/gear_alt.json')); PS = json.load(open('data/pattern_src.json'))
WORD = {'favor': lambda p: p[1].replace('Buy it with', 'Pattern: buy it with'), 'vendor': lambda p: 'Pattern: ' + p[1][0].lower() + p[1][1:],
        'drop': lambda p: 'Pattern: ' + p[1][0].lower() + p[1][1:], 'world': lambda p: 'Pattern: ' + p[1][0].lower() + p[1][1:],
        'dungeon': lambda p: 'Pattern: ' + p[1][0].lower() + p[1][1:], 'quest': lambda p: 'Pattern: ' + p[1][0].lower() + p[1][1:], 'mixed': lambda p: 'Pattern: ' + p[1][0].lower() + p[1][1:]}
def where(iid):
    c = A['c'].get(str(iid))
    if not c: return None, None
    prof, learn, src = c[0], c[1], c[2]
    if src == 'T': return c, 'Taught by your ' + prof + ' trainer'
    if src == 'V': return c, 'Pattern: buy it from a vendor (see Learn it)'
    p = PS.get(str(c[5])) if len(c) > 5 and c[5] else None
    if not p or p[0] == 'none': return c, None
    return c, WORD[p[0]](p)
CL = re.compile(r"(?:\s*(?:Buy the |The )?(?:Pattern|Plans|pattern|plans)\b[^.]*(?:\.|$))+")
def fix(h):
    S = lit.get(h, 'SRC') or {}; ch = []
    for k in list(S):
        c, w = where(k)
        if not c or not w: continue
        new = f"Craft: {c[0]} {c[1]}. {w}"
        if S[k] != new: ch.append((k, S[k], new)); S[k] = new
    h = lit.put(h, 'SRC', S)
    ST = lit.get(h, 'STEPS')
    for sec in ST:
        for r in sec['rows']:
            if not (isinstance(r, list) and len(r) > 2 and isinstance(r[1], int)): continue
            c, w = where(r[1])
            if not c or not w or not re.search(r'[Pp]attern|[Pp]lans|Favor', r[2]): continue
            old = r[2]; t = re.sub(r'\s*\([^)]*\b(?:pattern|plans|Favor)\b[^)]*\)', '', old, flags=re.I)
            parts = [x for x in re.split(r'(?<=\.)\s+', t) if re.search(r'you have the (?:pattern|plans)', x, re.I) or not re.search(r'\b(?:pattern|plans|Favor|Stitchsong|Darkhammer|Shadowweave)\b', x, re.I)]
            t = ' '.join(parts).strip(); t = re.sub(r'\s*\.\s*$', '', t)
            t = (t + '. ' if t else '') + w
            if t != old: ch.append((r[1], old, t)); r[2] = t
    h = lit.put(h, 'STEPS', ST)
    return h, ch
if __name__ == '__main__':
    h, ch = fix(open(sys.argv[1]).read()); open(sys.argv[2], 'w').write(h)
    for k, a, b in ch: print(k, '|', str(a)[:90], '\n   ->', b[:140])
    print(len(ch), 'notes changed')
