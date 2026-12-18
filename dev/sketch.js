/**
 * WHIMSY & WOE
 * Main Game Controller
 *
 * Handles:
 * - Startup screen
 * - Profile selection
 * - Main menu
 * - Loading screen
 * - Class selection
 * - Deck builder
 * - Custom deck naming window
 * - Unsaved deck confirmation
 *
 * Canvas: 1000 x 650
 */

// =====================================================
// GAME STATE
// =====================================================

let gameState = "startup";

// Remembers which screen opened profile selection.
let profileReturnState = "startup";

// Background images.
let forestBackground;
let mmBackground;

// Sounds
let buttonClickSound;
let cardFlipSound;
let damageSound;

// =====================================================
// PROFILE NAVIGATION
// =====================================================

/**
 * Opens profile selection while remembering
 * which screen the player came from.
 */
function openProfileSelection(fromState = gameState) {
  profileReturnState =
    fromState === "mainMenu"
      ? "mainMenu"
      : "startup";

  gameState = "profileSelection";
}

/**
 * Returns to the screen that originally
 * opened profile selection.
 */
function returnFromProfileSelection() {
  gameState = profileReturnState;
  cursor(ARROW);
}

// =====================================================
// PRELOAD
// =====================================================

function preload() {
  // Startup background.
  forestBackground = loadImage(
    "assets/corrupted-forest-background.png"
  );

  // Main menu background.
  mmBackground = loadImage(
    "assets/main-menu-background.png"
  );

  // Sounds
  buttonClickSound = loadSound("assets/sounds/button.click.wav");
  //cardFlipSound = loadSound("assets/sounds/card_flipping.wav");
  damageSound = loadSound("assets/sounds/damage.wav");

  // Deck builder artwork.
  dbPreload();
}

// =====================================================
// SETUP
// =====================================================

function setup() {
  // One shared canvas for the entire game.
  createCanvas(1000, 650);
  SettingsManager.applyBrightness();

  // Load saved player profiles.
  loadProfiles();

  // Initialize main menu particles.
  mmSetup();

  // Initialize loading screen.
  loadingSetup();

  // Returning from combat with ?profile=id: skip the start screen
  const params = new URLSearchParams(window.location.search);
  const profileId = params.get("profile");
  if (profileId) {
    const entered = enterProfileMainMenu(
      profiles.find(p => p && p.id === profileId)
    );

    if (entered && params.has("adventureAction")) {
      pathHandleSettingsReturn();
    } else if (entered && params.has("pathResult")) {
      pathOpen();
    }
  }
}

// =====================================================
// MAIN GAME LOOP
// =====================================================

function draw() {
  MusicManager.update(gameState);

  switch (gameState) {
    case "startup":
      drawStartupScreen();
      break;

    case "profileSelection":
      drawProfileSelection();
      break;

    case "loading":
      loadingDraw();
      break;

    case "mainMenu":
      mmDraw();
      break;

    case "deckBuilder":
      dbDraw();
      break;

    case "achievements":
      AchievementScreen.draw();
      break;

    case "classSelection":
      csDraw();
      break;

    case "pathSelection":
      pathDrawBossSelection();
      break;

    case "pathMap":
      pathDrawMap();
      break;

    case "pathEncounter":
      pathDrawEncounter();
      break;

    case "pathEventResult":
      pathDrawEventResult();
      break;

    case "pathEncounterVictory":
      pathDrawEncounterVictory();
      break;

    case "pathVictory":
      pathDrawVictory();
      break;

    case "pathDefeat":
      pathDrawDefeat();
      break;

    default:
      console.warn("Unknown game state:", gameState);
      gameState = "startup";
      break;
  }
  if (
    selectedProfile &&
    !SettingsScreen.isOpen() &&
    !adventureConfirmOpen &&
    gameState !== "startup" &&
    gameState !== "profileSelection" &&
    gameState !== "loading"
  ) {
    AchievementNotifications.draw();
  }

  pathDrawSettingsButton();

  // Draw the confirmation modal ON TOP of the current screen.
  if (adventureConfirmOpen) {
    pathDrawAdventureConfirmation();
  }

  SettingsScreen.draw();
  updateMenuKeyboardControls();
}

// =====================================================
// KEYBOARD NAVIGATION
// =====================================================

function keyPressed() {
  // Settings takes priority over underlying game input.
  if (SettingsScreen.isOpen()) {
    if (keyCode === ESCAPE) {
      SettingsScreen.escape();
    }
    return false;
  }

  // Adventure confirmation blocks other input.
  if (adventureConfirmOpen) {
    if (keyCode === ESCAPE) cancelAdventureConfirmation();
    return false;
  }

  // Profile creation input takes priority.

  if (
    gameState === "profileSelection" &&
    creatingProfile
  ) {
    return handleCreateProfileKey();
  }

  // Deck builder modals take priority over navigation.
  if (gameState === "deckBuilder") {
    // This handler processes ordinary characters as well
    // as Enter, Escape and Backspace in the updated
    // deckBuilderScreen.js.
    if (dbNamingModalOpen) {
      return dbHandleNamingModalKey();
    }

    if (dbRenameModalOpen) {
      return dbHandleRenameModalKey();
    }

    if (dbDeleteModalOpen) {
      return dbHandleDeleteModalKey();
    }

    // Unsaved changes confirmation.
    if (dbExitModalOpen) {
      if (keyCode === ESCAPE) {
        dbCloseExitModal();
      }
      return false;
    }

    // Leave only when no other modal is open.
    if (keyCode === ESCAPE) {
      return dbLeaveToMainMenu();
    }
  }

  if (gameState === "achievements" && keyCode === ESCAPE) {
    return AchievementScreen.close();
  }

  // Startup -> Profile Selection.
  if (
    gameState === "startup" &&
    keyCode === ENTER
  ) {
    openProfileSelection("startup");
    return false;
  }

  // Profile Selection -> Previous Screen.
  if (
    gameState === "profileSelection" &&
    keyCode === ESCAPE
  ) {
    if (deletingProfile) {
      closeDeleteProfile();
      return false;
    }

    returnFromProfileSelection();
    return false;
  }

  // Class Selection -> Main Menu.
  if (
    gameState === "classSelection" &&
    keyCode === ESCAPE
  ) {
    gameState = "mainMenu";
    return false;
  }

  // Adventure screens: Escape backs out. Event previews and results never
  // end the run; leaving the map asks for confirmation first.
  if (
    keyCode === ESCAPE && (
      gameState === "pathMap" ||
      gameState === "pathSelection" ||
      gameState === "pathEncounter" ||
      gameState === "pathEventResult" ||
      gameState === "pathEncounterVictory" ||
      gameState === "pathVictory" ||
      gameState === "pathDefeat"
    )
  ) {
    pathKeyEscape();
    return false;
  }

  return true;
}

// =====================================================
// MOUSE CLICKS
// =====================================================

function mousePressed() {
  if (SettingsScreen.isOpen()) {
    SettingsScreen.mousePressed();
    return false;
  }

  switch (gameState) {
    case "startup":
      if (isMouseOverPlay()) {
        openProfileSelection("startup");
      }
      return false;

    case "profileSelection":
      return handleProfileClick();

    case "mainMenu":
      return mmMousePressed();

    case "achievements":
      return AchievementScreen.mousePressed();

    case "deckBuilder":
      // Deck builder handles its own modal click routing.
      return dbMousePressed();

    case "classSelection":
      return csMousePressed();

    case "pathMap":
    case "pathSelection":
    case "pathEncounter":
    case "pathEventResult":
    case "pathEncounterVictory":
    case "pathVictory":
    case "pathDefeat":
      return pathMousePressed();

    default:
      return false;
  }
}

// =====================================================
// MOUSE WHEEL
// =====================================================

function mouseWheel(event) {
  if (SettingsScreen.isOpen()) return false;

  if (gameState === "deckBuilder") {
    // Never scroll the deck builder behind a modal.
    if (dbNamingModalOpen || dbRenameModalOpen || dbDeleteModalOpen || dbExitModalOpen) {
      return false;
    }

    return dbMouseWheel(event);
  }

  return true;
}

// =====================================================
// KEYBOARD TEXT INPUT
// =====================================================

function keyTyped() {
  if (SettingsScreen.isOpen()) return false;

  // Profile naming still uses keyTyped().
  if (
    gameState === "profileSelection" &&
    creatingProfile
  ) {
    handleCreateProfileTyped();
    return false;
  }

  // Deck naming is processed by keyPressed(), so do not
  // append the same character a second time here.
  if (
    gameState === "deckBuilder" &&
    (dbNamingModalOpen || dbRenameModalOpen || dbDeleteModalOpen)
  ) {
    return false;
  }

  // Block typing while the exit confirmation is visible.
  if (
    gameState === "deckBuilder" &&
    dbExitModalOpen
  ) {
    return false;
  }

  return true;
}

function playCardFlipSound() {
  SoundManager.play(cardFlipSound);
}

function playButtonSound() {
  SoundManager.play(buttonClickSound);
}

function playDamageSound() {
  SoundManager.play(damageSound);
}

function mouseDragged() {
  if (SettingsScreen.isOpen()) {
    SettingsScreen.mouseDragged();
    return false;
  }
}

function mouseReleased() {
  SettingsScreen.mouseReleased();
}
