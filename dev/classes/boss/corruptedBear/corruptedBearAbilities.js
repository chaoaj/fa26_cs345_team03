/** Whimsy & Woe - Corrupted Bear combat effects.
 * Standalone effects; the future combat engine handles drawing, spending energy,
 * the one-attack-per-turn restriction, and turn/status timing.
 */
function corruptedBearDealDamage(target, amount) {
  // Minion Incomplete Corruption scales once, before modifiers and armor.
  let damage = Math.max(0, Math.floor(amount * corruptedIncomingScale(target)));
  // Respect the next-attack modifiers applied by the Bear's debuffs.
  damage = Math.max(0, Math.floor(damage * (target.damageReductionMultiplier ?? 1)));
  const absorbed = Math.min(Math.max(0, target.armor ?? 0), damage);
  target.armor = Math.max(0, (target.armor ?? 0) - absorbed);
  target.sanity = Math.max(0, (target.sanity ?? 0) - (damage - absorbed));
  return damage;
}
function corruptedBearApplyDecay(target, stacks) {
  const decayBefore = target.decay ?? 0;

  target.decay = Math.max(0, target.decay ?? 0) + Math.max(0, Math.floor(stacks));

  if (typeof recordSharedCombatMetric === "function") {
    recordSharedCombatMetric(
      target, "decayApplied", target.decay - decayBefore
    );

    recordSharedCombatMetric(
      target, "decayApplicationEvents", 1
    );
  }
}
function corruptedBearRottingSwipe(boss, target) {
  const damage = corruptedBearDealDamage(target, 4);
  corruptedBearApplyDecay(target, 1);
  return damage;
}
function corruptedBearInfectedBite(boss, target) {
  return corruptedBearDealDamage(target, (target.decay ?? 0) >= 3 ? 10 : 7);
}
function corruptedBearFesteringClaws(boss, target) {
  const damage = corruptedBearDealDamage(target, 2);
  corruptedBearApplyDecay(target, 2);
  return damage;
}
function corruptedBearMaddeningRoar(boss, target) {
  const damage = corruptedBearDealDamage(target, 3);
  target.nextAttackMultiplier = (target.nextAttackMultiplier ?? 1) * 0.75;
  return damage;
}
function corruptedBearRavagingCharge(boss, target) {
  const damage = corruptedBearDealDamage(target, 8);
  target.nextArmorMultiplier = (target.nextArmorMultiplier ?? 1) * 0.5;
  return damage;
}
function corruptedBearCrushingEmbrace(boss, target) {
  const damage = corruptedBearDealDamage(target, 8);
  corruptedBearApplyDecay(target, 1);
  return damage;
}
function corruptedBearWitheringMaul(boss, target) {
  const damage = corruptedBearDealDamage(target, 6);
  target.healingReductionMultiplier = 0.5;
  target.healingReductionTurns = Math.max(target.healingReductionTurns ?? 0, 2);
  return damage;
}
function corruptedBearSpreadingRot(boss, target) {
  corruptedBearApplyDecay(target, (target.decay ?? 0) >= 5 ? 3 : 2);
  return 0;
}
function corruptedBearCorruptionEruption(boss, target) {
  return corruptedBearDealDamage(target, 12 + Math.floor((target.decay ?? 0) / 3));
}
function corruptedBearGuardiansLastStand(boss, target) {
  if ((boss.sanity ?? 0) > (boss.maxSanity ?? 500) * 0.25) return 0;
  const damage = corruptedBearDealDamage(target, 16);
  corruptedBearApplyDecay(target, 2);
  return damage;
}

const CorruptedBearAbilities = {
  rottingSwipe: corruptedBearRottingSwipe,
  infectedBite: corruptedBearInfectedBite,
  festeringClaws: corruptedBearFesteringClaws,
  maddeningRoar: corruptedBearMaddeningRoar,
  ravagingCharge: corruptedBearRavagingCharge,
  crushingEmbrace: corruptedBearCrushingEmbrace,
  witheringMaul: corruptedBearWitheringMaul,
  spreadingRot: corruptedBearSpreadingRot,
  corruptionEruption: corruptedBearCorruptionEruption,
  guardiansLastStand: corruptedBearGuardiansLastStand
};

// Call once at the end of the affected character's round. Decay never falls off.
function resolveCorruptedDecay(target) {
  const stacks = target.decay ?? 0;
  const sanityBefore = target.sanity;
  const armorBefore = target.armor ?? 0;

  const damage = corruptedBearDealDamage(target, stacks);

  if (stacks > 0 &&
      typeof recordSharedCombatMetric === "function") {

    recordSharedCombatMetric(target, "decayTicks", 1);
    recordSharedCombatMetric(target, "decayBaseDamage", stacks);
    recordSharedCombatMetric(target, "decayModifiedDamage", damage);

    recordSharedCombatMetric(
      target, "decaySanityDamage",
      Math.max(0, sanityBefore - target.sanity)
    );

    recordSharedCombatMetric(
      target, "decayArmorAbsorbed",
      Math.max(0, armorBefore - (target.armor ?? 0))
    );
  }

  return damage;
}

// ==================================================
// ENERGY MANAGEMENT
// ==================================================

function corruptedBearGainEnergy(boss, amount) {
  const gained = Math.max(0, Math.floor(amount));

  boss.energy = Math.max(0, boss.energy ?? 0) + gained;

  return gained;
}


// ==================================================
// COMMON ENERGY ABILITIES
// ==================================================

function corruptedBearCorruptedEssence(boss, target) {
  return corruptedBearGainEnergy(boss, 1);
}

function corruptedBearTaintedFlow(boss, target) {
  target.nextHealingMultiplier =
    (target.nextHealingMultiplier ?? 1) * 0.75;

  return corruptedBearGainEnergy(boss, 1);
}

function corruptedBearDecayInfusion(boss, target) {
  corruptedBearApplyDecay(target, 1);

  return corruptedBearGainEnergy(boss, 1);
}


// ==================================================
// RARE ENERGY ABILITIES
// ==================================================

function corruptedBearBlightedRenewal(boss, target) {
  boss.pendingCardDraws =
    (boss.pendingCardDraws ?? 0) + 1;

  return corruptedBearGainEnergy(boss, 1);
}

function corruptedBearUnstableSurge(boss, target) {
  target.nextAttackMultiplier =
    (target.nextAttackMultiplier ?? 1) * 0.75;

  return corruptedBearGainEnergy(boss, 2);
}

function corruptedBearCorruptedMomentum(boss, target) {
  corruptedBearApplyDecay(target, 1);

  return corruptedBearGainEnergy(boss, 2);
}


// ==================================================
// EPIC ENERGY ABILITIES
// ==================================================

function corruptedBearWitheringCurrent(boss, target) {
  target.healingReductionMultiplier = 0.5;

  target.healingReductionTurns = Math.max(
    target.healingReductionTurns ?? 0,
    1
  );

  return corruptedBearGainEnergy(boss, 2);
}

function corruptedBearOverwhelmingTorrents(boss, target) {
  const energyGain = (target.decay ?? 0) >= 5
    ? 3
    : 2;

  return corruptedBearGainEnergy(boss, energyGain);
}


// ==================================================
// LEGENDARY ENERGY ABILITIES
// ==================================================

function corruptedBearCorruptionWell(boss, target) {
  corruptedBearApplyDecay(target, 2);

  return corruptedBearGainEnergy(boss, 3);
}

function corruptedBearFeralResonance(boss, target) {
  target.nextArmorMultiplier =
    (target.nextArmorMultiplier ?? 1) * 0.5;

  return corruptedBearGainEnergy(boss, 3);
}


// ==================================================
// ENERGY ABILITY REGISTRY
// ==================================================

const CorruptedBearEnergyAbilities = {
  corruptedEssence: corruptedBearCorruptedEssence,
  taintedFlow: corruptedBearTaintedFlow,
  decayInfusion: corruptedBearDecayInfusion,

  blightedRenewal: corruptedBearBlightedRenewal,
  unstableSurge: corruptedBearUnstableSurge,
  corruptedMomentum: corruptedBearCorruptedMomentum,

  witheringCurrent: corruptedBearWitheringCurrent,
  overwhelmingTorrents: corruptedBearOverwhelmingTorrents,

  corruptionWell: corruptedBearCorruptionWell,
  feralResonance: corruptedBearFeralResonance
};


// ==================================================
// COMBAT ENGINE INTEGRATION HELPERS
// ==================================================

// Consumes the single-use healing reduction.
function corruptedBearModifyHealing(target, amount) {
  let healing = Math.max(0, amount);

  if (healing === 0) {
    return 0;
  }

  healing *= target.healingReductionMultiplier ?? 1;
  healing *= target.nextHealingMultiplier ?? 1;

  target.nextHealingMultiplier = 1;

  return Math.max(0, Math.floor(healing));
}


// Call at the end of the affected character's turn.
function resolveCorruptedBearHealingReduction(target) {
  target.healingReductionTurns = Math.max(
    0,
    (target.healingReductionTurns ?? 0) - 1
  );

  if (target.healingReductionTurns === 0) {
    target.healingReductionMultiplier = 1;
  }
}


// The combat engine performs the requested draws.
function consumeCorruptedBearPendingDraws(boss) {
  const draws = Math.max(
    0,
    boss.pendingCardDraws ?? 0
  );

  boss.pendingCardDraws = 0;

  return draws;
}
