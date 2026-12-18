/** Whimsy & Woe - Wolf abilities. Uses existing Bear damage/heal helpers. */
function wolfGain(p,n) {
  p.packmateChance = (p.packmateChance ?? 0) + n;

  recordSharedCombatMetric(p, "packmateChanceGenerated", n);

  if (n > 0) {
    recordSharedCombatMetric(p, "packmateGenerationEvents", 1);
  }

  if (typeof emitAchievementEvent === "function") {
    emitAchievementEvent("packmateChanceChanged", {
      actor: p,
      total: p.packmateChance
    });
  }
}
function wolfCount(p,rng=Math.random) {
  const chance=p.packmateChance??0;
  const guaranteed = Math.floor(chance/100);
  const remainder = chance%100;

  const additional =
    remainder>0 && rng()<remainder/100 ? 1 : 0;

  const copies = guaranteed + additional;

  recordSharedCombatMetric(p, "packmateResolutionEvents", 1);
  recordSharedCombatMetric(p, "packmateChanceEvaluated", chance);
  recordSharedCombatMetric(p, "packmatesExpected", chance/100);
  recordSharedCombatMetric(p, "packmatesGuaranteed", guaranteed);
  recordSharedCombatMetric(p, "packmatesRandom", additional);
  recordSharedCombatMetric(p, "packmatesResolved", copies);

  if (remainder > 0) {
    recordSharedCombatMetric(p, "packmateRandomRolls", 1);
    recordSharedCombatMetric(
      p, "packmateRandomProbabilityTotal", remainder/100
    );
  }

  if (copies > 0) {
    recordSharedCombatMetric(p, "packmateSuccessfulEvents", 1);
  } else {
    recordSharedCombatMetric(p, "packmateZeroCopyEvents", 1);
  }

  return copies;
}
// Apply a resolved effect once, then repeat it without rechecking conditions.
function wolfResolve(p,t,chance,effect,rng=Math.random) {
  wolfGain(p,chance); const copies=wolfCount(p,rng);
  let damage=effect.damage??0;
  if(damage>0) { damage=bearAttack(p,t,damage); }
  if(effect.heal) healBear(p,effect.heal);
  if(effect.bleed) applyBearBleed(t,effect.bleed);
  let replicatedHealing = 0;

  recordSharedCombatMetric(
    p, "packmateEligibleAbilities", 1
  );

  for(let i=0;i<copies;i++) {
    const sanityBefore = p.sanity;

    if(damage>0) {
      const copyDamage = damage+(p.packmateDamage??0);

      const enemySanityBefore = t.sanity;
      const enemyArmorBefore = t.armor ?? 0;

      dealBearDamage(t,copyDamage);

      recordSharedCombatMetric(p, "packmateDamageCopies", 1);
      recordSharedCombatMetric(
        p, "packmateDamageAttempted", copyDamage
      );
      recordSharedCombatMetric(
        p, "packmateHelperSanityDamage",
        Math.max(0, enemySanityBefore-t.sanity)
      );
      recordSharedCombatMetric(
        p, "packmateArmorAbsorbed",
        Math.max(0, enemyArmorBefore-(t.armor??0))
      );
      recordSharedCombatMetric(
        p, "packmateFlatBonusApplied", p.packmateDamage??0
      );
    }
    if(effect.heal) {
      healBear(p,effect.heal);

      recordSharedCombatMetric(p, "packmateHealingCopies", 1);
      recordSharedCombatMetric(
        p, "packmateHealingRequested", effect.heal
      );
    }

    if(effect.bleed) {
      const bleedBefore = t.bleed ?? 0;

      applyBearBleed(t,effect.bleed);

      recordSharedCombatMetric(p, "packmateBleedCopies", 1);
      recordSharedCombatMetric(
        p, "packmateBleedApplied",
        Math.max(0, (t.bleed??0)-bleedBefore)
      );
    }

    replicatedHealing += Math.max(
      0, p.sanity - sanityBefore
    );
  }

  recordSharedCombatMetric(
    p, "packmateHealingReceived", replicatedHealing
  );

  if (
    copies > 0 &&
    typeof emitAchievementEvent === "function"
  ) {
    emitAchievementEvent("packmatesResolved", {
      actor: p,
      target: t,
      copies,
      healing: replicatedHealing,
      abilityType: "combat"
    });
  }
  return {packmates:copies,damage:damage+copies*(damage>0?damage+(p.packmateDamage??0):0)};
}
function wolfEndRound(p) {
  recordSharedCombatMetric(
    p, "packmateChanceReset", p.packmateChance??0
  );

  recordSharedCombatMetric(
    p, "packmateDamageReset", p.packmateDamage??0
  );

  recordSharedCombatMetric(p, "packmateRoundResets", 1);

  p.packmateChance=0; p.packmateDamage=0;
}

function wolfFangStrike(p,t,c={combo:0,overcharge:0}) {
  return wolfResolve(p,t,25,{damage:25},c?.rng ?? Math.random);
}

function wolfSwiftFang(p,t,c={combo:0,overcharge:0}) {
  return wolfResolve(p,t,50,{damage:20},c?.rng ?? Math.random);
}

function wolfPackFormation(p,t,c={combo:0,overcharge:0}) {
  wolfGain(p,50); p.packmateDamage=(p.packmateDamage??0)+5;

  recordSharedCombatMetric(p, "packmateDamageGenerated", 5);
  recordSharedCombatMetric(p, "packmateDamageFromCombat", 5);
}

function wolfSavageClaw(p,t,c={combo:0,overcharge:0}) {
  return wolfResolve(p,t,25,{damage:20,bleed:3},c?.rng ?? Math.random);
}

function wolfPackBond(p,t,c={combo:0,overcharge:0}) {
  return wolfResolve(p,t,25,{heal:10},c?.rng ?? Math.random);
}

function wolfRallyingHowl(p,t,c={combo:0,overcharge:0}) {
  wolfGain(p,75);
}

function wolfCoordinatedStrike(p,t,c={combo:0,overcharge:0}) {
  return wolfResolve(p,t,50,{damage:40},c?.rng ?? Math.random);
}

function wolfHuntingGrounds(p,t,c={combo:0,overcharge:0}) {
  return wolfResolve(p,t,0,{damage:50},c?.rng ?? Math.random);
}

function wolfFlankingAttack(p,t,c={combo:0,overcharge:0}) {
  return wolfResolve(p,t,100,{damage:30},c?.rng ?? Math.random);
}

function wolfPredatoryInstinct(p,t,c={combo:0,overcharge:0}) {
  return wolfResolve(p,t,25+(t.sanity<t.maxSanity/2?50:0),{damage:30},c?.rng ?? Math.random);
}

function wolfPackTactics(p,t,c={combo:0,overcharge:0}) {
  return wolfResolve(p,t,75,{damage:45},c?.rng ?? Math.random);
}

function wolfUnwaveringLoyalty(p,t,c={combo:0,overcharge:0}) {
  return wolfResolve(p,t,50,{heal:20},c?.rng ?? Math.random);
}

function wolfAlphasCommand(p,t,c={combo:0,overcharge:0}) {
  wolfGain(p,100); p.packmateDamage=(p.packmateDamage??0)+10;

  recordSharedCombatMetric(p, "packmateDamageGenerated", 10);
  recordSharedCombatMetric(p, "packmateDamageFromCombat", 10);
}

function wolfCallOfTheWild(p,t,c={combo:0,overcharge:0}) {
  wolfGain(p,200);
}

function wolfMoonlitHunt(p,t,c={combo:0,overcharge:0}) {
  return wolfResolve(p,t,100,{damage:75},c?.rng ?? Math.random);
}

const WolfAbilities = {
  fangStrike: wolfFangStrike,
  swiftFang: wolfSwiftFang,
  packFormation: wolfPackFormation,
  savageClaw: wolfSavageClaw,
  packBond: wolfPackBond,
  rallyingHowl: wolfRallyingHowl,
  coordinatedStrike: wolfCoordinatedStrike,
  huntingGrounds: wolfHuntingGrounds,
  flankingAttack: wolfFlankingAttack,
  predatoryInstinct: wolfPredatoryInstinct,
  packTactics: wolfPackTactics,
  unwaveringLoyalty: wolfUnwaveringLoyalty,
  alphasCommand: wolfAlphasCommand,
  callOfTheWild: wolfCallOfTheWild,
  moonlitHunt: wolfMoonlitHunt
};
