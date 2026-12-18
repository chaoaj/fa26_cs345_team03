
/** Whimsy & Woe - Corrupted Rabbit combat and Energy effects.
 *
 * The combat engine handles drawing, spending Energy,
 * attack restrictions, and turn/status timing.
 */


// ==================================================
// DAMAGE
// ==================================================

function corruptedRabbitDealDamage(target, amount) {
  // Minion Incomplete Corruption scales once, before modifiers and armor.
  // Leech healing uses the actual (already scaled) damage and is not
  // scaled a second time.
  let damage = Math.max(0, amount) * corruptedIncomingScale(target);

  damage *= corruptedAdditiveScale(
    1 + Math.max(0, target.corruption ?? 0) / 500,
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

  return damage;
}


// ==================================================
// LEECHING POISON APPLICATION
// ==================================================

function corruptedRabbitApplyPoison(target, amount) {
  const stacks = Math.max(0, Math.floor(amount));

  target.leechingPoison =
    (target.leechingPoison ?? 0) + stacks;

  recordSharedCombatMetric(
    target, "leechingPoisonApplied", stacks
  );

  if (stacks > 0) {
    recordSharedCombatMetric(
      target, "leechingPoisonApplications", 1
    );
  }

  return stacks;
}


// Applies Poison from a combat card and consumes
// any additional Poison granted by Energy cards.
function corruptedRabbitApplyCombatPoison(
  boss,
  target,
  amount
) {
  const bonus = boss.nextCombatPoisonBonus ?? 0;

  recordSharedCombatMetric(
    boss, "leechingPoisonBonusConsumed", bonus
  );

  boss.nextCombatPoisonBonus = 0;

  return corruptedRabbitApplyPoison(
    target,
    amount + bonus
  );
}


// ==================================================
// LEECHING POISON HEALING
// ==================================================

function corruptedRabbitRestoreSanity(boss, amount) {

  // Supports inherited healing restrictions
  // when used by the Corrupted Wolf.
  recordSharedCombatMetric(
    boss, "leechHealingRequested",
    Math.max(0, amount)
  );

  if (boss.greed || boss.withering) {
    recordSharedCombatMetric(
      boss, "leechHealingBlocked",
      Math.max(0, amount)
    );

    return 0;
  }

  const previousSanity = boss.sanity ?? 0;
  const maxSanity = boss.maxSanity ?? 600;

  let healing = Math.max(0, amount);

  healing *= boss.healingReductionMultiplier ?? 1;
  healing = Math.max(0, Math.floor(healing));

  boss.sanity = Math.min(
    maxSanity,
    previousSanity + healing
  );

  const actualHealing = boss.sanity - previousSanity;

  recordSharedCombatMetric(
    boss, "leechHealingReductionPrevented",
    Math.max(0, amount - healing)
  );

  recordSharedCombatMetric(
    boss, "leechHealingReceived", actualHealing
  );

  recordSharedCombatMetric(
    boss, "leechOverhealing",
    Math.max(0, healing - actualHealing)
  );

  return actualHealing;
}


// ==================================================
// LEECHING POISON RESOLUTION
// ==================================================

// Call once per round at the appropriate status
// damage phase.
//
// The source heals based on actual Sanity lost,
// not the original number of Poison stacks.
function resolveCorruptedLeechingPoison(boss, target) {
  const stacks = Math.max(
    0,
    Math.floor(target.leechingPoison ?? 0)
  );

  if (stacks === 0) {
    return {
      damage: 0,
      healing: 0,
      remainingPoison: 0
    };
  }

  const previousSanity = target.sanity ?? 0;
  const previousArmor = target.armor ?? 0;

  const attemptedDamage =
    corruptedRabbitDealDamage(target, stacks);

  const actualDamage = Math.max(
    0,
    previousSanity - target.sanity
  );

  const healing = corruptedRabbitRestoreSanity(
    boss,
    actualDamage
  );

  // Poison always loses half its stacks after ticking.
  target.leechingPoison = Math.floor(stacks / 2);

  recordSharedCombatMetric(
    target, "leechingPoisonTicks", 1
  );

  recordSharedCombatMetric(
    target, "leechingPoisonBaseDamage", stacks
  );

  recordSharedCombatMetric(
    target, "leechingPoisonAttemptedDamage",
    attemptedDamage
  );

  recordSharedCombatMetric(
    target, "leechingPoisonSanityDamage",
    actualDamage
  );

  recordSharedCombatMetric(
    target, "leechingPoisonArmorAbsorbed",
    Math.max(0, previousArmor - (target.armor ?? 0))
  );

  recordSharedCombatMetric(
    target, "leechingPoisonStacksDecayed",
    stacks - target.leechingPoison
  );

  if (target.leechingPoison === 0) {
    recordSharedCombatMetric(
      target, "leechingPoisonExpirations", 1
    );
  }

  return {
    damage: actualDamage,
    healing: healing,
    remainingPoison: target.leechingPoison
  };
}


// ==================================================
// COMMON COMBAT ABILITIES
// ==================================================

function corruptedRabbitVenomousScratch(boss, target) {
  const damage = corruptedRabbitDealDamage(target, 2);

  corruptedRabbitApplyCombatPoison(boss, target, 3);

  return damage;
}


function corruptedRabbitToxicBite(boss, target) {
  corruptedRabbitApplyCombatPoison(boss, target, 5);

  return 0;
}


function corruptedRabbitCreepingInfection(boss, target) {
  corruptedRabbitApplyCombatPoison(boss, target, 4);

  return 0;
}


// ==================================================
// RARE COMBAT ABILITIES
// ==================================================

function corruptedRabbitInfectiousWound(boss, target) {
  corruptedRabbitApplyCombatPoison(boss, target, 8);

  return 0;
}


function corruptedRabbitParasiticFang(boss, target) {
  const damage = corruptedRabbitDealDamage(target, 3);

  corruptedRabbitApplyCombatPoison(boss, target, 6);

  return damage;
}


function corruptedRabbitToxicInfestation(boss, target) {
  corruptedRabbitApplyCombatPoison(boss, target, 9);

  return 0;
}


// ==================================================
// EPIC COMBAT ABILITIES
// ==================================================

function corruptedRabbitFesteringInfection(boss, target) {
  corruptedRabbitApplyCombatPoison(boss, target, 12);

  return 0;
}


function corruptedRabbitParasiticBloom(boss, target) {
  corruptedRabbitApplyCombatPoison(boss, target, 15);

  return 0;
}


// ==================================================
// LEGENDARY COMBAT ABILITIES
// ==================================================

function corruptedRabbitCorruptedVenom(boss, target) {
  corruptedRabbitApplyCombatPoison(boss, target, 20);

  return 0;
}


// ==================================================
// COMBAT ABILITY REGISTRY
// ==================================================

const CorruptedRabbitAbilities = {
  venomousScratch: corruptedRabbitVenomousScratch,
  toxicBite: corruptedRabbitToxicBite,
  creepingInfection: corruptedRabbitCreepingInfection,

  infectiousWound: corruptedRabbitInfectiousWound,
  parasiticFang: corruptedRabbitParasiticFang,
  toxicInfestation: corruptedRabbitToxicInfestation,

  festeringInfection: corruptedRabbitFesteringInfection,
  parasiticBloom: corruptedRabbitParasiticBloom,

  corruptedVenom: corruptedRabbitCorruptedVenom
};


// ==================================================
// ENERGY CARD ABILITIES
// ==================================================

function corruptedRabbitCorruptedEnergy(boss, target) {
  boss.energy = (boss.energy ?? 0) + 1;
}


function corruptedRabbitTwistedEnergy(boss, target) {
  boss.energy = (boss.energy ?? 0) + 2;
}


function corruptedRabbitInfectiousEnergy(boss, target) {
  boss.energy = (boss.energy ?? 0) + 1;

  corruptedRabbitApplyPoison(target, 1);
}


function corruptedRabbitParasiticEnergy(boss, target) {
  boss.energy = (boss.energy ?? 0) + 1;

  boss.nextCombatPoisonBonus =
    (boss.nextCombatPoisonBonus ?? 0) + 2;

  recordSharedCombatMetric(
    boss, "leechingPoisonBonusGenerated", 2
  );
}


function corruptedRabbitFesteringEssence(boss, target) {
  boss.energy = (boss.energy ?? 0) + 2;

  corruptedRabbitApplyPoison(target, 3);
}


function corruptedRabbitRavenousEssence(boss, target) {
  boss.energy = (boss.energy ?? 0) + 3;

  boss.nextCombatPoisonBonus =
    (boss.nextCombatPoisonBonus ?? 0) + 5;

  recordSharedCombatMetric(
    boss, "leechingPoisonBonusGenerated", 5
  );
}


// ==================================================
// ENERGY ABILITY REGISTRY
// ==================================================

const CorruptedRabbitEnergyAbilities = {
  corruptedEnergy: corruptedRabbitCorruptedEnergy,
  twistedEnergy: corruptedRabbitTwistedEnergy,
  infectiousEnergy: corruptedRabbitInfectiousEnergy,
  parasiticEnergy: corruptedRabbitParasiticEnergy,
  festeringEssence: corruptedRabbitFesteringEssence,
  ravenousEssence: corruptedRabbitRavenousEssence
};


// ==================================================
// END-OF-TURN CLEANUP
// ==================================================

function resetCorruptedRabbitTurnEffects(boss) {
  recordSharedCombatMetric(
    boss, "leechingPoisonBonusExpired",
    boss.nextCombatPoisonBonus ?? 0
  );

  boss.nextCombatPoisonBonus = 0;
}
