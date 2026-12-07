
/** Whimsy & Woe - Corrupted Wolf boss definition.
 * Load before combat integration.
 */
const CORRUPTED_WOLF_CLASS = {
  "id": "corruptedWolf",
  "name": "The Embodiment of Corruption",
  "type": "boss",
  "playable": false,
  "description": "The source of corruption, capable of replicating the abilities of every previous corrupted guardian.",
  "image": null,

  "stats": {
    "maxSanity": 750,
    "startingSanity": 750,
    "startingArmor": 0
  },

  "combatRules": {
    "handSize": 7,
    "maxAttacksPerTurn": 1,
    "energyResetsEachTurn": true,

    "canGainArmor": false,
    "canHeal": true,
    "canHealIndependently": false,

    "replicationChance": 1,
    "replicationEnergyCost": 0,
    "replicationCountsAsAttack": false,
    "replicationCanRecurse": false,
    "replicationUsesOriginalStrength": true,
    "replicationUsesOriginalConditions": true,
    "replicationUsesOriginalDrawbacks": true,

    "epicInstability": 1,
    "legendaryInstability": 2,
    "instabilityDuration": 1,
    "energyCanRemoveInstability": false
  },

  "deckRules": {
    "totalCards": 40,
    "combatCards": 20,
    "energyCards": 20
  },

  "replicationSources": [
    "corruptedBear",
    "corruptedOwl",
    "corruptedDeer",
    "corruptedSpikyBeast",
    "corruptedBird",
    "corruptedRabbit"
  ],

  "abilities": [
    {
      "id": "corruptedScratch",
      "name": "Corrupted Scratch",
      "rarity": "common",
      "copies": 3,
      "energyCost": 1,
      "damage": 3,
      "image": "assets/cards/boss/corrupted_wolf/combat/corruptedScratch.png",
      "effect": "Deal 3 damage and replicate a corrupted ability.",
      "replicationWeights": {
        "common": 65,
        "rare": 35,
        "epic": 0,
        "legendary": 0
      }
    },
    {
      "id": "hollowBite",
      "name": "Hollow Bite",
      "rarity": "common",
      "copies": 3,
      "energyCost": 1,
      "damage": 5,
      "image": "assets/cards/boss/corrupted_wolf/combat/hollowBite.png",
      "effect": "Deal 5 damage and replicate a corrupted ability.",
      "replicationWeights": {
        "common": 90,
        "rare": 10,
        "epic": 0,
        "legendary": 0
      }
    },
    {
      "id": "emptyClaw",
      "name": "Empty Claw",
      "rarity": "common",
      "copies": 3,
      "energyCost": 1,
      "damage": 4,
      "image": "assets/cards/boss/corrupted_wolf/combat/emptyClaw.png",
      "effect": "Deal 4 damage and replicate a corrupted ability.",
      "replicationWeights": {
        "common": 80,
        "rare": 20,
        "epic": 0,
        "legendary": 0
      }
    },
    {
      "id": "twistedFang",
      "name": "Twisted Fang",
      "rarity": "rare",
      "copies": 2,
      "energyCost": 2,
      "damage": 6,
      "image": "assets/cards/boss/corrupted_wolf/combat/twistedFang.png",
      "effect": "Deal 6 damage and replicate a corrupted ability.",
      "replicationWeights": {
        "common": 30,
        "rare": 55,
        "epic": 15,
        "legendary": 0
      }
    },
    {
      "id": "fracturedStrike",
      "name": "Fractured Strike",
      "rarity": "rare",
      "copies": 2,
      "energyCost": 2,
      "damage": 8,
      "image": "assets/cards/boss/corrupted_wolf/combat/fracturedStrike.png",
      "effect": "Deal 8 damage and replicate a corrupted ability.",
      "replicationWeights": {
        "common": 60,
        "rare": 35,
        "epic": 5,
        "legendary": 0
      }
    },
    {
      "id": "corruptedLunge",
      "name": "Corrupted Lunge",
      "rarity": "rare",
      "copies": 2,
      "energyCost": 2,
      "damage": 7,
      "image": "assets/cards/boss/corrupted_wolf/combat/corruptedLunge.png",
      "effect": "Deal 7 damage and replicate a corrupted ability.",
      "replicationWeights": {
        "common": 45,
        "rare": 45,
        "epic": 10,
        "legendary": 0
      }
    },
    {
      "id": "shatteredIdentity",
      "name": "Shattered Identity",
      "rarity": "epic",
      "copies": 2,
      "energyCost": 3,
      "damage": 10,
      "image": "assets/cards/boss/corrupted_wolf/combat/shatteredIdentity.png",
      "effect": "Deal 10 damage and replicate a corrupted ability.",
      "replicationWeights": {
        "common": 10,
        "rare": 35,
        "epic": 50,
        "legendary": 5
      }
    },
    {
      "id": "consumingDarkness",
      "name": "Consuming Darkness",
      "rarity": "epic",
      "copies": 2,
      "energyCost": 3,
      "damage": 12,
      "image": "assets/cards/boss/corrupted_wolf/combat/consumingDarkness.png",
      "effect": "Deal 12 damage and replicate a corrupted ability.",
      "replicationWeights": {
        "common": 25,
        "rare": 45,
        "epic": 28,
        "legendary": 2
      }
    },
    {
      "id": "embodimentOfCorruption",
      "name": "Embodiment of Corruption",
      "rarity": "legendary",
      "copies": 1,
      "energyCost": 4,
      "damage": 15,
      "image": "assets/cards/boss/corrupted_wolf/combat/embodimentOfCorruption.png",
      "effect": "Deal 15 damage and replicate a corrupted ability.",
      "replicationWeights": {
        "common": 0,
        "rare": 25,
        "epic": 65,
        "legendary": 10
      }
    }
  ],

  "energyCards": [
    {
      "id": "corruptedEnergy",
      "name": "Corrupted Energy",
      "rarity": "common",
      "copies": 5,
      "energyGain": 1,
      "image": "assets/cards/boss/corrupted_wolf/energy/corruptedEnergy.png",
      "effect": "Gain 1 Energy."
    },
    {
      "id": "twistedEnergy",
      "name": "Twisted Energy",
      "rarity": "common",
      "copies": 5,
      "energyGain": 2,
      "image": "assets/cards/boss/corrupted_wolf/energy/twistedEnergy.png",
      "effect": "Gain 2 Energy."
    },
    {
      "id": "fracturedEnergy",
      "name": "Fractured Energy",
      "rarity": "rare",
      "copies": 3,
      "energyGain": 1,
      "image": "assets/cards/boss/corrupted_wolf/energy/fracturedEnergy.png",
      "effect": "Gain 1 Energy. Shift 10 percentage points from Common to Rare replication.",
      "replicationShift": {
        "from": "common",
        "to": "rare",
        "amount": 10
      }
    },
    {
      "id": "unstableEnergy",
      "name": "Unstable Energy",
      "rarity": "rare",
      "copies": 3,
      "energyGain": 1,
      "image": "assets/cards/boss/corrupted_wolf/energy/unstableEnergy.png",
      "effect": "Gain 1 Energy. Shift 5 percentage points from Rare to Epic replication.",
      "replicationShift": {
        "from": "rare",
        "to": "epic",
        "amount": 5
      }
    },
    {
      "id": "distortedEssence",
      "name": "Distorted Essence",
      "rarity": "epic",
      "copies": 2,
      "energyGain": 2,
      "image": "assets/cards/boss/corrupted_wolf/energy/distortedEssence.png",
      "effect": "Gain 2 Energy. Shift 15 percentage points from Common to Epic replication.",
      "replicationShift": {
        "from": "common",
        "to": "epic",
        "amount": 15
      }
    },
    {
      "id": "essenceOfCorruption",
      "name": "Essence of Corruption",
      "rarity": "legendary",
      "copies": 2,
      "energyGain": 3,
      "image": "assets/cards/boss/corrupted_wolf/energy/essenceOfCorruption.png",
      "effect": "Gain 3 Energy. Shift 5 percentage points from Epic to Legendary replication.",
      "replicationShift": {
        "from": "epic",
        "to": "legendary",
        "amount": 5
      }
    }
  ]
};


// ==================================================
// CARD LOOKUP
// ==================================================

function getCorruptedWolfAbility(id) {
  return CORRUPTED_WOLF_CLASS.abilities.find(
    card => card.id === id
  ) ?? null;
}


function getCorruptedWolfEnergyCard(id) {
  return CORRUPTED_WOLF_CLASS.energyCards.find(
    card => card.id === id
  ) ?? null;
}


// ==================================================
// DECK CONSTRUCTION
// ==================================================

function getCorruptedWolfCombatDeck() {
  return CORRUPTED_WOLF_CLASS.abilities.flatMap(
    card => Array(card.copies).fill(card.id)
  );
}


function getCorruptedWolfEnergyDeck() {
  return CORRUPTED_WOLF_CLASS.energyCards.flatMap(
    card => Array(card.copies).fill(card.id)
  );
}


// ==================================================
// CHARACTER INITIALIZATION
// ==================================================

function createCorruptedWolfCharacter() {
  return {
    classId: CORRUPTED_WOLF_CLASS.id,
    name: CORRUPTED_WOLF_CLASS.name,
    isBoss: true,

    maxSanity: 750,
    sanity: 750,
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

    // Native Wolf mechanics
    instability: 0,
    instabilityAtTurnStart: 0,
    replicationInProgress: false,
    replicationShifts: [],
    lastReplicatedAbility: null,

    // Inherited Owl mechanics
    exhaustion: 0,

    // Inherited Deer mechanics
    withering: false,
    witheringTurns: 0,

    // Inherited Spiky Beast mechanics
    spikes: 0,
    spikeAbsorptionRemaining: 0,
    corruptedSpikes: 0,
    corruption: 0,

    // Inherited Bird mechanics
    flight: false,
    flightTurns: 0,
    greed: false,
    greedTurns: 0,
    greedActiveAtTurnStart: false,

    // Inherited Rabbit mechanics
    leechingPoison: 0,

    // Temporary combat modifiers
    nextCombatDamageBonus: 0,
    nextCombatHealingBonus: 0,
    nextCombatPoisonBonus: 0,

    combatDeck: getCorruptedWolfCombatDeck(),
    energyDeck: getCorruptedWolfEnergyDeck()
  };
}
