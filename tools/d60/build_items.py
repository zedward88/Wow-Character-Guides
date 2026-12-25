import re
QN = ['POOR', 'COMMON', 'UNCOMMON', 'RARE', 'EPIC', 'LEGENDARY']
AP = re.compile(r'^Equip: \+(\d+) (ranged )?attack power\.?$', re.I)
def norm(x):
    """Older item texts say 'Equip: +20 Attack Power.': the guides read that from the stats list."""
    x = dict(x); st = [re.sub(r'(Resistance)Classes:.*', r'\1', s) for s in x.get('stats') or []]; sp = []
    for s in x.get('spells') or []:
        m = AP.match(s.strip())
        if m: st.append('+%s %sAttack Power' % (m[1], 'Ranged ' if m[2] else ''))
        else: sp.append(s)
    x['stats'], x['spells'] = st, sp
    if isinstance(x.get('q'), int): x['q'] = QN[x['q']]
    m = re.search(r'(\d+)', str(x.get('req') or '')); x['rl'] = int(m[1]) if m else x.get('rl') or 0
    return x
