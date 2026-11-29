// cursor.js
// Golden magic orb cursor for combat, matching the one in startup.js.

// mode is "normal", "hover" (over something clickable), or "drag"

let combatCursorParticles = [];

function drawGameCursor(mode) {
// Don't draw it when the mouse is outside the canvas
    if (mouseX < 0 || mouseX > width || mouseY < 0 || mouseY > height) return;

    drawCombatCursorParticles(mode);
    drawCombatOrb(mode);
}

function drawCombatOrb(mode) {
    push();

    noCursor();

    const time = millis() * 0.001;
    const x = mouseX;
    const y = mouseY;

    // Gentle pulsing effect
    const speed = mode === "hover" ? 6 : 3;
    const pulse = sin(time * speed) * 0.5 + 0.5;

    noStroke();

    // Soft golden aura
    fill(255, 210, 110, 30 + pulse * 15);
    circle(x, y, 36 + pulse * 6);

    // Warm middle glow
    fill(255, 225, 155, 80 + pulse * 25);
    circle(x, y, 22 + pulse * 3);

    // Bright golden center
    fill(255, 235, 175, 220);
    circle(x, y, 11);

    // Tiny ivory core
    fill(255, 255, 240);
    circle(x, y, 4);

    pop();
}

function drawCombatCursorParticles(mode) {

    // Only spawn particles while moving
    const moving =
    abs(mouseX - pmouseX) +
    abs(mouseY - pmouseY) > 1;

    if (
    moving &&
    frameCount % 3 === 0 &&
    combatCursorParticles.length < 18
    ) {
    combatCursorParticles.push({
        x: mouseX + random(-5, 5),
        y: mouseY + random(-5, 5),
        vx: random(-0.4, 0.4),
        vy: random(-0.8, -0.2),
        size: random(1.5, 3.5),
        life: 100
    });
    }

    push();
    noStroke();

    for (let i = combatCursorParticles.length - 1; i >= 0; i--) {
    const p = combatCursorParticles[i];

    // Drift upward
    p.x += p.vx;
    p.y += p.vy;

    // Slowly disappear
    p.life -= 3;

    fill(255, 205, 110, p.life * 0.35);
    circle(p.x, p.y, p.size * 3);

    // Bright particle center
    fill(255, 240, 175, p.life * 1.5);
    circle(p.x, p.y, p.size);

    // Remove expired particles
    if (p.life <= 0) {
        combatCursorParticles.splice(i, 1);
    }
    }

    pop();
}