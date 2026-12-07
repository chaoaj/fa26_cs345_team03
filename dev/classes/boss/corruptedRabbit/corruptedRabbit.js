
/** Whimsy & Woe - Corrupted Rabbit boss definition.
 * Load before combat integration.
 */
const CORRUPTED_RABBIT_CLASS = {
  "id": "corruptedRabbit",
  "name": "The Ravenous Sibling",
  "type": "boss",
  "playable": false,
  "description": "A corrupted rabbit that sustains itself by draining Sanity through Leeching Poison.",
  "image": null,

  "stats": {
    "maxSanity": 600,
    "startingSanity": 600,
    "startingArmor": 0
  },

  "combatRules": {
    "handSize": 7,
    "maxAttacksPerTurn": 1,
    "energyResetsEachTurn": true,
    "canGainArmor": false,
    "canHeal": true,
    "canHealIndependently": false,

    "leechingPoisonDamagePerStack": 1,
    "leechingPoisonHealingMultiplier": 1,
    "leechingPoisonRetentionMultiplier": 0.5,
    "leechingPoisonStacks": true,
    "leechingPoisonAmplifiesAttacks": false,
    "leechingPoisonDecaysWhenReapplied": true
  },

  "deckRules": {
    "totalCards": 40,
    "combatCards": 20,
    "energyCards": 20
  },

  "abilities": [
    {
      "id": "venomousScratch",
      "name": "Venomous Scratch",
      "rarity": "common",
      "copies": 3,
      "energyCost": 1,
      "image": "assets/cards/boss/corrupted_rabbit/combat/venomousScratch.png",
      "effect": "Deal 2 damage and apply 3 Leeching Poison."
    },
    {
      "id": "toxicBite",
      "name": "Toxic Bite",
      "rarity": "common",
      "copies": 3,
      "energyCost": 1,
      "image": "assets/cards/boss/corrupted_rabbit/combat/toxicBite.png",
      "effect": "Apply 5 Leeching Poison."
    },
    {
      "id": "creepingInfection",
      "name": "Creeping Infection",
      "rarity": "common",
      "copies": 3,
      "energyCost": 1,
      "image": "assets/cards/boss/corrupted_rabbit/combat/creepingInfection.png",
      "effect": "Apply 4 Leeching Poison."
    },
    {
      "id": "infectiousWound",
      "name": "Infectious Wound",
      "rarity": "rare",
      "copies": 2,
      "energyCost": 2,
      "image": "assets/cards/boss/corrupted_rabbit/combat/infectiousWound.png",
      "effect": "Apply 8 Leeching Poison."
    },
    {
      "id": "parasiticFang",
      "name": "Parasitic Fang",
      "rarity": "rare",
      "copies": 2,
      "energyCost": 2,
      "image": "assets/cards/boss/corrupted_rabbit/combat/parasiticFang.png",
      "effect": "Deal 3 damage and apply 6 Leeching Poison."
    },
    {
      "id": "toxicInfestation",
      "name": "Toxic Infestation",
      "rarity": "rare",
      "copies": 2,
      "energyCost": 2,
      "image": "assets/cards/boss/corrupted_rabbit/combat/toxicInfestation.png",
      "effect": "Apply 9 Leeching Poison."
    },
    {
      "id": "festeringInfection",
      "name": "Festering Infection",
      "rarity": "epic",
      "copies": 2,
      "energyCost": 3,
      "image": "assets/cards/boss/corrupted_rabbit/combat/festeringInfection.png",
      "effect": "Apply 12 Leeching Poison."
    },
    {
      "id": "parasiticBloom",
      "name": "Parasitic Bloom",
      "rarity": "epic",
      "copies": 2,
      "energyCost": 3,
      "image": "assets/cards/boss/corrupted_rabbit/combat/parasiticBloom.png",
      "effect": "Apply 15 Leeching Poison."
    },
    {
      "id": "corruptedVenom",
      "name": "Corrupted Venom",
      "rarity": "legendary",
      "copies": 1,
      "energyCost": 4,
      "image": "assets/cards/boss/corrupted_rabbit/combat/corruptedVenom.png",
      "effect": "Apply 20 Leeching Poison."
    }
  ],

  "energyCards": [
    {
      "id": "corruptedEnergy",
      "name": "Corrupted Energy",
      "rarity": "common",
      "copies": 5,
      "energyGain": 1,
      "image": "assets/cards/boss/corrupted_rabbit/energy/corruptedEnergy.png",
      "effect": "Gain 1 Energy."
    },
    {
      "id": "twistedEnergy",
      "name": "Twisted Energy",
      "rarity": "common",
      "copies": 5,
      "energyGain": 2,
      "image": "assets/cards/boss/corrupted_rabbit/energy/twistedEnergy.png",
      "effect": "Gain 2 Energy."
    },
    {
      "id": "infectiousEnergy",
      "name": "Infectious Energy",
      "rarity": "rare",
      "copies": 3,
      "energyGain": 1,
      "image": "assets/cards/boss/corrupted_rabbit/energy/infectiousEnergy.png",
      "effect": "Gain 1 Energy and apply 1 Leeching Poison."
    },
    {
      "id": "parasiticEnergy",
      "name": "Parasitic Energy",
      "rarity": "rare",
      "copies": 3,
      "energyGain": 1,
      "image": "assets/cards/boss/corrupted_rabbit/energy/parasiticEnergy.png",
      "effect": "Gain 1 Energy. Your next combat card applies 2 additional Leeching Poison."
    },
    {
      "id": "festeringEssence",
      "name": "Festering Essence",
      "rarity": "epic",
      "copies": 2,
      "energyGain": 2,
      "image": "assets/cards/boss/corrupted_rabbit/energy/festeringEssence.png",
      "effect": "Gain 2 Energy and apply 3 Leeching Poison."
    },
    {
      "id": "ravenousEssence",
      "name": "Ravenous Essence",
      "rarity": "legendary",
      "copies": 2,
      "energyGain": 3,
      "image": "assets/cards/boss/corrupted_rabbit/energy/ravenousEssence.png",
      "effect": "Gain 3 Energy. Your next combat card applies 5 additional Leeching Poison."
    }
  ]
};


// ==================================================
// CARD LOOKUP
// ==================================================

function getCorruptedRabbitAbility(id) {
  return CORRUPTED_RABBIT_CLASS.abilities.find(
    card => card.id === id
  ) ?? null;
}


function getCorruptedRabbitEnergyCard(id) {
  return CORRUPTED_RABBIT_CLASS.energyCards.find(
    card => card.id === id
  ) ?? null;
}


// ==================================================
// DECK CONSTRUCTION
// ==================================================

function getCorruptedRabbitCombatDeck() {
  return CORRUPTED_RABBIT_CLASS.abilities.flatMap(
    card => Array(card.copies).fill(card.id)
  );
}


function getCorruptedRabbitEnergyDeck() {
  return CORRUPTED_RABBIT_CLASS.energyCards.flatMap(
    card => Array(card.copies).fill(card.id)
  );
}


// ==================================================
// CHARACTER INITIALIZATION
// ==================================================

function createCorruptedRabbitCharacter() {
  return {
    classId: CORRUPTED_RABBIT_CLASS.id,
    name: CORRUPTED_RABBIT_CLASS.name,
    isBoss: true,

    maxSanity: 600,
    sanity: 600,
    armor: 0,
    bleed: 0,
    decay: 0,
    poison: 0,
    energy: 0,

    attacksUsedThisTurn: 0,

    nextAttackMultiplier: 1,
    nextAttackReduction: 0,
    nextArmorMultiplier: 1,

    healingReductionMultiplier: 1,
    healingReductionTurns: 0,

    leechingPoison: 0,
    nextCombatPoisonBonus: 0,

    combatDeck: getCorruptedRabbitCombatDeck(),
    energyDeck: getCorruptedRabbitEnergyDeck()
  };
}
