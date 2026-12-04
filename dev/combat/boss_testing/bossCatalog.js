const BOSS_TESTING_BOSSES = [
  {
    id: "corruptedBear",
    definition: CORRUPTED_BEAR_CLASS,
    portrait: "assets/cards/class/Corrupted_Bear_Class.png",
    background: "assets/boss-backgrounds/bear-battle-background.png",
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
    background: "assets/boss-backgrounds/owl-battle-background.png",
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
    background: "assets/boss-backgrounds/deer-battle-background.png",
    createCharacter: createCorruptedDeerCharacter,
    combatAbilities: CorruptedDeerAbilities,
    energyAbilities: CorruptedDeerEnergyAbilities,
    endPlayerTurn: (boss, player) => resolveCorruptedWithering(player)
  },
  {
    id: "corruptedSpikyBeast",
    definition: CORRUPTED_SPIKY_BEAST_CLASS,
    portrait: "assets/cards/class/Corrupted_SpikyBeast.png",
    background: "assets/boss-backgrounds/spiky-beast-battle-background.png",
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
    background: "assets/boss-backgrounds/small-bird-battle-background.png",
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
    background: "assets/boss-backgrounds/rabbit-battle-background.png",
    createCharacter: createCorruptedRabbitCharacter,
    combatAbilities: CorruptedRabbitAbilities,
    energyAbilities: CorruptedRabbitEnergyAbilities,
    endPlayerTurn: (boss, player) => resolveCorruptedLeechingPoison(boss, player)
  },
  {
    id: "corruptedWolf",
    definition: CORRUPTED_WOLF_CLASS,
    portrait: "assets/cards/class/Corrupted_Wolf.png",
    background: "assets/boss-backgrounds/wolf-battle-background.png",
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
