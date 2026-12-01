/** Whimsy & Woe - Corrupted Owl boss definition. Verify asset filenames. */
const CORRUPTED_OWL_CLASS = {
  id: "corruptedOwl",
  name: "The Fallen Watcher",
  type: "boss",
  playable: false,
  description: "A corrupted hunter weakened by Exhaustion.",
  image: "assets/cards/class/Corrupted_Owl_Class.png",
  stats: {
    maxSanity: 350,
    startingSanity: 350,
    startingArmor: 0
  },
  combatRules: {
    handSize: 7,
    maxAttacksPerTurn: 1,
    energyResetsEachTurn: true,
    canGainArmor: false,
    canHeal: false,
    exhaustionRecoveryPerRound: 25,
    exhaustionDamageReductionPerStack: 0.01
  },
  deckRules: {
    totalCards: 40,
    combatCards: 20,
    energyCards: 20
  },
  abilities: [
    {
      id: "shatteredFeathers",
      name: "Shattered Feathers",
      rarity: "common",
      copies: 3,
      image: "assets/cards/boss/corrupted_owl/combat/01_Shattered_Feathers.png",
      energyCost: 2,
      effect: "Deal 15 damage. Gain 10% Exhaustion."
    },
    {
      id: "corruptedWingGust",
      name: "Corrupted Wing Gust",
      rarity: "common",
      copies: 3,
      image: "assets/cards/boss/corrupted_owl/combat/02_Corrupted_Wing_Gust.png",
      energyCost: 2,
      effect: "Deal 12 damage. Reduce the player's next attack damage by 15%. Gain 10% Exhaustion."
    },
    {
      id: "jaggedTalons",
      name: "Jagged Talons",
      rarity: "common",
      copies: 3,
      image: "assets/cards/boss/corrupted_owl/combat/03_Jagged_Talons.png",
      energyCost: 2,
      effect: "Deal 20 damage. Gain 20% Exhaustion."
    },
    {
      id: "relentlessBarrage",
      name: "Relentless Barrage",
      rarity: "rare",
      copies: 2,
      image: "assets/cards/boss/corrupted_owl/combat/04_Relentless_Barrage.png",
      energyCost: 3,
      effect: "Deal 28 damage. Gain 25% Exhaustion."
    },
    {
      id: "piercingFeathers",
      name: "Piercing Feathers",
      rarity: "rare",
      copies: 2,
      image: "assets/cards/boss/corrupted_owl/combat/05_Piercing_Feathers.png",
      energyCost: 3,
      effect: "Deal 22 damage ignoring Armor. Gain 25% Exhaustion."
    },
    {
      id: "recklessDescent",
      name: "Reckless Descent",
      rarity: "rare",
      copies: 2,
      image: "assets/cards/boss/corrupted_owl/combat/06_Reckless_Descent.png",
      energyCost: 3,
      effect: "Deal 35 damage. Gain 35% Exhaustion."
    },
    {
      id: "shatteredSky",
      name: "Shattered Sky",
      rarity: "epic",
      copies: 2,
      image: "assets/cards/boss/corrupted_owl/combat/07_Shattered_Sky.png",
      energyCost: 4,
      effect: "Deal 40 damage. Gain 40% Exhaustion."
    },
    {
      id: "fatalDescent",
      name: "Fatal Descent",
      rarity: "epic",
      copies: 1,
      image: "assets/cards/boss/corrupted_owl/combat/08_Fatal_Descent.png",
      energyCost: 4,
      effect: "Deal 45 damage. Gain 50% Exhaustion."
    },
    {
      id: "midnightTerror",
      name: "Midnight Terror",
      rarity: "legendary",
      copies: 1,
      image: "assets/cards/boss/corrupted_owl/combat/09_Midnight_Terror.png",
      energyCost: 4,
      effect: "Deal 35 damage. Reduce the player's next attack damage by 40%. Gain 40% Exhaustion."
    },
    {
      id: "blindFury",
      name: "Blind Fury",
      rarity: "legendary",
      copies: 1,
      image: "assets/cards/boss/corrupted_owl/combat/10_Blind_Fury.png",
      energyCost: 5,
      effect: "Deal 55 damage. Gain 60% Exhaustion."
    }
  ],
  energyCards: [
    {
      id: "corruptedEnergy",
      name: "Corrupted Energy",
      rarity: "common",
      copies: 3,
      image: "assets/cards/boss/corrupted_owl/energy/01_Corrupted_Energy.png",
      energyGain: 1,
      effect: "Gain 1 Energy."
    },
    {
      id: "restfulEnergy",
      name: "Restful Energy",
      rarity: "common",
      copies: 3,
      image: "assets/cards/boss/corrupted_owl/energy/02_Restful_Energy.png",
      energyGain: 1,
      effect: "Gain 1 Energy. Reduce Exhaustion by 5% this turn."
    },
    {
      id: "fracturedEnergy",
      name: "Fractured Energy",
      rarity: "common",
      copies: 3,
      image: "assets/cards/boss/corrupted_owl/energy/03_Fractured_Energy.png",
      energyGain: 2,
      effect: "Gain 2 Energy."
    },
    {
      id: "lingeringEnergy",
      name: "Lingering Energy",
      rarity: "rare",
      copies: 2,
      image: "assets/cards/boss/corrupted_owl/energy/04_Lingering_Energy.png",
      energyGain: 1,
      effect: "Gain 1 Energy now and 1 next turn."
    },
    {
      id: "focusedRecovery",
      name: "Focused Recovery",
      rarity: "rare",
      copies: 2,
      image: "assets/cards/boss/corrupted_owl/energy/05_Focused_Recovery.png",
      energyGain: 1,
      effect: "Gain 1 Energy. Reduce Exhaustion by 10% this turn."
    },
    {
      id: "recklessEnergy",
      name: "Reckless Energy",
      rarity: "rare",
      copies: 2,
      image: "assets/cards/boss/corrupted_owl/energy/06_Reckless_Energy.png",
      energyGain: 3,
      effect: "Gain 3 Energy. Increase Exhaustion by 20% this turn."
    },
    {
      id: "midnightRespite",
      name: "Midnight Respite",
      rarity: "epic",
      copies: 2,
      image: "assets/cards/boss/corrupted_owl/energy/07_Midnight_Respite.png",
      energyGain: 2,
      effect: "Gain 2 Energy. Reduce Exhaustion by 5% this turn."
    },
    {
      id: "unstablePower",
      name: "Unstable Power",
      rarity: "epic",
      copies: 1,
      image: "assets/cards/boss/corrupted_owl/energy/08_Unstable_Power.png",
      energyGain: 4,
      effect: "Gain 4 Energy. Increase Exhaustion by 30% this turn."
    },
    {
      id: "unrestrainedPower",
      name: "Unrestrained Power",
      rarity: "legendary",
      copies: 1,
      image: "assets/cards/boss/corrupted_owl/energy/09_Unrestrained_Power.png",
      energyGain: 5,
      effect: "Gain 5 Energy. Increase Exhaustion by 40% this turn."
    },
    {
      id: "momentOfClarity",
      name: "Moment of Clarity",
      rarity: "legendary",
      copies: 1,
      image: "assets/cards/boss/corrupted_owl/energy/10_Moment_of_Clarity.png",
      energyGain: 1,
      effect: "Gain 1 Energy. Your next attack ignores all Exhaustion."
    }
  ]
};

function getCorruptedOwlAbility(id) {
  return CORRUPTED_OWL_CLASS.abilities.find(
    card => card.id === id
  ) ?? null;
}

function getCorruptedOwlEnergyCard(id) {
  return CORRUPTED_OWL_CLASS.energyCards.find(
    card => card.id === id
  ) ?? null;
}

function getCorruptedOwlCombatDeck() {
  return CORRUPTED_OWL_CLASS.abilities.flatMap(
    card => Array(card.copies).fill(card.id)
  );
}

function getCorruptedOwlEnergyDeck() {
  return CORRUPTED_OWL_CLASS.energyCards.flatMap(
    card => Array(card.copies).fill(card.id)
  );
}

function createCorruptedOwlCharacter() {
  return {
    classId: CORRUPTED_OWL_CLASS.id,
    name: CORRUPTED_OWL_CLASS.name,
    isBoss: true,
    maxSanity: 350,
    sanity: 350,
    armor: 0,
    bleed: 0,
    decay: 0,
    energy: 0,
    nextTurnEnergy: 0,
    attacksUsedThisTurn: 0,
    nextAttackMultiplier: 1,
    nextAttackReduction: 0,
    nextArmorMultiplier: 1,
    healingReductionMultiplier: 1,
    healingReductionTurns: 0,
    exhaustion: 0,
    pendingExhaustion: 0,
    temporaryExhaustion: 0,
    ignoreExhaustion: false,
    combatDeck: getCorruptedOwlCombatDeck(),
    energyDeck: getCorruptedOwlEnergyDeck()
  };
}
