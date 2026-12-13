// tutorial.js
// Guided tutorial for new players. Shows one instruction at a time.
// Only active when tutorialMode is true, so normal battles are not affected.

// Each step: the text to show, and what the player must do to continue.
// "next" means the player clicks the Next button.
const TUTORIAL_STEPS = [
    { text: "Welcome! The enemy is at the top. Below the arena are your sanity bar and your hand. Energy is on the right.", waitFor: "next" },
    { text: "Cards need Energy. Drag a purple/blue Energy card into the arena.", waitFor: "playEnergy" },
    { text: "Gold cards are combat cards. Drag Swipe into the arena.", waitFor: "playCombat" },
    { text: "Drag from Swipe to the enemy to attack. It costs 1 Energy.", waitFor: "attack" },
    { text: "You can keep playing cards while you have Energy. When you are done, press End Turn.", waitFor: "openDiscard" },
    { text: "Click any cards you want to throw away, then press Confirm. Or press Skip to keep them all.", waitFor: "discardDone" },
    { text: "The enemy attacks back! Keep your sanity above 0.", waitFor: "enemyTurnDone" },
    { text: "Each new round, your discard pile is shuffled back into your deck, Energy resets to 0, and your hand refills to 7.", waitFor: "next" },
    { text: "Thick Hide gives you Armor, which blocks damage before your sanity. Play it and use it.", waitFor: "use:thickHide" },
    { text: "Claw makes the enemy Bleed. Play it and attack with it.", waitFor: "use:claw" },
    { text: "Finish off the enemy!", waitFor: "win" },
    { text: "You are ready for the forest!", waitFor: "next" }
];

const TUTORIAL_DECK = [
  // opening hand of 7
  "basicEnergy", "swipe", "basicEnergy", "thickHide", "basicEnergy", "claw", "basicEnergy",
  // drawn when the hand refills at the end of each round
  "bite", "basicEnergy", "maul", "basicEnergy", "swipe", "basicEnergy",
  "bite", "basicEnergy", "claw", "basicEnergy", "maul", "basicEnergy"
];

const TUTORIAL_ENEMY_SANITY = 50;

const TUT_BOX = { x: 20, y: 60, w: 280, h: 180 };

let tutorialMode = false; // true only during the tutorial battle
let tutorialStep = 0;     // which step we are on (index into TUTORIAL_STEPS)
let tutorialDone = new Set();
let tutNextButton;
let tutSkipButton;

// Create the buttons once (called from setup)
function setupTutorial() {
    const buttonY = TUT_BOX.y + TUT_BOX.h - 46;
    tutSkipButton = new Button("Skip", null, "tutorial", TUT_BOX.x + 12, buttonY);
    tutNextButton = new Button("Next", null, "tutorial", TUT_BOX.x + TUT_BOX.w - 102, buttonY);
    tutNextButton.w = 90;
}

// Start the scripted tutorial battle
function startTutorial() {
  tutorialMode = true;
  tutorialStep = 0;
  tutorialDone = new Set();
  startBattle();
}

function wantsTutorial() {
  return new URLSearchParams(window.location.search).has("tutorial");
}

// Leave the tutorial (Continue or Skip): remember it was seen, then start a normal battle
function finishTutorial() {
  markTutorialSeen();
  tutorialMode = false;
  startBattle();
}

// Saves on the profile that the tutorial was seen, so it does not auto-start again
function markTutorialSeen() {
  if (!selectedProfile) {
    return;
  }

  selectedProfile.tutorialSeen = true;
  saveProfiles();
}

function currentTutorialStep() {
  return TUTORIAL_STEPS[tutorialStep];
}

// Go to the next step, or finish after the last one
function advanceTutorial() {
  tutorialStep++;
  while (tutorialStep < TUTORIAL_STEPS.length && tutorialDone.has(TUTORIAL_STEPS[tutorialStep].waitFor)) {
    tutorialStep++;
  }
  if (tutorialStep >= TUTORIAL_STEPS.length) {
    finishTutorial();
  }
}

function tutorialEvent(name) {
  if (!tutorialMode) return;

  tutorialDone.add(name);

  if (name === "win") {
    tutorialStep = TUTORIAL_STEPS.length - 1;
    return;
  }

  if (currentTutorialStep().waitFor === name) {
    advanceTutorial();
  }
}

function drawTutorial() {
  if (!tutorialMode) return;

  const step = currentTutorialStep();
  const b = TUT_BOX;

  push();
  // Panel
  fill(32, 18, 42, 235);
  stroke(GOLD);
  strokeWeight(2);
  rect(b.x, b.y, b.w, b.h, 10);

  // Step counter
  noStroke();
  fill(GOLD);
  textAlign(LEFT, TOP);
  textStyle(BOLD);
  textSize(13);
  text("Tutorial " + (tutorialStep + 1) + " / " + TUTORIAL_STEPS.length, b.x + 12, b.y + 10);

  // Instruction (wraps inside the box)
  fill(CREAM);
  textStyle(NORMAL);
  textSize(15);
  text(step.text, b.x + 12, b.y + 32, b.w - 24, b.h - 84);
  pop();

  tutSkipButton.draw(true);

  if (step.waitFor === "next") {
    const isLast = tutorialStep === TUTORIAL_STEPS.length - 1;
    tutNextButton.label = isLast ? "Continue" : "Next";
    tutNextButton.draw(true);
  }
}

// Returns true if the tutorial used this click, so combat ignores it
function tutorialMousePressed() {
  if (!tutorialMode) return false;

  const step = currentTutorialStep();

  if (step.waitFor === "next" && tutNextButton.contains(mouseX, mouseY)) {
    advanceTutorial();
    SoundEffects.button();
    return true;
  }

  if (tutSkipButton.contains(mouseX, mouseY)) {
    finishTutorial();
    SoundEffects.button();
    return true;
  }

  return false;
}