
/**
 * Whimsy & Woe - Bear Class Abilities
 *
 * All Bear cards cost 1 energy.
 *
 * This module is independent of the combat system.
 * The combat system can call these functions later.
 */

// Helper functions

// Optional simulation telemetry; never changes combat state.
function recordSharedCombatMetric(target, metric, amount) {
  if (typeof CombatTelemetry === "undefined" ||
      !CombatTelemetry.isActive()) return;

  const side =
    typeof player !== "undefined" && target === player
      ? "player"
      : typeof enemy !== "undefined" && target === enemy
        ? "enemy"
        : null;

  if (side) CombatTelemetry.add(side + "." + metric, amount);
}

function dealBearDamage(target, amount) {
  const damage = Math.max(0, Math.floor(amount));
  const sanityBefore = target.sanity;

  // Armor absorbs damage before Sanity.
  const absorbed = Math.min(target.armor ?? 0, damage);

  target.armor = (target.armor ?? 0) - absorbed;
  target.sanity = Math.max(
    0,
    target.sanity - (damage - absorbed)
  );

  const sanityDamage = sanityBefore - target.sanity;

  recordSharedCombatMetric(target, "helperDamageAttempted", damage);
  recordSharedCombatMetric(target, "helperArmorAbsorbed", absorbed);
  recordSharedCombatMetric(target, "helperSanityDamage", sanityDamage);
  recordSharedCombatMetric(
    target, "helperOverkill",
    Math.max(0, damage - absorbed - sanityDamage)
  );

  return damage;
}

// Adventure effects for this character (player only), or none outside adventures.
function bearAdventureEffects(character) {
  return typeof getAdventureEffectsFor === "function"
    ? getAdventureEffectsFor(character)
    : [];
}

function gainBearArmor(player, amount) {
  // Armor generation modifies newly gained armor only, never existing armor.
  if (typeof applyAdventureAttribute === "function") {
    amount = applyAdventureAttribute(
      amount,
      "armorGeneration",
      bearAdventureEffects(player)
    );
  }
  // Boss debuffs (Ravaging Charge, Feral Resonance) weaken the next
  // Armor-generating effect once, then expire.
  if (amount > 0 && Number.isFinite(player.nextArmorMultiplier) &&
      player.nextArmorMultiplier !== 1) {
    const armorWithoutWeakening = amount;

    amount = Math.floor(amount * player.nextArmorMultiplier);

    recordSharedCombatMetric(
      player, "armorWeakeningConsumed", 1
    );

    recordSharedCombatMetric(
      player, "armorGenerationPrevented",
      Math.max(0, armorWithoutWeakening - amount)
    );

    player.nextArmorMultiplier = 1;
  }
  const armorBefore = player.armor ?? 0;

  player.armor = armorBefore + amount;

  recordSharedCombatMetric(
    player, "armorGenerated",
    Math.max(0, player.armor - armorBefore)
  );

  if (typeof emitAchievementEvent === "function") {
    emitAchievementEvent("armorGenerated", {
      actor: player,
      amount: Math.max(0, player.armor - armorBefore),
      total: player.armor
    });
  }
}

function healBear(player, amount) {
  // Healing effectiveness is applied before the maximum Sanity cap.
  if (typeof applyAdventureAttribute === "function") {
    amount = applyAdventureAttribute(
      amount,
      "healingEffectiveness",
      bearAdventureEffects(player)
    );
  }
  const healingRequested = Math.max(0, Math.floor(amount));
  const sanityBefore = player.sanity;

  // Boss healing restrictions (#41): Withering prevents healing entirely;
  // Bear healing reduction and one-shot reductions shrink it.
  if (player.withering) {
    recordSharedCombatMetric(
      player, "witheringHealingBlocked",
      Math.max(0, Math.floor(amount))
    );

    if (amount > 0) {
      recordSharedCombatMetric(
        player, "witheringHealingBlockEvents", 1
      );
    }

    amount = 0;
  } else {
    const healingBeforeReduction =
      Math.max(0, Math.floor(amount));

    amount *= player.healingReductionMultiplier ?? 1;

    const healingAfterPersistentReduction =
      Math.max(0, Math.floor(amount));

    amount *= player.nextHealingMultiplier ?? 1;

    const healingAfterSingleUseReduction =
      Math.max(0, Math.floor(amount));

    recordSharedCombatMetric(
      player, "persistentHealingReductionPrevented",
      Math.max(
        0,
        healingBeforeReduction -
        healingAfterPersistentReduction
      )
    );

    recordSharedCombatMetric(
      player, "singleUseHealingReductionPrevented",
      Math.max(
        0,
        healingAfterPersistentReduction -
        healingAfterSingleUseReduction
      )
    );

    if ((player.healingReductionMultiplier ?? 1) < 1 &&
        healingBeforeReduction > 0) {
      recordSharedCombatMetric(
        player, "persistentHealingReductionEvents", 1
      );
    }

    if ((player.nextHealingMultiplier ?? 1) < 1) {
      recordSharedCombatMetric(
        player, "singleUseHealingReductionConsumed", 1
      );
    }

    player.nextHealingMultiplier = 1;
  }
  amount = Math.max(0, Math.floor(amount));
  player.sanity = Math.min(
    player.maxSanity,
    player.sanity + amount
  );
  const actualHealing = player.sanity - sanityBefore;

  recordSharedCombatMetric(
    player, "healingRequested", healingRequested
  );
  recordSharedCombatMetric(
    player, "healingPrevented",
    Math.max(0, healingRequested - amount)
  );
  recordSharedCombatMetric(
    player, "healingAfterModifiers", amount
  );
  recordSharedCombatMetric(
    player, "healingReceived", actualHealing
  );
  recordSharedCombatMetric(
    player, "overhealing",
    Math.max(0, amount - actualHealing)
  );

  // Every healing effect is reported, even at full Sanity or when blocked,
  // so the combat engine can purify Spiky Beast Spikes.
  if (typeof onPlayerHealingEffect === "function") {
    onPlayerHealingEffect(player, amount);
  }
}

function applyBearBleed(target, amount) {
  target.bleed = (target.bleed ?? 0) + amount;

  recordSharedCombatMetric(target, "bleedApplied", amount);
}

// ordinaryPercentage lets callers (e.g. Owl Insight) contribute a percentage
// bonus to the same additive stage as Primal Fury and adventure damage.
function bearAttack(player, target, damage, ordinaryPercentage = 0,
                    percentageSource = null) {
  // 1. Every percentage modifier adds into one total.
  let percentage = Number.isFinite(ordinaryPercentage) ? ordinaryPercentage : 0;

  // Primal Fury strengthens the next 2 attacks (+50%).
  if (player.furyAttacks > 0) {
    percentage += 50;
    player.furyAttacks--;

    recordSharedCombatMetric(player, "furyAttacksUsed", 1);
    recordSharedCombatMetric(player, "furyPercentageApplied", 50);
  }

  let weakeningPercentage = 0;

  // Boss debuffs (Maddening Roar, Wing Gust, ...) weaken the next attack once.
  // 0.85 becomes -15% in the same total instead of a separate multiply.
  // Math.round only cleans decimal noise (0.85 - 1 = -0.15000000000000002).
  if (Number.isFinite(player.nextAttackMultiplier) &&
      player.nextAttackMultiplier !== 1) {
    const adjustment =
      Math.round((player.nextAttackMultiplier - 1) * 100);

    percentage += adjustment;

    if (adjustment < 0) {
      weakeningPercentage = -adjustment;

      recordSharedCombatMetric(
        player, "attackWeakeningConsumed", 1
      );

      recordSharedCombatMetric(
        player, "attackWeakeningPercentage",
        weakeningPercentage
      );
    }

    player.nextAttackMultiplier = 1;
  }

  // 2. Apply the total once and round down.
  let total;
  if (typeof applyAdditiveDamage === "function") {
    total = applyAdditiveDamage(damage, bearAdventureEffects(player), percentage);
  } else {
    total = Math.max(0, Math.floor(damage * (100 + percentage) / 100));
  }

  let damageWithoutWeakening = null;

  if (weakeningPercentage > 0 &&
      typeof CombatTelemetry !== "undefined" &&
      CombatTelemetry.isActive()) {

    const withoutWeakening =
      percentage + weakeningPercentage;

    damageWithoutWeakening =
      typeof applyAdditiveDamage === "function"
        ? applyAdditiveDamage(
            damage,
            bearAdventureEffects(player),
            withoutWeakening
          )
        : Math.max(
            0,
            Math.floor(
              damage * (100 + withoutWeakening) / 100
            )
          );
  }

  let damageWithoutInsight = null;

  if (percentageSource === "insight" &&
      ordinaryPercentage > 0 &&
      typeof CombatTelemetry !== "undefined" &&
      CombatTelemetry.isActive()) {

    const withoutInsight = percentage - ordinaryPercentage;

    damageWithoutInsight =
      typeof applyAdditiveDamage === "function"
        ? applyAdditiveDamage(
            damage, bearAdventureEffects(player), withoutInsight
          )
        : Math.max(
            0, Math.floor(damage * (100 + withoutInsight) / 100)
          );
  }

  // 3. Flat bonuses (Charge, Fierce Energy) are added after percentages.
  //    Heavy Energy's -3 is a negative flat change; damage never goes below 0.
  if (Number.isFinite(player.nextAttackBonus) && player.nextAttackBonus !== 0) {
    total = Math.max(0, total + player.nextAttackBonus);

    if (damageWithoutInsight !== null) {
      damageWithoutInsight = Math.max(
        0, damageWithoutInsight + player.nextAttackBonus
      );
    }

    if (damageWithoutWeakening !== null) {
      damageWithoutWeakening = Math.max(
        0,
        damageWithoutWeakening + player.nextAttackBonus
      );
    }

    player.nextAttackBonus = 0;
  }

  if (damageWithoutWeakening !== null) {
    recordSharedCombatMetric(
      player, "attackWeakeningPotentialDamageLost",
      Math.max(0, damageWithoutWeakening - total)
    );
  }

  if (damageWithoutInsight !== null) {
    const armor = target.armor ?? 0;
    const sanity = target.sanity;

    const potentialBonus = Math.max(
      0, total - damageWithoutInsight
    );

    const withInsight = Math.min(
      sanity, Math.max(0, total - armor)
    );

    const withoutInsight = Math.min(
      sanity, Math.max(0, damageWithoutInsight - armor)
    );

    recordSharedCombatMetric(
      player, "insightPotentialBonusDamage", potentialBonus
    );

    recordSharedCombatMetric(
      player, "insightHelperBonusSanityDamage",
      Math.max(0, withInsight - withoutInsight)
    );
  }

  return dealBearDamage(target, total);
}

// 1. Swipe
function bearSwipe(player, target) {
  return bearAttack(player, target, 8);
}

// 2. Bite
function bearBite(player, target) {
  return bearAttack(player, target, 12);
}

// 3. Thick Hide
function bearThickHide(player) {
  gainBearArmor(player, 8);
}

// 4. Roar
function bearRoar(player, target) {
  // -25% on the next attack; two Roars add up to -50% (never below 0).
  target.nextAttackMultiplier =
    Math.max(0, (target.nextAttackMultiplier ?? 1) - 0.25);
}

// 5. Claw
function bearClaw(player, target) {
  const damage = bearAttack(player, target, 6);
  applyBearBleed(target, 3);
  return damage;
}

// 6. Bear Hug
function bearHug(player, target) {
  const damage = bearAttack(player, target, 10);
  target.nextAttackReduction =
    (target.nextAttackReduction ?? 0) + 5;
  return damage;
}

// 7. Honey Feast
function bearHoneyFeast(player) {
  healBear(player, 8);
}

// 8. Charge
function bearCharge(player, target) {
  const damage = bearAttack(player, target, 12);
  player.nextAttackBonus =
    (player.nextAttackBonus ?? 0) + 5;
  return damage;
}

// 9. Maul
function bearMaul(player, target) {
  const bonus = (target.bleed ?? 0) > 0 ? 8 : 0;
  return bearAttack(player, target, 16 + bonus);
}

// 10. Lacerate
function bearLacerate(player, target) {
  const damage = bearAttack(player, target, 10);
  applyBearBleed(target, 6);
  return damage;
}

// 11. Primal Fury
function bearPrimalFury(player) {
  recordSharedCombatMetric(player, "furyActivations", 1);
  recordSharedCombatMetric(
    player, "furyChargesReplaced",
    player.furyAttacks ?? 0
  );
  player.furyAttacks = 2;
}

// 12. Winter Slumber
function bearWinterSlumber(player) {
  healBear(player, 20);
  gainBearArmor(player, 12);
  player.endCombatPhase = true;
}

// 13. Unbreakable
function bearUnbreakable(player) {
  recordSharedCombatMetric(player, "unbreakableActivations", 1);
  gainBearArmor(player, 25);
  player.damageReductionMultiplier = 0.75;
  player.damageReductionRounds = 1;
}

// 14. Counter Claw
function bearCounterClaw(player) {
  recordSharedCombatMetric(player, "counterClawArmed", 1);
  gainBearArmor(player, 12);
  player.counterDamage = 20;
  player.counterReady = true;
}

// 15. Crushing Claws
function bearCrushingClaws(player, target) {
  const damage = bearAttack(player, target, 35);

  // Trigger all remaining Bleed immediately.
  const bleed = target.bleed ?? 0;
  let bonusDamage = 0;

  for (let amount = bleed; amount > 0; amount--) {
    bonusDamage += amount;
  }

  const sanityBeforeBleed = target.sanity;
  const armorBeforeBleed = target.armor ?? 0;

  dealBearDamage(target, bonusDamage);
  target.bleed = 0;

  recordSharedCombatMetric(player, "crushingClawsActivations", 1);
  recordSharedCombatMetric(target, "immediateBleedStacksConsumed", bleed);
  recordSharedCombatMetric(target, "immediateBleedDamageAttempted", bonusDamage);
  recordSharedCombatMetric(
    target, "helperImmediateBleedSanityDamage",
    Math.max(0, sanityBeforeBleed - target.sanity)
  );
  recordSharedCombatMetric(
    target, "helperImmediateBleedArmorAbsorbed",
    Math.max(0, armorBeforeBleed - (target.armor ?? 0))
  );

  if (typeof emitAchievementEvent === "function") {
    emitAchievementEvent("bleedDamage", {
      actor: player,
      target,
      amount: Math.max(
        0, sanityBeforeBleed - target.sanity
      ),
      immediate: true
    });
  }

  return damage + bonusDamage;
}

// Export abilities for the class registry.
const BearAbilities = {
  swipe: bearSwipe,
  bite: bearBite,
  thickHide: bearThickHide,
  roar: bearRoar,
  claw: bearClaw,
  bearHug: bearHug,
  honeyFeast: bearHoneyFeast,
  charge: bearCharge,
  maul: bearMaul,
  lacerate: bearLacerate,
  primalFury: bearPrimalFury,
  winterSlumber: bearWinterSlumber,
  unbreakable: bearUnbreakable,
  counterClaw: bearCounterClaw,
  crushingClaws: bearCrushingClaws
};