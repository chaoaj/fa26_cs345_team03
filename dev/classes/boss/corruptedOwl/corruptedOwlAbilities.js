/** Whimsy & Woe - Corrupted Owl combat and Energy effects.
 * Standalone effects; the future combat engine handles drawing,
 * spending Energy, the one-attack-per-turn restriction and status timing.
 */
function corruptedOwlGetExhaustion(boss) {
  return Math.max(0, (boss.exhaustion ?? 0) + (boss.temporaryExhaustion ?? 0));
}

function corruptedOwlDamageMultiplier(boss) {
  if (boss.ignoreExhaustion) return 1;
  return Math.max(0, 1 - corruptedOwlGetExhaustion(boss) / 100);
}

function corruptedOwlDealDamage(boss, target, amount, ignoreArmor = false) {
  // Minion Incomplete Corruption scales once, before modifiers and armor.
  let damage = Math.max(0, amount) * corruptedIncomingScale(target);
  damage *= corruptedAdditiveScale(
    corruptedOwlDamageMultiplier(boss),
    boss.nextAttackMultiplier ?? 1,
    target.damageReductionMultiplier ?? 1
  );
  damage = Math.max(0, Math.floor(damage));
  const absorbed = ignoreArmor ? 0 : Math.min(Math.max(0, target.armor ?? 0), damage);

  if (typeof recordSharedCombatMetric === "function") {
    const exhaustion = corruptedOwlGetExhaustion(boss);

    const damageWithoutExhaustion = Math.max(
      0,
      Math.floor(
        Math.max(0, amount) *
        corruptedIncomingScale(target) *
        corruptedAdditiveScale(
          1,
          boss.nextAttackMultiplier ?? 1,
          target.damageReductionMultiplier ?? 1
        )
      )
    );

    recordSharedCombatMetric(
      boss, "exhaustionDamageEvaluations", 1
    );

    recordSharedCombatMetric(
      boss, "exhaustionEvaluated", exhaustion
    );

    recordSharedCombatMetric(
      boss, "exhaustionDamageLost",
      Math.max(0, damageWithoutExhaustion - damage)
    );

    if (boss.ignoreExhaustion && exhaustion > 0) {
      recordSharedCombatMetric(
        boss, "exhaustionBypassAttacks", 1
      );
    }

    if (ignoreArmor) {
      recordSharedCombatMetric(boss, "piercingAttacks", 1);

      recordSharedCombatMetric(
        boss, "potentialArmorBypassed",
        Math.min(Math.max(0, target.armor ?? 0), damage)
      );
    }
  }
  target.armor = Math.max(0, (target.armor ?? 0) - absorbed);
  target.sanity = Math.max(0, (target.sanity ?? 0) - (damage - absorbed));
  boss.ignoreExhaustion = false;
  boss.nextAttackMultiplier = 1;
  return damage;
}

function corruptedOwlApplyExhaustion(boss, amount) {
  const before = boss.pendingExhaustion ?? 0;

  boss.pendingExhaustion = Math.max(0, boss.pendingExhaustion ?? 0) + Math.max(0, Math.floor(amount));

  if (typeof recordSharedCombatMetric === "function") {
    recordSharedCombatMetric(
      boss, "exhaustionGenerated",
      boss.pendingExhaustion - before
    );
  }
}

function corruptedOwlModifyTemporaryExhaustion(boss, amount) {
  boss.temporaryExhaustion = (boss.temporaryExhaustion ?? 0) + amount;

  if (typeof recordSharedCombatMetric === "function") {
    recordSharedCombatMetric(
      boss, "temporaryExhaustionAdded", Math.max(0, amount)
    );

    recordSharedCombatMetric(
      boss, "temporaryExhaustionReduced", Math.max(0, -amount)
    );
  }
}

function corruptedOwlGainEnergy(boss, amount) {
  const gained = Math.max(0, Math.floor(amount));
  boss.energy = Math.max(0, boss.energy ?? 0) + gained;
  return gained;
}

// COMBAT ABILITIES

function corruptedOwlShatteredFeathers(boss, target) {
  const damage = corruptedOwlDealDamage(boss, target, 15);

  corruptedOwlApplyExhaustion(boss, 10);

  return damage;
}

function corruptedOwlWingGust(boss, target) {
  const damage = corruptedOwlDealDamage(boss, target, 12);

  target.nextAttackMultiplier = (target.nextAttackMultiplier ?? 1) * 0.85;

  corruptedOwlApplyExhaustion(boss, 10);

  return damage;
}

function corruptedOwlJaggedTalons(boss, target) {
  const damage = corruptedOwlDealDamage(boss, target, 20);

  corruptedOwlApplyExhaustion(boss, 20);

  return damage;
}

function corruptedOwlRelentlessBarrage(boss, target) {
  const damage = corruptedOwlDealDamage(boss, target, 28);

  corruptedOwlApplyExhaustion(boss, 25);

  return damage;
}

function corruptedOwlPiercingFeathers(boss, target) {
  const damage = corruptedOwlDealDamage(boss, target, 22, true);

  corruptedOwlApplyExhaustion(boss, 25);

  return damage;
}

function corruptedOwlRecklessDescent(boss, target) {
  const damage = corruptedOwlDealDamage(boss, target, 35);

  corruptedOwlApplyExhaustion(boss, 35);

  return damage;
}

function corruptedOwlShatteredSky(boss, target) {
  const damage = corruptedOwlDealDamage(boss, target, 40);

  corruptedOwlApplyExhaustion(boss, 40);

  return damage;
}

function corruptedOwlFatalDescent(boss, target) {
  const damage = corruptedOwlDealDamage(boss, target, 45);

  corruptedOwlApplyExhaustion(boss, 50);

  return damage;
}

function corruptedOwlMidnightTerror(boss, target) {
  const damage = corruptedOwlDealDamage(boss, target, 35);

  target.nextAttackMultiplier = (target.nextAttackMultiplier ?? 1) * 0.60;

  corruptedOwlApplyExhaustion(boss, 40);

  return damage;
}

function corruptedOwlBlindFury(boss, target) {
  const damage = corruptedOwlDealDamage(boss, target, 55);

  corruptedOwlApplyExhaustion(boss, 60);

  return damage;
}

const CorruptedOwlAbilities = {
  shatteredFeathers: corruptedOwlShatteredFeathers,
  corruptedWingGust: corruptedOwlWingGust,
  jaggedTalons: corruptedOwlJaggedTalons,
  relentlessBarrage: corruptedOwlRelentlessBarrage,
  piercingFeathers: corruptedOwlPiercingFeathers,
  recklessDescent: corruptedOwlRecklessDescent,
  shatteredSky: corruptedOwlShatteredSky,
  fatalDescent: corruptedOwlFatalDescent,
  midnightTerror: corruptedOwlMidnightTerror,
  blindFury: corruptedOwlBlindFury
};

// ENERGY ABILITIES

function corruptedOwlCorruptedEnergy(boss) {
  return corruptedOwlGainEnergy(boss, 1);
}

function corruptedOwlRestfulEnergy(boss) {
  corruptedOwlModifyTemporaryExhaustion(boss, -5);

  return corruptedOwlGainEnergy(boss, 1);
}

function corruptedOwlFracturedEnergy(boss) {
  return corruptedOwlGainEnergy(boss, 2);
}

function corruptedOwlLingeringEnergy(boss) {
  boss.nextTurnEnergy = (boss.nextTurnEnergy ?? 0) + 1;

  return corruptedOwlGainEnergy(boss, 1);
}

function corruptedOwlFocusedRecovery(boss) {
  corruptedOwlModifyTemporaryExhaustion(boss, -10);

  return corruptedOwlGainEnergy(boss, 1);
}

function corruptedOwlRecklessEnergy(boss) {
  corruptedOwlModifyTemporaryExhaustion(boss, 20);

  return corruptedOwlGainEnergy(boss, 3);
}

function corruptedOwlMidnightRespite(boss) {
  corruptedOwlModifyTemporaryExhaustion(boss, -5);

  return corruptedOwlGainEnergy(boss, 2);
}

function corruptedOwlUnstablePower(boss) {
  corruptedOwlModifyTemporaryExhaustion(boss, 30);

  return corruptedOwlGainEnergy(boss, 4);
}

function corruptedOwlUnrestrainedPower(boss) {
  corruptedOwlModifyTemporaryExhaustion(boss, 40);

  return corruptedOwlGainEnergy(boss, 5);
}

function corruptedOwlMomentOfClarity(boss) {
  boss.ignoreExhaustion = true;

  return corruptedOwlGainEnergy(boss, 1);
}

const CorruptedOwlEnergyAbilities = {
  corruptedEnergy: corruptedOwlCorruptedEnergy,
  restfulEnergy: corruptedOwlRestfulEnergy,
  fracturedEnergy: corruptedOwlFracturedEnergy,
  lingeringEnergy: corruptedOwlLingeringEnergy,
  focusedRecovery: corruptedOwlFocusedRecovery,
  recklessEnergy: corruptedOwlRecklessEnergy,
  midnightRespite: corruptedOwlMidnightRespite,
  unstablePower: corruptedOwlUnstablePower,
  unrestrainedPower: corruptedOwlUnrestrainedPower,
  momentOfClarity: corruptedOwlMomentOfClarity
};

// TURN AND EXHAUSTION MANAGEMENT
function startCorruptedOwlTurn(boss) {
  boss.energy = Math.max(0, boss.nextTurnEnergy ?? 0);
  boss.nextTurnEnergy = 0;
  boss.attacksUsedThisTurn = 0;
  boss.temporaryExhaustion = 0;
  boss.ignoreExhaustion = false;
}

// Call once at the end of the Owl's round, even if no attack was played.
function resolveCorruptedOwlExhaustion(boss) {
  const recovery = CORRUPTED_OWL_CLASS.combatRules.exhaustionRecoveryPerRound;
  // Recover existing Exhaustion before adding newly generated Exhaustion.
  const exhaustionBefore = boss.exhaustion ?? 0;

  boss.exhaustion = Math.max(0, (boss.exhaustion ?? 0) - recovery);

  if (typeof recordSharedCombatMetric === "function") {
    recordSharedCombatMetric(
      boss, "exhaustionRecovered",
      exhaustionBefore - boss.exhaustion
    );

    recordSharedCombatMetric(
      boss, "exhaustionTransferred",
      Math.max(0, boss.pendingExhaustion ?? 0)
    );
  }
  boss.exhaustion += Math.max(0, boss.pendingExhaustion ?? 0);
  boss.pendingExhaustion = 0;
  boss.temporaryExhaustion = 0;
  boss.ignoreExhaustion = false;
  boss.energy = 0;
  return boss.exhaustion;
}
