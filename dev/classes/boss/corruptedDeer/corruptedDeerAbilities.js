
/** Whimsy & Woe - Corrupted Deer combat and Energy effects.
 *
 * The combat engine handles drawing, spending Energy,
 * attack restrictions, and turn/status timing.
 */


// ==================================================
// DAMAGE AND HEALING
// ==================================================

function corruptedDeerDealDamage(target, amount) {
  // Minion Incomplete Corruption scales once, before modifiers and armor.
  let damage = Math.max(0, Math.floor(amount * corruptedIncomingScale(target)));

  damage = Math.max(
    0,
    Math.floor(damage * (target.damageReductionMultiplier ?? 1))
  );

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


function corruptedDeerCombatDamage(boss, target, amount) {
  const bonus = boss.nextCombatDamageBonus ?? 0;

  recordSharedCombatMetric(
    boss, "deerDamageBonusConsumed", bonus
  );

  boss.nextCombatDamageBonus = 0;

  return corruptedDeerDealDamage(target, amount + bonus);
}


function corruptedDeerRestoreSanity(target, amount) {
  const previousSanity = target.sanity ?? 0;

  // Minion Incomplete Corruption scales healing once, before modifiers.
  const healing = Math.max(
    0,
    Math.floor(
      amount * corruptedHealingScale(target) *
      (target.healingReductionMultiplier ?? 1)
    )
  );

  target.sanity = Math.min(
    target.maxSanity ?? 400,
    previousSanity + healing
  );

  return target.sanity - previousSanity;
}


// ==================================================
// WITHERING
// ==================================================

function corruptedDeerApplyWithering(target) {
  recordSharedCombatMetric(
    target, "witheringApplications", 1
  );

  recordSharedCombatMetric(
    target,
    target.withering
      ? "witheringRefreshes"
      : "witheringActivations",
    1
  );

  target.withering = true;
  target.witheringTurns = 1;
}


function corruptedDeerRemoveWithering(target) {
  if (target.withering) {
    recordSharedCombatMetric(
      target, "witheringRemovals", 1
    );
  }

  target.withering = false;
  target.witheringTurns = 0;
}


// Call at the end of the affected character's
// next combat phase.
function resolveCorruptedWithering(target) {
  if (!target.withering) return;

  target.witheringTurns = Math.max(
    0,
    (target.witheringTurns ?? 1) - 1
  );

  if (target.witheringTurns === 0) {
    corruptedDeerRemoveWithering(target);
  }
}


// ==================================================
// CORRUPTED HEALING
// ==================================================

function corruptedDeerAttemptHealing(boss, target, amount) {

  // Self-healing is only possible with Withering.
  recordSharedCombatMetric(
    boss, "corruptedHealingAttempts", 1
  );

  recordSharedCombatMetric(
    boss, "corruptedHealingBaseAmount", amount
  );

  if (boss === target && boss.withering) {
    const restored = corruptedDeerRestoreSanity(boss, amount);

    recordSharedCombatMetric(
      boss, "corruptedSelfHealingAllowed", 1
    );

    recordSharedCombatMetric(
      boss, "corruptedSelfHealingReceived", restored
    );

    return restored;
  }

  const sanityBefore = target.sanity;
  const armorBefore = target.armor ?? 0;

  // Otherwise, healing damages its intended target.
  const damage = corruptedDeerDealDamage(target, amount);

  recordSharedCombatMetric(
    boss,
    boss === target
      ? "corruptedSelfHealingFailed"
      : "corruptedOffensiveHealing",
    1
  );

  recordSharedCombatMetric(
    target, "corruptedHealingDamageAttempted", damage
  );

  recordSharedCombatMetric(
    target, "corruptedHealingSanityDamage",
    Math.max(0, sanityBefore - target.sanity)
  );

  recordSharedCombatMetric(
    target, "corruptedHealingArmorAbsorbed",
    Math.max(0, armorBefore - (target.armor ?? 0))
  );

  return -damage;
}


// Determines whether ordinary healing is permitted.
// The combat engine must use this for player healing.
function corruptedDeerCanReceiveHealing(target) {
  return !target.withering;
}


// ==================================================
// COMMON COMBAT ABILITIES
// ==================================================

function corruptedDeerThornStrike(boss, target) {
  return corruptedDeerCombatDamage(boss, target, 12);
}


function corruptedDeerTwistedBlessing(boss, target) {
  return corruptedDeerCombatDamage(boss, target, 15);
}


function corruptedDeerWitheringTouch(boss, target) {
  const damage = corruptedDeerCombatDamage(boss, target, 8);

  corruptedDeerApplyWithering(target);

  return damage;
}


// ==================================================
// RARE COMBAT ABILITIES
// ==================================================

function corruptedDeerCorruptedRestoration(boss, target) {
  corruptedDeerAttemptHealing(boss, boss, 25);

  return 0;
}


function corruptedDeerHollowBlessing(boss, target) {
  const damage = corruptedDeerCombatDamage(boss, target, 20);

  corruptedDeerApplyWithering(boss);

  return damage;
}


function corruptedDeerBlightedAntlers(boss, target) {
  return corruptedDeerCombatDamage(boss, target, 25);
}


// ==================================================
// EPIC COMBAT ABILITIES
// ==================================================

function corruptedDeerDesecratedGrove(boss, target) {
  const damage = corruptedDeerCombatDamage(boss, target, 30);

  corruptedDeerApplyWithering(boss);
  corruptedDeerApplyWithering(target);

  return damage;
}


function corruptedDeerFalseSalvation(boss, target) {
  corruptedDeerAttemptHealing(boss, boss, 50);

  return 0;
}


// ==================================================
// LEGENDARY COMBAT ABILITIES
// ==================================================

function corruptedDeerNaturesBetrayal(boss, target) {
  const damage = corruptedDeerCombatDamage(boss, target, 45);

  corruptedDeerApplyWithering(target);

  return damage;
}


function corruptedDeerFinalBenediction(boss, target) {
  corruptedDeerAttemptHealing(boss, boss, 75);

  return 0;
}


// ==================================================
// COMBAT ABILITY REGISTRY
// ==================================================

const CorruptedDeerAbilities = {
  thornStrike: corruptedDeerThornStrike,
  twistedBlessing: corruptedDeerTwistedBlessing,
  witheringTouch: corruptedDeerWitheringTouch,

  corruptedRestoration: corruptedDeerCorruptedRestoration,
  hollowBlessing: corruptedDeerHollowBlessing,
  blightedAntlers: corruptedDeerBlightedAntlers,

  desecratedGrove: corruptedDeerDesecratedGrove,
  falseSalvation: corruptedDeerFalseSalvation,

  naturesBetrayal: corruptedDeerNaturesBetrayal,
  finalBenediction: corruptedDeerFinalBenediction
};


// ==================================================
// ENERGY CARD ABILITIES
// ==================================================

function corruptedDeerCorruptedEnergy(boss, target) {
  boss.energy = (boss.energy ?? 0) + 1;
}


function corruptedDeerTwistedEnergy(boss, target) {
  boss.energy = (boss.energy ?? 0) + 2;
}


function corruptedDeerDecayingSpirit(boss, target) {
  boss.energy = (boss.energy ?? 0) + 1;

  corruptedDeerAttemptHealing(boss, boss, 5);
}


function corruptedDeerHollowSpirit(boss, target) {
  boss.energy = (boss.energy ?? 0) + 1;

  boss.nextCombatDamageBonus =
    (boss.nextCombatDamageBonus ?? 0) + 5;

  recordSharedCombatMetric(
    boss, "deerDamageBonusGenerated", 5
  );
}


function corruptedDeerBlightedEssence(boss, target) {
  boss.energy = (boss.energy ?? 0) + 2;

  if (target.withering) {
    const sanityBefore = target.sanity;

    corruptedDeerDealDamage(target, 5);

    recordSharedCombatMetric(
      boss, "witheringEnergyTriggers", 1
    );

    recordSharedCombatMetric(
      target, "witheringEnergySanityDamage",
      Math.max(0, sanityBefore - target.sanity)
    );
  }
}


function corruptedDeerForsakenBlessing(boss, target) {
  boss.energy = (boss.energy ?? 0) + 3;

  corruptedDeerAttemptHealing(boss, boss, 15);
}


// ==================================================
// ENERGY ABILITY REGISTRY
// ==================================================

const CorruptedDeerEnergyAbilities = {
  corruptedEnergy: corruptedDeerCorruptedEnergy,
  twistedEnergy: corruptedDeerTwistedEnergy,
  decayingSpirit: corruptedDeerDecayingSpirit,
  hollowSpirit: corruptedDeerHollowSpirit,
  blightedEssence: corruptedDeerBlightedEssence,
  forsakenBlessing: corruptedDeerForsakenBlessing
};


// ==================================================
// END-OF-TURN CLEANUP
// ==================================================

function resetCorruptedDeerTurnEffects(boss) {
  recordSharedCombatMetric(
    boss, "deerDamageBonusExpired",
    boss.nextCombatDamageBonus ?? 0
  );

  boss.nextCombatDamageBonus = 0;
}


// ==================================================
// DEER TURN MANAGEMENT (#41)
// ==================================================

// Self-Withering applied during a Deer turn lasts until the end of the
// Deer's NEXT turn, so the following turn can use it to restore Sanity.
function beginCorruptedDeerTurn(boss) {
  boss.witheringActiveAtTurnStart = !!boss.withering;
}

function endCorruptedDeerTurn(boss) {
  if (boss.witheringActiveAtTurnStart) {
    resolveCorruptedWithering(boss);
  }
  boss.witheringActiveAtTurnStart = false;
  resetCorruptedDeerTurnEffects(boss);
}
