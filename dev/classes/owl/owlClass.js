/** Whimsy & Woe - Owl class. */
const OWL_CLASS = {
  "id": "owl",
  "name": "Owl",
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
    "predatoryVision": {
      "id": "owl_unlock_predatoryVision",
      "description": "Achievement requirement TBD",
      "target": null
    },
    "heightenedSenses": {
      "id": "owl_unlock_heightenedSenses",
      "description": "Achievement requirement TBD",
      "target": null
    },
    "calculatedAssault": {
      "id": "owl_unlock_calculatedAssault",
      "description": "Achievement requirement TBD",
      "target": null
    },
    "fatalDescent": {
      "id": "owl_unlock_fatalDescent",
      "description": "Achievement requirement TBD",
      "target": null
    },
    "midnightHunt": {
      "id": "owl_unlock_midnightHunt",
      "description": "Achievement requirement TBD",
      "target": null
    },
    "perfectForesight": {
      "id": "owl_unlock_perfectForesight",
      "description": "Achievement requirement TBD",
      "target": null
    }
  },
  "abilities": [
    {
      "id": "razorFeathers",
      "name": "Razor Feathers",
      "rarity": "common",
      "unlockedByDefault": true,
      "energyCost": 2,
      "image": "assets/cards/owl/razor_feathers.png",
      "effect": "30 damage"
    },
    {
      "id": "wingGust",
      "name": "Wing Gust",
      "rarity": "common",
      "unlockedByDefault": true,
      "energyCost": 2,
      "image": "assets/cards/owl/wing_gust.png",
      "effect": "15 damage; gain 25% Insight"
    },
    {
      "id": "piercingQuill",
      "name": "Piercing Quill",
      "rarity": "common",
      "unlockedByDefault": true,
      "energyCost": 2,
      "image": "assets/cards/owl/piercing_quill.png",
      "effect": "15 damage; gain 50% Insight if enemy has Armor"
    },
    {
      "id": "patientHunter",
      "name": "Patient Hunter",
      "rarity": "rare",
      "unlockedByDefault": true,
      "energyCost": 2,
      "image": "assets/cards/owl/patient_hunter.png",
      "effect": "Gain 75% Insight"
    },
    {
      "id": "featherVolley",
      "name": "Feather Volley",
      "rarity": "common",
      "unlockedByDefault": true,
      "energyCost": 3,
      "image": "assets/cards/owl/feather_volley.png",
      "effect": "50 damage"
    },
    {
      "id": "sharpenedPlumage",
      "name": "Sharpened Plumage",
      "rarity": "rare",
      "unlockedByDefault": true,
      "energyCost": 3,
      "image": "assets/cards/owl/sharpened_plumage.png",
      "effect": "40 damage; gain 25% Insight afterward"
    },
    {
      "id": "silentPursuit",
      "name": "Silent Pursuit",
      "rarity": "rare",
      "unlockedByDefault": true,
      "energyCost": 3,
      "image": "assets/cards/owl/silent_pursuit.png",
      "effect": "40 damage; +15 if enemy below 50% Sanity"
    },
    {
      "id": "featherBarrage",
      "name": "Feather Barrage",
      "rarity": "common",
      "unlockedByDefault": true,
      "energyCost": 4,
      "image": "assets/cards/owl/feather_barrage.png",
      "effect": "65 damage"
    },
    {
      "id": "descendingStrike",
      "name": "Descending Strike",
      "rarity": "rare",
      "unlockedByDefault": true,
      "energyCost": 4,
      "image": "assets/cards/owl/descending_strike.png",
      "effect": "55 damage; reduce next enemy attack by 40%"
    },
    {
      "id": "predatoryVision",
      "name": "Predatory Vision",
      "rarity": "rare",
      "unlockedByDefault": false,
      "energyCost": 2,
      "image": "assets/cards/owl/predatory_vision.png",
      "effect": "15 damage; gain 25% Insight, plus 50% if enemy above 75% Sanity",
      "achievementId": "owl_unlock_predatoryVision"
    },
    {
      "id": "heightenedSenses",
      "name": "Heightened Senses",
      "rarity": "epic",
      "unlockedByDefault": false,
      "energyCost": 2,
      "image": "assets/cards/owl/heightened_senses.png",
      "effect": "Gain 50% Insight, plus 50% if below 50% Sanity",
      "achievementId": "owl_unlock_heightenedSenses"
    },
    {
      "id": "calculatedAssault",
      "name": "Calculated Assault",
      "rarity": "epic",
      "unlockedByDefault": false,
      "energyCost": 3,
      "image": "assets/cards/owl/calculated_assault.png",
      "effect": "45 damage; +20 if Insight exactly 100%",
      "achievementId": "owl_unlock_calculatedAssault"
    },
    {
      "id": "fatalDescent",
      "name": "Fatal Descent",
      "rarity": "epic",
      "unlockedByDefault": false,
      "energyCost": 4,
      "image": "assets/cards/owl/fatal_descent.png",
      "effect": "65 damage; +20 if Insight above 100%",
      "achievementId": "owl_unlock_fatalDescent"
    },
    {
      "id": "midnightHunt",
      "name": "Midnight Hunt",
      "rarity": "legendary",
      "unlockedByDefault": false,
      "energyCost": 4,
      "image": "assets/cards/owl/midnight_hunt.png",
      "effect": "65 damage; restore 25 Sanity",
      "achievementId": "owl_unlock_midnightHunt"
    },
    {
      "id": "perfectForesight",
      "name": "Perfect Foresight",
      "rarity": "legendary",
      "unlockedByDefault": false,
      "energyCost": 5,
      "image": "assets/cards/owl/perfect_foresight.png",
      "effect": "If Insight below 100%, gain 100%; next eligible attack preserves Insight",
      "achievementId": "owl_unlock_perfectForesight"
    }
  ]
};
function getOwlAbility(id) { return OWL_CLASS.abilities.find(a=>a.id===id)??null; }
function isOwlAbilityUnlocked(id, achievements=[]) { const a=getOwlAbility(id); return !!a && (a.unlockedByDefault || achievements.includes(a.achievementId)); }
function getUnlockedOwlAbilities(achievements=[]) { return OWL_CLASS.abilities.filter(a=>isOwlAbilityUnlocked(a.id,achievements)); }
function getLockedOwlAbilities(achievements=[]) { return OWL_CLASS.abilities.filter(a=>!isOwlAbilityUnlocked(a.id,achievements)); }
function getOwlCardCopyLimit(id) { return OWL_CLASS.deckRules.copiesByRarity[getOwlAbility(id)?.rarity]??0; }
function createOwlCharacter(achievements=[]) { return {classId:"owl",name:"Owl",maxSanity:100,sanity:100,armor:0,energy:0,bleed:0,poison:0,evolved:false,nextAttackBonus:0,furyAttacks:0,nextAttackMultiplier:1,nextAttackReduction:0,damageReductionMultiplier:1,damageReductionRounds:0,counterReady:false,counterDamage:0,endCombatPhase:false,insight:0,preserveInsight:false,completedAchievements:[...achievements],unlockedAbilities:getUnlockedOwlAbilities(achievements).map(a=>a.id)}; }
