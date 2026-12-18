/**
 * Whimsy & Woe - Combat Telemetry
 *
 * Optional, encounter-scoped statistical tracking.
 * Does not modify combat state or consume random numbers.
 */

const CombatTelemetry = (() => {
  let active = false;
  let counters = Object.create(null);
  let abilities = Object.create(null);

  function reset(enabled = true) {
    active = enabled;
    counters = Object.create(null);
    abilities = Object.create(null);
  }

  function add(metric, amount = 1) {
    if (!active) return;

    if (!Number.isFinite(amount)) {
      throw new Error("Invalid telemetry value: " + metric);
    }

    counters[metric] = (counters[metric] ?? 0) + amount;
  }

  function recordAbility(id, metrics = {}) {
    if (!active) return;

    const entry = abilities[id] ??= { uses: 0 };

    entry.uses++;

    for (const [metric, amount] of Object.entries(metrics)) {
      if (metric === "uses" || !Number.isFinite(amount)) {
        throw new Error("Invalid ability metric: " + metric);
      }

      entry[metric] = (entry[metric] ?? 0) + amount;
    }
  }

  function snapshot() {
    return {
      schemaVersion: 1,
      counters: { ...counters },
      abilities: Object.fromEntries(
        Object.entries(abilities).map(
          ([id, metrics]) => [id, { ...metrics }]
        )
      )
    };
  }

  return {
    reset,
    add,
    recordAbility,
    snapshot,
    isActive: () => active
  };
})();
