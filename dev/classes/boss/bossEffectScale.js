/** Whimsy & Woe - Incomplete Corruption scaling for path minions (#41).
 *
 * A path minion uses its boss's complete deck and handlers, but its effects
 * are weakened by Incomplete Corruption (25%, 50% or 75%, chosen once per
 * encounter). Direct damage, periodic damage and healing are scaled exactly
 * once, before ordinary modifiers and armor. Energy, costs, stack
 * application, durations, thresholds, armor, spikes and Flight are never
 * scaled.
 *
 * - The player facing a minion carries `incomingEffectScale` for the whole
 *   encounter, so every boss damage helper scales damage aimed at the player.
 * - The minion carries `effectScale`, used by boss self-healing helpers.
 * Bosses (and the player outside minion fights) have neither field, so the
 * scale is 1. Load before the boss ability files.
 */

function corruptedValidScale(value) {
  return Number.isFinite(value) && value >= 0 && value <= 1 ? value : 1;
}

// Scale for damage dealt TO `target` by the current enemy.
function corruptedIncomingScale(target) {
  const corruptionScale =
    corruptedValidScale(target && target.incomingEffectScale);

  const bossScale = target?.bossIncomingDamageScale;

  return corruptionScale * (
    Number.isFinite(bossScale) &&
    bossScale >= 0.1 && bossScale <= 10
      ? bossScale
      : 1
  );
}

// Scale for healing a minion restores to itself.
function corruptedHealingScale(boss) {
  return corruptedValidScale(boss && boss.effectScale);
}

// Percentage modifiers on one boss hit add together (#39 additive rule).
// Each argument is a multiplier such as 0.75 (-25%) or 1.2 (+20%); the
// result is 1 plus the sum of the changes, never below 0.
// Example: Exhaustion 0.5 and Unbreakable 0.75 -> -50% - 25% = 0.25.
function corruptedAdditiveScale(...multipliers) {
  let percentage = 0;
  for (const multiplier of multipliers) {
    if (Number.isFinite(multiplier)) {
      percentage += Math.round((multiplier - 1) * 10000) / 100;
    }
  }
  return Math.max(0, 1 + percentage / 100);
}
