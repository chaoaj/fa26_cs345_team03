
/** Whimsy & Woe - Corrupted Spiky Beast boss definition.
 * Load before combat integration.
 */
const CORRUPTED_SPIKY_BEAST_CLASS = {
  "id": "corruptedSpikyBeast",
  "name": "The Blighted Carapace",
  "type": "boss",
  "playable": false,
  "description": "A corrupted beast that converts its protective Spikes into permanent Corruption.",
  "image": null,

  "stats": {
    "maxSanity": 500,
    "startingSanity": 500,
    "startingArmor": 0
  },

  "combatRules": {
    "handSize": 7,
    "maxAttacksPerTurn": 1,
    "energyResetsEachTurn": true,
    "canGainArmor": false,
    "canHeal": false,

    "spikeDamageAbsorptionPerStack": 1,
    "spikeAbsorptionResetsEachRound": true,
    "spikesNaturallyDecrease": false,

    "corruptionStacksPerPercent": 5,
    "corruptionNaturallyDecreases": false,

    "healingPurifiesSpikes": true,
    "purificationRemovesTransferredCorruption": false
  },

  "deckRules": {
    "totalCards": 40,
    "combatCards": 20,
    "energyCards": 20
  },

  "abilities": [
    {
      "id": "spikeGrowth",
      "name": "Spike Growth",
      "rarity": "common",
      "copies": 3,
      "energyCost": 1,
      "image": "assets/cards/boss/corrupted_spiky_beast/combat/spikeGrowth.png",
      "effect": "Gain 15 Spikes."
    },
    {
      "id": "barbedStrike",
      "name": "Barbed Strike",
      "rarity": "common",
      "copies": 3,
      "energyCost": 1,
      "image": "assets/cards/boss/corrupted_spiky_beast/combat/barbedStrike.png",
      "effect": "Deal 5 damage and gain 10 Spikes."
    },
    {
      "id": "jaggedClaw",
      "name": "Jagged Claw",
      "rarity": "common",
      "copies": 3,
      "energyCost": 1,
      "image": "assets/cards/boss/corrupted_spiky_beast/combat/jaggedClaw.png",
      "effect": "Deal 10 damage."
    },
    {
      "id": "hardenedCarapace",
      "name": "Hardened Carapace",
      "rarity": "rare",
      "copies": 2,
      "energyCost": 2,
      "image": "assets/cards/boss/corrupted_spiky_beast/combat/hardenedCarapace.png",
      "effect": "Gain 35 Spikes."
    },
    {
      "id": "piercingCharge",
      "name": "Piercing Charge",
      "rarity": "rare",
      "copies": 2,
      "energyCost": 2,
      "image": "assets/cards/boss/corrupted_spiky_beast/combat/piercingCharge.png",
      "effect": "Deal 12 damage and gain 15 Spikes."
    },
    {
      "id": "corruptedCoating",
      "name": "Corrupted Coating",
      "rarity": "rare",
      "copies": 2,
      "energyCost": 2,
      "image": "assets/cards/boss/corrupted_spiky_beast/combat/corruptedCoating.png",
      "effect": "Convert all Spikes into Corrupted Spikes."
    },
    {
      "id": "jaggedAssault",
      "name": "Jagged Assault",
      "rarity": "epic",
      "copies": 2,
      "energyCost": 3,
      "image": "assets/cards/boss/corrupted_spiky_beast/combat/jaggedAssault.png",
      "effect": "Deal 20 damage and gain 20 Spikes."
    },
    {
      "id": "toxicCarapace",
      "name": "Toxic Carapace",
      "rarity": "epic",
      "copies": 2,
      "energyCost": 3,
      "image": "assets/cards/boss/corrupted_spiky_beast/combat/toxicCarapace.png",
      "effect": "Gain 25 Spikes, then convert all Spikes into Corrupted Spikes."
    },
    {
      "id": "corruptedEvolution",
      "name": "Corrupted Evolution",
      "rarity": "legendary",
      "copies": 1,
      "energyCost": 4,
      "image": "assets/cards/boss/corrupted_spiky_beast/combat/corruptedEvolution.png",
      "effect": "Gain 50 Spikes, then convert all Spikes into Corrupted Spikes."
    }
  ],

  "energyCards": [
    {
      "id": "corruptedEnergy",
      "name": "Corrupted Energy",
      "rarity": "common",
      "copies": 5,
      "energyGain": 1,
      "image": "assets/cards/boss/corrupted_spiky_beast/energy/corruptedEnergy.png",
      "effect": "Gain 1 Energy."
    },
    {
      "id": "twistedEnergy",
      "name": "Twisted Energy",
      "rarity": "common",
      "copies": 5,
      "energyGain": 2,
      "image": "assets/cards/boss/corrupted_spiky_beast/energy/twistedEnergy.png",
      "effect": "Gain 2 Energy."
    },
    {
      "id": "barbedEnergy",
      "name": "Barbed Energy",
      "rarity": "rare",
      "copies": 3,
      "energyGain": 1,
      "image": "assets/cards/boss/corrupted_spiky_beast/energy/barbedEnergy.png",
      "effect": "Gain 1 Energy and 5 Spikes."
    },
    {
      "id": "jaggedEnergy",
      "name": "Jagged Energy",
      "rarity": "rare",
      "copies": 3,
      "energyGain": 1,
      "image": "assets/cards/boss/corrupted_spiky_beast/energy/jaggedEnergy.png",
      "effect": "Gain 1 Energy and 10 Spikes."
    },
    {
      "id": "hardenedEssence",
      "name": "Hardened Essence",
      "rarity": "epic",
      "copies": 2,
      "energyGain": 2,
      "image": "assets/cards/boss/corrupted_spiky_beast/energy/hardenedEssence.png",
      "effect": "Gain 2 Energy and 15 Spikes."
    },
    {
      "id": "primalCarapace",
      "name": "Primal Carapace",
      "rarity": "legendary",
      "copies": 2,
      "energyGain": 3,
      "image": "assets/cards/boss/corrupted_spiky_beast/energy/primalCarapace.png",
      "effect": "Gain 3 Energy and 25 Spikes."
    }
  ]
};


// ==================================================
// CARD LOOKUP
// ==================================================

function getCorruptedSpikyBeastAbility(id) {
  return CORRUPTED_SPIKY_BEAST_CLASS.abilities.find(
    card => card.id === id
  ) ?? null;
}


function getCorruptedSpikyBeastEnergyCard(id) {
  return CORRUPTED_SPIKY_BEAST_CLASS.energyCards.find(
    card => card.id === id
  ) ?? null;
}


// ==================================================
// DECK CONSTRUCTION
// ==================================================

function getCorruptedSpikyBeastCombatDeck() {
  return CORRUPTED_SPIKY_BEAST_CLASS.abilities.flatMap(
    card => Array(card.copies).fill(card.id)
  );
}


function getCorruptedSpikyBeastEnergyDeck() {
  return CORRUPTED_SPIKY_BEAST_CLASS.energyCards.flatMap(
    card => Array(card.copies).fill(card.id)
  );
}


// ==================================================
// CHARACTER INITIALIZATION
// ==================================================

function createCorruptedSpikyBeastCharacter() {
  return {
    classId: CORRUPTED_SPIKY_BEAST_CLASS.id,
    name: CORRUPTED_SPIKY_BEAST_CLASS.name,
    isBoss: true,

    maxSanity: 500,
    sanity: 500,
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

    spikes: 0,
    spikeAbsorptionRemaining: 0,
    corruptedSpikes: 0,
    corruption: 0,

    combatDeck: getCorruptedSpikyBeastCombatDeck(),
    energyDeck: getCorruptedSpikyBeastEnergyDeck()
  };
}
