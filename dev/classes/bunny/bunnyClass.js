/** Whimsy & Woe - Bunny class. */
const BUNNY_CLASS = {
  "id": "bunny",
  "name": "Bunny",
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
    "rapidReflexes": {
      "id": "bunny_unlock_rapidReflexes",
      "description": "Achievement requirement TBD",
      "target": null
    },
    "virulentStrike": {
      "id": "bunny_unlock_virulentStrike",
      "description": "Achievement requirement TBD",
      "target": null
    },
    "bloodRemedy": {
      "id": "bunny_unlock_bloodRemedy",
      "description": "Achievement requirement TBD",
      "target": null
    },
    "relentlessAssault": {
      "id": "bunny_unlock_relentlessAssault",
      "description": "Achievement requirement TBD",
      "target": null
    },
    "toxicOverload": {
      "id": "bunny_unlock_toxicOverload",
      "description": "Achievement requirement TBD",
      "target": null
    },
    "venomExecution": {
      "id": "bunny_unlock_venomExecution",
      "description": "Achievement requirement TBD",
      "target": null
    }
  },
  "abilities": [
    {
      "id": "quickStrike",
      "name": "Quick Strike",
      "rarity": "common",
      "unlockedByDefault": true,
      "energyCost": 0,
      "image": "assets/cards/bunny/quick_strike.png",
      "effect": "5 damage; Overcharge: +10 damage per Energy",
      "comboDiscount": false,
      "overcharge": true
    },
    {
      "id": "toxicScratch",
      "name": "Toxic Scratch",
      "rarity": "common",
      "unlockedByDefault": true,
      "energyCost": 0,
      "image": "assets/cards/bunny/toxic_scratch.png",
      "effect": "3 damage; apply 2 Poison; Overcharge: +3 Poison per Energy",
      "comboDiscount": false,
      "overcharge": true
    },
    {
      "id": "venomStrike",
      "name": "Venom Strike",
      "rarity": "common",
      "unlockedByDefault": true,
      "energyCost": 1,
      "image": "assets/cards/bunny/venom_strike.png",
      "effect": "10 damage; apply 5 Poison",
      "comboDiscount": false,
      "overcharge": false
    },
    {
      "id": "doubleKick",
      "name": "Double Kick",
      "rarity": "common",
      "unlockedByDefault": true,
      "energyCost": 1,
      "image": "assets/cards/bunny/double_kick.png",
      "effect": "10 damage twice",
      "comboDiscount": false,
      "overcharge": false
    },
    {
      "id": "toxicSlash",
      "name": "Toxic Slash",
      "rarity": "common",
      "unlockedByDefault": true,
      "energyCost": 1,
      "image": "assets/cards/bunny/toxic_slash.png",
      "effect": "10 damage plus 25% of Poison",
      "comboDiscount": false,
      "overcharge": false
    },
    {
      "id": "deepCut",
      "name": "Deep Cut",
      "rarity": "rare",
      "unlockedByDefault": true,
      "energyCost": 1,
      "image": "assets/cards/bunny/deep_cut.png",
      "effect": "20 damage; apply 1 Poison",
      "comboDiscount": false,
      "overcharge": false
    },
    {
      "id": "infectiousWound",
      "name": "Infectious Wound",
      "rarity": "rare",
      "unlockedByDefault": true,
      "energyCost": 1,
      "image": "assets/cards/bunny/infectious_wound.png",
      "effect": "8 damage; apply 3 Poison plus 2 per prior card",
      "comboDiscount": false,
      "overcharge": false
    },
    {
      "id": "bladeDance",
      "name": "Blade Dance",
      "rarity": "common",
      "unlockedByDefault": true,
      "energyCost": 2,
      "image": "assets/cards/bunny/blade_dance.png",
      "effect": "12 damage twice; Combo",
      "comboDiscount": true,
      "overcharge": false
    },
    {
      "id": "venomousAmbush",
      "name": "Venomous Ambush",
      "rarity": "rare",
      "unlockedByDefault": true,
      "energyCost": 2,
      "image": "assets/cards/bunny/venomous_ambush.png",
      "effect": "15 damage; apply 8 Poison; Combo",
      "comboDiscount": true,
      "overcharge": false
    },
    {
      "id": "rapidReflexes",
      "name": "Rapid Reflexes",
      "rarity": "epic",
      "unlockedByDefault": false,
      "energyCost": 0,
      "image": "assets/cards/bunny/rapid_reflexes.png",
      "effect": "10 damage; apply 1 Poison",
      "achievementId": "bunny_unlock_rapidReflexes",
      "comboDiscount": false,
      "overcharge": false
    },
    {
      "id": "virulentStrike",
      "name": "Virulent Strike",
      "rarity": "epic",
      "unlockedByDefault": false,
      "energyCost": 1,
      "image": "assets/cards/bunny/virulent_strike.png",
      "effect": "12 damage; increase Poison by 25%",
      "achievementId": "bunny_unlock_virulentStrike",
      "comboDiscount": false,
      "overcharge": false
    },
    {
      "id": "bloodRemedy",
      "name": "Blood Remedy",
      "rarity": "epic",
      "unlockedByDefault": false,
      "energyCost": 1,
      "image": "assets/cards/bunny/blood_remedy.png",
      "effect": "10 damage; heal 25% of Poison, capped at 20",
      "achievementId": "bunny_unlock_bloodRemedy",
      "comboDiscount": false,
      "overcharge": false
    },
    {
      "id": "relentlessAssault",
      "name": "Relentless Assault",
      "rarity": "epic",
      "unlockedByDefault": false,
      "energyCost": 3,
      "image": "assets/cards/bunny/relentless_assault.png",
      "effect": "15 damage plus 5 per prior card; Combo; Overcharge: +15 damage per Energy",
      "achievementId": "bunny_unlock_relentlessAssault",
      "comboDiscount": true,
      "overcharge": true
    },
    {
      "id": "toxicOverload",
      "name": "Toxic Overload",
      "rarity": "legendary",
      "unlockedByDefault": false,
      "energyCost": 3,
      "image": "assets/cards/bunny/toxic_overload.png",
      "effect": "20 damage; increase Poison by 50%; Combo; Overcharge: +5 Poison per Energy",
      "achievementId": "bunny_unlock_toxicOverload",
      "comboDiscount": true,
      "overcharge": true
    },
    {
      "id": "venomExecution",
      "name": "Venom Execution",
      "rarity": "legendary",
      "unlockedByDefault": false,
      "energyCost": 4,
      "image": "assets/cards/bunny/venom_execution.png",
      "effect": "40 damage plus current Poison; apply 1 Poison; Combo",
      "achievementId": "bunny_unlock_venomExecution",
      "comboDiscount": true,
      "overcharge": false
    }
  ]
};
function getBunnyAbility(id) { return BUNNY_CLASS.abilities.find(a=>a.id===id)??null; }
function isBunnyAbilityUnlocked(id, achievements=[]) { const a=getBunnyAbility(id); return !!a && (a.unlockedByDefault || achievements.includes(a.achievementId)); }
function getUnlockedBunnyAbilities(achievements=[]) { return BUNNY_CLASS.abilities.filter(a=>isBunnyAbilityUnlocked(a.id,achievements)); }
function getLockedBunnyAbilities(achievements=[]) { return BUNNY_CLASS.abilities.filter(a=>!isBunnyAbilityUnlocked(a.id,achievements)); }
function getBunnyCardCopyLimit(id) { return BUNNY_CLASS.deckRules.copiesByRarity[getBunnyAbility(id)?.rarity]??0; }
function createBunnyCharacter(achievements=[]) { return {classId:"bunny",name:"Bunny",maxSanity:100,sanity:100,armor:0,energy:0,bleed:0,poison:0,evolved:false,nextAttackBonus:0,furyAttacks:0,nextAttackMultiplier:1,nextAttackReduction:0,damageReductionMultiplier:1,damageReductionRounds:0,counterReady:false,counterDamage:0,endCombatPhase:false,combo:0,completedAchievements:[...achievements],unlockedAbilities:getUnlockedBunnyAbilities(achievements).map(a=>a.id)}; }
