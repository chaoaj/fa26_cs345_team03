
/** Whimsy & Woe - Corrupted Spiky Beast combat and Energy effects.
 *
 * The combat engine handles drawing, spending Energy,
 * attack restrictions, and turn/status timing.
 */


// ==================================================
// DAMAGE AND CORRUPTION
// ==================================================

function getCorruptionDamageMultiplier(target) {
  const corruption = Math.max(0, target.corruption ?? 0);

  return 1 + corruption / 500;
}


function corruptedSpikyBeastDealDamage(target, amount) {
  // Minion Incomplete Corruption scales once, before modifiers and armor.
  let damage = Math.max(0, amount) * corruptedIncomingScale(target);

  damage *= corruptedAdditiveScale(
    getCorruptionDamageMultiplier(target),
    target.damageReductionMultiplier ?? 1
  );

  damage = Math.max(0, Math.floor(damage));

  if ((target.corruption ?? 0) > 0) {
    const withoutCorruption = Math.max(
      0,
      Math.floor(
        Math.max(0, amount) *
        corruptedIncomingScale(target) *
        corruptedAdditiveScale(
          1,
          target.damageReductionMultiplier ?? 1
        )
      )
    );

    recordSharedCombatMetric(
      target, "corruptionDamageEvaluations", 1
    );

    recordSharedCombatMetric(
      target, "corruptionPotentialBonusDamage",
      Math.max(0, damage - withoutCorruption)
    );
  }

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


// ==================================================
// NORMAL SPIKES
// ==================================================

function corruptedSpikyBeastGainSpikes(boss, amount) {
  const stacks = Math.max(0, Math.floor(amount));

  boss.spikes = (boss.spikes ?? 0) + stacks;

  boss.spikeAbsorptionRemaining =
    (boss.spikeAbsorptionRemaining ?? 0) + stacks;

  recordSharedCombatMetric(
    boss, "spikesGenerated", stacks
  );

  recordSharedCombatMetric(
    boss, "spikeGenerationEvents", 1
  );

  return stacks;
}


// Absorbs incoming damage without removing Spike stacks.
// Returns the damage that remains after absorption.
function corruptedSpikyBeastAbsorbDamage(boss, amount) {
  const damage = Math.max(0, Math.floor(amount));

  const absorbed = Math.min(
    Math.max(0, boss.spikeAbsorptionRemaining ?? 0),
    damage
  );

  boss.spikeAbsorptionRemaining = Math.max(
    0,
    (boss.spikeAbsorptionRemaining ?? 0) - absorbed
  );

  recordSharedCombatMetric(
    boss, "spikeIncomingDamage", damage
  );

  recordSharedCombatMetric(
    boss, "spikeDamageAbsorbed", absorbed
  );

  if (absorbed > 0) {
    recordSharedCombatMetric(
      boss, "spikeAbsorptionEvents", 1
    );
  }

  return damage - absorbed;
}


// Call at the beginning of each opposing combat turn.
function resetCorruptedSpikyBeastSpikes(boss) {
  const previous = boss.spikeAbsorptionRemaining ?? 0;

  boss.spikeAbsorptionRemaining = boss.spikes ?? 0;

  recordSharedCombatMetric(
    boss, "spikeAbsorptionRefreshed",
    Math.max(0, boss.spikeAbsorptionRemaining - previous)
  );

  recordSharedCombatMetric(
    boss, "spikeRefreshEvents", 1
  );
}


// ==================================================
// CORRUPTED SPIKES
// ==================================================

function corruptedSpikyBeastConvertSpikes(boss) {
  const converted = boss.spikes ?? 0;

  recordSharedCombatMetric(
    boss, "spikesConverted", converted
  );

  recordSharedCombatMetric(
    boss, "spikeCapacityLostToConversion",
    boss.spikeAbsorptionRemaining ?? 0
  );

  if (converted > 0) {
    recordSharedCombatMetric(
      boss, "spikeConversionEvents", 1
    );
  }

  boss.corruptedSpikes =
    (boss.corruptedSpikes ?? 0) + converted;

  boss.spikes = 0;
  boss.spikeAbsorptionRemaining = 0;

  return converted;
}


// Transfers all Corrupted Spikes to the attacker.
// The transferred Corruption is permanent.
function corruptedSpikyBeastTransferCorruption(boss, attacker) {
  const transferred = boss.corruptedSpikes ?? 0;

  recordSharedCombatMetric(
    boss, "corruptedSpikesTransferred", transferred
  );

  recordSharedCombatMetric(
    attacker, "corruptionReceived", transferred
  );

  if (transferred > 0) {
    recordSharedCombatMetric(
      boss, "corruptionTransferEvents", 1
    );
  }

  attacker.corruption =
    (attacker.corruption ?? 0) + transferred;

  boss.corruptedSpikes = 0;

  return transferred;
}


// ==================================================
// PURIFICATION
// ==================================================

// Call when a healing effect targets the opposing
// character, even if that character has full Sanity.
function corruptedSpikyBeastPurify(boss) {
  recordSharedCombatMetric(
    boss, "spikesPurified", boss.spikes ?? 0
  );

  recordSharedCombatMetric(
    boss, "corruptedSpikesPurified",
    boss.corruptedSpikes ?? 0
  );

  recordSharedCombatMetric(
    boss, "spikeCapacityLostToPurification",
    boss.spikeAbsorptionRemaining ?? 0
  );

  if ((boss.spikes ?? 0) + (boss.corruptedSpikes ?? 0) > 0) {
    recordSharedCombatMetric(
      boss, "spikePurificationEvents", 1
    );
  }

  const removed =
    (boss.spikes ?? 0) +
    (boss.corruptedSpikes ?? 0);

  boss.spikes = 0;
  boss.spikeAbsorptionRemaining = 0;
  boss.corruptedSpikes = 0;

  return removed;
}


// ==================================================
// INCOMING DIRECT ATTACKS
// ==================================================

// Processes Spike-related effects before the combat
// engine applies the remaining damage.
function corruptedSpikyBeastReceiveAttack(
  boss,
  attacker,
  amount
) {
  const damage = Math.max(0, Math.floor(amount));

  if (damage === 0) {
    return {
      remainingDamage: 0,
      absorbedDamage: 0,
      corruptionTransferred: 0
    };
  }

  const transferred =
    corruptedSpikyBeastTransferCorruption(boss, attacker);

  const remaining =
    corruptedSpikyBeastAbsorbDamage(boss, damage);

  return {
    remainingDamage: remaining,
    absorbedDamage: damage - remaining,
    corruptionTransferred: transferred
  };
}


// ==================================================
// COMMON COMBAT ABILITIES
// ==================================================

function corruptedSpikyBeastSpikeGrowth(boss, target) {
  corruptedSpikyBeastGainSpikes(boss, 15);

  return 0;
}


function corruptedSpikyBeastBarbedStrike(boss, target) {
  const damage =
    corruptedSpikyBeastDealDamage(target, 5);

  corruptedSpikyBeastGainSpikes(boss, 10);

  return damage;
}


function corruptedSpikyBeastJaggedClaw(boss, target) {
  return corruptedSpikyBeastDealDamage(target, 10);
}


// ==================================================
// RARE COMBAT ABILITIES
// ==================================================

function corruptedSpikyBeastHardenedCarapace(boss, target) {
  corruptedSpikyBeastGainSpikes(boss, 35);

  return 0;
}


function corruptedSpikyBeastPiercingCharge(boss, target) {
  const damage =
    corruptedSpikyBeastDealDamage(target, 12);

  corruptedSpikyBeastGainSpikes(boss, 15);

  return damage;
}


function corruptedSpikyBeastCorruptedCoating(boss, target) {
  corruptedSpikyBeastConvertSpikes(boss);

  return 0;
}


// ==================================================
// EPIC COMBAT ABILITIES
// ==================================================

function corruptedSpikyBeastJaggedAssault(boss, target) {
  const damage =
    corruptedSpikyBeastDealDamage(target, 20);

  corruptedSpikyBeastGainSpikes(boss, 20);

  return damage;
}


function corruptedSpikyBeastToxicCarapace(boss, target) {
  corruptedSpikyBeastGainSpikes(boss, 25);
  corruptedSpikyBeastConvertSpikes(boss);

  return 0;
}


// ==================================================
// LEGENDARY COMBAT ABILITIES
// ==================================================

function corruptedSpikyBeastCorruptedEvolution(boss, target) {
  corruptedSpikyBeastGainSpikes(boss, 50);
  corruptedSpikyBeastConvertSpikes(boss);

  return 0;
}


// ==================================================
// COMBAT ABILITY REGISTRY
// ==================================================

const CorruptedSpikyBeastAbilities = {
  spikeGrowth: corruptedSpikyBeastSpikeGrowth,
  barbedStrike: corruptedSpikyBeastBarbedStrike,
  jaggedClaw: corruptedSpikyBeastJaggedClaw,

  hardenedCarapace: corruptedSpikyBeastHardenedCarapace,
  piercingCharge: corruptedSpikyBeastPiercingCharge,
  corruptedCoating: corruptedSpikyBeastCorruptedCoating,

  jaggedAssault: corruptedSpikyBeastJaggedAssault,
  toxicCarapace: corruptedSpikyBeastToxicCarapace,

  corruptedEvolution: corruptedSpikyBeastCorruptedEvolution
};


// ==================================================
// ENERGY CARD ABILITIES
// ==================================================

function corruptedSpikyBeastCorruptedEnergy(boss, target) {
  boss.energy = (boss.energy ?? 0) + 1;
}


function corruptedSpikyBeastTwistedEnergy(boss, target) {
  boss.energy = (boss.energy ?? 0) + 2;
}


function corruptedSpikyBeastBarbedEnergy(boss, target) {
  boss.energy = (boss.energy ?? 0) + 1;

  corruptedSpikyBeastGainSpikes(boss, 5);
}


function corruptedSpikyBeastJaggedEnergy(boss, target) {
  boss.energy = (boss.energy ?? 0) + 1;

  corruptedSpikyBeastGainSpikes(boss, 10);
}


function corruptedSpikyBeastHardenedEssence(boss, target) {
  boss.energy = (boss.energy ?? 0) + 2;

  corruptedSpikyBeastGainSpikes(boss, 15);
}


function corruptedSpikyBeastPrimalCarapace(boss, target) {
  boss.energy = (boss.energy ?? 0) + 3;

  corruptedSpikyBeastGainSpikes(boss, 25);
}


// ==================================================
// ENERGY ABILITY REGISTRY
// ==================================================

const CorruptedSpikyBeastEnergyAbilities = {
  corruptedEnergy: corruptedSpikyBeastCorruptedEnergy,
  twistedEnergy: corruptedSpikyBeastTwistedEnergy,
  barbedEnergy: corruptedSpikyBeastBarbedEnergy,
  jaggedEnergy: corruptedSpikyBeastJaggedEnergy,
  hardenedEssence: corruptedSpikyBeastHardenedEssence,
  primalCarapace: corruptedSpikyBeastPrimalCarapace
};
