// effects.js
// Attack and heal animations. Each has update(), draw(), and a `done` flag.

// Orb that arcs from attacker to target. onHit runs when it arrives.
class AttackProjectile {
  constructor(from, to, onHit) {
    this.from = from;
    this.to = to;
    this.onHit = onHit;
    this.t = 0;          // 0 = start, 1 = hit
    this.speed = 1 / 28; // ~28 frames to travel
    this.trail = [];
    this.done = false;
  }

  currentPos() {
    // Cards are stacked vertically, so the orb arcs out to the side
    const x = lerp(this.from.x, this.to.x, this.t) + sin(this.t * PI) * 70;
    const y = lerp(this.from.y, this.to.y, this.t);
    return { x, y };
  }

  update() {
    this.t += this.speed;
    this.trail.push(this.currentPos());
    if (this.trail.length > 10) this.trail.shift();

    if (this.t >= 1) {
      this.done = true;
      this.onHit();
    }
  }

  draw() {
    // Your attacks are golden firefly light; the enemy's are pink shadow magic
    const fromEnemy = this.from.side === "enemy";
    const trailC = fromEnemy ? [220, 60, 200] : [255, 170, 60];
    const outerC = fromEnemy ? [200, 40, 190] : [255, 150, 40];
    const coreC = fromEnemy ? [255, 170, 245] : [255, 230, 140];

    push();
    noStroke();
    for (let i = 0; i < this.trail.length; i++) {
      fill(trailC[0], trailC[1], trailC[2], map(i, 0, this.trail.length, 20, 160));
      circle(this.trail[i].x, this.trail[i].y, 6 + i * 1.5);
    }
    const p = this.currentPos();
    fill(outerC[0], outerC[1], outerC[2], 90);
    circle(p.x, p.y, 40);
    fill(coreC);
    circle(p.x, p.y, 20);
    pop();
  }
}

// Green "+" shapes rising off the card being healed. onFinish runs at the end.
class HealBurst {
  constructor(card, onFinish) {
    this.onFinish = onFinish;
    this.frames = 0;
    this.length = 32;
    this.done = false;
    this.particles = [];
    for (let i = 0; i < 14; i++) {
      this.particles.push({
        x: card.x + random(-card.w / 2, card.w / 2),
        y: card.y + random(0, card.h / 2),
        vy: random(-3, -1.5),
        size: random(12, 22),
      });
    }
  }

  update() {
    this.frames++;
    for (const p of this.particles) p.y += p.vy;
    if (this.frames >= this.length) {
      this.done = true;
      this.onFinish();
    }
  }

  draw() {
    push();
    const alpha = this.frames < this.length / 2
      ? 255
      : map(this.frames, this.length / 2, this.length, 255, 0);
    rectMode(CENTER);
    stroke(20, 90, 40, alpha);
    strokeWeight(1.5);
    fill(110, 255, 140, alpha);
    for (const p of this.particles) {
      const thick = p.size / 3;
      rect(p.x, p.y, p.size, thick, 2);
      rect(p.x, p.y, thick, p.size, 2);
    }
    pop();
  }
}

class CardShatter {
  constructor(card, targetX, targetY, rgb, onFinish = () => {}) {
    this.targetX = targetX;
    this.targetY = targetY;
    this.rgb = rgb;
    this.fillColor = card.baseColor;
    this.mixColors = null;
    this.frames = 0;
    this.burstFrames = 14;
    this.length = 55;
    this.done = false;
    this.onFinish = onFinish;

    // The card's edges
    const left = card.x - card.w / 2;
    const right = card.x + card.w / 2;
    const top = card.y - card.h / 2;
    const bottom = card.y + card.h / 2;

    // Break point: near the middle, a little random so every shatter looks different
    const bx = card.x + random(-card.w * 0.15, card.w * 0.15);
    const by = card.y + random(-card.h * 0.15, card.h * 0.15);

    // Points around the outside, in order: the 4 corners...
    const outside = [
      { x: left, y: top },
      { x: right, y: top },
      { x: right, y: bottom },
      { x: left, y: bottom },
    ];
    // ...plus 1 extra point somewhere on a random edge (makes 5 points = 5 triangles)
    const edge = floor(random(4));
    const a = outside[edge];
    const b = outside[(edge + 1) % 4];
    const k = random(0.3, 0.7);
    outside.splice(edge + 1, 0, { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) });

    // Each triangle = break point + two neighboring outside points
    this.pieces = [];
    for (let i = 0; i < outside.length; i++) {
      const p1 = outside[i];
      const p2 = outside[(i + 1) % outside.length]; // % wraps the last one back to the first
      // The triangle's center: average of its 3 corners
      const gx = (bx + p1.x + p2.x) / 3;
      const gy = (by + p1.y + p2.y) / 3;
      this.pieces.push({
        x: gx,
        y: gy,
        // Corners stored relative to the center, so the piece can spin around its middle
        pts: [
          [bx - gx, by - gy],
          [p1.x - gx, p1.y - gy],
          [p2.x - gx, p2.y - gy],
        ],
        vx: (gx - card.x) * 0.15 + random(-1.5, 1.5),
        vy: (gy - card.y) * 0.15 + random(-2.5, 0.5),
        rot: 0,
        spin: random(-0.2, 0.2),
        delay: random(0, 10),
        mix: random(),
      });
    }
  }
  update() {
    if (this.done) {
      return;
    }
    this.frames++;
    for (const p of this.pieces) {
      if (this.frames < this.burstFrames) {
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.88;
        p.vy *= 0.88;
      } else if (this.frames > this.burstFrames + p.delay) {
        p.x = lerp(p.x, this.targetX, 0.14);
        p.y = lerp(p.y, this.targetY, 0.14);
      }
      p.rot += p.spin;
    }
    if (this.frames >= this.length) {
      this.done = true;
      this.onFinish();
    }
  }

  draw() {
    const shrink = this.frames < this.burstFrames ? 1 : map(this.frames, this.burstFrames, this.length, 1, 0.25);
    const s = shrink;

    push();
    for (const p of this.pieces) {
      push();
      translate(p.x, p.y);
      rotate(p.rot);

      const x0 = p.pts[0][0] * s, y0 = p.pts[0][1] * s; // break point
      const x1 = p.pts[1][0] * s, y1 = p.pts[1][1] * s;
      const x2 = p.pts[2][0] * s, y2 = p.pts[2][1] * s;

      // The piece itself: card color with the normal dark outline
      drawingContext.shadowBlur = 0;
      stroke(INK);
      strokeWeight(1.5);
      if (this.mixColors) {
        const a = this.mixColors[0];
        const b = this.mixColors[1];
        fill(lerp(a[0], b[0], p.mix), lerp(a[1], b[1], p.mix), lerp(a[2], b[2], p.mix));
      } else {
        fill(this.fillColor);
      }
      triangle(x0, y0, x1, y1, x2, y2);

      pop();
    }
    pop();
  }
}


class CrystalShatter {
  constructor(x, y) {
    this.frames = 0;
    this.length = 35;
    this.done = false;
    this.pieces = [];

    for (let i = 0; i < 7; i++) {
      this.pieces.push({
        x: x,
        y: y,
        vx: random(-2.5, 2.5),
        vy: random(-3, 1),
        size: random(3, 7),
      });
    }
  }

  update() {
    this.frames++;

    for (const p of this.pieces) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.12;
    }

    if (this.frames >= this.length) {
      this.done = true;
    }
  }

  draw() {
    const alpha = map(this.frames, 0, this.length, 255, 0);

    push();
    noStroke();

    for (const p of this.pieces) {
      fill(170, 120, 255, alpha);

      triangle(
        p.x, p.y - p.size,
        p.x + p.size, p.y + p.size,
        p.x - p.size, p.y + p.size,
      );
    }

    pop();
  }
}

class FloatingText {
  constructor(message, x, y, rgb = [255, 220, 120], fontSize = 16) {
    this.message = message;
    this.x = x;
    this.y = y;
    this.frames = 0;
    this.length = 60;
    this.done = false;
    this.rgb = rgb;
    this.fontSize = fontSize;
  }

  update() {
    this.frames++;
    this.y -= 0.7;

    if (this.frames >= this.length) {
      this.done = true;
    }
  }

  draw() {
    const alpha = map(this.frames, 0, this.length, 255, 0);

    push();
    textAlign(CENTER, CENTER);
    textSize(this.fontSize);
    textStyle(BOLD);

    stroke(35, 20, 15, alpha);
    strokeWeight(3);
    fill(this.rgb[0], this.rgb[1], this.rgb[2], alpha);

    text(this.message, this.x, this.y);
    pop();
  }
}

// Magic swirl shuffle. Purely visual.
// Battle start (fromPile is the deck): the cards fly to the middle of the arena,
// orbit over a rune ring, then fly back and land on the deck with a sparkle burst.
// Reshuffle (fromPile is the discard pile): a smaller swirl travels in an arc along
// the bottom, from the discard pile to the deck, so it never covers the arena cards.
class SwirlShuffle {
  // pile: the deck the cards land on
  // fromPile: where the cards start (the discard pile for a reshuffle); defaults to the deck
  constructor(pile, onFinish = () => {}, fromPile = pile) {
    this.pile = pile;
    this.fromPile = fromPile;
    this.onFinish = onFinish;
    this.reshuffle = fromPile !== pile; // different start pile = mid-battle reshuffle
    this.frames = 0;
    this.swirlLength = 70;  // phase 1: the swirl (a bit over 1 second)
    this.burstLength = 30;  // phase 2: sparkle burst after the cards land
    this.cardCount = 8;     // how many card backs fly around
    this.done = false;
    pile.hidden = true;     // this animation draws the deck while it plays
  }

  update() {
    this.frames++;

    // The cards just landed: show the real deck again and let the game continue
    if (this.frames === this.swirlLength) {
      this.pile.hidden = false;
      this.onFinish();
    }

    if (this.frames >= this.swirlLength + this.burstLength) {
      this.done = true;
    }
  }

  draw() {
    if (this.frames < this.swirlLength) {
      this.drawSwirl();
    } else {
      this.drawBurst();
    }
  }

  // Phase 1: the cards orbit with a purple glow and flip, over a rune ring
  drawSwirl() {
    const t = this.frames / this.swirlLength; // progress: 0 → 1
    const open = sin(t * PI);                 // 0 → 1 → 0: spread out, then back together

    let cx, cy, s; // center of the circle, and scale of the whole swirl

    if (this.reshuffle) {
      // Arc along the bottom: from the discard pile to the deck, below the arena
      const travel = t < 0.5 ? 2 * t * t : 1 - pow(-2 * t + 2, 2) / 2; // ease in and out
      cx = lerp(this.fromPile.x, this.pile.x, travel);
      cy = this.pile.y - sin(t * PI) * 80; // rises, then comes back down
      s = 0.5;                             // half size, so it stays out of the way
    } else {
      // Battle start: fly from the deck to the middle of the arena and back
      const home = t < 0.5 ? this.fromPile : this.pile;
      cx = lerp(home.x, width / 2, open);
      cy = lerp(home.y, ARENA_Y, open);
      s = 1;
    }

    push();
    rectMode(CENTER);

    // Behind the cards
    this.drawRuneRing(cx, cy, t, open, s);
    this.drawFireflies(cx, cy, t, open, s);

    for (let i = 0; i < this.cardCount; i++) {
      // Each card gets its own spot on the circle, and the whole circle spins
      const angle = (i / this.cardCount) * TWO_PI + t * TWO_PI * 1.5;
      const x = cx + cos(angle) * 110 * s * open;
      const y = cy + sin(angle) * 55 * s * open - i * 1.5 * (1 - open);

      // Flip: 1 while stacked, spins between 1 and -1 while flying
      const flip = 1 + (cos(t * TWO_PI * 2 + i) - 1) * open;
      // Cards shrink a little while flying (and more in the small reshuffle swirl)
      const size = (1 - 0.25 * open) * (this.reshuffle ? 0.7 : 1);

      push();
      translate(x, y);
      rotate(angle * 0.2 * open);
      scale(size * flip, size);

      // Purple glow, like the energy crystals
      drawingContext.shadowBlur = 18 * open;
      drawingContext.shadowColor = "rgba(124, 74, 255, 0.9)";

      this.pile.drawBack(i === this.cardCount - 1);
      pop();
    }

    // In front of the cards
    this.drawSparkles(cx, cy, t, open, s);
    pop();
  }

  // A faint magic circle under the swirl, with rune dots circling the other way
  drawRuneRing(cx, cy, t, open, s) {
    noFill();
    stroke(138, 99, 255, 200 * open);
    strokeWeight(1.5);
    ellipse(cx, cy + 8 * s, 300 * s, 160 * s);

    drawingContext.setLineDash([3, 6]); // dashed inner ring
    ellipse(cx, cy + 8 * s, 270 * s, 140 * s);
    drawingContext.setLineDash([]);

    noStroke();
    fill(185, 156, 255, 230 * open);
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * TWO_PI - t * TWO_PI; // minus: spins the opposite way
      circle(cx + cos(a) * 142 * s, cy + 8 * s + sin(a) * 75 * s, 5 * s + 1);
    }
  }

  // Little lights drifting up around the swirl
  drawFireflies(cx, cy, t, open, s) {
    noStroke();
    for (let k = 0; k < 10; k++) {
      const rise = (t * 1.5 + k * 0.13) % 1; // 0 → 1, then starts over at the bottom
      const x = cx + (-100 + (k * 29) % 200) * s + sin(t * 12 + k) * 4;
      const y = cy + (60 - rise * 150) * s;
      fill(255, 214, 90, 230 * (1 - rise) * open);
      circle(x, y, 3);
    }
  }

  // Gold and purple sparkles that twinkle around the circle
  drawSparkles(cx, cy, t, open, s) {
    noStroke();
    for (let k = 0; k < 18; k++) {
      const angle = k * 1.7 + t * 9;
      const r = (25 + (k * 37) % 45) * s;          // fixed "random" distance per sparkle
      const twinkle = 0.5 + 0.5 * sin(t * 20 + k);
      const c = k % 3 === 0 ? [170, 120, 255] : [255, 214, 90]; // every 3rd is purple
      fill(c[0], c[1], c[2], 255 * open * twinkle);
      circle(cx + cos(angle) * r * 3, cy + sin(angle) * r * 1.5, 3 + (k % 3));
    }
  }

  // Phase 2: a ring of sparkles flying outward from the deck after the cards land
  drawBurst() {
    const b = (this.frames - this.swirlLength) / this.burstLength; // 0 → 1
    const x = this.pile.x;
    const y = this.pile.y - 10;

    push();
    noStroke();
    for (let k = 0; k < 16; k++) {
      const a = (k / 16) * TWO_PI;
      const d = 10 + b * 40; // distance grows: the sparkles fly outward
      const c = k % 2 === 0 ? [255, 214, 90] : [170, 120, 255];
      fill(c[0], c[1], c[2], 255 * (1 - b));
      circle(x + cos(a) * d, y + sin(a) * d * 0.7, 5 * (1 - b) + 1);
    }

    noFill();
    stroke(255, 214, 90, 130 * (1 - b));
    strokeWeight(2);
    ellipse(x, y, 20 + b * 80, 16 + b * 56); // expanding ring
    pop();
  }
}