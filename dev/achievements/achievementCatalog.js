/**
 * Whimsy & Woe
 * Sprint 5 - Central Achievement Catalog
 *
 * 44 card rewards + 9 adventure achievements.
 * Existing card achievement IDs are preserved.
 */

const AchievementCatalog = (() => {
  const entries = [];

  function add(classId, id, name, rewardId, type, metric,
               target, requirement, mode = "total") {
    entries.push(Object.freeze({
      classId,
      id,
      name,
      rewardId,
      type,
      metric,
      target,
      requirement,
      mode
    }));
  }

  // =====================================================
  // BEAR
  // =====================================================

  add("bear", "bear_steady_energy",
    "Steady Energy", "steadyEnergy", "energy",
    "armorGenerated", 100,
    "Generate 100 cumulative Armor.");

  add("bear", "bear_sturdy_energy",
    "Sturdy Energy", "sturdyEnergy", "energy",
    "lowSanityWins", 3,
    "Win 3 encounters below 50% Sanity.");

  add("bear", "bear_bleeding_energy",
    "Bleeding Energy", "bleedingEnergy", "energy",
    "bleedDamage", 50,
    "Deal 50 cumulative actual Bleed damage.");

  add("bear", "bear_fortified_energy",
    "Fortified Energy", "fortifiedEnergy", "energy",
    "peakArmor", 40,
    "Reach 40 Armor simultaneously.", "peak");

  add("bear", "bear_full_sanity_10",
    "Winter Slumber", "winterSlumber", "combat",
    "fullSanityWins", 5,
    "Win 5 encounters at full Sanity.");

  add("bear", "bear_bleed_150",
    "Lacerate", "lacerate", "combat",
    "bleedDamage", 150,
    "Deal 150 cumulative actual Bleed damage.");

  add("bear", "bear_armored_kills_25",
    "Counter Claw", "counterClaw", "combat",
    "armoredWins", 10,
    "Win 10 encounters with Armor remaining.");

  add("bear", "bear_iron_resolve",
    "Iron Resolve", "ironResolve", "energy",
    "counterpartWins", 1,
    "Defeat Corrupted Bear as Bear once.");

  add("bear", "bear_armor_500",
    "Unbreakable", "unbreakable", "combat",
    "armorGenerated", 500,
    "Generate 500 cumulative Armor.");

  add("bear", "bear_defeat_50",
    "Primal Fury", "primalFury", "combat",
    "counterpartWins", 2,
    "Defeat Corrupted Bear as Bear twice.");

  add("bear", "bear_bleed_boss",
    "Crushing Claws", "crushingClaws", "combat",
    "counterpartWins", 3,
    "Defeat Corrupted Bear as Bear three times.");

  // =====================================================
  // OWL
  // =====================================================

  add("owl", "owl_reserve_energy",
    "Reserve Energy", "reserveEnergy", "energy",
    "energyGenerated", 50,
    "Generate 50 cumulative Energy.");

  add("owl", "owl_heavy_energy",
    "Heavy Energy", "heavyEnergy", "energy",
    "heavyCombatCards", 10,
    "Play 10 combat cards costing at least 3 Energy.");

  add("owl", "owl_patient_energy",
    "Patient Energy", "patientEnergy", "energy",
    "peakInsight", 100,
    "Reach 100% Insight simultaneously.", "peak");

  add("owl", "owl_hunter_energy",
    "Hunter Energy", "hunterEnergy", "energy",
    "peakAttackDamage", 75,
    "Deal 75 damage in one attack.", "peak");

  add("owl", "owl_unlock_predatoryVision",
    "Predatory Vision", "predatoryVision", "combat",
    "insightGenerated", 300,
    "Generate 300 percentage points of cumulative Insight.");

  add("owl", "owl_unlock_heightenedSenses",
    "Heightened Senses", "heightenedSenses", "combat",
    "lowSanityWins", 3,
    "Win 3 encounters below 50% Sanity.");

  add("owl", "owl_unlock_calculatedAssault",
    "Calculated Assault", "calculatedAssault", "combat",
    "exactInsightConsumptions", 3,
    "Consume exactly 100% Insight on 3 attacks.");

  add("owl", "owl_unlock_fatalDescent",
    "Fatal Descent", "fatalDescent", "combat",
    "peakAttackDamage", 150,
    "Deal 150 damage in one attack.", "peak");

  add("owl", "owl_unlock_midnightHunt",
    "Midnight Hunt", "midnightHunt", "combat",
    "counterpartWins", 1,
    "Defeat Corrupted Owl as Owl once.");

  add("owl", "owl_ancient_instinct",
    "Ancient Instinct", "ancientInstinct", "energy",
    "counterpartWins", 2,
    "Defeat Corrupted Owl as Owl twice.");

  add("owl", "owl_unlock_perfectForesight",
    "Perfect Foresight", "perfectForesight", "combat",
    "counterpartWins", 3,
    "Defeat Corrupted Owl as Owl three times.");

  // =====================================================
  // RABBIT (internal class ID: bunny)
  // =====================================================

  add("bunny", "bunny_quick_energy",
    "Quick Energy", "quickEnergy", "energy",
    "cardsPlayed", 50,
    "Play 50 cumulative cards.");

  add("bunny", "bunny_venom_energy",
    "Venom Energy", "venomEnergy", "energy",
    "poisonApplied", 30,
    "Apply 30 cumulative Poison.");

  add("bunny", "bunny_toxic_surge",
    "Toxic Surge", "toxicSurge", "energy",
    "peakPoison", 15,
    "Reach 15 Poison on an enemy simultaneously.", "peak");

  add("bunny", "bunny_rapid_energy",
    "Rapid Energy", "rapidEnergy", "energy",
    "peakCardsPerTurn", 5,
    "Play 5 cards in one turn.", "peak");

  add("bunny", "bunny_unlock_rapidReflexes",
    "Rapid Reflexes", "rapidReflexes", "combat",
    "zeroCostCombatCards", 15,
    "Play 15 combat cards with zero effective cost.");

  add("bunny", "bunny_unlock_virulentStrike",
    "Virulent Strike", "virulentStrike", "combat",
    "poisonApplied", 100,
    "Apply 100 cumulative Poison.");

  add("bunny", "bunny_unlock_bloodRemedy",
    "Blood Remedy", "bloodRemedy", "combat",
    "lowSanityWins", 3,
    "Win 3 encounters below 50% Sanity.");

  add("bunny", "bunny_unlock_relentlessAssault",
    "Relentless Assault", "relentlessAssault", "combat",
    "peakCardsPerTurn", 7,
    "Play 7 cards in one turn.", "peak");

  add("bunny", "bunny_venomous_bloom",
    "Venomous Bloom", "venomousBloom", "energy",
    "counterpartWins", 1,
    "Defeat Corrupted Rabbit as Rabbit once.");

  add("bunny", "bunny_unlock_toxicOverload",
    "Toxic Overload", "toxicOverload", "combat",
    "counterpartWins", 2,
    "Defeat Corrupted Rabbit as Rabbit twice.");

  add("bunny", "bunny_unlock_venomExecution",
    "Venom Execution", "venomExecution", "combat",
    "counterpartWins", 3,
    "Defeat Corrupted Rabbit as Rabbit three times.");

  // =====================================================
  // WOLF
  // =====================================================

  add("wolf", "wolf_pack_instinct",
    "Pack Instinct", "packInstinct", "energy",
    "packmatesResolved", 10,
    "Resolve 10 cumulative Packmate replications.");

  add("wolf", "wolf_predatory_focus",
    "Predatory Focus", "predatoryFocus", "energy",
    "peakPackmateChance", 100,
    "Reach 100% Packmate chance.", "peak");

  add("wolf", "wolf_howling_momentum",
    "Howling Momentum", "howlingMomentum", "energy",
    "peakPackmatesPerTurn", 3,
    "Resolve 3 Packmate replications in one turn.", "peak");

  add("wolf", "wolf_unlock_predatoryInstinct",
    "Predatory Instinct", "predatoryInstinct", "combat",
    "packmatesResolved", 30,
    "Resolve 30 cumulative Packmate replications.");

  add("wolf", "wolf_unlock_packTactics",
    "Pack Tactics", "packTactics", "combat",
    "peakPackmateChance", 200,
    "Reach 200% Packmate chance.", "peak");

  add("wolf", "wolf_unlock_unwaveringLoyalty",
    "Unwavering Loyalty", "unwaveringLoyalty", "combat",
    "packmateHealing", 50,
    "Restore 50 actual Sanity through Packmates.");

  add("wolf", "wolf_unlock_alphasCommand",
    "Alpha's Command", "alphasCommand", "combat",
    "peakCopiesPerAbility", 2,
    "Replicate one combat ability twice.", "peak");

  add("wolf", "wolf_call_of_the_pack",
    "Call of the Pack", "callOfThePack", "energy",
    "territoryWins", 1,
    "Complete one territory as Wolf.");

  add("wolf", "wolf_unlock_callOfTheWild",
    "Call of the Wild", "callOfTheWild", "combat",
    "packmatesResolved", 100,
    "Resolve 100 cumulative Packmate replications.");

  add("wolf", "wolf_alphas_blessing",
    "Alpha's Blessing", "alphasBlessing", "energy",
    "counterpartWins", 1,
    "Defeat Corrupted Wolf as Wolf once.");

  add("wolf", "wolf_unlock_moonlitHunt",
    "Moonlit Hunt", "moonlitHunt", "combat",
    "counterpartWins", 2,
    "Defeat Corrupted Wolf as Wolf twice.");

  // =====================================================
  // ADVENTURE
  // =====================================================

  function adventure(id, name, bossIds, requirement) {
    entries.push(Object.freeze({
      id,
      classId: "adventure",
      name,
      legacyId: name,
      rewardId: null,
      type: "adventure",
      metric: "distinctBosses",
      target: bossIds.length,
      mode: "distinct",
      bossIds: Object.freeze([...bossIds]),
      requirement
    }));
  }

  const starting = [
    "corruptedBear",
    "corruptedOwl",
    "corruptedRabbit",
    "corruptedDeer"
  ];

  const preceding = [
    ...starting,
    "corruptedSpikyBeast",
    "corruptedBird"
  ];

  adventure("adventure_bear",
    "Breaking the Guardian", ["corruptedBear"],
    "Defeat Corrupted Bear.");

  adventure("adventure_owl",
    "Eyes in the Darkness", ["corruptedOwl"],
    "Defeat Corrupted Owl.");

  adventure("adventure_rabbit",
    "Beyond the Shadows", ["corruptedRabbit"],
    "Defeat Corrupted Rabbit.");

  adventure("adventure_deer",
    "Fallen Divinity", ["corruptedDeer"],
    "Defeat Corrupted Deer.");

  adventure("adventure_starting_four",
    "Woodland Protector", starting,
    "Defeat all four distinct starting bosses.");

  adventure("adventure_spiky",
    "Breaking the Carapace", ["corruptedSpikyBeast"],
    "Defeat Corrupted Spiky Beast.");

  adventure("adventure_bird",
    "Silencing the Song", ["corruptedBird"],
    "Defeat Corrupted Bird.");

  adventure("adventure_first_six",
    "Into the Darkness", preceding,
    "Defeat all six bosses preceding Corrupted Wolf.");

  adventure("adventure_wolf",
    "The Forest Reclaimed", ["corruptedWolf"],
    "Defeat Corrupted Wolf.");

  // =====================================================
  // PUBLIC API
  // =====================================================

  const all = Object.freeze([...entries]);

  const byId = new Map(
    all.map(entry => [entry.id, entry])
  );

  const byReward = new Map(
    all.filter(entry => entry.rewardId)
      .map(entry => [entry.rewardId, entry])
  );

  function get(id) {
    return byId.get(id) ||
      all.find(entry => entry.legacyId === id) ||
      null;
  }

  function getAll() {
    return [...all];
  }

  function getCategory(classId) {
    return all.filter(entry => entry.classId === classId);
  }

  function getReward(cardId) {
    return byReward.get(cardId) || null;
  }

  function isCompleted(profile, id) {
    const entry = get(id);

    if (!entry || !Array.isArray(profile?.achievements)) {
      return false;
    }

    return profile.achievements.includes(entry.id) ||
      Boolean(
        entry.legacyId &&
        profile.achievements.includes(entry.legacyId)
      );
  }

  return Object.freeze({
    get,
    getAll,
    getCategory,
    getReward,
    isCompleted
  });
})();
