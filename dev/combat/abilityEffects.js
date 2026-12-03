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