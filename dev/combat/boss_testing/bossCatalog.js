const BOSS_TESTING_BOSSES = [
  {
    id: "corruptedBear",
    definition: CORRUPTED_BEAR_CLASS,
    portrait: "assets/cards/class/Corrupted_Bear_Class.png",
    background: "assets/boss-backgrounds/bear-battle-background.png",
    createCharacter: createCorruptedBearCharacter,
    combatAbilities: CorruptedBearAbilities,
    energyAbilities: CorruptedBearEnergyAbilities,
    // Decay ticks once per round in the round-end periodic phase.
    periodic: (boss, player) => resolveCorruptedDecay(player),
    // Healing reduction counts down at the end of each player turn.
    endPlayerTurn: (boss, player) => resolveCorruptedBearHealingReduction(player)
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
    // Self-Withering lasts until the end of the Deer's next turn.
    beginTurn: beginCorruptedDeerTurn,
    endTurn: endCorruptedDeerTurn,
    // Player Withering blocks the player's next turn of healing, then expires.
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
    // Leeching Poison ticks once per round in the round-end periodic phase.
    periodic: (boss, player) => resolveCorruptedLeechingPoison(boss, player),
    endTurn: resetCorruptedRabbitTurnEffects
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
    // Inherited periodic effects: Decay and Leeching Poison on the player.
    periodic: (boss, player) => {
      resolveCorruptedDecay(player);
      resolveCorruptedLeechingPoison(boss, player);
    },
    // Inherited expirations at the end of the player's turn: Flight on the
    // Wolf, plus Withering and healing reduction on the player.
    endPlayerTurn: (boss, player) => {
      endCorruptedWolfOpponentTurn(boss);
      resolveCorruptedWithering(player);
      resolveCorruptedBearHealingReduction(player);
    },
    receiveAttack: corruptedWolfReceiveAttack
  }
];
