"""Gear score accuracy patch for the guide pages (idempotent):
1. GPARSE reads more Forever equip lines: healing/damage split lines, school damage, 'hit with all spells and attacks',
   mana/health per 5, '+N Armor'.
2. GSC scales percentage stats (hit, crit, dodge, parry, block chance, expertise, haste, defense) by level:
   their weights are level 60 values, and they are worth far less while leveling (smaller damage and health pools).
   factor = min(1, (level/60)^1.5): 0.27 at 26, 0.5 at 38. Pass the level as GSC's 3rd argument; default = your level.
Usage: python3 tools/bis_weights.py page.html [...]"""
import sys, re
OLD_SP = "if(m=s.match(/damage and healing done by magical spells and effects by up to (\\d+)/i))add('Spell Power',+m[1]);"
NEW_SP = ("if(m=s.match(/healing done by up to (\\d+) and damage done by up to (\\d+)/i)){add('Spell Healing',+m[1]);add('Spell Damage',+m[2])}\n"
          " else if(m=s.match(/damage and healing done by magical spells and effects by up to (\\d+)/i))add('Spell Power',+m[1]);\n"
          " else if(m=s.match(/healing done by spells and effects by up to (\\d+)/i))add('Spell Healing',+m[1]);\n"
          " else if(m=s.match(/damage done by magical spells and effects by up to (\\d+)/i))add('Spell Damage',+m[1]);\n"
          " else if(m=s.match(/damage done by (Fire|Frost|Shadow|Nature|Arcane|Holy) spells and effects by up to (\\d+)/i))add(m[1][0].toUpperCase()+m[1].slice(1).toLowerCase()+' Damage',+m[2]);\n"
          " else if(m=s.match(/chance to hit with all spells and attacks by (\\d+(?:\\.\\d+)?)%/i))add('Hit%',+m[1]);\n"
          " else if(m=s.match(/Restores (\\d+) mana per 5 sec/i))add('Mana every 5 sec',+m[1]);\n"
          " else if(m=s.match(/Restores (\\d+) health per 5 sec/i))add('Health every 5 sec',+m[1]);\n"
          " else if(m=s.match(/^Equip: \\+(\\d+) Armor\\.?$/i))add('Armor',+m[1]);")
OLD_GSC = "const GSC=(t,slot)=>{if(!t)return 0;const s=GPARSE(t);let v=0;for(const [k,x] of Object.entries(s)){if(k==='DPS')continue;v+=(GW[k]||0)*x}"
NEW_GSC = ("const GPK=new Set(['Hit%','Crit%','Dodge%','Parry%','Block%','Hit','Critical Strike','Expertise','Dodge','Parry','Block','Haste','Defense']);"
           "const GLF=l=>Math.min(1,Math.pow(Math.max(1,+l||+(typeof ARM!=='undefined'&&ARM.level)||1)/60,1.5));"
           "const GSC=(t,slot,lv)=>{if(!t)return 0;const s=GPARSE(t);const f=GLF(lv);let v=0;for(const [k,x] of Object.entries(s)){if(k==='DPS')continue;v+=(GW[k]||0)*x*(GPK.has(k)?f:1)}")
for p in sys.argv[1:]:
    s = open(p).read(); ch = 0
    if 'GPK=new Set' not in s:
        assert s.count(OLD_GSC) == 1, (p, 'GSC'); s = s.replace(OLD_GSC, NEW_GSC); ch += 1
    if "healing done by up to (\\d+) and damage done by up to" not in s:
        assert s.count(OLD_SP) == 1, (p, 'SP'); s = s.replace(OLD_SP, NEW_SP); ch += 1
    m = re.search(r'const GW=(\{[^;]*\});', s)
    if m and '"Spell Damage"' not in m.group(1):
        sp = re.search(r'"Spell Power":([\d.]+)', m.group(1))
        if sp: s = s.replace(m.group(0), m.group(0).replace(sp.group(0), sp.group(0) + ',"Spell Damage":' + sp.group(1), 1)); ch += 1
    open(p, 'w').write(s); print(p, 'changes', ch)
