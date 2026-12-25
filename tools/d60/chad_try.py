import sys, json
sys.path.insert(0,'/home/user/wow-character-guides/tools/d60')
from plan60 import *
def usable(x):
    t,s=x.get('type'),x.get('slot')
    if s in('Head','Shoulder','Chest','Robe','Wrist','Hands','Waist','Legs','Feet'):return t in('Mail','Leather')
    if s in('Neck','Finger','Back','Trinket'):return True
    if s in('Ranged','Ranged Right'):return t in('Bow','Gun','Crossbow')
    return s=='Two-Hand' and t in('Axe','Sword','Polearm','Staff')
A=json.load(open('/home/user/w60/chad.json'));GS={'head':'Head','neck':'Neck','shoulder':'Shoulder','back':'Back','chest':'Chest','wrist':'Wrist','hand':'Hands','waist':'Waist','leg':'Legs','foot':'Feet','leftFinger':'Rings','rightFinger':'Rings','weapon':'Weapon','ranged':'Ranged'}
worn=[(GS[k],g[:8]) for k,g in A['gear'].items() if k in GS]
P=pool('Hunter',usable)
if __name__=='__main__':
    for b in picks(P,'/home/user/w60/gp.js',worn,[(45,45),(46,47),(48,49),(50,51),(52,53),(54,55),(56,57),(58,59),(60,60)]):
        print('=====',b['lv'])
        for r in b['rows']:print(r[0],r[1],r[2],P[r[2]]['it']['n'],'lv',r[3],'|',r[4],'|',r[5],'vs',r[6],P[r[2]]['it']['stats'],[x[:50] for x in P[r[2]]['it']['spells']][:2])
