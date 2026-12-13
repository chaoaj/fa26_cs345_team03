
/** Whimsy & Woe - Corrupted Wolf combat and Energy effects.
 *
 * Requires all six previous boss definitions and
 * ability registries to be loaded before combat.
 *
 * Replicated abilities execute using the Wolf's
 * character state, not a separate boss character.
 */


// ==================================================
// REPLICATION SOURCES
// ==================================================

function getCorruptedWolfReplicationSources() {
  return [
    {
      definition: CORRUPTED_BEAR_CLASS,
      abilities: CorruptedBearAbilities
    },
    {
      definition: CORRUPTED_OWL_CLASS,
      abilities: CorruptedOwlAbilities
    },
    {
      definition: CORRUPTED_DEER_CLASS,
      abilities: CorruptedDeerAbilities
    },
    {
      definition: CORRUPTED_SPIKY_BEAST_CLASS,
      abilities: CorruptedSpikyBeastAbilities
    },
    {
      definition: CORRUPTED_BIRD_CLASS,
      abilities: CorruptedBirdAbilities
    },
    {
      definition: CORRUPTED_RABBIT_CLASS,
      abilities: CorruptedRabbitAbilities
    }
  ];
}


// ==================================================
// DAMAGE
// ==================================================

function corruptedWolfDealDamage(boss, target, amount) {
  // Minion Incomplete Corruption scales once, before modifiers and armor.
  let damage = Math.max(0, amount) * corruptedIncomingScale(target);

  damage *= corruptedAdditiveScale(
    corruptedOwlDamageMultiplier(boss),
    boss.nextAttackMultiplier ?? 1,
    getCorruptionDamageMultiplier(target),
    target.damageReductionMultiplier ?? 1
  );

  damage = Math.max(0, Math.floor(damage));

  const absorbed = Math.min(
    Math.max(0, target.armor ?? 0),
    damage
  );

  target.armor = Math.max(
    0,
    (target.armor ?? 0) - absorbed
  );

  target.sanity = Math.max(
    0,
    (target.sanity ?? 0) - (damage - absorbed)
  );

  boss.nextAttackMultiplier = 1;
  boss.ignoreExhaustion = false;

  return damage;
}


// ==================================================
// INSTABILITY
// ==================================================

function corruptedWolfCanAttack(boss) {
  return (boss.instability ?? 0) < 2;
}


function corruptedWolfCanReplicate(boss) {
  return (
    (boss.instability ?? 0) === 0 &&
    !boss.replicationInProgress
  );
}


function corruptedWolfApplyInstability(boss, rarity) {
  let instability = 0;

  if (rarity === "epic") {
    instability = 1;
  }

  if (rarity === "legendary") {
    instability = 2;
  }

  boss.instability = Math.max(
    boss.instability ?? 0,
    instability
  );

  return boss.instability;
}


// ==================================================
// REPLICATION PROBABILITY MODIFIERS
// ==================================================

function corruptedWolfAddReplicationShift(
  boss,
  from,
  to,
  amount
) {
  if (!boss.replicationShifts) {
    boss.replicationShifts = [];
  }

  boss.replicationShifts.push({
    from,
    to,
    amount
  });
}


function getCorruptedWolfReplicationWeights(boss, card) {
  const weights = {
    ...card.replicationWeights
  };

  for (const shift of boss.replicationShifts ?? []) {
    const transferred = Math.min(
      weights[shift.from],
      shift.amount
    );

    weights[shift.from] -= transferred;
    weights[shift.to] += transferred;
  }

  return weights;
}


// ==================================================
// RARITY SELECTION
// ==================================================

function corruptedWolfRollRarity(
  weights,
  random = Math.random
) {
  const rarities = [
    "common",
    "rare",
    "epic",
    "legendary"
  ];

  let roll = random() * 100;

  for (const rarity of rarities) {
    if (roll < weights[rarity]) {
      return rarity;
    }

    roll -= weights[rarity];
  }

  // Floating-point safety fallback.
  return rarities.filter(
    rarity => weights[rarity] > 0
  ).pop();
}


// ==================================================
// REPLICATED ABILITY SELECTION
// ==================================================

function corruptedWolfSelectAbility(
  source,
  rarity,
  random = Math.random
) {
  const rarities = [
    "common",
    "rare",
    "epic",
    "legendary"
  ];

  let rarityIndex = rarities.indexOf(rarity);

  // Fall back to the next lower available rarity.
  while (rarityIndex >= 0) {
    const selectedRarity = rarities[rarityIndex];

    const eligible = source.definition.abilities.filter(
      card =>
        card.rarity === selectedRarity &&
        typeof source.abilities[card.id] === "function"
    );

    if (eligible.length > 0) {
      const index = Math.floor(
        random() * eligible.length
      );

      return eligible[index];
    }

    rarityIndex--;
  }

  return null;
}


// ==================================================
// INHERITED HEALING RESTRICTIONS
// ==================================================

function corruptedWolfCanResolveInheritedAbility(
  boss,
  source,
  card
) {
  // Greed prevents actual healing.
  // It does not prevent selecting a healing ability.
  if (
    boss.greed &&
    source.definition.id === "corruptedDeer" &&
    boss.withering
  ) {
    const healingAbilities = [
      "corruptedRestoration",
      "falseSalvation",
      "finalBenediction"
    ];

    if (healingAbilities.includes(card.id)) {
      return false;
    }
  }

  // Bird and Rabbit functions already handle Greed.
  // Inverted healing that causes damage is still allowed.
  return true;
}


// ==================================================
// CORRUPTED REPLICATION
// ==================================================

function corruptedWolfReplicate(
  boss,
  target,
  nativeCard,
  random = Math.random
) {
  if (!corruptedWolfCanReplicate(boss)) {
    return null;
  }

  const sources = getCorruptedWolfReplicationSources();

  // Every previous boss has an equal selection chance.
  const sourceIndex = Math.floor(
    random() * sources.length
  );

  const source = sources[sourceIndex];

  const weights = getCorruptedWolfReplicationWeights(
    boss,
    nativeCard
  );

  const rolledRarity = corruptedWolfRollRarity(
    weights,
    random
  );

  const card = corruptedWolfSelectAbility(
    source,
    rolledRarity,
    random
  );

  if (!card) {
    return null;
  }

  const previousSanity = target.sanity ?? 0;

  const canResolve =
    corruptedWolfCanResolveInheritedAbility(
      boss,
      source,
      card
    );

  boss.replicationInProgress = true;

  try {
    if (canResolve) {
      // Execute the original ability using Wolf state.
      source.abilities[card.id](boss, target);
    }
  } finally {
    boss.replicationInProgress = false;
  }

  const damage = Math.max(
    0,
    previousSanity - target.sanity
  );

  // Instability uses the actual replicated rarity,
  // not the original rarity roll.
  corruptedWolfApplyInstability(
    boss,
    card.rarity
  );

  const result = {
    sourceId: source.definition.id,
    sourceName: source.definition.name,

    abilityId: card.id,
    abilityName: card.name,

    rolledRarity: rolledRarity,
    rarity: card.rarity,

    damage: damage,
    effectBlocked: !canResolve,
    instability: boss.instability
  };

  boss.lastReplicatedAbility = result;

  return result;
}


// ==================================================
// NATIVE COMBAT RESOLUTION
// ==================================================

function corruptedWolfExecuteCombat(
  boss,
  target,
  abilityId,
  random = Math.random
) {
  boss.lastReplicatedAbility = null;

  if (!corruptedWolfCanAttack(boss)) {
    return 0;
  }

  const card = getCorruptedWolfAbility(abilityId);

  if (!card) {
    return 0;
  }

  const previousSanity = target.sanity ?? 0;

  corruptedWolfDealDamage(
    boss,
    target,
    card.damage
  );

  // Do not replicate after defeating the player.
  if (target.sanity > 0) {
    corruptedWolfReplicate(
      boss,
      target,
      card,
      random
    );
  }

  return Math.max(
    0,
    previousSanity - target.sanity
  );
}


// ==================================================
// COMMON COMBAT ABILITIES
// ==================================================

function corruptedWolfCorruptedScratch(boss, target) {
  return corruptedWolfExecuteCombat(
    boss, target, "corruptedScratch"
  );
}


function corruptedWolfHollowBite(boss, target) {
  return corruptedWolfExecuteCombat(
    boss, target, "hollowBite"
  );
}


function corruptedWolfEmptyClaw(boss, target) {
  return corruptedWolfExecuteCombat(
    boss, target, "emptyClaw"
  );
}


// ==================================================
// RARE COMBAT ABILITIES
// ==================================================

function corruptedWolfTwistedFang(boss, target) {
  return corruptedWolfExecuteCombat(
    boss, target, "twistedFang"
  );
}


function corruptedWolfFracturedStrike(boss, target) {
  return corruptedWolfExecuteCombat(
    boss, target, "fracturedStrike"
  );
}


function corruptedWolfCorruptedLunge(boss, target) {
  return corruptedWolfExecuteCombat(
    boss, target, "corruptedLunge"
  );
}


// ==================================================
// EPIC COMBAT ABILITIES
// ==================================================

function corruptedWolfShatteredIdentity(boss, target) {
  return corruptedWolfExecuteCombat(
    boss, target, "shatteredIdentity"
  );
}


function corruptedWolfConsumingDarkness(boss, target) {
  return corruptedWolfExecuteCombat(
    boss, target, "consumingDarkness"
  );
}


// ==================================================
// LEGENDARY COMBAT ABILITIES
// ==================================================

function corruptedWolfEmbodimentOfCorruption(
  boss,
  target
) {
  return corruptedWolfExecuteCombat(
    boss, target, "embodimentOfCorruption"
  );
}


// ==================================================
// COMBAT ABILITY REGISTRY
// ==================================================

const CorruptedWolfAbilities = {
  corruptedScratch: corruptedWolfCorruptedScratch,
  hollowBite: corruptedWolfHollowBite,
  emptyClaw: corruptedWolfEmptyClaw,

  twistedFang: corruptedWolfTwistedFang,
  fracturedStrike: corruptedWolfFracturedStrike,
  corruptedLunge: corruptedWolfCorruptedLunge,

  shatteredIdentity: corruptedWolfShatteredIdentity,
  consumingDarkness: corruptedWolfConsumingDarkness,

  embodimentOfCorruption:
    corruptedWolfEmbodimentOfCorruption
};


// ==================================================
// ENERGY CARD ABILITIES
// ==================================================

function corruptedWolfCorruptedEnergy(boss, target) {
  boss.energy = (boss.energy ?? 0) + 1;
}


function corruptedWolfTwistedEnergy(boss, target) {
  boss.energy = (boss.energy ?? 0) + 2;
}


function corruptedWolfFracturedEnergy(boss, target) {
  boss.energy = (boss.energy ?? 0) + 1;

  corruptedWolfAddReplicationShift(
    boss, "common", "rare", 10
  );
}


function corruptedWolfUnstableEnergy(boss, target) {
  boss.energy = (boss.energy ?? 0) + 1;

  corruptedWolfAddReplicationShift(
    boss, "rare", "epic", 5
  );
}


function corruptedWolfDistortedEssence(boss, target) {
  boss.energy = (boss.energy ?? 0) + 2;

  corruptedWolfAddReplicationShift(
    boss, "common", "epic", 15
  );
}


function corruptedWolfEssenceOfCorruption(boss, target) {
  boss.energy = (boss.energy ?? 0) + 3;

  corruptedWolfAddReplicationShift(
    boss, "epic", "legendary", 5
  );
}


// ==================================================
// ENERGY ABILITY REGISTRY
// ==================================================

const CorruptedWolfEnergyAbilities = {
  corruptedEnergy: corruptedWolfCorruptedEnergy,
  twistedEnergy: corruptedWolfTwistedEnergy,

  fracturedEnergy: corruptedWolfFracturedEnergy,
  unstableEnergy: corruptedWolfUnstableEnergy,

  distortedEssence: corruptedWolfDistortedEssence,
  essenceOfCorruption: corruptedWolfEssenceOfCorruption
};


// ==================================================
// TURN MANAGEMENT
// ==================================================

function beginCorruptedWolfTurn(boss) {
  boss.instabilityAtTurnStart =
    boss.instability ?? 0;

  boss.witheringActiveAtTurnStart =
    !!boss.withering;

  boss.lastReplicatedAbility = null;

  beginCorruptedBirdTurn(boss);
}


function endCorruptedWolfTurn(boss) {

  // Expire Instability only if it was active
  // before this turn began.
  if (boss.instabilityAtTurnStart > 0) {
    boss.instability = 0;
  }

  boss.instabilityAtTurnStart = 0;

  // Resolve inherited Withering.
  if (boss.witheringActiveAtTurnStart) {
    resolveCorruptedWithering(boss);
  }

  boss.witheringActiveAtTurnStart = false;

  // Resolve inherited Greed and Bird bonuses.
  endCorruptedBirdTurn(boss);

  // Recover existing Exhaustion before adding
  // newly generated Exhaustion.
  resolveCorruptedOwlExhaustion(boss);

  // Clear unused inherited bonuses.
  resetCorruptedDeerTurnEffects(boss);
  resetCorruptedRabbitTurnEffects(boss);

  // Clear native Wolf modifiers.
  boss.replicationShifts = [];
  boss.replicationInProgress = false;
  boss.energy = 0;
}


// ==================================================
// OPPOSING PLAYER TURN MANAGEMENT
// ==================================================

function beginCorruptedWolfOpponentTurn(boss) {
  resetCorruptedSpikyBeastSpikes(boss);
}


function endCorruptedWolfOpponentTurn(boss) {
  resolveCorruptedBirdFlight(boss);
}


// ==================================================
// INHERITED STATUS RESOLUTION
// ==================================================

function resolveCorruptedWolfLeechingPoison(
  boss,
  target
) {
  return resolveCorruptedLeechingPoison(
    boss,
    target
  );
}


function corruptedWolfReceiveAttack(
  boss,
  attacker,
  amount
) {
  // Flight takes priority over Spike interactions.
  if (!corruptedBirdCanReceiveDirectAttack(boss)) {
    return {
      remainingDamage: 0,
      absorbedDamage: 0,
      corruptionTransferred: 0,
      avoidedByFlight: true
    };
  }

  return {
    ...corruptedSpikyBeastReceiveAttack(
      boss,
      attacker,
      amount
    ),
    avoidedByFlight: false
  };
}


function corruptedWolfPurify(boss) {
  return corruptedSpikyBeastPurify(boss);
}
