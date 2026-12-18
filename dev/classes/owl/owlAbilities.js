/** Whimsy & Woe - Owl abilities. Uses existing Bear damage/heal helpers. */
function owlGain(p,n) {
  const before = p.insight ?? 0;
  p.insight = before + n;

  recordSharedCombatMetric(p, "insightGenerated", n);
  recordSharedCombatMetric(p, "insightGenerationEvents", 1);

  if (before <= 100 && p.insight > 100) {
    recordSharedCombatMetric(p, "insightThresholdCrossings", 1);
  }

  if (typeof emitAchievementEvent === "function") {
    emitAchievementEvent("insightGenerated", {
      actor: p,
      amount: Math.max(0, p.insight - before),
      total: p.insight
    });
  }
}
function owlHit(p,t,n,cost) {
  const insight=p.insight??0;
  const eligible=cost>=4 || (cost===3 && insight<=100);
  let bonus=0;
  if (!eligible && insight > 0) {
    recordSharedCombatMetric(p, "insightIneligibleAttacks", 1);

    if (cost === 3 && insight > 100) {
      recordSharedCombatMetric(p, "insightBlockedThreeCost", 1);
    }
  }

  if(eligible) {
    if (insight > 0) {
      recordSharedCombatMetric(p, "insightEmpoweredAttacks", 1);
      recordSharedCombatMetric(p, "insightPercentageApplied", insight);

      if (insight > 100) {
        recordSharedCombatMetric(p, "insightHighPowerAttacks", 1);
      }
    }

    bonus=insight; // percentage bonus, added to other damage percentages
    if(p.preserveInsight) {
      p.preserveInsight=false;

      recordSharedCombatMetric(p, "insightPreservationUses", 1);
      recordSharedCombatMetric(p, "insightPreserved", insight);
    }
    else {
      p.insight = 0;

      recordSharedCombatMetric(p, "insightConsumed", insight);

      if (insight > 0) {
        recordSharedCombatMetric(p, "insightConsumptionEvents", 1);
      }

      if (typeof emitAchievementEvent === "function") {
        emitAchievementEvent("insightConsumed", {
          actor: p,
          amount: insight
        });
      }
    }
  }
  return bearAttack(p,t,n,bonus,"insight");
}

function owlRazorFeathers(p,t,c={combo:0,overcharge:0}) {
  return owlHit(p,t,30,2);
}

function owlWingGust(p,t,c={combo:0,overcharge:0}) {
  owlHit(p,t,15,2); owlGain(p,25);
}

function owlPiercingQuill(p,t,c={combo:0,overcharge:0}) {
  const armored=t.armor>0; owlHit(p,t,15,2); if(armored) owlGain(p,50);
}

function owlPatientHunter(p,t,c={combo:0,overcharge:0}) {
  owlGain(p,75);
}

function owlFeatherVolley(p,t,c={combo:0,overcharge:0}) {
  return owlHit(p,t,50,3);
}

function owlSharpenedPlumage(p,t,c={combo:0,overcharge:0}) {
  owlHit(p,t,40,3); owlGain(p,25);
}

function owlSilentPursuit(p,t,c={combo:0,overcharge:0}) {
  return owlHit(p,t,40+(t.sanity<t.maxSanity/2?15:0),3);
}

function owlFeatherBarrage(p,t,c={combo:0,overcharge:0}) {
  return owlHit(p,t,65,4);
}

function owlDescendingStrike(p,t,c={combo:0,overcharge:0}) {
  owlHit(p,t,55,4); t.nextAttackMultiplier=(t.nextAttackMultiplier??1)*0.6;
}

function owlPredatoryVision(p,t,c={combo:0,overcharge:0}) {
  const high=t.sanity>t.maxSanity*.75; owlHit(p,t,15,2); owlGain(p,25+(high?50:0));
}

function owlHeightenedSenses(p,t,c={combo:0,overcharge:0}) {
  owlGain(p,50+(p.sanity<p.maxSanity/2?50:0));
}

function owlCalculatedAssault(p,t,c={combo:0,overcharge:0}) {
  return owlHit(p,t,45+(p.insight===100?20:0),3);
}

function owlFatalDescent(p,t,c={combo:0,overcharge:0}) {
  return owlHit(p,t,65+(p.insight>100?20:0),4);
}

function owlMidnightHunt(p,t,c={combo:0,overcharge:0}) {
  owlHit(p,t,65,4); healBear(p,25);
}

function owlPerfectForesight(p,t,c={combo:0,overcharge:0}) {
  recordSharedCombatMetric(p, "perfectForesightActivations", 1);

  if (p.preserveInsight) {
    recordSharedCombatMetric(p, "insightPreservationReplaced", 1);
  }

  if((p.insight??0)<100) owlGain(p,100);
  p.preserveInsight=true;
}

const OwlAbilities = {
  razorFeathers: owlRazorFeathers,
  wingGust: owlWingGust,
  piercingQuill: owlPiercingQuill,
  patientHunter: owlPatientHunter,
  featherVolley: owlFeatherVolley,
  sharpenedPlumage: owlSharpenedPlumage,
  silentPursuit: owlSilentPursuit,
  featherBarrage: owlFeatherBarrage,
  descendingStrike: owlDescendingStrike,
  predatoryVision: owlPredatoryVision,
  heightenedSenses: owlHeightenedSenses,
  calculatedAssault: owlCalculatedAssault,
  fatalDescent: owlFatalDescent,
  midnightHunt: owlMidnightHunt,
  perfectForesight: owlPerfectForesight
};
