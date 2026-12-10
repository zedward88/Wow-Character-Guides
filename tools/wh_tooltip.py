import re
SLOTS=['Two-Hand','One-Hand','Main Hand','Off Hand','Held In Off-hand','Ranged','Thrown','Ammo','Head','Neck','Shoulder','Back','Chest','Shirt','Tabard','Wrist','Hands','Waist','Legs','Feet','Finger','Trinket','Relic']
def parse(lines):
    o={'stats':[],'spells':[],'armor':None,'block':None,'dmg':None,'spd':None,'dps':None,'rl':0,'slot':None,'type':None,'ilvl':None}
    for i,l in enumerate(lines):
        m=re.match(r'^Item Level (\d+)$',l)
        if m: o['ilvl']=int(m.group(1));continue
        if o['slot'] is None:
            for s in sorted(SLOTS,key=len,reverse=True):
                if l.endswith(s) and (l==s or l.startswith('Binds') or l.startswith('Unique') or l.startswith('Quest')):
                    o['slot']=s
                    nxt=lines[i+1] if i+1<len(lines) else ''
                    if not re.match(r'^(\d|\+|Durability|Requires|Equip|Use|Chance)',nxt): o['type']=nxt
                    break
            if o['slot']: continue
        m=re.match(r'^(\d+) Armor$',l)
        if m: o['armor']=int(m.group(1));continue
        m=re.match(r'^(\d+) Block$',l)
        if m: o['block']=int(m.group(1));continue
        m=re.match(r'^(\d+ - \d+ Damage)$',l)
        if m: o['dmg']=m.group(1);continue
        m=re.match(r'^Speed (\d+\.\d+)$',l)
        if m: o['spd']='Speed '+m.group(1);continue
        m=re.match(r'^\((\d+(?:\.\d+)?) damage per second\)$',l)
        if m: o['dps']='('+m.group(1)+' damage per second)';continue
        l=re.sub(r'Classes: .*$','',l).strip()
        m=re.match(r'^Restores \+?(\d+) (mana|health) per 5 sec\.?$',l)
        if m: o['spells'].append('Equip: Restores %s %s per 5 sec.'%(m.group(1),m.group(2)));continue
        m=re.match(r'^([+-]\d+) (.+)$',l)
        if m and not l.startswith('+ '): o['stats'].append(l);continue
        m=re.match(r'^Requires Level (\d+)$',l)
        if m: o['rl']=int(m.group(1));continue
        if re.match(r'^(Equip|Use|Chance on hit):',l): o['spells'].append(re.sub(r'\s+\.', '.', re.sub(r'\+ (\d)',r'+\1',l)));continue
    return o
def t4(o):
    if o['dmg'] or o['dps']: return '|'.join(x for x in [o['dmg'],o['spd'],o['dps']] if x)
    return ', '.join(x for x in [('%d Armor'%o['armor']) if o['armor'] else None,('%d Block'%o['block']) if o['block'] else None] if x)
if __name__=='__main__':
    for L in [["Vigilant Buckler","Item Level 39","Binds when picked upOff Hand","Shield","728 Armor","16 Block","+7 Stamina","Durability 85 / 85","Equip: Increases your chance to Block attacks with a shield by 1.0%.","Sell Price: 64 77"],
              ["Kam's Walking Stick","Item Level 29","Binds when picked upTwo-Hand","Staff","39 - 60 Damage","Speed 2.80","(17.68 damage per second)","+10 Agility","+3 Intellect","Durability 100 / 100","Requires Level 24","Equip: Increases damage and healing done by magical spells and effects by up to 32.","Equip: Reduces the duration of all movement impairing effects on you by 10%."],
              ["Blackened Defias Belt","Item Level 22","Binds when picked upWaist","Leather","50 Armor","Durability 25 / 25","Requires Level 17","Equip: + 18 Attack Power."]]:
        o=parse(L);print(o,t4(o))
