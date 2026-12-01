/** Whimsy & Woe - Wolf class. */
const WOLF_CLASS = {
  "id": "wolf",
  "name": "Wolf",
  "stats": {
    "maxSanity": 100,
    "startingSanity": 100,
    "startingArmor": 0
  },
  "evolution": {
    "available": true,
    "multiplier": 2
  },
  "deckRules": {
    "minUniqueCombatCards": 4,
    "copiesByRarity": {
      "common": 3,
      "rare": 3,
      "epic": 3,
      "legendary": 3
    }
  },
  "achievements": {
    "predatoryInstinct": {
      "id": "wolf_unlock_predatoryInstinct",
      "description": "Achievement requirement TBD",
      "target": null
    },
    "packTactics": {
      "id": "wolf_unlock_packTactics",
      "description": "Achievement requirement TBD",
      "target": null
    },
    "unwaveringLoyalty": {
      "id": "wolf_unlock_unwaveringLoyalty",
      "description": "Achievement requirement TBD",
      "target": null
    },
    "alphasCommand": {
      "id": "wolf_unlock_alphasCommand",
      "description": "Achievement requirement TBD",
      "target": null
    },
    "callOfTheWild": {
      "id": "wolf_unlock_callOfTheWild",
      "description": "Achievement requirement TBD",
      "target": null
    },
    "moonlitHunt": {
      "id": "wolf_unlock_moonlitHunt",
      "description": "Achievement requirement TBD",
      "target": null
    }
  },
  "abilities": [
    {
      "id": "fangStrike",
      "name": "Fang Strike",
      "rarity": "common",
      "unlockedByDefault": true,
      "energyCost": 1,
      "image": "assets/cards/wolf/fang_strike.png",
      "effect": "25 damage; gain 25% Packmate chance"
    },
    {
      "id": "swiftFang",
      "name": "Swift Fang",
      "rarity": "common",
      "unlockedByDefault": true,
      "energyCost": 1,
      "image": "assets/cards/wolf/swift_fang.png",
      "effect": "20 damage; gain 50% Packmate chance"
    },
    {
      "id": "packFormation",
      "name": "Pack Formation",
      "rarity": "common",
      "unlockedByDefault": true,
      "energyCost": 1,
      "image": "assets/cards/wolf/pack_formation.png",
      "effect": "Gain 50% Packmate chance and +5 Packmate damage this round"
    },
    {
      "id": "savageClaw",
      "name": "Savage Claw",
      "rarity": "common",
      "unlockedByDefault": true,
      "energyCost": 1,
      "image": "assets/cards/wolf/savage_claw.png",
      "effect": "20 damage; apply 3 Bleed; gain 25% Packmate chance"
    },
    {
      "id": "packBond",
      "name": "Pack Bond",
      "rarity": "rare",
      "unlockedByDefault": true,
      "energyCost": 1,
      "image": "assets/cards/wolf/pack_bond.png",
      "effect": "Restore 10 Sanity; gain 25% Packmate chance"
    },
    {
      "id": "rallyingHowl",
      "name": "Rallying Howl",
      "rarity": "rare",
      "unlockedByDefault": true,
      "energyCost": 1,
      "image": "assets/cards/wolf/rallying_howl.png",
      "effect": "Gain 75% Packmate chance"
    },
    {
      "id": "coordinatedStrike",
      "name": "Coordinated Strike",
      "rarity": "common",
      "unlockedByDefault": true,
      "energyCost": 2,
      "image": "assets/cards/wolf/coordinated_strike.png",
      "effect": "40 damage; gain 50% Packmate chance"
    },
    {
      "id": "huntingGrounds",
      "name": "Hunting Grounds",
      "rarity": "common",
      "unlockedByDefault": true,
      "energyCost": 2,
      "image": "assets/cards/wolf/hunting_grounds.png",
      "effect": "50 damage"
    },
    {
      "id": "flankingAttack",
      "name": "Flanking Attack",
      "rarity": "rare",
      "unlockedByDefault": true,
      "energyCost": 2,
      "image": "assets/cards/wolf/flanking_attack.png",
      "effect": "30 damage; gain 100% Packmate chance"
    },
    {
      "id": "predatoryInstinct",
      "name": "Predatory Instinct",
      "rarity": "epic",
      "unlockedByDefault": false,
      "energyCost": 1,
      "image": "assets/cards/wolf/predatory_instinct.png",
      "effect": "30 damage; gain 25% Packmate chance plus 50% if enemy below 50% Sanity",
      "achievementId": "wolf_unlock_predatoryInstinct"
    },
    {
      "id": "packTactics",
      "name": "Pack Tactics",
      "rarity": "epic",
      "unlockedByDefault": false,
      "energyCost": 2,
      "image": "assets/cards/wolf/pack_tactics.png",
      "effect": "45 damage; gain 75% Packmate chance",
      "achievementId": "wolf_unlock_packTactics"
    },
    {
      "id": "unwaveringLoyalty",
      "name": "Unwavering Loyalty",
      "rarity": "epic",
      "unlockedByDefault": false,
      "energyCost": 2,
      "image": "assets/cards/wolf/unwavering_loyalty.png",
      "effect": "Restore 20 Sanity; gain 50% Packmate chance",
      "achievementId": "wolf_unlock_unwaveringLoyalty"
    },
    {
      "id": "alphasCommand",
      "name": "Alpha's Command",
      "rarity": "epic",
      "unlockedByDefault": false,
      "energyCost": 3,
      "image": "assets/cards/wolf/alphas_command.png",
      "effect": "Gain 100% Packmate chance and +10 Packmate damage this round",
      "achievementId": "wolf_unlock_alphasCommand"
    },
    {
      "id": "callOfTheWild",
      "name": "Call of the Wild",
      "rarity": "legendary",
      "unlockedByDefault": false,
      "energyCost": 3,
      "image": "assets/cards/wolf/call_of_the_wild.png",
      "effect": "Gain 200% Packmate chance",
      "achievementId": "wolf_unlock_callOfTheWild"
    },
    {
      "id": "moonlitHunt",
      "name": "Moonlit Hunt",
      "rarity": "legendary",
      "unlockedByDefault": false,
      "energyCost": 4,
      "image": "assets/cards/wolf/moonlit_hunt.png",
      "effect": "75 damage; gain 100% Packmate chance",
      "achievementId": "wolf_unlock_moonlitHunt"
    }
  ]
};
function getWolfAbility(id) { return WOLF_CLASS.abilities.find(a=>a.id===id)??null; }
function isWolfAbilityUnlocked(id, achievements=[]) { const a=getWolfAbility(id); return !!a && (a.unlockedByDefault || achievements.includes(a.achievementId)); }
function getUnlockedWolfAbilities(achievements=[]) { return WOLF_CLASS.abilities.filter(a=>isWolfAbilityUnlocked(a.id,achievements)); }
function getLockedWolfAbilities(achievements=[]) { return WOLF_CLASS.abilities.filter(a=>!isWolfAbilityUnlocked(a.id,achievements)); }
function getWolfCardCopyLimit(id) { return WOLF_CLASS.deckRules.copiesByRarity[getWolfAbility(id)?.rarity]??0; }
function createWolfCharacter(achievements=[]) { return {classId:"wolf",name:"Wolf",maxSanity:100,sanity:100,armor:0,energy:0,bleed:0,poison:0,evolved:false,nextAttackBonus:0,furyAttacks:0,nextAttackMultiplier:1,nextAttackReduction:0,damageReductionMultiplier:1,damageReductionRounds:0,counterReady:false,counterDamage:0,endCombatPhase:false,packmateChance:0,packmateDamage:0,completedAchievements:[...achievements],unlockedAbilities:getUnlockedWolfAbilities(achievements).map(a=>a.id)}; }
