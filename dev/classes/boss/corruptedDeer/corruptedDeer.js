
/** Whimsy & Woe - Corrupted Deer boss definition.
 * Load before combat integration.
 */
const CORRUPTED_DEER_CLASS = {
  "id": "corruptedDeer",
  "name": "The Hollow Saint",
  "type": "boss",
  "playable": false,
  "description": "A corrupted healer whose blessings bring suffering. Withering allows it to restore its own Sanity.",
  "image": null,

  "stats": {
    "maxSanity": 400,
    "startingSanity": 400,
    "startingArmor": 0
  },

  "combatRules": {
    "handSize": 7,
    "maxAttacksPerTurn": 1,
    "energyResetsEachTurn": true,
    "canGainArmor": false,
    "canHeal": true,
    "corruptedHealing": true,
    "witheringDuration": 1,
    "witheringStacks": false
  },

  "deckRules": {
    "totalCards": 40,
    "combatCards": 20,
    "energyCards": 20
  },

  "abilities": [
    {
      "id": "thornStrike",
      "name": "Thorn Strike",
      "rarity": "common",
      "copies": 3,
      "energyCost": 1,
      "image": "assets/cards/boss/corrupted_deer/combat/thornStrike.png",
      "effect": "Deal 12 damage."
    },
    {
      "id": "twistedBlessing",
      "name": "Twisted Blessing",
      "rarity": "common",
      "copies": 3,
      "energyCost": 1,
      "image": "assets/cards/boss/corrupted_deer/combat/twistedBlessing.png",
      "effect": "Attempt to restore 15 Sanity to the enemy, dealing 15 damage instead."
    },
    {
      "id": "witheringTouch",
      "name": "Withering Touch",
      "rarity": "common",
      "copies": 3,
      "energyCost": 1,
      "image": "assets/cards/boss/corrupted_deer/combat/witheringTouch.png",
      "effect": "Deal 8 damage and apply Withering to the enemy."
    },
    {
      "id": "corruptedRestoration",
      "name": "Corrupted Restoration",
      "rarity": "rare",
      "copies": 2,
      "energyCost": 2,
      "image": "assets/cards/boss/corrupted_deer/combat/corruptedRestoration.png",
      "effect": "Attempt to restore 25 Sanity to yourself."
    },
    {
      "id": "hollowBlessing",
      "name": "Hollow Blessing",
      "rarity": "rare",
      "copies": 2,
      "energyCost": 2,
      "image": "assets/cards/boss/corrupted_deer/combat/hollowBlessing.png",
      "effect": "Deal 20 damage and apply Withering to yourself."
    },
    {
      "id": "blightedAntlers",
      "name": "Blighted Antlers",
      "rarity": "rare",
      "copies": 2,
      "energyCost": 2,
      "image": "assets/cards/boss/corrupted_deer/combat/blightedAntlers.png",
      "effect": "Deal 25 damage."
    },
    {
      "id": "desecratedGrove",
      "name": "Desecrated Grove",
      "rarity": "epic",
      "copies": 2,
      "energyCost": 3,
      "image": "assets/cards/boss/corrupted_deer/combat/desecratedGrove.png",
      "effect": "Deal 30 damage and apply Withering to yourself and the enemy."
    },
    {
      "id": "falseSalvation",
      "name": "False Salvation",
      "rarity": "epic",
      "copies": 1,
      "energyCost": 3,
      "image": "assets/cards/boss/corrupted_deer/combat/falseSalvation.png",
      "effect": "Attempt to restore 50 Sanity to yourself."
    },
    {
      "id": "naturesBetrayal",
      "name": "Nature's Betrayal",
      "rarity": "legendary",
      "copies": 1,
      "energyCost": 4,
      "image": "assets/cards/boss/corrupted_deer/combat/naturesBetrayal.png",
      "effect": "Deal 45 damage and apply Withering to the enemy."
    },
    {
      "id": "finalBenediction",
      "name": "Final Benediction",
      "rarity": "legendary",
      "copies": 1,
      "energyCost": 4,
      "image": "assets/cards/boss/corrupted_deer/combat/finalBenediction.png",
      "effect": "Attempt to restore 75 Sanity to yourself."
    }
  ],

  "energyCards": [
    {
      "id": "corruptedEnergy",
      "name": "Corrupted Energy",
      "rarity": "common",
      "copies": 5,
      "energyGain": 1,
      "image": "assets/cards/boss/corrupted_deer/energy/corruptedEnergy.png",
      "effect": "Gain 1 Energy."
    },
    {
      "id": "twistedEnergy",
      "name": "Twisted Energy",
      "rarity": "common",
      "copies": 5,
      "energyGain": 2,
      "image": "assets/cards/boss/corrupted_deer/energy/twistedEnergy.png",
      "effect": "Gain 2 Energy."
    },
    {
      "id": "decayingSpirit",
      "name": "Decaying Spirit",
      "rarity": "rare",
      "copies": 3,
      "energyGain": 1,
      "image": "assets/cards/boss/corrupted_deer/energy/decayingSpirit.png",
      "effect": "Gain 1 Energy. Attempt to restore 5 Sanity to yourself."
    },
    {
      "id": "hollowSpirit",
      "name": "Hollow Spirit",
      "rarity": "rare",
      "copies": 3,
      "energyGain": 1,
      "image": "assets/cards/boss/corrupted_deer/energy/hollowSpirit.png",
      "effect": "Gain 1 Energy. Your next damaging combat card deals 5 additional damage."
    },
    {
      "id": "blightedEssence",
      "name": "Blighted Essence",
      "rarity": "epic",
      "copies": 2,
      "energyGain": 2,
      "image": "assets/cards/boss/corrupted_deer/energy/blightedEssence.png",
      "effect": "Gain 2 Energy. If the enemy has Withering, deal 5 damage."
    },
    {
      "id": "forsakenBlessing",
      "name": "Forsaken Blessing",
      "rarity": "legendary",
      "copies": 2,
      "energyGain": 3,
      "image": "assets/cards/boss/corrupted_deer/energy/forsakenBlessing.png",
      "effect": "Gain 3 Energy. Attempt to restore 15 Sanity to yourself."
    }
  ]
};


// Retrieve a combat ability by ID.
function getCorruptedDeerAbility(id) {
  return CORRUPTED_DEER_CLASS.abilities.find(
    card => card.id === id
  ) ?? null;
}


// Retrieve an Energy card by ID.
function getCorruptedDeerEnergyCard(id) {
  return CORRUPTED_DEER_CLASS.energyCards.find(
    card => card.id === id
  ) ?? null;
}


// Construct the 20-card combat deck.
function getCorruptedDeerCombatDeck() {
  return CORRUPTED_DEER_CLASS.abilities.flatMap(
    card => Array(card.copies).fill(card.id)
  );
}


// Construct the 20-card Energy deck.
function getCorruptedDeerEnergyDeck() {
  return CORRUPTED_DEER_CLASS.energyCards.flatMap(
    card => Array(card.copies).fill(card.id)
  );
}


// Initialize the Corrupted Deer.
function createCorruptedDeerCharacter() {
  return {
    classId: CORRUPTED_DEER_CLASS.id,
    name: CORRUPTED_DEER_CLASS.name,
    isBoss: true,

    maxSanity: 400,
    sanity: 400,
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

    withering: false,
    witheringTurns: 0,
    corruptedHealing: true,
    nextCombatDamageBonus: 0,

    combatDeck: getCorruptedDeerCombatDeck(),
    energyDeck: getCorruptedDeerEnergyDeck()
  };
}
