"""Rotations 40-60 for the guides that stopped at 39 (Shaman and Paladin already go to 60).
From Icy Veins' WoW Forever Frost Mage, Protection Warrior, Balance Druid and Beast Mastery Hunter guides, in our own words."""
ROT = {
'mage': [
 {'lv': '40–49', 't': 'Ice Barrier and Cone of Cold', 'nw': "Ice Barrier (talent) at 40, new ranks at 46. Frostbolt rank 8 at 44. Ice Lance ranks at 42 and 48. Portals to Stormwind and Ironforge at 40.", 'b': {
  'Before the pull': ['Ice Armor, Arcane Intellect', 'Ice Barrier, so your Frost spells hit harder from the first cast'],
  'Single target': ['Frostbolt from as far away as you can', 'When Fingers of Frost or Frostbite shows up: Frostbolt, then Ice Lance right behind it', "At 5 stacks of Winter's Chill: Cone of Cold, even on one mob", 'Recast Ice Barrier when it has a few seconds left'],
  'Multiple mobs': ['Frost Nova, Cone of Cold, step back', 'Blizzard. With Improved Blizzard (44–46) they crawl and never reach you', 'Cold Snap for a second Frost Nova and Cone of Cold'],
  'Mana': ['Evocation when you are almost empty', 'Use your mana gem before you drink'], 'Staying alive': ['Ice Barrier, then Mana Shield', 'Ice Block if you are about to die', 'Blink away from anything that reaches you'],
  'In a dungeon': ['Polymorph the mob the tank marks', 'Let the tank hit first, then start with Blizzard']}},
 {'lv': '50–60', 't': 'Longer fights and bigger packs', 'nw': 'Frostbolt ranks at 50 and 56, Cone of Cold ranks at 50 and 58, Blizzard ranks at 52 and 60, Ice Barrier ranks at 52 and 58, Mage Armor rank 3 at 58.', 'b': {
  'Before the pull': ['Mage Armor in a group (more mana back), Ice Armor when you are alone', 'Ice Barrier up'],
  'Single target': ['Frostbolt, again and again', 'Fingers of Frost: Frostbolt into Ice Lance', "5 stacks of Winter's Chill: Cone of Cold", 'Use damage trinkets while Fingers of Frost is up'],
  'Multiple mobs': ['Cone of Cold every time it is ready', 'Blizzard in between', 'Cold Snap for an extra Cone of Cold'],
  'Mana': ['Evocation at about 5% mana', 'Mana gem, then a mana potion, in long boss fights'], 'Staying alive': ['Ice Barrier all the time', 'Ice Block also removes many bad effects'],
  'In a dungeon': ['Hit matters more: bosses are 2 or 3 levels above you', 'Save Cold Snap for when a pull goes wrong']}}],
'warrior': [
 {'lv': '40–49', 't': 'Plate and Shield Slam', 'nw': 'Plate armor at 40. Shield Slam (talent) at 45. Battle Shout and Intercept at 42, Revenge rank 4 at 44, Sunder Armor rank 4 at 46, Thunder Clap rank 5 at 48.', 'b': {
  'Before the pull': ['Battle Shout', 'Bloodrage', 'Charge in (Vanguard lets you do it in Defensive Stance)'],
  'Single target': ['Revenge every time it lights up', 'From 45: Shield Slam whenever Revenge is not ready', 'Sunder Armor up to five times on bosses and elites', 'Heroic Strike only with Rage to spare'],
  'Multiple mobs': ['Thunder Clap as they arrive', 'Demoralizing Shout early', 'Revenge and Shield Slam on different mobs', 'Sunder Armor on any mob Thunder Clap missed'],
  'Rage': ['Bloodrage between pulls so you start with Rage', 'On the last mob, stop Heroic Strike and save Rage for the next pack'], 'Staying alive': ['Shield Block on cooldown', 'Last Stand, then Shield Wall', 'Victory Rush when you are hurt'],
  'In a dungeon': ['Pull casters around a corner', 'Taunt fast when something gets loose']}},
 {'lv': '50–60', 't': 'Tanking the last dungeons', 'nw': 'Recklessness at 50. Battle Shout rank 6 and Shield Bash rank 3 at 52. Revenge, Shield Slam and Demoralizing Shout ranks at 54. Sunder Armor rank 5 and Thunder Clap rank 6 at 58. Shield Slam rank 4 at 60.', 'b': {
  'Before the pull': ['Battle Shout, Bloodrage', 'Say which mob dies first'],
  'Single target': ['Revenge', 'Shield Slam', 'Sunder Armor to five, then keep it there', 'Thunder Clap and Demoralizing Shout on every boss', 'Rend on mobs that live long enough'],
  'Multiple mobs': ['Thunder Clap, Demoralizing Shout', 'Shield Slam and Revenge, switching targets', 'Cleave only with spare Rage'],
  'Rage': ['Unbridled Wrath (57+) gives extra Rage on hits', 'Keep some Rage for Thunder Clap when the next pack comes'], 'Staying alive': ['Shield Wall for the scary moments, not as a last gasp', 'Last Stand when the healer is behind'],
  'In a dungeon': ['More Hit and Expertise means mobs stay on you', 'Let the healer drink before each pull']}}],
'druid': [
 {'lv': '40–49', 't': 'Moonkin Form', 'nw': 'Moonkin Form (talent) at 40: +10% Arcane and Nature damage. Innervate at 40. Barkskin at 44. Wrath rank 7 and Moonfire rank 8 at 46.', 'b': {
  'Before the pull': ['Mark of the Wild, Thorns', 'Moonkin Form'],
  'Single target': ['Wrath to start: each Wrath makes your next two Starfires faster (Eclipse)', 'Moonfire and Insect Swarm. Keep both up, but wait until they run out', 'Then repeat: one Wrath, two Starfires'],
  'Multiple mobs': ['Moonfire and Insect Swarm on each mob', 'Entangling Roots on the one you do not want yet', 'Hurricane on five or more'],
  'Mana': ['Innervate yourself when you are low and nobody else needs it', 'Low on mana: lean on Wrath, and cast Starfire only when Omen of Clarity makes it free'], 'Staying alive': ['Barkskin, then keep casting', 'You must leave Moonkin Form to heal yourself'],
  'In a dungeon': ['Wait for the tank, then Moonfire', 'Give Innervate to the healer in long fights']}},
 {'lv': '50–60', 't': 'Eclipse in long fights', 'nw': 'Starfire ranks at 50 and 58, Hurricane rank 2 at 50, Moonfire ranks at 52 and 58, Wrath rank 8 at 54, Insect Swarm ranks at 50 and 60.', 'b': {
  'Before the pull': ['Moonkin Form gives your whole group crit, so stand near them'],
  'Single target': ['Wrath as the fight starts', 'Moonfire and Insect Swarm', 'One Wrath, two Starfires, repeat', "Don't cast Starfire without an Eclipse charge, and don't cast Wrath when the charges are full"],
  'Multiple mobs': ['Two to four mobs: same as one, with Moonfire and Insect Swarm on all of them', 'Five or more: Hurricane'],
  'Mana': ['Mana potion in long fights', 'Innervate early, not when you are empty'], 'Staying alive': ['Barkskin', 'Roots, step back, heal'],
  'In a dungeon': ['Rebirth the healer or tank if one dies', 'Hit matters more: bosses are 2 or 3 levels above you']}}],
'hunter': [
 {'lv': '40–53', 't': 'Mail armor, Intimidation and Frenzy', 'nw': 'Mail armor and Volley at 40. Aimed Shot and Arcane Shot ranks at 44. Aspect of the Hawk rank 5 and Summon Hawk rank 3 at 48. Intimidation and Frenzy are talents in your plan below 54.', 'b': {
  'Before the pull': ['Aspect of the Hawk', "Hunter's Mark", 'Pet happy and at full health'],
  'Single target': ['Pet in, wait a second or two', 'Summon Hawk (you can have two hawks out)', 'Serpent Sting', 'Aimed Shot while the mob is on your pet', 'Auto Shot between everything'],
  'Multiple mobs': ['Multi-Shot', 'Freezing Trap for the extra one', 'If it goes wrong: Feign Death'],
  'Your pet': ['Intimidation stuns the mob for 3 seconds', 'Mend Pet when its health is under half', 'Buy the new Growl ranks at 40 and 50'],
  'Mana': ['Easy mobs: just Serpent Sting and Auto Shot'], 'In a dungeon': ['Growl off, wait for the tank', "Don't use Multi-Shot next to a trapped or sheeped mob"]}},
 {'lv': '54–60', 't': 'Bestial Wrath', 'nw': 'Bestial Wrath (talent) at 54: your pet does 50% more damage for 18 seconds. Aspect of the Hawk, Serpent Sting and Hunter\'s Mark ranks at 58. Last ranks of your shots at 60.', 'b': {
  'Before the pull': ['Aspect of the Hawk', "Hunter's Mark"],
  'Single target': ['Pet in', 'Bestial Wrath and Rapid Fire together on elites and bosses', 'Summon Hawk on cooldown', 'Serpent Sting', 'Aimed Shot right after an Auto Shot'],
  'Multiple mobs': ['Multi-Shot', 'Volley when a tank or your pet holds four or more'],
  'Your pet': ['Call it back out of fire and poison', 'Growl again at 60'],
  'Mana': ['Mana potions in long fights', 'Feign Death, then drink, if you get out of combat'], 'In a dungeon': ['Hit matters more: bosses are 2 or 3 levels above you', 'Feign Death early if you pull too much attention']}}],
}
GATH = {  # profession steps 225-300, from wow-professions.com's WoW Forever guides
'Tailoring': [['225-240', 'Runecloth Belt ×24', 'Artisan first: Timothy Worthington, Theramore.', '3 Bolts of Runecloth + 1 Rune Thread each'], ['240-250', 'Runecloth Gloves ×11', 'Pattern: Qia, Winterspring.', '4 Bolts of Runecloth + 4 Rugged Leather + 1 Rune Thread each'], ['250-270', 'Runecloth Headband ×21 (or keep making the gloves)', "Pattern: Auction House. Don't pay more than 10 gold.", '4 Bolts of Runecloth + 2 Ironweb Spider Silk + 1 Rune Thread each'], ['270-300', 'Runecloth Shoulders ×68', 'Pattern: Auction House. Turns green near the end.', '7 Bolts of Runecloth + 2 Ironweb Spider Silk + 4 Rugged Leather + 1 Rune Thread each']],
'Alchemy': [['225-235', 'Nature Protection Potion ×31', 'Artisan first: Kylanna Windwhisper, Feralas (level 35, 5 gold).', '1 Liferoot + 1 Stranglekelp + 1 Leaded Vial each'], ['235-240', 'Elixir of Greater Intellect ×5', '', "1 Blindweed + 1 Khadgar's Whisker + 1 Crystal Vial each"], ['240-250', 'Elixir of Greater Agility ×10', 'Hunters and rogues buy these.', '1 Sungrass + 1 Goldthorn + 1 Crystal Vial each'], ['250-260', 'Stonescale Oil ×47', 'Keep it all: you need it at 265.', '1 Stonescale Eel + 1 Leaded Vial each'], ['260-265', 'Elixir of Greater Agility ×9', '', '1 Sungrass + 1 Goldthorn + 1 Crystal Vial each'], ['265-300', 'Elixir of Greater Defense ×44', 'Recipe: Soolie Berryfizz, Ironforge.', '2 Stonescale Oil + 1 Sungrass + 1 Crystal Vial each']],
'Engineering': [['215-238', 'Mithril Casing ×40', 'Artisan first: Buzzek Bracketswing, Gadgetzan.', '3 Mithril Bar each'], ['238-250', 'Hi-Explosive Bomb ×20', '', '2 Mithril Casing + 1 Unstable Trigger + 2 Solid Blasting Powder each'], ['250-260', 'Dense Blasting Powder ×15, then Mithril Gyro-Shot ×4', 'Gyro-Shot is good ammo for your gun.', 'Powder: 2 Dense Stone. Gyro-Shot: 2 Mithril Bar + 2 Solid Blasting Powder'], ['260-285', 'Thorium Widget ×27', 'Schematic: Gearcutter Cogspinner, Ironforge.', '3 Thorium Bar + 1 Runecloth each'], ['285-300', 'Thorium Shells ×15', 'Schematic: Auction House. The best bullets for your gun.', '2 Thorium Bar + 1 Dense Blasting Powder each']],
'Herbalism': [['230-270', 'Sungrass, Purple Lotus, Ghost Mushroom, Golden Sansam (260)', '', 'The Hinterlands'], ['270-300', 'Sungrass, Gromsblood, Golden Sansam, Dreamfoil, Mountain Silversage (280), Plaguebloom (285)', '', 'Felwood']],
}
FARM = {
'Tailoring': [['225-300', 'Runecloth', [['Western Plaguelands', 'Undead and Scarlet Crusade camps', 51, 58, 'Runecloth'], ['Felwood', 'Jadefire satyrs and the Shadow Council', 48, 55, 'Runecloth'], ['Winterspring', 'Winterfall furbolgs', 53, 60, 'Runecloth']], '']],
'Enchanting': [['225-300', 'Dream Dust, Illusion Dust', [['Green quest rewards', "Every green you don't wear, from level 45 zones and up", 45, 60, 'Dream Dust, Illusion Dust'], ['Dungeon greens', "Uldaman, Zul'Farrak and Maraudon", 45, 55, 'Dream Dust']], '']],
'Alchemy': [['225-300', 'Sungrass, Goldthorn, Blindweed, Stonescale Eel', [['The Hinterlands', 'Sungrass and Goldthorn', 40, 50, 'Sungrass, Goldthorn'], ['Swamp of Sorrows', 'Blindweed in the water', 35, 45, 'Blindweed'], ['Tanaris / Azshara', 'Fish for Stonescale Eel along the coast at night', 40, 55, 'Stonescale Eel']], '']],
'Herbalism': [['230-300', 'Sungrass, Golden Sansam, Dreamfoil, Mountain Silversage', [['The Hinterlands', 'All over the zone', 40, 50], ['Felwood', 'All over the zone', 48, 55]], '']],
}

PALADIN = [  # replaces the last two Protection entries, so they match the talent plan that keeps her Retribution points
 {'lv': '40–54', 't': 'Plate, Swift Judgement and Holy Shield', 'nw': 'At 40: plate armor, dual spec and Swift Judgement (talent). Holy Shield (talent) at 46, or at 31 if you respec to full Protection. Hammer of Wrath at 44. Consecration and Holy Shield ranks at 50.', 'b': {
  'Before the pull': ['Swap to plate as soon as you can', 'Seal of Fury, Righteous Fury, Retribution Aura, Kings', 'From 46: Holy Shield right before the pull'],
  'Single target': ['Judgement and Swift Judgement on cooldown', 'Holy Strike on cooldown', 'Hammer of Wrath when the mob is almost dead'],
  'Multiple mobs': ['Holy Shield, Consecration, Holy Strike, Judgement'], 'Duo with the Shaman': ['Stand close to the totems. Your Shaman can heal in a second spec for harder dungeons'],
  'Mana': ['Shield Specialization and Seal of Wisdom cover most of it'], 'If solo': ['Same priority. Three mobs at once is fine once you have Holy Shield']}},
 {'lv': '55–60', 't': 'Shieldsworn', 'nw': 'Shieldsworn (talent) at 55. Iron Creed at 57–59. Seal of Righteousness and Seal of Fury ranks at 58. Last ranks of Consecration, Holy Strike and Holy Shield at 60.', 'b': {
  'Before the pull': ['Holy Shield', 'Same seals and blessings'], 'Single target': ["Shieldsworn takes 4 seconds off Holy Strike and makes it hit with your shield, so it's your main button now", 'Judgement and Swift Judgement on cooldown', 'Holy Shield always up'],
  'Multiple mobs': ['Consecration, Holy Strike, Judgement'], 'Duo with the Shaman': ['Same totem setup'], 'Mana': ['Seal of Wisdom in long boss fights'], 'If solo': ['Same priority']}}]
