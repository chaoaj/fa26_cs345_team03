/**
 * WHIMSY & WOE
 * Achievement Collection Screen
 */

const AchievementScreen = (() => {
  const categories = [
    { id: "adventure", name: "Adventure" },
    { id: "bear", name: "Bear" },
    { id: "owl", name: "Owl" },
    { id: "bunny", name: "Rabbit" },
    { id: "wolf", name: "Wolf" }
  ];

  const PAGE_SIZE = 4;

  let category = "adventure";
  let page = 0;

  const THEME_DURATION = 350;

  let currentTheme = null;
  let previousTheme = null;
  let targetTheme = null;
  let themeStartedAt = 0;

  function buildTheme(classId) {
    const palette = CB_CLASSES.find(
      item => item.id === classId
    ) || {
      dark: "#20372a",
      light: "#d9b66f"
    };

    const dark = color(palette.dark);
    const light = color(palette.light);
    const black = color("#080c0e");
    const ivory = color("#f5eedf");

    return {
      background: lerpColor(dark, black, 0.65),
      overlay: lerpColor(dark, black, 0.55),
      panel: lerpColor(dark, black, 0.42),
      button: lerpColor(dark, black, 0.20),
      active: lerpColor(dark, light, 0.35),
      border: lerpColor(dark, light, 0.70),
      accent: light,
      text: lerpColor(light, ivory, 0.85),
      muted: lerpColor(light, ivory, 0.65),
      track: lerpColor(dark, light, 0.18),
      progress: light
    };
  }

  function changeTheme(classId, immediate = false) {
    targetTheme = buildTheme(classId);

    if (immediate || !currentTheme) {
      currentTheme = targetTheme;
      previousTheme = targetTheme;
    } else {
      previousTheme = currentTheme;
    }

    themeStartedAt = millis();
  }

  function updateTheme() {
    if (!targetTheme) {
      changeTheme(getSelectedClassId(), true);
    }

    const t = Math.min(
      1, (millis() - themeStartedAt) / THEME_DURATION
    );

    const eased = t * t * (3 - 2 * t);

    currentTheme = Object.fromEntries(
      Object.keys(targetTheme).map(key => [
        key,
        lerpColor(
          previousTheme[key],
          targetTheme[key],
          eased
        )
      ])
    );
  }

  function themeFill(key, opacity = 255) {
    const c = currentTheme[key];

    fill(red(c), green(c), blue(c), opacity);
  }


  function open() {
    category = "adventure";
    page = 0;
    changeTheme(getSelectedClassId(), true);
    gameState = "achievements";
  }

  function close() {
    gameState = "mainMenu";
    return false;
  }

  function entries() {
    return AchievementCatalog.getCategory(category);
  }

  function pageCount() {
    return Math.max(1, Math.ceil(entries().length / PAGE_SIZE));
  }

  function hit(x, y, w, h) {
    return mouseX >= x && mouseX <= x + w &&
      mouseY >= y && mouseY <= y + h;
  }

  function button(label, x, y, w, h, active = false) {
    const hovered = hit(x, y, w, h);

    stroke(active || hovered ? "#ffda85" : currentTheme.border);
    strokeWeight(active ? 2 : 1);

    fill(active || hovered ? currentTheme.active : currentTheme.button);
    rect(x, y, w, h, 8);

    noStroke();
    fill(active || hovered ? "#ffe5a8" : currentTheme.text);
    textAlign(CENTER, CENTER);
    textSize(15);
    text(label, x + w / 2, y + h / 2);
  }

  function rewardCard(entry) {
    if (!entry.rewardId) return null;

    return entry.type === "energy"
      ? getEnergyCard(entry.rewardId)
      : getCombatCard(entry.rewardId);
  }

  function drawReward(entry, completed, x, y, w, h) {
    push();

    stroke(completed ? "#edc674" : currentTheme.border);
    strokeWeight(2);
    fill(currentTheme.button);
    rect(x, y, w, h, 5);

    const card = rewardCard(entry);

    if (card) {
      dbLoadCardImage(card);

      const art = dbImages[card.id];

      if (art && art.width > 1) {
        const scale = Math.min(w / art.width, h / art.height);
        const aw = art.width * scale;
        const ah = art.height * scale;

        image(
          art,
          x + (w - aw) / 2,
          y + (h - ah) / 2,
          aw,
          ah
        );
      }
    } else if (!AchievementArtwork.draw(entry, x, y, w, h)) {
      noStroke();
      fill(completed ? "#f4cd80" : currentTheme.border);
      textAlign(CENTER, CENTER);
      textSize(34);
      text("✦", x + w / 2, y + h / 2);
    }

    if (!completed) {
      dbDrawCorruptedLock(x, y, w, h);
    }

    pop();
  }

  function drawEntry(entry, index) {
    const x = 55;
    const y = 176 + index * 99;
    const w = 890;
    const h = 90;

    const completed = AchievementCatalog.isCompleted(
      selectedProfile, entry.id
    );

    const progress = AchievementManager.getProgress(
      selectedProfile, entry.id
    );

    const ratio = Math.min(1, progress / entry.target);

    stroke(completed ? "#d9af62" : currentTheme.border);
    strokeWeight(completed ? 2 : 1);
    themeFill("panel", 245);
    rect(x, y, w, h, 9);

    drawReward(entry, completed, x + 10, y + 8, 62, 74);

    noStroke();
    textAlign(LEFT, CENTER);

    fill(completed ? "#ffe0a0" : currentTheme.text);
    textSize(20);
    text(entry.name, x + 90, y + 18);

    fill(currentTheme.muted);
    textSize(13);
    text(entry.requirement, x + 90, y + 40);

    const barX = x + 90;
    const barY = y + 62;
    const barW = 570;

    fill(currentTheme.track);
    rect(barX, barY, barW, 9, 5);

    if (ratio > 0) {
      fill(completed ? "#e4bb68" : currentTheme.progress);
      rect(barX, barY, barW * ratio, 9, 5);
    }

    textSize(12);
    fill(currentTheme.muted);
    text(
      Math.min(progress, entry.target) + " / " + entry.target,
      barX + barW + 12,
      barY + 4
    );

    textAlign(RIGHT, CENTER);
    fill(completed ? "#ffda85" : "#b38acb");
    textSize(14);
    text(
      completed ? "COMPLETED" : "LOCKED",
      x + w - 18,
      y + 18
    );

    const card = rewardCard(entry);

    fill(currentTheme.muted);
    textSize(12);
    text(
      card ? "Reward: " + card.name : "Adventure milestone",
      x + w - 18,
      y + 40
    );
  }

  function draw() {
    updateTheme();
    push();

    background(currentTheme.background);

    if (mmBackground && mmBackground.width > 1) {
      image(mmBackground, 0, 0, width, height);
    }

    noStroke();
    themeFill("overlay", 175);
    rect(0, 0, width, height);

    textFont("Georgia");

    button("Back", 30, 25, 100, 38);

    textAlign(CENTER, CENTER);
    fill("#ffe0a0");
    textSize(38);
    text("Achievements", width / 2, 42);

    fill(currentTheme.muted);
    textSize(12);
    text(
      "THE CHRONICLES OF THE ENCHANTED FOREST",
      width / 2,
      78
    );

    const completed = AchievementManager.getCompletedCount(
      selectedProfile
    );

    textAlign(RIGHT, CENTER);
    fill("#ffe0a0");
    textSize(20);
    text(completed + " / 53", 965, 42);

    categories.forEach((tab, index) => {
      const count = AchievementManager.getCompletedCount(
        selectedProfile, tab.id
      );

      const total = AchievementCatalog.getCategory(
        tab.id
      ).length;

      button(
        tab.name + "  " + count + "/" + total,
        55 + index * 180,
        108,
        170,
        43,
        category === tab.id
      );
    });

    entries()
      .slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE)
      .forEach(drawEntry);

    button("Previous", 290, 590, 130, 35);
    button("Next", 580, 590, 130, 35);

    noStroke();
    textAlign(CENTER, CENTER);
    textSize(15);
    fill(currentTheme.text);

    text(
      "Page " + (page + 1) + " of " + pageCount(),
      width / 2,
      607
    );

    pop();

    drawCursorParticles();
    drawMagicCursor();
  }

  function updateKeyboardControls() {
    const items = [];

    function add(id, label, x, y, w, h, activate) {
      items.push({
        id, label, x, y, w, h, activate
      });
    }

    add(
      "achievement-back", "Back",
      30, 25, 100, 38,
      () => {
        playButtonSound();
        close();
      }
    );

    categories.forEach((tab, index) => {
      const completed = AchievementManager.getCompletedCount(
        selectedProfile, tab.id
      );

      const total = AchievementCatalog.getCategory(
        tab.id
      ).length;

      add(
        "achievement-category-" + tab.id,
        tab.name + ", " + completed + " of " + total +
        " completed" +
        (category === tab.id ? ", selected" : ""),
        55 + index * 180, 108, 170, 43,
        () => {
          category = tab.id;
          page = 0;
          playButtonSound();
        }
      );
    });

    entries()
      .slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE)
      .forEach((entry, index) => {
        const completed = AchievementCatalog.isCompleted(
          selectedProfile, entry.id
        );

        const progress = AchievementManager.getProgress(
          selectedProfile, entry.id
        );

        const card = rewardCard(entry);

        add(
          "achievement-entry-" + entry.id,
          entry.name + ", " +
          (completed ? "Completed" : "Locked") +
          ", " + entry.requirement +
          ", Progress " +
          Math.min(progress, entry.target) +
          " of " + entry.target +
          (card ? ", Reward: " + card.name : ""),
          55, 176 + index * 99, 890, 90,
          undefined
        );

        items[items.length - 1].type = "info";
      });

    if (page > 0) {
      add(
        "achievement-previous", "Previous Page",
        290, 590, 130, 35,
        () => {
          if (page > 0) {
            page--;
            playButtonSound();
          }
        }
      );
    }

    if (page < pageCount() - 1) {
      add(
        "achievement-next", "Next Page",
        580, 590, 130, 35,
        () => {
          if (page < pageCount() - 1) {
            page++;
            playButtonSound();
          }
        }
      );
    }

    KeyboardNavigation.update("achievements", items);
  }

  function mousePressed() {
    if (hit(30, 25, 100, 38)) {
      playButtonSound();
      return close();
    }

    for (let i = 0; i < categories.length; i++) {
      if (hit(55 + i * 180, 108, 170, 43)) {
        category = categories[i].id;
        page = 0;
        playButtonSound();
        return false;
      }
    }

    if (hit(290, 590, 130, 35) && page > 0) {
      page--;
      playButtonSound();
    }

    if (hit(580, 590, 130, 35) && page < pageCount() - 1) {
      page++;
      playButtonSound();
    }

    return false;
  }

  return Object.freeze({
    open,
    close,
    draw,
    mousePressed,
    updateKeyboardControls
  });
})();
