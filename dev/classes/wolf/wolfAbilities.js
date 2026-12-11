/** Whimsy & Woe - Wolf abilities. Uses existing Bear damage/heal helpers. */
function wolfGain(p,n) {
  p.packmateChance = (p.packmateChance ?? 0) + n;

  if (typeof emitAchievementEvent === "function") {
    emitAchievementEvent("packmateChanceChanged", {
      actor: p,
      total: p.packmateChance
    });
  }
}
function wolfCount(p,rng=Math.random) {
  const chance=p.packmateChance??0;
  return Math.floor(chance/100)+(chance%100>0 && rng()<chance%100/100?1:0);
}
// Apply a resolved effect once, then repeat it without rechecking conditions.
function wolfResolve(p,t,chance,effect,rng=Math.random) {
  wolfGain(p,chance); const copies=wolfCount(p,rng);
  let damage=effect.damage??0;
  if(damage>0) { damage=bearAttack(p,t,damage); }
  if(effect.heal) healBear(p,effect.heal);
  if(effect.bleed) applyBearBleed(t,effect.bleed);
  let replicatedHealing = 0;

  for(let i=0;i<copies;i++) {
    const sanityBefore = p.sanity;

    if(damage>0) dealBearDamage(t,damage+(p.packmateDamage??0));
    if(effect.heal) healBear(p,effect.heal);
    if(effect.bleed) applyBearBleed(t,effect.bleed);

    replicatedHealing += Math.max(
      0, p.sanity - sanityBefore
    );
  }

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
// Energy resolver supplies a callback for ordinary resolved effects only.
// Apply packmate-specific bonuses once, before calling this function.
function wolfReplicateEnergy(p,applyResolvedEffect,rng=Math.random) {
  const copies=wolfCount(p,rng);
  for(let i=0;i<=copies;i++) applyResolvedEffect();
  return copies;
}
function wolfEndRound(p) { p.packmateChance=0; p.packmateDamage=0; }

function wolfFangStrike(p,t,c={combo:0,overcharge:0}) {
  return wolfResolve(p,t,25,{damage:25});
}

function wolfSwiftFang(p,t,c={combo:0,overcharge:0}) {
  return wolfResolve(p,t,50,{damage:20});
}

function wolfPackFormation(p,t,c={combo:0,overcharge:0}) {
  wolfGain(p,50); p.packmateDamage=(p.packmateDamage??0)+5;
}

function wolfSavageClaw(p,t,c={combo:0,overcharge:0}) {
  return wolfResolve(p,t,25,{damage:20,bleed:3});
}

function wolfPackBond(p,t,c={combo:0,overcharge:0}) {
  return wolfResolve(p,t,25,{heal:10});
}

function wolfRallyingHowl(p,t,c={combo:0,overcharge:0}) {
  wolfGain(p,75);
}

function wolfCoordinatedStrike(p,t,c={combo:0,overcharge:0}) {
  return wolfResolve(p,t,50,{damage:40});
}

function wolfHuntingGrounds(p,t,c={combo:0,overcharge:0}) {
  return wolfResolve(p,t,0,{damage:50});
}

function wolfFlankingAttack(p,t,c={combo:0,overcharge:0}) {
  return wolfResolve(p,t,100,{damage:30});
}

function wolfPredatoryInstinct(p,t,c={combo:0,overcharge:0}) {
  return wolfResolve(p,t,25+(t.sanity<t.maxSanity/2?50:0),{damage:30});
}

function wolfPackTactics(p,t,c={combo:0,overcharge:0}) {
  return wolfResolve(p,t,75,{damage:45});
}

function wolfUnwaveringLoyalty(p,t,c={combo:0,overcharge:0}) {
  return wolfResolve(p,t,50,{heal:20});
}

function wolfAlphasCommand(p,t,c={combo:0,overcharge:0}) {
  wolfGain(p,100); p.packmateDamage=(p.packmateDamage??0)+10;
}

function wolfCallOfTheWild(p,t,c={combo:0,overcharge:0}) {
  wolfGain(p,200);
}

function wolfMoonlitHunt(p,t,c={combo:0,overcharge:0}) {
  return wolfResolve(p,t,100,{damage:75});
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
