const BOSS_TESTING_BOSSES = [
  {
    id: "corruptedBear",
    definition: CORRUPTED_BEAR_CLASS,
    portrait: "assets/cards/class/Corrupted_Bear_Class.png",
    createCharacter: createCorruptedBearCharacter,
    combatAbilities: CorruptedBearAbilities,
    energyAbilities: CorruptedBearEnergyAbilities,
    endPlayerTurn: (boss, player) => {
      resolveCorruptedDecay(player);
      resolveCorruptedBearHealingReduction(player);
    }
  },
  {
    id: "corruptedOwl",
    definition: CORRUPTED_OWL_CLASS,
    portrait: "assets/cards/class/Corrupted_Owl.png",
    createCharacter: createCorruptedOwlCharacter,
    combatAbilities: CorruptedOwlAbilities,
    energyAbilities: CorruptedOwlEnergyAbilities,
    beginTurn: startCorruptedOwlTurn,
    endTurn: resolveCorruptedOwlExhaustion
  },
  {
    id: "corruptedDeer",
    definition: CORRUPTED_DEER_CLASS,
    portrait: "assets/cards/class/Corrupted_Deer.png",
    createCharacter: createCorruptedDeerCharacter,
    combatAbilities: CorruptedDeerAbilities,
    energyAbilities: CorruptedDeerEnergyAbilities,
    endPlayerTurn: (boss, player) => resolveCorruptedWithering(player)
  },
  {
    id: "corruptedSpikyBeast",
    definition: CORRUPTED_SPIKY_BEAST_CLASS,
    portrait: "assets/cards/class/Corrupted_SpikyBeast.png",
    createCharacter: createCorruptedSpikyBeastCharacter,
    combatAbilities: CorruptedSpikyBeastAbilities,
    energyAbilities: CorruptedSpikyBeastEnergyAbilities,
    beginPlayerTurn: resetCorruptedSpikyBeastSpikes,
    receiveAttack: corruptedSpikyBeastReceiveAttack
  },
  {
    id: "corruptedBird",
    definition: CORRUPTED_BIRD_CLASS,
    portrait: "assets/cards/class/Corrupted_Bird.png",
    createCharacter: createCorruptedBirdCharacter,
    combatAbilities: CorruptedBirdAbilities,
    energyAbilities: CorruptedBirdEnergyAbilities,
    beginTurn: beginCorruptedBirdTurn,
    endTurn: endCorruptedBirdTurn,
    endPlayerTurn: resolveCorruptedBirdFlight,
    canReceiveDirectAttack: corruptedBirdCanReceiveDirectAttack
  },
  {
    id: "corruptedRabbit",
    definition: CORRUPTED_RABBIT_CLASS,
    portrait: "assets/cards/class/Corrupted_Bunny.png",
    createCharacter: createCorruptedRabbitCharacter,
    combatAbilities: CorruptedRabbitAbilities,
    energyAbilities: CorruptedRabbitEnergyAbilities,
    endPlayerTurn: (boss, player) => resolveCorruptedLeechingPoison(boss, player)
  },
  {
    id: "corruptedWolf",
    definition: CORRUPTED_WOLF_CLASS,
    portrait: "assets/cards/class/Corrupted_Wolf.png",
    createCharacter: createCorruptedWolfCharacter,
    combatAbilities: CorruptedWolfAbilities,
    energyAbilities: CorruptedWolfEnergyAbilities,
    beginTurn: beginCorruptedWolfTurn,
    endTurn: endCorruptedWolfTurn,
    beginPlayerTurn: beginCorruptedWolfOpponentTurn,
    endPlayerTurn: endCorruptedWolfOpponentTurn,
    receiveAttack: corruptedWolfReceiveAttack
  }
];
