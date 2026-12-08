"""Find My plan picks that are replaced in the same slot within 2 levels.
Keep them when they are on the way: a quest reward, or a drop in a dungeon named in that plan section."""
import re, sys
sys.path.insert(0, 'tools/v2'); import lit
EQ = {'Head','Neck','Shoulder','Back','Chest','Wrist','Hands','Waist','Legs','Feet','One-Hand','Two-Hand','Main Hand','Off Hand','Held In Off-hand','Ranged','Thrown','Shield'}
DUNG = ['Deadmines','Wailing Caverns','Blackfathom','Stockade','Gnomeregan','Scarlet Monastery','SM ','Drowned City','Hall of Thanes','Excavation','Dalaran','Razorfen','Shadowfang','Uldaman']
def find(s):
    I = lit.get(s, 'I'); SRC = lit.get(s, 'SRC') or {}; ST = lit.get(s, 'STEPS')
    secs = []
    for sec in ST:
        m = re.match(r'(\d+)', str(sec['lv']))
        if not m: continue
        it = {}
        for r in sec['rows']:
            if isinstance(r, list) and len(r) > 1 and str(r[1]) in I and I[str(r[1])][2] in EQ:
                it.setdefault(I[str(r[1])][2], str(r[1]))
        secs.append((int(m.group(1)), sec, it))
    out = []
    for k, (L, sec, it) in enumerate(secs):
        for slot, i in it.items():
            for L2, sec2, it2 in secs[k+1:]:
                if L2 - L > 2: break
                if slot in it2 and it2[slot] != i:
                    src = (str(SRC.get(i, '')) + ' ' + next((r[2] for r in sec['rows'] if isinstance(r, list) and str(r[1]) == i), ''))
                    quest = re.search(r'\bquest\b', src, re.I)
                    here = any(d.lower() in src.lower() and d.lower() in sec['t'].lower() for d in DUNG)
                    out.append((sec['lv'], i, I[i][0], I[it2[slot]][0], L2, 'keep' if quest or here else 'drop', src[:70]))
                    break
    return out
if __name__ == '__main__':
    for g in sys.argv[1:]:
        print('##', g)
        for o in find(open('preview-v2-' + g + '.html').read()): print(o)
