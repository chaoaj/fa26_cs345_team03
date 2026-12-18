/**
 * WHIMSY & WOE
 * Adventure pathing, progression, and risk-event rules.
 */

const PATH_NODE_W = 132;
const PATH_NODE_H = 62;

const PATH_BOSS_ROUTES = [
  { id:"corruptedBear", name:"Corrupted Bear", title:"CORRUPTED BEAR", boss:"The Ruined Guardian", minionId:"hollowclaw", minion:"Hollowclaw", mechanic:"Decay", description:"Rotten guardians spread Decay.", background:"assets/boss-backgrounds/bear-battle-background.png" },
  { id:"corruptedOwl", name:"Corrupted Owl", title:"CORRUPTED OWL", boss:"The Fallen Watcher", minionId:"duskwatch", minion:"Duskwatch", mechanic:"Exhaustion", description:"Night hunters exhaust their prey.", background:"assets/boss-backgrounds/owl-battle-background.png" },
  { id:"corruptedRabbit", name:"Corrupted Rabbit", title:"CORRUPTED RABBIT", boss:"The Ravenous Sibling", minionId:"shadowfoot", minion:"Shadowfoot", mechanic:"Leeching Poison", description:"Poisoned minions drain their prey.", background:"assets/boss-backgrounds/rabbit-battle-background.png" },
  { id:"corruptedDeer", name:"Corrupted Deer", title:"CORRUPTED DEER", boss:"The Hollow Saint", minionId:"witheredFawn", minion:"Withered Fawn", mechanic:"Withering", description:"Withered creatures sap Sanity.", background:"assets/boss-backgrounds/deer-battle-background.png" },
  { id:"corruptedSpikyBeast", name:"Corrupted Spiky Beast", title:"SPIKY BEAST", boss:"The Blighted Carapace", minionId:"thornback", minion:"Thornback", mechanic:"Spikes", description:"Spiked beasts punish attacks.", background:"assets/boss-backgrounds/spiky-beast-battle-background.png" },
  { id:"corruptedBird", name:"Corrupted Bird", title:"CORRUPTED BIRD", boss:"The Cowardly Wretch", minionId:"blightedSongbird", minion:"Blighted Songbird", mechanic:"Flight", description:"Fliers evade direct attacks.", background:"assets/boss-backgrounds/small-bird-battle-background.png" },
  { id:"corruptedWolf", name:"Corrupted Wolf", title:"CORRUPTED WOLF", boss:"The Embodiment of Corruption", minionId:"duskfang", minion:"Duskfang", mechanic:"Corruption", description:"Pack hunters spread corruption.", background:"assets/boss-backgrounds/wolf-battle-background.png" }
];

// Combat node descriptions use {minion}; one minion is fought per encounter.
const PATH_NODES = [
  { id:"start", parents:[], x:500, y:120, title:"TRAILHEAD", kind:"Start" },
  { id:"forest-guard", parents:["start"], x:300, y:270, title:"Guarded Trail", kind:"Combat", description:"{minion} blocks the trail." },
  { id:"moonwell", parents:["start"], x:700, y:270, title:"Moonwell", kind:"Event", description:"A quiet spring offers a risky deal." },
  { id:"old-shrine", parents:["forest-guard"], x:160, y:420, title:"Old Shrine", kind:"Event", description:"The shrine offers strength for a price." },
  { id:"rootbound-scouts", parents:["forest-guard"], x:400, y:420, title:"Rootbound Road", kind:"Combat", description:"{minion} guards the road." },
  { id:"withered-grove", parents:["moonwell"], x:600, y:420, title:"Withered Grove", kind:"Event", description:"The grove offers an uncertain bargain." },
  { id:"corrupted-pack", parents:["moonwell"], x:840, y:420, title:"Darkened Hollow", kind:"Combat", description:"{minion} guards the way forward." },
  { id:"forest-boss", parents:["old-shrine","rootbound-scouts","withered-grove","corrupted-pack"], x:500, y:565, title:"BOSS", kind:"Boss", description:"The corruption's source waits ahead." }
];

const PATH_ATTRIBUTE_LABELS = Object.freeze({
  maximumSanity:"Maximum Sanity",
  outgoingDamage:"Outgoing Damage",
  healingEffectiveness:"Healing Effectiveness",
  armorGeneration:"Armor Generation"
});

const PATH_ENCOUNTER_BUTTONS = Object.freeze({
  back:{x:24,y:22,w:118,h:38},
  accept:{x:110,y:410,w:240,h:58},
  fight:{x:380,y:410,w:240,h:58},
  leave:{x:650,y:410,w:240,h:58}
});
const PATH_CONTINUE_BUTTON = Object.freeze({x:370,y:405,w:260,h:54});
const PATH_MENU_BUTTON = Object.freeze({x:24,y:22,w:118,h:38});

const PATH_ATTRIBUTES = Object.freeze([
  "maximumSanity",
  "outgoingDamage",
  "healingEffectiveness",
  "armorGeneration"
]);

const PATH_CLASS_IDS = Object.freeze(["bear","bunny","owl","wolf"]);

let pathRun = null;
let pathRandom = Math.random;
let pathEventOffer = null;        // offer currently displayed (mirrors pathRun.eventOffers)
let pathEncounterResolved = false;
let pathEventResult = null;
let pathRunNotice = null;         // shown on territory selection after a run ends
let pathLastRunConfig = null;     // class, territory and deck snapshot for restart
const pathBackgroundImages = {};
let adventureResult = null;       // {type, enemyName, territoryName, bossId, reason} for result screens
let adventureConfirmOpen = false; // "End Adventure?" / "Restart?" confirmation modal
let adventureConfirmAction = null;
const PATH_CONFIRM_BUTTONS = Object.freeze({
  cancel:{x:320,y:395,w:155,h:45},
  confirm:{x:525,y:395,w:155,h:45}
});
const PATH_RESULT_BUTTONS = Object.freeze({
  primary:{x:300,y:420,w:180,h:54},
  secondary:{x:520,y:420,w:180,h:54},
  single:{x:400,y:420,w:200,h:55}
});

// Navigation is a variable so automated tests can intercept page changes.
let pathNavigate = url => { window.location.href = url; };

function pathNewId(prefix) {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 9)}`;
}

// =====================================================
// RUN STATE
// =====================================================

function pathCreateRun(classId = "bear", territoryId = "corruptedBear", deckSnapshot = null) {
  if (!PATH_CLASS_IDS.includes(classId) ||
      !PATH_BOSS_ROUTES.some(route => route.id === territoryId) ||
      !deckSnapshot) {
    throw new TypeError("Invalid adventure run.");
  }
  return {
    profileId: selectedProfile ? selectedProfile.id : null,
    classId,
    territoryId,
    bossId: territoryId,
    runId: pathNewId("run"),
    currentNodeId:"start",
    completedNodeIds:["start"],
    pendingNodeId:null,
    encounterId:null,
    minionCorruption:null,
    eventOffers:{},
    effects:[],
    deckSnapshot:JSON.parse(JSON.stringify(deckSnapshot)),
    status:"active"
  };
}

function pathGetNode(id) {
  return PATH_NODES.find(node => node.id === id) || null;
}

function pathGetBossRoute(bossId) {
  const route = PATH_BOSS_ROUTES.find(candidate => candidate.id === bossId);
  if (!route) throw new TypeError("Unknown boss path: " + bossId);
  return route;
}

function pathNodeDescription(node, route) {
  if (!node || !node.description) return "";
  return node.description.replace("{minion}", route ? route.minion : "A corrupted minion");
}

// Validates a run handed back from the combat page. Returns null if invalid.
function pathNormalizeRun(savedRun) {
  if (!savedRun || typeof savedRun !== "object") return null;
  const validIds = PATH_NODES.map(node => node.id);
  if (!PATH_BOSS_ROUTES.some(route => route.id === savedRun.bossId)) return null;
  if (!savedRun.runId ||
      savedRun.status !== "active" ||
      !selectedProfile ||
      savedRun.profileId !== selectedProfile.id ||
      !PATH_CLASS_IDS.includes(savedRun.classId) ||
      savedRun.bossId !== savedRun.territoryId ||
      !validIds.includes(savedRun.currentNodeId) ||
      !savedRun.deckSnapshot ||
      !Array.isArray(savedRun.deckSnapshot.cards) ||
      savedRun.deckSnapshot.classId !== savedRun.classId ||
      savedRun.deckSnapshot.cards.length !== 40 ||
      !Array.isArray(savedRun.completedNodeIds)) return null;
  return {
    ...savedRun,
    completedNodeIds:savedRun.completedNodeIds.filter(id => validIds.includes(id)),
    eventOffers:savedRun.eventOffers && typeof savedRun.eventOffers === "object"
      ? savedRun.eventOffers
      : {},
    effects:Array.isArray(savedRun.effects)
      ? savedRun.effects.filter(effect =>
          effect && PATH_ATTRIBUTES.includes(effect.attribute) &&
          Number.isFinite(effect.percentage))
      : []
  };
}

// Temporary navigation state only; never permanent progression.
function pathPersistRun() {
  if (!selectedProfile) return false;
  if (!selectedProfile.paths || typeof selectedProfile.paths !== "object") selectedProfile.paths = {};
  if (pathRun && pathRun.status === "active") {
    selectedProfile.paths.activeAdventure = pathRun;
  } else {
    delete selectedProfile.paths.activeAdventure;
  }
  return typeof saveProfiles === "function" ? saveProfiles() : true;
}

function pathResetTransientState() {
  pathEventOffer = null;
  pathEncounterResolved = false;
  pathEventResult = null;
}

// Clears every temporary effect and run. Permanent progression is untouched.
function pathClearTemporaryRun() {
  pathRun = null;
  pathResetTransientState();
  if (selectedProfile && selectedProfile.paths) {
    delete selectedProfile.paths.activeAdventure;
    delete selectedProfile.paths.pendingAdventure;
    delete selectedProfile.paths.branchingPath;
    if (typeof saveProfiles === "function") saveProfiles();
  }
}

// Entry point from the main menu and from the combat page's return URL.
// An active run is kept until the player dies (combat loss or a fatal deal)
// or finishes the territory, so leaving for the main menu and coming back
// resumes it where it was left.
function pathOpen() {
  const params = new URLSearchParams(window.location.search);
  if (params.get("profile") && typeof loadProfiles === "function") {
    loadProfiles();
    selectedProfile = profiles.find(profile => profile && profile.id === params.get("profile")) ||
      selectedProfile;
  }
  if (!selectedProfile) {
    gameState = "profileSelection";
    return;
  }

  pathRun = null;
  pathResetTransientState();
  pathCloseConfirmation();
  adventureResult = null;
  let encounterVictory = false;
  if (!selectedProfile.paths || typeof selectedProfile.paths !== "object") selectedProfile.paths = {};
  const pending = selectedProfile.paths.pendingAdventure;
  const saved = selectedProfile.paths.activeAdventure;
  delete selectedProfile.paths.branchingPath;
  delete selectedProfile.paths.pendingAdventure;

  const resultNodeId = params.get("pathNode");
  const result = params.get("pathResult");
  const hasResult = resultNodeId && ["won","lost","abandoned"].includes(result);
  const matches = hasResult && pending &&
    pending.runId === params.get("runId") &&
    pending.encounterId === params.get("encounterId") &&
    pending.pendingNodeId === resultNodeId;

  if (matches && (result === "won" || result === "lost")) {
    pathRun = pathNormalizeRun(pending);
    if (pathRun) {
      const resultNode = pathGetNode(resultNodeId);
      const route = pathGetBossRoute(pathRun.bossId);
      if (result === "won") {
        if (pathResolveCurrentEncounter() && resultNode && resultNode.kind !== "Boss") {
          adventureResult = { type:"encounterVictory", enemyName:route.minion,
            territoryName:route.name, bossId:route.id };
          encounterVictory = true;
        }
      } else {
        pathTerminateRun("You were defeated. The run has ended.",
          true, pathEncounterEnemyName(resultNode, route));
      }
    }
  } else {
    if (hasResult && !matches) {
      pathRunNotice = "That encounter result was already processed or is no longer valid.";
    }
    // Resume the saved run. Fleeing a battle (or leaving it any other way)
    // returns to the map with that encounter still unresolved; the old
    // encounter is invalidated so its result can never be replayed.
    pathRun = pathNormalizeRun((matches && pending) || saved || pending);
    if (pathRun) {
      pathRun.pendingNodeId = null;
      pathRun.encounterId = null;
      pathRun.minionCorruption = null;
    }
  }
  const url = new URL(window.location.href);
  ["pathResult","pathNode","runId","encounterId"].forEach(key => url.searchParams.delete(key));
  window.history.replaceState(null, "", url);

  if (pathRun && pathRun.status === "completed") {
    gameState = "pathVictory";
  } else if (pathRun && pathRun.status === "active") {
    gameState = encounterVictory ? "pathEncounterVictory" : "pathMap";
  } else if (adventureResult && adventureResult.type === "defeat") {
    pathRun = null;
    gameState = "pathDefeat";
  } else {
    pathRun = null;
    gameState = "pathSelection";
  }
  pathPersistRun();
}

// Leaves the path for the main menu without ending the run.
function pathLeaveToMainMenu() {
  if (pathRun && pathRun.status === "active") pathPersistRun();
  pathCloseConfirmation();
  pathResetTransientState();
  gameState = "mainMenu";
  return true;
}

function pathStartNewRun(classId = getSelectedClassId(), territoryId = null, deckSnapshot = null) {
  if (!selectedProfile) return false;
  const resolvedClass = PATH_CLASS_IDS.includes(classId) ? classId : getSelectedClassId();
  // Without an explicit territory, continue with the next undefeated one.
  const territory = territoryId ||
    (typeof getNextTerritory === "function" && getNextTerritory(selectedProfile)) ||
    "corruptedBear";
  if (typeof isTerritoryUnlocked !== "function" ||
      !isTerritoryUnlocked(selectedProfile, territory)) return false;

  const resolvedDeck = deckSnapshot ||
    (typeof getEquippedDeck === "function" ? getEquippedDeck(resolvedClass) : null);
  if (!resolvedDeck || !Array.isArray(resolvedDeck.cards) ||
      resolvedDeck.cards.length !== 40 ||
      resolvedDeck.classId !== resolvedClass) {
    return false;
  }
  if (typeof validateFullDeck === "function") {
    const validation = validateFullDeck(
      resolvedDeck,
      selectedProfile.achievements || []
    );
    if (!validation.valid) return false;
  }
  pathClearTemporaryRun();
  pathRun = pathCreateRun(resolvedClass, territory, resolvedDeck);
  pathLastRunConfig = {
    classId:pathRun.classId,
    territoryId:pathRun.territoryId,
    deckSnapshot:JSON.parse(JSON.stringify(pathRun.deckSnapshot))
  };
  pathRunNotice = null;
  adventureResult = null;
  pathCloseConfirmation();
  pathPersistRun();
  gameState = "pathMap";
  return true;
}

function pathSelectBossRoute(bossId) {
  if (!selectedProfile || typeof isTerritoryUnlocked !== "function" ||
      !isTerritoryUnlocked(selectedProfile, bossId)) return false;
  const resolvedDeck = typeof getEquippedDeck === "function"
    ? getEquippedDeck(getSelectedClassId())
    : null;
  return pathStartNewRun(getSelectedClassId(), bossId, resolvedDeck);
}

// Shared lifecycle: settings "Restart" creates a fresh run with the same
// class, territory and deck snapshot; all temporary effects are discarded.
function pathRestartRun() {
  const config = pathRun
    ? { classId:pathRun.classId, territoryId:pathRun.territoryId, deckSnapshot:pathRun.deckSnapshot }
    : pathLastRunConfig;
  if (!config) return false;
  const snapshot = JSON.parse(JSON.stringify(config.deckSnapshot));
  pathClearTemporaryRun();
  return pathStartNewRun(config.classId, config.territoryId, snapshot);
}

// Shared lifecycle: "End Adventure" abandons the run and returns to the menu.
function pathEndAdventure() {
  pathClearTemporaryRun();
  pathCloseConfirmation();
  adventureResult = null;
  gameState = "mainMenu";
  return true;
}

// Abandoning or restarting an active run asks for confirmation first.
function requestAbandon() {
  if (!pathRun || pathRun.status !== "active") return false;
  adventureConfirmAction = "abandon";
  adventureConfirmOpen = true;
  return true;
}

function requestRestartAdventure() {
  if (!pathRun || pathRun.status !== "active") return false;
  adventureConfirmAction = "restart";
  adventureConfirmOpen = true;
  return true;
}

// Cancelling leaves the run, its node, effects and offers untouched.
function pathCloseConfirmation() {
  adventureConfirmOpen = false;
  adventureConfirmAction = null;
  return true;
}

function cancelAdventureConfirmation() {
  return pathCloseConfirmation();
}

function confirmAdventureAction() {
  if (!adventureConfirmOpen || !adventureConfirmAction) return false;
  const action = adventureConfirmAction;
  pathCloseConfirmation();
  if (action === "abandon") return pathEndAdventure();
  if (action === "restart") return pathRestartRun();
  return false;
}

// Name of whatever ended the run, for the defeat screen.
function pathEncounterEnemyName(node, route) {
  if (!node || !route) return "the dangers of the forest";
  if (node.kind === "Boss") return pathIsBossRevealed(route.id) ? route.boss : "the territory's boss";
  return route.minion;
}

function pathCurrentNode() {
  return pathRun ? pathGetNode(pathRun.currentNodeId) : null;
}

// Only unresolved children of the current resolved node can be chosen.
function pathAvailableNodes() {
  if (!pathRun || pathRun.status !== "active") return [];
  const current = pathCurrentNode();
  if (!current) return [];
  return PATH_NODES.filter(node =>
    node.parents.includes(current.id) &&
    !pathRun.completedNodeIds.includes(node.id)
  );
}

// The boss node is wider so a revealed boss name fits inside it.
const PATH_BOSS_NODE_W = 280;

function pathNodeBounds(node) {
  const w = node.kind === "Boss" ? PATH_BOSS_NODE_W : PATH_NODE_W;
  return { x:node.x-w/2, y:node.y-PATH_NODE_H/2, w, h:PATH_NODE_H };
}

function pathPointInside(px, py, box) {
  return px >= box.x && px <= box.x+box.w && py >= box.y && py <= box.y+box.h;
}

// =====================================================
// RANDOM ROLLS (injectable for deterministic tests)
// =====================================================

function pathRollCategory(randomValue) {
  const value = typeof randomValue === "number" ? randomValue : pathRandom();
  return value < 0.5 ? "ordinary" : "dangerous";
}

function pathRollOutcome(category, randomValue) {
  const value = typeof randomValue === "number" ? randomValue : pathRandom();
  if (category === "ordinary") return value < 0.6 ? "buff" : "curse";
  if (value < 0.6) return "buff";
  if (value < 0.95) return "curse";
  return "defeat";
}

function pathRollMinionEffectiveness(randomValue) {
  const value = typeof randomValue === "number"
    ? randomValue
    : pathRandom();
  if (value < 1/3) return 0.25;
  if (value < 2/3) return 0.50;
  return 0.75;
}

// Attribute selection is uniform and the buff and curse target the same
// attribute (team decision pending; see issue #42).
function pathGenerateEvent(categoryRandom, attributeRandom) {
  const category = pathRollCategory(categoryRandom);
  const attributeValue = typeof attributeRandom === "number" ? attributeRandom : pathRandom();
  const attribute = PATH_ATTRIBUTES[
    Math.min(PATH_ATTRIBUTES.length - 1, Math.floor(attributeValue * PATH_ATTRIBUTES.length))
  ];
  return {
    id:pathNewId("event"),
    category,
    attribute,
    attributeLabel:PATH_ATTRIBUTE_LABELS[attribute],
    buffMagnitude:category === "ordinary"
      ? ADVENTURE_BALANCE.preparation.ordinaryBlessing
      : ADVENTURE_BALANCE.preparation.dangerousBlessing,
    curseMagnitude:ADVENTURE_BALANCE.preparation.curse,
    status:"open",
    resolved:false,
    outcome:null
  };
}

// =====================================================
// ADVENTURE EFFECTS
// =====================================================

function pathGetEffectTotals(effects = (pathRun && pathRun.effects) || []) {
  const totals = {
    maximumSanity:0,
    outgoingDamage:0,
    healingEffectiveness:0,
    armorGeneration:0
  };
  if (!Array.isArray(effects)) return totals;
  for (const effect of effects) {
    if (effect && totals[effect.attribute] !== undefined &&
        Number.isFinite(effect.percentage)) {
      totals[effect.attribute] += effect.percentage;
    }
  }
  return totals;
}

function pathGetEffectiveMultipliers(effects) {
  const totals = pathGetEffectTotals(effects);
  const result = {};
  for (const attribute of PATH_ATTRIBUTES) {
    result[attribute] = 1 + totals[attribute] / 100;
  }
  return result;
}

function pathCreateMinionSpec(route, effectiveness) {
  if (!route || ![0.25,0.5,0.75].includes(effectiveness)) {
    throw new TypeError("Invalid path minion.");
  }
  return {
    id:route.minionId,
    name:route.minion,
    bossId:route.id,
    maxSanity:150,
    damageMultiplier:effectiveness,
    corruptionEffectiveness:effectiveness
  };
}

// =====================================================
// EVENTS
// =====================================================

// Generates the offer for an event node once; revisiting shows the same terms.
function pathEnsureEventOffer(nodeId = pathRun && pathRun.pendingNodeId) {
  if (!pathRun || !nodeId) return null;
  const node = pathGetNode(nodeId);
  if (!node || node.kind !== "Event") return null;
  if (!pathRun.eventOffers || typeof pathRun.eventOffers !== "object") pathRun.eventOffers = {};
  if (!pathRun.eventOffers[nodeId]) {
    pathRun.eventOffers[nodeId] = { ...pathGenerateEvent(), nodeId };
    pathPersistRun();
  }
  pathEventOffer = pathRun.eventOffers[nodeId];
  return pathEventOffer;
}

// Chooses an available node from the map.
function pathSelectNode(nodeId) {
  if (!pathRun || pathRun.status !== "active") return false;
  const node = pathAvailableNodes().find(candidate => candidate.id === nodeId);
  if (!node) return false;
  pathRun.pendingNodeId = node.id;
  pathEncounterResolved = false;
  if (node.kind === "Event") {
    const offer = pathEnsureEventOffer(node.id);
    // A declined deal is locked: only the minion alternative remains.
    if (offer.status === "declined") return pathLaunchCombat(node);
    pathPersistRun();
    gameState = "pathEncounter";
    return true;
  }
  return pathLaunchCombat(node);
}

// "Return to Path": leave the event without committing to anything.
function pathReturnToMap() {
  if (!pathRun || pathRun.status !== "active" || gameState === "pathEventResult") return false;
  pathRun.pendingNodeId = null;
  pathRun.encounterId = null;
  pathEventOffer = null;
  pathPersistRun();
  gameState = "pathMap";
  return true;
}

function pathAcceptEventOffer(outcomeRandom) {
  if (!pathRun || pathRun.status !== "active" || pathEncounterResolved) return null;
  const node = pathGetNode(pathRun.pendingNodeId);
  if (!node || node.kind !== "Event") return null;
  const offer = pathEnsureEventOffer(node.id);
  if (!offer || offer.status !== "open") return null;
  if (pathRun.effects.some(effect => effect.resolutionId === offer.id)) return null;

  const outcome = pathRollOutcome(offer.category, outcomeRandom);
  offer.status = "accepted";
  offer.resolved = true;
  offer.outcome = outcome;
  pathEncounterResolved = true;

  if (outcome === "defeat") {
    const result = {
      outcome,
      category:offer.category,
      attributeLabel:offer.attributeLabel,
      percentage:0
    };
    pathTerminateRun("A dangerous deal consumed you. The run has ended.", true,
      "a dangerous deal");
    pathEventResult = result;
    gameState = "pathEventResult";
    return { outcome, offer };
  }

  const percentage = outcome === "buff" ? offer.buffMagnitude : offer.curseMagnitude;
  pathRun.effects.push({
    id:pathNewId("effect"),
    resolutionId:offer.id,
    source:node.id,
    attribute:offer.attribute,
    percentage,
    kind:outcome === "buff" ? "Buff" : "Curse",
    name:`${offer.category === "ordinary" ? "Ordinary" : "Dangerous"} ${offer.attributeLabel}`,
    detail:`${percentage >= 0 ? "+" : ""}${percentage}% ${offer.attributeLabel}`
  });
  pathPersistRun();
  pathEventResult = {
    outcome,
    attributeLabel:offer.attributeLabel,
    percentage,
    category:offer.category
  };
  gameState = "pathEventResult";
  return { outcome, offer };
}

// Dismisses the deal result. Nonfatal results advance the event node.
function pathContinueEventResult() {
  if (gameState !== "pathEventResult" || !pathEventResult) return false;
  const result = pathEventResult;
  pathEventResult = null;
  if (result.outcome === "defeat") {
    gameState = "pathDefeat";
    return true;
  }
  return pathResolveCurrentEncounter();
}

// "Fight Minion Instead": commits to the minion alternative, locking the deal.
function pathDeclineEvent() {
  if (!pathRun || pathRun.status !== "active" || pathEncounterResolved) return false;
  const node = pathGetNode(pathRun.pendingNodeId);
  if (!node || node.kind !== "Event") return false;
  const offer = pathEnsureEventOffer(node.id);
  if (!offer || offer.status === "accepted") return false;
  offer.status = "declined";
  pathEncounterResolved = true;
  return pathLaunchCombat(node);
}

// =====================================================
// ENCOUNTER RESOLUTION AND COMBAT HANDOFF
// =====================================================

function pathResolveCurrentEncounter() {
  if (!pathRun || pathRun.status !== "active") return false;
  const node = pathGetNode(pathRun.pendingNodeId);
  if (!node || pathRun.completedNodeIds.includes(node.id) ||
      !pathAvailableNodes().some(candidate => candidate.id === node.id)) return false;

  pathRun.completedNodeIds = [...pathRun.completedNodeIds, node.id];
  if (node.kind === "Boss") {
    if (!pathRecordBossVictory()) {
      pathTerminateRun("Progression could not be saved. The run has ended.");
      return false;
    }
    // Effects stay on the completed run: Next Territory carries the buffs
    // forward (pathStartNextTerritory); every other exit discards them.
    pathRun.status = "completed";
  }
  pathRun.currentNodeId = node.id;
  pathRun.pendingNodeId = null;
  pathRun.encounterId = null;
  pathRun.minionCorruption = null;
  if (selectedProfile && selectedProfile.paths) {
    delete selectedProfile.paths.pendingAdventure;
  }
  pathPersistRun();
  pathResetTransientState();
  gameState = node.kind === "Boss" ? "pathVictory" : "pathMap";
  return true;
}

// Ends the entire run (combat loss, abandonment or fatal event). Temporary
// effects are discarded; permanent progression already earned is kept.
// With showDefeat, the defeat screen is shown instead of territory selection.
function pathTerminateRun(reason = "The adventure has ended.", showDefeat = false, enemyName = null) {
  if (!pathRun) return false;
  const route = PATH_BOSS_ROUTES.find(candidate => candidate.id === pathRun.bossId);
  adventureResult = showDefeat ? {
    type:"defeat",
    bossId:pathRun.bossId,
    territoryName:route ? route.name : "the territory",
    enemyName:enemyName || "the dangers of the forest",
    reason
  } : null;
  pathRun.status = "ended";
  pathRun.effects = [];
  pathRunNotice = showDefeat ? null : reason;
  if (selectedProfile && selectedProfile.paths) {
    delete selectedProfile.paths.pendingAdventure;
    delete selectedProfile.paths.activeAdventure;
    if (typeof saveProfiles === "function") saveProfiles();
  }
  pathRun = null;
  pathResetTransientState();
  pathCloseConfirmation();
  gameState = showDefeat ? "pathDefeat" : "pathSelection";
  return true;
}

function pathLaunchCombat(node) {
  if (!pathRun || pathRun.status !== "active" || !node || !selectedProfile) return false;
  if (node.kind === "Event") {
    const offer = pathRun.eventOffers && pathRun.eventOffers[node.id];
    if (!offer || offer.status !== "declined") return false;
  }
  const route = pathGetBossRoute(pathRun.bossId);
  const isBoss = node.kind === "Boss";
  const encounterId = pathNewId("encounter");
  pathRun.encounterId = encounterId;
  pathRun.pendingNodeId = node.id;
  // Rolled once per encounter and validated by the combat page.
  pathRun.minionCorruption = isBoss ? null : pathRollMinionEffectiveness();
  if (!selectedProfile.paths) selectedProfile.paths = {};
  selectedProfile.paths.pendingAdventure = JSON.parse(JSON.stringify(pathRun));
  pathPersistRun();

  const params = new URLSearchParams();
  params.set("profile", selectedProfile.id);
  params.set("runId", pathRun.runId);
  params.set("encounterId", encounterId);
  params.set("pathNode", node.id);
  params.set("territory", pathRun.territoryId);
  params.set("class", pathRun.classId);
  params.set("effects", JSON.stringify(pathRun.effects));
  params.set("deckId", pathRun.deckSnapshot.id || "");

  if (isBoss) {
    params.set("pathBoss", node.id);
    params.set("boss", route.id);
  } else {
    const minion = pathCreateMinionSpec(route, pathRun.minionCorruption);
    params.set("enemies", JSON.stringify([minion]));
  }
  pathNavigate("combat/combat_testing.html?" + params);
  return true;
}

function pathRecordBossVictory() {
  if (!pathRun || typeof recordBossVictory !== "function") return false;
  const route = pathGetBossRoute(pathRun.bossId);
  const recorded = recordBossVictory(
    selectedProfile,
    pathRun.classId,
    pathRun.territoryId,
    route.id,
    pathRun.runId
  );
  if (!recorded) {
    console.error("Unable to persist adventure progression.");
  }
  return recorded;
}

// Abandoning the run (not used for simply leaving an event preview).
function pathCancelEncounter() {
  if (pathRun) pathTerminateRun("You abandoned the adventure.");
  return false;
}

// =====================================================
// DRAWING
// =====================================================

// Boss identities stay hidden until the player has defeated that boss.
function pathIsBossRevealed(territoryId) {
  if (typeof selectedProfile === "undefined" || !selectedProfile ||
      typeof normalizeProfileProgression !== "function") return false;
  return normalizeProfileProgression(selectedProfile).defeatedBosses.includes(territoryId);
}

function pathBossDisplayName(route) {
  return pathIsBossRevealed(route.id) ? route.boss : "???";
}

function pathGetBackgroundImage() {
  const route = pathRun ? PATH_BOSS_ROUTES.find(candidate => candidate.id === pathRun.bossId) : null;
  if (route && route.background && typeof loadImage === "function") {
    if (!(route.id in pathBackgroundImages)) {
      pathBackgroundImages[route.id] = null;
      loadImage(route.background,
        img => { pathBackgroundImages[route.id] = img; },
        () => console.warn("Could not load territory background:", route.background));
    }
    if (pathBackgroundImages[route.id]) return pathBackgroundImages[route.id];
  }
  return typeof forestBackground !== "undefined" ? forestBackground : null;
}

function pathDrawBackdrop() {
  const img = pathGetBackgroundImage();
  if (img && img.width > 1) {
    const scale = Math.max(width / img.width, height / img.height);
    const w = img.width * scale;
    const h = img.height * scale;
    image(img, (width - w) / 2, (height - h) / 2, w, h);
  } else {
    background(18, 12, 32);
  }
  noStroke();
  fill(10, 7, 22, 185);
  rect(0, 0, width, height);
}

function pathDrawButton(x, y, w, h, label, hovered) {
  push();
  stroke(hovered ? "#ffe0a0" : "#a779bb");
  strokeWeight(hovered ? 2 : 1.3);
  fill(hovered ? "#654122" : "#21162e");
  rect(x, y, w, h, 9);
  noStroke();
  fill("#fff1bf");
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  textSize(13);
  text(label, x+w/2, y+h/2);
  pop();
}

function pathDrawBoxButton(box, label) {
  pathDrawButton(box.x, box.y, box.w, box.h, label, pathPointInside(mouseX, mouseY, box));
}

function pathTerritoryCardBox(index) {
  const cardW=290, cardH=112, gapX=25, gapY=22, columns=3;
  const startX=(width-(columns*cardW+(columns-1)*gapX))/2;
  const startY=128;
  const column=index===PATH_BOSS_ROUTES.length-1 ? 1 : index%columns;
  const row=Math.floor(index/columns);
  return {x:startX+column*(cardW+gapX),y:startY+row*(cardH+gapY),w:cardW,h:cardH};
}

function pathDrawBossSelection() {
  if (!selectedProfile) {
    gameState = "profileSelection";
    return;
  }
  pathDrawBackdrop();
  push();
  textFont("Georgia");
  textAlign(CENTER, CENTER);
  noStroke();
  fill("#ffe0a0");
  textStyle(BOLD);
  textSize(30);
  text("Choose a Territory", width/2, 42);
  fill("#d6b5e5");
  textStyle(NORMAL);
  textSize(14);
  text("Select an unlocked territory and complete its independent run.", width/2, 76);
  pathDrawBoxButton(PATH_MENU_BUTTON, "MAIN MENU");

  for (let i=0;i<PATH_BOSS_ROUTES.length;i++) {
    const route=PATH_BOSS_ROUTES[i];
    const box=pathTerritoryCardBox(i);
    const unlocked=typeof isTerritoryUnlocked==="function" &&
      isTerritoryUnlocked(selectedProfile,route.id);
    const prerequisite=!unlocked && typeof getTerritoryPrerequisite==="function"
      ? getTerritoryPrerequisite(selectedProfile,route.id)
      : null;
    const hovered=pathPointInside(mouseX,mouseY,box);
    stroke(unlocked?(hovered?"#ffe0a0":"#a779bb"):"#5f5068");
    strokeWeight(hovered && unlocked?2.5:1.4);
    fill(unlocked?(hovered?"#654122":"#21162e"):"#17131d");
    rect(box.x,box.y,box.w,box.h,12);
    noStroke();
    if (unlocked) {
      fill("#fff0ce");
      textStyle(BOLD);
      textSize(16);
      text(route.name,box.x+box.w/2,box.y+26);
      fill("#cfe5cf");
      textStyle(NORMAL);
      textSize(12);
      text(`Boss: ${pathBossDisplayName(route)}`,box.x+14,box.y+54,box.w-28,38);
    } else {
      // Locked territories stay hidden until unlocked; only the
      // requirement is shown, never the territory or boss name.
      fill("#81768a");
      textStyle(BOLD);
      textSize(26);
      text("? ? ?",box.x+box.w/2,box.y+32);
      fill("#b49a9a");
      textStyle(NORMAL);
      textSize(11);
      text(`Locked: ${prerequisite || "requirements not met"}`,
        box.x+14,box.y+62,box.w-28,38);
    }
  }

  if (pathRunNotice) {
    fill("#ff9f9f");
    textStyle(BOLD);
    textSize(15);
    text(pathRunNotice, 40, 585, width-80, 30);
  }
  pop();
  cursor(ARROW);
}

function pathDrawMap() {
  if (!pathRun || !pathRun.bossId) {
    gameState="pathSelection";
    return;
  }
  pathDrawBackdrop();
  const route=pathGetBossRoute(pathRun.bossId);
  push();
  textFont("Georgia");
  textAlign(CENTER,CENTER);
  noStroke();
  fill("#ffe0a0");
  textStyle(BOLD);
  textSize(30);
  text("Choose Your Route",width/2,34);
  fill("#d6b5e5");
  textStyle(NORMAL);
  textSize(14);
  text(`${route.name}: reach the boss`,width/2,63);
  pathDrawBoxButton(PATH_MENU_BUTTON, "MAIN MENU");
  pop();

  const available=pathAvailableNodes();
  for (const node of PATH_NODES) {
    for (const parentId of node.parents) {
      const parent=pathGetNode(parentId);
      if (!parent) continue;
      const used=pathRun.completedNodeIds.includes(parent.id)&&
        pathRun.completedNodeIds.includes(node.id);
      const reachable=pathRun.currentNodeId===parent.id;
      stroke(used?color(255,207,123,220):reachable?color(204,157,241,190):color(155,130,176,75));
      strokeWeight(used?3:reachable?2:1.5);
      line(parent.x,parent.y+28,node.x,node.y-28);
    }
  }
  for (const node of PATH_NODES) {
    const box=pathNodeBounds(node);
    const complete=pathRun.completedNodeIds.includes(node.id);
    const isAvailable=available.some(candidate=>candidate.id===node.id);
    const hovered=isAvailable&&pathPointInside(mouseX,mouseY,box);
    let fillColor=complete?"#59432f":isAvailable?"#4a3761":"#231d2d";
    if (node.kind==="Combat"&&isAvailable) fillColor="#743b55";
    if (node.kind==="Event"&&isAvailable) fillColor="#365a4d";
    if (node.kind==="Boss"&&isAvailable) fillColor="#694623";
    const offer=pathRun.eventOffers && pathRun.eventOffers[node.id];
    let subtitle=node.kind.toUpperCase();
    if (node.kind==="Combat") subtitle=`COMBAT · ${route.minion}`;
    if (node.kind==="Event" && offer && offer.status==="declined") subtitle=`DECLINED · ${route.minion}`;
    push();
    stroke(complete?"#ffd071":isAvailable?"#d9b8ff":"#4d4255");
    strokeWeight(hovered?3:1.5);
    fill(fillColor);
    rect(box.x,box.y,box.w,box.h,12);
    noStroke();
    fill(complete||isAvailable?"#fff0ce":"#81768a");
    textAlign(CENTER,CENTER);
    textStyle(BOLD);
    textSize(node.kind==="Boss"?13:15);
    text(node.kind==="Boss"?(pathIsBossRevealed(route.id)?route.boss.toUpperCase():"? ? ?"):node.title,node.x,node.y-8);
    textStyle(NORMAL);
    textSize(10);
    text(subtitle,node.x,node.y+14);
    pop();
  }
  const totals=pathGetEffectTotals();
  const textParts=Object.entries(totals).filter(([,value])=>value!==0)
    .map(([key,value])=>`${PATH_ATTRIBUTE_LABELS[key]} ${value>=0?"+":""}${value}%`);
  push();
  textAlign(LEFT,CENTER);textFont("Georgia");textSize(13);noStroke();fill("#eadbf0");
  text("Adventure effects: "+(textParts.length?textParts.join(" | "):"None"),24,630,width-48,18);
  pop();
  cursor(ARROW);
}

function pathDrawEncounter() {
  if (!pathRun || !pathRun.bossId) return;
  const node=pathGetNode(pathRun.pendingNodeId);
  const offer=node ? pathEnsureEventOffer(node.id) : null;
  if (!node || !offer) {
    gameState="pathMap";
    return;
  }
  const route=pathGetBossRoute(pathRun.bossId);
  pathDrawBackdrop();
  push();
  textFont("Georgia");
  textAlign(CENTER,CENTER);
  pathDrawBoxButton(PATH_ENCOUNTER_BUTTONS.back, "BACK TO MAP");
  noStroke();
  fill("#a9e3b4");
  textStyle(BOLD);
  textSize(16);
  text(route.name.toUpperCase()+" PATH EVENT",width/2,95);
  fill("#fff0ce");
  textSize(34);
  text(node.title,width/2,140);
  fill("#d6b5e5");
  textStyle(NORMAL);
  textSize(17);
  // Boxed text is positioned by its top-left corner, so center the box itself.
  text(`${pathNodeDescription(node,route)} ${route.description}`,width/2-380,163,760,56);

  fill(offer.category==="ordinary"?"#cfe5cf":"#ffb3b3");
  textStyle(BOLD);
  textSize(17);
  text(`${offer.category==="ordinary"?"Ordinary":"Dangerous"} offer`,width/2,245);
  fill("#cfe5cf");
  textStyle(NORMAL);
  textSize(15);
  text(
    `Possible effects: +${offer.buffMagnitude}% or ${offer.curseMagnitude}% ${offer.attributeLabel}`,
    width/2-390,262,780,34
  );
  fill("#ffd071");
  textSize(14);
  const odds=offer.category==="ordinary"
    ? `60% chance: +${offer.buffMagnitude}%  ·  40% chance: ${offer.curseMagnitude}%`
    : `60% chance: +${offer.buffMagnitude}%  ·  35% chance: ${offer.curseMagnitude}%  ·  5% chance: instant defeat`;
  text(odds,width/2,312);
  if (offer.category==="dangerous") {
    fill("#ff8a8a");
    textStyle(BOLD);
    textSize(15);
    text("WARNING: This dangerous deal can instantly end the entire run.",width/2,345);
  }
  fill("#bfaecb");
  textStyle(NORMAL);
  textSize(12);
  text(`Declining means fighting ${route.minion} to pass. Returning keeps this offer unchanged.`,
    width/2,380);
  pathDrawBoxButton(PATH_ENCOUNTER_BUTTONS.accept, "ACCEPT DEAL");
  pathDrawBoxButton(PATH_ENCOUNTER_BUTTONS.fight, "FIGHT MINION INSTEAD");
  pathDrawBoxButton(PATH_ENCOUNTER_BUTTONS.leave, "RETURN TO PATH");
  pop();
  cursor(ARROW);
}

function pathDrawEventResult() {
  if (!pathEventResult) {
    gameState = pathRun ? "pathMap" : "pathSelection";
    return;
  }
  const fatal = pathEventResult.outcome === "defeat";
  pathDrawBackdrop();
  push();
  textFont("Georgia");
  textAlign(CENTER,CENTER);
  fill(18,12,32,230);
  rect(180,145,640,330,16);
  stroke(fatal ? "#ff8a8a" : "#d9b8ff");
  strokeWeight(2);
  noFill();
  rect(180,145,640,330,16);
  noStroke();
  fill(fatal ? "#ff8a8a" : "#ffe0a0");
  textStyle(BOLD);
  textSize(28);
  text(fatal ? "Deal Accepted: Instant Defeat" :
    pathEventResult.outcome === "buff" ? "Deal Accepted: Buff" : "Deal Accepted: Curse",
    width/2,205);
  fill("#d6b5e5");
  textStyle(NORMAL);
  textSize(16);
  text(`${pathEventResult.category === "ordinary" ? "Ordinary" : "Dangerous"} deal`,
    width/2,246);
  if (fatal) {
    fill("#fff0ce");
    textSize(18);
    text("The corruption consumed you. This run has ended.\nPermanent progression is kept.",
      width/2-280,275,560,90);
  } else {
    fill(pathEventResult.outcome === "buff" ? "#a9e3b4" : "#ff8a8a");
    textStyle(BOLD);
    textSize(34);
    text(`${pathEventResult.percentage >= 0 ? "+" : ""}${pathEventResult.percentage}%`,
      width/2,304);
    fill("#fff0ce");
    textSize(20);
    text(pathEventResult.attributeLabel,width/2,346);
  }
  pathDrawBoxButton(PATH_CONTINUE_BUTTON, "CONTINUE");
  pop();
  cursor(ARROW);
}

// Shared layout for the end-of-encounter / end-of-run result screens.
function pathDrawResultScreen(title, titleColor, lines, buttons) {
  pathDrawBackdrop();
  push();
  textFont("Georgia");
  textAlign(CENTER, CENTER);
  noStroke();
  fill(0, 0, 0, 120);
  rect(150, 130, 700, 370, 18);
  fill(titleColor);
  textStyle(BOLD);
  textSize(40);
  text(title, width / 2, 190);
  let y = 255;
  for (const line of lines) {
    fill(line.color || "#fff0ce");
    textStyle(line.bold ? BOLD : NORMAL);
    textSize(line.size || 18);
    // With a text box, CENTER alignment centers within the box, so the box
    // is positioned by its left edge.
    text(line.text, width / 2 - 360, y - 28, 720, 56);
    y += line.gap || 50;
  }
  for (const [box, label] of buttons) {
    pathDrawButton(box.x, box.y, box.w, box.h, label,
      !adventureConfirmOpen && pathPointInside(mouseX, mouseY, box));
  }
  pop();
  cursor(ARROW);
}

// ENCOUNTER VICTORY: a minion was defeated; the run continues on the map.
function pathDrawEncounterVictory() {
  if (!pathRun || pathRun.status !== "active") {
    gameState = "pathSelection";
    return;
  }
  const enemyName = adventureResult && adventureResult.enemyName
    ? adventureResult.enemyName : "Your enemy";
  pathDrawResultScreen("Encounter Victory!", "#ffe0a0", [
    { text:`You defeated ${enemyName}.`, size:21, gap:55 },
    { text:"The path ahead awaits. Return to the map to continue your adventure.",
      color:"#d6b5e5", size:17 }
  ], [[PATH_RESULT_BUTTONS.single, "RETURN TO PATH"]]);
}

// TERRITORY / FINAL STORY VICTORY: the territory boss has fallen.
// Defeating Corrupted Wolf, the final boss, shows the story ending.
function pathDrawVictory() {
  if (!pathRun) {
    gameState = "pathSelection";
    return;
  }
  const route = pathGetBossRoute(pathRun.bossId);
  const buttons = [
    [PATH_RESULT_BUTTONS.primary, pathNextTerritoryId() ? "NEXT TERRITORY" : "NEW PATH"],
    [PATH_RESULT_BUTTONS.secondary, "MAIN MENU"]
  ];
  if (route.id === "corruptedWolf") {
    pathDrawResultScreen("The Forest Reclaimed", "#ffe0a0", [
      { text:`${route.boss} has fallen. The corruption is finally defeated.`, size:21, gap:55 },
      { text:"The forest is free. Your journey has brought peace back to the woodland.",
        color:"#d6b5e5", gap:50 },
      { text:"Your story is complete.", color:"#ffe0a0", bold:true, size:17 }
    ], buttons);
    return;
  }
  pathDrawResultScreen("Territory Completed!", "#ffe0a0", [
    { text:`You conquered ${route.name}.`, size:21, gap:55 },
    { text:`${route.boss} has fallen. Permanent progression was awarded.`,
      color:"#d6b5e5", gap:50 },
    { text:pathNextTerritoryId() && pathCarriedBuffs().length
        ? `Your ${pathCarriedBuffs().length === 1 ? "buff carries" : "buffs carry"} into the next territory.`
        : "Your journey through this territory is complete.",
      color:"#ffe0a0", bold:true, size:16 }
  ], buttons);
}

// DEFEAT: the run is over; permanent progression is kept.
function pathDrawDefeat() {
  const result = adventureResult || {};
  pathDrawResultScreen("Your Adventure Has Ended", "#e99b9b", [
    { text:`You were defeated by ${result.enemyName || "the dangers of the forest"}.`, size:21, gap:55 },
    { text:"This adventure is over, but your achievements and unlocks remain.",
      color:"#d6b5e5", gap:50 },
    { text:result.reason || "A new adventure can begin from the territory selection.",
      color:"#e99b9b", bold:true, size:16 }
  ], [
    [PATH_RESULT_BUTTONS.primary, "NEW PATH"],
    [PATH_RESULT_BUTTONS.secondary, "MAIN MENU"]
  ]);
}

// The territory that follows the one just completed, if it is now unlocked.
function pathNextTerritoryId() {
  if (!pathRun || pathRun.status !== "completed" || !selectedProfile ||
      typeof getNextTerritory !== "function") return null;
  const next = getNextTerritory(selectedProfile, pathRun.bossId);
  return next && next !== pathRun.bossId ? next : null;
}

// Buffs earned on this run that Next Territory carries forward. Curses stay
// behind, and a brand-new run (territory selection, restart, defeat or
// ending the adventure) never receives them.
function pathCarriedBuffs() {
  if (!pathRun || pathRun.status !== "completed" || !Array.isArray(pathRun.effects)) return [];
  return pathRun.effects
    .filter(effect => effect && PATH_ATTRIBUTES.includes(effect.attribute) &&
      Number.isFinite(effect.percentage) && effect.percentage > 0)
    .map(effect => ({ ...effect }));
}

// After a boss victory, go straight on to the next territory's path with the
// same class and deck, keeping the buffs earned so far. Falls back to
// territory selection when none is left.
function pathStartNextTerritory() {
  const next = pathNextTerritoryId();
  if (!next) {
    pathClearTemporaryRun();
    adventureResult = null;
    gameState = "pathSelection";
    return false;
  }
  const classId = pathRun.classId;
  const deck = JSON.parse(JSON.stringify(pathRun.deckSnapshot));
  const buffs = pathCarriedBuffs();
  if (!pathStartNewRun(classId, next, deck)) return false;
  pathRun.effects = buffs;
  pathPersistRun();
  return true;
}

// "End Adventure?" / "Restart Adventure?" modal, drawn over the current screen.
function pathDrawAdventureConfirmation() {
  const restart = adventureConfirmAction === "restart";
  const modal = { x:235, y:205, w:530, h:270 };
  push();
  noStroke();
  fill(0, 0, 0, 175);
  rect(0, 0, width, height);
  fill(35, 23, 47);
  stroke(190, 145, 215);
  strokeWeight(2);
  rect(modal.x, modal.y, modal.w, modal.h, 18);
  noStroke();
  textFont("Georgia");
  fill(255, 225, 165);
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  textSize(27);
  text(restart ? "Restart Adventure?" : "End Adventure?", width / 2, modal.y + 43);
  fill(235, 220, 240);
  textAlign(CENTER, TOP);
  textStyle(NORMAL);
  textSize(16);
  text("Your temporary path progress and adventure effects will be lost.",
    modal.x + 30, modal.y + 90, modal.w - 60, 48);
  text("Permanent achievements, unlocked cards, and profile progress will remain.",
    modal.x + 30, modal.y + 140, modal.w - 60, 45);
  pop();
  pathDrawButton(PATH_CONFIRM_BUTTONS.cancel.x, PATH_CONFIRM_BUTTONS.cancel.y,
    PATH_CONFIRM_BUTTONS.cancel.w, PATH_CONFIRM_BUTTONS.cancel.h, "CANCEL",
    pathPointInside(mouseX, mouseY, PATH_CONFIRM_BUTTONS.cancel));
  pathDrawButton(PATH_CONFIRM_BUTTONS.confirm.x, PATH_CONFIRM_BUTTONS.confirm.y,
    PATH_CONFIRM_BUTTONS.confirm.w, PATH_CONFIRM_BUTTONS.confirm.h,
    restart ? "RESTART" : "END ADVENTURE",
    pathPointInside(mouseX, mouseY, PATH_CONFIRM_BUTTONS.confirm));
}

// =====================================================
// INPUT
// =====================================================

// Escape key: never ends the run. Leaving the map goes to the main menu
// and keeps the run for later.
function pathKeyEscape() {
  if (adventureConfirmOpen) return cancelAdventureConfirmation();
  if (gameState === "pathEncounter") return pathReturnToMap();
  if (gameState === "pathEventResult") return pathContinueEventResult();
  if (gameState === "pathEncounterVictory") {
    gameState = "pathMap";
    return true;
  }
  if (gameState === "pathMap") return pathLeaveToMainMenu();
  if (gameState === "pathVictory" || gameState === "pathDefeat") return pathEndAdventure();
  if (gameState === "pathSelection") {
    gameState = "mainMenu";
    return true;
  }
  return false;
}

// ===== Adventure Settings (Issue #45) =====

const PATH_SETTINGS_BUTTON = Object.freeze({
  x:858, y:22, w:118, h:38
});

function pathSettingsAvailable() {
  return Boolean(
    pathRun &&
    pathRun.status === "active" &&
    !adventureConfirmOpen &&
    ["pathMap", "pathEncounter", "pathEventResult",
     "pathEncounterVictory"].includes(gameState)
  );
}

function pathDrawSettingsButton() {
  if (!pathSettingsAvailable()) return;

  pathDrawBoxButton(PATH_SETTINGS_BUTTON, "SETTINGS");
}

function pathHandleSettingsReturn() {
  const params = new URLSearchParams(window.location.search);
  const action = params.get("adventureAction");

  if (!action) return false;

  try {
    const pending = selectedProfile?.paths?.pendingAdventure;

    if (
      !pending ||
      !["restart", "end"].includes(action) ||
      pending.profileId !== selectedProfile.id ||
      pending.runId !== params.get("runId") ||
      pending.encounterId !== params.get("encounterId") ||
      pending.pendingNodeId !== params.get("pathNode")
    ) {
      throw new Error("Invalid adventure return data.");
    }

    const restoredRun = pathNormalizeRun(pending);

    if (!restoredRun) {
      throw new Error("Invalid adventure state.");
    }

    pathRun = restoredRun;

    const success = action === "restart"
      ? pathRestartRun()
      : pathEndAdventure();

    if (!success) {
      pathEndAdventure();
      throw new Error("Adventure action failed.");
    }

    return true;

  } catch (error) {
    console.error("Adventure Settings:", error);
    alert("Unable to complete the adventure action.");
    gameState = "mainMenu";
    return false;

  } finally {
    const url = new URL(window.location.href);

    ["adventureAction", "runId", "encounterId", "pathNode"]
      .forEach(key => url.searchParams.delete(key));

    window.history.replaceState(null, "", url);
  }
}

function pathOpenSettings() {
  if (!pathSettingsAvailable()) return false;

  SoundEffects.button();

  SettingsScreen.open({
    restart: () => {
      if (!pathRestartRun()) {
        pathEndAdventure();
        alert("Unable to restart the adventure.");
      }
    },
    end: () => pathEndAdventure()
  });

  return true;
}

function pathMousePressed() {
  // The confirmation modal takes priority over every other screen action.
  if (adventureConfirmOpen) {
    if (pathPointInside(mouseX,mouseY,PATH_CONFIRM_BUTTONS.cancel)) {
      cancelAdventureConfirmation();
    } else if (pathPointInside(mouseX,mouseY,PATH_CONFIRM_BUTTONS.confirm)) {
      confirmAdventureAction();
    }
    return false;
  }

  if (
    pathSettingsAvailable() &&
    pathPointInside(mouseX, mouseY, PATH_SETTINGS_BUTTON)
  ) {
    pathOpenSettings();
    return false;
  }

  if (gameState==="pathSelection") {
    if (pathPointInside(mouseX,mouseY,PATH_MENU_BUTTON)) {
      gameState="mainMenu";return false;
    }
    for (let i=0;i<PATH_BOSS_ROUTES.length;i++) {
      if (pathPointInside(mouseX,mouseY,pathTerritoryCardBox(i))) {
        pathSelectBossRoute(PATH_BOSS_ROUTES[i].id);return false;
      }
    }
    return false;
  }

  if (gameState==="pathMap") {
    if (pathPointInside(mouseX,mouseY,PATH_MENU_BUTTON)) {
      pathLeaveToMainMenu();return false;
    }
    for (const node of pathAvailableNodes()) {
      if (pathPointInside(mouseX,mouseY,pathNodeBounds(node))) {
        pathSelectNode(node.id);
        return false;
      }
    }
    return false;
  }

  if (gameState==="pathEncounter") {
    if (pathPointInside(mouseX,mouseY,PATH_ENCOUNTER_BUTTONS.back) ||
        pathPointInside(mouseX,mouseY,PATH_ENCOUNTER_BUTTONS.leave)) {
      pathReturnToMap();return false;
    }
    if (pathPointInside(mouseX,mouseY,PATH_ENCOUNTER_BUTTONS.accept)) {
      pathAcceptEventOffer();return false;
    }
    if (pathPointInside(mouseX,mouseY,PATH_ENCOUNTER_BUTTONS.fight)) {
      pathDeclineEvent();return false;
    }
    return false;
  }

  if (gameState==="pathEventResult") {
    if (pathPointInside(mouseX,mouseY,PATH_CONTINUE_BUTTON)) {
      pathContinueEventResult();
    }
    return false;
  }

  if (gameState==="pathEncounterVictory") {
    if (pathPointInside(mouseX,mouseY,PATH_RESULT_BUTTONS.single)) {
      adventureResult = null;
      gameState="pathMap";
    }
    return false;
  }

  if (gameState==="pathVictory") {
    if (pathPointInside(mouseX,mouseY,PATH_RESULT_BUTTONS.primary)) {
      pathStartNextTerritory();
    } else if (pathPointInside(mouseX,mouseY,PATH_RESULT_BUTTONS.secondary)) {
      pathEndAdventure();
    }
    return false;
  }

  if (gameState==="pathDefeat") {
    if (pathPointInside(mouseX,mouseY,PATH_RESULT_BUTTONS.primary)) {
      pathClearTemporaryRun();
      adventureResult = null;
      gameState="pathSelection";
    } else if (pathPointInside(mouseX,mouseY,PATH_RESULT_BUTTONS.secondary)) {
      pathEndAdventure();
    }
  }
  return false;
}
