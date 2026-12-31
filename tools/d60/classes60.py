"""Per-class facts for the 10-60 guides (build_class60.py)."""
BASE = {  # points each character already had when their guide's talent table starts
    'mage': {'Improved Frostbolt': 5, 'Precision': 2, 'Ice Shards': 1, 'Frostbite': 3, 'Ice Lance': 1},
    'warrior': {'Shield Specialization': 5, 'Improved Revenge': 3, 'Deflection': 5},
    'druid': {'Genesis': 5},
    'hunter': {'Deadly Aspects': 2, 'Hawk Eye': 2, 'Improved Concussive Shot': 2, 'Lethal Attacks': 2, 'Improved Stings': 2, 'Efficiency': 2, 'Careful Aim': 1, 'Rapid Killing': 1, 'Improved Arcane Shot': 1, 'Lone Wolf': 1},
    'paladin': {},
}
GID = {'mage': 'icy-frost-mage', 'warrior': 'icy-protection-warrior', 'druid': 'icy-balance-druid', 'hunter': 'icy-beast-mastery-hunter', 'paladin': 'icy-protection-paladin'}
KEY = {'mage': ['Ice Barrier'], 'warrior': ['Bastion', 'Shield Slam'], 'druid': ["Moonkin Form"], 'hunter': ['Bestial Swiftness', 'Intimidation', 'Bestial Wrath'], 'paladin': ['Shieldsworn']}
ARMOR = {'shaman': ('Mail', 'Leather'), 'paladin': ('Plate', 'Mail'), 'warrior': ('Plate', 'Mail'), 'mage': ('Cloth',), 'druid': ('Leather', 'Cloth'), 'hunter': ('Mail', 'Leather')}
WEAP = {  # slot kinds and weapon types this guide's spec uses
    'shaman': {'Two-Hand': ('Axe', 'Mace')},
    'paladin': {'One-Hand': ('Sword', 'Mace', 'Axe'), 'Main Hand': ('Sword', 'Mace', 'Axe'), 'Off Hand': ('Shield',), 'Shield': ('Shield',)},
    'warrior': {'One-Hand': ('Sword', 'Mace', 'Axe', 'Dagger'), 'Main Hand': ('Sword', 'Mace', 'Axe', 'Dagger'), 'Off Hand': ('Shield',), 'Shield': ('Shield',)},
    'mage': {'One-Hand': ('Sword', 'Dagger'), 'Main Hand': ('Sword', 'Dagger'), 'Two-Hand': ('Staff',), 'Off Hand': (None, '', 'Miscellaneous', 'Held In Off-hand'), 'Held In Off-hand': (None, '', 'Miscellaneous'), 'Ranged': ('Wand',), 'Ranged Right': ('Wand',)},
    'druid': {'One-Hand': ('Mace', 'Dagger'), 'Main Hand': ('Mace', 'Dagger'), 'Two-Hand': ('Staff', 'Mace'), 'Off Hand': (None, '', 'Miscellaneous', 'Held In Off-hand'), 'Held In Off-hand': (None, '', 'Miscellaneous')},
    'hunter': {'Two-Hand': ('Axe', 'Sword', 'Polearm', 'Staff'), 'Ranged': ('Bow', 'Gun', 'Crossbow'), 'Ranged Right': ('Bow', 'Gun', 'Crossbow')},
}
CASTER = {'mage', 'druid'}
# what kind of stats the spec wants: keeps caster gear off the melee plans and attack power off the caster plans
ROLE = {'shaman': 'melee', 'warrior': 'melee', 'hunter': 'melee', 'mage': 'caster', 'druid': 'caster'}
# Leatherworking specialization the plan assumes (you can only have one)
SPEC = {'shaman': 'Tribal'}
SKIP = {}
OWN = {'shaman': 'Leatherworking', 'paladin': 'Blacksmithing', 'warrior': 'Blacksmithing', 'mage': 'Tailoring', 'hunter': 'Engineering', 'druid': None}
CRAFTER = {'Leatherworking': 'Myfickle Pickle', 'Blacksmithing': 'Kylie or She Tickle', 'Tailoring': 'Nyxara', 'Engineering': 'Tutoo'}
CAT = {'shaman': {}, 'paladin': {'Weapon': 'Weapon & shield', 'Shield': 'Weapon & shield'}, 'warrior': {'Weapon': 'Weapon', 'Shield': 'Shield'}, 'mage': {'Weapon': 'Weapon', 'Off hand': 'Weapon', 'Ranged': 'Weapon'}, 'druid': {'Weapon': 'Weapon', 'Off hand': 'Weapon'}, 'hunter': {'Weapon': 'Melee', 'Ranged': 'Ranged'}}
SLOTS = ('Ranged', 'Weapon', 'Shield', 'Off hand', 'Head', 'Neck', 'Shoulder', 'Back', 'Chest', 'Wrist', 'Hands', 'Waist', 'Legs', 'Feet', 'Rings', 'Trinket')
S2 = 'Dungeon Set 2 quest chain, which starts with Deliana in Ironforge'
PIX = 'Sold by Pix Xizzix in Booty Bay for Tarnished Undermine Real'
# Pre-raid gear at 60, from Icy Veins' WoW Forever pre-raid lists (mage also Warcraft Tavern). item id: where it comes from ('' = use our own source text)
PRE = {
    'shaman': {13285: "Lower Blackrock Spire: Spirestone Battle Lord (rare, not always up)", 19323: 'Reputation: Stormpike Guard (Alterac Valley), Exalted', 227021: S2, 227003: S2, 272411: PIX, 227024: S2, 18530: 'Dire Maul North: the tribute chest after King Gordok', 227017: S2, 12966: '', 227006: S2, 14615: 'Scholomance: the smaller bosses', 227018: S2, 14612: 'Scholomance: the smaller bosses', 14616: 'Scholomance: the smaller bosses', 272406: PIX, 17713: '', 19325: 'Reputation: Stormpike Guard (Alterac Valley), Exalted', 13965: '', 22321: ''},
    'warrior': {280022: '', 14555: 'World drop: watch the Auction House', 19321: 'Reputation: Stormpike Guard (Alterac Valley), Exalted', 12602: '', 18499: 'Dire Maul North: the tribute chest after King Gordok', 226860: S2, 22411: '', 11746: '', 275736: 'Mount Hyjal quest: Work Well Done', 15411: '', 226867: S2, 16733: '', 272415: PIX, 226862: S2, 10845: '', 13951: '', 16735: 'Dungeon trash drop. Binds when equipped, so check the Auction House', 226870: S2, 16737: 'Dungeon trash drop. Binds when equipped, so check the Auction House', 226866: S2, 13142: '', 13498: '', 12935: '', 226871: S2, 11787: 'Blackrock Depths: Panzor the Invincible (rare, not always up)', 272408: PIX, 272409: PIX, 19325: 'Reputation: Stormpike Guard (Alterac Valley), Exalted', 272437: PIX, 13965: '', 18466: '', 18323: 'Dire Maul East: Zevrim Thornhoof'},
    'paladin': {22383: 'Blacksmithing 300', 22332: 'Scholomance: Kormok (you need the Dungeon Set 2 quests to call him)', 12602: '', 226989: S2, 276071: 'Scholomance: Marduk Blackpool', 275736: 'Mount Hyjal quest: Work Well Done', 14552: 'World drop: watch the Auction House', 18495: 'Dire Maul North: the tribute chest after King Gordok', 272411: PIX, 226992: S2, 14624: 'Scholomance: the smaller bosses', 226985: S2, 250583: '', 226990: S2, 14622: 'Scholomance: the smaller bosses', 14620: 'Scholomance: the smaller bosses', 14623: 'Scholomance: the smaller bosses', 14621: 'Scholomance: the smaller bosses', 11669: '', 272409: PIX, 272440: PIX, 22321: '', 20512: ''},
    'mage': {944: 'World drop: very rare, watch the Auction House', 13937: '', 13964: '', 18534: 'Dire Maul North quest: Gordok Tribute', 22253: '', 13938: '', 22408: '', 19108: 'Alterac Valley quest: Hero of the Stormpike', 226935: S2, 22267: '', 18727: '', 22403: '', 226936: S2, 18720: '', 22412: '', 272411: PIX, 14152: '', 13314: '', 226932: S2, 226929: S2, 18497: 'Dire Maul North: Guard Mol\'dar or Guard Slip\'kik', 226930: S2, 13253: '', 18405: '', 272393: PIX, 226933: S2, 13170: '', 226931: S2, 22231: '', 18102: '', 272406: PIX, 22339: 'Upper Blackrock Spire: Lord Valthalak (you need the Dungeon Set 2 quests to call him)', 12543: '', 13345: '', 13968: '', 272438: PIX, 12930: ''},
    'druid': {13937: '', 18534: 'Dire Maul North quest: Gordok Tribute', 13964: '', 18316: 'Dire Maul East: Pusillin', 19315: 'Reputation: Stormpike Guard (Alterac Valley), Exalted', 226773: S2, 19426: 'Darkmoon Faire: 1,200 tickets', 22403: '', 226778: S2, 272411: PIX, 226776: S2, 226775: S2, 226777: S2, 13253: '', 18405: '', 252486: '', 13170: '', 226774: S2, 18102: '', 272406: PIX, 12543: '', 13345: '', 13968: '', 272438: PIX, 12930: ''},
}
PRE_SRC = {'shaman': "Icy Veins' WoW Forever Enhancement Shaman", 'warrior': "Icy Veins' WoW Forever Protection Warrior", 'paladin': "Icy Veins' WoW Forever Protection Paladin", 'mage': "Icy Veins' and Warcraft Tavern's WoW Forever Mage", 'druid': "Icy Veins' WoW Forever Balance Druid", 'hunter': "Warcraft Tavern's WoW Forever Hunter"}
TITLE = {40: 'Levels 40–41: your first gear after 40', 42: "Levels 42–43: Uldaman and Krol'dok Stronghold", 44: "Levels 44–45: Zul'Farrak", 46: 'Levels 46–47: Maraudon', 48: 'Levels 48–49: Maraudon and Alcaz Island Prison', 50: "Levels 50–51: Un'Goro and the Sunken Temple", 52: 'Levels 52–53: Blackrock Depths', 54: 'Levels 54–55: Winterspring and the Plaguelands', 56: 'Levels 56–57: getting ready for 60', 58: 'Levels 58–59: the last dungeons', 60: 'Level 60: gear to start raiding'}
# plain words for talents the plan adds after 39
TALK = {
    'Improved Cone of Cold': 'More Cone of Cold damage (35% at 3/3)', 'Frost Channeling': 'Your Frost spells cost 15% less mana and pull less attention', 'Improved Blizzard': 'Blizzard slows everything in it, so mobs never reach you', 'Ice Barrier': 'A shield that soaks damage and makes your Frost spells hit harder. Keep it up all the time', "Winter's Chill": "Frostbolt always stacks Winter's Chill now. At 5 stacks, Cone of Cold hits much harder", 'Arctic Reach': 'Cast from farther away', 'Permafrost': 'Your slows last longer and slow more', 'Frost Warding': 'Better Ice Armor and a bigger Ice Barrier', 'Arcane Resilience': 'Intellect adds armor', 'Wand Specialization': 'Your wand hits 25% harder', 'Arcane Subtlety': 'Mobs resist your spells less',
    'Bastion': '+10% damage while you use a shield', 'Shield Slam': 'Hits hard, holds attention very well and can remove a magic buff. Your new main button', 'Improved Sunder Armor': 'Sunder Armor costs 3 less Rage', 'Improved Rend': 'Rend bleeds for 35% more', 'Cruelty': '+5% critical strike', 'Unbridled Wrath': 'A chance for extra Rage on every hit',
    "Nature's Focus": 'Getting hit rarely slows your Wrath and Starfire', 'Reflection': 'Half of your mana regeneration keeps going while you cast', "Nature's Grace": 'A critical strike makes your next casts 10% faster for 3 seconds', 'Improved Starfire': 'Starfire can stun the mob', 'Moonkin Form': '+10% Arcane and Nature damage, lots of armor, and +3% crit for your group. No healing while in the form', 'Naturalist': '+10% damage', 'Bloom': 'Rejuvenation and Regrowth heal a little extra when they end', 'Heart of the Wild': 'More Intellect',
    'Improved Revive Pet': 'Brings your pet back faster and cheaper', 'Endurance Training': 'More health and armor for your pet', 'Unleashed Fury': 'Your pet and hawk hit harder', 'Ferocity': 'Your pet and hawk crit 10% more', 'Bestial Discipline': 'Your pet attacks more often, and half your mana regeneration keeps going while you shoot', 'Intimidation': 'Your pet stuns the mob for 3 seconds', 'Frenzy': 'Your pet attacks 30% faster after a crit', 'Bestial Wrath': 'Your pet does 50% more damage for 18 seconds. The big one', 'Lethal Attacks': 'More critical strikes', 'Careful Aim': 'Your Intellect adds Attack Power',
    'Toughness': 'More armor from items', 'Anticipation': 'More Defense', 'Reckoning': 'Blocks and crits against you can give you extra attacks', 'Iron Creed': 'Holy Strike holds attention better and makes you take 6% less damage', 'Shieldsworn': 'Holy Strike comes back 4 seconds sooner and uses your shield', 'Sanctified Judgement': 'Judgement can give some mana back',
}

# What to do now, by the character's level on Dec 31, 2026 (level, zones, next dungeon). The builder stops if a character has moved more than 3 levels past it.
NOW = {
 'shaman': (30, 'Wetlands, Ashenvale or Duskwood', 'City of Dalaran or Gnomeregan'),
 'paladin': (30, 'Wetlands, Ashenvale or Duskwood with your Shaman partner', 'City of Dalaran or Gnomeregan'),
 'hunter': (34, 'Stranglethorn Vale, Desolace or Thousand Needles', 'Scarlet Monastery or The Drowned City with your group'),
 'mage': (25, 'Duskwood, Wetlands or Ashenvale', 'Blackfathom Deeps or the Excavation Site with your group'),
 'warrior': (36, 'Stranglethorn Vale, Desolace or the Riverglades', 'The Drowned City or Scarlet Monastery: Armory with your group'),
 'druid': (20, 'Redridge Mountains, Darkshore or Ashenvale', 'Deadmines now, Blackfathom Deeps from 22'),
}

# plan lines that named a craft nobody can hand over (it binds when picked up)
RETEXT = {'270067': "Arathi quest WANTED: Marez Cowl (elite, quest level 39). Pick one reward: Wild Headdress if your head slot is empty or weak, otherwise Arcane Runed Bracers", '4744': "Same quest, the other choice: take these if your head slot is already good (+9 Spell Power wrist). Only if you can't get the Spidertank Oilrag",
    '2169': "Deadmines: Sneed's Shredder", '5201': "Deadmines: Captain Greenskin", '274606': "The Drowned City: Deathless Marrow",
    '281312': "WoW Forever quest Stopping the Cycle", '7685': "Scarlet Monastery Graveyard: Bloodmage Thalnos (wear it at 32). An off-hand to go with a one-hand weapon"}
