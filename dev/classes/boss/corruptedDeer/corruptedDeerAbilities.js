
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
  target.withering = true;
  target.witheringTurns = 1;
}


function corruptedDeerRemoveWithering(target) {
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
  if (boss === target && boss.withering) {
    return corruptedDeerRestoreSanity(boss, amount);
  }

  // Otherwise, healing damages its intended target.
  return -corruptedDeerDealDamage(target, amount);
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
}


function corruptedDeerBlightedEssence(boss, target) {
  boss.energy = (boss.energy ?? 0) + 2;

  if (target.withering) {
    corruptedDeerDealDamage(target, 5);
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
