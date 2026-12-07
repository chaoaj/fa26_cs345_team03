
/** Whimsy & Woe - Corrupted Bird boss definition.
 * Load before combat integration.
 */
const CORRUPTED_BIRD_CLASS = {
  "id": "corruptedBird",
  "name": "The Cowardly Wretch",
  "type": "boss",
  "playable": false,
  "description": "A corrupted bird that retreats into the skies to restore its Sanity. Its excessive desire for survival is punished by Greed.",
  "image": null,

  "stats": {
    "maxSanity": 250,
    "startingSanity": 250,
    "startingArmor": 0
  },

  "combatRules": {
    "handSize": 7,
    "maxAttacksPerTurn": 1,
    "energyResetsEachTurn": true,
    "canGainArmor": false,
    "canHeal": true,

    "flightDuration": 1,
    "flightBlocksDirectDamage": true,
    "flightBlocksStatusDamage": false,

    "greedThreshold": 0.5,
    "greedDuration": 1,
    "greedStacks": false,

    "energyCanActivateFlight": false,
    "energyCanRemoveGreed": false
  },

  "deckRules": {
    "totalCards": 40,
    "combatCards": 20,
    "energyCards": 20
  },

  "abilities": [
    {
      "id": "rapidPeck",
      "name": "Rapid Peck",
      "rarity": "common",
      "copies": 3,
      "energyCost": 1,
      "image": "assets/cards/boss/corrupted_bird/combat/rapidPeck.png",
      "effect": "Deal 5 damage."
    },
    {
      "id": "swiftTalons",
      "name": "Swift Talons",
      "rarity": "common",
      "copies": 3,
      "energyCost": 1,
      "image": "assets/cards/boss/corrupted_bird/combat/swiftTalons.png",
      "effect": "Deal 8 damage."
    },
    {
      "id": "restfulFlight",
      "name": "Restful Flight",
      "rarity": "common",
      "copies": 3,
      "energyCost": 1,
      "image": "assets/cards/boss/corrupted_bird/combat/restfulFlight.png",
      "effect": "Restore 5 Sanity and activate Flight."
    },
    {
      "id": "swoopingStrike",
      "name": "Swooping Strike",
      "rarity": "rare",
      "copies": 2,
      "energyCost": 2,
      "image": "assets/cards/boss/corrupted_bird/combat/swoopingStrike.png",
      "effect": "Deal 12 damage."
    },
    {
      "id": "soaringRecovery",
      "name": "Soaring Recovery",
      "rarity": "rare",
      "copies": 2,
      "energyCost": 2,
      "image": "assets/cards/boss/corrupted_bird/combat/soaringRecovery.png",
      "effect": "Restore 10 Sanity and activate Flight."
    },
    {
      "id": "retaliatingTalons",
      "name": "Retaliating Talons",
      "rarity": "rare",
      "copies": 2,
      "energyCost": 2,
      "image": "assets/cards/boss/corrupted_bird/combat/retaliatingTalons.png",
      "effect": "Deal 14 damage."
    },
    {
      "id": "divingAssault",
      "name": "Diving Assault",
      "rarity": "epic",
      "copies": 2,
      "energyCost": 3,
      "image": "assets/cards/boss/corrupted_bird/combat/divingAssault.png",
      "effect": "Deal 18 damage."
    },
    {
      "id": "peacefulSkies",
      "name": "Peaceful Skies",
      "rarity": "epic",
      "copies": 2,
      "energyCost": 3,
      "image": "assets/cards/boss/corrupted_bird/combat/peacefulSkies.png",
      "effect": "Restore 20 Sanity and activate Flight."
    },
    {
      "id": "desperateEscape",
      "name": "Desperate Escape",
      "rarity": "legendary",
      "copies": 1,
      "energyCost": 4,
      "image": "assets/cards/boss/corrupted_bird/combat/desperateEscape.png",
      "effect": "Restore 35 Sanity and activate Flight."
    }
  ],

  "energyCards": [
    {
      "id": "corruptedEnergy",
      "name": "Corrupted Energy",
      "rarity": "common",
      "copies": 5,
      "energyGain": 1,
      "image": "assets/cards/boss/corrupted_bird/energy/corruptedEnergy.png",
      "effect": "Gain 1 Energy."
    },
    {
      "id": "twistedEnergy",
      "name": "Twisted Energy",
      "rarity": "common",
      "copies": 5,
      "energyGain": 2,
      "image": "assets/cards/boss/corrupted_bird/energy/twistedEnergy.png",
      "effect": "Gain 2 Energy."
    },
    {
      "id": "featheredEnergy",
      "name": "Feathered Energy",
      "rarity": "rare",
      "copies": 3,
      "energyGain": 1,
      "image": "assets/cards/boss/corrupted_bird/energy/featheredEnergy.png",
      "effect": "Gain 1 Energy. Your next damaging combat card deals 2 additional damage."
    },
    {
      "id": "swiftEnergy",
      "name": "Swift Energy",
      "rarity": "rare",
      "copies": 3,
      "energyGain": 1,
      "image": "assets/cards/boss/corrupted_bird/energy/swiftEnergy.png",
      "effect": "Gain 1 Energy. Your next damaging combat card deals 4 additional damage."
    },
    {
      "id": "soaringEssence",
      "name": "Soaring Essence",
      "rarity": "epic",
      "copies": 2,
      "energyGain": 2,
      "image": "assets/cards/boss/corrupted_bird/energy/soaringEssence.png",
      "effect": "Gain 2 Energy. Your next healing combat card restores 5 additional Sanity."
    },
    {
      "id": "windborneSpirit",
      "name": "Windborne Spirit",
      "rarity": "legendary",
      "copies": 2,
      "energyGain": 3,
      "image": "assets/cards/boss/corrupted_bird/energy/windborneSpirit.png",
      "effect": "Gain 3 Energy. Your next healing combat card restores 10 additional Sanity."
    }
  ]
};


// ==================================================
// CARD LOOKUP
// ==================================================

function getCorruptedBirdAbility(id) {
  return CORRUPTED_BIRD_CLASS.abilities.find(
    card => card.id === id
  ) ?? null;
}


function getCorruptedBirdEnergyCard(id) {
  return CORRUPTED_BIRD_CLASS.energyCards.find(
    card => card.id === id
  ) ?? null;
}


// ==================================================
// DECK CONSTRUCTION
// ==================================================

function getCorruptedBirdCombatDeck() {
  return CORRUPTED_BIRD_CLASS.abilities.flatMap(
    card => Array(card.copies).fill(card.id)
  );
}


function getCorruptedBirdEnergyDeck() {
  return CORRUPTED_BIRD_CLASS.energyCards.flatMap(
    card => Array(card.copies).fill(card.id)
  );
}


// ==================================================
// CHARACTER INITIALIZATION
// ==================================================

function createCorruptedBirdCharacter() {
  return {
    classId: CORRUPTED_BIRD_CLASS.id,
    name: CORRUPTED_BIRD_CLASS.name,
    isBoss: true,

    maxSanity: 250,
    sanity: 250,
    armor: 0,
    bleed: 0,
    decay: 0,
    energy: 0,

    attacksUsedThisTurn: 0,

    nextAttackMultiplier: 1,
    nextAttackReduction: 0,
    nextArmorMultiplier: 1,

    healingReductionMultiplier: 1,
    healingReductionTurns: 0,

    flight: false,
    flightTurns: 0,

    greed: false,
    greedTurns: 0,

    nextCombatDamageBonus: 0,
    nextCombatHealingBonus: 0,

    combatDeck: getCorruptedBirdCombatDeck(),
    energyDeck: getCorruptedBirdEnergyDeck()
  };
}
