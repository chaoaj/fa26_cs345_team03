/**
 * WHIMSY & WOE
 * Barebones branching path map and encounter flow.
 */

const PATH_NODE_W = 132;
const PATH_NODE_H = 62;
const PATH_BOSS_ROUTES = [
  {
    id: "corruptedBear",
    name: "Corrupted Bear",
    title: "CORRUPTED BEAR",
    mechanic: "Decay",
    description: "Rotten guardians spread Decay and weaken healing.",
    minions: {
      guards: ["Blighted Hare", "Thornling"],
      scouts: ["Rootbound Scout", "Rootbound Scout", "Mossling"],
      pack: ["Blighted Wolf", "Blighted Wolf"]
    }
  },
  {
    id: "corruptedOwl",
    name: "Corrupted Owl",
    title: "CORRUPTED OWL",
    mechanic: "Exhaustion",
    description: "Night hunters exhaust their prey and disrupt their turns.",
    minions: {
      guards: ["Gloamwing Owl", "Dusktalon"],
      scouts: ["Shattered Feather", "Nightfeather", "Gloamwing Owl"],
      pack: ["Moonlit Stalker", "Moonlit Stalker"]
    }
  },
  {
    id: "corruptedDeer",
    name: "Corrupted Deer",
    title: "CORRUPTED DEER",
    mechanic: "Withering",
    description: "Withered creatures sap Sanity and weaken recovery.",
    minions: {
      guards: ["Hollow Fawn", "Witherling"],
      scouts: ["Pale Stag", "Mossbound Fawn", "Thorn Deer"],
      pack: ["Withered Stag", "Withered Stag"]
    }
  },
  {
    id: "corruptedSpikyBeast",
    name: "Corrupted Spiky Beast",
    title: "SPIKY BEAST",
    mechanic: "Spikes and Corruption",
    description: "Spiked beasts punish attacks and spread corruption.",
    minions: {
      guards: ["Briarback", "Thornshell"],
      scouts: ["Spiked Crawler", "Spiked Crawler", "Corrupted Husk"],
      pack: ["Pricklemaw", "Pricklemaw"]
    }
  },
  {
    id: "corruptedBird",
    name: "Corrupted Bird",
    title: "CORRUPTED BIRD",
    mechanic: "Flight and Greed",
    description: "Greedy fliers evade attacks and punish exposed foes.",
    minions: {
      guards: ["Duskwing", "Greedling"],
      scouts: ["Fallen Fledgling", "Skywretch", "Duskwing"],
      pack: ["Skywretch", "Skywretch"]
    }
  },
  {
    id: "corruptedRabbit",
    name: "Corrupted Rabbit",
    title: "CORRUPTED RABBIT",
    mechanic: "Leeching Poison",
    description: "Poisoned minions drain their prey over time.",
    minions: {
      guards: ["Venomhare", "Leeching Wisp"],
      scouts: ["Poisoned Cottontail", "Venomhare", "Leechling"],
      pack: ["Venomhare", "Venomhare"]
    }
  },
  {
    id: "corruptedWolf",
    name: "Corrupted Wolf",
    title: "CORRUPTED WOLF",
    mechanic: "Replication and Corruption",
    description: "Pack hunters echo the Wolf's attacks and corruption.",
    minions: {
      guards: ["Echo Stalker", "Packling"],
      scouts: ["Corrupted Packling", "Corrupted Packling", "Echo Wolf"],
      pack: ["Echo Wolf", "Echo Wolf"]
    }
  }
];

const PATH_NODES = [
  {
    id: "start",
    parents: [],
    x: 500,
    y: 120,
    title: "THE FOREST",
    kind: "Start"
  },
  {
    id: "forest-guard",
    parents: ["start"],
    x: 300,
    y: 270,
    title: "Forest Guard",
    kind: "Combat",
    description: "A pair of corrupted minions block the trail.",
    minionGroup: "guards"
  },
  {
    id: "moonwell",
    parents: ["start"],
    x: 700,
    y: 270,
    title: "Moonwell",
    kind: "Event",
    description: "A quiet spring offers a gift, but its water is touched by corruption.",
    outcomes: [
      {
        effect: {
          kind: "Buff",
          name: "Moonwell blessing",
          detail: "+10 starting and maximum Sanity",
          sanityModifier: 10
        }
      },
      {
        effect: {
          kind: "Curse",
          name: "Shadow curse",
          detail: "-5 starting Sanity",
          sanityModifier: -5
        }
      }
    ]
  },
  {
    id: "old-shrine",
    parents: ["forest-guard"],
    x: 160,
    y: 420,
    title: "Old Shrine",
    kind: "Event",
    description: "The shrine can strengthen your resolve or mark you with a curse.",
    outcomes: [
      {
        effect: {
          kind: "Buff",
          name: "Ancient blessing",
          detail: "+5 starting and maximum Sanity",
          sanityModifier: 5
        }
      },
      {
        effect: {
          kind: "Curse",
          name: "Withering curse",
          detail: "-10 starting Sanity",
          sanityModifier: -10
        }
      }
    ]
  },
  {
    id: "rootbound-scouts",
    parents: ["forest-guard"],
    x: 400,
    y: 420,
    title: "Rootbound Scouts",
    kind: "Combat",
    description: "Three scouts have gathered around the old forest road.",
    minionGroup: "scouts"
  },
  {
    id: "withered-grove",
    parents: ["moonwell"],
    x: 600,
    y: 420,
    title: "Withered Grove",
    kind: "Event",
    description: "The grove is full of strange fruit and restless shadows.",
    outcomes: [
      {
        effect: {
          kind: "Buff",
          name: "Golden fruit",
          detail: "+5 starting and maximum Sanity",
          sanityModifier: 5
        }
      },
      {
        effect: {
          kind: "Curse",
          name: "Rootbound curse",
          detail: "-5 starting Sanity",
          sanityModifier: -5
        }
      }
    ]
  },
  {
    id: "corrupted-pack",
    parents: ["moonwell"],
    x: 840,
    y: 420,
    title: "Corrupted Pack",
    kind: "Combat",
    description: "A corrupted pack guards the way forward.",
    minionGroup: "pack"
  },
  {
    id: "forest-boss",
    parents: [
      "old-shrine",
      "rootbound-scouts",
      "withered-grove",
      "corrupted-pack"
    ],
    x: 500,
    y: 565,
    title: "FOREST BOSS",
    kind: "Boss",
    description: "The corruption's source waits beyond the branching paths."
  }
];

let pathRun = null;
// =====================================================
// ADVENTURE LIFECYCLE
// =====================================================
let adventureResult = null;
let adventureConfirmAction = null;
let adventureConfirmOpen = false;
let adventureTerminated = false;

const ADVENTURE_HANDOFF_KEY = "ww_adventure_handoff";
const ADVENTURE_RESULT_KEY = "ww_adventure_combat_result";

// Generates an ID for each adventure and encounter.
function adventureCreateId() {
  return Date.now().toString(36) + "-" +
    Math.random().toString(36).slice(2);
}

function pathCreateRun() {
  adventureTerminated = false;
  adventureResult = null;

  return {
    runId: adventureCreateId(),
    profileId: selectedProfile ? selectedProfile.id : null,
    classId: selectedProfile
      ? selectedProfile.selectedClassId
      : null,
    bossId: null,
    currentNodeId: "start",
    completedNodeIds: ["start"],
    pendingNodeId: null,
    pendingEncounterId: null,
    effects: [],
    status: "active"
  };
}

function pathGetNode(id) {
  return PATH_NODES.find(node => node.id === id);
}

function pathNormalizeRun(savedRun) {
  if (!savedRun || typeof savedRun !== "object") {
    return pathCreateRun();
  }

  const validIds = PATH_NODES.map(node => node.id);
  const completed = Array.isArray(savedRun.completedNodeIds)
    ? savedRun.completedNodeIds.filter(id => validIds.includes(id))
    : ["start"];
  const currentNodeId = validIds.includes(savedRun.currentNodeId)
    ? savedRun.currentNodeId
    : "start";
  const pendingNode = pathGetNode(savedRun.pendingNodeId);
  const currentNode = pathGetNode(currentNodeId);
  const pendingIsAvailable =
    pendingNode &&
    currentNode &&
    pendingNode.parents.includes(currentNode.id);
  const retryNode = pathGetNode(savedRun.retryNodeId);
  const retryIsAvailable =
    retryNode &&
    currentNode &&
    retryNode.parents.includes(currentNode.id) &&
    !completed.includes(retryNode.id);
  const savedBossId = Object.prototype.hasOwnProperty.call(savedRun, "bossId")
    ? savedRun.bossId
    : "corruptedBear";
  const bossId = savedBossId === null
    ? null
    : PATH_BOSS_ROUTES.some(route => route.id === savedBossId)
      ? savedBossId
      : "corruptedBear";

  if (!completed.includes("start")) {
    completed.unshift("start");
  }

  return {
    bossId,
    currentNodeId: currentNodeId,
    completedNodeIds: completed,
    pendingNodeId: pendingIsAvailable ? pendingNode.id : null,
    retryNodeId: pendingIsAvailable ? null : retryIsAvailable ? retryNode.id : null,
    effects: Array.isArray(savedRun.effects)
      ? savedRun.effects
        .filter(effect =>
          effect &&
          (effect.kind === "Buff" || effect.kind === "Curse") &&
          typeof effect.name === "string" &&
          typeof effect.detail === "string"
        )
        .map(effect => ({
          kind: effect.kind,
          name: effect.name,
          detail: effect.detail,
          sanityModifier: Number.isFinite(effect.sanityModifier)
            ? Math.trunc(effect.sanityModifier)
            : null
        }))
      : []
  };
}

// function pathPersistRun() {
//   if (!selectedProfile) {
//     return;
//   }

//   if (!selectedProfile.paths || typeof selectedProfile.paths !== "object") {
//     selectedProfile.paths = {};
//   }

//   selectedProfile.paths.branchingPath = pathRun;

//   if (!saveProfiles()) {
//     console.error("Unable to save path progression.");
//   }
// }
function pathPersistRun() {
  // Active adventures are temporary.
  // Do not save them as resumable profile progress.

  return Boolean(pathRun);
}

function clearAdventureState() {
  if (!selectedProfile) {
    console.error("Cannot clean up an adventure without a selected profile.");
    return false;
  }

  if (!selectedProfile.paths ||
      typeof selectedProfile.paths !== "object") {
    selectedProfile.paths = {};
  }

  // Keep a copy so we can restore it if saving fails.
  const oldBranchingPath = selectedProfile.paths.branchingPath;
  const hadOldBranchingPath =
    Object.prototype.hasOwnProperty.call(
      selectedProfile.paths,
      "branchingPath"
    );

  delete selectedProfile.paths.branchingPath;

  // Save the profile without changing achievements, decks, or unlocks.
  if (!saveProfiles()) {
    if (hadOldBranchingPath) {
      selectedProfile.paths.branchingPath = oldBranchingPath;
    }

    console.error("Adventure cleanup could not be saved.");
    return false;
  }

  // Only clear the in-memory run after the profile save succeeds.
  pathRun = null;
  adventureConfirmOpen = false;
  adventureConfirmAction = null;
  adventureTerminated = true;

  try {
    sessionStorage.removeItem(ADVENTURE_HANDOFF_KEY);
    sessionStorage.removeItem(ADVENTURE_RESULT_KEY);
  } catch (error) {
    console.error("Unable to clear temporary adventure data:", error);
  }

  return true;
}

function finishAdventure(result) {
  if (adventureTerminated || !pathRun) {
    return false;
  }

  if (!result || !["victory", "defeat", "abandoned"].includes(result.type)) {
    console.error("Invalid adventure result:", result);
    return false;
  }

  // Capture information before clearing the run.
  const completedResult = {
    type: result.type,
    runId: pathRun.runId,
    profileId: pathRun.profileId,
    classId: pathRun.classId,
    bossId: pathRun.bossId,
    enemyName: result.enemyName || "Unknown enemy",
    territoryName: result.territoryName ||
      (pathRun.bossId
        ? pathGetBossRoute(pathRun.bossId).name
        : "Unknown territory"),
    reason: result.reason || "",
    timestamp: Date.now()
  };

  // A boss victory is a completed territory run.
  // Actual permanent achievements and unlocks must be awarded
  // by Mike's achievement system, not by this function.
  adventureResult = completedResult;

  // Prevent additional actions from this adventure.
  adventureTerminated = true;

  // Clear the temporary run.
  const cleanupSucceeded = clearAdventureState();

  if (!cleanupSucceeded) {
    console.error(
      "Adventure cleanup could not be saved. " +
      "Do not assume permanent progression was committed."
    );
    return false;
  }

  // Show the result screen.
  if (result.type === "victory") {
    gameState = "pathVictory";
  } else {
    gameState = "pathDefeat";
  }

  return true;
}

function requestAbandon() {
  if (!pathRun || adventureTerminated) {
    return false;
  }

  adventureConfirmAction = "abandon";
  adventureConfirmOpen = true;

  return true;
}

function requestRestartAdventure() {
  if (!pathRun || adventureTerminated) {
    return false;
  }

  adventureConfirmAction = "restart";
  adventureConfirmOpen = true;

  return true;
}

function cancelAdventureConfirmation() {
  adventureConfirmOpen = false;
  adventureConfirmAction = null;

  // Do not modify the current run.
  // Its node, effects, and choices remain untouched.
}

function confirmAdventureAction() {
  if (!adventureConfirmOpen || !adventureConfirmAction) {
    return false;
  }

  const action = adventureConfirmAction;

  adventureConfirmOpen = false;
  adventureConfirmAction = null;

  if (action === "abandon") {
    return finishAdventure({
      type: "abandoned",
      reason: "The player chose to end the adventure."
    });
  }

  if (action === "restart") {
    const previousBossId = pathRun.bossId;

    if (!clearAdventureState()) {
      return false;
    }

    // Create a completely fresh run.
    pathRun = pathCreateRun();

    // Keep the same territory when restarting.
    if (previousBossId) {
      pathRun.bossId = previousBossId;
      gameState = "pathMap";
    } else {
      gameState = "pathSelection";
    }

    pathPersistRun();

    return true;
  }

  return false;
}

function pathOpen() {
  // Read URL parameters first.
  const params = new URLSearchParams(window.location.search);
  const pathResult = params.get("pathResult");

  // A lost adventure must end immediately.
  // Do this BEFORE restoring any saved adventure.
  if (pathResult === "lost") {
    finishAdventure();

    // Show the defeat screen.
    gameState = "pathDefeat";

    // Remove old combat results from the URL.
    const url = new URL(window.location.href);
    url.searchParams.delete("pathResult");
    url.searchParams.delete("pathNode");
    window.history.replaceState(null, "", url);

    return;
  }

  // Restore the saved run only if it was not lost.
  const savedRun =
    selectedProfile &&
    selectedProfile.paths &&
    selectedProfile.paths.branchingPath;

  pathRun = pathNormalizeRun(savedRun);

  const resultNode = pathGetNode(params.get("pathNode"));

  const isPendingCombatResult =
    resultNode &&
    resultNode.id === pathRun.pendingNodeId &&
    (resultNode.kind === "Combat" || resultNode.kind === "Boss");


  let combatVictoryResolved = false;
  // Handle successful combat.
  if (isPendingCombatResult && pathResult === "won") {
    pathResolveCurrentEncounter();

    if (resultNode.kind === "Combat") {
      // Regular encounter: show its own victory screen.
      gameState = "pathEncounterVictory";
    } else if (resultNode.kind === "Boss") {
      // Territory boss: show territory/story victory.
      gameState = "pathVictory";
    }

    combatVictoryResolved = true;

  } else if (
    isPendingCombatResult &&
    pathResult === "abandoned"
  ) {
    pathRun.pendingNodeId = null;
    pathRun.retryNodeId = resultNode.id;
    pathPersistRun();
  }

  // Clean up URL parameters.
  if (params.has("pathResult") || params.has("pathNode")) {
    const url = new URL(window.location.href);
    url.searchParams.delete("pathResult");
    url.searchParams.delete("pathNode");
    window.history.replaceState(null, "", url);
  }

  // Determine which screen to display.
  if (!pathRun.bossId) {
    gameState = "pathSelection";

  } else if (pathRun.pendingNodeId) {
    const pendingNode = pathGetNode(pathRun.pendingNodeId);

    if (pendingNode.kind === "Combat" || pendingNode.kind === "Boss") {
      pathRun.pendingNodeId = null;
      pathRun.retryNodeId = pendingNode.id;
      pathPersistRun();
      gameState = "pathMap";
    } else {
      gameState = "pathEncounter";
    }

  } else if (pathRun.currentNodeId === "forest-boss") {
    gameState = "pathVictory";

  } else {
    gameState = "pathMap";
  }

  pathPersistRun();
}

function pathLaunchCombat(node) {
  const params = new URLSearchParams();
  params.set("pathNode", node.id);
  if (selectedProfile) {
    params.set("profile", selectedProfile.id);
  }
  if (node.kind === "Boss") {
    params.set("pathBoss", node.id);
    params.set("boss", pathRun.bossId);
    window.location.href = "combat/combat_testing.html?" + params;
    return;
  }

  const route = pathGetBossRoute(pathRun.bossId);
  const minionNames = route.minions[node.minionGroup];
  if (!Array.isArray(minionNames) || minionNames.length === 0) {
    throw new TypeError("No minion roster for path node: " + node.id);
  }
  const minions = minionNames.map(name => ({
    name,
    bossId: route.id,
    maxSanity: 100,
    damageMultiplier: 0.65
  }));
  params.set("enemies", JSON.stringify(minions));
  window.location.href = "combat/combat_testing.html?" + params;
}

function pathStartNewRun() {
  pathRun = pathCreateRun();
  pathPersistRun();
  gameState = "pathSelection";
}

function pathGetBossRoute(bossId) {
  const route = PATH_BOSS_ROUTES.find(candidate => candidate.id === bossId);
  if (!route) {
    throw new TypeError("Unknown boss path: " + bossId);
  }
  return route;
}

function pathSelectBossRoute(bossId) {
  const route = PATH_BOSS_ROUTES.find(candidate => candidate.id === bossId);
  if (!route || !pathRun) {
    return false;
  }
  pathRun.bossId = route.id;
  pathPersistRun();
  gameState = "pathMap";
  return true;
}

function pathCurrentNode() {
  return pathGetNode(pathRun.currentNodeId);
}

function pathAvailableNodes() {
  const current = pathCurrentNode();
  if (!current) {
    return [];
  }

  if (pathRun.retryNodeId) {
    const retryNode = pathGetNode(pathRun.retryNodeId);
    return retryNode &&
      retryNode.parents.includes(current.id) &&
      !pathRun.completedNodeIds.includes(retryNode.id)
      ? [retryNode]
      : [];
  }

  return PATH_NODES.filter(node =>
    node.parents.includes(current.id) &&
    !pathRun.completedNodeIds.includes(node.id)
  );
}

function pathNodeBounds(node) {
  return {
    x: node.x - PATH_NODE_W / 2,
    y: node.y - PATH_NODE_H / 2,
    w: PATH_NODE_W,
    h: PATH_NODE_H
  };
}

function pathPointInside(px, py, box) {
  return (
    px >= box.x &&
    px <= box.x + box.w &&
    py >= box.y &&
    py <= box.y + box.h
  );
}

function pathDrawMap() {
  if (!pathRun) {
    pathOpen();
  }
  if (!pathRun || !pathRun.bossId) {
    gameState = "pathSelection";
    return;
  }

  pathDrawBackdrop();
  pathDrawHeader();
  pathDrawConnections();

  for (const node of PATH_NODES) {
    pathDrawNode(node);
  }

  pathDrawEffects();
  cursor(ARROW);
}

function pathDrawBackdrop() {
  if (mmBackground && mmBackground.width > 1) {
    image(mmBackground, 0, 0, width, height);
  } else {
    background(18, 12, 32);
  }

  noStroke();
  fill(10, 7, 22, 185);
  rect(0, 0, width, height);
}

function pathDrawHeader() {
  const route = pathGetBossRoute(pathRun.bossId);
  push();
  textFont("Georgia");
  textAlign(CENTER, CENTER);
  noStroke();
  fill("#ffe0a0");
  textStyle(BOLD);
  textSize(30);
  text("Choose Your Route", width / 2, 34);

  fill("#d6b5e5");
  textStyle(NORMAL);
  textSize(14);
  text(
    "Follow the " + route.name + " path; its minions use " +
      route.mechanic + " abilities.",
    width / 2,
    63
  );

  pathDrawButton(24, 22, 118, 38, "END RUN", false);
  pop();
}

function pathDrawConnections() {
  push();
  for (const node of PATH_NODES) {
    for (const parentId of node.parents) {
      const parent = pathGetNode(parentId);
      if (!parent) {
        continue;
      }

      const used = (
        pathRun.completedNodeIds.includes(parent.id) &&
        pathRun.completedNodeIds.includes(node.id)
      );
      const available = pathRun.currentNodeId === parent.id;

      stroke(
        used
          ? color(255, 207, 123, 220)
          : available
            ? color(204, 157, 241, 190)
            : color(155, 130, 176, 75)
      );
      strokeWeight(used ? 3 : available ? 2 : 1.5);
      line(
        parent.x,
        parent.y + PATH_NODE_H / 2 - 2,
        node.x,
        node.y - PATH_NODE_H / 2 + 2
      );
    }
  }
  pop();
}

function pathNodeColor(node) {
  if (node.kind === "Combat") {
    return ["#743b55", "#f49cac"];
  }
  if (node.kind === "Event") {
    return ["#365a4d", "#a9e3b4"];
  }
  if (node.kind === "Boss") {
    return ["#694623", "#ffd071"];
  }
  return ["#4a3761", "#d9b8ff"];
}

function pathDrawNode(node) {
  const box = pathNodeBounds(node);
  const complete = pathRun.completedNodeIds.includes(node.id);
  const available = pathAvailableNodes().some(
    availableNode => availableNode.id === node.id
  );
  const hovered = available && pathPointInside(mouseX, mouseY, box);
  const colors = pathNodeColor(node);

  push();
  drawingContext.shadowBlur = hovered ? 18 : 6;
  drawingContext.shadowColor = available ? colors[1] : "#24182f";

  stroke(
    complete
      ? "#ffd071"
      : available
        ? colors[1]
        : color(160, 140, 170, 90)
  );
  strokeWeight(complete || hovered ? 2.5 : 1.4);
  fill(
    complete
      ? "#59432f"
      : available
        ? colors[0]
        : color(35, 29, 45, 225)
  );
  rect(box.x, box.y, box.w, box.h, 12);

  drawingContext.shadowBlur = 0;
  noStroke();
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  textSize(node.kind === "Start" || node.kind === "Boss" ? 13 : 15);
  fill(complete || available ? "#fff0ce" : color(165, 155, 170));
  text(
    node.kind === "Boss" ? pathGetBossRoute(pathRun.bossId).title : node.title,
    node.x,
    node.y - 8
  );

  textStyle(NORMAL);
  textSize(11);
  fill(complete || available ? colors[1] : color(150, 140, 155));
  text(node.kind.toUpperCase(), node.x, node.y + 14);
  pop();
}

function pathDrawBossSelection() {
  if (!pathRun) {
    pathOpen();
  }

  pathDrawBackdrop();
  push();
  textFont("Georgia");
  textAlign(CENTER, CENTER);
  noStroke();
  fill("#ffe0a0");
  textStyle(BOLD);
  textSize(30);
  text("Choose a Boss Path", width / 2, 42);
  fill("#d6b5e5");
  textStyle(NORMAL);
  textSize(14);
  text(
    "Each path's minions use the abilities and status effects of its final boss.",
    width / 2,
    76
  );

  pathDrawButton(24, 22, 118, 38, "MAIN MENU", false);

  const columns = 3;
  const cardW = 290;
  const cardH = 112;
  const gapX = 25;
  const gapY = 22;
  const startX = (width - (columns * cardW + (columns - 1) * gapX)) / 2;
  const startY = 128;
  for (let i = 0; i < PATH_BOSS_ROUTES.length; i++) {
    const route = PATH_BOSS_ROUTES[i];
    const column = i === PATH_BOSS_ROUTES.length - 1 ? 1 : i % columns;
    const row = Math.floor(i / columns);
    const box = {
      x: startX + column * (cardW + gapX),
      y: startY + row * (cardH + gapY),
      w: cardW,
      h: cardH
    };
    const hovered = pathPointInside(mouseX, mouseY, box);

    stroke(hovered ? "#ffe0a0" : "#a779bb");
    strokeWeight(hovered ? 2.5 : 1.4);
    fill(hovered ? "#654122" : "#21162e");
    rect(box.x, box.y, box.w, box.h, 12);
    noStroke();
    fill("#fff0ce");
    textStyle(BOLD);
    textSize(17);
    text(route.name, box.x + box.w / 2, box.y + 28);
    fill("#cfe5cf");
    textStyle(NORMAL);
    textSize(13);
    text(route.description, box.x + 14, box.y + 54, box.w - 28, 38);
    fill("#ffd071");
    textStyle(BOLD);
    textSize(11);
    text("THEME: " + route.mechanic.toUpperCase(),
      box.x + box.w / 2, box.y + box.h - 14);
  }

  pop();
  cursor(ARROW);
}

function pathDrawEffects() {
  const effectText = pathRun.effects.length
    ? pathRun.effects.map(effect =>
        effect.kind + ": " + effect.name + " (" + effect.detail + ")"
      ).join("  |  ")
    : "None yet";

  push();
  textFont("Georgia");
  textAlign(LEFT, CENTER);
  noStroke();
  fill("#eadbf0");
  textSize(13);
  text("Run effects: " + effectText, 24, 630, width - 48, 18);
  pop();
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
  text(label, x + w / 2, y + h / 2);
  pop();
}

function pathDrawEncounter() {
  if (!pathRun) {
    pathOpen();
  }
  if (!pathRun || !pathRun.bossId || gameState !== "pathEncounter") {
    return;
  }

  pathDrawBackdrop();
  const node = pathGetNode(pathRun.pendingNodeId);
  if (!node) {
    gameState = "pathMap";
    return;
  }

  if (node.kind !== "Event") {
    pathLaunchCombat(node);
    return;
  }

  push();
  textFont("Georgia");
  textAlign(CENTER, CENTER);

  pathDrawButton(24, 22, 118, 38, "BACK TO MAP", false);

  noStroke();
  fill("#a9e3b4");
  textStyle(BOLD);
  textSize(16);
  text(pathGetBossRoute(pathRun.bossId).name.toUpperCase() + " PATH EVENT",
    width / 2, 105);

  fill("#fff0ce");
  textSize(34);
  text(node.title, width / 2, 155);

  fill("#d6b5e5");
  textStyle(NORMAL);
  textSize(18);
  text(node.description, width / 2, 202, 720, 54);

  pathDrawEventRoll();

  noStroke();
  fill("#c8b7d0");
  textSize(13);
  text("Resolve the event to continue your journey.", width / 2, 600);
  pop();
  cursor(ARROW);
}

function pathDrawEventRoll() {
  const button = { x: 350, y: 350, w: 300, h: 62 };
  const hovered = pathPointInside(mouseX, mouseY, button);

  push();
  textAlign(CENTER, CENTER);
  noStroke();
  fill("#cfe5cf");
  textSize(18);
  text("50% chance to gain a buff, 50% chance to be cursed", width / 2, 300);
  pathDrawButton(
    button.x,
    button.y,
    button.w,
    button.h,
    "REVEAL YOUR FATE",
    hovered
  );
  pop();
}

function pathResolveCurrentEncounter(effect) {
  const node = pathGetNode(pathRun && pathRun.pendingNodeId);
  if (!node) {
    gameState = "pathMap";
    return;
  }

  if (
    node.kind === "Event" &&
    !node.outcomes.some(outcome => outcome.effect === effect)
  ) {
    return;
  }

  if (effect) {
    pathRun.effects.push(effect);
  }

  if (!pathRun.completedNodeIds.includes(node.id)) {
    pathRun.completedNodeIds.push(node.id);
  }

  pathRun.currentNodeId = node.id;
  pathRun.pendingNodeId = null;
  pathRun.retryNodeId = null;
  pathPersistRun();

  gameState = node.kind === "Boss" ? "pathVictory" : "pathMap";
}

function pathCancelEncounter() {
  if (pathRun) {
    pathRun.pendingNodeId = null;
    pathPersistRun();
  }
  gameState = "pathMap";
}


/**
 * ENCOUNTER VICTORY
 * Shown when a regular combat encounter is completed.
 * The player returns to the territory map.
 */
function pathDrawEncounterVictory() {
  pathDrawBackdrop();

  push();
  textFont("Georgia");
  textAlign(CENTER, CENTER);
  noStroke();

  fill("#ffe0a0");
  textStyle(BOLD);
  textSize(40);
  text("Encounter Victory!", width / 2, 190);

  fill("#fff0ce");
  textStyle(NORMAL);
  textSize(21);

  const enemyName = adventureResult && adventureResult.enemyName
    ? adventureResult.enemyName
    : "Your enemy";

  text("You defeated " + enemyName + ".", width / 2, 260);

  fill("#d6b5e5");
  textSize(17);
  text(
    "The path ahead awaits. Return to the map to continue your adventure.",
    width / 2,
    315,
    720,
    60
  );

  pathDrawButton(
    400, 400, 200, 55,
    "RETURN TO PATH",
    pathPointInside(mouseX, mouseY,
      { x: 400, y: 400, w: 200, h: 55 })
  );

  pop();
  cursor(ARROW);
}


/**
 * TERRITORY VICTORY
 * Shown when the player defeats a territory boss.
 */
function pathDrawTerritoryVictory() {
  pathDrawBackdrop();

  const result = adventureResult;

  push();
  textFont("Georgia");
  textAlign(CENTER, CENTER);
  noStroke();

  fill("#ffe0a0");
  textStyle(BOLD);
  textSize(40);
  text("Territory Completed!", width / 2, 190);

  fill("#fff0ce");
  textStyle(NORMAL);
  textSize(21);

  const territoryName = result && result.territoryName
    ? result.territoryName
    : "the territory";

  text("You conquered " + territoryName + ".", width / 2, 260);

  fill("#d6b5e5");
  textSize(18);
  text(
    "The territory boss has fallen. Your permanent rewards are retained.",
    width / 2,
    320,
    720,
    60
  );

  fill("#ffe0a0");
  textStyle(BOLD);
  textSize(16);
  text("Your journey through this territory is complete.", width / 2, 365);

  pathDrawButton(
    400, 420, 200, 55,
    "MAIN MENU",
    pathPointInside(mouseX, mouseY,
      { x: 400, y: 420, w: 200, h: 55 })
  );

  pop();
  cursor(ARROW);
}


/**
 * FINAL STORY VICTORY
 * Shown when the player defeats Corrupted Wolf.
 */
function pathDrawFinalStoryVictory() {
  pathDrawBackdrop();

  push();
  textFont("Georgia");
  textAlign(CENTER, CENTER);
  noStroke();

  fill("#ffe0a0");
  textStyle(BOLD);
  textSize(43);
  text("The Forest Reclaimed", width / 2, 180);

  fill("#fff0ce");
  textStyle(NORMAL);
  textSize(22);
  text("The corruption has finally been defeated.", width / 2, 255);

  fill("#d6b5e5");
  textSize(18);
  text(
    "The forest is free. Your journey has brought peace back to the woodland.",
    width / 2,
    315,
    740,
    65
  );

  fill("#ffe0a0");
  textStyle(BOLD);
  textSize(17);
  text("Your story is complete.", width / 2, 375);

  pathDrawButton(
    400, 425, 200, 55,
    "MAIN MENU",
    pathPointInside(mouseX, mouseY,
      { x: 400, y: 425, w: 200, h: 55 })
  );

  pop();
  cursor(ARROW);
}


/**
 * VICTORY SCREEN ROUTER
 * Chooses the correct territory or final story screen.
 */
function pathDrawVictory() {
  const finalStory =
    adventureResult &&
    adventureResult.bossId === "corruptedWolf";

  if (finalStory) {
    pathDrawFinalStoryVictory();
  } else {
    pathDrawTerritoryVictory();
  }
}


/**
 * DEFEAT SCREEN
 * Shown when the player's adventure ends in defeat.
 */
function pathDrawDefeat() {
  pathDrawBackdrop();

  push();
  textFont("Georgia");
  textAlign(CENTER, CENTER);
  noStroke();

  fill("#e99b9b");
  textStyle(BOLD);
  textSize(42);
  text("Your Adventure Has Ended", width / 2, 190);

  fill("#fff0ce");
  textStyle(NORMAL);
  textSize(21);

  const enemyName = adventureResult && adventureResult.enemyName
    ? adventureResult.enemyName
    : "the dangers of the forest";

  text("You were defeated by " + enemyName + ".", width / 2, 265);

  fill("#d6b5e5");
  textSize(18);
  text(
    "This adventure is over, but your permanent rewards remain.",
    width / 2,
    325,
    720,
    60
  );

  fill("#e99b9b");
  textStyle(BOLD);
  textSize(16);
  text("A new adventure can begin from the Main Menu.", width / 2, 365);

  pathDrawButton(
    400, 420, 200, 55,
    "MAIN MENU",
    pathPointInside(mouseX, mouseY,
      { x: 400, y: 420, w: 200, h: 55 })
  );

  pop();
  cursor(ARROW);
}

function pathDrawAdventureConfirmation() {
  const modalX = 235;
  const modalY = 205;
  const modalW = 530;
  const modalH = 270;

  // Dark overlay
  push();
  noStroke();
  fill(0, 0, 0, 175);
  rect(0, 0, width, height);

  // Modal background
  fill(35, 23, 47);
  stroke(190, 145, 215);
  strokeWeight(2);
  rect(modalX, modalY, modalW, modalH, 18);

  // Title
  noStroke();
  fill(255, 225, 165);
  textAlign(CENTER, CENTER);
  textSize(27);
  text("End Adventure?", width / 2, modalY + 43);

  // Description
  fill(235, 220, 240);
  textAlign(CENTER, TOP);
  textSize(16);

  text(
    "Your temporary path progress and adventure effects will be lost.",
    modalX + 30,
    modalY + 90,
    modalW - 60,
    48
  );

  text(
    "Permanent achievements, unlocked cards, and profile progress will remain.",
    modalX + 30,
    modalY + 140,
    modalW - 60,
    45
  );

  // Cancel button
  fill(35, 23, 47);
  stroke(175, 125, 200);
  strokeWeight(1.5);
  rect(320, 395, 155, 45, 10);

  noStroke();
  fill(255, 230, 175);
  textAlign(CENTER, CENTER);
  textSize(14);
  text("CANCEL", 397.5, 417.5);

  // End Adventure button
  fill(35, 23, 47);
  stroke(175, 125, 200);
  strokeWeight(1.5);
  rect(525, 395, 155, 45, 10);

  noStroke();
  fill(255, 230, 175);
  text("END ADVENTURE", 602.5, 417.5);

  pop();
}


function pathMousePressed() {

  // Confirmation modal gets priority over every other screen action.
  if (adventureConfirmOpen) {

    if (pathPointInside(mouseX, mouseY,
      { x: 320, y: 395, w: 155, h: 45 })) {

      cancelAdventureConfirmation();
      return false;
    }

    if (pathPointInside(mouseX, mouseY,
      { x: 525, y: 395, w: 155, h: 45 })) {

      confirmAdventureAction();
      return false;
    }

    return false;
  }

  if (gameState === "pathSelection") {
    if (pathPointInside(mouseX, mouseY, { x: 24, y: 22, w: 118, h: 38 })) {
      //gameState = "mainMenu";
      requestAbandon();
      return false;
    }

    const columns = 3;
    const cardW = 290;
    const cardH = 112;
    const gapX = 25;
    const gapY = 22;
    const startX = (width - (columns * cardW + (columns - 1) * gapX)) / 2;
    const startY = 128;
    for (let i = 0; i < PATH_BOSS_ROUTES.length; i++) {
      const box = {
        x: startX +
          (i === PATH_BOSS_ROUTES.length - 1 ? 1 : i % columns) *
            (cardW + gapX),
        y: startY + Math.floor(i / columns) * (cardH + gapY),
        w: cardW,
        h: cardH
      };
      if (pathPointInside(mouseX, mouseY, box)) {
        pathSelectBossRoute(PATH_BOSS_ROUTES[i].id);
        return false;
      }
    }
    return false;
  }

  if (gameState === "pathMap") {
    if (pathPointInside(mouseX, mouseY, { x: 24, y: 22, w: 118, h: 38 })) {
      //gameState = "mainMenu";
      requestAbandon();
      return false;
    }

    for (const node of pathAvailableNodes()) {
      if (pathPointInside(mouseX, mouseY, pathNodeBounds(node))) {
        pathRun.pendingNodeId = node.id;
        pathRun.retryNodeId = null;
        pathPersistRun();
        if (node.kind === "Combat" || node.kind === "Boss") {
          pathLaunchCombat(node);
          return false;
        }
        gameState = "pathEncounter";
        return false;
      }
    }

    return false;
  }

  // if (gameState === "pathEncounter") {
  //   if (pathPointInside(mouseX, mouseY, { x: 24, y: 22, w: 118, h: 38 })) {
  //     return pathCancelEncounter();
  //   }

  //   const node = pathGetNode(pathRun && pathRun.pendingNodeId);
  //   if (!node) {
  //     gameState = "pathMap";
  //     return false;
  //   }

  //   if (node.kind !== "Event") {
  //     pathLaunchCombat(node);
  //     return false;
  //   }

  //   const eventButton = { x: 350, y: 350, w: 300, h: 62 };
  //   if (pathPointInside(mouseX, mouseY, eventButton)) {
  //     const outcomeIndex = Math.random() < 0.5 ? 0 : 1;
  //     pathResolveCurrentEncounter(node.outcomes[outcomeIndex].effect);
  //   }
  //   return false;
  // }

  // if (gameState === "pathDefeat") {
  //     if (pathPointInside(mouseX, mouseY,
  //     { x: 400, y: 390, w: 200, h: 55 })) {

  //     gameState = "mainMenu";
  //     } 
  //   return false;
  // }

  // if (gameState === "pathVictory") {
  //   if (pathPointInside(mouseX, mouseY,
  //     { x: 400, y: 400, w: 200, h: 55 })) {
  //     gameState = "mainMenu";
  //   }
  //   return false;
  // }

  // return false;
  // ENCOUNTER VICTORY
  // Return to the territory map after defeating an encounter.
  if (gameState === "pathEncounterVictory") {
    if (pathPointInside(mouseX, mouseY,
      { x: 400, y: 400, w: 200, h: 55 })) {

      gameState = "pathMap";
      pathPersistRun();
    }

    return false;
  }

  // DEFEAT
  // The adventure has ended. Return to the main menu.
  if (gameState === "pathDefeat") {
    if (pathPointInside(mouseX, mouseY,
      { x: 400, y: 420, w: 200, h: 55 })) {

      gameState = "mainMenu";
    }

    return false;
  }

  // TERRITORY / FINAL STORY VICTORY
  // Both victory screens return to the main menu.
  if (gameState === "pathVictory") {
    if (pathPointInside(mouseX, mouseY,
      { x: 400, y: 420, w: 200, h: 55 }) ||
      pathPointInside(mouseX, mouseY,
      { x: 400, y: 425, w: 200, h: 55 })) {

      gameState = "mainMenu";
    }

    return false;
  }

}
