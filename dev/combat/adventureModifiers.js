const ADVENTURE_EFFECT_ATTRIBUTES = Object.freeze([
  "maximumSanity",
  "outgoingDamage",
  "healingEffectiveness",
  "armorGeneration"
]);

function getAdventureEffectTotals(effects) {
  const totals = {};
  for (const attribute of ADVENTURE_EFFECT_ATTRIBUTES) {
    totals[attribute] = 0;
  }

  if (!Array.isArray(effects)) return totals;
  for (const effect of effects) {
    if (effect &&
        Object.prototype.hasOwnProperty.call(totals, effect.attribute) &&
        Number.isFinite(effect.percentage)) {
      totals[effect.attribute] += effect.percentage;
    }
  }
  return totals;
}

function getAdventureMultiplier(attribute, effects) {
  const totals = getAdventureEffectTotals(effects);
  return 1 + (totals[attribute] || 0) / 100;
}

function applyAdventureAttribute(amount, attribute, effects) {
  if (!Number.isFinite(amount)) return amount;
  // Whole-number math, then round down (shared combat rounding rule).
  const total = getAdventureEffectTotals(effects)[attribute] || 0;
  return Math.max(0, Math.floor(amount * (100 + total) / 100));
}

// Single additive damage stage: every percentage modifier (ordinary combat
// bonuses and adventure outgoing damage) is summed, then applied once.
function applyAdditiveDamage(amount, effects, ordinaryPercentage = 0) {
  if (!Number.isFinite(amount)) return amount;
  const totals = getAdventureEffectTotals(effects);
  const combinedPercentage = (Number.isFinite(ordinaryPercentage)
    ? ordinaryPercentage
    : 0) + totals.outgoingDamage;
  return Math.max(0, Math.floor(amount * (100 + combinedPercentage) / 100));
}

// Adventure effects belong to the player only. Enemies (including path
// minions and bosses) never receive them, even if they share helpers.
function getAdventureEffectsFor(character) {
  if (typeof pathAdventureEffects === "undefined" ||
      !Array.isArray(pathAdventureEffects) ||
      typeof player === "undefined" ||
      !character ||
      character !== player) {
    return [];
  }
  return pathAdventureEffects;
}
