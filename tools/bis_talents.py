"""Talent-aware gear weights (idempotent). Each guide's talent plan (TAL / window.TALREF) changes what stats are worth:
from the level a talent is taken, its rule adds to (+) and/or multiplies (x) the base weights in GW.
GSC then uses GWL(stat, level). Rules are our own reading of each talent, kept short and conservative.
Usage: python3 tools/bis_talents.py page.html [...]"""
import json, re, sys
SP = ['Spell Power', 'Spell Damage']
RULES = {
 'Shaman': [
  ['Mental Dexterity', {'Intellect': ['+', 0.5]}, 'Intellect becomes Attack Power (1 Int = 1 AP at 3/3)'],
  ['Ancestral Knowledge', {'Intellect': ['x', 1.05]}, 'more Intellect from items'],
  ['Thundering Strikes', {'Crit%': ['x', 1.2], 'Critical Strike': ['x', 1.2]}, 'crit feeds Flurry and spell crits'],
  ['Flurry', {'Crit%': ['x', 1.3], 'Critical Strike': ['x', 1.3]}, 'each crit speeds your next attacks'],
  ['Elemental Weapons', {'Spell Power': ['+', 0.25], 'Spell Damage': ['+', 0.25], 'Nature Damage': ['+', 0.2], 'Fire Damage': ['+', 0.2]}, 'weapon imbues and shocks scale with spell power'],
  ['Stormstrike', {'Spell Power': ['+', 0.15], 'Spell Damage': ['+', 0.15], 'Nature Damage': ['+', 0.15]}, 'Stormstrike boosts your next Lightning Bolt or Earth Shock'],
  ['Tidal Focus', {'Hit%': ['x', 0.8], 'Hit': ['x', 0.8]}, 'talent hit means less hit needed from gear'],
 ],
 'Paladin': [
  ['Your 15 Retribution points', {'Crit%': ['x', 1.3], 'Critical Strike': ['x', 1.3], 'MDPS': ['+', 1.0], 'Strength': ['+', 0.2], 'Spell Power': ['+', 0.1], 'Spell Damage': ['+', 0.1], 'Holy Damage': ['+', 0.1]}, 'Seal of Command and Conviction: weapon damage and crit matter more'],
  ['Redoubt', {'Block%': ['x', 1.2], 'Block Value': ['+', 0.1]}, 'more blocks'],
  ['Precision', {'Hit%': ['x', 0.8], 'Hit': ['x', 0.8]}, 'talent hit means less hit needed from gear'],
  ['Shield Specialization', {'Block%': ['x', 1.2]}, 'blocks return mana'],
  ['Toughness', {'Armor': ['x', 1.1]}, 'more armor from items'],
  ['Holy Shield', {'Spell Power': ['+', 0.15], 'Spell Damage': ['+', 0.15], 'Holy Damage': ['+', 0.15], 'Block%': ['x', 1.2]}, 'blocks deal Holy damage'],
 ],
 'Hunter': [
  ['Deadly Aspects', {'Ranged Attack Power': ['x', 1.1], 'Attack Power': ['x', 1.1]}, 'stronger Aspects'],
 ],
 'Mage': [
  ['Precision', {'Hit%': ['x', 0.8], 'Hit': ['x', 0.8]}, 'talent hit means less hit needed from gear'],
  ['Ice Shards', {'Crit%': ['x', 1.3], 'Critical Strike': ['x', 1.3]}, 'Frost crits hit much harder'],
 ],
 'Warrior': [
  ['Defiance', {'Strength': ['x', 1.1], 'Attack Power': ['x', 1.1], 'MDPS': ['x', 1.1]}, 'more threat from damage'],
  ['Master of Defense', {'Dodge%': ['x', 1.1], 'Parry%': ['x', 1.1], 'Dodge': ['x', 1.1], 'Parry': ['x', 1.1]}, 'dodges and parries give Rage'],
 ],
 'Druid': [
  ['Moonglow', {'Intellect': ['x', 0.9]}, 'cheaper spells'],
  ['Moon and Stars', {'Crit%': ['x', 1.1], 'Critical Strike': ['x', 1.1]}, 'Moonfire crits more'],
  ['Nature\'s Majesty', {'Crit%': ['x', 1.15], 'Critical Strike': ['x', 1.15]}, 'more crits'],
  ['Nature\'s Reach', {'Hit%': ['x', 0.7], 'Hit': ['x', 0.7]}, '+4% hit from the talent'],
  ['Vengeance', {'Crit%': ['x', 1.4], 'Critical Strike': ['x', 1.4]}, 'crits hit much harder'],
 ],
}
# Level rules: [from level, {stat: [op, value]}]. She Tickle leans damage for questing until 40, then shifts back toward survival.
SURVK = ['Stamina', 'Armor', 'Bonus Armor', 'Defense', 'Dodge%', 'Parry%', 'Block%', 'Block Value', 'Dodge', 'Parry', 'Block']
DMGK = ['Spell Power', 'Spell Damage', 'Holy Damage', 'Strength', 'MDPS', 'Crit%', 'Critical Strike']
LVL = {'Paladin': [[40, dict([(k, ['x', 1.3]) for k in SURVK] + [(k, ['x', 0.8]) for k in DMGK]), 'gear shifts back toward survival for harder dungeons: survival stats count 30% more, damage stats 20% less']]}
GWL = ("const GWL=(k,lv)=>{let w=GW[k]||0;const T=window.TALREF||(typeof TAL!=='undefined'?TAL:[]);const L=+lv||+(typeof ARM!=='undefined'&&ARM.level)||1;"
       "for(const r of TALW){const t=T.find(x=>x[1]===r[0]);if(!t||parseInt(t[0])>L)continue;const e=r[1][k];if(!e)continue;if(e[0]==='+')w+=e[1];else w*=e[1]}for(const r of TALV){if(L<r[0])continue;const e=r[1][k];if(!e)continue;if(e[0]==='+')w+=e[1];else w*=e[1]}return w};")
for p in sys.argv[1:]:
    s = open(p).read()
    cls = re.search(r"window\.GEARCTX=\{[^;]*?cls:'([A-Za-z]+)'", s).group(1)
    rules = [[r[0], r[1], r[2]] for r in RULES.get(cls, [])]
    blob = 'const TALW=' + json.dumps(rules, separators=(',', ':')) + ';const TALV=' + json.dumps(LVL.get(cls, []), separators=(',', ':')) + ';window.TALWREF=TALW;window.TALVREF=TALV;' + GWL
    if 'const TALW=' in s:
        s = re.sub(r"const TALW=.*?return w\};", lambda m: blob, s, count=1, flags=re.S)
    else:
        a = "const GPK=new Set("
        assert s.count(a) == 1, (p, 'run bis_weights.py first')
        s = s.replace(a, blob + a)
        old = "v+=(GW[k]||0)*x*(GPK.has(k)?f:1)"
        assert s.count(old) == 1, p
        s = s.replace(old, "v+=GWL(k,lv)*x*(GPK.has(k)?f:1)")
    open(p, 'w').write(s); print(p, cls, len(rules), 'talent rules')
