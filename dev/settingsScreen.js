/**
 * WHIMSY & WOE
 * Reusable Settings Interface
 * Sprint 5 - Issue #45
 */

const SettingsScreen = (() => {
  let opened = false;
  let adventureOptions = null;
  let activeSlider = null;
  let confirmation = null;
  let dangerHover = 0;

  const sliders = [
    {
      label: "Music Volume",
      y: 205,
      min: 0,
      max: 100,
      get: () => MusicManager.getVolume() * 100,
      set: value => MusicManager.setVolume(value / 100)
    },
    {
      label: "Sound Effects",
      y: 305,
      min: 0,
      max: 100,
      get: () => SoundManager.getVolume() * 100,
      set: value => SoundManager.setVolume(value / 100)
    },
    {
      label: "Brightness",
      y: 405,
      min: 50,
      max: 150,
      get: () => SettingsManager.getBrightness(),
      set: value => SettingsManager.setBrightness(value)
    }
  ];

  function hit(x, y, w, h) {
    return mouseX >= x && mouseX <= x + w &&
           mouseY >= y && mouseY <= y + h;
  }

  function open(options = null) {
    adventureOptions = options;
    opened = true;
    activeSlider = null;
  }

  function close() {
    confirmation = null;
    dangerHover = 0;
    adventureOptions = null;
    opened = false;
    if (typeof KeyboardNavigation !== "undefined") {
      KeyboardNavigation.clear();
    }
    activeSlider = null;
  }

  function button(label, x, y, w, h, selected = false) {
    const hovered = hit(x, y, w, h);

    stroke(hovered || selected ? "#ffd071" : "#a779bb");
    strokeWeight(hovered ? 2 : 1);

    fill(hovered ? "#654122" : "#21162e");
    rect(x, y, w, h, 8);

    noStroke();
    fill("#f3e0ff");
    textSize(17);
    textAlign(CENTER, CENTER);
    text(label, x + w / 2, y + h / 2);
  }

  function requestConfirmation(action) {
    confirmation = action;
    activeSlider = null;
    dangerHover = 0;
  }

  function cancelConfirmation() {
    confirmation = null;
    dangerHover = 0;
  }

  function escape() {
    if (confirmation) {
      cancelConfirmation();
    } else {
      close();
    }
  }

  function drawConfirmation() {
    if (!confirmation) return;

    const restarting = confirmation === "restart";
    const hovered = hit(510, 390, 200, 48);

    // Smooth gold-to-crimson transition.
    const step = Math.min(deltaTime, 50) / 250;

    dangerHover = Math.max(
      0,
      Math.min(1, dangerHover + (hovered ? step : -step))
    );

    push();

    noStroke();
    fill(5, 2, 10, 210);
    rect(0, 0, width, height);

    stroke("#b98cce");
    strokeWeight(2);
    fill("#1d142b");
    rect(230, 165, 540, 320, 18);

    noStroke();
    fill("#ffe0a0");
    textAlign(CENTER, CENTER);
    textSize(32);

    text(
      restarting ? "Restart Path?" : "End Adventure?",
      500, 210
    );

    stroke("#705181");
    line(275, 245, 725, 245);

    noStroke();
    fill("#f3e0ff");
    textSize(18);

    text(
      "Your current adventure progress will be lost.",
      500, 278
    );

    text(
      restarting
        ? "You will return to the beginning of this territory."
        : "You will return to the main menu.",
      500, 307
    );

    fill("#c9acd9");
    textSize(14);
    text("Your unlocked cards, achievements and saved decks",
         500, 344);
    text("will remain intact.", 500, 364);

    button("Cancel", 290, 390, 200, 48);

    // Destructive action button.
    const amount = dangerHover * dangerHover *
                   (3 - 2 * dangerHover);

    drawingContext.shadowColor = "#ff3434";
    drawingContext.shadowBlur = 22 * amount;

    stroke(lerpColor(
      color("#ffd071"),
      color("#ff6262"),
      amount
    ));

    strokeWeight(2);

    fill(lerpColor(
      color("#654122"),
      color("#761e2e"),
      amount
    ));

    rect(510, 390, 200, 48, 8);

    drawingContext.shadowBlur = 0;

    noStroke();

    fill(lerpColor(
      color("#ffe0a0"),
      color("#ffe2e2"),
      amount
    ));

    textSize(18);

    text(
      restarting ? "Restart Path" : "End Adventure",
      610, 414
    );

    pop();
  }

  function drawSlider(slider) {
    const x = 290;
    const w = 420;
    const y = slider.y;
    const value = Math.round(slider.get());

    const ratio =
      (value - slider.min) / (slider.max - slider.min);

    noStroke();
    fill("#f3e0ff");
    textSize(19);
    textAlign(LEFT, CENTER);
    text(slider.label, x, y - 28);

    textAlign(RIGHT, CENTER);
    fill("#ffd071");
    text(value + "%", x + w, y - 28);

    fill("#382647");
    rect(x, y - 5, w, 10, 5);

    fill("#d5a85a");
    rect(x, y - 5, w * ratio, 10, 5);

    stroke("#ffe0a0");
    strokeWeight(2);
    fill("#a779bb");
    circle(x + w * ratio, y, 20);
  }

  function draw() {
    if (!opened) return;

    push();

    rectMode(CORNER);
    ellipseMode(CENTER);
    colorMode(RGB);
    textFont("Georgia");

    drawingContext.shadowBlur = 0;

    noStroke();
    fill(8, 5, 15, 210);
    rect(0, 0, width, height);

    stroke("#b98cce");
    strokeWeight(2);
    fill("#1d142b");
    rect(220, adventureOptions ? 20 : 45,
         560, adventureOptions ? 610 : 560, 18);

    noStroke();
    fill("#ffe0a0");
    textAlign(CENTER, CENTER);
    textSize(36);
    text("Settings", 500, 90);

    fill("#c9acd9");
    textSize(13);
    text("YOUR ADVENTURE, YOUR WAY", 500, 125);

    stroke("#705181");
    line(270, 145, 730, 145);

    sliders.forEach(drawSlider);

    button(
      MusicManager.isMuted() ? "Music: Muted" : "Music: On",
      290, 225, 420, 34,
      MusicManager.isMuted()
    );

    button(
      SoundManager.isMuted() ? "Effects: Muted" : "Effects: On",
      290, 325, 420, 34,
      SoundManager.isMuted()
    );

    if (adventureOptions) {
      button("Restore Defaults", 290, 440, 420, 36);

      if (adventureOptions.restart) {
        button("Restart Path", 290, 490, 200, 40);
        button("End Adventure", 510, 490, 200, 40);
      } else {
        button("End Adventure", 290, 490, 420, 40);
      }

      button("Resume Adventure", 290, 545, 420, 42);
    } else {
      button("Restore Defaults", 290, 465, 420, 42);
      button("Back", 290, 520, 420, 42);
    }

    noStroke();
    fill("#bca5cb");
    textSize(13);
    text("Changes are saved automatically",
         500, adventureOptions ? 607 : 580);

    drawConfirmation();

    updateKeyboardControls();

    pop();

    // Preserve the selected class's magical butterfly cursor.
    if (
      typeof drawCursorParticles === "function" &&
      typeof drawMagicCursor === "function"
    ) {
      drawCursorParticles();
      drawMagicCursor();
    } else if (typeof drawGameCursor === "function") {
      drawGameCursor("normal");
    } else {
      cursor(ARROW);
    }
  }

  function updateKeyboardControls() {
    if (typeof KeyboardNavigation === "undefined") return;
    if (!opened) return;

    const items = [];

    function add(id, label, x, y, w, h, activate) {
      items.push({
        id, label, x, y, w, h, activate
      });
    }

    function soundAction(action) {
      return () => {
        SoundEffects.button();
        action();
      };
    }

    if (confirmation) {
      add(
        "settings-cancel", "Cancel",
        290, 390, 200, 48,
        soundAction(cancelConfirmation)
      );

      add(
        "settings-confirm",
        confirmation === "restart"
          ? "Confirm Restart Path"
          : "Confirm End Adventure",
        510, 390, 200, 48,
        () => {
          const action = adventureOptions?.[confirmation];

          if (typeof action === "function") {
            SoundEffects.button();
            close();
            action();
          }
        }
      );

      KeyboardNavigation.update(
        "settings-confirmation", items
      );

      return;
    }

    sliders.forEach((slider, index) => {
      items.push({
        id: "settings-slider-" + index,
        label: slider.label,
        type: "range",
        x: 290,
        y: slider.y - 15,
        w: 420,
        h: 30,
        min: slider.min,
        max: slider.max,
        get: slider.get,
        set: slider.set
      });

      if (index === 0) {
        add(
          "settings-music-mute",
          "Toggle music mute",
          290, 225, 420, 34,
          soundAction(() =>
            MusicManager.setMuted(!MusicManager.isMuted())
          )
        );
      }

      if (index === 1) {
        add(
          "settings-effects-mute",
          "Toggle sound effects mute",
          290, 325, 420, 34,
          soundAction(() =>
            SoundManager.setMuted(!SoundManager.isMuted())
          )
        );
      }
    });

    add(
      "settings-defaults", "Restore Defaults",
      290, adventureOptions ? 440 : 465,
      420, adventureOptions ? 36 : 42,
      soundAction(() => SettingsManager.restoreDefaults())
    );

    if (adventureOptions) {
      if (adventureOptions.restart) {
        add(
          "settings-restart", "Restart Path",
          290, 490, 200, 40,
          soundAction(() => requestConfirmation("restart"))
        );
      }

      add(
        "settings-end", "End Adventure",
        adventureOptions.restart ? 510 : 290,
        490, adventureOptions.restart ? 200 : 420, 40,
        soundAction(() => requestConfirmation("end"))
      );
    }

    add(
      "settings-back",
      adventureOptions ? "Resume Adventure" : "Back",
      290, adventureOptions ? 545 : 520,
      420, 42,
      soundAction(close)
    );

    KeyboardNavigation.update("settings", items);
    KeyboardNavigation.drawFocus();
  }

  function updateSlider(slider) {
    const ratio = Math.max(
      0, Math.min(1, (mouseX - 290) / 420)
    );

    const value = Math.round(
      slider.min + ratio * (slider.max - slider.min)
    );

    slider.set(value);
  }

  function mousePressed() {
    if (!opened) return false;

    // Confirmation takes priority over every other control.
    if (confirmation) {
      if (hit(290, 390, 200, 48)) {
        SoundEffects.button();
        cancelConfirmation();
      } else if (hit(510, 390, 200, 48)) {
        const action = adventureOptions?.[confirmation];

        if (typeof action === "function") {
          SoundEffects.button();
          close();
          action();
        }
      }

      return true;
    }

    for (const slider of sliders) {
      if (hit(280, slider.y - 12, 440, 24)) {
        activeSlider = slider;
        updateSlider(slider);
        return true;
      }
    }

    if (hit(290, 225, 420, 34)) {
      MusicManager.setMuted(!MusicManager.isMuted());
      SoundEffects.button();
    } else if (hit(290, 325, 420, 34)) {
      SoundManager.setMuted(!SoundManager.isMuted());
      SoundEffects.button();
    } else if (adventureOptions) {
      if (hit(290, 440, 420, 36)) {
        SettingsManager.restoreDefaults();
        SoundEffects.button();
      } else if (
        adventureOptions.restart &&
        hit(290, 490, 200, 40)
      ) {
        SoundEffects.button();
        requestConfirmation("restart");
      } else if (
        adventureOptions.restart
          ? hit(510, 490, 200, 40)
          : hit(290, 490, 420, 40)
      ) {
        SoundEffects.button();
        requestConfirmation("end");
      } else if (hit(290, 545, 420, 42)) {
        SoundEffects.button();
        close();
      }
    } else if (hit(290, 465, 420, 42)) {
      SettingsManager.restoreDefaults();
        SoundEffects.button();
    } else if (hit(290, 520, 420, 42)) {
      SoundEffects.button();
      close();
    }

    return true;
  }

  function mouseDragged() {
    if (!opened) return false;

    if (!confirmation && activeSlider) {
      updateSlider(activeSlider);
    }

    return true;
  }

  function mouseReleased() {
    activeSlider = null;
  }

  return {
    open,
    close,
    escape,
    draw,
    mousePressed,
    mouseDragged,
    mouseReleased,
    isOpen: () => opened
  };
})();
