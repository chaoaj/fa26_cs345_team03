/**
 * Whimsy & Woe - Status descriptors for the combat interface (#40).
 *
 * Turns the combat engine's live state into a read-only list of status
 * descriptors that the screen draws as chips and tooltips. Nothing here
 * changes combat state, consumes randomness or triggers achievements, so
 * drawing and hovering can never affect a fight.
 *
 * Descriptor shape:
 *   { owner, id, label, value, category, duration, source, description }
 *   owner:    "player" or "enemy" (who the effect is on)
 *   category: "buff" | "debuff" | "pending" | "permanent"
 *   duration: how long it lasts, in words ("this round", "rest of the fight", ...)
 *
 * No p5 functions are used, so this file can be tested on its own.
 */

const STATUS_CATEGORY_ORDER = ["permanent", "debuff", "buff", "pending"];

// Percentage change of a multiplier: 0.75 -> -25, 1.2 -> 20 (whole numbers).
function statusPercent(multiplier) {
  return Math.round(((Number.isFinite(multiplier) ? multiplier : 1) - 1) * 100);
}

function statusSigned(number) {
  return (number > 0 ? "+" : "") + number;
}

function statusPlural(count, word) {
  return count + " " + word + (count === 1 ? "" : "s");
}

/**
 * All active statuses on one combatant.
 * context: { owner, classId, bossId, isMinion, minionEffectiveness, enemyName }
 */
function getStatusDescriptors(combatant, context = {}) {
  if (!combatant) return [];
  const owner = context.owner === "enemy" ? "enemy" : "player";
  const list = [];
  const add = (id, label, value, category, duration, source, description) => {
    list.push({ owner, id, label, value: String(value), category, duration, source, description });
  };
  const enemyName = context.enemyName || "the enemy";
  const c = combatant;

  // ---------- Shared: Armor, Bleed, next-attack modifiers ----------
  if ((c.armor ?? 0) > 0) {
    add("armor", "Armor", c.armor, "buff", "Until used up or the fight ends", "Armor cards",
      "Blocks damage before Sanity. Armor-piercing attacks skip it. It stays between rounds.");
  }
  if ((c.bleed ?? 0) > 0) {
    add("bleed", "Bleed", c.bleed, "debuff", "Goes down by 1 each round", owner === "enemy" ? "Your Bear cards" : enemyName,
      "Takes " + c.bleed + " damage at the end of the round, then Bleed drops to " + Math.max(0, c.bleed - 1) + ".");
  }

  if (owner === "enemy") {
    addEnemyStatuses(c, context, add);
  } else {
    addPlayerStatuses(c, context, add, enemyName);
  }

  list.sort((a, b) =>
    STATUS_CATEGORY_ORDER.indexOf(a.category) - STATUS_CATEGORY_ORDER.indexOf(b.category));
  return list;
}

function addPlayerStatuses(p, context, add, enemyName) {
  // ---------- Bear and shared attack modifiers ----------
  if ((p.furyAttacks ?? 0) > 0) {
    add("fury", "Fury", p.furyAttacks + "x", "buff", "Next " + statusPlural(p.furyAttacks, "attack"), "Primal Fury",
      "Your next " + statusPlural(p.furyAttacks, "attack") + " deal +50% damage (added to your other percentage bonuses).");
  }
  const flat = p.nextAttackBonus ?? 0;
  if (flat !== 0) {
    add("flatBonus", flat > 0 ? "Charged" : "Heavy", statusSigned(flat), flat > 0 ? "buff" : "debuff",
      "Your next attack", flat > 0 ? "Charge / Fierce or Quick Energy" : "Heavy Energy",
      "Your next attack deals " + statusSigned(flat) + " damage, added after percentages. Damage never goes below 0.");
  }
  if ((p.hunterBonus ?? 0) > 0) {
    const min = p.hunterMinCost ?? 2;
    add("hunter", "Hunter", "+" + p.hunterBonus, "pending", "Your next attack", "Hunter Energy",
      "Your next attack deals +" + p.hunterBonus + " damage if the card costs " + min +
      " or more. A cheaper attack uses it up without the bonus.");
  }
  if ((p.nextCombatCostReduction ?? 0) > 0) {
    add("costReduction", "Cost", "-" + p.nextCombatCostReduction, "buff", "Your next combat card", "Rapid Energy / Ancient Instinct",
      "Your next combat card costs " + p.nextCombatCostReduction + " less Energy (never below 0).");
  }
  if ((p.nextBleedBonus ?? 0) > 0) {
    add("bleedBonus", "Next Bleed", "+" + p.nextBleedBonus, "pending", "Your next Bleed", "Bleeding Energy",
      "The next Bleed you apply gets +" + p.nextBleedBonus + " stacks.");
  }
  if ((p.nextPoisonBonus ?? 0) > 0) {
    add("poisonBonus", "Next Poison", "+" + p.nextPoisonBonus, "pending", "Your next Poison", "Venom Energy",
      "The next Poison you apply gets +" + p.nextPoisonBonus + " stacks.");
  }
  if ((p.carryEnergy ?? 0) > 0) {
    add("carryEnergy", "Reserve", p.carryEnergy, "pending", "Next round", "Reserve Energy",
      "Up to " + statusPlural(p.carryEnergy, "unspent Energy") + " stays with you into the next round.");
  }
  if ((p.nextRoundEnergy ?? 0) > 0) {
    add("nextRoundEnergy", "Next round", "+" + p.nextRoundEnergy + " Energy", "pending", "Next round", "Patient Energy",
      "You start the next round with +" + p.nextRoundEnergy + " Energy.");
  }
  if ((p.damageReductionRounds ?? 0) > 0 && (p.damageReductionMultiplier ?? 1) < 1) {
    add("unbreakable", "Unbreakable", statusPercent(p.damageReductionMultiplier) + "%", "buff", "This round", "Unbreakable",
      "You take " + -statusPercent(p.damageReductionMultiplier) + "% less damage until the end of the round.");
  }
  if (p.counterReady) {
    add("counter", "Counter", p.counterDamage ?? 20, "pending", "Until the enemy's attack or round end", "Counter Claw",
      "When the enemy's attack hits you, strike back for " + (p.counterDamage ?? 20) +
      " damage. Disarmed at the end of the round if unused. Counter damage never triggers another counter.");
  }

  // ---------- Owl ----------
  const insight = p.insight ?? 0;
  if (insight > 0 || context.classId === "owl") {
    if (insight > 0) {
      add("insight", "Insight", insight + "%", "buff", "Until an eligible attack uses it", "Owl cards",
        "Adds " + insight + "% damage to eligible attacks. 2-cost attacks never use it. 3-cost attacks use it only while Insight is 100% or less" +
        (insight > 100 ? " (too high right now)" : "") + ". 4+ cost attacks use it at any value. It stays between rounds.");
    }
  }
  if (p.preserveInsight) {
    add("foresight", "Foresight", "keep", "pending", "Next Insight use", "Perfect Foresight",
      "The next time an attack uses Insight, the Insight is kept instead of reset.");
  }

  // ---------- Bunny ----------
  if (context.classId === "bunny" && (p.combo ?? 0) > 0) {
    add("combo", "Combo", p.combo, "buff", "This round", "Cards played this round",
      "+1 for every card you play this round. Combo cards cost " + p.combo + " less (never below 0). Resets at the end of the round.");
  }

  // ---------- Wolf ----------
  const pack = p.packmateChance ?? 0;
  if (pack > 0) {
    const sure = Math.floor(pack / 100);
    const extra = pack % 100;
    let text = sure > 0 ? statusPlural(sure, "guaranteed copy").replace("copys", "copies") : "";
    if (extra > 0) text += (text ? " + " : "") + extra + "% chance of " + (sure > 0 ? "another" : "a copy");
    add("packmate", "Packmate", pack + "%", "buff", "This round", "Wolf cards",
      "Your next attack or energy card is repeated: " + text + ". Copies are not extra cards. Resets at the end of the round.");
  }
  if ((p.packmateDamage ?? 0) > 0) {
    add("packmateDamage", "Pack damage", "+" + p.packmateDamage, "buff", "This round", "Wolf cards",
      "Each packmate copy deals +" + p.packmateDamage + " damage. Resets at the end of the round.");
  }

  // ---------- Statuses the bosses put on the player ----------
  if ((p.decay ?? 0) > 0) {
    add("decay", "Decay", p.decay, "permanent", "Rest of the fight", enemyName,
      "Take " + p.decay + " damage at the end of every round. Decay never goes down on its own.");
  }
  if ((p.leechingPoison ?? 0) > 0) {
    add("leechingPoison", "Leeching Poison", p.leechingPoison, "debuff", "Halves after each tick", enemyName,
      "Take " + p.leechingPoison + " damage at the end of the round; " + enemyName +
      " heals by the Sanity you actually lose. Then the stacks halve (rounded down). This is not your Bunny Poison.");
  }
  if (p.withering) {
    add("withering", "Withering", "no healing", "debuff", "Your next turn", enemyName,
      "Your healing does nothing during your next turn. Does not stack.");
  }
  if ((p.healingReductionTurns ?? 0) > 0 && (p.healingReductionMultiplier ?? 1) < 1) {
    add("healingReduction", "Healing", statusPercent(p.healingReductionMultiplier) + "%", "debuff",
      statusPlural(p.healingReductionTurns, "turn"), enemyName,
      "Your healing is reduced by " + -statusPercent(p.healingReductionMultiplier) + "% for " +
      statusPlural(p.healingReductionTurns, "more turn") + ".");
  }
  if ((p.nextHealingMultiplier ?? 1) < 1) {
    add("nextHealing", "Next heal", statusPercent(p.nextHealingMultiplier) + "%", "debuff", "Your next heal", enemyName,
      "Your next healing effect is reduced by " + -statusPercent(p.nextHealingMultiplier) + "%.");
  }
  if ((p.nextArmorMultiplier ?? 1) < 1) {
    add("nextArmor", "Next Armor", statusPercent(p.nextArmorMultiplier) + "%", "debuff", "Your next Armor", enemyName,
      "The next Armor you gain is reduced by " + -statusPercent(p.nextArmorMultiplier) + "%.");
  }
  if ((p.nextAttackMultiplier ?? 1) !== 1) {
    const change = statusPercent(p.nextAttackMultiplier);
    add("weakened", change < 0 ? "Weakened" : "Empowered", statusSigned(change) + "%", change < 0 ? "debuff" : "buff",
      "Your next attack", enemyName,
      "Your next attack deals " + Math.abs(change) + "% " + (change < 0 ? "less" : "more") + " damage (added to your other percentages).");
  }
  if ((p.corruption ?? 0) > 0) {
    const percent = Math.round(p.corruption / 5 * 100) / 100;
    add("corruption", "Corruption", p.corruption, "permanent", "Rest of the fight", enemyName,
      "You take +" + percent + "% damage from attacks (every 5 stacks = +1%). Healing does not remove it.");
  }
}

function addEnemyStatuses(e, context, add) {
  const mine = "Your cards";

  // ---------- Statuses the player put on the enemy ----------
  if ((e.poison ?? 0) > 0) {
    add("poison", "Poison", e.poison, "debuff", e.poisonAddedThisRound ? "Ticks at round end" : "Clears before ticking",
      "Bunny cards",
      e.poisonAddedThisRound
        ? "Refreshed this round: deals " + e.poison + " damage at the end of the round."
        : "Not refreshed this round: it clears at the end of the round before it can tick. Apply Poison again to keep it.");
  }
  const weak = statusPercent(e.nextAttackMultiplier ?? 1);
  if (weak !== 0) {
    add("weakened", weak < 0 ? "Weakened" : "Empowered", statusSigned(weak) + "%", weak < 0 ? "debuff" : "buff",
      "Its next attack", weak < 0 ? "Roar" : "Its own cards",
      "Its next attack deals " + Math.abs(weak) + "% " + (weak < 0 ? "less" : "more") + " damage. Used up by that attack.");
  }
  if ((e.nextAttackReduction ?? 0) > 0) {
    add("blunted", "Blunted", "-" + e.nextAttackReduction, "debuff", "Its next attack", "Bear Hug / Protective Energy",
      "Its next attack deals " + e.nextAttackReduction + " less damage (after percentages, before your Armor).");
  }

  // ---------- Incomplete Corruption (minions) ----------
  if (context.isMinion && Number.isFinite(context.minionEffectiveness)) {
    const pct = Math.round(context.minionEffectiveness * 100);
    add("incompleteCorruption", "Incomplete", pct + "%", "permanent", "Fixed for this fight", "Minion",
      "This minion's direct damage, periodic damage and healing work at " + pct +
      "%. Energy, costs, stacks, durations, thresholds, Armor, Spikes and Flight are not reduced.");
  }

  // ---------- Corrupted Bear ----------
  if ((e.pendingCardDraws ?? 0) > 0) {
    add("pendingDraws", "Draws", e.pendingCardDraws, "pending", "This turn", "Blighted Renewal",
      "Draws " + statusPlural(e.pendingCardDraws, "extra card") + ".");
  }

  // ---------- Corrupted Owl ----------
  const exhaustion = Math.max(0, (e.exhaustion ?? 0) + (e.temporaryExhaustion ?? 0));
  if (exhaustion > 0) {
    add("exhaustion", "Exhaustion", exhaustion, "debuff", "Recovers 25 each round", "Its own cards",
      "Its attacks deal " + Math.min(100, exhaustion) + "% less damage" +
      ((e.temporaryExhaustion ?? 0) > 0 ? " (" + e.temporaryExhaustion + " of it is temporary, gone at the start of its turn)" : "") +
      ". Each round it recovers 25 before new Exhaustion is added.");
  }
  if ((e.pendingExhaustion ?? 0) > 0) {
    add("pendingExhaustion", "Pending Exhaustion", "+" + e.pendingExhaustion, "pending", "End of its turn", "Its own cards",
      "+" + e.pendingExhaustion + " Exhaustion is added at the end of its turn, after recovery.");
  }
  if (e.ignoreExhaustion) {
    add("ignoreExhaustion", "Ignores Exhaustion", "next", "buff", "Its next attack", "Its own cards",
      "Its next attack ignores Exhaustion.");
  }
  if ((e.nextTurnEnergy ?? 0) > 0) {
    add("nextTurnEnergy", "Next turn", "+" + e.nextTurnEnergy + " Energy", "pending", "Its next turn", "Its own cards",
      "Starts its next turn with " + e.nextTurnEnergy + " Energy.");
  }

  // ---------- Corrupted Deer ----------
  if (e.corruptedHealing) {
    add("corruptedHealing", "Corrupted Healing", "", "permanent", "Always", "Corrupted Deer",
      "Its healing aimed at you damages you instead. Healing itself hurts it, unless it is Self-Withering.");
  }
  if (e.withering) {
    add("selfWithering", "Self-Withering", "heals", "buff", "Until its next turn", "Its own cards",
      "While Self-Withering, its self-healing restores Sanity instead of hurting it.");
  }

  // ---------- Corrupted Spiky Beast ----------
  if ((e.spikes ?? 0) > 0) {
    const left = e.spikeAbsorptionRemaining ?? 0;
    add("spikes", "Spikes", e.spikes + " (" + left + " left)", "buff", "Allowance resets each of your turns", "Its own cards",
      "Absorbs up to " + e.spikes + " direct damage during each of your turns (" + left +
      " left this turn). Any healing you do removes its Spikes.");
  }
  if ((e.corruptedSpikes ?? 0) > 0) {
    add("corruptedSpikes", "Corrupted Spikes", e.corruptedSpikes, "debuff", "Until your next direct attack", "Its own cards",
      "Your next direct attack on it transfers " + e.corruptedSpikes + " Corruption to you. Your healing removes them first.");
  }

  // ---------- Corrupted Bird ----------
  if (e.flight) {
    add("flight", "Flight", "immune", "buff", "Ends after your turn", "Its healing cards",
      "Your direct attacks cannot hit it. Periodic damage (Bleed, Poison) still works. While flying it cannot attack.");
  }
  if (e.greed) {
    add("greed", "Greed", "no healing", "debuff", "Its next turn", "Healing above 50%",
      "It cannot heal or take Flight. Triggered when it heals above 50% Sanity (exactly 50% does not).");
  }
  if ((e.nextCombatDamageBonus ?? 0) > 0) {
    add("nextDamageBonus", "Next attack", "+" + e.nextCombatDamageBonus, "pending", "Its next attack", "Its energy cards",
      "Its next attack deals +" + e.nextCombatDamageBonus + " damage.");
  }
  if ((e.nextCombatHealingBonus ?? 0) > 0) {
    add("nextHealingBonus", "Next heal", "+" + e.nextCombatHealingBonus, "pending", "Its next heal", "Its energy cards",
      "Its next healing card restores +" + e.nextCombatHealingBonus + " more.");
  }

  // ---------- Corrupted Rabbit ----------
  if ((e.nextCombatPoisonBonus ?? 0) > 0) {
    add("nextPoisonBonus", "Next Leeching", "+" + e.nextCombatPoisonBonus, "pending", "Its next Poison card", "Its energy cards",
      "Its next Leeching Poison card applies +" + e.nextCombatPoisonBonus + " stacks.");
  }

  // ---------- Corrupted Wolf ----------
  if (context.bossId === "corruptedWolf" && Number.isFinite(e.instability)) {
    const rules = ["native and inherited abilities", "native ability only", "no abilities"];
    add("instability", "Instability", e.instability, e.instability > 0 ? "debuff" : "buff", "Until after its next turn", "Inherited rarities",
      "Instability " + e.instability + ": it can use " + (rules[Math.min(2, e.instability)] || rules[2]) +
      ". Epic and legendary inherited abilities raise Instability.");
  }
  if (e.lastReplicatedAbility) {
    const inherited = e.lastReplicatedAbility;
    const name = typeof inherited === "string" ? inherited : inherited.abilityName || inherited.name || "ability";
    const from = typeof inherited === "object" ? inherited.sourceName || inherited.sourceId || "" : "";
    const rarity = typeof inherited === "object" && inherited.rarity ? " (" + inherited.rarity + ")" : "";
    add("inherited", "Inherited", name, "buff", "Last revealed", from || "Another boss",
      "Last inherited ability: " + name + rarity + (from ? " from " + from : "") + ". Never copies itself.");
  }
}

// ---------- Adventure modifiers (shown apart from encounter statuses) ----------

const ADVENTURE_LABELS = {
  maximumSanity: "Max Sanity",
  outgoingDamage: "Damage",
  healingEffectiveness: "Healing",
  armorGeneration: "Armor gain"
};

/**
 * One descriptor per changed attribute: net total and every contribution.
 * Two dangerous buffs (+200% each) = 500% of base; two curses = 50%.
 */
function getAdventureDescriptors(effects) {
  if (!Array.isArray(effects)) return [];
  const byAttribute = {};
  for (const effect of effects) {
    if (!effect || !ADVENTURE_LABELS[effect.attribute] || !Number.isFinite(effect.percentage)) continue;
    (byAttribute[effect.attribute] = byAttribute[effect.attribute] || []).push(effect);
  }

  const list = [];
  for (const attribute of Object.keys(ADVENTURE_LABELS)) {
    const parts = byAttribute[attribute];
    if (!parts) continue;
    const total = parts.reduce((sum, effect) => sum + effect.percentage, 0);
    if (total === 0) continue;
    const bossOnly = parts.every(
      effect => effect.source === "Boss encounter"
    );

    const hasBossEffect = parts.some(
      effect => effect.source === "Boss encounter"
    );

    const contributions = parts.map(effect =>
      statusSigned(effect.percentage) + "%" +
      (effect.name ? " (" + effect.name + ")" :
        effect.source ? " (" + effect.source + ")" : "") +
      (effect.source === "Boss encounter"
        ? " [Boss encounter only]" : ""));
    list.push({
      owner: "player",
      id: "adventure:" + attribute,
      label: ADVENTURE_LABELS[attribute],
      value: statusSigned(total) + "%",
      category: "permanent",
      duration: bossOnly ? "This boss encounter" :
        hasBossEffect ? "Adventure and boss encounter" :
        "Rest of this adventure",
      source: bossOnly ? "Boss encounter" :
        hasBossEffect ? "Adventure and boss modifiers" :
        "Adventure events",
      description: ADVENTURE_LABELS[attribute] + " is " + (100 + total) + "% of normal. " +
        "Contributions: " + contributions.join(", ") + ". Changes add together. Boss-specific effects expire after the encounter; event effects expire when the adventure ends.",
      total,
      contributions
    });
  }
  return list;
}

// ---------- Card descriptions for tooltips ----------

function describeEnergyEffect(effect) {
  if (!effect) return "";
  switch (effect.type) {
    case "restoreSanity": return "Restore " + effect.amount + " Sanity.";
    case "gainArmor": return "Gain " + effect.amount + " Armor.";
    case "conditionalArmor": return "Gain " + effect.amount + " Armor if your Sanity is below " + (effect.condition?.value ?? 50) + "%.";
    case "nextAttackDamage": return "Your next attack deals " + statusSigned(effect.amount) + " damage.";
    case "reduceNextEnemyAttack": return "The enemy's next attack deals " + effect.amount + " less damage.";
    case "applyPoison": return "Apply " + effect.amount + " Poison.";
    case "nextBleedBonus": return "Your next Bleed gets +" + effect.amount + ".";
    case "nextPoisonBonus": return "Your next Poison gets +" + effect.amount + ".";
    case "reduceNextCombatCost": return "Your next combat card costs " + effect.amount + " less (min 0).";
    case "carryEnergy": return "Keep up to " + effect.amount + " unspent Energy into next round.";
    case "nextRoundEnergy": return "+" + effect.amount + " Energy next round.";
    case "conditionalNextAttackDamage": return "Your next attack deals +" + effect.amount + " if it costs " + (effect.condition?.value ?? 2) + " or more.";
    case "nextPackmateDamage": return "Packmate copies deal +" + effect.amount + " damage this round.";
    case "nextAttackPackmateChance": return "+" + Math.round(effect.chance * 100) + "% packmate chance.";
    case "additionalPackmate":
    case "guaranteedPackmate": return "+" + Math.round(effect.amount * 100) + "% packmate chance (100% = one sure copy).";
    default: return "";
  }
}

/**
 * Tooltip lines for a card. info: { classId, cost (effective), affordable }
 */
function describeCardForTooltip(cardData, info = {}) {
  if (!cardData) return null;
  const isEnergy = cardData.type === "energy" || Number.isFinite(cardData.energyProvided);
  const lines = [];
  if (isEnergy) {
    lines.push("Energy card · costs 0");
    lines.push("Gives " + cardData.energyProvided + " Energy.");
    const extra = describeEnergyEffect(cardData.effect);
    if (extra) lines.push(extra);
  } else {
    const printed = cardData.energyCost ?? 1;
    const effective = Number.isFinite(info.cost) ? info.cost : printed;
    lines.push((info.classId ? info.classId[0].toUpperCase() + info.classId.slice(1) + " " : "") +
      "combat card · cost " + (effective !== printed ? printed + " → " + effective : printed) +
      (effective === 0 ? " (free)" : ""));
    if (cardData.effect) lines.push(String(cardData.effect));
    if (cardData.comboDiscount) lines.push("Combo: costs 1 less per card played this round.");
    if (cardData.overcharge) lines.push("Overcharge: when free, also spends all your remaining Energy.");
  }
  if (info.affordable === false) lines.push("Not enough Energy right now.");
  return { title: cardData.name || cardData.id, lines };
}

// Exported for tests that load this file directly.
if (typeof module !== "undefined") {
  module.exports = { getStatusDescriptors, getAdventureDescriptors, describeCardForTooltip, describeEnergyEffect };
}
