// Combat settings interface and safe pause management.

const CombatSettings = (() => {
  const gear = {
    x: 955,
    y: 5,
    w: 40,
    h: 30
  };

  let requested = false;
  let snapshot = null;

  function isHovered() {
    return mouseX >= gear.x &&
           mouseX <= gear.x + gear.w &&
           mouseY >= gear.y &&
           mouseY <= gear.y + gear.h;
  }

  function drawButton() {
    const hovered = isHovered();

    push();
    rectMode(CORNER);
    ellipseMode(CENTER);

    drawingContext.shadowColor = "#ffd071";
    drawingContext.shadowBlur = hovered ? 15 : 0;

    stroke(hovered ? "#ffe0a0" : "#a779bb");
    strokeWeight(hovered ? 2 : 1);
    fill(hovered ? "#654122" : "#21162e");

    rect(gear.x, gear.y, gear.w, gear.h, 7);

    drawingContext.shadowBlur = 0;

    translate(
      gear.x + gear.w / 2,
      gear.y + gear.h / 2
    );

    stroke("#ffe0a0");
    strokeWeight(2.5);
    noFill();

    for (let i = 0; i < 8; i++) {
      push();
      rotate(i * TWO_PI / 8);
      line(0, -8, 0, -11);
      pop();
    }

    circle(0, 0, 16);
    circle(0, 0, 6);

    pop();
  }

  function getAdventureHandoff() {
    const pending = selectedProfile?.paths?.pendingAdventure;
    const nodeId = pathBossNodeId || pathCombatNodeId;

    if (
      !pending ||
      !selectedProfile ||
      !nodeId ||
      pending.status !== "active" ||
      pending.profileId !== selectedProfile.id ||
      pending.runId !== pathRunId ||
      pending.encounterId !== pathEncounterId ||
      pending.pendingNodeId !== nodeId
    ) {
      return null;
    }

    return pending;
  }

  function openSettings() {
    const handoff = getAdventureHandoff();

    if (!handoff) {
      SettingsScreen.open();
      return;
    }

    SettingsScreen.open({
      restart: () => leaveAdventure("restart"),
      end: () => leaveAdventure("end")
    });
  }

  function leaveAdventure(action) {
    const pending = getAdventureHandoff();

    if (!pending || !["restart", "end"].includes(action)) {
      alert("The active adventure could not be located.");
      openSettings();
      return;
    }

    const params = new URLSearchParams();

    params.set("profile", pending.profileId);
    params.set("runId", pending.runId);
    params.set("encounterId", pending.encounterId);
    params.set("pathNode", pending.pendingNodeId);
    params.set("adventureAction", action);

    window.location.href = "../index.html?" + params;
  }

  function canPause() {
    return !busy &&
           combatPhase !== "enemyAction" &&
           cardsToDeal === 0 &&
           effects.length === 0 &&
           !draggedCard &&
           !aimingCard;
  }

  function requestOpen() {
    requested = true;
  }

  function update() {
    if (!requested || !canPause()) return;

    requested = false;

    // Capture the battle before drawing the overlay.
    snapshot = get();

    openSettings();
  }

  function drawPaused() {
    if (!SettingsScreen.isOpen()) {
      snapshot = null;
      return false;
    }

    push();
    imageMode(CORNER);

    if (snapshot) {
      image(snapshot, 0, 0, width, height);
    }

    pop();

    SettingsScreen.draw();
    return true;
  }

  function mousePressed() {
    if (SettingsScreen.isOpen()) {
      SettingsScreen.mousePressed();
      return true;
    }

    if (isHovered()) {
      if (!requested) SoundEffects.button();
      requestOpen();
      return true;
    }

    // Block new actions while waiting for a safe pause.
    return requested;
  }

  function keyPressed() {
    if (SettingsScreen.isOpen()) {
      if (keyCode === ESCAPE) {
        SettingsScreen.escape();
      }

      return true;
    }

    if (keyCode === ESCAPE) {
      requested = !requested;
      return true;
    }

    return requested;
  }

  // Prevent external navigation while combat is paused
  // or waiting for a safe pause boundary.
  function guardNavigation(event) {
    const link = event.target.closest?.("a[href]");

    if (!link) return;

    if (requested || SettingsScreen.isOpen()) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  }

  document.addEventListener("click", guardNavigation, true);
  document.addEventListener("auxclick", guardNavigation, true);

  return {
    getAdventureHandoff,
    isPauseRequested: () => requested,
    requestKeyboardOpen: () => {
      if (!requested) SoundEffects.button();
      requestOpen();
    },
    drawButton,
    drawPaused,
    update,
    mousePressed,
    keyPressed,
    isHovered
  };
})();
