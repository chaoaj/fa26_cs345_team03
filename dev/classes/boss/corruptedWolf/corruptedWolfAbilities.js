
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

  const previousInstability = boss.instability ?? 0;

  boss.instability = Math.max(
    boss.instability ?? 0,
    instability
  );

  recordSharedCombatMetric(
    boss, "wolfInstabilityGenerated",
    boss.instability - previousInstability
  );

  if (instability > 0) {
    recordSharedCombatMetric(
      boss, "wolfInstabilityApplications", 1
    );

    recordSharedCombatMetric(
      boss, "wolfInstabilityRarity." + rarity, 1
    );
  }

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

  recordSharedCombatMetric(
    boss, "wolfShiftEvents", 1
  );

  recordSharedCombatMetric(
    boss, "wolfShiftRequested", amount
  );

  recordSharedCombatMetric(
    boss, "wolfShiftRequested." + from + "." + to,
    amount
  );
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
  recordSharedCombatMetric(
    boss, "wolfReplicationAttempts", 1
  );

  if (!corruptedWolfCanReplicate(boss)) {
    recordSharedCombatMetric(
      boss, "wolfReplicationBlocked", 1
    );

    if (boss.replicationInProgress) {
      recordSharedCombatMetric(
        boss, "wolfReplicationRecursionBlocked", 1
      );
    } else {
      recordSharedCombatMetric(
        boss, "wolfReplicationInstabilityBlocked", 1
      );
    }

    return null;
  }

  recordSharedCombatMetric(
    boss, "wolfReplicationEligible", 1
  );

  const sources = getCorruptedWolfReplicationSources();

  // Every previous boss has an equal selection chance.
  const sourceIndex = Math.floor(
    random() * sources.length
  );

  const source = sources[sourceIndex];

  recordSharedCombatMetric(
    boss, "wolfSourceSelected." + source.definition.id, 1
  );

  for (const candidate of sources) {
    recordSharedCombatMetric(
      boss,
      "wolfSourceExpected." + candidate.definition.id,
      1 / sources.length
    );
  }

  const weights = getCorruptedWolfReplicationWeights(
    boss,
    nativeCard
  );

  for (const rarity of [
    "common", "rare", "epic", "legendary"
  ]) {
    recordSharedCombatMetric(
      boss,
      "wolfRarityExpected." + rarity,
      weights[rarity] / 100
    );

    recordSharedCombatMetric(
      boss,
      "wolfRarityBaseExpected." + rarity,
      nativeCard.replicationWeights[rarity] / 100
    );
  }

  recordSharedCombatMetric(
    boss, "wolfShiftEvaluations",
    (boss.replicationShifts ?? []).length
  );

  const rolledRarity = corruptedWolfRollRarity(
    weights,
    random
  );

  recordSharedCombatMetric(
    boss, "wolfRarityRolled." + rolledRarity, 1
  );

  const card = corruptedWolfSelectAbility(
    source,
    rolledRarity,
    random
  );

  if (!card) {
    recordSharedCombatMetric(
      boss, "wolfReplicationNoAbility", 1
    );

    return null;
  }

  recordSharedCombatMetric(
    boss, "wolfReplicationSelected", 1
  );

  recordSharedCombatMetric(
    boss, "wolfRaritySelected." + card.rarity, 1
  );

  if (card.rarity !== rolledRarity) {
    recordSharedCombatMetric(
      boss, "wolfRarityFallbacks", 1
    );

    recordSharedCombatMetric(
      boss,
      "wolfRarityFallback." + rolledRarity + "." + card.rarity,
      1
    );
  }

  const previousSanity = target.sanity ?? 0;
  const previousArmor = target.armor ?? 0;
  const previousBossSanity = boss.sanity ?? 0;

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

  recordSharedCombatMetric(
    boss, "wolfReplicationsCompleted", 1
  );

  recordSharedCombatMetric(
    boss,
    canResolve
      ? "wolfInheritedEffectsExecuted"
      : "wolfInheritedEffectsBlocked",
    1
  );

  recordSharedCombatMetric(
    boss, "wolfInheritedSanityDamage", damage
  );

  recordSharedCombatMetric(
    boss, "wolfInheritedNetArmorLost",
    Math.max(0, previousArmor - (target.armor ?? 0))
  );

  recordSharedCombatMetric(
    boss, "wolfInheritedNetHealing",
    Math.max(0, (boss.sanity ?? 0) - previousBossSanity)
  );

  recordSharedCombatMetric(
    boss, "wolfInheritedNetSelfDamage",
    Math.max(0, previousBossSanity - (boss.sanity ?? 0))
  );

  if (
    typeof CombatTelemetry !== "undefined" &&
    CombatTelemetry.isActive() &&
    typeof enemy !== "undefined" &&
    boss === enemy
  ) {
    CombatTelemetry.recordAbility(
      "inherited:" + source.definition.id + ":" + card.id,
      {
        damage,
        executed: Number(canResolve),
        blocked: Number(!canResolve),
        healing: Math.max(
          0, (boss.sanity ?? 0) - previousBossSanity
        ),
        selfDamage: Math.max(
          0, previousBossSanity - (boss.sanity ?? 0)
        )
      }
    );
  }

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
    recordSharedCombatMetric(
      boss, "wolfNativeAttacksBlocked", 1
    );

    return 0;
  }

  const card = getCorruptedWolfAbility(abilityId);

  if (!card) {
    return 0;
  }

  const previousSanity = target.sanity ?? 0;

  const previousArmor = target.armor ?? 0;

  const attemptedDamage = corruptedWolfDealDamage(
    boss,
    target,
    card.damage
  );

  recordSharedCombatMetric(
    boss, "wolfNativeAttacks", 1
  );

  recordSharedCombatMetric(
    boss, "wolfNativeBaseDamage", card.damage
  );

  recordSharedCombatMetric(
    boss, "wolfNativeAttemptedDamage", attemptedDamage
  );

  recordSharedCombatMetric(
    boss, "wolfNativeSanityDamage",
    Math.max(0, previousSanity - target.sanity)
  );

  recordSharedCombatMetric(
    boss, "wolfNativeArmorAbsorbed",
    Math.max(0, previousArmor - (target.armor ?? 0))
  );

  if (target.sanity <= 0) {
    recordSharedCombatMetric(
      boss, "wolfNativeLethalAttacks", 1
    );
  }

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

  recordSharedCombatMetric(
    boss,
    "wolfTurnsAtInstability." + boss.instabilityAtTurnStart,
    1
  );

  boss.witheringActiveAtTurnStart =
    !!boss.withering;

  boss.lastReplicatedAbility = null;

  beginCorruptedBirdTurn(boss);
}


function endCorruptedWolfTurn(boss) {

  // Expire Instability only if it was active
  // before this turn began.
  if (boss.instabilityAtTurnStart > 0) {
    recordSharedCombatMetric(
      boss, "wolfInstabilityExpired",
      boss.instability ?? 0
    );

    recordSharedCombatMetric(
      boss, "wolfInstabilityExpirationEvents", 1
    );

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
  recordSharedCombatMetric(
    boss, "wolfShiftEntriesCleared",
    (boss.replicationShifts ?? []).length
  );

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
