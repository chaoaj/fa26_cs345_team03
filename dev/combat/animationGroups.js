// animationGroups.js
// Which combat animation each card uses.
// Cards not listed here fall back to "strike".

const ANIMATION_GROUPS = {
  strike: [
    "swipe",
    "razorFeathers", "featherVolley", "featherBarrage", "calculatedAssault",
    "quickStrike",
    "huntingGrounds", "coordinatedStrike", "packTactics"
  ],

  bite: [
    "bite",                     // Bear
    "fangStrike", "swiftFang"   // Wolf
  ],
  
  dot: [
    "claw", "lacerate",
    "savageClaw",
    "toxicScratch", "venomStrike", "toxicSlash", "deepCut", "infectiousWound",
    "venomousAmbush", "rapidReflexes", "virulentStrike", "toxicOverload"
  ],

  flurry: [
    "doubleKick", "bladeDance", "relentlessAssault"
  ],

  heal: [
    "honeyFeast", "packBond", "unwaveringLoyalty", "midnightHunt", "bloodRemedy"
  ],

  armor: [
    "thickHide", "unbreakable", "counterClaw", "winterSlumber"
  ],

  debuff: [
    "roar", "bearHug", "descendingStrike"
  ],

  buff: [
    "primalFury", "charge",
    "wingGust", "piercingQuill", "patientHunter", "sharpenedPlumage",
    "predatoryVision", "heightenedSenses", "perfectForesight",
    "packFormation", "rallyingHowl", "flankingAttack", "predatoryInstinct",
    "alphasCommand", "callOfTheWild"
  ],

  finisher: [
    "maul", "crushingClaws",
    "silentPursuit", "fatalDescent",
    "venomExecution",
    "moonlitHunt"
  ]
};

// Returns the animation group for a card id, like "strike" or "heal"
function getAnimationGroup(cardId) {
  for (const group in ANIMATION_GROUPS) {
    if (ANIMATION_GROUPS[group].includes(cardId)) {
      return group;
    }
  }
  return "strike"; // safe default for new or unknown cards
}

// Picks which animation plays when a card attacks.
// onHit runs at the moment of impact (that's when damage is applied).
function getAttackEffect(actor, target, onHit) {
  // Enemy attacks keep the original orb for now
  if (actor.side !== "player") {
    return new AttackProjectile(actor, target, onHit);
  }

  const group = getAnimationGroup(actor.data.id);

  switch (group) {
    case "strike":   return new ClassStrike(actor, target, onHit);
    case "bite":     return new BiteStrike(actor, target, onHit);
    case "dot":      return new AttackProjectile(actor, target, onHit); // later: SplashDrip
    case "flurry":   return new AttackProjectile(actor, target, onHit); // later: Flurry
    case "heal":     return new AttackProjectile(actor, target, onHit); // later: Bloom
    case "armor":    return new AttackProjectile(actor, target, onHit); // later: HexBarrier
    case "debuff":   return new AttackProjectile(actor, target, onHit); // later: RoarWave
    case "buff":     return new AttackProjectile(actor, target, onHit); // later: PowerSurge
    case "finisher": return new AttackProjectile(actor, target, onHit); // later: Meteor
    default:         return new AttackProjectile(actor, target, onHit);
  }
}