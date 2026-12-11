// Drag cards from your hand into the arena, drag an arrow to the enemy to attack, press End Turn to pass.

const ATTACK_DAMAGE = 15;
const HEAL_AMOUNT = 12;
const ENEMY_HEAL_THRESHOLD = 0.3;
const MAX_BOARD = 4; // most cards you can have in the arena at once

const START_HAND_SIZE = 7;
const DEAL_DELAY = 15;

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
let currentTurn = null;   // "player", "enemy", or null before the first card is played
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
let bossCombatDeck = [];
let bossCombatDiscard = [];
let bossEnergyDeck = [];
let bossEnergyDiscard = [];
let battleLog = [];
let pathRunId = null;
let pathEncounterId = null;
let pathAdventureEffects = [];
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
function startBattle() {
  AchievementCombat.stop();

  pathCombatEnemyIndex = 0;
  combatActionToken++;
  combatOutcome = null;
  if (pathCombatNodeId) {
    enemy = createPathCombatEnemy(pathCombatEnemies[pathCombatEnemyIndex]);
  } else if (activeBoss) {
    enemy = createBossEnemy(activeBoss);
    bossIntroTimer = BOSS_INTRO_FRAMES; // announce the boss by name
  } else {
    enemy = createPathCombatEnemy(pathCombatEnemies[pathCombatEnemyIndex]);
  }

  activeClassId = tutorialMode ? "bear" : getActiveClassId();
  classInfo = getClass(activeClassId);
  player = classInfo ? createCharacter(activeClassId) : null;
  if (player && (pathCombatNodeId || pathBossNodeId)) {
    const maximumMultiplier = getPathAdventureMultiplier("maximumSanity");
    const baseSanity = player.maxSanity ?? MAX_SANITY;
    player.maxSanity = Math.max(1, Math.round(baseSanity * maximumMultiplier));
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
      cardsToDeal = START_HAND_SIZE;
    }));
  }

  selectedCard = null;
  draggedCard = null;
  busy = false;
  gameOverMessage = classInfo ? null : "This class isn't available yet.";
  currentTurn = null;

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

  if (activeMinion) {
    combatEnemy.name = activeMinion.name;
    combatEnemy.maxSanity = 150;
    combatEnemy.sanity = 150;
    combatEnemy.displaySanity = 150;
    combatEnemy.img = getCardImage(activeMinion.portrait);
  }

  resetBossDecks(null);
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
  resetBossDecks(combatEnemy);
  return combatEnemy;
}

function resetBossDecks(character) {
  bossCombatDeck = character ? character.combatDeck.slice() : [];
  bossEnergyDeck = character ? character.energyDeck.slice() : [];
  if (bossCombatDeck.length) {
    shuffle(bossCombatDeck, true);
  }
  if (bossEnergyDeck.length) {
    shuffle(bossEnergyDeck, true);
  }
  bossCombatDiscard = [];
  bossEnergyDiscard = [];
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

  if (!classInfo) return;

  const battleDeck = getBattleDeck();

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

    console.warn("Unknown card in deck:", id);
  }
  if (!tutorialMode) {
    shuffle(deck, true); // the tutorial keeps its scripted order
  }
}

function drawCard() {
  if (deck.length === 0) {
    if (discard.length === 0) {
      return;
    }
    // Reshuffle: the discard pile becomes the new deck
    deck = discard;
    discard = [];
    shuffle(deck, true);

    // The used cards fly from the discard pile to the deck,
    // and the new card is drawn once they land
    effects.push(new SwirlShuffle(deckPile, () => takeTopCard(), discardPile));
    return;
  }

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
  dealTimer--;
  if (dealTimer <= 0) {
    drawCard();
    cardsToDeal--;
    dealTimer = DEAL_DELAY;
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


  // Hand cards (the selected and dragged ones are drawn later, on top)
  for (const card of hand) {
    if (card !== draggedCard && card !== selectedCard) {
      card.update();
      card.draw();
    }
  }

  for (const e of effects) {
    e.update();
    e.draw();
  }
  effects = effects.filter((e) => !e.done);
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

  // Hovering a card in play shows its info panel
  if (!draggedCard && !aimingCard) {
    for (const card of [...board, enemy]) {
      if (card.contains(mouseX, mouseY)) {
        drawInfoPanel(card);
      }
    }
  }

  // The selected card is drawn on top of everything else
  if (selectedCard && selectedCard !== draggedCard) {
    selectedCard.update();
    if (canPlayCard(selectedCard)) {
      drawCardGlow(selectedCard, getGlowColor(selectedCard));
    }
    selectedCard.draw();
  }

  if (draggedCard) {
    draggedCard.update();
    draggedCard.draw();
  }

  drawTutorial();
  drawBossIntro();

  CombatSettings.drawButton();
  CombatSettings.update();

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

// The End Turn button works only on the player's turn while nothing is animating
function canUseButtons() {
  return currentTurn === "player" && !busy && !gameOverMessage;
}

// Cards can be played except during the enemy's turn or an animation
function canMoveCards() {
  return currentTurn !== "enemy" && !busy && !gameOverMessage && cardsToDeal === 0;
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

function getCardCost(card) {
  if (activeClassId === "bunny" && card.type === "combat") {
    return bunnyCost(player, card.data);
  }
  return card.data.energyCost ?? 1;
}

// Any arena card can attack on player's turn while nothing is animating
function canAim(card) {
  return currentTurn === "player" && board.includes(card) && player.energy >= getCardCost(card) && !busy && !gameOverMessage;
}

function syncPlayerBar() {
  if (player) {
    playerSanity.sanity = player.sanity;
  }
}

function hitPlayer(amount) {
  amount = amount * (enemy.nextAttackMultiplier ?? 1) - (enemy.nextAttackReduction ?? 0);
  enemy.nextAttackMultiplier = 1;
  enemy.nextAttackReduction = 0;

  const sanityBefore = player.sanity;

  dealBearDamage(player, Math.max(0, amount));

  if (player.sanity < sanityBefore) {
    SoundEffects.damage();
  }

  playerSanity.hitTimer = FLASH_FRAMES;
  syncPlayerBar();
}

function getBunnyContext(card) {
  const combo = player.combo ?? 0;
  let overcharge = 0;

  if (card.data.overcharge && getCardCost(card) === 0) {
    overcharge = player.energy;
    player.energy = 0;
  }

  return {combo, overcharge};
}

function resolveBossIncomingAttack(damage) {
  if (!activeBoss || !activeBoss.receiveAttack || damage <= 0) {
    if (activeBoss && activeBoss.canReceiveDirectAttack &&
        !activeBoss.canReceiveDirectAttack(enemy)) {
      return 0;
    }
    return damage;
  }

  const result = activeBoss.receiveAttack(enemy, player, damage);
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
    console.warn("No ability found for card:", card.data.id);
    const sanityBefore = enemy.sanity;
    enemy.takeDamage(ATTACK_DAMAGE);

    if (enemy.sanity < sanityBefore) {
      SoundEffects.damage();
    }

    return;
  }

  const sanityBefore = enemy.sanity;
  const playerSanityBefore = player.sanity;
  // Adventure damage, healing and armor modifiers are applied inside the
  // shared ability helpers (bearAttack, healBear, gainBearArmor), once.
  if (activeClassId === "bunny") {
    ability(player, enemy, getBunnyContext(card));
    player.combo = (player.combo ?? 0) + 1;
  } else {
    ability(player, enemy);
  }

  const preMitigationDamage = Math.max(
    0, sanityBefore - enemy.sanity
  );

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

  return { preMitigationDamage };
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
        const resolution = useCardAbility(actor);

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
      hitPlayer(activeMinion ? activeMinion.damage : ATTACK_DAMAGE);
    }

    const damage = sanityBefore - target.sanity;

    if (actor.side === "player") {
      logEvent(actor.name + ": " + describeResult(before), GOLD);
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
      drawCard();
      tutorialEvent("attack");
      tutorialEvent("use:" + actor.data.id);
    }

    endTurn();
  }));
}

// Enemy turn: a short pause, then it attacks player's sanity bar
function startEnemyTurn() {
  busy = true;
  const actionToken = combatActionToken;
  setTimeout(() => { // pause so the enemy's hit does not land on top of player's
    if (actionToken !== combatActionToken || gameOverMessage) {
      return;
    } 
    if (player.sanity <= 0 || enemy.sanity <= 0) {
      return;
    }
    if (gameOverMessage) {
      busy = false;
      return;
    }
    if (activeBoss) {
      performBossTurn();
      return;
    }
    if (activeMinion) {
      performAttack(enemy);
      return;
    }

    const action = enemyAI.chooseAction(enemy.sanity, MAX_SANITY);
    if (action === "heal") {
      enemyHeal();
    } else {
      performAttack(enemy);
    }
  }, 700);
}

function drawBossCard(deckCards, discardCards) {
  if (deckCards.length === 0 && discardCards.length > 0) {
    deckCards.push(...discardCards.splice(0));
    shuffle(deckCards, true);
  }
  return deckCards.pop() ?? null;
}

function performBossTurn() {
  if (activeBoss.definition.combatRules.energyResetsEachTurn) {
    enemy.energy = 0;
  }
  if (activeBoss.beginTurn) {
    const playerBefore = player.sanity;
    const enemyBefore = enemy.sanity;

    activeBoss.beginTurn(enemy, player);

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

  const combatCardId = drawBossCard(bossCombatDeck, bossCombatDiscard);
  const combatCard = activeBoss.definition.abilities.find(
    card => card.id === combatCardId
  );
  if (combatCardId && !combatCard) {
    console.error("Missing boss combat card:", activeBoss.id, combatCardId);
  }
  const combatCost = combatCard ? (combatCard.energyCost ?? 1) : 0;
  let energyCardsPlayed = 0;

  while (combatCard && enemy.energy < combatCost && energyCardsPlayed < 3) {
    const energyCardId = drawBossCard(bossEnergyDeck, bossEnergyDiscard);
    const energyCard = activeBoss.definition.energyCards.find(
      card => card.id === energyCardId
    );
    if (!energyCard) {
      if (energyCardId) {
        console.error("Missing boss energy card:", activeBoss.id, energyCardId);
      }
      break;
    }

    const energyAbility = activeBoss.energyAbilities[energyCard.id];
    if (typeof energyAbility !== "function") {
      console.error("Missing boss energy ability:", activeBoss.id, energyCard.id);
    } else {
      const playerBefore = player.sanity;
      const enemyBefore = enemy.sanity;

      energyAbility(enemy, player);

      if (
        player.sanity < playerBefore ||
        enemy.sanity < enemyBefore
      ) {
        SoundEffects.damage();
      }

      logEvent(enemy.name + " used " + energyCard.name, ENEMY_LOG_COLOR);
    }

    bossEnergyDiscard.push(energyCardId);
    energyCardsPlayed++;
  }

  if (combatCard) {
    if (enemy.energy >= combatCost) {
      enemy.energy -= combatCost;
      const combatAbility = activeBoss.combatAbilities[combatCard.id];
      if (typeof combatAbility !== "function") {
        console.error("Missing boss combat ability:", activeBoss.id, combatCard.id);
      } else {
        const sanityBefore = player.sanity;
        const bossSanityBefore = enemy.sanity;
        combatAbility(enemy, player);
        if (enemy.isPathMinion && enemy.sanity > bossSanityBefore) {
          const healing = enemy.sanity - bossSanityBefore;
          const corruption = Number.isFinite(enemy.damageMultiplier)
            ? enemy.damageMultiplier
            : enemy.corruptionEffectiveness ?? 0.25;
          enemy.sanity = bossSanityBefore +
            Math.round(healing * corruption);
        }
        syncPlayerBar();
        playerSanity.hitTimer =
          player.sanity < sanityBefore ? FLASH_FRAMES : playerSanity.hitTimer;

        let damage = sanityBefore - player.sanity;
        if (enemy.isPathMinion && damage > 0) {
          const corruption = Number.isFinite(enemy.damageMultiplier)
            ? enemy.damageMultiplier
            : enemy.corruptionEffectiveness ?? 0.25;
          const minionDamage = Math.ceil(damage * corruption);
          player.sanity = Math.min(
            sanityBefore,
            player.sanity + damage - minionDamage
          );
          damage = minionDamage;
          syncPlayerBar();
        }
        if (
          player.sanity < sanityBefore ||
          enemy.sanity < bossSanityBefore
        ) {
          SoundEffects.damage();
        }

        if (damage > 0) {
          playerSanity.hitTimer = FLASH_FRAMES;
          effects.push(new FloatingText("-" + damage, playerSanity.x, playerSanity.y, [255, 70, 70], 30));
          logEvent(enemy.name + " used " + combatCard.name + " for " + damage, ENEMY_LOG_COLOR);
        } else {
          logEvent(enemy.name + " used " + combatCard.name, ENEMY_LOG_COLOR);
        }
        if (enemy.sanity > bossSanityBefore) enemy.healTimer = FLASH_FRAMES;
      }
    } else {
      logEvent(enemy.name + " could not afford " + combatCard.name, ENEMY_LOG_COLOR);
    }
    bossCombatDiscard.push(combatCardId);
  }

  endTurn();
}

function enemyHeal() {
  effects.push(new HealBurst(enemy, () => {
    const before = enemy.sanity;
    const corruption = enemy.isPathMinion
      ? (enemy.damageMultiplier ?? enemy.corruptionEffectiveness ?? 0.25)
      : 1;
    enemy.heal(Math.round(HEAL_AMOUNT * corruption));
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

  dealBearDamage(target, stacks);
  target.bleed = stacks - 1;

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

// End of a round (after the enemy acts): status effects deal damage,
// then round-based class effects reset
// Path minions' periodic damage is rescaled by their corruption in endTurn(),
// so raw end-of-round damage alone must not end a minion battle here.
function playerDefeatedThisRound() {
  return Boolean(gameOverMessage) || (player.sanity <= 0 && !enemy.isPathMinion);
}

function endRound() {
  const enemyBefore = enemy.sanity;
  const playerBefore = player.sanity;
  const enemySource = statusSource(enemy); // named before the stacks tick down
  const playerSource = statusSource(player);

  // The enemy takes its status damage first, then the player
  // tickBleed(enemy);
  // tickBleed(player);

  // if (activeClassId === "bunny") {
  //   bunnyEndRound(player, enemy); // poison damage (or removal), combo resets
  // }
  // if (activeClassId === "wolf") {
  //   wolfEndRound(player); // packmate chance resets
  // }
  // if (activeBoss && activeBoss.endPlayerTurn) {
  //   activeBoss.endPlayerTurn(enemy, player);
  // }
  // if (activeBoss && activeBoss.endTurn) {
  //   activeBoss.endTurn(enemy, player);
  // }
  // if (activeBoss && activeBoss.beginPlayerTurn) {
  //   activeBoss.beginPlayerTurn(enemy, player);
  // }
  // Enemy periodic effects happen first.
  tickBleed(enemy);

  // Stop if the enemy died from its own status effects.
  // endTurn() will handle the enemy defeat.
  if (gameOverMessage || enemy.sanity <= 0) return;

  // Player periodic effects happen second.
  tickBleed(player);

  // Stop immediately if the player died.
  if (playerDefeatedThisRound()) {
    finishCombat("lost");
    return;
  }

  // Class-specific end-round effects.
  if (activeClassId === "bunny") {
    bunnyEndRound(player, enemy);

    if (playerDefeatedThisRound()) {
      finishCombat("lost");
      return;
    }

    if (enemy.sanity <= 0) return;
  }

  if (activeClassId === "wolf") {
    wolfEndRound(player);

    if (playerDefeatedThisRound()) {
      finishCombat("lost");
      return;
    }
  }

  // Boss end-round effects.
  if (activeBoss && activeBoss.endPlayerTurn) {
    activeBoss.endPlayerTurn(enemy, player);

    if (playerDefeatedThisRound()) {
      finishCombat("lost");
      return;
    }

    if (enemy.sanity <= 0) return;
  }

  if (activeBoss && activeBoss.endTurn) {
    activeBoss.endTurn(enemy, player);

    if (playerDefeatedThisRound()) {
      finishCombat("lost");
      return;
    }

    if (enemy.sanity <= 0) return;
  }

  if (activeBoss && activeBoss.beginPlayerTurn) {
    activeBoss.beginPlayerTurn(enemy, player);

    if (playerDefeatedThisRound()) {
      finishCombat("lost");
      return;
    }

    if (enemy.sanity <= 0) return;
  }

  showStatusDamage(enemy, enemyBefore - enemy.sanity);
  showStatusDamage(playerSanity, playerBefore - player.sanity);
  if (enemy.sanity > enemyBefore) enemy.healTimer = FLASH_FRAMES;

  if (enemyBefore > enemy.sanity) logEvent("Enemy took " + (enemyBefore - enemy.sanity) + " from " + enemySource, STATUS_LOG_COLOR);
  if (playerBefore > player.sanity) logEvent("You took " + (playerBefore - player.sanity) + " from " + playerSource, STATUS_LOG_COLOR);
  syncPlayerBar();
}

// "bleed", "poison" or "bleed + poison", for the log
function statusSource(target) {
  const kinds = [];
  if ((target.bleed ?? 0) > 0) kinds.push("bleed");
  if ((target.poison ?? 0) > 0) kinds.push("poison");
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
// function endTurn() {
//   const enemyJustActed = currentTurn === "enemy";

//   if (enemyJustActed) {
//     endRound();
//   }

//   if (enemy.sanity <= 0) {
//     if (pathCombatNodeId && pathCombatEnemyIndex + 1 < pathCombatEnemies.length) {
//       pathCombatEnemyIndex++;
//       enemy = createPathCombatEnemy(pathCombatEnemies[pathCombatEnemyIndex]);
//     } else {
//       gameOverMessage = pathBossNodeId
//         ? "Boss defeated! You win."
//         : pathCombatNodeId
//           ? "The encounter is defeated! You win."
//           : activeBoss
//             ? activeBoss.definition.name + " was defeated! You win."
//             : "Enemy went insane! You win.";
//       tutorialEvent("win");
//     }
//   } else if (player.sanity <= 0) {
//     gameOverMessage = "You lost your mind... Returning to checkpoint.";
//   }

//   if (currentTurn === "player") {
//     currentTurn = "enemy";
//   } else {
//     currentTurn = "player";
//   }
//   busy = false;

//   if (enemyJustActed) {
//     tutorialEvent("enemyTurnDone");
//   }

//   // The enemy acts on its own...
//   if (currentTurn === "enemy" && !gameOverMessage && enemy.sanity > 0) {
//     startEnemyTurn();
//   }
// }

function endTurn() {
  if (gameOverMessage) return;

  const enemyJustActed = currentTurn === "enemy";

  if (enemyJustActed) {
    const playerSanityBeforeRound = player.sanity;
    const enemySanityBeforeRound = enemy.sanity;
    endRound();
    if (enemy.isPathMinion) {
      // Incomplete Corruption scales only the minion's own periodic damage
      // to the player and the minion's own healing. Player healing and
      // player-applied damage to the minion are never scaled.
      const corruption = enemy.damageMultiplier ??
        enemy.corruptionEffectiveness ?? 0.25;
      const playerLoss = playerSanityBeforeRound - player.sanity;
      if (playerLoss > 0) {
        player.sanity = Math.max(
          0,
          playerSanityBeforeRound - Math.ceil(playerLoss * corruption)
        );
      }
      const minionGain = enemy.sanity - enemySanityBeforeRound;
      if (minionGain > 0) {
        enemy.sanity = enemySanityBeforeRound +
          Math.round(minionGain * corruption);
      }
      syncPlayerBar();
    }

    // The player has lost the entire adventure.
    if (player.sanity <= 0) {
      finishCombat("lost");
      return;
    }
  }

  // The current enemy has been defeated.
  if (enemy.sanity <= 0) {

    // Preserve the existing sequence of path enemies.
    if (
      pathCombatNodeId &&
      pathCombatEnemyIndex + 1 < pathCombatEnemies.length
    ) {
      pathCombatEnemyIndex++;

      enemy = createPathCombatEnemy(
        pathCombatEnemies[pathCombatEnemyIndex]
      );

    } else {
      // The final enemy has been defeated.
      finishCombat("won");
      return;
    }
  }

  // Reaching zero Sanity means the entire run is lost.
  if (player.sanity <= 0) {
    finishCombat("lost");
    return;
  }

  // Only continue if the battle is still active.
  if (currentTurn === "player") {
    AchievementCombat.resetTurn();
    currentTurn = "enemy";
  } else {
    currentTurn = "player";
  }

  busy = false;

  if (enemyJustActed) {
    tutorialEvent("enemyTurnDone");
  }

  if (
    currentTurn === "enemy" &&
    !gameOverMessage &&
    enemy.sanity > 0 &&
    player.sanity > 0
  ) {
    startEnemyTurn();
  }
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
  if (currentTurn === null) message = "Drag a card into the arena to begin";
  else if (currentTurn === "enemy") message = activeBoss
    ? (enemy.isPathMinion ? enemy.name : activeBoss.definition.name) + "'s turn"
    : "Enemy's turn";
  else if (board.length === 0) message = "Your turn: play a card";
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
    if (currentTurn === "player" && !busy && !gameOverMessage && player.energy < getCardCost(card) && card.contains(mouseX, mouseY)) {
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
      logEvent("You ended your turn", CREAM);
      endTurn();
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

  // Either card type can start the battle.
  if (currentTurn === null) {
    currentTurn = "player";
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

function drawArmor() {
  if (!player || player.armor <= 0) return;

  push();
  fill(CREAM);
  stroke(INK);
  strokeWeight(4);
  textAlign(LEFT, CENTER);
  textStyle(BOLD);
  textSize(16);
  text("Armor " + player.armor, playerSanity.x + playerSanity.w / 2 + 12, SANITY_BAR_Y);
  pop();
}

function isOverArena(mx, my) {
  return mx >= arena.x - arena.w / 2 && mx <= arena.x + arena.w / 2 &&
         my >= arena.y - arena.h / 2 && my <= arena.y + arena.h / 2;
}

// A small panel beside a card showing its info
function drawInfoPanel(card) {
  const w = 150;
  const h = 70;
  let x = card.x + card.w / 2 + 15;

  // Right of the card, or left of it if it would cover the End Turn button
  if (x + w > arena.x + arena.w / 2) {
    x = card.x - card.w / 2 - 15 - w;
  }
  const y = card.y - h / 2;

  push();
  fill(32, 18, 42, 235);
  stroke(GOLD);
  strokeWeight(2);
  rect(x, y, w, h, 8);

  noStroke();
  fill(GOLD);
  textAlign(LEFT, TOP);
  textStyle(BOLD);
  textSize(13);
  text("Class", x + 12, y + 10);

  fill(CREAM);
  textStyle(NORMAL);
  textSize(18);
  text(card.name, x + 12, y + 32);
  pop();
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
      break;

    case "nextPackmateDamage":
      player.packmateDamage = (player.packmateDamage ?? 0) + effect.amount;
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

    player.energy = Math.min(player.energy + card.data.energyProvided, MAX_ENERGY);

    const achievementEnergyGenerated = Math.max(
      0, player.energy - before.energy
    );
    if (activeClassId === "bunny") {
      bunnyRecordEnergyCard(player);
    }

    const playerBefore = player.sanity;
    const enemyBefore = enemy.sanity;

    try {
      applyEnergyEffect(card.data.effect);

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
    drawCard();

    busy = false;
  });
  shatter.mixColors = ENERGY_SHARD_COLORS;
  effects.push(shatter);
}

// ---------- Status panels and battle log (top-left) ----------

const NERF_COLOR = [255, 120, 150];        // nerf panel header and border
const ENEMY_LOG_COLOR = [255, 140, 140];
const STATUS_LOG_COLOR = [150, 230, 90];
const ENERGY_LOG_COLOR = [120, 210, 255];
const LOG_SIZE = 5;                         // how many events are shown

// Adds a line to the battle log, keeping only the newest few
function logEvent(text, rgb) {
  battleLog.push({ text, rgb });
  if (battleLog.length > LOG_SIZE) battleLog.shift();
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

// Rows for the buff panel: your stored class buffs
function getBuffRows() {
  const rows = [];

  const insight = player.insight ?? 0;
  if (insight > 0) {
    rows.push({ title: "Insight " + insight + "%", detail: "next big attack x" + (1 + insight / 100).toFixed(2) });
  }

  const pack = player.packmateChance ?? 0;
  if (pack > 0) {
    const sure = floor(pack / 100); // guaranteed extra hits
    const extra = pack % 100;       // chance of one more
    const parts = [];
    if (sure > 0) parts.push(sure + " sure hit" + (sure > 1 ? "s" : ""));
    if (extra > 0) parts.push(extra + "% chance");
    if (player.packmateDamage) parts.push("+" + player.packmateDamage + " dmg");
    rows.push({ title: "Packmate " + pack + "%", detail: parts.join(", ") });
  }

  if ((player.nextAttackBonus ?? 0) > 0) {
    rows.push({ title: "Charged", detail: "next attack +" + player.nextAttackBonus + " dmg" });
  }
  if ((player.furyAttacks ?? 0) > 0) {
    rows.push({ title: "Fury", detail: "next " + player.furyAttacks + " attacks +50%" });
  }
  return rows;
}

// Rows for the nerf panel: debuffs on the enemy
function getNerfRows() {
  const n = nerfSnapshot();
  const rows = [];
  if (n.bleed > 0) rows.push({ title: "Bleed " + n.bleed, detail: n.bleed + " dmg next round" });
  if (n.poison > 0) rows.push({ title: "Poison " + n.poison, detail: n.poison + " dmg at round end" });
  if (n.multiplier < 1) rows.push({ title: "Weakened", detail: "next attack -" + round((1 - n.multiplier) * 100) + "%" });
  if (n.reduction > 0) rows.push({ title: "Blunted", detail: "next attack -" + n.reduction + " dmg" });
  return rows;
}

// Buffs and nerfs side by side under the turn text, the log under both
function drawStatusPanels() {
  if (!player || !enemy || gameOverMessage) return; // Restart Battle uses this spot

  const top = 45;
  let x = 20;
  let bottom = top;

  const buffs = getBuffRows();
  if (buffs.length > 0) {
    const box = drawStatusBox("BUFFS", buffs, x, top, GOLD);
    x += box.w + 8;
    bottom = max(bottom, top + box.h);
  }

  const nerfs = getNerfRows();
  if (nerfs.length > 0) {
    const box = drawStatusBox("ENEMY NERFS", nerfs, x, top, NERF_COLOR);
    x += box.w + 8;
    bottom = max(bottom, top + box.h);
  }

  if (pathMinionCorruption !== null) {
    const box = drawStatusBox(
      "INCOMPLETE CORRUPTION",
      [{
        title: Math.round(pathMinionCorruption * 100) + "% effectiveness",
        detail: "Damage, healing and periodic effects"
      }],
      x,
      top,
      [210, 145, 255]
    );
    x += box.w + 8;
    bottom = max(bottom, top + box.h);
  }

  const adventureTotals = getPathAdventureEffectTotals();
  const adventureRows = Object.entries(adventureTotals)
    .filter(([, percentage]) => percentage !== 0)
    .map(([attribute, percentage]) => ({
      title: attribute.replace(/([A-Z])/g, " $1").replace(/^./, letter =>
        letter.toUpperCase()),
      detail: (percentage > 0 ? "+" : "") + percentage + "%"
    }));
  if (adventureRows.length > 0) {
    const box = drawStatusBox(
      "ADVENTURE EFFECTS",
      adventureRows,
      x,
      top,
      [255, 208, 113]
    );
    bottom = max(bottom, top + box.h);
  }

  drawBattleLog(20, bottom === top ? top : bottom + 8);
}

// A small dark panel with a colored header and a bold title + faded detail per row.
// Returns its size so the next panel can sit beside or below it.
function drawStatusBox(header, rows, x, y, rgb) {
  push();
  textFont("Georgia");

  // Width fits the longest line
  textStyle(BOLD);
  textSize(11);
  let w = textWidth(header);
  textStyle(NORMAL);
  for (const r of rows) w = max(w, textWidth(r.detail));
  textStyle(BOLD);
  textSize(13);
  for (const r of rows) w = max(w, textWidth(r.title));
  w += 20;

  const rowH = 30;
  const h = 24 + rows.length * rowH;

  fill(32, 18, 42, 215);
  stroke(rgb[0], rgb[1], rgb[2], 200);
  strokeWeight(1.5);
  rect(x, y, w, h, 8);

  noStroke();
  textAlign(LEFT, TOP);
  fill(rgb);
  textSize(11);
  text(header, x + 10, y + 7);

  for (let i = 0; i < rows.length; i++) {
    const ry = y + 22 + i * rowH;
    fill(CREAM);
    textStyle(BOLD);
    textSize(13);
    text(rows[i].title, x + 10, ry);
    fill(CREAM[0], CREAM[1], CREAM[2], 170);
    textStyle(NORMAL);
    textSize(11);
    text(rows[i].detail, x + 10, ry + 15);
  }
  pop();

  return { w, h };
}

// The last few events, newest at the bottom; older lines fade
function drawBattleLog(x, y) {
  if (battleLog.length === 0) return;

  push();
  textFont("Georgia");
  textSize(12);
  textStyle(NORMAL);
  let w = 0;
  for (const e of battleLog) w = max(w, textWidth(e.text));
  w = max(w + 20, 160);

  const lineH = 16;
  const h = 26 + battleLog.length * lineH;

  fill(32, 18, 42, 230);
  stroke(CREAM[0], CREAM[1], CREAM[2], 130);
  strokeWeight(1.5);
  rect(x, y, w, h, 8);

  noStroke();
  textAlign(LEFT, TOP);
  fill(CREAM);
  textStyle(BOLD);
  textSize(11);
  text("LOG", x + 10, y + 7);
  textSize(12);

  textStyle(NORMAL);
  for (let i = 0; i < battleLog.length; i++) {
    const e = battleLog[i];
    const age = battleLog.length - 1 - i;        // 0 = newest
    fill(e.rgb[0], e.rgb[1], e.rgb[2], max(150, 255 - age * 25));
    text(e.text, x + 10, y + 23 + i * lineH);
  }
  pop();
}

// Escape opens or closes combat settings.
function keyPressed() {
  if (CombatSettings.keyPressed()) return false;
}
