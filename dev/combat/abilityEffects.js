// abilityEffects.js
// Class ability animations for issue #27.
// Every effect has update(), draw(), done, and calls onHit() at impact.

const CLASS_FX_COLORS = {
  bear:  [255, 170, 60],   // amber
  owl:   [175, 160, 255],  // moonlit purple
  bunny: [150, 220, 90],   // venom green
  wolf:  [130, 190, 255],  // ice blue
};

function getClassColor() {
  return CLASS_FX_COLORS[activeClassId] ?? [255, 210, 110];
}

// Card pulls back, lunges at the enemy, and strikes.
class ClassStrike {
  constructor(actor, target, onHit) {
    this.actor = actor;
    this.target = target;
    this.onHit = onHit;
    this.rgb = getClassColor();

    this.frames = 0;
    this.windUpEnd = 8;   // pull back until this frame
    this.hitFrame = 20;   // impact: damage happens here
    this.length = 45;     // effect ends here

    this.startY = actor.y;
    this.hasHit = false;
    this.done = false;
    this.particles = [];

    // Owl: pick where each feather starts and lands, once
    this.feathers = [];
    for (let i = 0; i < 7; i++) {
      this.feathers.push({
        sx: target.x + random(-60, 60),
        sy: target.y + 150,                  // start below the enemy
        ex: target.x + random(-40, 40),
        ey: target.y + random(-55, 55),      // land somewhere on the enemy
        angle: random(-0.4, 0.4) - HALF_PI,  // pointing up, a bit tilted
        delay: i * 0.03,
      });
    }
  }

  update() {
    this.frames++;
    const a = this.actor;

    // Move the card (only before the hit; after that it is discarded)
    if (!this.hasHit) {
      if (this.frames <= this.windUpEnd) {
        a.targetY = this.startY + 20; // pull back
      } else {
        // lunge: stop just under the enemy, slightly overlapping it
        a.targetX = lerp(a.x, this.target.x, 0.6);
        a.targetY = this.target.y + this.target.h / 2 + a.h / 2 - 25;
      }
    }

    // The moment of impact
    if (this.frames === this.hitFrame) {
      this.hasHit = true;
      this.spawnDebris();
      shakeScreen(6);
      this.onHit(); // damage, floating number, discard, end turn
    }

    // Debris: move and fall
    for (const p of this.particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.35;  // gravity
      p.vx *= 0.95;  // air drag
    }

    if (this.frames >= this.length) {
      this.done = true;
    }
  }

  spawnDebris() {
    for (let i = 0; i < 18; i++) {
      this.particles.push({
        x: this.target.x,
        y: this.target.y,
        vx: random(-6, 6),
        vy: random(-7, 2),
        size: random(3, 7),
      });
    }
  }

  draw() {
    if (!this.hasHit) return;

    // t goes from 0 (impact) to 1 (end)
    const t = (this.frames - this.hitFrame) / (this.length - this.hitFrame);
    const [r, g, b] = this.rgb;

    push();
    blendMode(ADD); // overlapping light adds up, so it glows
    noStroke();

    // Soft glow at the hit point
    fill(r, g, b, 160 * (1 - t));
    circle(this.target.x, this.target.y, 60 + 100 * t);

    // White shockwave ring
    noFill();
    stroke(255, 255, 255, 220 * (1 - t));
    strokeWeight(6 * (1 - t) + 1);
    circle(this.target.x, this.target.y, 40 + 200 * t);

    // Debris
    noStroke();
    for (const p of this.particles) {
      fill(r, g, b, 255 * (1 - t));
      circle(p.x, p.y, p.size * (1 - t * 0.5));
    }

    blendMode(BLEND);
    pop();

    this.drawMarks(t);
  }

  // Class-specific marks: claws, feathers, X slash, fangs
  drawMarks(t) {
    const x = this.target.x;
    const y = this.target.y;
    const rgb = this.rgb;
    // fully visible, then fade out over the last 40%
    const alpha = t < 0.6 ? 255 : map(t, 0.6, 1, 255, 0);

    switch (activeClassId) {
      case "bear": // 3 claw tears, one after another
        for (let i = 0; i < 3; i++) {
          const p = easeOut((t - i * 0.05) / 0.2);
          const x1 = x - 42 + i * 26;
          drawTear(x1, y - 55, x1 + 30, y + 55, 14, p, rgb, alpha);
        }
        break;

      case "owl": // feathers fly up and stick in
        for (const f of this.feathers) {
          const p = easeOut((t - f.delay) / 0.25);
          if (p <= 0) continue;
          drawFeather(lerp(f.sx, f.ex, p), lerp(f.sy, f.ey, p), f.angle, rgb, alpha);
        }
        break;

      case "bunny": // X slash: second cut slightly later
        drawTear(x - 50, y - 50, x + 50, y + 50, 8, easeOut(t / 0.15), rgb, alpha);
        drawTear(x + 50, y - 50, x - 50, y + 50, 8, easeOut((t - 0.08) / 0.15), rgb, alpha);
        break;

      case "wolf": { // fangs snap shut
        const close = easeOut(t / 0.2);
        const gap = lerp(70, 8, close); // distance of each row from center
        push();
        fill(255, 255, 255, alpha);
        stroke(rgb[0], rgb[1], rgb[2], alpha);
        strokeWeight(2);
        for (let i = 0; i < 4; i++) {
          const fx = x - 36 + i * 24;
          triangle(fx - 9, y - gap - 18, fx + 9, y - gap - 18, fx, y - gap + 8); // top row
          triangle(fx - 9, y + gap + 18, fx + 9, y + gap + 18, fx, y + gap - 8); // bottom row
        }
        pop();
        break;
      }
    }
  }
}

// ---------- Drawing helpers ----------

// Fast start, slow finish. Input is clamped to 0..1.
function easeOut(p) {
  p = constrain(p, 0, 1);
  return 1 - pow(1 - p, 3);
}

// A tapered slash from (x1,y1) toward (x2,y2).
// p = how far it has torn (0..1), w = width at the middle.
function drawTear(x1, y1, x2, y2, w, p, rgb, alpha) {
  if (p <= 0) return;

  const ex = lerp(x1, x2, p); // current tip
  const ey = lerp(y1, y2, p);
  const mx = (x1 + ex) / 2;   // middle point
  const my = (y1 + ey) / 2;

  // Direction perpendicular to the slash, so we can make it thick in the middle
  const len = dist(x1, y1, ex, ey) || 1;
  const nx = -(ey - y1) / len;
  const ny = (ex - x1) / len;

  push();
  blendMode(ADD);
  noStroke();

  // Colored outer slash
  fill(rgb[0], rgb[1], rgb[2], alpha);
  beginShape();
  vertex(x1, y1);
  quadraticVertex(mx + nx * w / 2, my + ny * w / 2, ex, ey);
  quadraticVertex(mx - nx * w / 2, my - ny * w / 2, x1, y1);
  endShape(CLOSE);

  // Thin white-hot core
  fill(255, 255, 255, alpha);
  beginShape();
  vertex(x1, y1);
  quadraticVertex(mx + nx * w * 0.15, my + ny * w * 0.15, ex, ey);
  quadraticVertex(mx - nx * w * 0.15, my - ny * w * 0.15, x1, y1);
  endShape(CLOSE);

  blendMode(BLEND);
  pop();
}

// A small feather: oval body with a white spine
function drawFeather(x, y, angle, rgb, alpha) {
  push();
  translate(x, y);
  rotate(angle);
  noStroke();
  fill(rgb[0], rgb[1], rgb[2], alpha);
  ellipse(0, 0, 26, 8);
  stroke(255, 255, 255, alpha);
  strokeWeight(1.5);
  line(-14, 0, 12, 0);
  pop();
}

// ---------- Bite: cartoon jaw that snaps shut on the enemy ----------

// Jaw shape settings (measured at scale 1)
const JAW = {
  RX: 40,        // gum half-width
  RY: 6,         // gum half-thickness
  BEND: 12,      // how much the gums curve at the ends
  incW: 11,      // front tooth width
  incH: 13,      // front tooth length
  fangW: 10,     // fang width
  fangH: 26,     // fang length
  closeGap: 11,  // space between the gums before teeth are added
};

const JAW_TOOTH = [217, 203, 169];
const JAW_GUM = [216, 67, 79];
const JAW_INK = [26, 18, 16];

// Gum thickness at a given x (thin at the rounded ends)
function jawThick(x, s) {
  const u = constrain(abs(x) / (JAW.RX * s), 0, 1);
  return JAW.RY * s * sqrt(1 - u * u);
}

// How far the gum bends toward the other jaw at a given x
function jawBend(x, s) {
  const u = min(1, abs(x) / (JAW.RX * s));
  return JAW.BEND * s * u * u;
}

// Distance from the gum's center line to its tooth-side edge
function jawGumEdge(x, s) {
  return jawBend(x, s) + jawThick(x, s);
}

// Where every tooth goes for a jaw centered at (cx, cy), opened by `open`
function jawLayout(cx, cy, open, s) {
  const ug = cy - JAW.closeGap * s / 2 - open - JAW.RY * s * 0.55; // upper gum center
  const lg = cy + JAW.closeGap * s / 2 + open + JAW.RY * s * 0.55; // lower gum center
  const incW = JAW.incW * s, incH = JAW.incH * s;
  const fangW = JAW.fangW * s, fangH = JAW.fangH * s;
  const sink = min(2.5, JAW.RY * 0.3) * s; // lower teeth sit slightly into the gum

  const lower = [];
  const upper = [];

  // Lower front teeth (shifted half a tooth so they fit between the upper ones)
  for (let i = 0; i < 4; i++) {
    const x0 = cx - 2.5 * incW + incW * 0.5 + i * incW;
    const x1 = x0 + incW;
    lower.push({ kind: "tooth", x0, x1, dir: -1, s, ext: 0,
      base: lg - jawGumEdge((x0 + x1) / 2 - cx, s) + sink, h: incH + sink });
  }
  // Lower fangs
  for (const side of [-1, 1]) {
    const xOut = cx + side * (2.5 * incW + fangW * 0.2);
    const xIn = cx + side * (2.5 * incW - fangW * 0.8);
    lower.push({ kind: "fang", xOut, xIn, side, dir: -1, s, ext: 0,
      base: lg - jawGumEdge((xOut + xIn) / 2 - cx, s) + sink, h: fangH * 0.92 + sink });
  }
  // Upper front teeth
  for (let i = 0; i < 4; i++) {
    const x0 = cx - 2 * incW + i * incW;
    const x1 = x0 + incW;
    upper.push({ kind: "tooth", x0, x1, dir: 1, s, ext: 4 * s,
      base: ug + jawGumEdge((x0 + x1) / 2 - cx, s) - s, h: incH });
  }
  // Upper fangs
  for (const side of [-1, 1]) {
    const xOut = cx + side * (2 * incW + fangW);
    const xIn = cx + side * 2 * incW;
    upper.push({ kind: "fang", xOut, xIn, side, dir: 1, s, ext: 4 * s,
      base: ug + jawGumEdge((xOut + xIn) / 2 - cx, s) - s, h: fangH });
  }

  return { ug, lg, upper, lower };
}

// A tooth's outline as two bezier curves: base -> tip -> base.
// Each curve is [start, control1, control2, end].
function toothCurves(t) {
  const d = t.dir, h = t.h, b = t.base, s = t.s;
  const tip = b + d * h;

  if (t.kind === "tooth") {
    const w = t.x1 - t.x0;
    const mx = (t.x0 + t.x1) / 2;
    return [
      [[t.x0, b], [t.x0 - w * 0.05, b + d * h * 0.55], [mx - w * 0.18, b + d * h * 0.9], [mx, tip]],
      [[mx, tip], [mx + w * 0.18, b + d * h * 0.9], [t.x1 + w * 0.05, b + d * h * 0.55], [t.x1, b]],
    ];
  }

  // Fang: curves inward toward the middle of the mouth
  const sd = t.side;
  const tipX = t.xIn - sd * 2 * s;
  return [
    [[t.xOut, b], [t.xOut + sd * s, b + d * h * 0.55], [t.xOut - sd * 2 * s, b + d * h * 0.85], [tipX, tip]],
    [[tipX, tip], [t.xIn + sd * 1.5 * s, b + d * h * 0.6], [t.xIn + sd * 0.5 * s, b + d * h * 0.25], [t.xIn, b]],
  ];
}

// How far the jaw must stay open so no tooth goes into the other gum.
// Worked out once per scale, then remembered.
const jawMinOpenCache = {};
function jawMinOpen(s) {
  if (jawMinOpenCache[s] !== undefined) return jawMinOpenCache[s];

  const L = jawLayout(0, 0, 0, s); // fully closed, centered at (0, 0)
  let worst = -Infinity;           // deepest a tooth goes into the other gum

  const check = (teeth, isUpper) => {
    for (const t of teeth) {
      for (const c of toothCurves(t)) {
        for (let u = 0; u <= 1.0001; u += 0.05) {
          const px = bezierPoint(c[0][0], c[1][0], c[2][0], c[3][0], u);
          const py = bezierPoint(c[0][1], c[1][1], c[2][1], c[3][1], u);
          if (abs(px) >= JAW.RX * s) continue; // past the end of the gum

          if (isUpper) {
            const lowerGumTop = L.lg - jawBend(px, s) - jawThick(px, s);
            worst = max(worst, py - lowerGumTop);
          } else {
            const upperGumBottom = L.ug + jawBend(px, s) + jawThick(px, s);
            worst = max(worst, upperGumBottom - py);
          }
        }
      }
    }
  };
  check(L.upper, true);
  check(L.lower, false);

  // Opening by 1 moves BOTH gums 1 pixel apart, so we need half the overlap
  const result = max(0, worst / 2 + 1.2 * s);
  jawMinOpenCache[s] = result;
  return result;
}

function drawJawTooth(t) {
  const c = toothCurves(t);
  const d = t.dir;
  beginShape();
  vertex(c[0][0][0], c[0][0][1] - d * t.ext); // a bit hidden inside the gum
  vertex(c[0][0][0], c[0][0][1]);
  for (const p of c) {
    bezierVertex(p[1][0], p[1][1], p[2][0], p[2][1], p[3][0], p[3][1]);
  }
  vertex(c[1][3][0], c[1][3][1] - d * t.ext);
  endShape(CLOSE);
}

// dir = 1 for the upper gum (ends bend down), -1 for the lower (ends bend up)
function drawJawGum(cx, cy, s, dir) {
  const N = 40;
  fill(JAW_GUM);
  stroke(JAW_INK);
  strokeWeight(2.4 * s);
  beginShape();
  for (let k = 0; k <= N; k++) {          // outer edge, left to right
    const x = -JAW.RX * s + k * 2 * JAW.RX * s / N;
    vertex(cx + x, cy + dir * jawBend(x, s) - jawThick(x, s));
  }
  for (let k = N; k >= 0; k--) {          // inner edge, right to left
    const x = -JAW.RX * s + k * 2 * JAW.RX * s / N;
    vertex(cx + x, cy + dir * jawBend(x, s) + jawThick(x, s));
  }
  endShape(CLOSE);
}

// The whole jaw. `alpha` is 0..255. The jaw never closes past jawMinOpen().
function drawJaw(cx, cy, open, alpha, s) {
  const L = jawLayout(cx, cy, max(open, jawMinOpen(s)), s);

  push();
  drawingContext.globalAlpha = alpha / 255; // fades the whole jaw at once
  strokeJoin(ROUND);

  drawJawGum(cx, L.lg, s, -1);              // lower gum first...
  fill(JAW_TOOTH);
  stroke(JAW_INK);
  strokeWeight(2.2 * s);
  for (const t of L.lower) drawJawTooth(t); // ...lower teeth in front of it
  for (const t of L.upper) drawJawTooth(t); // upper teeth...
  drawJawGum(cx, L.ug, s, 1);               // ...hang from behind the upper gum

  pop();
}

// Card lunges like ClassStrike, but a jaw opens over the enemy and snaps shut.
class BiteStrike extends ClassStrike {
  constructor(actor, target, onHit) {
    super(actor, target, onHit);
    this.length = 60;      // a bit longer, so the dents can fade
    this.jawScale = 1.5;   // jaw size compared to the enemy card
    this.openFrame = 16;   // jaw is fully open here, then snaps shut by hitFrame
  }

  // Golden firefly sparkles instead of class-colored debris
  spawnDebris() {
    for (let i = 0; i < 14; i++) {
      const angle = random(TWO_PI);
      const speed = random(2, 5);
      this.particles.push({
        x: this.target.x,
        y: this.target.y,
        vx: cos(angle) * speed,
        vy: sin(angle) * speed - 1,
        size: random(4, 8),
      });
    }
  }

  update() {
    super.update(); // lunge, onHit at hitFrame, particle movement
    for (const p of this.particles) {
      p.vy -= 0.3;  // cancel most of ClassStrike's gravity so sparkles float
    }
  }

  draw() {
    const f = this.frames;
    const s = this.jawScale;
    const x = this.target.x;
    const y = this.target.y;
    const closed = jawMinOpen(s);
    const wideOpen = closed + 18 * s;

    // How open the jaw is: opens during the lunge, snaps shut at impact
    let open;
    if (f <= this.openFrame) {
      open = lerp(closed, wideOpen, easeOut(f / this.openFrame));
    } else {
      const snap = constrain((f - this.openFrame) / (this.hitFrame - this.openFrame), 0, 1);
      open = lerp(wideOpen, closed, snap * snap * snap); // speeds up as it closes
    }

    // Fade the jaw in at the start and out after the bite
    let jawAlpha = 255;
    if (f < 3) jawAlpha = map(f, 0, 3, 0, 255);
    if (f > 30) jawAlpha = map(f, 30, 38, 255, 0);

    // Bite dents and sparkles appear at impact
    if (this.hasHit) {
      const dentAlpha = map(f, 30, this.length, 255, 0, true);
      drawBiteDents(x, y, s, dentAlpha);
      this.drawSparkles(f);
    }

    if (jawAlpha > 0) {
      drawJaw(x, y, open, jawAlpha, s);
    }
  }

  drawSparkles(f) {
    const t = constrain((f - this.hitFrame) / 30, 0, 1); // 0 -> 1 over 30 frames
    if (t >= 1) return;
    push();
    blendMode(ADD);
    noStroke();
    for (const p of this.particles) {
      fill(241, 201, 110, 90 * (1 - t));   // soft gold halo
      circle(p.x, p.y, p.size * 2.2);
      fill(255, 245, 214, 255 * (1 - t));  // bright core
      circle(p.x, p.y, p.size * 0.7);
    }
    blendMode(BLEND);
    pop();
  }
}

// Small triangle dents where the teeth went in (pointing the way each tooth bit)
function drawBiteDents(cx, cy, s, alpha) {
  // [x, y, size, direction]  (1 = upper tooth, -1 = lower tooth)
  const dents = [
    [-26, -9, 1.5, 1], [26, -9, 1.5, 1], [-22, 9, 1.3, -1], [22, 9, 1.3, -1],
    [-11, -7, 0.65, 1], [-4, -7, 0.65, 1], [4, -7, 0.65, 1], [11, -7, 0.65, 1],
    [-15, 7, 0.6, -1], [-5, 7, 0.6, -1], [5, 7, 0.6, -1], [15, 7, 0.6, -1],
  ];
  push();
  fill(18, 8, 24, alpha * 0.85);
  stroke(122, 74, 154, alpha);
  strokeWeight(1);
  for (const [dx, dy, size, dir] of dents) {
    const x = cx + dx * s;
    const y = cy + dy * s;
    const r = size * s;
    triangle(x - 2.2 * r, y - dir * 2 * r, x + 2.2 * r, y - dir * 2 * r, x, y + dir * 4 * r);
  }
  pop();
}

// ---------- Flurry: quick repeated lunges, one slash per hit ----------
class Flurry {
  constructor(actor, target, onHit) {
    this.actor = actor;
    this.target = target;
    this.onHit = onHit;
    this.rgb = getClassColor();

    // "10 damage twice" gets 2 hits, every other flurry card gets 3
    this.hitCount = /twice/i.test(actor.data.effect ?? "") ? 2 : 3;
    this.hitFrames = [];
    for (let i = 0; i < this.hitCount; i++) {
      this.hitFrames.push(14 + i * 10); // one hit every 10 frames
    }
    this.lastHit = this.hitFrames[this.hitCount - 1];
    this.length = this.lastHit + 30;

    this.frames = 0;
    this.hits = 0;       // hits landed so far
    this.slashes = [];   // one slash per hit
    this.trail = [];     // recent card positions, for the afterimages
    this.done = false;
  }

  update() {
    this.frames++;
    const a = this.actor;

    // Dart up to the enemy for each hit, pull back in between
    if (this.frames <= this.lastHit) {
      const touching = this.hitFrames.some(f => f - this.frames >= 0 && f - this.frames <= 4);
      a.targetX = lerp(a.x, this.target.x, 0.5);
      a.targetY = this.target.y + this.target.h / 2 + a.h / 2 + (touching ? -25 : 40);

      this.trail.push({ x: a.x, y: a.y });
      if (this.trail.length > 4) this.trail.shift();
    } else {
      this.trail = [];
    }

    if (this.hitFrames.includes(this.frames)) {
      this.hits++;
      this.slashes.push({ frame: this.frames, angle: random(-0.7, 0.7) });

      const isLast = this.hits === this.hitCount;
      shakeScreen(isLast ? 7 : 3);
      if (isLast) this.onHit(); // damage lands once, on the last hit
    }

    if (this.frames >= this.length) {
      this.done = true;
    }
  }

    draw() {
    const [r, g, b] = this.rgb;
    const tx = this.target.x;
    const ty = this.target.y;

    push();
    rectMode(CENTER);
    noStroke();

    // Afterimages: faded copies of the card where it just was
    for (let i = 0; i < this.trail.length; i++) {
      const p = this.trail[i];
      fill(r, g, b, 25 + i * 20);
      rect(p.x, p.y, this.actor.w, this.actor.h, 10);
    }

    // One slash per hit, each fading out on its own
    for (const s of this.slashes) {
      const age = this.frames - s.frame;
      const alpha = age < 10 ? 255 : map(age, 10, 22, 255, 0, true);
      const dx = cos(s.angle) * 60;
      const dy = sin(s.angle) * 60;
      drawTear(tx - dx, ty - dy, tx + dx, ty + dy, 10, easeOut(age / 6), this.rgb, alpha);
    }

    // Combo counter from the second hit on
    if (this.hits >= 2) {
      const age = this.frames - this.slashes[this.hits - 1].frame;
      const punch = 1 + 0.6 * max(0, 1 - age / 6); // starts big, settles
      const alpha = this.frames < this.length - 10 ? 255 : map(this.frames, this.length - 10, this.length, 255, 0);
      fill(255, 255, 255, alpha);
      stroke(r, g, b, alpha);
      strokeWeight(4);
      textAlign(CENTER, CENTER);
      textStyle(BOLD);
      textSize(28 * punch);
      text("x" + this.hits, tx + this.target.w / 2 + 30, ty - 30);
    }
    pop();
  }

}


// ---------- Splash and drip: bleed and poison ----------
const SPLASH_COLORS = {
  bleed:  [200, 30, 55],   // blood red
  poison: [120, 220, 60],  // toxic green
};

// Card lunges like ClassStrike, then a blob splats on the enemy and drips down.
class SplashDrip extends ClassStrike {
  constructor(actor, target, onHit) {
    super(actor, target, onHit);
    this.length = 70;  // longer, so the drips can run
    this.isPoison = activeClassId === "bunny";
    this.rgb = this.isPoison ? SPLASH_COLORS.poison : SPLASH_COLORS.bleed;

    // Blob shape: a wobbly circle, picked once so it does not flicker
    this.lobes = [];
    for (let i = 0; i < 10; i++) {
      this.lobes.push(random(0.75, 1.25));
    }

    // Drips: where they start on the card and how far they run
    this.drips = [];
    for (let i = 0; i < 4; i++) {
      this.drips.push({
        x: target.x + random(-40, 40),
        length: random(30, 70),
        width: random(5, 9),
      });
    }
  }

  // Droplets fly out in every direction; ClassStrike's update() adds gravity
  spawnDebris() {
    for (let i = 0; i < 16; i++) {
      const angle = random(TWO_PI);
      const speed = random(3, 8);
      this.particles.push({
        x: this.target.x,
        y: this.target.y,
        vx: cos(angle) * speed,
        vy: sin(angle) * speed - 2,
        size: random(4, 9),
      });
    }
  }

  draw() {
    if (!this.hasHit) return;

    const f = this.frames - this.hitFrame; // frames since impact
    const t = f / (this.length - this.hitFrame);
    const [r, g, b] = this.rgb;
    const x = this.target.x;
    const y = this.target.y;
    const fade = t < 0.6 ? 255 : map(t, 0.6, 1, 255, 0);

    push();
    noStroke();

    // The splat: grows fast, then stays as a stain
    const size = 70 * easeOut(f / 6);
    fill(r, g, b, fade * 0.85);
    beginShape();
    for (let i = 0; i < this.lobes.length; i++) {
      const angle = i / this.lobes.length * TWO_PI;
      curveVertex(x + cos(angle) * size * this.lobes[i] / 2, y + sin(angle) * size * this.lobes[i] / 2);
    }
    for (let i = 0; i < 3; i++) { // repeat the first points to close the curve smoothly
      const angle = i / this.lobes.length * TWO_PI;
      curveVertex(x + cos(angle) * size * this.lobes[i] / 2, y + sin(angle) * size * this.lobes[i] / 2);
    }
    endShape();

        // The cut: an X slash for poison (Bunny), 3 claw tears for bleed (Bear, Wolf)
    if (this.isPoison) {
      drawTear(x - 50, y - 50, x + 50, y + 50, 10, easeOut(f / 5), this.rgb, fade);
      drawTear(x + 50, y - 50, x - 50, y + 50, 10, easeOut((f - 3) / 5), this.rgb, fade);
    } else {
      for (let i = 0; i < 3; i++) {
        const p = easeOut((f - i * 2) / 5); // one after another, 2 frames apart
        const x1 = x - 42 + i * 26;
        drawTear(x1, y - 55, x1 + 30, y + 55, 14, p, this.rgb, fade);
      }
    }

    // Drips run down from the splat toward the bottom of the card
    const run = easeOut((f - 4) / 30);
    for (const d of this.drips) {
      if (run <= 0) continue;
      const bottom = y + 10 + d.length * run;
      rect(d.x - d.width / 2, y + 10, d.width, bottom - y - 10, d.width / 2);
      circle(d.x, bottom, d.width * 1.6); // the drop at the end
    }

    // Droplets flying out
    for (const p of this.particles) {
      fill(r, g, b, fade);
      circle(p.x, p.y, p.size);
    }

    // Poison only: bubbles pop on the stain
    if (this.isPoison) {
      noFill();
      stroke(200, 255, 150, fade);
      strokeWeight(2);
      for (let i = 0; i < 5; i++) {
        const life = (f + i * 7) % 20 / 20; // each bubble grows and pops every 20 frames
        circle(x - 25 + i * 12, y - 10 + (i % 2) * 18, 4 + 12 * life);
      }
    }

    pop();
  }
}


// ---------- Hex barrier: armor builds over the player's sanity bar ----------
class HexBarrier {
  constructor(actor, target, onHit) {
    this.actor = actor;
    this.onHit = onHit;
    this.rgb = getClassColor();
    this.bar = playerSanity; // the armor protects the player, not the enemy

    this.frames = 0;
    this.hitFrame = 22;  // shield complete: armor is applied here
    this.length = 60;
    this.done = false;

    // Honeycomb of hexagons in an oval over the sanity bar.
    // Each cell gets a delay, so the shield ripples out from the center.
    this.radius = 13;
    this.cells = [];
    const cx = this.bar.x;
    const cy = this.bar.y - 10;           // a bit above the bar, clear of the hand
    const rx = this.bar.w / 2 + 30;
    const ry = 40;
    const colW = sqrt(3) * this.radius;   // distance between columns
    const rowH = 1.5 * this.radius;       // distance between rows
    for (let row = -3; row <= 3; row++) {
      for (let col = -14; col <= 14; col++) {
        const x = cx + col * colW + (row % 2 !== 0 ? colW / 2 : 0);
        const y = cy + row * rowH;
        const d = sq((x - cx) / rx) + sq((y - cy) / ry);
        if (d <= 1 && y <= this.bar.y + this.bar.h / 2) {
          this.cells.push({ x, y, delay: sqrt(d) * 14 });
        }
      }
    }
  }

  update() {
    this.frames++;

    if (this.frames === this.hitFrame) {
      const before = player.armor ?? 0;
      this.onHit(); // armor, discard, end turn
      const gained = (player.armor ?? 0) - before;
      if (gained > 0) {
        effects.push(new FloatingText("+" + gained + " Armor", this.bar.x, this.bar.y - 55, this.rgb, 26));
      }
      shakeScreen(3);
    }

    if (this.frames >= this.length) {
      this.done = true;
    }
  }

    draw() {
    const f = this.frames;
    const [r, g, b] = this.rgb;
    const fade = f < 40 ? 255 : map(f, 40, this.length, 255, 0);
    const flash = f >= this.hitFrame ? max(0, 1 - (f - this.hitFrame) / 10) : 0; // burst at completion

    push();
    blendMode(ADD);

    // The card glows while it charges the shield
    if (f < this.hitFrame) {
      noStroke();
      fill(r, g, b, 120 * (f / this.hitFrame));
      rectMode(CENTER);
      rect(this.actor.x, this.actor.y, this.actor.w + 16, this.actor.h + 16, 12);
    }

    // The hexagons, each popping in after its delay
    stroke(r, g, b, fade);
    strokeWeight(2);
    for (const c of this.cells) {
      const grow = easeOut((f - c.delay) / 6);
      if (grow <= 0) continue;
      const size = this.radius * grow * 0.92;
      fill(r, g, b, (30 + 60 * flash) * fade / 255);
      beginShape();
      for (let k = 0; k < 6; k++) {
        const angle = PI / 6 + k * PI / 3; // pointy-top hexagon
        vertex(c.x + cos(angle) * size, c.y + sin(angle) * size);
      }
      endShape(CLOSE);
    }

    blendMode(BLEND);
    pop();
  }
}


// ---------- Bloom: petals spiral up and a flower opens over the sanity bar ----------
const BLOOM_PETAL = [255, 170, 205];  // soft pink
const BLOOM_LEAF = [140, 230, 120];   // healing green

class Bloom {
  constructor(actor, target, onHit) {
    this.actor = actor;
    this.onHit = onHit;
    this.bar = playerSanity; // healing goes to the player

    this.frames = 0;
    this.hitFrame = 24;  // flower opens: the heal is applied here
    this.length = 64;
    this.done = false;

    // Where the flower opens: just above the middle of the bar
    this.fx = this.bar.x;
    this.fy = this.bar.y - 40;

    // Petals start along the bar and spiral in toward the flower
    this.petals = [];
    for (let i = 0; i < 16; i++) {
      this.petals.push({
        sx: this.bar.x + random(-this.bar.w / 2, this.bar.w / 2),
        sy: this.bar.y + random(-8, 8),
        spin: random(1.5, 3) * (i % 2 === 0 ? 1 : -1), // half spin each way
        delay: random(0, 8),
        drift: random(-1.5, 1.5), // sideways float after the bloom
      });
    }
  }

  update() {
    this.frames++;

    if (this.frames === this.hitFrame) {
      const before = player.sanity;
      this.onHit(); // heal, discard, end turn
      const healed = player.sanity - before;
      if (healed > 0) {
        effects.push(new FloatingText("+" + healed + " Sanity", this.fx, this.fy - 30, BLOOM_LEAF, 26));
      }
    }

    if (this.frames >= this.length) {
      this.done = true;
    }
  }

    draw() {
    const f = this.frames;
    const fade = f < 44 ? 255 : map(f, 44, this.length, 255, 0);

    push();
    noStroke();

    // The card glows green while the petals gather
    if (f < this.hitFrame) {
      blendMode(ADD);
      fill(BLOOM_LEAF[0], BLOOM_LEAF[1], BLOOM_LEAF[2], 110 * (f / this.hitFrame));
      rectMode(CENTER);
      rect(this.actor.x, this.actor.y, this.actor.w + 16, this.actor.h + 16, 12);
      blendMode(BLEND);
    }

    // Petals: spiral in until the bloom, then float up and away
    for (const p of this.petals) {
      if (f < p.delay) continue;
      const t = constrain((f - p.delay) / (this.hitFrame - p.delay), 0, 1);
      const angle = p.spin * (1 - t) * TWO_PI;     // unwinds as it arrives
      const radius = (1 - t) * 50;
      let x = lerp(p.sx, this.fx, t) + cos(angle) * radius;
      let y = lerp(p.sy, this.fy, t) + sin(angle) * radius * 0.5;
      if (f > this.hitFrame) {                     // after the bloom: drift up
        const after = f - this.hitFrame;
        x += p.drift * after;
        y -= after * 1.2;
      }
      drawPetal(x, y, angle + f * 0.1, 1.4, fade);
    }

    // The flower opens at the hit frame
    if (f >= this.hitFrame) {
      const open = easeOut((f - this.hitFrame) / 8);
      for (let k = 0; k < 6; k++) {
        const a = k * TWO_PI / 6 - HALF_PI;
        drawPetal(this.fx + cos(a) * 20 * open, this.fy + sin(a) * 20 * open, a + HALF_PI, 2.4 * open, fade);
      }
      fill(255, 230, 130, fade);                   // golden center
      circle(this.fx, this.fy, 18 * open);

      // Green ring bursting out
      const ring = (f - this.hitFrame) / 16;
      if (ring < 1) {
        blendMode(ADD);
        noFill();
        stroke(BLOOM_LEAF[0], BLOOM_LEAF[1], BLOOM_LEAF[2], 200 * (1 - ring));
        strokeWeight(3);
        ellipse(this.fx, this.fy + 20, 80 + 420 * ring, 30 + 60 * ring);
        blendMode(BLEND);
      }
    }
    pop();
  }
}


// One petal: a pink teardrop pointing along `angle`, scaled by `s`
function drawPetal(x, y, angle, s, alpha) {
  push();
  translate(x, y);
  rotate(angle);
  noStroke();
  fill(BLOOM_PETAL[0], BLOOM_PETAL[1], BLOOM_PETAL[2], alpha);
  ellipse(0, -6 * s, 10 * s, 16 * s);
  fill(255, 225, 240, alpha * 0.8);
  ellipse(0, -7 * s, 4 * s, 8 * s);              // light center line
  pop();
}

// ---------- Power surge: the card powers up, and damage cards fire a bolt ----------
const SURGE_WORDS = { bear: "Fury", owl: "Insight", bunny: "Combo", wolf: "Packmate" };

class PowerSurge {
  constructor(actor, target, onHit) {
    this.actor = actor;
    this.target = target;
    this.onHit = onHit;
    this.rgb = getClassColor();
    this.dealsDamage = /damage/i.test(actor.data.effect ?? ""); // e.g. "15 damage; gain 25% Insight"

    this.frames = 0;
    this.surgeFrame = 18;                         // power peaks: ring blast + word
    this.hitFrame = this.dealsDamage ? 28 : 18;   // bolt lands (pure buffs apply at the peak)
    this.length = this.hitFrame + 34;

    this.startY = actor.y;
    this.flames = [];
    this.done = false;
  }

  update() {
    this.frames++;
    const f = this.frames;
    const a = this.actor;

    // Lift the card a little while it charges
    if (f < this.surgeFrame) {
      a.targetY = this.startY - 12;
    }

    // New flames rise from the bottom of the card until the peak
    if (f <= this.surgeFrame) {
      for (let i = 0; i < 2; i++) {
        this.flames.push({
          x: a.x + random(-a.w / 2, a.w / 2),
          y: a.y + a.h / 2,
          vy: random(-3.5, -1.5),
          size: random(8, 16),
          life: 1,
        });
      }
    }
    for (const fl of this.flames) {
      fl.y += fl.vy;
      fl.x += sin((f + fl.y) * 0.2) * 0.6; // flicker side to side
      fl.life -= 0.04;
    }
    this.flames = this.flames.filter(fl => fl.life > 0);

    if (f === this.surgeFrame) {
      shakeScreen(3);
    }

    // Apply the card, then say exactly what it changed
    if (f === this.hitFrame) {
      if (this.dealsDamage) shakeScreen(6);
      const before = buffSnapshot();
      this.onHit(); // damage or buff, discard, end turn
      const lines = describeBuffChange(before, buffSnapshot());
      if (lines.length === 0) lines.push((SURGE_WORDS[activeClassId] ?? "Power") + " up!");
      lines.forEach((line, i) => {
        effects.push(new FloatingText(line, a.x, a.y - a.h / 2 - 10 - i * 28, this.rgb, 22));
      });
    }

    if (f >= this.length) {
      this.done = true;
    }
  }

  draw() {
    const f = this.frames;
    const a = this.actor;
    const [r, g, b] = this.rgb;

    push();
    blendMode(ADD);
    noStroke();

    // Aura around the card while it charges
    if (f <= this.hitFrame) {
      const charge = min(1, f / this.surgeFrame);
      rectMode(CENTER);
      fill(r, g, b, 90 * charge);
      rect(a.x, a.y, a.w + 20 * charge, a.h + 20 * charge, 14);
    }

    // Flames
    for (const fl of this.flames) {
      fill(r, g, b, 180 * fl.life);
      ellipse(fl.x, fl.y, fl.size * fl.life, fl.size * 1.7 * fl.life);
      fill(255, 255, 255, 160 * fl.life);
      ellipse(fl.x, fl.y, fl.size * 0.35 * fl.life, fl.size * 0.6 * fl.life);
    }

    // Ring blast at the peak
    const ring = (f - this.surgeFrame) / 14;
    if (ring >= 0 && ring < 1) {
      noFill();
      stroke(r, g, b, 230 * (1 - ring));
      strokeWeight(5 * (1 - ring) + 1);
      circle(a.x, a.y, 60 + 220 * ring);
      noStroke();
    }

    // Damage cards: a bolt flies from the card to the enemy
    if (this.dealsDamage && f >= this.surgeFrame) {
      const p = easeOut((f - this.surgeFrame) / (this.hitFrame - this.surgeFrame));
      const hx = lerp(a.x, this.target.x, p);
      const hy = lerp(a.y - a.h / 2, this.target.y, p);
      if (f <= this.hitFrame) {
        stroke(r, g, b, 200);
        strokeWeight(8);
        line(a.x, a.y - a.h / 2, hx, hy);       // trail
        stroke(255, 255, 255, 230);
        strokeWeight(3);
        line(lerp(a.x, hx, 0.5), lerp(a.y - a.h / 2, hy, 0.5), hx, hy); // hot core
        noStroke();
        fill(255, 255, 255, 255);
        circle(hx, hy, 16);                      // bolt head
      } else {
        const t = (f - this.hitFrame) / 20;      // impact glow on the enemy
        if (t < 1) {
          fill(r, g, b, 200 * (1 - t));
          circle(this.target.x, this.target.y, 50 + 120 * t);
        }
      }
    }

    blendMode(BLEND);
    pop();
  }
}


// ---------- Meteor: finishers call down a fireball onto the enemy ----------
class Meteor {
  constructor(actor, target, onHit) {
    this.actor = actor;
    this.target = target;
    this.onHit = onHit;
    this.rgb = getClassColor();

    this.frames = 0;
    this.launchFrame = 8;  // the meteor appears at the top of the screen
    this.hitFrame = 28;    // impact: damage happens here
    this.length = 72;
    this.done = false;

    this.startY = actor.y;
    this.sx = target.x + 220;  // comes in from the top right
    this.sy = -60;
    this.trail = [];
    this.embers = [];
  }

  // Where the meteor is right now (speeds up as it falls)
  head() {
    const t = constrain((this.frames - this.launchFrame) / (this.hitFrame - this.launchFrame), 0, 1);
    return { x: lerp(this.sx, this.target.x, t * t), y: lerp(this.sy, this.target.y, t * t) };
  }

  update() {
    this.frames++;
    const f = this.frames;

    // The card rises while it calls the meteor down
    if (f < this.hitFrame) {
      this.actor.targetY = this.startY - 20;
    }

    if (f >= this.launchFrame && f < this.hitFrame) {
      this.trail.push(this.head());
      if (this.trail.length > 10) this.trail.shift();
    }

    if (f === this.hitFrame) {
      this.trail = [];
      shakeScreen(11);
      for (let i = 0; i < 26; i++) {
        const angle = random(PI, TWO_PI);          // burst mostly upward
        const speed = random(3, 9);
        this.embers.push({ x: this.target.x, y: this.target.y + 30, vx: cos(angle) * speed, vy: sin(angle) * speed, size: random(4, 9) });
      }
      this.onHit(); // damage, discard, end turn
    }

    for (const e of this.embers) {
      e.x += e.vx;
      e.y += e.vy;
      e.vy += 0.3;   // gravity
      e.vx *= 0.97;
    }

    if (f >= this.length) {
      this.done = true;
    }
  }

  draw() {
    const f = this.frames;
    const [r, g, b] = this.rgb;
    const tx = this.target.x;
    const ty = this.target.y;

    push();
    blendMode(ADD);
    noStroke();

    // The card glows while it calls the meteor
    if (f < this.hitFrame) {
      rectMode(CENTER);
      fill(r, g, b, 100 * min(1, f / this.launchFrame));
      rect(this.actor.x, this.actor.y, this.actor.w + 18, this.actor.h + 18, 14);
    }

    // The falling meteor: a fading trail and a hot head
    if (f >= this.launchFrame && f < this.hitFrame) {
      for (let i = 0; i < this.trail.length; i++) {
        const p = this.trail[i];
        const k = (i + 1) / this.trail.length;    // 0 = oldest, 1 = newest
        fill(r, g, b, 150 * k);
        circle(p.x, p.y, 34 * k);
      }
      const h = this.head();
      fill(r, g, b, 200);
      circle(h.x, h.y, 44);
      fill(255, 255, 255, 255);
      circle(h.x, h.y, 22);
    }

    // Impact: white flash, two shockwave rings, embers
    if (f >= this.hitFrame) {
      const t = (f - this.hitFrame) / (this.length - this.hitFrame);

      const flash = max(0, 1 - (f - this.hitFrame) / 6);
      if (flash > 0) {
        blendMode(BLEND);
        fill(255, 255, 255, 170 * flash);
        rect(0, 0, width, height);
        blendMode(ADD);
      }

      fill(r, g, b, 200 * (1 - t));
      circle(tx, ty, 80 + 120 * t);

      noFill();
      for (const delay of [0, 0.12]) {
        const k = constrain((t - delay) / 0.5, 0, 1);
        if (k <= 0 || k >= 1) continue;
        stroke(255, 255, 255, 230 * (1 - k));
        strokeWeight(8 * (1 - k) + 1);
        ellipse(tx, ty + 30, 60 + 420 * k, 20 + 120 * k);
      }
      noStroke();

      for (const e of this.embers) {
        fill(r, g, b, 255 * (1 - t));
        circle(e.x, e.y, e.size);
        fill(255, 255, 255, 200 * (1 - t));
        circle(e.x, e.y, e.size * 0.4);
      }
    }

    blendMode(BLEND);
    pop();
  }
}

// ---------- Roar wave: debuffs send sound rings that make the enemy flinch ----------
class RoarWave {
  constructor(actor, target, onHit) {
    this.actor = actor;
    this.target = target;
    this.onHit = onHit;
    this.rgb = getClassColor();

    this.frames = 0;
    this.waveFrames = [4, 10, 16];  // when each ring leaves the card
    this.travel = 12;               // frames for a ring to reach the enemy
    this.hitFrame = 16 + 12;        // the last ring arrives: debuff applied
    this.length = 64;
    this.done = false;
  }

  update() {
    this.frames++;
    const f = this.frames;

    if (this.waveFrames.includes(f)) {
      shakeScreen(2);
    }

    if (f === this.hitFrame) {
      this.target.y -= 18; // flinch: the enemy jumps back, then slides home on its own
      shakeScreen(5);
      effects.push(new FloatingText("Weakened!", this.target.x, this.target.y - this.target.h / 2 - 12, [200, 170, 255], 24));
      this.onHit(); // damage and debuff, discard, end turn
    }

    if (f >= this.length) {
      this.done = true;
    }
  }

  draw() {
    const f = this.frames;
    const [r, g, b] = this.rgb;
    const a = this.actor;
    const fromY = a.y - a.h / 2;
    const toY = this.target.y + this.target.h / 2;

    push();
    blendMode(ADD);
    noFill();

    // The card pulses while it roars
    if (f < this.hitFrame) {
      noStroke();
      fill(r, g, b, 60 + 50 * sin(f * 0.8));
      rectMode(CENTER);
      rect(a.x, a.y, a.w + 14, a.h + 14, 12);
      noFill();
    }

    // Sound rings: arcs that grow as they travel up to the enemy
    for (const start of this.waveFrames) {
      const t = (f - start) / this.travel;
      if (t < 0 || t > 1.3) continue;
      const y = lerp(fromY, toY, min(t, 1));
      const w = lerp(80, 260, min(t, 1));
      stroke(r, g, b, 230 * (1 - max(0, t - 0.7) / 0.6));
      strokeWeight(5);
      arc(lerp(a.x, this.target.x, min(t, 1)), y + 30, w, 70, PI + 0.3, TWO_PI - 0.3);
    }

    // Dark weakness swirl on the enemy after the hit
    if (f >= this.hitFrame) {
      const t = (f - this.hitFrame) / (this.length - this.hitFrame);
      blendMode(BLEND);
      noStroke();
      fill(60, 30, 90, 140 * (1 - t));
      circle(this.target.x, this.target.y, 90 + 60 * t);
      stroke(200, 170, 255, 220 * (1 - t));
      strokeWeight(3);
      noFill();
      for (let k = 0; k < 3; k++) {
        const ang = f * 0.15 + k * TWO_PI / 3;
        arc(this.target.x, this.target.y, 70 + 20 * k, 70 + 20 * k, ang, ang + 1.4);
      }
    }

    blendMode(BLEND);
    pop();
  }
}


// ---------- Buff info: what a card just changed, in plain words ----------

// The player's stored class buffs right now
function buffSnapshot() {
  return {
    insight: player.insight ?? 0,
    packmate: player.packmateChance ?? 0,
    packmateDamage: player.packmateDamage ?? 0,
    nextBonus: player.nextAttackBonus ?? 0,
    fury: player.furyAttacks ?? 0,
  };
}

// Short popup lines describing the change between two snapshots
function describeBuffChange(before, after) {
  const lines = [];
  if (after.insight > before.insight) lines.push("+" + (after.insight - before.insight) + "% Insight");
  if (after.insight < before.insight) lines.push("Insight used!");
  if (after.packmate > before.packmate) lines.push("+" + (after.packmate - before.packmate) + "% Packmate chance");
  if (after.packmateDamage > before.packmateDamage) lines.push("+" + (after.packmateDamage - before.packmateDamage) + " Packmate damage");
  if (after.nextBonus > before.nextBonus) lines.push("Next attack +" + (after.nextBonus - before.nextBonus) + " damage");
  if (after.fury > before.fury) lines.push("Next " + after.fury + " attacks +50%");
  return lines;
}