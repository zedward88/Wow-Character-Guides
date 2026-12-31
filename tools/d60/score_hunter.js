const GW={"Agility":1,"Hit%":14,"Hit":1.1,"Ranged Attack Power":0.5,"Attack Power":0.5,"Intellect":0.4,"Stamina":0.3,"Crit%":14,"Critical Strike":1.0,"Haste":0.6,"Strength":0.05,"Spirit":0.05,"Dodge%":3,"Armor":0.005,"RDPS":4,"MDPS":0.4};
const GPARSE=t=>{const o={};const add=(k,v)=>o[k]=(o[k]||0)+v;
(t[5]||[]).forEach(s=>{const m=String(s).match(/^\+?(-?\d+)\s+(.+)$/);if(m){let k=m[2].replace(/^to /,'');if(/All Resistances/.test(k))return;add(k,+m[1])}});
(t[6]||[]).forEach(s=>{s=String(s);let m;
 if(m=s.match(/healing done by up to (\d+) and damage done by up to (\d+)/i)){add('Spell Healing',+m[1]);add('Spell Damage',+m[2])}
 else if(m=s.match(/damage and healing done by magical spells and effects by up to (\d+)/i))add('Spell Power',+m[1]);
 else if(m=s.match(/healing done by spells and effects by up to (\d+)/i))add('Spell Healing',+m[1]);
 else if(m=s.match(/damage done by magical spells and effects by up to (\d+)/i))add('Spell Damage',+m[1]);
 else if(m=s.match(/damage done by (Fire|Frost|Shadow|Nature|Arcane|Holy) spells and effects by up to (\d+)/i))add(m[1][0].toUpperCase()+m[1].slice(1).toLowerCase()+' Damage',+m[2]);
 else if(m=s.match(/chance to hit with all spells and attacks by (\d+(?:\.\d+)?)%/i))add('Hit%',+m[1]);
 else if(m=s.match(/Restores (\d+) mana per 5 sec/i))add('Mana every 5 sec',+m[1]);
 else if(m=s.match(/Restores (\d+) health per 5 sec/i))add('Health every 5 sec',+m[1]);
 else if(m=s.match(/^Equip: \+(\d+) Armor\.?$/i))add('Armor',+m[1]);
 else if(m=s.match(/Increases ranged attack power by (\d+)/i))add('Ranged Attack Power',+m[1]);
 else if(m=s.match(/Increases attack power by (\d+)/i))add('Attack Power',+m[1]);
 else if(m=s.match(/chance to get a critical strike(?: with (?!spells)[a-z ]+)? by (\d+(?:\.\d+)?)%/i))add('Crit%',+m[1]);
 else if(m=s.match(/chance to hit(?: with (?!spells)[a-z ]+)? by (\d+(?:\.\d+)?)%/i))add('Hit%',+m[1]);
 else if(m=s.match(/chance to dodge an attack by (\d+(?:\.\d+)?)%/i))add('Dodge%',+m[1]);
 else if(m=s.match(/chance to parry an attack by (\d+(?:\.\d+)?)%/i))add('Parry%',+m[1]);
 else if(m=s.match(/chance to block attacks with a shield by (\d+(?:\.\d+)?)%/i))add('Block%',+m[1]);
 else if(m=s.match(/block value of your shield by (\d+)/i))add('Block Value',+m[1]);
 else if(m=s.match(/Increased Defense \+(\d+)/i))add('Defense',+m[1]);
 else if(m=s.match(/Enchanted: Stamina \+(\d+) and Armor \+(\d+)/i)){add('Stamina',+m[1]);add('Armor',+m[2])}
 else if(m=s.match(/Enchanted: \+(\d+) (\w+)/i))add(m[2],+m[1]);
});
const a=String(t[4]||'');let m;if(m=a.match(/\(([\d.]+) damage per second\)/))o.DPS=+m[1];if(m=a.match(/(\d+) Armor/))add('Armor',+m[1]);if(m=a.match(/(\d+) Block/))add('Block Value',+m[1]);return o};

const PK=new Set(['Hit%','Crit%','Dodge%','Parry%','Hit','Critical Strike','Haste']);
const P=JSON.parse(require('fs').readFileSync(0,'utf8'));const o={};
for(const [id,t,lv] of P){const s=GPARSE(t);const f=Math.min(1,Math.pow(lv/60,1.5));let v=0;for(const [k,x] of Object.entries(s)){if(k==='DPS')continue;let w=GW[k]||0;if(k==='Intellect'&&lv>=52)w+=0.1*Math.min(5,lv-51);/* Careful Aim: 1 point at 52, all 5 at 56 */v+=w*x*(PK.has(k)?f:1)}if(s.DPS)v+=s.DPS*(/^Ranged/.test(t[2])?4:0.4);o[id]=Math.round(v*10)/10}
console.log(JSON.stringify(o));