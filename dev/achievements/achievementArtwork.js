/**
 * WHIMSY & WOE
 * Shared adventure achievement artwork.
 */

const AchievementArtwork = (() => {
  const portraits = Object.freeze({
    corruptedBear: "Corrupted_Bear_Class.png",
    corruptedOwl: "Corrupted_Owl.png",
    corruptedRabbit: "Corrupted_Bunny.png",
    corruptedDeer: "Corrupted_Deer.png",
    corruptedSpikyBeast: "Corrupted_SpikyBeast.png",
    corruptedBird: "Corrupted_Bird.png",
    corruptedWolf: "Corrupted_Wolf.png"
  });

  const images = {};

  function load(bossId) {
    const filename = portraits[bossId];

    if (!filename) return null;

    if (!(bossId in images)) {
      images[bossId] = null;

      const prefix = location.pathname.includes("/combat/")
        ? "../"
        : "";

      loadImage(
        prefix + "assets/cards/class/" + filename,
        img => { images[bossId] = img; },
        () => {
          console.warn(
            "Achievement portrait unavailable:",
            bossId
          );
        }
      );
    }

    return images[bossId];
  }

  function drawPortrait(bossId, x, y, w, h) {
    const art = load(bossId);

    push();

    rectMode(CORNER);
    imageMode(CORNER);

    noStroke();
    fill("#17131f");
    rect(x, y, w, h, 3);

    if (art && art.width > 1) {
      const scale = Math.min(
        w / art.width,
        h / art.height
      );

      const aw = art.width * scale;
      const ah = art.height * scale;

      image(
        art,
        x + (w - aw) / 2,
        y + (h - ah) / 2,
        aw,
        ah
      );
    } else {
      fill("#d9b66f");
      textAlign(CENTER, CENTER);
      textSize(Math.min(w, h) * 0.35);
      text("✦", x + w / 2, y + h / 2);
    }

    pop();
  }

  function draw(entry, x, y, w, h) {
    const bosses = entry?.bossIds;

    if (!Array.isArray(bosses) || !bosses.length) {
      return false;
    }

    if (!bosses.every(id => portraits[id])) {
      return false;
    }

    if (bosses.length === 1) {
      drawPortrait(bosses[0], x, y, w, h);
      return true;
    }

    const columns = 2;
    const rows = Math.ceil(bosses.length / columns);
    const gap = 2;

    const cellW = (w - gap) / columns;
    const cellH = (h - gap * (rows - 1)) / rows;

    bosses.forEach((bossId, i) => {
      const col = i % columns;
      const row = Math.floor(i / columns);

      drawPortrait(
        bossId,
        x + col * (cellW + gap),
        y + row * (cellH + gap),
        cellW,
        cellH
      );
    });

    return true;
  }

  return Object.freeze({ draw });
})();
