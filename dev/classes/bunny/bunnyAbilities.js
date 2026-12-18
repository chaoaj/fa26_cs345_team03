/** Whimsy & Woe - Bunny abilities. Uses existing Bear damage/heal helpers. */
function bunnyHit(p,t,n) { return bearAttack(p,t,n); }
function bunnyPoison(t,n) {
  if (n > 0) {
    const before = t.poison ?? 0;

    t.poison = before + n;

    recordSharedCombatMetric(t, "poisonApplied", n);
    recordSharedCombatMetric(t, "poisonApplicationEvents", 1);

    if (before > 0 && !t.poisonAddedThisRound) {
      recordSharedCombatMetric(t, "poisonRefreshEvents", 1);
      recordSharedCombatMetric(t, "poisonStacksRefreshed", before);
    }

    t.poisonAddedThisRound = true;

    if (typeof emitAchievementEvent === "function") {
      emitAchievementEvent("poisonApplied", {
        target: t,
        amount: Math.max(0, t.poison - before),
        total: t.poison
      });
    }
  }
}
function bunnyEndRound(p,t) {
  const stacksBefore = t.poison ?? 0;

  if(!t.poisonAddedThisRound) {
    if (stacksBefore > 0) {
      recordSharedCombatMetric(t, "poisonExpirationEvents", 1);
      recordSharedCombatMetric(t, "poisonStacksExpired", stacksBefore);
    }

    t.poison=0;
  }

  const sanityBefore = t.sanity;
  const armorBefore = t.armor ?? 0;
  const activePoison = t.poison ?? 0;

  const damage=dealBearDamage(t,activePoison);

  if (activePoison > 0) {
    recordSharedCombatMetric(t, "poisonTicks", 1);
    recordSharedCombatMetric(t, "poisonDamageAttempted", activePoison);
    recordSharedCombatMetric(
      t, "poisonSanityDamage",
      Math.max(0, sanityBefore - t.sanity)
    );
    recordSharedCombatMetric(
      t, "poisonArmorAbsorbed",
      Math.max(0, armorBefore - (t.armor ?? 0))
    );
  }

  recordSharedCombatMetric(p, "comboResetAmount", p.combo ?? 0);
  recordSharedCombatMetric(p, "comboRoundResets", 1);

  t.poisonAddedThisRound=false; p.combo=0;
  return damage;
}
function bunnyCost(p,card) { return Math.max(0,card.energyCost-(card.comboDiscount?(p.combo??0):0)); }
function bunnyPlay(p,t,card) {
  const fn=BunnyAbilities[card.id]; if(!fn) return false;
  const cost=bunnyCost(p,card); if((p.energy??0)<cost) return false;
  p.energy=(p.energy??0)-cost;
  const overcharge=card.overcharge && cost===0?p.energy:0;
  p.energy-=overcharge;
  fn(p,t,{combo:p.combo??0,overcharge}); p.combo=(p.combo??0)+1;
  return true;
}
function bunnyRecordEnergyCard(p) {
  p.combo=(p.combo??0)+1;

  recordSharedCombatMetric(p, "comboGenerated", 1);
  recordSharedCombatMetric(p, "comboFromEnergyCards", 1);
}

function bunnyQuickStrike(p,t,c={combo:0,overcharge:0}) {
  recordSharedCombatMetric(
    p, "overchargeBaseBonusDamage", 10*c.overcharge
  );
  return bunnyHit(p,t,5+10*c.overcharge);
}

function bunnyToxicScratch(p,t,c={combo:0,overcharge:0}) {
  recordSharedCombatMetric(
    p, "overchargeBonusPoison", 3*c.overcharge
  );
  bunnyHit(p,t,3); bunnyPoison(t,2+3*c.overcharge);
}

function bunnyVenomStrike(p,t,c={combo:0,overcharge:0}) {
  bunnyHit(p,t,10); bunnyPoison(t,5);
}

function bunnyDoubleKick(p,t,c={combo:0,overcharge:0}) {
  bunnyHit(p,t,10); bunnyHit(p,t,10);
}

function bunnyToxicSlash(p,t,c={combo:0,overcharge:0}) {
  recordSharedCombatMetric(
    p, "poisonScalingBaseBonusDamage",
    Math.floor((t.poison??0)*.25)
  );
  return bunnyHit(p,t,10+Math.floor((t.poison??0)*.25));
}

function bunnyDeepCut(p,t,c={combo:0,overcharge:0}) {
  bunnyHit(p,t,20); bunnyPoison(t,1);
}

function bunnyInfectiousWound(p,t,c={combo:0,overcharge:0}) {
  recordSharedCombatMetric(
    p, "comboBonusPoison", 2*c.combo
  );
  bunnyHit(p,t,8); bunnyPoison(t,3+2*c.combo);
}

function bunnyBladeDance(p,t,c={combo:0,overcharge:0}) {
  bunnyHit(p,t,12); bunnyHit(p,t,12);
}

function bunnyVenomousAmbush(p,t,c={combo:0,overcharge:0}) {
  bunnyHit(p,t,15); bunnyPoison(t,8);
}

function bunnyRapidReflexes(p,t,c={combo:0,overcharge:0}) {
  bunnyHit(p,t,10); bunnyPoison(t,1);
}

function bunnyVirulentStrike(p,t,c={combo:0,overcharge:0}) {
  bunnyHit(p,t,12);

  recordSharedCombatMetric(
    p, "poisonScalingBonusPoison",
    Math.floor((t.poison??0)*.25)
  );

  bunnyPoison(t,Math.floor((t.poison??0)*.25));
}

function bunnyBloodRemedy(p,t,c={combo:0,overcharge:0}) {
  bunnyHit(p,t,10);

  const requestedHealing = Math.min(
    20, Math.floor((t.poison??0)*.25)
  );

  const sanityBefore = p.sanity;

  recordSharedCombatMetric(
    p, "poisonScalingHealingRequested", requestedHealing
  );

  healBear(p,requestedHealing);

  recordSharedCombatMetric(
    p, "poisonScalingHealingReceived",
    Math.max(0, p.sanity - sanityBefore)
  );
}

function bunnyRelentlessAssault(p,t,c={combo:0,overcharge:0}) {
  recordSharedCombatMetric(
    p, "comboBaseBonusDamage", 5*c.combo
  );

  recordSharedCombatMetric(
    p, "overchargeBaseBonusDamage", 15*c.overcharge
  );

  return bunnyHit(p,t,15+5*c.combo+15*c.overcharge);
}

function bunnyToxicOverload(p,t,c={combo:0,overcharge:0}) {
  bunnyHit(p,t,20);

  recordSharedCombatMetric(
    p, "poisonScalingBonusPoison",
    Math.floor((t.poison??0)*.5)
  );

  recordSharedCombatMetric(
    p, "overchargeBonusPoison", 5*c.overcharge
  );

  bunnyPoison(t,Math.floor((t.poison??0)*.5)+5*c.overcharge);
}

function bunnyVenomExecution(p,t,c={combo:0,overcharge:0}) {
  recordSharedCombatMetric(
    p, "poisonScalingBaseBonusDamage", t.poison??0
  );

  bunnyHit(p,t,40+(t.poison??0)); bunnyPoison(t,1);
}

const BunnyAbilities = {
  quickStrike: bunnyQuickStrike,
  toxicScratch: bunnyToxicScratch,
  venomStrike: bunnyVenomStrike,
  doubleKick: bunnyDoubleKick,
  toxicSlash: bunnyToxicSlash,
  deepCut: bunnyDeepCut,
  infectiousWound: bunnyInfectiousWound,
  bladeDance: bunnyBladeDance,
  venomousAmbush: bunnyVenomousAmbush,
  rapidReflexes: bunnyRapidReflexes,
  virulentStrike: bunnyVirulentStrike,
  bloodRemedy: bunnyBloodRemedy,
  relentlessAssault: bunnyRelentlessAssault,
  toxicOverload: bunnyToxicOverload,
  venomExecution: bunnyVenomExecution
};
