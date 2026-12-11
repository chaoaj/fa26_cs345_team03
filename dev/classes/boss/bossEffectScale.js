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
  return corruptedValidScale(target && target.incomingEffectScale);
}

// Scale for healing a minion restores to itself.
function corruptedHealingScale(boss) {
  return corruptedValidScale(boss && boss.effectScale);
}
