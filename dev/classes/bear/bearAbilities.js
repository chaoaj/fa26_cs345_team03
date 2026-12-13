
/**
 * Whimsy & Woe - Bear Class Abilities
 *
 * All Bear cards cost 1 energy.
 *
 * This module is independent of the combat system.
 * The combat system can call these functions later.
 */

// Helper functions

function dealBearDamage(target, amount) {
  const damage = Math.max(0, Math.floor(amount));

  // Armor absorbs damage before Sanity.
  const absorbed = Math.min(target.armor ?? 0, damage);

  target.armor = (target.armor ?? 0) - absorbed;
  target.sanity = Math.max(
    0,
    target.sanity - (damage - absorbed)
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
    amount = Math.floor(amount * player.nextArmorMultiplier);
    player.nextArmorMultiplier = 1;
  }
  const armorBefore = player.armor ?? 0;

  player.armor = armorBefore + amount;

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
  // Boss healing restrictions (#41): Withering prevents healing entirely;
  // Bear healing reduction and one-shot reductions shrink it.
  if (player.withering) {
    amount = 0;
  } else {
    amount *= player.healingReductionMultiplier ?? 1;
    amount *= player.nextHealingMultiplier ?? 1;
    player.nextHealingMultiplier = 1;
  }
  amount = Math.max(0, Math.floor(amount));
  player.sanity = Math.min(
    player.maxSanity,
    player.sanity + amount
  );
  // Every healing effect is reported, even at full Sanity or when blocked,
  // so the combat engine can purify Spiky Beast Spikes.
  if (typeof onPlayerHealingEffect === "function") {
    onPlayerHealingEffect(player, amount);
  }
}

function applyBearBleed(target, amount) {
  target.bleed = (target.bleed ?? 0) + amount;
}

// ordinaryPercentage lets callers (e.g. Owl Insight) contribute a percentage
// bonus to the same additive stage as Primal Fury and adventure damage.
function bearAttack(player, target, damage, ordinaryPercentage = 0) {
  // 1. Every percentage modifier adds into one total.
  let percentage = Number.isFinite(ordinaryPercentage) ? ordinaryPercentage : 0;

  // Primal Fury strengthens the next 2 attacks (+50%).
  if (player.furyAttacks > 0) {
    percentage += 50;
    player.furyAttacks--;
  }

  // Boss debuffs (Maddening Roar, Wing Gust, ...) weaken the next attack once.
  // 0.85 becomes -15% in the same total instead of a separate multiply.
  // Math.round only cleans decimal noise (0.85 - 1 = -0.15000000000000002).
  if (Number.isFinite(player.nextAttackMultiplier) &&
      player.nextAttackMultiplier !== 1) {
    percentage += Math.round((player.nextAttackMultiplier - 1) * 100);
    player.nextAttackMultiplier = 1;
  }

  // 2. Apply the total once and round down.
  let total;
  if (typeof applyAdditiveDamage === "function") {
    total = applyAdditiveDamage(damage, bearAdventureEffects(player), percentage);
  } else {
    total = Math.max(0, Math.floor(damage * (100 + percentage) / 100));
  }

  // 3. Flat bonuses (Charge, Fierce Energy) are added after percentages.
  //    Heavy Energy's -3 is a negative flat change; damage never goes below 0.
  if (Number.isFinite(player.nextAttackBonus) && player.nextAttackBonus !== 0) {
    total = Math.max(0, total + player.nextAttackBonus);
    player.nextAttackBonus = 0;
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
  gainBearArmor(player, 25);
  player.damageReductionMultiplier = 0.75;
  player.damageReductionRounds = 1;
}

// 14. Counter Claw
function bearCounterClaw(player) {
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

  dealBearDamage(target, bonusDamage);
  target.bleed = 0;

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