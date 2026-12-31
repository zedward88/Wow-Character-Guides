"""Bosses, boss loot and quests found missing by the Dec 31, 2026 review. build_overlay.py applies them on top of its own data.
Sources: QuestieDB (WoW Forever drop links), wowtbc.gg Forever loot tables, the original game's loot groups (cmangos classic-db)
for shared drops, Warcraft Tavern and warcraft.wiki.gg for bosses and quests."""
DS2 = 'Summoned with the Brazier of Beckoning or Invocation, near the end of the Dungeon Set 2 quests.'
# extra boss rows: dungeon: [(put after this boss, [name, tip, optional])]
BOSSES = {
 'sht': [('Venomridge', ['King Op', 'Rare: a big white gorilla. Not every run.', 1])],
 'brd': [('Ring of Law', ['Theldren', 'Only comes if someone uses the Banner of Provocation in the Ring of Law (Dungeon Set 2 quests). He brings four helpers: kill the healer first.', 1]),
         ('Magmus', ['Princess Moira Bronzebeard', 'Stands with the Emperor and heals him: interrupt her. Leave her alive if you are on the quest to save her.', 1])],
 'dme': [('Hydrospawn', ['Pimgib', "Lethtendris's imp. Kill it before her.", 1]), ('Alzzin the Wildshaper', ['Isalien', DS2, 1])],
 'dmw': [("Immol'thar", ["Lord Hel'nurath", 'Only Warlocks can call him, at the end of their level 60 mount quest.', 1])],
 'scholo': [('Rattlegore', ['Death Knight Darkreaver', 'Only Shamans can call him, for the quest The Darkreaver Menace.', 1]), ('The Ravenian', ['Kormok', DS2, 1])],
 'stl': [('Timmy the Cruel', ['Malor the Zealous', 'In the Scarlet Bastion. Kill the soldiers with him first.', 1]), ('Hearthsinger Forresten', ['Fras Siabi', 'The tobacco seller, in his shop. Fire spells, so stay spread out.', 1]),
         ('Postmaster Malown', ['Jarien and Sothos', DS2 + ' Two at once: kill one, then the other.', 1])],
 'lbrs': [('War Master Voone', ['Mor Grayhoof', DS2, 1])],
 'ubrs': [('The Beast', ['Lord Valthalak', DS2 + ' He calls helpers at 75%, 50% and 25% health.', 1])],
 'zf': [('Hydromancer Velratha', ['Sandfury Executioner', "At the top of the stairs. He carries the key to Sergeant Bly's cages, so kill him before the big stairs fight."])],
}
TIPS = {('st', 'The six troll mini-bosses'): "Gasher, Hukku, Loro, Mijan, Zolo and Zul'Lor. Kill all six on the balconies to open the way to Jammal'an.", ('brd', 'Emperor Dagran Thaurissan'): 'Last boss. For the quest, leave Princess Moira alive and only interrupt her heals.',
        ('ubrs', 'Solakar Flamewreath'): None}
TIPS = {k: v for k, v in TIPS.items() if v}
NPCS = {'Jarien and Sothos': [16101, 16102], 'Theldren': [16059], 'Princess Moira Bronzebeard': [8929], 'King Op': [261993]}
# exact lists: dungeon -> boss -> ids to add
DRAG = [12464, 12466, 10795, 12463, 10796, 10797, 12465, 12243]
SCH = [14611, 14612, 14614, 14615, 14616, 14620, 14621, 14622, 14623, 14624, 14626, 14629, 14631, 14632, 14633, 14636, 14637, 14638, 14640, 14641, 18680, 18681, 18682, 18683, 18684, 23200, 23201]
GG = [18493, 18494, 18496, 18497, 18498]
ADD = {
 'st': {'The six troll mini-bosses': [10783, 10784, 10785, 10786, 10787, 10788], 'Dreamscythe': DRAG, 'Weaver': DRAG, 'Morphaz': DRAG, 'Hazzas': DRAG, 'Avatar of Hakkar': [10838, 10842, 10843, 10844, 10845, 10846]},
 'dmn': {"Guard Mol'dar": GG, "Guard Slip'kik": GG},
 'stl': {'Malor the Zealous': [276397], 'Crimson Hammersmith': [276403, 276404, 276419]},
 'stu': {'Black Guard Swordsmith': [276434, 276455, 276456]},
 'bmh': {'Sabella No-Eyes': [280083]},
 'sht': {'King Op': [280026, 280027]},
 'zf': {'Chief Ukorz Sandscalp': [9479], "Witch Doctor Zum'rah": [18082, 18083], 'Sandfury Executioner': [6440], 'Zerillis': [6440]},
}
# items that sat under the wrong boss
DROP = {'zf': {"Witch Doctor Zum'rah": [9479], 'Sergeant Bly': [6440]}, 'brd': {'Warder Stilgiss': [11755, 22242]}}
# "Trash mobs" rows leave out whatever a boss row already has
SHARED = {'scholo': {b: SCH for b in ('Instructor Malicia', 'Doctor Theolen Krastinov', 'Lorekeeper Polkelt', 'The Ravenian', 'Lord Alexei Barov', 'Lady Illucia Barov')}}
CHESTS = {'dmn': [('Gordok Tribute', 'Gordok Tribute chest (after King Gordok)')]}
NPC = lambda i, n, z, x, y: {'t': 'npc', 'id': i, 'n': n, 'z': z, 'p': [[x, y]]}
THOR = NPC(8256, 'Curator Thorius', 1537, 71.5, 15.7); SULLY = NPC(260271, 'Sully McCleary', 15, 63.4, 42.4); RIFT = NPC(258023, 'Sergeant Riftan', 16591, 30.4, 49.0); ASHE = NPC(257591, 'Ashe Amberhall', 16591, 66.6, 81.0)
LAND = NPC(20735, "Archmage Lan'dalock", 36, 15.4, 74.0); TIME = NPC(31439, 'Archmage Timear', 36, 15.4, 74.0); RAN = NPC(268425, 'Ranath Nightstride', 36, 17.8, 66.0); MATH = NPC(4217, 'Mathrengyl Bearwalker', 1657, 35.4, 8.4); TRUE = NPC(239822, 'Commander Truesong', 16, 11.8, 78.3)
IN = lambda i, n, z: {'t': 'npc', 'id': i, 'n': n, 'z': z}
# quest: (starts with, ends with)
QUESTS = {
 95790: ([{'t': 'obj', 'id': 0, 'n': 'Torn Field Journal', 'z': 16667}], [THOR]), 95925: ([THOR], [THOR]), 94983: ([RIFT], [RIFT]), 94997: ([RIFT], [ASHE]), 96771: ([RAN], [RAN]),
 95262: ([SULLY], [{'t': 'obj', 'id': 630604, 'n': 'Perfumed Note', 'z': 16620}]), 95263: ([{'t': 'obj', 'id': 630604, 'n': 'Perfumed Note', 'z': 16620}], [SULLY]),
 92345: ([TRUE], [MATH]), 92344: ([MATH], [MATH]), 97173: ([TIME], [TIME]), 96770: ([LAND], [LAND]), 94969: ([IN(259253, 'Marcus Tilwell', 16842)], [IN(259253, 'Marcus Tilwell', 16842)]),
}
RINGREP = {96246}  # repeatable, but worth listing
# written routes for dungeons without a map (Warcraft Tavern's route, in our words), and Tavern's interactive maps
ROUTE = {
 'krol': ([137], ['The cave entrance is just west of the fortress gates. Follow the stone road.', 'Turn right and go down into the quarry for Slavecrusher Grox.', 'Go back up the road to the camp with Twilight Commander Zarmok. The gate opens when he dies.', 'Past the gate, War Handler Ashka is in the wolf pen. Tunk is in the forge just after, where the path bends left.', "Go left at the fork and uphill. Zalfan is on this path. Go left again for Nar'gurk.", 'Go back a little and around the buildings to the two big bridges for Bossman Toof.', 'Cross the bridge and follow the winding road to the last house: Overlord Mugg.']),
 'alcaz': ([148], []),
 'bmh': ([146, 147], ['Go east and up the spiral path to Impaan the Imprisoner. Mopes can show up nearby after.', 'Back on the main path, go east. Withermaw is in the cave to the northeast; Tunnelweb Matriarch can hide in there too.', 'Outside the cave, go a little southeast and down to Bonesnout. Moontouched Wanderer can be in the far southeast corner.', 'Cross the hanging bridge on the east side. Inside, go left, cross the tree trunk and take the side way south for the Unbound Spirit.', 'Go northeast to the big room with Elder Shaman Bloodmane, then out the far side to the north.', 'Go down the ramp (Gortek can be near it) and turn right for Clawbert and the Blackmaw Behemoth.', 'Drop into the glowing hole behind them. You land in front of Varrox Bleakhoof.']),
 'sht': ([145], ['Jump into the pool at the entrance. The Torn Field Journal is at the empty camp on the shore.', 'Go west up the mountain path to the red panel. Put in 15 Red Power Crystals to call Cinder.', 'Back on the main road: Titanosaur. Then go north to the blue panel behind the waterfall for Snowtalon.', "Go east and take the dirt path past Tor'Rel and Izha'Rel. The green panel in the north cave calls Vitrix.", 'Keep going around: Direhorn Matriarch on the east side, Thunderhoof on the south side.', 'Venomridge is in the tar pits. The yellow panel right behind it calls Bolt.', 'Go to the big pillar in the middle and use the panel there for Nanaya.']),
 'rol': ([134], ["Alliance: turn left at the start for Captain Truman's quest. Then go down the stairs to the east and jump through the window on the right.", 'Kill Witherfang near the start, then go south along the left wall. Turn right at the three ghosts for The Baron.', 'Jump the broken pillar behind him. Hunters and Warlocks: dismiss your pet first.', "Pass the fenced graveyard. Viktor's burned house is past the courtyard; the statue for The Abandoned is in the courtyard.", "Take the narrow stairs out, go right and jump through the big window for Bjork. Then go straight south to Rath'mael."]),
}
MAPURL = 'https://forever.warcraftdb.com/embed/map/%d'

# Dire Maul quests the drop data can't place in a wing (goal is a chest, an item from anywhere, or a talk in the library)
WINGQ = {'dmn': {1193, 5518, 5525, 7703}, 'dmw': {7462, 7482, 7498, 7499, 7500, 7501, 7502, 7503, 7504, 7505, 7506, 7507}}
