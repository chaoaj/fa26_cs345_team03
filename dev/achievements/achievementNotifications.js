/**
 * WHIMSY & WOE
 * Animated achievement unlock notifications.
 */

const AchievementNotifications = (() => {
  const DURATION = 4800;
  const SHATTER_TIME = 1250;

  let active = null;
  let startedAt = 0;
  let activeProfileId = null;
  let particles = [];
  let shattered = false;

  const images = {};

  function rewardCard(entry) {
    if (!entry.rewardId) return null;

    return entry.type === "energy"
      ? getEnergyCard(entry.rewardId)
      : getCombatCard(entry.rewardId);
  }

  function loadReward(entry) {
    const card = rewardCard(entry);

    if (!card?.image) return null;

    if (!Object.prototype.hasOwnProperty.call(images, card.id)) {
      const prefix = location.pathname.includes("/combat/")
        ? "../"
        : "";

      images[card.id] = loadImage(
        prefix + card.image,
        () => {},
        () => { images[card.id] = null; }
      );
    }

    return images[card.id];
  }

  function begin(entry, profileId) {
    active = entry;
    activeProfileId = profileId;
    startedAt = millis();
    particles = [];
    shattered = false;

    loadReward(entry);
  }

  function createParticles(x, y) {
    for (let i = 0; i < 44; i++) {
      const angle = random(TWO_PI);
      const speed = random(0.035, 0.15);

      particles.push({
        x,
        y,
        vx: cos(angle) * speed,
        vy: sin(angle) * speed,
        rotation: random(TWO_PI),
        size: random(2, 7),
        purple: i < 26,
        life: random(650, 1500),
        age: 0
      });
    }
  }

  function drawParticles() {
    const dt = Math.min(deltaTime || 16.67, 50);

    for (const p of particles) {
      p.age += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 0.00008 * dt;

      const opacity = 255 * Math.max(
        0, 1 - p.age / p.life
      );

      push();

      translate(p.x, p.y);
      rotate(p.rotation + p.age * 0.005);

      noStroke();

      if (p.purple) {
        fill(186, 93, 245, opacity);
        rect(-p.size / 2, 0, p.size, 3, 1);
      } else {
        fill(255, 220, 130, opacity);
        circle(0, 0, p.size);
      }

      pop();
    }

    particles = particles.filter(p => p.age < p.life);
  }

  function drawChains(x, y, w, h, elapsed) {
    const shake = sin(elapsed * 0.045) *
      Math.min(3, elapsed / 400);

    push();
    translate(shake, 0);

    noStroke();
    fill(15, 6, 26, 205);
    rect(x, y, w, h, 5);

    for (const direction of [-1, 1]) {
      push();

      translate(x + w / 2, y + h / 2);
      rotate(direction * 0.85);

      for (let i = -5; i <= 5; i++) {
        noFill();

        stroke(60, 20, 85);
        strokeWeight(4);
        ellipse(i * 9, 0, 12, 7);

        stroke(190, 100, 255);
        strokeWeight(1.5);
        ellipse(i * 9, 0, 12, 7);
      }

      pop();
    }

    fill(35, 13, 53);
    stroke(190, 100, 255);
    strokeWeight(2);
    circle(x + w / 2, y + h / 2, 30);

    noStroke();
    fill(205, 135, 255);
    rect(x + w / 2 - 7, y + h / 2, 14, 10, 2);

    noFill();
    stroke(205, 135, 255);
    arc(x + w / 2, y + h / 2, 11, 13, PI, TWO_PI);

    pop();
  }

  function draw() {
    if (!selectedProfile) {
      active = null;
      return;
    }

    const profileId = selectedProfile.id;

    if (activeProfileId !== profileId) {
      active = null;
      particles = [];
    }

    if (!active) {
      const next = AchievementManager.peekNotification(profileId);

      if (!next) return;

      begin(next, profileId);
    }

    const elapsed = millis() - startedAt;

    if (elapsed >= DURATION) {
      AchievementManager.takeNotification(profileId);
      active = null;
      return;
    }

    const w = 385;
    const h = 146;

    const enter = Math.min(1, elapsed / 350);
    const exit = Math.min(1, (DURATION - elapsed) / 350);

    const visibility = Math.min(enter, exit);

    const x = width - w - 18 +
      (1 - visibility) * (w + 30);

    const y = 20;

    const artX = x + 12;
    const artY = y + 13;
    const artW = 80;
    const artH = 120;

    push();

    rectMode(CORNER);
    textFont("Georgia");

    drawingContext.shadowColor = "rgba(225,185,100,0.4)";
    drawingContext.shadowBlur = 12;

    fill(17, 23, 27, 248);
    stroke("#d9b66f");
    strokeWeight(2);
    rect(x, y, w, h, 10);

    drawingContext.shadowBlur = 0;

    fill("#24313b");
    stroke("#d9b66f");
    rect(artX, artY, artW, artH, 5);

    const art = loadReward(active);

    if (art && art.width > 1) {
      const scale = Math.min(
        artW / art.width,
        artH / art.height
      );

      const aw = art.width * scale;
      const ah = art.height * scale;

      image(
        art,
        artX + (artW - aw) / 2,
        artY + (artH - ah) / 2,
        aw,
        ah
      );
    } else if (!AchievementArtwork.draw(
      active, artX, artY, artW, artH
    )) {
      noStroke();
      fill("#ffe0a0");
      textAlign(CENTER, CENTER);
      textSize(38);
      text("✦", artX + artW / 2, artY + artH / 2);
    }

    if (elapsed < SHATTER_TIME) {
      drawChains(artX, artY, artW, artH, elapsed);
    } else if (!shattered) {
      shattered = true;

      createParticles(
        artX + artW / 2,
        artY + artH / 2
      );
    }

    noStroke();
    textAlign(LEFT, CENTER);

    fill("#f5d38d");
    textSize(12);
    text("ACHIEVEMENT UNLOCKED", x + 108, y + 24);

    fill("#fff0cd");
    textSize(20);
    text(active.name, x + 108, y + 49);

    fill("#d8dedb");
    textSize(12);

    textAlign(LEFT, TOP);
    text(active.requirement, x + 108, y + 68, 260, 40);

    const card = rewardCard(active);

    fill("#e9c477");
    textSize(13);

    text(
      elapsed < SHATTER_TIME
        ? "Breaking the corruption..."
        : card
          ? "Card unlocked: " + card.name
          : "Adventure milestone completed",
      x + 108,
      y + 116
    );

    drawParticles();

    pop();
  }

  return Object.freeze({ draw });
})();
