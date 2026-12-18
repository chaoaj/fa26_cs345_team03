// Drag cards from your hand into the arena, drag an arrow to the enemy to attack, press End Turn to pass.

const ATTACK_DAMAGE = 15;
const HEAL_AMOUNT = 12;
const ENEMY_HEAL_THRESHOLD = 0.3;
const MAX_BOARD = 4; // most cards you can have in the arena at once

const START_HAND_SIZE = 7;
// Opt-in acceleration for standalone combat testing.
const SIMULATION_MODE =
  new URLSearchParams(window.location.search)
    .get("simulation") === "fast" &&
  window.location.pathname.endsWith("/combat_testing.html") &&
  !new URLSearchParams(window.location.search).has("runId") &&
  !new URLSearchParams(window.location.search).has("encounterId");

const DEAL_DELAY = SIMULATION_MODE ? 1 : 15;

// Canvas size: same on every screen of the game
const CANVAS_W = 1000, CANVAS_H = 650;

// Card sizes
const HAND_W = 80, HAND_H = 105;    // in your hand
const BIG_W = 180, BIG_H = 240;     // selected (enlarged) in your hand
const BOARD_W = 120, BOARD_H = 160; // in the arena (and the enemy)

// Where things sit (y = center)
const ENEMY_Y = 145;
const ARENA_Y = 365;
const SANITY_BAR_Y = 510; // your big shared sanity bar, under the arena
const HAND_Y = 590;

const MAX_ENERGY = 10;
const ASSET_PREFIX = "../";

const GOLD_GLOW = [255, 210, 110];
const ENERGY_GLOW = [124, 74, 255];
const ENERGY_SHARD_COLORS = [[83, 219, 255], [124, 74, 255]];

let cardImages = {};

let enemy;
let enemyAI;
let board = [];           // your cards in the arena
let hand = [];            // your cards in hand
let buttons = [];         // End Turn button
let effects = [];         // animations currently playing
// Which part of the round is happening. Everything that needs to know
// "whose turn is it?" reads this one variable.
// "dealing" -> "playerAction" -> "playerDiscard" -> "enemyAction"
//   -> "roundEnd" -> "playerAction" ... and "over" once there is a result.
let combatPhase = "dealing";
let busy = false;         // true while an animation plays; blocks clicks
let shakeAmount = 0;      // how hard the screen is shaking right now (pixels)
let gameOverMessage = null;
let restartButton;
let arena;                // the drop zone for your cards
let deckPile;             // right side: cards will be drawn from here (later)
let discardPile;          // left side: used cards will go here (later)
let playerSanity;         // your one shared sanity bar

let deck = [];
let discard = [];

// Discard phase (#39): End Turn lets the player pick hand cards to discard.
let discardSelection = new Set();  // hand cards picked to discard
let cardsReturnedFromArena = [];   // arena cards moved back to the hand, restored on Cancel
let discardForced = false;         // true after Winter Slumber: no going back to actions
let discardButtons = [];           // Confirm, Skip, Cancel
const DISCARD_GLOW = [255, 90, 90];

let cardsToDeal = 0;
let dealTimer = 0;

let selectedCard = null;  // the hand card the mouse is over (shown enlarged)
let draggedCard = null;   // the card being dragged
let draggedFrom = null;   // where the dragged card came from
let dragOffsetX = 0;      // mouse offset from the card's center, so the card does not jump 
let dragOffsetY = 0;
let dragStartX = 0;       // where the mouse was pressed, to tell a click from a real drag
let dragStartY = 0;

let hoveredArenaCard = null;                // arena card under the mouse that can attack
let aimingCard = null;                      // arena card currently pulling the attack arrow

let energyLayer;
let pathCombatNodeId = null;
let pathBossNodeId = null;
let pathCombatEnemies = ["Enemy"];
let pathCombatEnemyIndex = 0;

let classInfo = null;
let player = null;
let activeClassId = null;
let activeBoss = null;
let activeMinion = null;
let enemyHandState = null;   // boss/minion persistent hand and piles (#41)
let enemyRng = Math.random;  // injectable; ?seed=N makes enemy turns reproducible
let playerEffectRng = Math.random;
let playerRng = Math.random; // the player's own shuffles; seeded separately by ?seed=N
let deckError = null;        // why the equipped deck was rejected, if it was
let enemyAIContext = null;   // visible player history the enemy AI may use
let combatPaused = false;    // while true (settings open), enemy actions wait
let battleLog = [];
let pathRunId = null;
let pathEncounterId = null;
let pathAdventureEffects = [];
let pathBossBalance = null;
let pathPreparedBossSanity = null;
let pathMinionCorruption = null;
let pathDeckSnapshot = null;
let pathCombatResultSubmitted = false;
let pathHandoffRejected = false;

let combatActionToken = 0;
let combatOutcome = null; // "won" or "lost", set once by finishCombat()
let bossIntroTimer = 0;    // frames left on the boss name banner
const BOSS_INTRO_FRAMES = 210;

function preload() {
  preloadBossBackgrounds();
}

function setup() {

  const params = new URLSearchParams(window.location.search);
  const seedParam = params.get("seed");
  enemyRng = seedParam !== null && Number.isFinite(Number(seedParam))
    ? createSeededRandom(Number(seedParam))
    : Math.random;
  // Independent stream for the player's deck, so both sides shuffle
  // independently but every seeded fight is reproducible.
  playerRng = seedParam !== null && Number.isFinite(Number(seedParam))
    ? createSeededRandom(Number(seedParam) + 7919)
    : Math.random;
  // Independent stream for probability-based player abilities.
  playerEffectRng = seedParam !== null && Number.isFinite(Number(seedParam))
    ? createSeededRandom(Number(seedParam) + 15838)
    : Math.random;

  // Leaving the page (Run from Battle, Main Menu) invalidates queued enemy actions.
  window.addEventListener("pagehide", () => { combatActionToken++; });
  pathRunId = params.get("runId");
  pathEncounterId = params.get("encounterId");
  try {
    const encodedEffects = params.get("effects");
    pathAdventureEffects = encodedEffects ? JSON.parse(encodedEffects) : [];
    if (!Array.isArray(pathAdventureEffects)) pathAdventureEffects = [];
  } catch (_) {
    pathAdventureEffects = [];
  }
  const pathBossParam = params.get("pathBoss");
  const bossId = params.get("boss") ||
    (pathBossParam === "forest-boss" ? "corruptedBear" : null);
  activeBoss = bossId
    ? BOSS_TESTING_BOSSES.find(boss => boss.id === bossId)
    : null;
  if (bossId && !activeBoss) {
    throw new TypeError("Unknown boss selection: " + bossId);
  }

  pathBossNodeId = activeBoss && pathBossParam &&
    pathBossParam === params.get("pathNode")
    ? pathBossParam
    : null;
  const minionId = params.get("minion");

  activeMinion = minionId && !activeBoss
    ? getMinionDefinition(minionId)
    : null;

  if (minionId && !activeMinion) {
    throw new TypeError("Invalid minion selection: " + minionId);
  }

  pathCombatNodeId = (pathBossNodeId || activeBoss)
    ? null
    : params.get("pathNode");
  if (pathCombatNodeId) {
    const enemyParam = params.get("enemies");
    const enemies = enemyParam ? JSON.parse(enemyParam) : null;
    const knownBossIds = BOSS_TESTING_BOSSES.map(boss => boss.id);
    if (!Array.isArray(enemies) || enemies.length === 0 ||
        enemies.some(enemy => {
          if (typeof enemy === "string") {
            return !enemy.trim();
          }
          return !enemy ||
            typeof enemy !== "object" ||
            typeof enemy.name !== "string" ||
            !enemy.name.trim() ||
            (enemy.bossId !== undefined && !knownBossIds.includes(enemy.bossId)) ||
            (enemy.maxSanity !== undefined &&
              (!Number.isFinite(enemy.maxSanity) || enemy.maxSanity <= 0)) ||
            (enemy.damageMultiplier !== undefined &&
              (!Number.isFinite(enemy.damageMultiplier) ||
                enemy.damageMultiplier < 0 ||
                enemy.damageMultiplier > 1));
        })) {
      throw new TypeError("Path combat requires a non-empty list of valid enemy specs.");
    }
    pathCombatEnemies = enemies;
  } else if (activeMinion) {
    // Standalone minion test (?minion=id&corruption=0.25|0.5|0.75): the
    // minion fights with its boss's full deck, AI and effects.
    const requested = Number(params.get("corruption"));
    pathCombatEnemies = [{
      id: activeMinion.id,
      name: activeMinion.name,
      bossId: activeMinion.bossId,
      maxSanity: 150,
      damageMultiplier: [0.25, 0.5, 0.75].includes(requested) ? requested : 0.5
    }];
  }

  createCanvas(CANVAS_W, CANVAS_H);
  SettingsManager.applyBrightness();
  noCursor();
  textFont("Georgia"); // storybook-style font
  makeBackground();    // draw the forest scene once

  arena = { x: width / 2, y: ARENA_Y, w: 700, h: 246 };

  energyLayer = createGraphics(90, 410);
  energyLayer.pixelDensity(1);

  // End Turn button, to the right of the arena
  const bx = arena.x + arena.w / 2 + 12;
  buttons = [
    new Button("End Turn", null, "endTurn", bx, 40),
  ];
  for (const b of buttons) {
    b.w = 90;
    b.h = 40;
  }

  // Discard phase controls, in the middle of the (then empty) arena
  discardButtons = [
    new Button("Confirm", null, "confirmDiscard", 0, 0),
    new Button("Skip", null, "skipDiscard", 0, 0),
    new Button("Cancel", null, "cancelDiscard", 0, 0)
  ];
  discardButtons.forEach((b, i) => {
    b.w = 100;
    b.h = 38;
    b.x = arena.x - 165 + i * 115;
    b.y = arena.y + 20;
  });

  // Top-left, under the game over message
  restartButton = new Button("Restart Battle", null, "restart", 20, 45);
  restartButton.w = 160;

  if (loadProfileFromUrl() === false) {
    pathHandoffRejected = true;
    noLoop(); // stale handoff: the page is already redirecting
    return;
  }
  setupTutorial();

  if (wantsTutorial()) {
    startTutorial();
  } else {
    startBattle();
  }

  // Fast simulations advance through the testing harness.
  if (SIMULATION_MODE) {
    noLoop();
  }
}

// Restores the profile passed in the URL (?profile=id) so its class and deck load
function loadProfileFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const profileId = params.get("profile");
  if (profileId && typeof loadProfiles === "function") {
    loadProfiles();
    selectedProfile = profiles.find(p => p && p.id === profileId) ?? null;
  }

  const pathNodeId = pathBossNodeId || pathCombatNodeId;
  if (pathNodeId) {
    const pending = selectedProfile &&
      selectedProfile.paths &&
      selectedProfile.paths.pendingAdventure;
    if (!selectedProfile || !pending ||
        pending.runId !== pathRunId ||
        pending.encounterId !== pathEncounterId ||
        pending.pendingNodeId !== pathNodeId ||
        pending.status !== "active" ||
        pending.profileId !== selectedProfile.id ||
        pending.classId !== params.get("class") ||
        pending.territoryId !== params.get("territory") ||
        (pathBossNodeId && pending.bossId !== params.get("boss")) ||
        pending.deckSnapshot?.id !== params.get("deckId") ||
        JSON.stringify(pending.effects) !== JSON.stringify(pathAdventureEffects)) {
      return rejectStaleAdventure();
    }
    pathDeckSnapshot = pending.deckSnapshot;

    // Production balance is derived from the validated
    // persisted adventure, never from URL overrides.
    if (pathBossNodeId) {
      pathBossBalance = getBossBalance(pending.bossId);

      if (!pathBossBalance) {
        return rejectStaleAdventure();
      }

      pathPreparedBossSanity = getPreparedBossSanity(
        pending.bossId,
        pending
      );

      const modifier = getBossClassModifier(
        pending.bossId,
        pending.classId
      );

      // Encounter-only effects must not be persisted
      // into the adventure's preparation rewards.
      pathAdventureEffects = [
        ...pending.effects,
        ...(modifier ? [modifier] : [])
      ];
    }
    const minionSpec = pathCombatEnemies[0];
    if (!pathBossNodeId) {
      const expectedMinion = getMinionDefinition &&
        getMinionDefinition(
          MINION_CATALOG.find(minion => minion.bossId === pending.bossId)?.id
        );
      if (!expectedMinion ||
          !minionSpec ||
          typeof minionSpec !== "object" ||
          minionSpec.id !== expectedMinion.id ||
          minionSpec.name !== expectedMinion.name ||
          minionSpec.bossId !== expectedMinion.bossId ||
          minionSpec.maxSanity !== 150 ||
          ![0.25,0.5,0.75].includes(minionSpec.damageMultiplier) ||
          minionSpec.damageMultiplier !== pending.minionCorruption) {
        return rejectStaleAdventure();
      }
    }
    pathMinionCorruption = minionSpec &&
      typeof minionSpec === "object" &&
      Number.isFinite(minionSpec.damageMultiplier)
      ? minionSpec.damageMultiplier
      : null;
  }

  const menuLink = document.getElementById("mainMenuLink");
  if (!menuLink) return;

  const menuParams = new URLSearchParams();
  if (selectedProfile) {
    menuParams.set("profile", selectedProfile.id);
  }

  if (pathNodeId) {
    menuParams.set("pathResult", "abandoned");
    menuParams.set("pathNode", pathNodeId);
    if (pathRunId) menuParams.set("runId", pathRunId);
    if (pathEncounterId) menuParams.set("encounterId", pathEncounterId);
    menuLink.textContent = "Run from Battle";
  } else {
    menuLink.textContent = "Main Menu";
  }

  const query = menuParams.toString();
  menuLink.href = "../index.html" + (query ? "?" + query : "");
}

// A stale, replayed or altered adventure handoff never starts a fight and
// never reports a result. Send the player back to the main application.
function rejectStaleAdventure() {
  console.warn("Rejected stale or mismatched adventure encounter.");
  const params = new URLSearchParams();
  if (selectedProfile) params.set("profile", selectedProfile.id);
  const query = params.toString();
  window.location.replace("../index.html" + (query ? "?" + query : ""));
  return false;
}

function isAdventureCombat() {
  return Boolean(pathCombatNodeId || pathBossNodeId);
}

function getActiveClassId() {
  if (SIMULATION_MODE &&
      simulationClassOverride &&
      !selectedProfile &&
      !isAdventureCombat()) {
    return simulationClassOverride;
  }

  // Allow explicit class selection in standalone combat testing.
  // Never override the class of a saved profile or adventure.
  if (!selectedProfile && !isAdventureCombat()) {
    const params = new URLSearchParams(window.location.search);
    const testClass = params.get("testClass");

    if (["bear", "owl", "bunny", "wolf"].includes(testClass)) {
      return testClass;
    }
  }

  if (typeof getSelectedClassId === "function") {
    return getSelectedClassId();
  }

  return "bear";
}

function getPathAdventureEffectTotals(effects = pathAdventureEffects) {
  return getAdventureEffectTotals(effects);
}

function getPathAdventureMultiplier(attribute, effects = pathAdventureEffects) {
  return getAdventureMultiplier(attribute, effects);
}

// Set everything up for a fresh battle (also used by Restart Battle)
let simulationClassOverride = null;

let simulationDeckOverride = null;

function createExperimentalBearDeck() {
  const starter = createStarterDeck("bear");

  const combatCopies = {
    swipe: 2,
    bite: 2,
    claw: 3,
    bearHug: 2,
    thickHide: 3,
    charge: 2,
    maul: 2,
    roar: 2,
    honeyFeast: 2
  };

  const combatCards = Object.entries(combatCopies)
    .flatMap(([id, copies]) => Array(copies).fill(id));

  const energyCards = starter.cards.filter(
    id => Boolean(getEnergyCard(id))
  );

  const experimental = {
    ...starter,
    cards: [...combatCards, ...energyCards]
  };

  if (combatCards.length !== 20 ||
      energyCards.length !== 20) {
    throw new Error("Invalid experimental deck size");
  }

  const validation = validateFullDeck(experimental);

  if (!validation.valid) {
    throw new Error(validation.errors.join(" "));
  }

  const battleError = getBattleDeckError(experimental);

  if (battleError) {
    throw new Error(battleError);
  }

  return experimental;
}

let simulationBossSanityOverride = null;
let simulationBossDamageScale = 1;

function resetSimulationBattle(
  classId, bossId, seed, minionId = null, corruption = null,
  deckVariant = "original",
  bossSanityOverride = null,
  balanceModifiers = null
) {
  if (!SIMULATION_MODE ||
      selectedProfile ||
      isAdventureCombat() ||
      tutorialMode ||
      pathHandoffRejected) {
    throw new Error("Simulation reset is not permitted");
  }

  if (!["bear", "owl", "bunny", "wolf"].includes(classId)) {
    throw new Error("Invalid simulation class: " + classId);
  }

  const boss = BOSS_TESTING_BOSSES.find(b => b.id === bossId);

  if (!boss || !Number.isSafeInteger(seed)) {
    throw new Error("Invalid simulation boss or seed");
  }

  const minion = minionId
    ? getMinionDefinition(minionId)
    : null;

  if (minionId && (
      !minion ||
      minion.bossId !== bossId ||
      ![0.25, 0.5, 0.75].includes(corruption)
  )) {
    throw new Error("Invalid simulation minion configuration");
  }

  if (!["original", "bearExperimental"].includes(deckVariant)) {
    throw new Error("Unknown simulation deck variant");
  }

  if (deckVariant === "bearExperimental" && classId !== "bear") {
    throw new Error("Experimental deck requires Bear");
  }

  simulationDeckOverride = deckVariant === "bearExperimental"
    ? createExperimentalBearDeck()
    : null;

  if (bossSanityOverride !== null && (
      minionId ||
      !Number.isSafeInteger(bossSanityOverride) ||
      bossSanityOverride < 1 ||
      bossSanityOverride > 100000
  )) {
    throw new Error("Invalid simulation boss sanity");
  }

  const modifiers = balanceModifiers ?? {};

  if (typeof modifiers !== "object" ||
      Array.isArray(modifiers) ||
      Object.keys(modifiers).some(key =>
        !["bossDamageScale", "playerEffects"].includes(key))) {
    throw new Error("Invalid balance modifiers");
  }

  const damageScale = modifiers.bossDamageScale ?? 1;
  const playerEffects = modifiers.playerEffects ?? [];

  if (!Number.isFinite(damageScale) ||
      damageScale < 0.1 || damageScale > 10 ||
      (minionId && damageScale !== 1)) {
    throw new Error("Invalid boss damage scale");
  }

  if (!Array.isArray(playerEffects) ||
      playerEffects.some(effect =>
        !effect ||
        !ADVENTURE_EFFECT_ATTRIBUTES.includes(effect.attribute) ||
        !Number.isFinite(effect.percentage) ||
        effect.percentage < -90 ||
        effect.percentage > 500)) {
    throw new Error("Invalid player effects");
  }

  simulationBossDamageScale = damageScale;
  pathAdventureEffects = playerEffects.map(effect => ({
    ...effect
  }));

  simulationBossSanityOverride = bossSanityOverride;

  simulationClassOverride = classId;

  activeBoss = minion ? null : boss;
  activeMinion = minion;
  enemyHandState = null;

  // Clear encounter-specific state before rebuilding combat.
  pathMinionCorruption = null;
  pathCombatEnemies = minion ? [{
    id: minion.id,
    name: minion.name,
    bossId: minion.bossId,
    maxSanity: 150,
    damageMultiplier: corruption
  }] : ["Enemy"];

  bossIntroTimer = 0;

  enemyRng = createSeededRandom(seed);
  playerRng = createSeededRandom(seed + 7919);
  playerEffectRng = createSeededRandom(seed + 15838);

  pendingSimulationEnemyAction = null;
  combatPaused = false;
  shakeAmount = 0;
  draggedFrom = null;
  hoveredArenaCard = null;

  startBattle();
}

function startBattle() {
  if (typeof CombatTelemetry !== "undefined") {
    CombatTelemetry.reset(
      SIMULATION_MODE &&
      new URLSearchParams(window.location.search)
        .get("telemetry") === "true"
    );
  }
  pendingSimulationEnemyAction = null;
  AchievementCombat.stop();

  pathCombatEnemyIndex = 0;
  combatActionToken++;
  combatOutcome = null;
  if (pathCombatNodeId || activeMinion) {
    // Path minions and standalone minion tests (also on Restart Battle).
    enemy = createPathCombatEnemy(pathCombatEnemies[pathCombatEnemyIndex]);
  } else if (activeBoss) {
    enemy = createBossEnemy(activeBoss);

    if (pathBossNodeId &&
        pathBossBalance &&
        pathPreparedBossSanity !== null &&
        !pathHandoffRejected) {
      enemy.maxSanity = pathPreparedBossSanity;
      enemy.sanity = pathPreparedBossSanity;

      if ("displaySanity" in enemy) {
        enemy.displaySanity = enemy.sanity;
      }
    }

    if (SIMULATION_MODE &&
        simulationBossSanityOverride !== null &&
        !selectedProfile &&
        !isAdventureCombat() &&
        !tutorialMode &&
        !pathHandoffRejected) {
      enemy.maxSanity = simulationBossSanityOverride;
      enemy.sanity = simulationBossSanityOverride;
    }
    bossIntroTimer = SIMULATION_MODE ? 0 : BOSS_INTRO_FRAMES; // announce the boss by name
  } else {
    enemy = createPathCombatEnemy(pathCombatEnemies[pathCombatEnemyIndex]);
  }

  activeClassId = tutorialMode ? "bear" : getActiveClassId();
  classInfo = getClass(activeClassId);
  player = classInfo ? createCharacter(activeClassId) : null;
  if (player && enemy && enemy.isPathMinion) {
    // Every minion effect aimed at the player is scaled once at its source.
    player.incomingEffectScale = enemy.effectScale;
  }
  if (player && pathBossNodeId &&
      pathBossBalance && !pathHandoffRejected) {
    player.bossIncomingDamageScale =
      pathBossBalance.damageScale;
  }

  if (SIMULATION_MODE && player && activeBoss &&
      !selectedProfile && !isAdventureCombat() &&
      !tutorialMode && !pathHandoffRejected) {
    player.bossIncomingDamageScale = simulationBossDamageScale;
  }

  enemyAIContext = {
    playerClassId: activeClassId,
    playerDamageHistory: [],
    playerHealingSeen: 0,
    playerHealCount: 0,
    playerArmorSeen: 0,
    playerArmorCount: 0
  };
  if (player && (pathCombatNodeId || pathBossNodeId ||
      (SIMULATION_MODE && pathAdventureEffects.length > 0))) {
    const baseSanity = player.maxSanity ?? MAX_SANITY;
    player.maxSanity = Math.max(
      1,
      applyAdventureAttribute(baseSanity, "maximumSanity", pathAdventureEffects)
    );
    player.sanity = player.maxSanity;
  }

  if (tutorialMode) {
    enemy.sanity = TUTORIAL_ENEMY_SANITY;
    enemy.displaySanity = TUTORIAL_ENEMY_SANITY;
  }

  enemyAI = activeBoss ? null : new EnemyAI({healThreshold: ENEMY_HEAL_THRESHOLD});

  playerSanity = new PlayerSanity(width / 2, SANITY_BAR_Y, 480, 26);
  playerSanity.maxSanity = player ? player.maxSanity : MAX_SANITY;
  playerSanity.sanity = player ? player.sanity : MAX_SANITY;
  playerSanity.displaySanity = playerSanity.sanity;

  board = [];
  hand = [];
  effects = [];
  battleLog = [];

  // The piles sit in the bottom corners, on either side of the hand
  deckPile = new Pile("Deck", width - 55, HAND_Y, true);
  discardPile = new Pile("Discard", 55, HAND_Y, false);
  deckPile.showCount = false;    // no number on the piles
  discardPile.showCount = false;
  discard = [];
  buildDeck();
  dealTimer = 0;

  if (tutorialMode) {
    cardsToDeal = START_HAND_SIZE;
  } else {
    cardsToDeal = 0;
    effects.push(new SwirlShuffle(deckPile, () => {
      if (!deckError) cardsToDeal = START_HAND_SIZE;
    }));
  }

  selectedCard = null;
  draggedCard = null;
  aimingCard = null;
  discardSelection = new Set();
  cardsReturnedFromArena = [];
  discardForced = false;
  busy = false;
  gameOverMessage = !classInfo
    ? "This class isn't available yet."
    : deckError
      ? "This deck can't be used: " + deckError
      : null;
  setPhase(gameOverMessage ? "over" : "dealing");

  const pending = selectedProfile?.paths?.pendingAdventure;

  AchievementCombat.start({
    profile: selectedProfile,
    classId: activeClassId,
    runId: pathRunId,
    encounterId: pathEncounterId,
    tutorial: tutorialMode,
    validated: Boolean(
      !pathHandoffRejected &&
      (pathCombatNodeId || pathBossNodeId) &&
      pending &&
      pending.status === "active" &&
      pending.profileId === selectedProfile?.id &&
      pending.runId === pathRunId &&
      pending.encounterId === pathEncounterId &&
      pending.classId === activeClassId
    ),
    getPlayer: () => player,
    getEnemy: () => enemy,
    isValid: () => Boolean(
      !gameOverMessage &&
      !tutorialMode &&
      selectedProfile?.paths?.pendingAdventure?.runId === pathRunId &&
      selectedProfile?.paths?.pendingAdventure?.encounterId === pathEncounterId
    ),
    onSaveFailure: () => {
      logEvent(
        "Achievement progress could not be saved.",
        [255, 100, 100]
      );
    }
  });

}

function createPathCombatEnemy(spec) {
  const enemySpec = typeof spec === "string" ? { name: spec } : spec;
  const bossProfile = enemySpec.bossId
    ? BOSS_TESTING_BOSSES.find(boss => boss.id === enemySpec.bossId)
    : null;
  if (enemySpec.bossId && !bossProfile) {
    throw new TypeError("Unknown boss mechanics for path minion: " + enemySpec.bossId);
  }
  activeBoss = bossProfile;

  if (bossProfile) {
    const minion = createBossEnemy(
      bossProfile,
      enemySpec.name,
      enemySpec.maxSanity ?? 150
    );
    minion.isPathMinion = true;
    minion.damageMultiplier = enemySpec.damageMultiplier ??
      enemySpec.corruptionEffectiveness ?? 0.25;
    // Incomplete Corruption: chosen once per encounter, never rerolled.
    minion.effectScale = minion.damageMultiplier;
    if (player) player.incomingEffectScale = minion.effectScale;
    // Minions keep their own portrait and name; cards use boss artwork.
    const catalogMinion = typeof MINION_CATALOG !== "undefined"
      ? MINION_CATALOG.find(entry => entry.id === enemySpec.id) ||
        MINION_CATALOG.find(entry => entry.bossId === enemySpec.bossId)
      : null;
    if (catalogMinion) minion.img = getCardImage(catalogMinion.portrait);
    return minion;
  }

  const combatEnemy = new Card(
    enemySpec.name,
    width / 2,
    ENEMY_Y,
    color(38, 18, 52),
    BOARD_W,
    BOARD_H
  );
  combatEnemy.side = "enemy";
  combatEnemy.isShadow = true;

  enemyHandState = null; // generic enemies have no deck
  return combatEnemy;
}

function createBossEnemy(bossProfile, displayName, maxSanity) {
  const bossCharacter = bossProfile.createCharacter();
  const combatEnemy = new Card(
    displayName || bossCharacter.name,
    width / 2,
    ENEMY_Y,
    color(38, 18, 52),
    BOARD_W,
    BOARD_H
  );
  Object.assign(combatEnemy, bossCharacter);
  combatEnemy.name = displayName || bossCharacter.name;
  if (Number.isFinite(maxSanity)) {
    combatEnemy.maxSanity = maxSanity;
    combatEnemy.sanity = maxSanity;
  }
  combatEnemy.displaySanity = combatEnemy.sanity;
  combatEnemy.side = "enemy";
  combatEnemy.isShadow = true;
  combatEnemy.img = getCardImage(bossProfile.portrait);
  // 40 physical cards, shuffled, seven-card persistent hand (#41).
  enemyHandState = createEnemyHandState(bossProfile.definition, enemyRng);
  return combatEnemy;
}

function getCardImage(path) {
  if (!path) {
    return null;
  }

  if (!cardImages[path]) {
    cardImages[path] = loadImage(encodeURI(ASSET_PREFIX + path));
  }

  return cardImages[path];
}

function makeCard (name, type, data) {
  const c = type === "energy" ? color(60, 120, 150) : color(172, 108, 60);
  const card = new Card(name, 0, 0, c, HAND_W, HAND_H);
  card.side = "player";
  card.type = type;
  card.showBar = false;
  card.data = data;
  card.img = data ? getCardImage(data.image) : null;
  
  return card;
}

function getBattleDeck() {
  if (SIMULATION_MODE &&
      simulationDeckOverride &&
      activeClassId === "bear" &&
      !selectedProfile &&
      !isAdventureCombat() &&
      !tutorialMode &&
      !pathHandoffRejected &&
      !pathDeckSnapshot) {
    return {
      ...simulationDeckOverride,
      cards: [...simulationDeckOverride.cards]
    };
  }

  if (tutorialMode) {
    // reversed, because cards are drawn from the END of the deck (deck.pop())
    return { classId: "bear", cards: [...TUTORIAL_DECK].reverse() };
  }
  if (pathDeckSnapshot) {
    return pathDeckSnapshot;
  }
  try {
    const equipped = getEquippedDeck();
    if (equipped && equipped.classId === activeClassId) {
      return equipped;
    }
  } catch (err) {
    // No profile selected (like on this test page), so no equipped deck.
  }

  return createStarterDeck(activeClassId);
}

function buildDeck() {
  deck = [];
  deckError = null;

  if (!classInfo) return;

  const battleDeck = getBattleDeck();

  // A real fight needs a legal 40-card deck: reject it instead of quietly
  // fixing it. (The scripted tutorial deck is the only exception.)
  if (!tutorialMode) {
    deckError = getBattleDeckError(battleDeck);
    if (deckError) {
      console.warn("Rejected deck:", deckError);
      return;
    }
  }

  for (const id of battleDeck.cards) {
    const ability = classInfo.abilities.find(a => a.id === id);
    if (ability) {
      deck.push(makeCard(ability.name, "combat", ability));
      continue;
    }

    const energyCard = getEnergyCard(id);
    if (energyCard) {
      deck.push(makeCard(energyCard.name, "energy", energyCard));
      continue;
    }

    // Only reachable in the tutorial (real decks were validated above).
    console.warn("Unknown card in deck:", id);
  }
  if (!tutorialMode) {
    bossAIShuffle(deck, playerRng); // the tutorial keeps its scripted order
  }
}

// Returns a message if the deck cannot be used for this fight, or null.
function getBattleDeckError(battleDeck) {
  if (!battleDeck || !Array.isArray(battleDeck.cards)) return "No deck.";
  if (battleDeck.classId && battleDeck.classId !== activeClassId) {
    return "This deck belongs to a different class.";
  }

  for (const id of battleDeck.cards) {
    const ability = classInfo.abilities.find(a => a.id === id);
    if (ability) {
      if (!getCombatAbilityFunction(activeClassId, id)) {
        return "Card " + ability.name + " has no ability yet.";
      }
      continue;
    }
    if (!getEnergyCard(id)) return "Unknown card: " + id;
  }

  if (typeof validateFullDeck === "function") {
    const validation = validateFullDeck(
      battleDeck,
      (selectedProfile && selectedProfile.achievements) || []
    );
    if (!validation.valid) return validation.errors[0] || "Invalid deck.";
  }
  return null;
}

// Cards are only drawn from the deck. The discard pile is shuffled back in
// at the end of each round (startNextRound), never in the middle of a turn.
// If the deck is empty, nothing is drawn.
function drawCard() {
  takeTopCard();
}

// Moves the top card of the deck into your hand
function takeTopCard() {
  if (deck.length === 0) return; // nothing left (another draw got there first)

  const card = deck.pop();
  SoundEffects.card();
  card.x = deckPile.x;
  card.y = deckPile.y;
  hand.push(card);
  layoutHand();
}

function dealCards() {
  if (cardsToDeal <= 0) {
    return;
  }

  // Deal all pending cards in one frame during simulation.
  // Preserve the existing draw order and phase transition.
  if (SIMULATION_MODE) {
    while (cardsToDeal > 0) {
      drawCard();
      cardsToDeal--;
    }

    dealTimer = DEAL_DELAY;

    if (combatPhase === "dealing" ||
        combatPhase === "roundEnd") {
      setPhase("playerAction");
    }

    return;
  }

  dealTimer--;
  if (dealTimer <= 0) {
    drawCard();
    cardsToDeal--;
    dealTimer = DEAL_DELAY;

    // The last card of the deal (or the round's refill) is out:
    // the player's turn starts.
    if (cardsToDeal === 0 &&
        (combatPhase === "dealing" || combatPhase === "roundEnd")) {
      setPhase("playerAction");
    }
  }
  
  
}

function discardCard(card) {
  board.splice(board.indexOf(card), 1);
  discard.push(card);
  layoutBoard();
}

function shakeScreen(amount) {
  shakeAmount = max(shakeAmount, amount);
}

// Advance combat without rendering the graphical interface.
let pendingSimulationEnemyAction = null;

function updateSimulationFrame() {
  if (pendingSimulationEnemyAction) {
    const action = pendingSimulationEnemyAction;
    pendingSimulationEnemyAction = null;
    action();
  }

  enemy.update();

  dealCards();

  deckPile.count = deck.length;
  discardPile.count = discard.length;

  for (const card of board) {
    card.update();
  }

  playerSanity.update();

  for (const card of hand) {
    if (card !== draggedCard && card !== selectedCard) {
      card.update();
    }
  }

  // Preserve animation callbacks and their execution order.
  for (let step = 0; step < 120 && effects.length; step++) {
    for (const e of effects) {
      if (!e.done) e.update();
    }
    effects = effects.filter((e) => !e.done);
  }

  if (selectedCard && selectedCard !== draggedCard) {
    selectedCard.update();
  }

  if (draggedCard) {
    draggedCard.update();
  }
}

function draw() {
  if (pathHandoffRejected) return; // redirecting away from a stale encounter
  // Boss music is reserved for actual boss encounters.
  // Minions and regular encounters use adventure music.
  const musicBossId =
    activeBoss && enemy && !enemy.isPathMinion
      ? activeBoss.id
      : null;

  MusicManager.update("combat", musicBossId);

  // Do not advance combat while Settings is open.
  if (CombatSettings.drawPaused()) return;

  if (SIMULATION_MODE) {
    updateSimulationFrame();
    return;
  }


  push(); // everything until the matching pop() can shake
  if (shakeAmount > 0.5) {
    translate(random(-shakeAmount, shakeAmount), random(-shakeAmount, shakeAmount));
    shakeAmount *= 0.85; // fade out a bit each frame
  } else {
    shakeAmount = 0;
  }

  drawBackground(
    activeBoss ? activeBoss.id : activeMinion?.bossId ?? null
  );
  updateHover();
  updateArenaHover();

  statusChipHitboxes = []; // rebuilt every frame by the chip rows below
  drawTurnText();
  drawStatusPanels();

  const lockedOn = aimingCard && enemy.contains(mouseX, mouseY);

  enemy.update();

  // Separate enemy cards from their environment.
  if (activeBoss || activeMinion) {
    drawingContext.save();
    drawingContext.shadowColor = "rgba(0, 0, 0, 0.95)";
    drawingContext.shadowBlur = 24;
    drawingContext.shadowOffsetX = 0;
    drawingContext.shadowOffsetY = 4;
    enemy.draw();
    drawingContext.restore();
  }

  if (lockedOn) {
    drawCardGlow(enemy, [255, 70, 210]);
  }
  enemy.draw();
  drawEnemyStats();

  drawArenaZone();
  drawEnergyMeter();
  dealCards();
  deckPile.count = deck.length;
  discardPile.count = discard.length;
  if (!deckPile.hidden) deckPile.draw();      // hidden while the shuffle swirl draws it
  if (!discardPile.hidden) discardPile.draw();

  for (const card of board) {
    card.update();
    if (card === hoveredArenaCard) {
      drawCardGlow(card, getGlowColor(card));
    }
    card.draw();
  }

  for (const b of buttons) {
    b.draw(canUseButtons());
  }

  playerSanity.update();
  playerSanity.draw();
  drawArmor();
  drawPlayerStatusRow();


  // Hand cards (the selected and dragged ones are drawn later, on top)
  for (const card of hand) {
    if (card !== draggedCard && card !== selectedCard) {
      card.update();
      if (discardSelection.has(card)) drawCardGlow(card, DISCARD_GLOW);
      card.draw();
    }
  }

  drawCostBadges();
  drawDiscardPanel();

  if (SIMULATION_MODE) {
    // Preserve update callbacks and their ordering.
    // Advance effects without rendering intermediate frames.
    for (let step = 0; step < 120 && effects.length; step++) {
      for (const e of effects) {
        if (!e.done) e.update();
      }
      effects = effects.filter((e) => !e.done);
    }
  } else {
    for (const e of effects) {
      e.update();
      e.draw();
    }
    effects = effects.filter((e) => !e.done);
  }
  pop();

  AchievementNotifications.draw();

  if (gameOverMessage) {
    push();
    fill(255, 205, 90);
    stroke(INK);
    strokeWeight(4); // dark outline so it reads on top of the leaves
    textAlign(LEFT, CENTER);
    textSize(20);
    textStyle(BOLD);
    text(gameOverMessage, 20, 25);
    pop();

    if (!tutorialMode && !isAdventureCombat()) restartButton.draw(true);
    if (
      (pathCombatNodeId || pathBossNodeId) &&
      (enemy.sanity <= 0 || player.sanity <= 0)
    ) {
      drawPathReturnButton();
    }
  }

  if (aimingCard) {
    drawAttackArrow(aimingCard);
  }


  // The selected card is drawn on top of everything else
  if (selectedCard && selectedCard !== draggedCard) {
    selectedCard.update();
    if (discardSelection.has(selectedCard)) {
      drawCardGlow(selectedCard, DISCARD_GLOW);
    } else if (canPlayCard(selectedCard)) {
      drawCardGlow(selectedCard, getGlowColor(selectedCard));
    }
    selectedCard.draw();
  }

  drawDiscardMarks();

  if (draggedCard) {
    draggedCard.update();
    draggedCard.draw();
  }

  drawHoverTooltip();
  drawTutorial();
  drawBossIntro();

  CombatSettings.drawButton();
  CombatSettings.update();

  if (typeof updateCombatKeyboardControls === "function" &&
      !SIMULATION_MODE) {
    updateCombatKeyboardControls();
  }

  if (CombatSettings.drawPaused()) return;

  if (!aimingCard) {
    drawGameCursor(
      CombatSettings.isHovered()
        ? "hover"
        : getCursorMode()
    );
  }
}

// ---------- Turns and actions ----------

function setPhase(phase) {
  combatPhase = phase;
}

// The End Turn button works only on the player's turn while nothing is animating
function canUseButtons() {
  return combatPhase === "playerAction" && !busy && !gameOverMessage;
}

// Cards can be played except during the enemy's turn or an animation
function canMoveCards() {
  return combatPhase === "playerAction" && !busy && !gameOverMessage && cardsToDeal === 0;
}

// Playing a card also needs a free spot in the arena
function canPlayCard(card) {
  if (!card || !canMoveCards()) {
    return false;
  }

  if (card.type === "energy") {
    return player.energy < MAX_ENERGY;
  }
  return board.length < MAX_BOARD;
}

// Effective Energy cost: Bunny combo discount and Rapid Energy / Ancient
// Instinct (next combat card costs less), never below 0.
function getCardCost(card) {
  let cost = activeClassId === "bunny" && card.type === "combat"
    ? bunnyCost(player, card.data)
    : card.data.energyCost ?? 1;
  if (card.type === "combat") {
    cost -= player.nextCombatCostReduction ?? 0;
  }
  return Math.max(0, cost);
}

// Any arena card can attack on player's turn while nothing is animating
function canAim(card) {
  return combatPhase === "playerAction" && board.includes(card) && player.energy >= getCardCost(card) && !busy && !gameOverMessage;
}

function syncPlayerBar() {
  if (player) {
    playerSanity.sanity = player.sanity;
  }
}

// Attack from the plain (non-boss) enemy, used by Normal Battle and the
// tutorial. Same rules as boss attacks: Roar and Unbreakable add together,
// then Bear Hug / Protective subtract, then Armor; Counter Claw strikes back.
function hitPlayer(amount) {
  const incomingDamage = amount;
  const percentage =
    Math.round(((enemy.nextAttackMultiplier ?? 1) - 1) * 100) +
    Math.round(((player.damageReductionMultiplier ?? 1) - 1) * 100);
  amount = Math.floor(amount * Math.max(0, 100 + percentage) / 100) -
    (enemy.nextAttackReduction ?? 0);
  enemy.nextAttackMultiplier = 1;
  enemy.nextAttackReduction = 0;

  const sanityBefore = player.sanity;
  const armorBefore = player.armor ?? 0;

  dealBearDamage(player, Math.max(0, amount));

  recordSharedCombatMetric(player, "hitDamageAttempted", incomingDamage);
  recordSharedCombatMetric(
    player, "hitDamagePrevented",
    Math.max(0, incomingDamage - Math.max(0, amount))
  );
  recordSharedCombatMetric(
    player, "hitSanityDamage",
    Math.max(0, sanityBefore - player.sanity)
  );
  recordSharedCombatMetric(
    player, "hitArmorAbsorbed",
    Math.max(0, armorBefore - (player.armor ?? 0))
  );

  if (player.sanity < sanityBefore) {
    SoundEffects.damage();
  }

  playerSanity.hitTimer = FLASH_FRAMES;
  syncPlayerBar();

  if (player.sanity < sanityBefore || (player.armor ?? 0) < armorBefore) {
    triggerCounterClaw();
  }
}

function getBunnyContext(card) {
  const combo = player.combo ?? 0;
  let overcharge = 0;

  // Use the cost actually paid (a Rapid Energy discount is already used up).
  const cost = Number.isFinite(card.paidCost) ? card.paidCost : getCardCost(card);
  if (card.data.overcharge && cost === 0) {
    overcharge = player.energy;
    player.energy = 0;

    if (typeof CombatTelemetry !== "undefined" &&
        CombatTelemetry.isActive()) {
      CombatTelemetry.add("player.energyOvercharged", overcharge);
      CombatTelemetry.add("player.overchargeActivations");
    }
  }

  return {combo, overcharge};
}

function resolveBossIncomingAttack(damage) {
  if (!activeBoss || !activeBoss.receiveAttack || damage <= 0) {
    if (activeBoss && activeBoss.canReceiveDirectAttack &&
        !activeBoss.canReceiveDirectAttack(enemy)) {

      if (damage > 0) {
        recordSharedCombatMetric(
          enemy, "flightAttacksAvoided", 1
        );

        recordSharedCombatMetric(
          enemy, "flightDamagePrevented", damage
        );
      }

      return 0;
    }
    return damage;
  }

  const result = activeBoss.receiveAttack(enemy, player, damage);

  if (damage > 0 && result?.avoidedByFlight) {
    recordSharedCombatMetric(
      enemy, "flightAttacksAvoided", 1
    );

    recordSharedCombatMetric(
      enemy, "flightDamagePrevented", damage
    );
  }

  if (typeof result === "number") {
    return result;
  }
  if (result && typeof result.remainingDamage === "number") {
    return result.remainingDamage;
  }
  return damage;
}

function useCardAbility(card) {
  const ability = getCombatAbilityFunction(activeClassId, card.data.id);

  if (!ability) {
    // Decks are validated before the fight, so this should never happen.
    // Never invent damage for a card without an ability.
    console.warn("No ability found for card:", card.data.id);
    logEvent(card.name + " has no ability and did nothing", ENEMY_LOG_COLOR);
    return { preMitigationDamage: 0, sanityDamage: 0, armorAbsorbed: 0 };
  }

  const sanityBefore = enemy.sanity;
  const enemyArmorBefore = enemy.armor ?? 0;
  const playerSanityBefore = player.sanity;
  const playerArmorBefore = player.armor ?? 0;
  const bleedBefore = enemy.bleed ?? 0;
  const poisonBefore = enemy.poison ?? 0;

  // Hunter Energy: +damage on the next attack, only if this card costs enough.
  const hunterBonus = player.hunterBonus ?? 0;
  const hunterEligible = hunterBonus > 0 &&
    (card.data.energyCost ?? 1) >= (player.hunterMinCost ?? 2);
  if (hunterEligible) {
    player.nextAttackBonus = (player.nextAttackBonus ?? 0) + hunterBonus;
  }
  const flatBonusBefore = player.nextAttackBonus ?? 0;

  // Adventure damage, healing and armor modifiers are applied inside the
  // shared ability helpers (bearAttack, healBear, gainBearArmor), once.
  if (activeClassId === "bunny") {
    ability(player, enemy, getBunnyContext(card));
    player.combo = (player.combo ?? 0) + 1;

    recordSharedCombatMetric(player, "comboGenerated", 1);
    recordSharedCombatMetric(player, "comboFromCombatCards", 1);
  } else if (activeClassId === "wolf") {
    ability(player, enemy, { rng: playerEffectRng });
  } else {
    ability(player, enemy);
  }

  const preMitigationDamage = Math.max(
    0, sanityBefore - enemy.sanity
  );

  // Was this card an attack? (it dealt damage, or used up the flat bonus)
  const wasAttack = preMitigationDamage > 0 ||
    (enemy.armor ?? 0) < enemyArmorBefore ||
    (flatBonusBefore !== 0 && (player.nextAttackBonus ?? 0) === 0);
  if (wasAttack) {
    player.hunterBonus = 0; // Hunter Energy is used by the next attack either way
  } else if (hunterEligible) {
    // Not an attack: take the Hunter bonus back out and keep it waiting.
    player.nextAttackBonus = (player.nextAttackBonus ?? 0) - hunterBonus;
  }

  // Bleeding Energy / Venom Energy: the next Bleed or Poison applied gets more.
  if ((enemy.bleed ?? 0) > bleedBefore) addNextBleedBonus();
  if ((enemy.poison ?? 0) > poisonBefore) addNextPoisonBonus();

  if (enemyAIContext) { // visible player actions the enemy AI may learn from
    const attempted = sanityBefore - enemy.sanity;
    if (attempted > 0) enemyAIContext.playerDamageHistory.push(attempted);
    const healed = player.sanity - playerSanityBefore;
    if (healed > 0) {
      enemyAIContext.playerHealingSeen += healed;
      enemyAIContext.playerHealCount++;
    }
    enemyAIContext.playerArmorSeen += Math.max(0, (player.armor ?? 0) - playerArmorBefore);
    if ((player.armor ?? 0) > playerArmorBefore) enemyAIContext.playerArmorCount = (enemyAIContext.playerArmorCount || 0) + 1;
  }

  if (activeBoss && enemy.sanity < sanityBefore) {
    const incomingDamage = sanityBefore - enemy.sanity;
    enemy.sanity = sanityBefore;
    const remainingDamage = resolveBossIncomingAttack(incomingDamage);
    enemy.takeDamage(remainingDamage);
    syncPlayerBar();
  }

  if (
    enemy.sanity < sanityBefore ||
    player.sanity < playerSanityBefore
  ) {
    SoundEffects.damage();
  }

  if (enemy.sanity < sanityBefore) {
    enemy.hitTimer = FLASH_FRAMES;
  }
  if (player.sanity > playerSanityBefore) {
    playerSanity.healTimer = FLASH_FRAMES; // Honey Feast etc.
  }
  syncPlayerBar();

  if (typeof CombatTelemetry !== "undefined" &&
      CombatTelemetry.isActive()) {

    const resolvedDamage =
      Math.max(0, sanityBefore - enemy.sanity);

    const armorAbsorbed =
      Math.max(0, enemyArmorBefore - (enemy.armor ?? 0));

    const healing =
      Math.max(0, player.sanity - playerSanityBefore);

    const armorGenerated =
      Math.max(0, (player.armor ?? 0) - playerArmorBefore);

    const mitigation =
      Math.max(0, preMitigationDamage - resolvedDamage);

    CombatTelemetry.add(
      "player.combatCardsResolved", 1
    );

    CombatTelemetry.add(
      "enemy.resolvedCardSanityDamage", resolvedDamage
    );

    CombatTelemetry.add(
      "enemy.additionalBossMitigation", mitigation
    );

    CombatTelemetry.recordAbility(card.data.id, {
      resolvedDamage,
      preMitigationDamage,
      armorAbsorbed,
      healing,
      armorGenerated,
      additionalBossMitigation: mitigation
    });
  }

  return {
    preMitigationDamage,
    sanityDamage: Math.max(0, sanityBefore - enemy.sanity),
    armorAbsorbed: Math.max(0, enemyArmorBefore - (enemy.armor ?? 0))
  };
}

function addNextBleedBonus() {
  const bonus = player.nextBleedBonus ?? 0;
  if (bonus <= 0) return;
  enemy.bleed = (enemy.bleed ?? 0) + bonus;

  recordSharedCombatMetric(enemy, "bleedApplied", bonus);
  recordSharedCombatMetric(enemy, "bonusBleedApplied", bonus);

  player.nextBleedBonus = 0;
}

function addNextPoisonBonus() {
  const bonus = player.nextPoisonBonus ?? 0;
  if (bonus <= 0) return;
  const poisonBefore = enemy.poison ?? 0;

  enemy.poison = poisonBefore + bonus;

  recordSharedCombatMetric(enemy, "poisonApplied", bonus);
  recordSharedCombatMetric(enemy, "bonusPoisonApplied", bonus);
  recordSharedCombatMetric(enemy, "poisonApplicationEvents", 1);

  if (poisonBefore > 0 && !enemy.poisonAddedThisRound) {
    recordSharedCombatMetric(enemy, "poisonRefreshEvents", 1);
    recordSharedCombatMetric(
      enemy, "poisonStacksRefreshed", poisonBefore
    );
  }

  enemy.poisonAddedThisRound = true;
  player.nextPoisonBonus = 0;
}

// Fires an orb at the target, damage lands on the impact, then the turn passes
function performAttack(actor) {
  const target = actor.side === "player" ? enemy : playerSanity;

  const actionToken = combatActionToken;
  let achievementEffectiveCost = null;
  let actionResolved = false;

  if (actor.side === "player") {
    const cost = getCardCost(actor);
    achievementEffectiveCost = cost;

    for (let i = 0; i < cost; i++) {
      player.energy--;
      const spot = getNextEnergyTarget();
      effects.push(new CrystalShatter(spot.x, spot.y));
    }
    player.nextCombatCostReduction = 0; // the discount is used by this card
    actor.paidCost = cost;

    if (typeof CombatTelemetry !== "undefined" &&
        CombatTelemetry.isActive()) {

      const printed = actor.data.energyCost ?? 1;

      CombatTelemetry.add("player.energySpent", cost);
      CombatTelemetry.add("player.printedCombatCost", printed);
      CombatTelemetry.add(
        "player.energySavedByDiscounts",
        Math.max(0, printed - cost)
      );

      if (cost === 0) {
        CombatTelemetry.add("player.freeCombatCards");
      }
    }
  }
  busy = true;

  effects.push(getAttackEffect(actor, target, () => {
    if (
      actionResolved ||
      actionToken !== combatActionToken ||
      gameOverMessage
    ) return;

    actionResolved = true;

    const sanityBefore = target.sanity;
    const before = captureState();

    if (actor.side === "player") {
      const trackAchievement =
        Boolean(getCombatAbilityFunction(
          activeClassId, actor.data.id
        )) && AchievementCombat.beginAction();

      try {
        const energyBeforeResolution = player.energy;

        const resolution = useCardAbility(actor);

        if (typeof CombatTelemetry !== "undefined" &&
            CombatTelemetry.isActive()) {

          const additionalSpent = Math.max(
            0, energyBeforeResolution - player.energy
          );

          CombatTelemetry.recordAbility(
            "cost:" + actor.data.id, {
              printedCost: actor.data.energyCost ?? 1,
              effectiveCost: achievementEffectiveCost,
              additionalEnergySpent: additionalSpent,
              totalEnergySpent:
                achievementEffectiveCost + additionalSpent
            }
          );
        }

        if (trackAchievement) {
          AchievementCombat.cardResolved({
            type: "combat",
            printedCost: actor.data.energyCost ?? 1,
            effectiveCost: achievementEffectiveCost,
            preMitigationDamage:
              resolution?.preMitigationDamage ?? 0,
            actualDamage: Math.max(
              0, before.enemySanity - Math.max(0, enemy.sanity)
            )
          });

          AchievementCombat.completeAction();
        }
      } catch (error) {
        if (trackAchievement) {
          AchievementCombat.cancelAction();
        }

        throw error;
      }

      if (gameOverMessage) return;

      if (player.sanity <= 0) {
        finishCombat("lost");
        return;
      }
    } else {
      hitPlayer(ATTACK_DAMAGE);
    }

    const damage = sanityBefore - target.sanity;

    if (actor.side === "player") {
      let line = actor.name + ": " + describeResult(before);
      const blockedByArmor = before.enemyArmor - (enemy.armor ?? 0);
      if (blockedByArmor > 0) line += " (" + blockedByArmor + " blocked by Armor)";
      logEvent(line, GOLD);
    } else {
      const blocked = before.armor - (player.armor ?? 0);
      let line = damage > 0 ? "Enemy hit you for " + damage : "Enemy attacked, no damage";
      if (blocked > 0) line += " (" + blocked + " blocked)";
      logEvent(line, ENEMY_LOG_COLOR);
    }

    if (damage > 0) {
      effects.push(new FloatingText(
        "-" + damage,
        target.x,
        target.y,
        [255, 70, 70],
        30
      ));
    } else if (actor.side === "player") {
      effects.push(new FloatingText(actor.name, actor.x, actor.y, [ 255, 210, 110], 22));
    } else {
      effects.push(new FloatingText("Blocked!", target.x, target.y, [180, 200, 255], 26));
    }
    
    if (actor.side === "player") {
      effects.push(new CardShatter(
        actor,
        discardPile.x,
        discardPile.y,
        [205, 70, 50]
      ));

      discardCard(actor);
      tutorialEvent("attack");
      tutorialEvent("use:" + actor.data.id);

      // The player keeps their turn: play more cards or press End Turn.
      busy = false;
      if (checkCombatEnd()) return;

      // Winter Slumber ends the action phase: straight to discard selection.
      if (player.endCombatPhase) {
        player.endCombatPhase = false;
        openDiscardPhase(true);
      }
      return;
    }

    endTurn();
  }));
}

// Ends the fight (or brings in the next path enemy) once someone reaches
// zero Sanity. Returns true when the fight is over. Called right after every
// action, so a lethal hit never waits for End Turn.
function checkCombatEnd() {
  if (gameOverMessage) return true;

  if (enemy.sanity <= 0) {
    // Preserve the existing sequence of path enemies.
    if (
      pathCombatNodeId &&
      pathCombatEnemyIndex + 1 < pathCombatEnemies.length
    ) {
      pathCombatEnemyIndex++;
      enemy = createPathCombatEnemy(pathCombatEnemies[pathCombatEnemyIndex]);
      return false;
    }
    finishCombat("won");
    return true;
  }

  // Reaching zero Sanity means the entire run is lost.
  if (player.sanity <= 0) {
    finishCombat("lost");
    return true;
  }

  return false;
}

// Enemy turn: a short pause, then the enemy acts. Any restart, defeat or
// abandonment changes combatActionToken, so a queued turn never fires late.
function startEnemyTurn() {
  busy = true;
  const actionToken = combatActionToken;
  const act = () => {
    if (actionToken !== combatActionToken || gameOverMessage) return;
    if (combatPaused) { // settings open: wait, then re-check the token
      setTimeout(act, 100);
      return;
    }
    if (player.sanity <= 0 || enemy.sanity <= 0) return;
    if (activeBoss) {
      performBossTurn();
      return;
    }

    const action = enemyAI.chooseAction(enemy.sanity, MAX_SANITY);
    if (action === "heal") {
      enemyHeal();
    } else {
      performAttack(enemy);
    }
  };
  if (SIMULATION_MODE) {
    pendingSimulationEnemyAction = act;
    return;
  }

  setTimeout(act, 700); // pause so the enemy's action does not land on top of the player's
}

// Boss and minion turn: the strategic AI (bossAI.js) chooses legal cards
// from the persistent hand; the shared handlers resolve them.
function performBossTurn() {
  recordSharedCombatMetric(enemy, "turnsStarted", 1);
  if (activeBoss.definition.combatRules.energyResetsEachTurn) {
    recordSharedCombatMetric(
      enemy, "energyExpired", enemy.energy ?? 0
    );

    enemy.energy = 0; // no ordinary carried energy
  }
  if (activeBoss.beginTurn) {
    const playerBefore = player.sanity;
    const enemyBefore = enemy.sanity;

    const energyBeforeBeginTurn = enemy.energy ?? 0;
    const deferredBefore = enemy.nextTurnEnergy ?? 0;

    activeBoss.beginTurn(enemy, player);

    const deferredAfter = enemy.nextTurnEnergy ?? 0;

    recordSharedCombatMetric(
      enemy, "deferredEnergyReleased",
      Math.max(0, deferredBefore - deferredAfter)
    );

    recordSharedCombatMetric(
      enemy, "deferredEnergyScheduled",
      Math.max(0, deferredAfter - deferredBefore)
    );

    recordSharedCombatMetric(
      enemy, "beginTurnEnergyGenerated",
      Math.max(0, (enemy.energy ?? 0) - energyBeforeBeginTurn)
    );

    recordSharedCombatMetric(
      enemy, "beginTurnEnergyConsumed",
      Math.max(0, energyBeforeBeginTurn - (enemy.energy ?? 0))
    );

    recordSharedCombatMetric(
      player, "bossBeginTurnSanityDamage",
      Math.max(0, playerBefore - player.sanity)
    );

    recordSharedCombatMetric(
      enemy, "beginTurnSanityDamage",
      Math.max(0, enemyBefore - enemy.sanity)
    );

    recordSharedCombatMetric(
      enemy, "beginTurnHealing",
      Math.max(0, enemy.sanity - enemyBefore)
    );

    if (
      player.sanity < playerBefore ||
      enemy.sanity < enemyBefore
    ) {
      SoundEffects.damage();
    }
  }
  if (gameOverMessage) return;

  if (player.sanity <= 0) {
    finishCombat("lost");
    return;
  }

  const actionToken = combatActionToken;
  const saved = applyEnemyAttackModifiers();
  let attacked = false; // did the enemy play a combat card?
  let wasHit = false;   // did that attack cost the player Armor or Sanity?
  executeEnemyTurn({
    profile: activeBoss,
    boss: enemy,
    player,
    handState: enemyHandState,
    rng: enemyRng,
    context: enemyAIContext,
    // Lethal (either side), restart or abandonment stops remaining actions.
    isTerminal: () => actionToken !== combatActionToken ||
      Boolean(gameOverMessage) || player.sanity <= 0 || enemy.sanity <= 0,
    onAction: action => {
      if (action.type === "energy" ||
          action.type === "combat") {

        const deferredBefore =
          action.bossBefore.nextTurnEnergy ?? 0;

        const deferredAfter =
          enemy.nextTurnEnergy ?? 0;

        recordSharedCombatMetric(
          enemy, "deferredEnergyScheduled",
          Math.max(0, deferredAfter - deferredBefore)
        );

        recordSharedCombatMetric(
          enemy, "deferredEnergyCancelled",
          Math.max(0, deferredBefore - deferredAfter)
        );
      }

      if (action.type === "energy") {
        recordSharedCombatMetric(enemy, "energyCardsPlayed", 1);

        recordSharedCombatMetric(
          enemy, "energyGenerated",
          Math.max(0, action.energyGained ?? 0)
        );

        recordSharedCombatMetric(
          enemy, "energyConsumedByEnergyCards",
          Math.max(0, -(action.energyGained ?? 0))
        );

        recordSharedCombatMetric(
          enemy, "additionalCardsDrawn", action.drawn ?? 0
        );

        if (typeof CombatTelemetry !== "undefined" &&
            CombatTelemetry.isActive()) {

          CombatTelemetry.recordAbility(
            "enemy:" + activeBoss.id + ":energy:" + action.card.id,
            {
              energyGenerated: Math.max(0, action.energyGained ?? 0),
              cardsDrawn: action.drawn ?? 0,
              netHealing: Math.max(
                0, enemy.sanity - action.bossBefore.sanity
              ),
              netPlayerDamage: Math.max(
                0, action.playerBefore.sanity - player.sanity
              )
            }
          );
        }
      }

      if (action.type === "skip") {
        recordSharedCombatMetric(enemy, "turnsSkipped", 1);

        recordSharedCombatMetric(
          enemy, "cardsDiscardedByAI", action.discarded ?? 0
        );

        if (action.reason === "held its attacks") {
          recordSharedCombatMetric(enemy, "turnsHeld", 1);
        }

        if (action.reason === "no affordable attack") {
          recordSharedCombatMetric(
            enemy, "turnsWithoutAffordableAttack", 1
          );
        }
      }

      if (action.type === "combat") {
        attacked = true;
        const before = action.playerBefore;
        wasHit = (before.sanity ?? 0) + (before.armor ?? 0) >
          (player.sanity ?? 0) + (player.armor ?? 0);
        // Fix an armor-piercing hit before it is logged, so the log shows
        // the damage the player really took.
        applyPiercingReduction(saved, Math.max(0, (before.sanity ?? 0) - (player.sanity ?? 0)));

        recordSharedCombatMetric(player, "bossCombatCardsReceived", 1);

        recordSharedCombatMetric(enemy, "combatCardsPlayed", 1);
        recordSharedCombatMetric(enemy, "energySpent", action.cost ?? 0);

        const postPaymentEnergy =
          (action.bossBefore.energy ?? 0) - (action.cost ?? 0);

        recordSharedCombatMetric(
          enemy, "combatEffectEnergyGenerated",
          Math.max(0, (enemy.energy ?? 0) - postPaymentEnergy)
        );

        recordSharedCombatMetric(
          enemy, "combatEffectEnergyConsumed",
          Math.max(0, postPaymentEnergy - (enemy.energy ?? 0))
        );

        if (action.lethalPlanned) {
          recordSharedCombatMetric(enemy, "lethalPlansExecuted", 1);

          if (player.sanity <= 0) {
            recordSharedCombatMetric(enemy, "lethalPlansSucceeded", 1);
          }
        }

        if (action.inherited) {
          recordSharedCombatMetric(enemy, "inheritedAbilitiesResolved", 1);
        }

        const netDamage = Math.max(
          0, action.playerBefore.sanity - player.sanity
        );

        const netHealing = Math.max(
          0, enemy.sanity - action.bossBefore.sanity
        );

        const netSelfDamage = Math.max(
          0, action.bossBefore.sanity - enemy.sanity
        );

        recordSharedCombatMetric(enemy, "cardNetDamageDealt", netDamage);
        recordSharedCombatMetric(enemy, "cardNetHealing", netHealing);
        recordSharedCombatMetric(enemy, "cardNetSelfDamage", netSelfDamage);

        if (typeof CombatTelemetry !== "undefined" &&
            CombatTelemetry.isActive()) {

          CombatTelemetry.recordAbility(
            "enemy:" + activeBoss.id + ":combat:" + action.card.id,
            {
              energySpent: action.cost ?? 0,
              netDamage,
              netHealing,
              netSelfDamage,
              inherited: action.inherited ? 1 : 0
            }
          );
        }

        recordSharedCombatMetric(
          player, "bossCardNetSanityDamage",
          Math.max(0, (before.sanity ?? 0) - player.sanity)
        );
      }
      revealEnemyAction(action);
    }
  });
  if (actionToken !== combatActionToken) return;
  settleEnemyAttackModifiers(saved, attacked);

  recordSharedCombatMetric(enemy, "turnsCompleted", 1);

  if (attacked) {
    recordSharedCombatMetric(enemy, "turnsWithCombat", 1);
  } else {
    recordSharedCombatMetric(enemy, "turnsWithoutCombat", 1);
  }

  if (attacked && wasHit) triggerCounterClaw();
  syncPlayerBar();
  endTurn();
}

// Roar and Bear Hug (and Protective Energy) weaken the enemy's next attack;
// Unbreakable lowers the damage the player takes. Every boss damage helper
// already reads player.damageReductionMultiplier, so for the enemy's turn:
// - the percentages are added together (#39 additive rule) into that value;
// - the flat reduction becomes temporary Armor that absorbs damage before
//   the player's real Armor (the same result as subtracting it first).
// The boss files are not changed. settleEnemyAttackModifiers() undoes this.
function applyEnemyAttackModifiers() {
  const saved = {
    reductionMultiplier: player.damageReductionMultiplier ?? 1,
    enemyMultiplier: enemy.nextAttackMultiplier ?? 1,
    flatReduction: Math.max(0, enemy.nextAttackReduction ?? 0),
    armor: player.armor ?? 0
  };

  const percentage =
    Math.round((saved.reductionMultiplier - 1) * 100) +
    Math.round((saved.enemyMultiplier - 1) * 100);
  player.damageReductionMultiplier = Math.max(0, 1 + percentage / 100);

  // Owl and Wolf helpers also read the enemy's own multiplier: clear it so
  // Roar is not applied twice.
  enemy.nextAttackMultiplier = 1;
  enemy.nextAttackReduction = 0;
  player.armor = saved.armor + saved.flatReduction;
  return saved;
}

// An armor-piercing attack skips Armor, so the temporary Armor (the flat
// reduction) could not absorb it: give back up to the unused reduction from
// the Sanity it took, and use up that much of the temporary Armor.
function applyPiercingReduction(saved, sanityLost) {
  const unusedReduction = Math.max(0, (player.armor ?? 0) - saved.armor);
  if (unusedReduction <= 0 || sanityLost <= 0 || player.sanity <= 0) return;
  const refund = Math.min(unusedReduction, sanityLost);
  const sanityBeforeRefund = player.sanity;

  player.sanity = Math.min(player.maxSanity, player.sanity + refund);
  player.armor -= refund;

  recordSharedCombatMetric(
    player, "piercingReductionRefund",
    Math.max(0, player.sanity - sanityBeforeRefund)
  );
}

function settleEnemyAttackModifiers(saved, attacked) {
  if (attacked) {
    const unusedTemporaryArmor = Math.min(
      saved.flatReduction,
      Math.max(0, (player.armor ?? 0) - saved.armor)
    );

    recordSharedCombatMetric(
      player, "bossFlatReductionAvailable",
      saved.flatReduction
    );

    recordSharedCombatMetric(
      player, "bossFlatReductionConsumed",
      saved.flatReduction - unusedTemporaryArmor
    );

    recordSharedCombatMetric(
      player, "bossNetArmorLost",
      Math.max(0, saved.armor - (player.armor ?? 0))
    );
  }

  // Temporary Armor is used up first; whatever is left of it disappears.
  player.armor = Math.min(saved.armor, player.armor ?? 0);
  player.damageReductionMultiplier = saved.reductionMultiplier; // Unbreakable stays for the round

  if (!attacked) {
    // No attack this turn: the weakening waits for the enemy's next attack.
    enemy.nextAttackMultiplier = saved.enemyMultiplier;
    enemy.nextAttackReduction = saved.flatReduction;
  }
}

// Counter Claw: after the enemy's attack lands, strike back once.
// Counter damage never triggers another counter.
function triggerCounterClaw() {
  if (!player.counterReady || player.sanity <= 0 || enemy.sanity <= 0) return;

  player.counterReady = false;
  const counterRequested = player.counterDamage ?? 20;
  const amount = resolveBossIncomingAttack(counterRequested);
  const before = enemy.sanity;
  const armorBeforeCounter = enemy.armor ?? 0;

  dealBearDamage(enemy, amount);
  const dealt = before - enemy.sanity;

  recordSharedCombatMetric(player, "counterClawActivations", 1);
  recordSharedCombatMetric(enemy, "counterDamageAttempted", counterRequested);
  recordSharedCombatMetric(enemy, "counterSanityDamage", dealt);
  recordSharedCombatMetric(
    enemy, "counterArmorAbsorbed",
    Math.max(0, armorBeforeCounter - (enemy.armor ?? 0))
  );
  recordSharedCombatMetric(
    enemy, "counterDamageMitigated",
    Math.max(0, counterRequested - amount)
  );

  logEvent("Counter Claw struck back for " + dealt, GOLD);
  if (dealt > 0) {
    enemy.hitTimer = FLASH_FRAMES;
    effects.push(new FloatingText("-" + dealt, enemy.x, enemy.y, [255, 70, 70], 30));
  }
}

// Visible status changes caused by one enemy action, for the battle log.
function describeEnemyStatusChanges(action) {
  const parts = [];
  const p0 = action.playerBefore, b0 = action.bossBefore;
  const delta = (label, before, after) => {
    const change = (after ?? 0) - (before ?? 0);
    if (change !== 0) parts.push(label + (change > 0 ? " +" : " ") + change);
  };
  delta("Decay", p0.decay, player.decay);
  delta("Leeching Poison", p0.leechingPoison, player.leechingPoison);
  delta("Spikes", b0.spikes, enemy.spikes);
  delta("Corrupted Spikes", b0.corruptedSpikes, enemy.corruptedSpikes);
  delta("pending Exhaustion", b0.pendingExhaustion, enemy.pendingExhaustion);
  if (!p0.withering && player.withering) parts.push("you are Withering");
  if (!b0.withering && enemy.withering) parts.push("self-Withering");
  if (!b0.flight && enemy.flight) parts.push("Flight");
  if (!b0.greed && enemy.greed) parts.push("Greed");
  if ((enemy.instability ?? 0) > (b0.instability ?? 0)) parts.push("Instability " + enemy.instability);
  if ((player.nextAttackMultiplier ?? 1) < (p0.nextAttackMultiplier ?? 1)) parts.push("your next attack weakened");
  if ((player.nextArmorMultiplier ?? 1) < (p0.nextArmorMultiplier ?? 1)) parts.push("your next Armor weakened");
  if ((player.healingReductionTurns ?? 0) > (p0.healingReductionTurns ?? 0) ||
      (player.nextHealingMultiplier ?? 1) < (p0.nextHealingMultiplier ?? 1)) parts.push("your healing reduced");
  return parts.length ? " (" + parts.join(", ") + ")" : "";
}

// Reveals only what the enemy actually did; its hand stays hidden.
function revealEnemyAction(action) {
  syncPlayerBar();
  const who = enemy.name;
  if (action.type === "skip") {
    let line = who + " did not attack (" + action.reason + ")";
    if (action.discarded) {
      line += " and discarded " + action.discarded + " card" + (action.discarded === 1 ? "" : "s");
    }
    logEvent(line, ENEMY_LOG_COLOR);
    effects.push(new FloatingText("No attack", enemy.x, enemy.y + 70, [200, 180, 255], 20));
    return;
  }

  const damage = action.playerBefore.sanity - player.sanity;
  const healed = enemy.sanity - action.bossBefore.sanity;
  const absorbed = Math.max(0, (action.playerBefore.armor ?? 0) - (player.armor ?? 0));
  let line = who + " played " + action.definition.name;
  if (action.type === "energy") line += " (+" + action.energyGained + " energy)";
  if (action.drawn) line += ", drew " + action.drawn;
  if (damage > 0) line += ", " + damage + " damage";
  if (absorbed > 0) line += " (" + absorbed + " blocked)";
  if (action.type === "combat" && damage <= 0 && absorbed <= 0 &&
      action.playerBefore.sanity === player.sanity) line += ", no damage";
  if (healed > 0) line += ", restored " + healed;
  if (healed < 0) line += ", hurt itself for " + (-healed);
  if (action.inherited) {
    line += "; inherited " + action.inherited.abilityName +
      " (" + action.inherited.sourceName + ")";
  }
  logEvent(line + describeEnemyStatusChanges(action), ENEMY_LOG_COLOR);
  if (damage > 0 || healed < 0) SoundEffects.damage();

  if (action.type === "combat") {
    effects.push(new FloatingText(action.definition.name, enemy.x, enemy.y + 70, [255, 190, 140], 20));
  }
  if (damage > 0) {
    playerSanity.hitTimer = FLASH_FRAMES;
    effects.push(new FloatingText("-" + damage, playerSanity.x, playerSanity.y, [255, 70, 70], 30));
  }
  if (healed > 0) {
    enemy.healTimer = FLASH_FRAMES;
    effects.push(new FloatingText("+" + healed, enemy.x + 60, enemy.y, [120, 230, 120], 26));
  } else if (healed < 0) {
    enemy.hitTimer = FLASH_FRAMES;
  }
}

// Spiky Beast (and the Wolf's inherited Spikes): every player healing effect
// purifies Spikes, the allowance and untransferred Corrupted Spikes, even at
// full Sanity. Corruption already transferred to the player remains.
function onPlayerHealingEffect(target) {
  if (!enemy || target !== player || !activeBoss) return;
  if (activeBoss.id !== "corruptedSpikyBeast" && activeBoss.id !== "corruptedWolf") return;
  const removed = corruptedSpikyBeastPurify(enemy);
  if (removed > 0) logEvent("Your healing purified " + removed + " Spikes", STATUS_LOG_COLOR);
}

function enemyHeal() {
  effects.push(new HealBurst(enemy, () => {
    const before = enemy.sanity;
    enemy.heal(HEAL_AMOUNT);
    logEvent("Enemy healed: " + (enemy.sanity - before), ENEMY_LOG_COLOR);
    endTurn();
  }));
}

function tickBleed(target) {
  const stacks = target.bleed ?? 0;
  if (stacks <= 0) {
    return;
  }

  const sanityBeforeBleed = target.sanity;
  const armorBeforeBleed = target.armor ?? 0;

  dealBearDamage(target, stacks);
  target.bleed = stacks - 1;

  recordSharedCombatMetric(target, "bleedTicks", 1);
  recordSharedCombatMetric(target, "bleedDamageAttempted", stacks);
  recordSharedCombatMetric(
    target, "bleedSanityDamage",
    Math.max(0, sanityBeforeBleed - target.sanity)
  );
  recordSharedCombatMetric(
    target, "bleedArmorAbsorbed",
    Math.max(0, armorBeforeBleed - (target.armor ?? 0))
  );
  recordSharedCombatMetric(target, "bleedStacksDecayed", 1);

  if (typeof emitAchievementEvent === "function") {
    emitAchievementEvent("bleedDamage", {
      target,
      amount: Math.max(
        0, sanityBeforeBleed - target.sanity
      ),
      immediate: false
    });
  }
}

// End of a round (after the enemy acts). Periodic effects resolve enemy
// first, then player; a lethal result stops the remaining effects and
// endTurn()/finishCombat() report exactly one terminal result.
function endRound() {
  const enemyBefore = enemy.sanity;
  const playerBefore = player.sanity;
  const enemySource = statusSource(enemy); // named before the stacks tick down
  const playerSource = statusSource(player);

  try {
    // 1. Enemy periodic effects.
    tickBleed(enemy);
    if (activeClassId === "bunny") {
      bunnyEndRound(player, enemy); // player's poison on the enemy; combo resets
    }
    if (gameOverMessage || enemy.sanity <= 0) return; // endTurn() reports the win

    // 2. Player periodic effects (bleed, Decay, Leeching Poison). Minion
    //    periodic damage is already scaled at its source.
    tickBleed(player);
    if (activeBoss && activeBoss.periodic) {
      const energyBefore = enemy.energy ?? 0;
      const deferredBefore = enemy.nextTurnEnergy ?? 0;
      const playerSanityBefore = player.sanity;
      const enemySanityBefore = enemy.sanity;

      activeBoss.periodic(enemy, player);

      recordSharedCombatMetric(
        enemy, "periodicEnergyGenerated",
        Math.max(0, (enemy.energy ?? 0) - energyBefore)
      );

      recordSharedCombatMetric(
        enemy, "periodicEnergyConsumed",
        Math.max(0, energyBefore - (enemy.energy ?? 0))
      );

      recordSharedCombatMetric(
        enemy, "deferredEnergyScheduled",
        Math.max(0, (enemy.nextTurnEnergy ?? 0) - deferredBefore)
      );

      recordSharedCombatMetric(
        enemy, "deferredEnergyCancelled",
        Math.max(0, deferredBefore - (enemy.nextTurnEnergy ?? 0))
      );

      recordSharedCombatMetric(
        enemy, "periodicNetDamageDealt",
        Math.max(0, playerSanityBefore - player.sanity)
      );

      recordSharedCombatMetric(
        enemy, "periodicNetHealing",
        Math.max(0, enemy.sanity - enemySanityBefore)
      );

      recordSharedCombatMetric(
        enemy, "periodicNetSelfDamage",
        Math.max(0, enemySanityBefore - enemy.sanity)
      );
    }
    if (player.sanity <= 0) {
      finishCombat("lost");
      return;
    }

    // 3. Round bookkeeping: class resets, the enemy's end of turn, the start
    //    of the player's next turn, and the enemy's hand recycle/refill.
    if (activeClassId === "wolf") {
      wolfEndRound(player);
    }
    if (activeBoss && activeBoss.endTurn) {
      const energyBefore = enemy.energy ?? 0;
      const deferredBefore = enemy.nextTurnEnergy ?? 0;

      activeBoss.endTurn(enemy, player);

      recordSharedCombatMetric(
        enemy, "endTurnEnergyGenerated",
        Math.max(0, (enemy.energy ?? 0) - energyBefore)
      );

      recordSharedCombatMetric(
        enemy, "endTurnEnergyRemoved",
        Math.max(0, energyBefore - (enemy.energy ?? 0))
      );

      recordSharedCombatMetric(
        enemy, "deferredEnergyScheduled",
        Math.max(0, (enemy.nextTurnEnergy ?? 0) - deferredBefore)
      );

      recordSharedCombatMetric(
        enemy, "deferredEnergyCancelled",
        Math.max(0, deferredBefore - (enemy.nextTurnEnergy ?? 0))
      );
    }
    if (activeBoss && activeBoss.beginPlayerTurn) {
      activeBoss.beginPlayerTurn(enemy, player);
    }
    if (enemyHandState) {
      const retained = enemyHandState.hand.length;
      const recycled = enemyHandState.discard.length;

      enemyHandEndRound(enemyHandState, enemyRng);

      recordSharedCombatMetric(
        enemy, "handRecycleEvents", 1
      );

      recordSharedCombatMetric(
        enemy, "cardsRetained", retained
      );

      recordSharedCombatMetric(
        enemy, "cardsRecycled", recycled
      );

      recordSharedCombatMetric(
        enemy, "roundCardsDrawn",
        enemyHandState.hand.length - retained
      );
    }

    // 4. Energy does not carry over, for either side. The only exceptions are
    //    Reserve Energy (keep up to its amount) and Patient Energy (+1 next round).
    const carried = Math.min(player.energy ?? 0, player.carryEnergy ?? 0);

    if (typeof CombatTelemetry !== "undefined" &&
        CombatTelemetry.isActive()) {

      const expired = Math.max(0, (player.energy ?? 0) - carried);
      const scheduled = player.nextRoundEnergy ?? 0;
      const generated = Math.min(MAX_ENERGY - carried, scheduled);

      CombatTelemetry.add("player.energyExpired", expired);
      CombatTelemetry.add("player.energyCarried", carried);
      CombatTelemetry.add("player.deferredEnergyRequested", scheduled);
      CombatTelemetry.add("player.deferredEnergyGenerated", generated);
      CombatTelemetry.add(
        "player.deferredEnergyOverflow",
        Math.max(0, scheduled - generated)
      );
      CombatTelemetry.add("player.energyRoundResets");
    }

    player.energy = Math.min(MAX_ENERGY, carried + (player.nextRoundEnergy ?? 0));
    player.carryEnergy = 0;
    player.nextRoundEnergy = 0;

    recordSharedCombatMetric(
      enemy, "energyExpired", enemy.energy ?? 0
    );

    recordSharedCombatMetric(enemy, "energyRoundResets", 1);

    enemy.energy = 0;

    // 5. Round-limited Bear effects: Unbreakable lasts one round, and an
    //    unused Counter Claw is disarmed.
    if ((player.damageReductionRounds ?? 0) > 0) {
      player.damageReductionRounds--;
      if (player.damageReductionRounds === 0) {
        player.damageReductionMultiplier = 1;
      }
    }
    if (player.counterReady) {
      recordSharedCombatMetric(
        player, "counterClawExpiredUnused", 1
      );
    }
    player.counterReady = false;
  } finally {
    showStatusDamage(enemy, enemyBefore - enemy.sanity);
    showStatusDamage(playerSanity, playerBefore - player.sanity);
    if (enemy.sanity > enemyBefore) enemy.healTimer = FLASH_FRAMES;

    if (enemyBefore > enemy.sanity) logEvent("Enemy took " + (enemyBefore - enemy.sanity) + " from " + enemySource, STATUS_LOG_COLOR);
    if (playerBefore > player.sanity) logEvent("You took " + (playerBefore - player.sanity) + " from " + playerSource, STATUS_LOG_COLOR);
    syncPlayerBar();
  }
}

// "bleed", "poison" or "bleed + poison", for the log
function statusSource(target) {
  const kinds = [];
  if ((target.bleed ?? 0) > 0) kinds.push("bleed");
  if ((target.poison ?? 0) > 0) kinds.push("poison");
  if ((target.decay ?? 0) > 0) kinds.push("Decay");
  if ((target.leechingPoison ?? 0) > 0) kinds.push("Leeching Poison");
  return kinds.join(" + ") || "status";
}

// Green damage number + flash for damage from status effects
function showStatusDamage(target, amount) {
  if (amount <= 0) return;

  SoundEffects.damage();

  effects.push(new FloatingText("-" + amount, target.x + 60, target.y, [150, 230, 90], 26));
  target.hitTimer = FLASH_FRAMES;
}

// Checks for a winner, then passes the turn to the other side
function endTurn() {
  if (gameOverMessage) return;

  const enemyJustActed = combatPhase === "enemyAction";
  const playerJustActed =
    combatPhase === "playerAction" || combatPhase === "playerDiscard";

  if (playerJustActed && activeBoss && activeBoss.endPlayerTurn) {
    // End of the player's turn: effects that last for "the player's next
    // turn" (Withering, healing reduction, the enemy's Flight) expire now.
    activeBoss.endPlayerTurn(enemy, player);
  }

  // A lethal action ends the fight before any periodic effect resolves.
  if (checkCombatEnd()) return;

  // Player's turn is over: the enemy acts.
  if (playerJustActed) {
    AchievementCombat.resetTurn();
    setPhase("enemyAction");
    busy = false;
    startEnemyTurn();
    return;
  }

  // The enemy has acted: periodic effects and resets, then the next round.
  if (enemyJustActed) {
    endRound();
    if (checkCombatEnd()) return;
  }

  busy = false;
  if (enemyJustActed) {
    tutorialEvent("enemyTurnDone");
  }
  startNextRound();
}

// End of round, part 2: the discard pile goes back into the deck, the deck
// is shuffled (even if it was not empty), and the hand is refilled to seven.
// Cards kept in hand stay; only the missing slots are drawn. The player's
// next turn starts when the last card is dealt (see dealCards).
function startNextRound() {
  setPhase("roundEnd");

  const recycled = discard.splice(0);
  if (tutorialMode) {
    // The tutorial keeps its scripted order: used cards go to the bottom.
    deck.unshift(...recycled);
  } else {
    deck.push(...recycled);
    bossAIShuffle(deck, playerRng);
  }

  const actionToken = combatActionToken;
  const refill = () => {
    if (actionToken !== combatActionToken || gameOverMessage) return;
    cardsToDeal = Math.max(0, START_HAND_SIZE - hand.length);
    guaranteeEnergyDraw(cardsToDeal);
    dealTimer = 0;
    if (cardsToDeal === 0) setPhase("playerAction");
  };

  if (recycled.length > 0) {
    // The used cards fly from the discard pile to the deck first.
    effects.push(new SwirlShuffle(deckPile, refill, discardPile));
  } else {
    refill();
  }
}

// A new round always lets the player attack: after the refill the hand holds
// at least one energy card, and enough energy cards to pay for its cheapest
// combat card. When the kept hand plus the cards about to be drawn fall
// short, the nearest energy cards deeper in the deck are swapped into the
// draw, replacing the most expensive combat cards being drawn. Nothing else
// in the shuffled order moves, so seeded fights stay reproducible. The
// tutorial keeps its scripted order. Returns the number of swaps made.
function guaranteeEnergyDraw(count) {
  if (tutorialMode || count <= 0 || deck.length === 0) return 0;

  const firstDrawn = Math.max(0, deck.length - count); // cards are drawn from the end
  const coming = () => [...hand, ...deck.slice(firstDrawn)];
  const enough = () => {
    const cards = coming();
    const energyCards = cards.filter(card => card.type === "energy");
    if (energyCards.length === 0) return false;
    const costs = cards.filter(card => card.type === "combat").map(getCardCost);
    if (costs.length === 0) return true;
    const energy = energyCards.reduce((sum, card) => sum + (card.data.energyProvided ?? 1), 0);
    return energy >= Math.min(...costs);
  };

  let swaps = 0;
  let source = firstDrawn - 1; // next deck position to look for an energy card
  while (!enough()) {
    while (source >= 0 && deck[source].type !== "energy") source--;
    if (source < 0) break; // no energy left below the draw

    // Replace the most expensive combat card that is about to be drawn.
    let slot = -1;
    for (let i = firstDrawn; i < deck.length; i++) {
      if (deck[i].type === "combat" &&
          (slot === -1 || getCardCost(deck[i]) > getCardCost(deck[slot]))) {
        slot = i;
      }
    }
    if (slot === -1) break; // nothing in the draw can be replaced

    [deck[source], deck[slot]] = [deck[slot], deck[source]];
    source--;
    swaps++;
  }
  return swaps;
}

// ---------- Discard phase ----------

// End Turn (or Winter Slumber): arena cards go back to the hand, then the
// player picks cards to discard (Confirm), keeps everything (Skip) or goes
// back to playing cards (Cancel, not after Winter Slumber).
function openDiscardPhase(forced = false) {
  if (combatPhase !== "playerAction" || gameOverMessage) return;

  cardsReturnedFromArena = [...board];
  for (const card of board) {
    hand.push(card);
  }
  board = [];
  aimingCard = null;
  discardSelection = new Set();
  discardForced = forced;
  setPhase("playerDiscard");
  layoutHand();
  tutorialEvent("openDiscard");
}

function toggleDiscardSelection(card) {
  if (discardSelection.has(card)) {
    discardSelection.delete(card);
  } else {
    discardSelection.add(card);
  }
}

function confirmDiscardPhase() {
  if (combatPhase !== "playerDiscard") return;

  const chosen = hand.filter(card => discardSelection.has(card));
  for (const card of chosen) {
    hand.splice(hand.indexOf(card), 1);
    discard.push(card);
    effects.push(new CardShatter(
      card,
      discardPile.x,
      discardPile.y,
      [150, 120, 200]
    ));
  }
  if (chosen.length > 0) {
    logEvent(
      "You discarded " + chosen.length + " card" + (chosen.length === 1 ? "" : "s"),
      CREAM
    );
  }
  finishDiscardPhase();
}

function skipDiscardPhase() {
  if (combatPhase !== "playerDiscard") return;
  discardSelection = new Set();
  finishDiscardPhase();
}

function cancelDiscardPhase() {
  if (combatPhase !== "playerDiscard" || discardForced) return;

  // Put the arena cards back exactly as they were.
  for (const card of cardsReturnedFromArena) {
    const index = hand.indexOf(card);
    if (index === -1) continue;
    hand.splice(index, 1);
    board.push(card);
    card.targetW = BOARD_W;
    card.targetH = BOARD_H;
  }
  cardsReturnedFromArena = [];
  discardSelection = new Set();
  setPhase("playerAction");
  layoutBoard();
  layoutHand();
}

function finishDiscardPhase() {
  discardSelection = new Set();
  cardsReturnedFromArena = [];
  discardForced = false;
  layoutHand();
  tutorialEvent("discardDone");
  logEvent("You ended your turn", CREAM);
  endTurn();
}

function isDiscardButtonEnabled(button) {
  if (combatPhase !== "playerDiscard" || busy) return false;
  if (button.action === "confirmDiscard") return discardSelection.size > 0;
  if (button.action === "cancelDiscard") return !discardForced;
  return true;
}

// Clicks during the discard phase: the three buttons, or a hand card to
// select or unselect it.
function discardMousePressed() {
  for (const b of discardButtons) {
    if (!b.contains(mouseX, mouseY) || !isDiscardButtonEnabled(b)) continue;
    SoundEffects.button();
    if (b.action === "confirmDiscard") confirmDiscardPhase();
    else if (b.action === "skipDiscard") skipDiscardPhase();
    else cancelDiscardPhase();
    return;
  }

  if (busy) return;
  const card = selectedCard && isOverHandCard(selectedCard)
    ? selectedCard
    : hand.find(c => isOverHandCard(c));
  if (card) {
    toggleDiscardSelection(card);
    SoundEffects.card();
  }
}

// Panel with instructions and the three buttons, in the empty arena.
function drawDiscardPanel() {
  if (combatPhase !== "playerDiscard") return;

  push();
  rectMode(CENTER);
  fill(32, 18, 42, 225);
  stroke(GOLD);
  strokeWeight(2);
  rect(arena.x, arena.y, 380, 120, 10);

  noStroke();
  fill(CREAM);
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  textSize(16);
  const count = discardSelection.size;
  text(
    discardForced ? "Winter Slumber: your actions are over" : "Choose cards to discard",
    arena.x, arena.y - 38
  );
  textStyle(NORMAL);
  textSize(13);
  text(
    count === 0
      ? "Click cards in your hand. Kept cards stay for next round."
      : count + " card" + (count === 1 ? "" : "s") + " selected",
    arena.x, arena.y - 14
  );
  pop();

  for (const b of discardButtons) {
    b.draw(isDiscardButtonEnabled(b));
  }
}

// A clear "DISCARD" tag over each selected card (not color alone).
function drawDiscardMarks() {
  if (combatPhase !== "playerDiscard" || discardSelection.size === 0) return;

  push();
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  textSize(12);
  for (const card of discardSelection) {
    const x = card.x;
    const y = card.y - card.h / 2 - 12;
    rectMode(CENTER);
    noStroke();
    fill(150, 30, 40, 230);
    rect(x, y, 70, 18, 5);
    fill(CREAM);
    text("DISCARD", x, y);
  }
  pop();
}

function finishCombat(outcome) {
  // Do not finish the same battle more than once.
  if (gameOverMessage) return;

  // Invalidate delayed actions.
  combatActionToken++;

  if (outcome === "won") {
    if (AchievementCombat.isActive() && player.sanity > 0) {
      const result = AchievementManager.recordEncounterVictory(
        selectedProfile,
        activeClassId,
        {
          runId: pathRunId,
          encounterId: pathEncounterId,
          sanity: player.sanity,
          maxSanity: player.maxSanity,
          armor: player.armor ?? 0
        }
      );

      if (!result.ok) {
        logEvent(
          "Encounter achievement progress could not be saved.",
          [255, 100, 100]
        );
      }
    }

    combatOutcome = "won";
    gameOverMessage = pathBossNodeId
      ? "Boss defeated! You win."
      : pathCombatNodeId
        ? "The encounter is defeated! You win."
        : activeBoss
          ? activeBoss.definition.name + " was defeated! You win."
          : "Enemy went insane! You win.";
    tutorialEvent("win");
  } else {
    combatOutcome = "lost";
    gameOverMessage = "You lost your mind... The adventure has ended.";
  }

  AchievementCombat.stop();

  // Stop ongoing combat actions.
  setPhase("over");
  busy = false;
}

// Banner naming the boss at the start of a boss fight; fades out on its own.
function drawBossIntro() {
  if (bossIntroTimer <= 0 || !activeBoss || !enemy || enemy.isPathMinion) return;
  bossIntroTimer--;
  const shown = BOSS_INTRO_FRAMES - bossIntroTimer;
  const alpha = 255 * Math.min(1, shown / 20, bossIntroTimer / 40);
  push();
  rectMode(CORNER);
  noStroke();
  fill(15, 8, 24, alpha * 0.8);
  rect(0, height / 2 - 70, width, 140);
  textFont("Georgia");
  textAlign(CENTER, CENTER);
  fill(233, 155, 155, alpha);
  textStyle(BOLD);
  textSize(18);
  text("BOSS BATTLE", width / 2, height / 2 - 36);
  fill(255, 224, 160, alpha);
  textSize(44);
  text(enemy.name, width / 2, height / 2 + 12);
  pop();
}

function drawPathReturnButton() {
  const hovered = mouseX >= 200 && mouseX <= 380 &&
    mouseY >= 45 && mouseY <= 85;
  push();
  stroke(hovered ? "#ffe0a0" : "#a779bb");
  strokeWeight(hovered ? 2 : 1.3);
  fill(hovered ? "#654122" : "#21162e");
  rect(200, 45, 180, 40, 8);
  noStroke();
  fill("#fff1bf");
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  textSize(13);
  text("RETURN TO PATH", 290, 65);
  pop();
}

function returnToPathAfterCombat() {
  if (pathCombatResultSubmitted) return;
  pathCombatResultSubmitted = true;
  const result = combatOutcome === "won" ? "won" : "lost";
  const params = new URLSearchParams();
  params.set("pathResult", result);
  params.set("pathNode", pathBossNodeId || pathCombatNodeId);
  if (pathRunId) params.set("runId", pathRunId);
  if (pathEncounterId) params.set("encounterId", pathEncounterId);
  if (selectedProfile && selectedProfile.id) {
    params.set("profile", selectedProfile.id);
  }

  window.location.href = "../index.html?" + params.toString();
}

function drawTurnText() {
  if (gameOverMessage) return;

  let message;
  if (combatPhase === "dealing") message = "Shuffling the deck...";
  else if (combatPhase === "playerDiscard") message = "Discard phase: choose cards to discard";
  else if (combatPhase === "roundEnd") message = "End of round: refilling your hand";
  else if (combatPhase === "enemyAction") message = activeBoss
    ? (enemy.isPathMinion ? enemy.name : activeBoss.definition.name) + "'s turn"
    : "Enemy's turn";
  else if (board.length === 0) message = "Your turn: play cards, then press End Turn";
  else message = "Your turn: drag from any card to attack";

  push();
  fill(CREAM);
  stroke(INK);
  strokeWeight(4); // dark outline so it reads on top of the leaves
  textAlign(LEFT, CENTER);
  textStyle(BOLD);
  textSize(18);
  text(message, 20, 25); // top-left, out of the enemy's way
  pop();
}

// ---------- Mouse ----------

function mousePressed() {
  if (CombatSettings.mousePressed()) return false;
  const pathCombatResult = enemy && player && (
    enemy.sanity <= 0 ? "won" : player.sanity <= 0 ? "lost" : null
  );
  if (
    (pathCombatNodeId || pathBossNodeId) &&
    gameOverMessage &&
    pathCombatResult &&
    mouseX >= 200 && mouseX <= 380 &&
    mouseY >= 45 && mouseY <= 85
  ) {
    returnToPathAfterCombat();
    return;
  }

  if (tutorialMousePressed()) return;
  if (gameOverMessage && !tutorialMode && !isAdventureCombat() &&
      restartButton.contains(mouseX, mouseY)) {
    startBattle();
    return;
  }

  // Discard phase: only card selection and the discard buttons respond.
  if (combatPhase === "playerDiscard") {
    discardMousePressed();
    return;
  }

  // Press on the enlarged hand card: start dragging it
  if (selectedCard && isOverHandCard(selectedCard)) {
    draggedCard = selectedCard;
    draggedFrom = "hand";
    dragOffsetX = mouseX - selectedCard.x;
    dragOffsetY = mouseY - selectedCard.y;
    dragStartX = mouseX;
    dragStartY = mouseY;
    return;
  }

  // Pressing an arena card starts aiming
  for (const card of board) {
    if (combatPhase === "playerAction" && !busy && !gameOverMessage && player.energy < getCardCost(card) && card.contains(mouseX, mouseY)) {
      effects.push(new FloatingText(
        "Needs " + getCardCost(card) + " energy!",
        card.x,
        card.y
      ));

      return;
    }

    if (canAim(card) && card.contains(mouseX, mouseY)) {
      aimingCard = card;
      return;
    }
  }

  // End Turn button
  for (const b of buttons) {
    if (b.contains(mouseX, mouseY) && canUseButtons()) {
      openDiscardPhase();
      return;
    }
  }
}

// Did the mouse actually move since it was pressed? (a plain click doesn't count)
function movedEnough() {
  return dist(mouseX, mouseY, dragStartX, dragStartY) > 20;
}

function mouseDragged() {
  if (SettingsScreen.isOpen()) {
    SettingsScreen.mouseDragged();
    return false;
  }
  if (draggedCard) {
    draggedCard.targetX = mouseX - dragOffsetX;
    draggedCard.targetY = mouseY - dragOffsetY;
  }
}

function mouseReleased() {
  if (SettingsScreen.isOpen()) {
    SettingsScreen.mouseReleased();
    return false;
  }
  // Releasing on the enemy attacks them, releasing anywhere else cancels the arrow
  if (aimingCard) {
    if (enemy.contains(mouseX, mouseY) && canAim(aimingCard)) {
      performAttack(aimingCard);
    }
    aimingCard = null;
    return;
  }
  
  if (draggedCard) {
    if (draggedFrom === "hand" && movedEnough() && canPlayCard(draggedCard) && isOverArena(mouseX, mouseY)) {
      playCard(draggedCard);
      selectedCard = null;
    }
    draggedCard = null;
    draggedFrom = null;
    layoutHand();
  }
}

// ---------- Hovering the hand ----------

// Every frame: enlarge the hand card under the mouse, shrink it when the mouse leaves
function updateHover() {
  if (draggedCard) return; // don't change anything mid-drag

  let hovered = null;
  const mouseOnCanvas = mouseX >= 0 && mouseX <= width && mouseY >= 0 && mouseY <= height;

  if (mouseOnCanvas) {
    if (selectedCard && isOverHandCard(selectedCard)) {
      hovered = selectedCard; // still on the enlarged card: keep it
    } else {
      for (const card of hand) {
        if (isOverHandCard(card)) {
          hovered = card;
          break;
        }
      }
    }
  }

  if (hovered !== selectedCard) {
    selectedCard = hovered;
    layoutHand(); // grow the new one, shrink the old one, move the neighbors
  }
}

// Is the mouse over this hand card?
// Uses where the card is heading (targets), not where it is mid-animation,
// and also counts the card's normal spot in the row, so it doesn't flicker
// while the card grows upward away from the mouse.
function isOverHandCard(card) {
  const overCard =
    abs(mouseX - card.targetX) <= card.targetW / 2 &&
    abs(mouseY - card.targetY) <= card.targetH / 2;

  const overSpot =
    abs(mouseX - card.targetX) <= HAND_W / 2 &&
    mouseY >= HAND_Y - HAND_H / 2;

  return overCard || overSpot;
}

// ---------- Playing cards ----------

// Move a card out of the hand and into the arena
function playCard(card) {
  const handIndex = hand.indexOf(card);

  // Only play a card that is in your hand and allowed.
  if (handIndex === -1 || !canPlayCard(card)) return;

  SoundEffects.card();
  hand.splice(handIndex, 1);

  if (selectedCard === card) {
    selectedCard = null;
  }

  if (card.type === "energy") {
    playEnergyCard(card);
  } else {
    board.push(card);
    card.targetW = BOARD_W;
    card.targetH = BOARD_H;
    layoutBoard();
    tutorialEvent("playCombat");
  }

  layoutHand();
}

function getGlowColor(card) {
  return card.type === "energy" ? ENERGY_GLOW : GOLD_GLOW;
}

// Pulsing glow drawn behind the card
function drawCardGlow(card, rgb) {
  const seconds = millis() / 1000;
  const pulse = (sin(seconds * TWO_PI * 0.5) + 1) / 2;

  push();
  rectMode(CENTER);
  noStroke();

  drawingContext.shadowBlur = 26;
  drawingContext.shadowColor = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${0.6 + 0.4 * pulse})`;
  fill(rgb[0], rgb[1], rgb[2], 150 + 90* pulse);
  const size = card.getDrawSize();
  rect(card.x, card.y, size.w + 8, size.h + 8, size.w * 0.08);
  pop();
}

// Tracks the arena card under the mouse that can attack and enlarges it slightly
function updateArenaHover() {
  hoveredArenaCard = null;

  if (aimingCard) {
    hoveredArenaCard = aimingCard;
  } else {
    for (const card of board) {
      if (canAim(card) && card.contains(mouseX, mouseY)) {
        hoveredArenaCard = card;
      }
    }
  }
  for (const card of board) {
    const grow = card === hoveredArenaCard ? 1.05 : 1;
    card.targetW = BOARD_W * grow;
    card.targetH = BOARD_H * grow;
  }
}

// Point along the arrow's curve, t = 0 at the card, t = 1 at the mouse
function arrowPoint(start, end, t, bend) {
  return {
    x: lerp(start.x, end.x, t) + sin(t * PI) * bend,
    y: lerp(start.y, end.y, t),
  };
}

// Firefly-chain arrow from the aiming card to the mouse
function drawAttackArrow(card) {
  if (card.contains(mouseX, mouseY) || mouseY >= card.y + card.h / 2) {
    return;
  }

  const start = {x: card.x, y: card.y};
  const end = {x: mouseX, y: mouseY};
  const length = dist(start.x, start.y, end.x, end.y);
  const bend = length * 0.12;
  const count = floor(length / 22);
  const c = [255, 220, 120];

  push();
  noStroke();
  blendMode(ADD);

  const flow = (millis() / 450) % 1;

  for (let i = 0; i < count; i++) {
    const t = (i + flow) / count;
    const p = arrowPoint(start, end, t, bend);
    if (dist(p.x, p.y, end.x, end.y) < 34) {
      continue;
    }
    fill(255, 150, 40, 70);
    circle(p.x, p.y, 16);
    fill(c);
    circle(p.x, p.y, 10);
  }
  blendMode(BLEND);
  pop();

  const before = arrowPoint(start, end, 0.95, bend);
  const angle = atan2(end.y - before.y, end.x - before.x);

  push();
  translate(end.x, end.y);
  rotate(angle);
  stroke(INK);
  strokeWeight(2.5);
  fill(c);
  triangle(4, 0, -24, -15, -24, 15);
  pop();

}

// ---------- Layout ----------

// Spread the arena cards evenly, centered
function layoutBoard() {
  const spacing = 180;
  const startX = width / 2 - (board.length - 1) * spacing / 2;

  for (let i = 0; i < board.length; i++) {
    board[i].targetX = startX + i * spacing;
    board[i].targetY = arena.y;
  }
}

// Spread the hand cards across the bottom; the selected card is big and lifted
function layoutHand() {
  const spacing = 90;
  const push = 45; // how far the neighbors move aside
  const startX = width / 2 - (hand.length - 1) * spacing / 2;
  const selectedIndex = hand.indexOf(selectedCard); // -1 if nothing is selected

  for (let i = 0; i < hand.length; i++) {
    const card = hand[i];
    let x = startX + i * spacing;

    if (selectedIndex !== -1) {
      if (i < selectedIndex) x -= push;
      if (i > selectedIndex) x += push;
    }

    card.targetX = x;
    if (card === selectedCard) {
      card.targetW = BIG_W;
      card.targetH = BIG_H;
      card.targetY = HAND_Y - 75; // lifted up over the board
      // keep the big card fully on screen
      card.targetX = constrain(x, BIG_W / 2 + 5, width - BIG_W / 2 - 5);
    } else {
      card.targetW = HAND_W;
      card.targetH = HAND_H;
      card.targetY = HAND_Y;
    }
  }
}

// ---------- Drawing helpers ----------

// The arena: a lighter mossy clearing with a dashed edge showing where cards can be dropped
function drawArenaZone() {
  push();
  rectMode(CENTER);
  noStroke();
  fill(120, 155, 80, 45);
  rect(arena.x, arena.y, arena.w, arena.h, 40);

  noFill();
  stroke(GOLD[0], GOLD[1], GOLD[2], 120);
  strokeWeight(2);
  drawingContext.setLineDash([8, 6]);
  rect(arena.x, arena.y, arena.w, arena.h, 40);
  drawingContext.setLineDash([]);

  if (board.length === 0) {
    noStroke();
    fill(CREAM[0], CREAM[1], CREAM[2], 170);
    textAlign(CENTER, CENTER);
    textSize(14);
    text("Drag cards here", arena.x, arena.y);
  }
  pop();
}

// Your name/class to the left of your Sanity bar, Armor (also 0) to the right.
function drawArmor() {
  if (!player) return;

  push();
  fill(CREAM);
  stroke(INK);
  strokeWeight(4);
  textStyle(BOLD);
  textSize(16);
  textAlign(LEFT, CENTER);
  text("Armor " + (player.armor ?? 0), playerSanity.x + playerSanity.w / 2 + 12, SANITY_BAR_Y);
  textAlign(RIGHT, CENTER);
  text("You", playerSanity.x - playerSanity.w / 2 - 12, SANITY_BAR_Y - 8);
  textStyle(NORMAL);
  textSize(12);
  strokeWeight(3);
  text(classInfo ? classInfo.name || activeClassId : "", playerSanity.x - playerSanity.w / 2 - 12, SANITY_BAR_Y + 9);
  pop();
}

function isOverArena(mx, my) {
  return mx >= arena.x - arena.w / 2 && mx <= arena.x + arena.w / 2 &&
         my >= arena.y - arena.h / 2 && my <= arena.y + arena.h / 2;
}

// What is the mouse over right now?
function getCursorMode() {
  if (draggedCard) return "drag";

  // Same hover check the hand uses, so the orb and the card always agree
  if (selectedCard) return "hover";

  if (hoveredArenaCard) {
    return "hover";
  }

  for (const b of buttons) {
    if (b.contains(mouseX, mouseY) && canUseButtons()) return "hover";
  }

  for (const b of discardButtons) {
    if (b.contains(mouseX, mouseY) && isDiscardButtonEnabled(b)) return "hover";
  }

  if (gameOverMessage && !tutorialMode && !isAdventureCombat() &&
      restartButton.contains(mouseX, mouseY)) return "hover";

  return "normal";
}

function drawEnergyMeter() {
  const currentEnergy = player ? player.energy : 0;
  const x = arena.x + arena.w / 2 + 12;
  const y = 90;
  const g = energyLayer;

  g.clear();

  g.noStroke();
  g.fill(30, 20, 46, 220);
  g.rect(0, 0, g.width, g.height, 12);

  g.fill(CREAM);
  g.textFont("Georgia");
  g.textAlign(CENTER, CENTER);
  g.textSize(14);
  g.text("Energy", g.width / 2, 18);

  drawCrystalMeter(
    g,
    39, 40,
    12, 330,
    currentEnergy,
    MAX_ENERGY,
    {
      gap: 5,
      glow: 0.45,
      animate: true,
      time: millis() / 1000
    }
  );

  g.fill(CREAM);
  g.text(`${currentEnergy} / ${MAX_ENERGY}`, g.width / 2, 390);

  image(g,x, y);
}

function getNextEnergyTarget() {
  const panelX = arena.x + arena.w / 2 + 12;
  const panelY = 90;

  const columnX = 39;
  const columnY = 40;
  const crystalWidth = 12;
  const columnHeight = 330;
  const gap = 5;

  const crystalHeight =
    (columnHeight - gap * (MAX_ENERGY - 1)) / MAX_ENERGY;

  // Fill from the bottom upward.
  const slot = MAX_ENERGY - 1 - player.energy;

  return {
    x: panelX + columnX + crystalWidth / 2,
    y: panelY + columnY + slot * (crystalHeight + gap) + crystalHeight / 2
  };
}

// Applies an energy card's special effect (from energyCards.js).
// Effects that need turn phases (cost reduction, carrying energy) come later.
function applyEnergyEffect(effect) {
  if (!effect) return; // Basic and Double Energy have no effect

  switch (effect.type) {
    case "restoreSanity":
      healBear(player, effect.amount);
      playerSanity.healTimer = FLASH_FRAMES;
      break;

    case "gainArmor":
      gainBearArmor(player, effect.amount);
      break;

    case "conditionalArmor":
      // e.g. Sturdy Energy: armor only if sanity is below 50%
      if (player.sanity < player.maxSanity * effect.condition.value / 100) {
        gainBearArmor(player, effect.amount);
      }
      break;

    case "nextAttackDamage":
      player.nextAttackBonus = (player.nextAttackBonus ?? 0) + effect.amount;
      break;

    case "reduceNextEnemyAttack":
      enemy.nextAttackReduction = (enemy.nextAttackReduction ?? 0) + effect.amount;
      break;

    case "applyPoison":
      bunnyPoison(enemy, effect.amount);
      addNextPoisonBonus();
      break;

    case "nextBleedBonus":      // Bleeding Energy: next Bleed +2
      player.nextBleedBonus = (player.nextBleedBonus ?? 0) + effect.amount;
      break;

    case "nextPoisonBonus":     // Venom Energy: next Poison +2
      player.nextPoisonBonus = (player.nextPoisonBonus ?? 0) + effect.amount;
      break;

    case "reduceNextCombatCost": // Rapid Energy, Ancient Instinct: next combat card -1 (min 0)
      player.nextCombatCostReduction =
        (player.nextCombatCostReduction ?? 0) + effect.amount;
      break;

    case "carryEnergy":         // Reserve Energy: keep up to 1 unspent Energy next round
      player.carryEnergy = (player.carryEnergy ?? 0) + effect.amount;
      break;

    case "nextRoundEnergy":     // Patient Energy: +1 Energy at the start of next round
      player.nextRoundEnergy = (player.nextRoundEnergy ?? 0) + effect.amount;
      break;

    case "conditionalNextAttackDamage": // Hunter Energy: next attack +8 if it costs 2+
      player.hunterBonus = (player.hunterBonus ?? 0) + effect.amount;
      player.hunterMinCost = effect.condition?.value ?? 2;
      break;

    case "nextPackmateDamage":
      player.packmateDamage = (player.packmateDamage ?? 0) + effect.amount;

      recordSharedCombatMetric(
        player, "packmateDamageGenerated", effect.amount
      );

      recordSharedCombatMetric(
        player, "packmateDamageFromEnergy", effect.amount
      );
      break;

    case "nextAttackPackmateChance":
      wolfGain(player, effect.chance * 100); // 0.25 → 25% chance
      break;

    case "additionalPackmate":
    case "guaranteedPackmate":
      wolfGain(player, effect.amount * 100); // 100% = one guaranteed packmate
      break;

    default:
      console.warn("Energy effect not supported yet:", effect.type);
  }

  syncPlayerBar();
}

function playEnergyCard(card) {
  const target = getNextEnergyTarget();

  const actionToken = combatActionToken;
  let actionResolved = false;

  busy = true;

  const shatter = new CardShatter(card, target.x, target.y, [100, 220, 255], () => {
    if (
      actionResolved ||
      actionToken !== combatActionToken ||
      gameOverMessage
    ) return;

    actionResolved = true;

    const trackAchievement = AchievementCombat.beginAction();
    const before = captureState();

    if (activeClassId === "bunny") {
      bunnyRecordEnergyCard(player);
    }

    const playerBefore = player.sanity;
    const enemyBefore = enemy.sanity;
    let achievementEnergyGenerated = 0;

    try {
      // One resolution of the card: its Energy, then its secondary effect.
      const resolveEnergyCard = () => {
        const energyBeforeGeneration = player.energy;

        player.energy = Math.min(player.energy + card.data.energyProvided, MAX_ENERGY);

        if (typeof CombatTelemetry !== "undefined" &&
            CombatTelemetry.isActive()) {

          const requested = card.data.energyProvided;
          const generated = player.energy - energyBeforeGeneration;
          const overflow = Math.max(0, requested - generated);

          CombatTelemetry.add("player.energyCardsPlayed");
          CombatTelemetry.add("player.energyRequested", requested);
          CombatTelemetry.add("player.energyGenerated", generated);
          CombatTelemetry.add("player.energyOverflow", overflow);

          CombatTelemetry.recordAbility("energy:" + card.data.id, {
            energyRequested: requested,
            energyGenerated: generated,
            energyOverflow: overflow
          });
        }

        applyEnergyEffect(card.data.effect);
      };

      // Energy cards resolve exactly once for every class.
      // Wolf Packmates replicate combat effects only.
      resolveEnergyCard();

      achievementEnergyGenerated = Math.max(0, player.energy - before.energy);

      if (trackAchievement) {
        AchievementCombat.cardResolved({
          type: "energy",
          energyGenerated: achievementEnergyGenerated
        });

        AchievementCombat.completeAction();
      }
    } catch (error) {
      if (trackAchievement) {
        AchievementCombat.cancelAction();
      }

      throw error;
    }

    if (
      player.sanity < playerBefore ||
      enemy.sanity < enemyBefore
    ) {
      SoundEffects.damage();
    }
    logEvent(card.name + ": " + describeResult(before), ENERGY_LOG_COLOR);

    tutorialEvent("playEnergy");

    discard.push(card);

    busy = false;
  });
  shatter.mixColors = ENERGY_SHARD_COLORS;
  effects.push(shatter);
}

// ---------- Status panels and battle log (top-left) ----------

const ENEMY_LOG_COLOR = [255, 140, 140];
const STATUS_LOG_COLOR = [150, 230, 90];
const ENERGY_LOG_COLOR = [120, 210, 255];
const LOG_HISTORY = 40;   // events kept (older ones are dropped)
const LOG_LINES = 8;      // lines shown at once; scroll the mouse wheel over the log for older ones
const LOG_WIDTH = 300;
let logScroll = 0;        // how many events back the log view is scrolled
let logBox = null;        // where the log was drawn this frame (for the mouse wheel)

// Adds a line to the battle log; keeps a bounded history.
function logEvent(text, rgb) {
  battleLog.push({ text, rgb });
  if (battleLog.length > LOG_HISTORY) battleLog.shift();
  logScroll = 0; // jump back to the newest line
}

// The enemy's debuffs right now
function nerfSnapshot() {
  return {
    bleed: enemy.bleed ?? 0,
    poison: enemy.poison ?? 0,
    multiplier: enemy.nextAttackMultiplier ?? 1,
    reduction: enemy.nextAttackReduction ?? 0,
  };
}

// Everything a card can change, taken before it is used
function captureState() {
  return {
    enemySanity: enemy.sanity,
    enemyArmor: enemy.armor ?? 0,
    sanity: player.sanity,
    armor: player.armor ?? 0,
    energy: player.energy,
    buffs: buffSnapshot(),
    nerfs: nerfSnapshot(),
  };
}

// Short summary of what changed since `before`, e.g. "15 dmg, +25% Insight"
function describeResult(before) {
  const parts = [];
  const dealt = before.enemySanity - enemy.sanity;
  const healed = player.sanity - before.sanity;
  const armor = (player.armor ?? 0) - before.armor;
  const energy = player.energy - before.energy;
  const nerfs = nerfSnapshot();

  if (dealt > 0) parts.push(dealt + " dmg");
  if (healed > 0) parts.push("+" + healed + " sanity");
  if (armor > 0) parts.push("+" + armor + " armor");
  if (energy > 0) parts.push("+" + energy + " energy");
  parts.push(...describeBuffChange(before.buffs, buffSnapshot()));
  if (nerfs.bleed > before.nerfs.bleed) parts.push("+" + (nerfs.bleed - before.nerfs.bleed) + " bleed");
  if (nerfs.poison > before.nerfs.poison) parts.push("+" + (nerfs.poison - before.nerfs.poison) + " poison");
  if (nerfs.multiplier < before.nerfs.multiplier) parts.push("enemy weakened");
  if (nerfs.reduction > before.nerfs.reduction) parts.push("enemy blunted");

  return parts.length > 0 ? parts.join(", ") : "no effect";
}

// ---------- Status chips, stats and tooltips (#40) ----------
// All values come from the combat engine through statusDescriptors.js;
// drawing and hovering never change combat state.

const CHIP_H = 20;
const CHIP_GAP = 4;
const CHIP_STYLE = {
  buff:      { rgb: [235, 195, 95],  mark: "▲", name: "Buff" },
  debuff:    { rgb: [255, 110, 140], mark: "▼", name: "Debuff" },
  pending:   { rgb: [140, 190, 255], mark: "…", name: "Pending (not active yet)" },
  permanent: { rgb: [200, 140, 255], mark: "∞", name: "Lasts the whole fight" }
};
const ENEMY_PANEL = { x: 578, y: 60, w: 274 };
let statusChipHitboxes = []; // [{ x, y, w, h, tooltip }] rebuilt every frame

function getStatusContextFor(side) {
  return side === "enemy"
    ? {
        owner: "enemy",
        bossId: activeBoss ? activeBoss.id : null,
        isMinion: Boolean(enemy && enemy.isPathMinion),
        minionEffectiveness: enemy ? enemy.effectScale : null
      }
    : { owner: "player", classId: activeClassId, enemyName: enemy ? enemy.name : "the enemy" };
}

function getPlayerStatuses() {
  if (!player || typeof getStatusDescriptors !== "function") return [];
  return getStatusDescriptors(player, getStatusContextFor("player"));
}

function getEnemyStatuses() {
  if (!enemy || typeof getStatusDescriptors !== "function") return [];
  return getStatusDescriptors(enemy, getStatusContextFor("enemy"));
}

function statusTooltip(status) {
  const who = status.owner === "enemy" ? (enemy ? enemy.name : "Enemy") : "You";
  const style = CHIP_STYLE[status.category] || CHIP_STYLE.buff;
  return {
    title: status.label + (status.value ? " " + status.value : ""),
    lines: [
      "On: " + who + " · " + style.name,
      "Lasts: " + status.duration,
      "From: " + status.source,
      status.description
    ],
    rgb: style.rgb
  };
}

// Draws chips left to right, wrapping into at most maxRows rows. Rows grow
// downward (dir 1) or upward (dir -1). What does not fit becomes a
// "+N more" chip (always kept inside maxW) whose tooltip lists the rest.
// Returns the bottom (dir 1) or top (dir -1) y of the last row.
function drawStatusChips(statuses, x, y, maxW, maxRows, dir = 1) {
  if (statuses.length === 0) return y;
  push();
  textFont("Georgia");
  textSize(12);
  textStyle(BOLD);

  const rowY = r => y + dir * r * (CHIP_H + CHIP_GAP) - (dir < 0 ? CHIP_H : 0);
  const chipText = st => (CHIP_STYLE[st.category] || CHIP_STYLE.buff).mark + " " + st.label + (st.value ? " " + st.value : "");
  const moreW = textWidth("+99 more") + 14;

  // 1. Lay the chips out.
  const placed = [];
  let row = 0;
  let cx = x;
  let overflowAt = -1;
  for (let i = 0; i < statuses.length; i++) {
    const w = Math.min(textWidth(chipText(statuses[i])) + 14, maxW);
    if (cx + w > x + maxW) {
      row++;
      cx = x;
    }
    if (row >= maxRows) {
      overflowAt = i;
      break;
    }
    placed.push({ status: statuses[i], row, x: cx, w });
    cx += w + CHIP_GAP;
  }

  // 2. Make room for "+N more" on the last row if needed.
  if (overflowAt !== -1) {
    const lastEnd = () => {
      const last = placed[placed.length - 1];
      return last && last.row === maxRows - 1 ? last.x + last.w + CHIP_GAP : x;
    };
    while (placed.length > 0 && placed[placed.length - 1].row === maxRows - 1 &&
           lastEnd() + moreW > x + maxW) {
      placed.pop();
      overflowAt--;
    }
  }

  // 3. Draw.
  for (const chip of placed) {
    drawOneChip(chip.status, chipText(chip.status), chip.x, rowY(chip.row), chip.w);
  }
  let lastRow = placed.length ? placed[placed.length - 1].row : 0;
  if (overflowAt !== -1) {
    const last = placed[placed.length - 1];
    const moreX = last && last.row === maxRows - 1 ? last.x + last.w + CHIP_GAP : x;
    lastRow = maxRows - 1;
    drawMoreChip(statuses.slice(overflowAt), moreX, rowY(lastRow));
  }
  pop();
  return rowY(lastRow) + (dir > 0 ? CHIP_H : 0);
}

function drawOneChip(status, label, x, y, w) {
  const style = CHIP_STYLE[status.category] || CHIP_STYLE.buff;
  push();
  fill(32, 18, 42, 230);
  stroke(style.rgb[0], style.rgb[1], style.rgb[2]);
  strokeWeight(status.category === "permanent" ? 2.5 : 1.5);
  if (status.category === "pending") drawingContext.setLineDash([4, 3]);
  rect(x, y, w, CHIP_H, 6);
  drawingContext.setLineDash([]);
  noStroke();
  fill(CREAM);
  textAlign(LEFT, CENTER);
  textSize(12);
  textStyle(BOLD);
  // Long text is cut to fit inside the chip; the tooltip shows it in full.
  let shown = label;
  while (shown.length > 3 && textWidth(shown) > w - 12) shown = shown.slice(0, -2) + "…";
  text(shown, x + 7, y + CHIP_H / 2 + 1);
  pop();
  statusChipHitboxes.push({ x, y, w, h: CHIP_H, tooltip: statusTooltip(status) });
}

function drawMoreChip(rest, x, y) {
  const label = "+" + rest.length + " more";
  const w = textWidth(label) + 14;
  push();
  fill(32, 18, 42, 230);
  stroke(CREAM[0], CREAM[1], CREAM[2], 200);
  strokeWeight(1.5);
  rect(x, y, w, CHIP_H, 6);
  noStroke();
  fill(CREAM);
  textAlign(LEFT, CENTER);
  text(label, x + 7, y + CHIP_H / 2 + 1);
  pop();
  statusChipHitboxes.push({
    x, y, w, h: CHIP_H,
    tooltip: {
      title: "More effects",
      lines: rest.map(st => (CHIP_STYLE[st.category] || CHIP_STYLE.buff).mark + " " + st.label + (st.value ? " " + st.value : "") + " · " + st.duration),
      rgb: CREAM
    }
  });
}

// Enemy name, Sanity, Armor, Energy and public pile counts, then its
// effects, to the right of its portrait. The hidden hand is never shown.
function drawEnemyStats() {
  if (!enemy || !player || gameOverMessage && combatPhase !== "over") return;

  const p = ENEMY_PANEL;
  const lines = [
    "Sanity " + Math.max(0, enemy.sanity) + " / " + enemy.maxSanity,
    "Armor " + (enemy.armor ?? 0) + "  ·  Energy " + (enemy.energy ?? 0)
  ];
  if (enemyHandState) {
    lines.push("Hand " + enemyHandState.hand.length + " · Deck " + enemyHandState.drawPile.length +
      " · Discard " + enemyHandState.discard.length);
  }
  const textH = 22 + lines.length * 17;

  push();
  textFont("Georgia");
  fill(32, 18, 42, 210);
  stroke(GOLD[0], GOLD[1], GOLD[2], 170);
  strokeWeight(1.5);
  rect(p.x, p.y, p.w, textH, 8);
  noStroke();
  textAlign(LEFT, TOP);
  fill(GOLD);
  textStyle(BOLD);
  textSize(14);
  let name = enemy.name + (enemy.isPathMinion ? " (minion)" : activeBoss ? " (boss)" : "");
  while (name.length > 4 && textWidth(name) > p.w - 20) name = name.slice(0, -2) + "…";
  text(name, p.x + 10, p.y + 6);
  fill(CREAM);
  textStyle(NORMAL);
  textSize(13);
  lines.forEach((line, i) => text(line, p.x + 10, p.y + 24 + i * 17));
  pop();

  const statuses = getEnemyStatuses().filter(st => st.id !== "armor");
  drawStatusChips(statuses, p.x, p.y + textH + 6, p.w, 6, 1);
}

// Your effects, in up to two rows just above your Sanity bar, across the
// width of the arena (clear of the Energy meter on the right).
function drawPlayerStatusRow() {
  if (!player || !playerSanity) return;
  const statuses = getPlayerStatuses().filter(st => st.id !== "armor");
  const left = arena.x - arena.w / 2 + 10;
  drawStatusChips(statuses, left, SANITY_BAR_Y - playerSanity.h / 2 - 6, arena.w - 20, 2, -1);
}

// Adventure modifiers (separate from this fight's effects), top-left.
function drawAdventureChips(x, y) {
  if (typeof getAdventureDescriptors !== "function") return y;
  const adventure = getAdventureDescriptors(pathAdventureEffects);
  if (adventure.length === 0) return y;
  return drawStatusChips(adventure, x, y, 420, 1, 1) + 6;
}

// Effective cost badge on combat cards whose cost differs from the printed
// cost (Bunny combo, Rapid Energy); "FREE" when it is 0.
function drawCostBadges() {
  if (!player || gameOverMessage) return;
  push();
  textFont("Georgia");
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  for (const card of [...hand, ...board]) {
    if (card.type !== "combat" || card === draggedCard) continue;
    const printed = card.data.energyCost ?? 1;
    const cost = getCardCost(card);
    if (cost === printed) continue;
    const label = cost === 0 ? "FREE" : "Cost " + cost;
    textSize(11);
    const w = textWidth(label) + 12;
    const x = card.x;
    const y = card.y - card.h / 2 + 10; // on the card's top edge
    stroke(INK);
    strokeWeight(1.5);
    fill(cost === 0 ? color(70, 160, 90) : color(60, 120, 170));
    rect(x - w / 2, y - 8, w, 16, 5);
    noStroke();
    fill(CREAM);
    text(label, x, y + 1);
  }
  pop();
}

// Word-wraps text to a pixel width with the current text settings.
function wrapTextLines(str, maxWidth) {
  const words = String(str).split(/\s+/);
  const lines = [];
  let line = "";
  for (const word of words) {
    const next = line ? line + " " + word : word;
    if (textWidth(next) > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

// A tooltip box near (ax, ay), kept fully inside the canvas.
function drawTooltipBox(ax, ay, tip) {
  const w = 270;
  push();
  textFont("Georgia");
  textSize(12);
  textStyle(NORMAL);
  const body = [];
  for (const line of tip.lines) body.push(...wrapTextLines(line, w - 20));
  const h = 30 + body.length * 15 + 6;
  const x = constrain(ax, 6, width - w - 6);
  const y = constrain(ay, 6, height - h - 6);
  const rgb = tip.rgb || GOLD;
  fill(24, 13, 32, 245);
  stroke(rgb[0], rgb[1], rgb[2]);
  strokeWeight(2);
  rect(x, y, w, h, 8);
  noStroke();
  textAlign(LEFT, TOP);
  fill(rgb);
  textStyle(BOLD);
  textSize(14);
  text(tip.title, x + 10, y + 8);
  fill(CREAM);
  textStyle(NORMAL);
  textSize(12);
  body.forEach((line, i) => text(line, x + 10, y + 30 + i * 15));
  pop();
  return { x, y, w, h };
}

function cardTooltip(card) {
  if (!card || !card.data || typeof describeCardForTooltip !== "function") return null;
  const isCombat = card.type === "combat";
  const cost = isCombat ? getCardCost(card) : 0;
  const info = describeCardForTooltip(
    { ...card.data, type: card.type },
    {
      classId: activeClassId,
      cost,
      affordable: isCombat ? (player ? player.energy >= cost : true) : undefined
    }
  );
  return info ? { title: info.title, lines: info.lines, rgb: getGlowColor(card) } : null;
}

function enemyTooltip() {
  const lines = [
    enemy.isPathMinion ? "Minion (uses its boss's deck)" : activeBoss ? "Boss" : "Enemy",
    "Sanity " + Math.max(0, enemy.sanity) + " / " + enemy.maxSanity + "  ·  Armor " + (enemy.armor ?? 0)
  ];
  if (combatPhase === "playerAction") lines.push("Drag from one of your arena cards to here to attack.");
  return { title: enemy.name, lines, rgb: [255, 70, 210] };
}

// One tooltip at most: status chip, then cards, then the enemy portrait.
// Hidden while dragging or aiming, during the enemy's turn animations,
// and after the fight has ended.
function drawHoverTooltip() {
  if (draggedCard || aimingCard || gameOverMessage || CombatSettings.drawPaused()) return;

  for (const box of statusChipHitboxes) {
    if (mouseX >= box.x && mouseX <= box.x + box.w && mouseY >= box.y && mouseY <= box.y + box.h) {
      drawTooltipBox(mouseX + 14, mouseY + 14, box.tooltip);
      return;
    }
  }

  if (selectedCard && hand.includes(selectedCard) && isOverHandCard(selectedCard)) {
    const tip = cardTooltip(selectedCard);
    if (tip) {
      drawTooltipBox(selectedCard.x + BIG_W / 2 + 10, HAND_Y - 75 - BIG_H / 2, tip);
    }
    return;
  }

  for (const card of board) {
    if (card.contains(mouseX, mouseY)) {
      const tip = cardTooltip(card);
      if (tip) drawTooltipBox(card.x + card.w / 2 + 12, card.y - card.h / 2, tip);
      return;
    }
  }

  if (enemy && enemy.contains(mouseX, mouseY)) {
    drawTooltipBox(enemy.x - 290, enemy.y - 40, enemyTooltip());
  }
}

// Top-left: turn text, adventure modifiers, then the log.
function drawStatusPanels() {
  if (!player || !enemy || gameOverMessage) {
    logBox = null;
    return;
  }
  const top = drawAdventureChips(20, 45);
  drawBattleLog(20, top === 45 ? 45 : top);
}

// The newest events, wrapped to fit; the mouse wheel over the log scrolls back.
function drawBattleLog(x, y) {
  if (battleLog.length === 0) {
    logBox = null;
    return;
  }

  push();
  textFont("Georgia");
  textSize(12);
  textStyle(NORMAL);

  // Wrap events from the newest (minus the scroll) backwards until full.
  const end = battleLog.length - logScroll;
  const shown = [];
  for (let i = end - 1; i >= 0 && shown.length < LOG_LINES; i--) {
    const e = battleLog[i];
    const wrapped = wrapTextLines(e.text, LOG_WIDTH - 20);
    for (let j = wrapped.length - 1; j >= 0 && shown.length < LOG_LINES; j--) {
      shown.unshift({ text: wrapped[j], rgb: e.rgb, age: end - 1 - i });
    }
  }

  const lineH = 15;
  const h = 26 + shown.length * lineH;
  fill(32, 18, 42, 230);
  stroke(CREAM[0], CREAM[1], CREAM[2], 130);
  strokeWeight(1.5);
  rect(x, y, LOG_WIDTH, h, 8);

  noStroke();
  textAlign(LEFT, TOP);
  fill(CREAM);
  textStyle(BOLD);
  textSize(11);
  text("LOG", x + 10, y + 7);
  if (battleLog.length > 1) {
    textStyle(NORMAL);
    textAlign(RIGHT, TOP);
    fill(CREAM[0], CREAM[1], CREAM[2], 150);
    text(logScroll > 0 ? "scrolled back · wheel to return" : "scroll for older", x + LOG_WIDTH - 10, y + 7);
    textAlign(LEFT, TOP);
  }

  textSize(12);
  textStyle(NORMAL);
  for (let i = 0; i < shown.length; i++) {
    const line = shown[i];
    fill(line.rgb[0], line.rgb[1], line.rgb[2], max(150, 255 - line.age * 25));
    text(line.text, x + 10, y + 23 + i * lineH);
  }
  pop();

  logBox = { x, y, w: LOG_WIDTH, h };
}

// Mouse wheel over the log scrolls through older events.
function mouseWheel(event) {
  if (SettingsScreen.isOpen()) return false;
  if (!logBox) return;
  if (mouseX < logBox.x || mouseX > logBox.x + logBox.w ||
      mouseY < logBox.y || mouseY > logBox.y + logBox.h) return;
  const step = event.delta > 0 ? -1 : 1; // wheel up shows older events
  logScroll = constrain(logScroll + step, 0, Math.max(0, battleLog.length - 1));
  return false;
}

// Escape opens or closes combat settings.
function keyPressed() {
  if (CombatSettings.keyPressed()) return false;
}
