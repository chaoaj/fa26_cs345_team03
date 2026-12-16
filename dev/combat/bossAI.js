/** Whimsy & Woe - Strategic enemy AI for bosses and minions (#41).
 *
 * The AI only CHOOSES actions. The shared boss handlers (the *Abilities.js
 * registries) resolve every effect; this module never re-implements them.
 *
 * Contract
 * - Each enemy has 40 physical cards (20 combat, 20 energy) split between a
 *   draw pile, a persistent seven-card hand and a discard pile. Only cards in
 *   hand can be played. Played and discarded cards go to the discard pile.
 *   At round end the discard pile is recycled into the draw pile, shuffled,
 *   and the hand is refilled to seven. Cards are never created or lost.
 * - A turn plays any number of energy cards, then at most one native combat
 *   card. Energy is never fabricated and never goes negative.
 * - Planning works on deep copies of the visible state (enemy stats, the
 *   enemy's own hand, the player's visible stats). It never reads the
 *   player's hand or deck, the draw pile order, or future random numbers,
 *   and it never mutates live state. Only execution runs effects and
 *   consumes RNG (Wolf replication).
 * - Search: depth-first over distinct energy-card sequences (bounded), then
 *   each legal, affordable combat card or none. Every option is scored by
 *   simulating the real handlers on copies. A guaranteed lethal option
 *   always wins; ties break deterministically by a sequence key.
 * - Bear "Draw 1 card" (Blighted Renewal) is the only mid-turn draw; it is
 *   drawn right after that energy card resolves (explicit card effect).
 *
 * Pure JavaScript (no p5), so it can be unit tested with injected RNG.
 */

const ENEMY_HAND_SIZE = 7;
const BOSS_AI_NODE_LIMIT = 2500;   // bounded search over energy sequences
const BOSS_AI_MAX_DISCARDS = 3;
const BOSS_AI_LETHAL_SCORE = 1e6;
// Holding back every combat card costs this much per consecutive held turn,
// so an enemy whose hand is full of low-value cards still acts and cycles
// its hand instead of stalling for the rest of the fight.
const BOSS_AI_HOLD_PENALTY = 3;
// After this many consecutive held turns the enemy also discards (bounded).
const BOSS_AI_HOLD_DISCARD_TURNS = 2;

// Combat cards that restore Sanity (subject to Greed / self-Withering rules).
const BOSS_AI_HEALING_CARDS = Object.freeze({
  corruptedBird: ["restfulFlight", "soaringRecovery", "peacefulSkies", "desperateEscape"],
  corruptedDeer: ["corruptedRestoration", "falseSalvation", "finalBenediction"]
});

// Classes whose decks include self-healing / armor (visible class identity).
const BOSS_AI_HEALING_CLASSES = Object.freeze(["bear", "bunny"]);
const BOSS_AI_ARMOR_CLASSES = Object.freeze(["bear"]);

// ==================================================
// RANDOMNESS (injectable, seedable)
// ==================================================

// Small deterministic PRNG for seeded tests and reproducible battles.
function createSeededRandom(seed) {
  let state = (Number(seed) >>> 0) || 0x9e3779b9;
  return function seededRandom() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function bossAIShuffle(cards, rng = Math.random) {
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return cards;
}

// ==================================================
// PHYSICAL DECK AND PERSISTENT HAND
// ==================================================

function bossAIBuildPhysicalDeck(definition) {
  const cards = [];
  let serial = 0;
  for (const card of definition.abilities) {
    for (let i = 0; i < (card.copies ?? 1); i++) {
      cards.push({ uid: definition.id + ":c" + serial++, id: card.id, type: "combat" });
    }
  }
  for (const card of definition.energyCards) {
    for (let i = 0; i < (card.copies ?? 1); i++) {
      cards.push({ uid: definition.id + ":e" + serial++, id: card.id, type: "energy" });
    }
  }
  return cards;
}

function bossAIDeckCounts(definition) {
  const cards = bossAIBuildPhysicalDeck(definition);
  const combat = cards.filter(card => card.type === "combat").length;
  const energy = cards.length - combat;
  return { total: cards.length, combat, energy,
    valid: cards.length === 40 && combat === 20 && energy === 20 };
}

function createEnemyHandState(definition, rng = Math.random) {
  const counts = bossAIDeckCounts(definition);
  if (!counts.valid) {
    throw new Error(`${definition.id} deck must be 40 cards (20/20); got ` +
      `${counts.total} (${counts.combat}/${counts.energy}).`);
  }
  const state = {
    ownerId: definition.id,
    handSize: ENEMY_HAND_SIZE,
    drawPile: bossAIShuffle(bossAIBuildPhysicalDeck(definition), rng),
    hand: [],
    discard: []
  };
  enemyHandDraw(state, ENEMY_HAND_SIZE);
  return state;
}

// Draws from the draw pile only (no mid-turn recycling).
function enemyHandDraw(state, count) {
  const drawn = [];
  for (let i = 0; i < count && state.drawPile.length > 0; i++) {
    const card = state.drawPile.pop();
    state.hand.push(card);
    drawn.push(card);
  }
  return drawn;
}

// Moves one card from hand to the discard pile (play or discard).
function enemyHandRemove(state, uid) {
  const index = state.hand.findIndex(card => card.uid === uid);
  if (index < 0) return null;
  const [card] = state.hand.splice(index, 1);
  state.discard.push(card);
  return card;
}

// Round end: recycle discards, shuffle, refill the retained hand to seven.
function enemyHandEndRound(state, rng = Math.random) {
  state.drawPile.push(...state.discard.splice(0));
  bossAIShuffle(state.drawPile, rng);
  enemyHandDraw(state, Math.max(0, state.handSize - state.hand.length));
  return state;
}

function enemyHandTotal(state) {
  return state.drawPile.length + state.hand.length + state.discard.length;
}

// ==================================================
// CARD LOOKUP, COPYING AND LEGALITY
// ==================================================

function bossAICardDefinition(profile, card) {
  const list = card.type === "combat"
    ? profile.definition.abilities
    : profile.definition.energyCards;
  return list.find(entry => entry.id === card.id) ?? null;
}

function bossAIHandler(profile, card) {
  const registry = card.type === "combat" ? profile.combatAbilities : profile.energyAbilities;
  const handler = registry && registry[card.id];
  return typeof handler === "function" ? handler : null;
}

function bossAICost(profile, card) {
  if (card.type !== "combat") return 0;
  const definition = bossAICardDefinition(profile, card);
  return Math.max(0, definition ? (definition.energyCost ?? 1) : Infinity);
}

// Deep copy of plain combat data. Functions and library objects (p5
// images/colors) are skipped, so live objects are never shared or mutated.
function bossAIClone(value) {
  if (value === null || typeof value !== "object") return value;
  if (Array.isArray(value)) return value.map(bossAIClone);
  const copy = {};
  for (const key of Object.keys(value)) {
    const item = value[key];
    if (typeof item === "function") continue;
    if (item && typeof item === "object" && !Array.isArray(item)) {
      const proto = Object.getPrototypeOf(item);
      if (proto !== Object.prototype && proto !== null) continue;
    }
    copy[key] = bossAIClone(item);
  }
  return copy;
}

function bossAIIsHealingCard(profile, cardId) {
  return (BOSS_AI_HEALING_CARDS[profile.id] || []).includes(cardId);
}

// Whether a combat card may be played right now (cost checked separately).
function bossAICombatLegality(profile, boss, player, card) {
  if (!bossAIHandler(profile, card)) return { legal: false, reason: "missing handler" };
  if (!bossAICardDefinition(profile, card)) return { legal: false, reason: "unknown card" };
  if ((boss.attacksUsedThisTurn ?? 0) >= 1) return { legal: false, reason: "attack already used" };
  if (profile.id === "corruptedBear" && card.id === "guardiansLastStand" &&
      (boss.sanity ?? 0) > (boss.maxSanity ?? 500) * 0.25) {
    return { legal: false, reason: "Sanity above 25%" };
  }
  const healing = bossAIIsHealingCard(profile, card.id);
  if (profile.id === "corruptedBird" && healing && boss.greed) {
    return { legal: false, reason: "Greed prevents healing and Flight" };
  }
  if (boss.flight && !healing) {
    return { legal: false, reason: "cannot attack while flying" };
  }
  if (profile.id === "corruptedWolf" && (boss.instability ?? 0) >= 2) {
    return { legal: false, reason: "Instability 2" };
  }
  return { legal: true, reason: "" };
}

function bossAIEnergyLegality(profile, card) {
  return bossAIHandler(profile, card)
    ? { legal: true, reason: "" }
    : { legal: false, reason: "missing handler" };
}

// ==================================================
// SIMULATION (copies only; never live state)
// ==================================================

function bossAISimulateEnergy(profile, state, card) {
  bossAIHandler(profile, card)(state.boss, state.player);
}

function bossAISimulateCombat(profile, state, card) {
  if (profile.id === "corruptedWolf") {
    // Only the guaranteed native damage is simulated; the inherited ability
    // is random and is valued as an expectation, never assumed lethal.
    const definition = bossAICardDefinition(profile, card);
    state.wolfCouldReplicate = corruptedWolfCanReplicate(state.boss);
    if (corruptedWolfCanAttack(state.boss)) {
      corruptedWolfDealDamage(state.boss, state.player, definition.damage);
    }
    return;
  }
  bossAIHandler(profile, card)(state.boss, state.player);
}

// ==================================================
// VALUATION HELPERS
// ==================================================

function bossAIThreat(context, player) {
  const history = (context && context.playerDamageHistory) || [];
  const recent = history.slice(-4);
  let threat = recent.length ? recent.reduce((a, b) => a + b, 0) / recent.length : 14;
  threat = Math.max(6, threat);
  if ((player.furyAttacks ?? 0) > 0) threat *= 1.5;
  threat += Math.max(0, player.nextAttackBonus ?? 0);
  return threat;
}

function bossAIHealPotential(context, player) {
  if (context && context.playerHealingSeen > 0) return Math.max(8, context.playerHealingSeen / Math.max(1, context.playerHealCount || 1));
  return BOSS_AI_HEALING_CLASSES.includes(context && context.playerClassId) ? 8 : 2;
}

function bossAIArmorPotential(context, player) {
  if (context && context.playerArmorSeen > 0) {
    return Math.max(10, context.playerArmorSeen / Math.max(1, context.playerArmorCount || 1));
  }
  if ((player.armor ?? 0) > 0) return Math.max(10, player.armor / 2);
  return BOSS_AI_ARMOR_CLASSES.includes(context && context.playerClassId) ? 6 : 1;
}

// Rough number of rounds left, used to value permanent/periodic effects.
function bossAIRoundsLeft(player) {
  return Math.max(2, Math.min(8, (player.sanity ?? 100) / 15));
}

// Total damage a Leeching Poison stack count will deal (halves each tick).
function bossAIPoisonChain(stacks) {
  let total = 0;
  for (let s = Math.max(0, Math.floor(stacks)); s > 0; s = Math.floor(s / 2)) total += s;
  return total;
}

function bossAISpikeValue(spikes, threat, rounds) {
  const useful = Math.min(spikes, threat * 1.5);
  return useful * rounds * 0.5 + Math.max(0, spikes - useful) * 0.05;
}

// Periodic damage the enemy itself will take at this round's end.
function bossAIIncomingPeriodic(boss) {
  return Math.max(0, boss.bleed ?? 0) + Math.max(0, boss.poison ?? 0);
}

// Scores the change from `before` to `after` for one candidate turn.
function bossAIScore(profile, before, after, option, context, hand) {
  const b = before.boss, a = after.boss, bp = before.player, ap = after.player;
  if ((ap.sanity ?? 0) <= 0) {
    return BOSS_AI_LETHAL_SCORE - 10 * option.cardsUsed;
  }
  if ((a.sanity ?? 0) <= 0) return -BOSS_AI_LETHAL_SCORE;

  const threat = bossAIThreat(context, bp);
  const rounds = bossAIRoundsLeft(bp);
  const healPotential = bossAIHealPotential(context, bp);
  const maxSanity = b.maxSanity || 1;
  const frac = Math.max(0, (a.sanity ?? 0)) / maxSanity;
  const periodicLethal = (b.sanity ?? 0) - bossAIIncomingPeriodic(b) <= 0;
  const need = periodicLethal ? 3 : 0.3 + 2.2 * Math.pow(1 - Math.min(1, (b.sanity ?? 0) / maxSanity), 2);
  let score = 0;

  // Direct damage (already effective: armor, piercing, minion scaling).
  const damage = Math.max(0, (bp.sanity ?? 0) - (ap.sanity ?? 0));
  score += damage * (1 + ((ap.sanity ?? 0) < (bp.maxSanity ?? 100) * 0.2 ? 0.3 : 0));
  score += Math.max(0, (bp.armor ?? 0) - (ap.armor ?? 0)) * 0.3;

  // Player debuffs.
  const decay = (ap.decay ?? 0) - (bp.decay ?? 0);
  score += decay * rounds * 0.8 * corruptedIncomingScale(bp);
  const poisonGain = bossAIPoisonChain(ap.leechingPoison ?? 0) - bossAIPoisonChain(bp.leechingPoison ?? 0);
  const armorShield = Math.max(0.3, 1 - (ap.armor ?? 0) / Math.max(1, bossAIPoisonChain(ap.leechingPoison ?? 0)));
  score += poisonGain * 0.9 * armorShield * corruptedIncomingScale(bp);
  score += Math.max(0, (bp.nextAttackMultiplier ?? 1) - (ap.nextAttackMultiplier ?? 1)) * threat;
  score += Math.max(0, (bp.nextArmorMultiplier ?? 1) - (ap.nextArmorMultiplier ?? 1)) * bossAIArmorPotential(context, bp);
  const reductionBefore = (bp.healingReductionTurns ?? 0) * (1 - (bp.healingReductionMultiplier ?? 1));
  const reductionAfter = (ap.healingReductionTurns ?? 0) * (1 - (ap.healingReductionMultiplier ?? 1));
  score += Math.max(0, reductionAfter - reductionBefore) * healPotential;
  score += Math.max(0, (bp.nextHealingMultiplier ?? 1) - (ap.nextHealingMultiplier ?? 1)) * healPotential;
  if (ap.withering && !bp.withering) score += healPotential;

  // Enemy self-effects.
  const selfChange = (a.sanity ?? 0) - (b.sanity ?? 0);
  score += selfChange > 0 ? selfChange * need : selfChange * 1.5;
  score += bossAISpikeValue(a.spikes ?? 0, threat, rounds) - bossAISpikeValue(b.spikes ?? 0, threat, rounds);
  const purifyRisk = healPotential > 2 ? 0.5 : 1;
  score += ((a.corruptedSpikes ?? 0) - (b.corruptedSpikes ?? 0)) * 0.24 * rounds * purifyRisk;
  if (a.flight && !b.flight) score += periodicLethal ? 0 : threat * (frac < 0.5 ? 1.2 : 0.3);
  if (a.greed && !b.greed) score -= frac < 0.6 ? 8 : 3;
  if (a.withering && !b.withering) {
    const healCards = hand.filter(card => card.type === "combat" &&
      card.uid !== option.combatUid && bossAIIsHealingCard(profile, card.id));
    score += healCards.length > 0 ? 12 * need : 0.5;
  }
  score -= Math.max(0, (a.pendingExhaustion ?? 0) - (b.pendingExhaustion ?? 0)) * 0.35;
  score += Math.max(0, (a.nextTurnEnergy ?? 0) - (b.nextTurnEnergy ?? 0)) * 0.8;
  score -= Math.max(0, (a.instability ?? 0) - (b.instability ?? 0)) * 12;
  if (after.wolfCouldReplicate) score += 7 * corruptedIncomingScale(bp);

  // Resource use: leftover energy is wasted (it resets), cards have value.
  score -= (a.energy ?? 0) * 0.6;
  score -= option.energyUsed * 0.5;
  score -= option.combatUid ? 0.3 : 0;

  // Never stall: playing no combat card gets worse each turn in a row.
  if (!option.combatUid) score -= BOSS_AI_HOLD_PENALTY * (1 + Math.max(0, b.heldTurns ?? 0));

  // Boss-identity adjustments.
  if (profile.id === "corruptedBear" && option.combatId === "corruptionEruption" &&
      (bp.decay ?? 0) < 6) score -= 4;
  return score;
}

// ==================================================
// PLANNING
// ==================================================

// Chooses the best energy sequence and optional combat card for this turn.
// Inputs are read-only; every simulation runs on deep copies.
function planEnemyTurn({ profile, boss, player, hand, context = {} }) {
  const base = { boss: bossAIClone(boss), player: bossAIClone(player) };
  const energyCards = hand
    .filter(card => card.type === "energy" && bossAIEnergyLegality(profile, card).legal)
    .slice()
    .sort((x, y) => x.id.localeCompare(y.id) || x.uid.localeCompare(y.uid));
  const combatCards = hand
    .filter(card => card.type === "combat")
    .slice()
    .sort((x, y) => x.id.localeCompare(y.id) || x.uid.localeCompare(y.uid));
  let best = null;
  let nodes = 0;

  function consider(sequence, state) {
    const options = [null];
    const seenIds = new Set();
    for (const card of combatCards) {
      if (seenIds.has(card.id)) continue;
      seenIds.add(card.id);
      if (!bossAICombatLegality(profile, state.boss, state.player, card).legal) continue;
      if (bossAICost(profile, card) > (state.boss.energy ?? 0)) continue;
      options.push(card);
    }
    for (const card of options) {
      let after = state;
      if (card) {
        after = { boss: bossAIClone(state.boss), player: bossAIClone(state.player) };
        after.boss.energy = (after.boss.energy ?? 0) - bossAICost(profile, card);
        bossAISimulateCombat(profile, after, card);
      }
      const option = {
        energy: sequence.map(entry => entry.uid),
        energyIds: sequence.map(entry => entry.id),
        combatUid: card ? card.uid : null,
        combatId: card ? card.id : null,
        energyUsed: sequence.length,
        cardsUsed: sequence.length + (card ? 1 : 0)
      };
      option.score = bossAIScore(profile, base, after, option, context, hand);
      option.lethal = (after.player.sanity ?? 0) <= 0;
      option.key = option.energyIds.join(",") + "|" + (option.combatId || "");
      if (!best || option.score > best.score + 1e-9 ||
          (Math.abs(option.score - best.score) <= 1e-9 && option.key < best.key)) {
        best = option;
      }
    }
  }

  function search(sequence, state, remaining) {
    if (nodes++ >= BOSS_AI_NODE_LIMIT) return;
    consider(sequence, state);
    if ((state.player.sanity ?? 0) <= 0 || (state.boss.sanity ?? 0) <= 0) return;
    const triedIds = new Set();
    for (let i = 0; i < remaining.length; i++) {
      const card = remaining[i];
      if (triedIds.has(card.id)) continue;
      triedIds.add(card.id);
      const next = { boss: bossAIClone(state.boss), player: bossAIClone(state.player) };
      bossAISimulateEnergy(profile, next, card);
      search([...sequence, card], next, remaining.filter((_, j) => j !== i));
    }
  }

  search([], base, energyCards);
  best.nodes = nodes;
  return best;
}

// Maximum energy reachable this turn from the hand (no fabrication).
function bossAIMaxEnergy(profile, boss, hand) {
  return (boss.energy ?? 0) + hand
    .filter(card => card.type === "energy")
    .reduce((sum, card) => sum + Math.max(0, (bossAICardDefinition(profile, card) || {}).energyGain ?? 0), 0);
}

// Whether any combat card in hand is legal and affordable this turn.
function bossAIHasAffordableCombat(profile, boss, player, hand) {
  const maxEnergy = bossAIMaxEnergy(profile, boss, hand);
  return hand.some(card => card.type === "combat" &&
    bossAICombatLegality(profile, boss, player, card).legal &&
    bossAICost(profile, card) <= maxEnergy);
}

// Rough long-term worth of keeping a combat card.
function bossAIRetainValue(profile, boss, card) {
  const definition = bossAICardDefinition(profile, card) || {};
  if (profile.id === "corruptedBear" && card.id === "guardiansLastStand" &&
      (boss.sanity ?? 0) > (boss.maxSanity ?? 500) * 0.4) return 1;
  const rarity = { common: 4, rare: 6, epic: 8, legendary: 10 }[definition.rarity] ?? 4;
  return rarity + (definition.damage ?? 0) * 0.2;
}

// Cards to discard when no legal combat card is affordable this turn.
// Keeps the best retained attacks plus enough energy to pay for them, never
// discards more than three cards and never empties the hand.
function chooseEnemyDiscards({ profile, boss, player, hand }) {
  const maxDiscards = Math.min(BOSS_AI_MAX_DISCARDS, Math.max(0, hand.length - 4));
  if (maxDiscards === 0) return [];
  const energyGain = card => (bossAICardDefinition(profile, card) || {}).energyGain ?? 0;
  const byKey = (x, y) => x.id.localeCompare(y.id) || x.uid.localeCompare(y.uid);
  const combat = hand.filter(card => card.type === "combat")
    .sort((x, y) => bossAIRetainValue(profile, boss, y) - bossAIRetainValue(profile, boss, x) || byKey(x, y));
  const energy = hand.filter(card => card.type === "energy")
    .sort((x, y) => energyGain(y) - energyGain(x) || byKey(x, y));

  if (energy.length === 0) {
    // All combat, no energy: cycle out the weakest attacks.
    return combat.slice(-maxDiscards).map(card => card.uid);
  }
  if (combat.length === 0) {
    // All energy: cycle out the weakest energy sources to draw attacks.
    return energy.slice(-maxDiscards).map(card => card.uid);
  }
  // Mixed: keep the best attack and enough energy to afford it.
  const keepAttack = combat[0];
  const needed = bossAICost(profile, keepAttack);
  const keep = new Set([keepAttack.uid]);
  let supplied = boss.nextTurnEnergy ?? 0;
  for (const card of energy) {
    if (supplied >= needed) break;
    keep.add(card.uid);
    supplied += energyGain(card);
  }
  const candidates = [...combat.slice(1).reverse(), ...energy.slice().reverse()]
    .filter(card => !keep.has(card.uid));
  return candidates.slice(0, maxDiscards).map(card => card.uid);
}

// ==================================================
// EXECUTION
// ==================================================

// Plays one enemy turn through the shared handlers. The caller performs
// begin/end hooks. Returns the visible actions taken, in order.
// ctx: { profile, boss, player, handState, rng, context, isTerminal, onAction }
function executeEnemyTurn(ctx) {
  const { profile, boss, player, handState } = ctx;
  const rng = ctx.rng || Math.random;
  const isTerminal = ctx.isTerminal ||
    (() => (player.sanity ?? 0) <= 0 || (boss.sanity ?? 0) <= 0);
  const actions = [];
  const emit = action => {
    actions.push(action);
    if (typeof ctx.onAction === "function") ctx.onAction(action);
  };
  boss.attacksUsedThisTurn = 0;

  for (let guard = 0; guard < 64; guard++) {
    if (isTerminal()) break;
    const plan = planEnemyTurn({ profile, boss, player, hand: handState.hand, context: ctx.context });

    if (plan.energy.length > 0) {
      const card = handState.hand.find(entry => entry.uid === plan.energy[0]);
      if (!card || card.type !== "energy" || !bossAIEnergyLegality(profile, card).legal) break;
      const energyBefore = boss.energy ?? 0;
      const playerBefore = bossAIClone(player);
      const bossBefore = bossAIClone(boss);
      enemyHandRemove(handState, card.uid);
      bossAIHandler(profile, card)(boss, player);
      let drawn = 0;
      if ((boss.pendingCardDraws ?? 0) > 0) {
        drawn = enemyHandDraw(handState, boss.pendingCardDraws).length;
        boss.pendingCardDraws = 0;
      }
      emit({ type: "energy", card, definition: bossAICardDefinition(profile, card),
        energyGained: (boss.energy ?? 0) - energyBefore, drawn,
        bossBefore, playerBefore });
      continue;
    }

    if (plan.combatUid) {
      const card = handState.hand.find(entry => entry.uid === plan.combatUid);
      const cost = card ? bossAICost(profile, card) : Infinity;
      if (!card || !bossAICombatLegality(profile, boss, player, card).legal ||
          cost > (boss.energy ?? 0)) break;
      const playerBefore = bossAIClone(player);
      const bossBefore = bossAIClone(boss);
      boss.energy = (boss.energy ?? 0) - cost;
      enemyHandRemove(handState, card.uid);
      boss.attacksUsedThisTurn = (boss.attacksUsedThisTurn ?? 0) + 1;
      let inherited = null;
      if (profile.id === "corruptedWolf") {
        corruptedWolfExecuteCombat(boss, player, card.id, rng);
        inherited = boss.lastReplicatedAbility || null;
      } else {
        bossAIHandler(profile, card)(boss, player);
      }
      boss.heldTurns = 0;
      emit({ type: "combat", card, definition: bossAICardDefinition(profile, card),
        cost, inherited, lethalPlanned: plan.lethal, bossBefore, playerBefore });
    } else {
      const affordable = bossAIHasAffordableCombat(profile, boss, player, handState.hand);
      boss.heldTurns = (boss.heldTurns ?? 0) + 1;
      // Nothing affordable, or holding turn after turn: cycle weak cards out
      // (at most three, never the whole hand) so new cards can be drawn.
      const discards = !affordable || boss.heldTurns >= BOSS_AI_HOLD_DISCARD_TURNS
        ? chooseEnemyDiscards({ profile, boss, player, hand: handState.hand })
        : [];
      for (const uid of discards) enemyHandRemove(handState, uid);
      emit({ type: "skip", discarded: discards.length, reason: affordable
        ? "held its attacks" : "no affordable attack" });
    }
    break;
  }
  return actions;
}
