
/** Whimsy & Woe - Corrupted Bird combat and Energy effects.
 *
 * The combat engine handles drawing, spending Energy,
 * attack restrictions, and turn/status timing.
 */


// ==================================================
// DAMAGE
// ==================================================

function corruptedBirdDealDamage(target, amount) {
  // Minion Incomplete Corruption scales once, before modifiers and armor.
  let damage = Math.max(0, amount) * corruptedIncomingScale(target);

  damage *= 1 + Math.max(0, target.corruption ?? 0) / 500;
  damage *= target.damageReductionMultiplier ?? 1;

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


function corruptedBirdCombatDamage(boss, target, amount) {
  const bonus = boss.nextCombatDamageBonus ?? 0;

  recordSharedCombatMetric(
    boss, "birdDamageBonusConsumed", bonus
  );

  boss.nextCombatDamageBonus = 0;

  return corruptedBirdDealDamage(
    target,
    amount + bonus
  );
}


// ==================================================
// FLIGHT
// ==================================================

function corruptedBirdActivateFlight(boss) {
  if (boss.greed) {
    recordSharedCombatMetric(
      boss, "flightBlockedByGreed", 1
    );

    return false;
  }

  recordSharedCombatMetric(
    boss,
    boss.flight ? "flightRefreshes" : "flightActivations",
    1
  );

  boss.flight = true;
  boss.flightTurns = 1;

  return true;
}


function corruptedBirdRemoveFlight(boss) {
  if (boss.flight) {
    recordSharedCombatMetric(
      boss, "flightRemovals", 1
    );
  }

  boss.flight = false;
  boss.flightTurns = 0;
}


// Determines whether direct attacks can hit.
function corruptedBirdCanReceiveDirectAttack(boss) {
  return !boss.flight;
}


// Call at the end of the opposing player's turn.
function resolveCorruptedBirdFlight(boss) {
  if (!boss.flight) return;

  boss.flightTurns = Math.max(
    0,
    (boss.flightTurns ?? 1) - 1
  );

  if (boss.flightTurns === 0) {
    corruptedBirdRemoveFlight(boss);
  }
}


// ==================================================
// GREED
// ==================================================

function corruptedBirdApplyGreed(boss) {
  recordSharedCombatMetric(
    boss,
    boss.greed ? "greedRefreshes" : "greedActivations",
    1
  );

  boss.greed = true;
  boss.greedTurns = 1;
}


function corruptedBirdRemoveGreed(boss) {
  if (boss.greed) {
    recordSharedCombatMetric(
      boss, "greedRemovals", 1
    );
  }

  boss.greed = false;
  boss.greedTurns = 0;
}


function corruptedBirdCanHeal(boss) {
  return !boss.greed && !boss.withering;
}


// Call after the boss completes the turn during
// which Greed was already active at its beginning.
function resolveCorruptedBirdGreed(boss) {
  if (!boss.greed) return;

  boss.greedTurns = Math.max(
    0,
    (boss.greedTurns ?? 1) - 1
  );

  if (boss.greedTurns === 0) {
    corruptedBirdRemoveGreed(boss);
  }
}


// ==================================================
// HEALING AND FLIGHT
// ==================================================

function corruptedBirdHealAndFly(boss, amount) {

  recordSharedCombatMetric(
    boss, "birdHealingAttempts", 1
  );

  // Greed prevents both healing and Flight.
  if (boss.greed) {
    recordSharedCombatMetric(
      boss, "birdHealingBlockedByGreed", 1
    );

    recordSharedCombatMetric(
      boss, "flightBlockedByGreed", 1
    );

    recordSharedCombatMetric(
      boss, "birdBaseHealingBlockedByGreed",
      Math.max(0, amount)
    );

    return 0;
  }

  const bonus = boss.nextCombatHealingBonus ?? 0;

  recordSharedCombatMetric(
    boss, "birdHealingBonusConsumed", bonus
  );

  boss.nextCombatHealingBonus = 0;

  const previousSanity = boss.sanity ?? 0;
  const maxSanity = boss.maxSanity ?? 250;

  // Minion Incomplete Corruption scales healing once, before modifiers.
  let healing = Math.max(0, amount + bonus) * corruptedHealingScale(boss);

  healing *= boss.healingReductionMultiplier ?? 1;
  healing = Math.max(0, Math.floor(healing));

  recordSharedCombatMetric(
    boss, "birdHealingRequested", healing
  );

  // Withering prevents ordinary healing.
  if (!corruptedBirdCanHeal(boss)) {
    recordSharedCombatMetric(
      boss, "birdHealingBlockedByWithering", healing
    );

    healing = 0;
  }

  boss.sanity = Math.min(
    maxSanity,
    previousSanity + healing
  );

  const actualHealing = boss.sanity - previousSanity;

  recordSharedCombatMetric(
    boss, "birdHealingReceived", actualHealing
  );

  recordSharedCombatMetric(
    boss, "birdOverhealing",
    Math.max(0, healing - actualHealing)
  );

  corruptedBirdActivateFlight(boss);

  // Greed is determined AFTER healing.
  if (boss.sanity > maxSanity * 0.5) {
    corruptedBirdApplyGreed(boss);
  }

  return boss.sanity - previousSanity;
}


// ==================================================
// COMMON COMBAT ABILITIES
// ==================================================

function corruptedBirdRapidPeck(boss, target) {
  return corruptedBirdCombatDamage(boss, target, 5);
}


function corruptedBirdSwiftTalons(boss, target) {
  return corruptedBirdCombatDamage(boss, target, 8);
}


function corruptedBirdRestfulFlight(boss, target) {
  corruptedBirdHealAndFly(boss, 5);

  return 0;
}


// ==================================================
// RARE COMBAT ABILITIES
// ==================================================

function corruptedBirdSwoopingStrike(boss, target) {
  return corruptedBirdCombatDamage(boss, target, 12);
}


function corruptedBirdSoaringRecovery(boss, target) {
  corruptedBirdHealAndFly(boss, 10);

  return 0;
}


function corruptedBirdRetaliatingTalons(boss, target) {
  return corruptedBirdCombatDamage(boss, target, 14);
}


// ==================================================
// EPIC COMBAT ABILITIES
// ==================================================

function corruptedBirdDivingAssault(boss, target) {
  return corruptedBirdCombatDamage(boss, target, 18);
}


function corruptedBirdPeacefulSkies(boss, target) {
  corruptedBirdHealAndFly(boss, 20);

  return 0;
}


// ==================================================
// LEGENDARY COMBAT ABILITIES
// ==================================================

function corruptedBirdDesperateEscape(boss, target) {
  corruptedBirdHealAndFly(boss, 35);

  return 0;
}


// ==================================================
// COMBAT ABILITY REGISTRY
// ==================================================

const CorruptedBirdAbilities = {
  rapidPeck: corruptedBirdRapidPeck,
  swiftTalons: corruptedBirdSwiftTalons,
  restfulFlight: corruptedBirdRestfulFlight,

  swoopingStrike: corruptedBirdSwoopingStrike,
  soaringRecovery: corruptedBirdSoaringRecovery,
  retaliatingTalons: corruptedBirdRetaliatingTalons,

  divingAssault: corruptedBirdDivingAssault,
  peacefulSkies: corruptedBirdPeacefulSkies,

  desperateEscape: corruptedBirdDesperateEscape
};


// ==================================================
// ENERGY CARD ABILITIES
// ==================================================

function corruptedBirdCorruptedEnergy(boss, target) {
  boss.energy = (boss.energy ?? 0) + 1;
}


function corruptedBirdTwistedEnergy(boss, target) {
  boss.energy = (boss.energy ?? 0) + 2;
}


function corruptedBirdFeatheredEnergy(boss, target) {
  boss.energy = (boss.energy ?? 0) + 1;

  boss.nextCombatDamageBonus =
    (boss.nextCombatDamageBonus ?? 0) + 2;

  recordSharedCombatMetric(
    boss, "birdDamageBonusGenerated", 2
  );
}


function corruptedBirdSwiftEnergy(boss, target) {
  boss.energy = (boss.energy ?? 0) + 1;

  boss.nextCombatDamageBonus =
    (boss.nextCombatDamageBonus ?? 0) + 4;

  recordSharedCombatMetric(
    boss, "birdDamageBonusGenerated", 4
  );
}


function corruptedBirdSoaringEssence(boss, target) {
  boss.energy = (boss.energy ?? 0) + 2;

  boss.nextCombatHealingBonus =
    (boss.nextCombatHealingBonus ?? 0) + 5;

  recordSharedCombatMetric(
    boss, "birdHealingBonusGenerated", 5
  );
}


function corruptedBirdWindborneSpirit(boss, target) {
  boss.energy = (boss.energy ?? 0) + 3;

  boss.nextCombatHealingBonus =
    (boss.nextCombatHealingBonus ?? 0) + 10;

  recordSharedCombatMetric(
    boss, "birdHealingBonusGenerated", 10
  );
}


// ==================================================
// ENERGY ABILITY REGISTRY
// ==================================================

const CorruptedBirdEnergyAbilities = {
  corruptedEnergy: corruptedBirdCorruptedEnergy,
  twistedEnergy: corruptedBirdTwistedEnergy,
  featheredEnergy: corruptedBirdFeatheredEnergy,
  swiftEnergy: corruptedBirdSwiftEnergy,
  soaringEssence: corruptedBirdSoaringEssence,
  windborneSpirit: corruptedBirdWindborneSpirit
};


// ==================================================
// END-OF-TURN CLEANUP
// ==================================================

function resetCorruptedBirdTurnEffects(boss) {
  recordSharedCombatMetric(
    boss, "birdDamageBonusExpired",
    boss.nextCombatDamageBonus ?? 0
  );

  recordSharedCombatMetric(
    boss, "birdHealingBonusExpired",
    boss.nextCombatHealingBonus ?? 0
  );

  boss.nextCombatDamageBonus = 0;
  boss.nextCombatHealingBonus = 0;
}


// Call at the beginning of the boss's turn.
function beginCorruptedBirdTurn(boss) {
  boss.greedActiveAtTurnStart = !!boss.greed;
}


// Call at the end of the boss's turn.
function endCorruptedBirdTurn(boss) {

  // Only expire Greed if it was already active
  // before this turn began.
  if (boss.greedActiveAtTurnStart) {
    resolveCorruptedBirdGreed(boss);
  }

  boss.greedActiveAtTurnStart = false;

  resetCorruptedBirdTurnEffects(boss);
}
