/** Whimsy & Woe - Class Selection Screen */
const CS_NEXT_STATE = "mainMenu";
let csStartsBattle = false;

//Layout
const CS_NUM_CARDS = 4;
const CS_CARD_W = 215, 
CS_CARD_H = 340, 
CS_GAP = 24, 
CS_CARD_Y = 95;
const CS_DONE = {w: 200, h: 50, y: 555};

//Description box
const CS_DESC_H = 70;
const CS_DESC_GAP = 12;
const CS_DESC_PAD = 10;

//sounds
let buttonClickSound;

//Story box
const CS_STORY = { w: 580, h: 380 };
const CS_STORY_PAD = 32;
const CS_STORY_TEXT_TOP = 78; 
const CS_STORY_TEXT_BOTTOM = 44;  

const CS_BTN_COLOR = [154, 19, 212];
const CS_BTN_HOVER_COLOR = [178, 62, 232];
const CS_BTN_DISABLED_COLOR = [75, 75, 82];

const CS_CARDS = [
  { id: "bear", name: "Bear Class", blurb: "An armor class that deals heavy damage. the bear will bite and claw it's way to victory", description: "When the corruption reached its forest, the bear stayed, taking hit after hit to protect its home. Each hit left it a little tougher, and its scars became a thicker hide, an armor in which to shield itself. The cost to call the bear is few, as it’s the bear’s nature to protect.", color: [110,150,230], image: "assets/cards/bear/bear_art.png", artZoom: 0.76},
  { id: "bunny", name: "Bunny Class", blurb: "The poison class. With it's deep cuts and toxic scratches, the bunny doesn't go down without a fight.", description: "The bunny has always been the smallest creature in the woods, scavenging for mushrooms and roots to use as poison to protect itself. When the blight arrived, it didn’t matter the size of the creature; it corrupted all. It is no cost for the bunny to fight back.", color: [110,200,150], image: "assets/cards/bunny/Bunny_Art.png" },
  { id: "owl", name: "Owl Class", blurb: "The owl is a heavy hitter with it's razor feathers and piercing quills. Anywhere is it's down, so watch out.", description: "When the corruption crept up the roots of its tree, and the bark began to rot, the owl stopped watching and started striking. Each devastating strike comes from its need to protect its home. Its strikes hit harder than any creature in the woods, which is a high cost.", color: [165,110,215], image: "assets/cards/owl/Owl_Art.png" },
  { id: "wolf", name: "Wolf Class", blurb: "With it's pack at it's back, the wolf deals multiple hits with it's deadly rallying howl. Beware of it's savage claw.", description: "When the blight threatened to scatter its pack, the wolf leaped into action. The wolf learned to strike fast, landing blow after blow on the most critical spots. The wolf’s campaign to protect its pack is a heavy cost.", color: [210,85,95], image: "assets/cards/wolf/Wolf_Art.png" }
];

let csSelected = -1;
let csStoryOpen = -1;
let csSaveError = "";

const CS_IMG_CROP = {x: 0.22, y: 0.03, w: 0.54, h: 0.96};
const CS_ART_H = 250;
let csImagesRequested = false;

function csPreloadSounds() {
  buttonClickSound = loadSound("assets/sounds/button.click.wav");
}

function csLoadImages() {
  if (csImagesRequested) return;
  csImagesRequested = true;
  for (const c of CS_CARDS) {
    if (c.image) {
      c.img = loadImage(encodeURI(c.image));
    }
  }
}

function csReset() {
  csSelected = CS_CARDS.findIndex(card => card.id === getSelectedClassId());
  csStoryOpen = -1;
  csSaveError = "";
}

function csCardX(i) {
  const total = CS_NUM_CARDS * CS_CARD_W + (CS_NUM_CARDS - 1) * CS_GAP;
  return (width - total) / 2 + i * (CS_CARD_W + CS_GAP);
}

function csDoneBox() { return { x: (width-CS_DONE.w) / 2, y: CS_DONE.y, w: CS_DONE.w, h: CS_DONE.h }; }

function csInside(px,py,x,y,w,h) { return px >= x && px <= x+w && py >= y && py <= y+h; }

function csActive(i) { return csSelected===i || csHovered(i); }

function csStoryBox() {return {x: (width - CS_STORY.w) / 2, y: (height - CS_STORY.h) / 2 - 10, w: CS_STORY.w, h: CS_STORY.h}; }

function csHovered(i) {
  if (csStoryOpen >= 0) return false;
  return csInside(mouseX, mouseY, csCardX(i), CS_CARD_Y, CS_CARD_W, CS_CARD_H + CS_DESC_GAP + CS_DESC_H);
}

function csWrapLines(str,maxW) {
  const lines = []; 
  let line = "";
  for (const word of str.split(" ")) {
    const test = line ? line + " " + word : word;
    if (line && textWidth(test) > maxW) { 
      lines.push(line); 
      line = word; 
    } else line = test;
  }
  if (line) lines.push(line); 
  return lines;
}

function csFitStory(c) {
  if (c.fit) return c.fit;

  const maxW = CS_STORY.w - CS_STORY_PAD * 2;
  const maxH = CS_STORY.h - CS_STORY_TEXT_TOP - CS_STORY_TEXT_BOTTOM;

  let fit = null;
  for (let size = 22; size >= 11; size--) {
    textSize(size); 
    const leading = size * 1.45;
    const lines = csWrapLines(c.description, maxW);
    fit = {size,leading,lines};

    if(lines.length * leading <= maxH) break;
  }
  c.fit = fit; 
  return fit;
}

function csDraw() {
  csLoadImages(); 
  push(); 

  //Background
  background(28, 20, 48);
  if (typeof mmBackground !== "undefined" && mmBackground && mmBackground.width > 1) {
    image(mmBackground, 0, 0, width, height);
  }
  noStroke(); 
  fill(10, 7, 22, 110); 
  rect(0, 0, width, height);

  //Title
  textFont("Georgia"); 
  textAlign(CENTER, CENTER); 
  noStroke(); 
  fill("#ffe0a0"); 
  textSize(32);
  text("Select Your Class", width / 2, 42);

  for( let i = 0; i < CS_NUM_CARDS; i++){
    csDrawCard(i);
    csDrawDescriptionBox(i);
  }
  csDrawDone();

  if (csSaveError) {
    noStroke();
    fill("#ffaaaa");
    textSize(13);
    textAlign(CENTER,CENTER);
    text(csSaveError, width / 2, 637);
  }
  if (csStoryOpen >= 0) {
    csDrawStoryBox(CS_CARDS[csStoryOpen]);
  }

  pop(); 
  drawCursorParticles(); 
  drawMagicCursor();
}

function csDrawCard(i) {
  const c = CS_CARDS[i];
  const x = csCardX(i);
  const y = CS_CARD_Y;
  const active = csActive(i);
  const isSelected = csSelected === i;

  // Card body (gold outline when selected)
  if (isSelected) {
    stroke(255, 224, 160);
  } else if (active) {
    stroke(255, 255, 255, 140);
  } else {
    stroke(255, 255, 255, 40);
  }
  strokeWeight(isSelected ? 3 : 2);

  if (active) {
    fill(c.color[0], c.color[1], c.color[2], 235);
  } else {
    fill(75, 75, 82, 230);
  }
  rect(x, y, CS_CARD_W, CS_CARD_H, 14);

  // Card artwork
  if (c.img && c.img.width > 1) {
    const crop = {x: 0, y: 0, w: 1, h: 1};
    const sx = c.img.width * crop.x;
    const sy = c.img.height * crop.y;
    const sw = c.img.width * crop.w;
    const sh = c.img.height * crop.h;

    // Scale to fit inside the art area without stretching.
    const artScale = Math.min(CS_ART_H / sh, (CS_CARD_W - 24) / sw) * (c.artZoom || 1);
    const artW = sw * artScale;
    const artH = sh * artScale;

    push();
    noSmooth(); // keep the pixel art crisp
    if (active) {
      noTint();
    } else {
      tint(110, 110, 118);
    }
    image(
      c.img,
      x + (CS_CARD_W - artW) / 2,
      y + 10 + (CS_ART_H - artH) / 2,
      artW, artH, sx, sy, sw, sh
    );
    pop();
  } else {
    // Placeholder circle while the image loads (or if it is missing)
    noStroke();
    fill(255, 255, 255, active ? 60 : 25);
    ellipse(x + CS_CARD_W / 2, y + 10 + CS_ART_H / 2, 90, 90);
  }

  // Card name
  noStroke();
  fill(active ? color(40, 25, 60) : color(135));
  textSize(24);
  textAlign(CENTER, CENTER);
  text(c.name, x + CS_CARD_W / 2, y + CS_CARD_H - 30);
}

//Description box
function csDrawDescriptionBox(i) {
  const c = CS_CARDS[i];
  const x = csCardX(i);
  const y = CS_CARD_Y + CS_CARD_H + CS_DESC_GAP;
  const active = csActive(i);

  stroke(active ? color(255, 255, 255, 110) : color(255, 255, 255, 30));
  strokeWeight(1);
  fill(active ? color(15, 10, 28, 210) : color(40, 40, 46, 200));
  rect(x, y, CS_CARD_W, CS_DESC_H, 5);

  noStroke();
  fill(active ? color(235) : color(120));
  textSize(10);
  textAlign(CENTER, CENTER);
  text(c.blurb, x + CS_DESC_PAD, y + CS_DESC_PAD, CS_CARD_W - CS_DESC_PAD * 2, CS_DESC_H - CS_DESC_PAD * 2);
}

function csDrawStoryBox(c) {
  const b = csStoryBox();

  // Dim everything behind the box
  noStroke();
  fill(0, 0, 0, 150);
  rect(0, 0, width, height);

  // Box
  stroke(255, 224, 160);
  strokeWeight(3);
  fill(15, 10, 28, 245);
  rect(b.x, b.y, b.w, b.h, 16);

  // Title
  noStroke();
  fill(255, 224, 160);
  textSize(30);
  textAlign(CENTER, CENTER);
  text(c.name, b.x + b.w / 2, b.y + 36);

  // Divider under the title
  stroke(255, 224, 160, 90);
  strokeWeight(1);
  line(b.x + CS_STORY_PAD, b.y + 62, b.x + b.w - CS_STORY_PAD, b.y + 62);

  // Story text (wrapped and sized to fit the box)
  const fit = csFitStory(c);
  noStroke();
  fill(235);
  textSize(fit.size);
  textAlign(LEFT, TOP);
  for (let k = 0; k < fit.lines.length; k++) {
    text(fit.lines[k], b.x + CS_STORY_PAD, b.y + CS_STORY_TEXT_TOP + k * fit.leading);
  }
}

function csDrawDone() {
  const b = csDoneBox();

  // The button only works once a class is picked and a profile is selected.
  const enabled = csSelected >= 0 && !!selectedProfile;
  const hovered = enabled && csStoryOpen < 0 && csInside(mouseX, mouseY, b.x, b.y, b.w, b.h);

  let btnColor = CS_BTN_DISABLED_COLOR;
  if (enabled) {
    btnColor = hovered ? CS_BTN_HOVER_COLOR : CS_BTN_COLOR;
  }

  stroke(255, 255, 255, 120);
  strokeWeight(2);
  fill(btnColor[0], btnColor[1], btnColor[2]);
  rect(b.x, b.y, b.w, b.h, 10);

  noStroke();
  fill(enabled ? 255 : 135);
  textSize(22);
  textAlign(CENTER, CENTER);
  text("Continue", b.x + b.w / 2, b.y + b.h / 2);
}

// ---------- Input ----------

// Handle clicks on this screen.
function csMousePressed() {

  if (csStoryOpen >= 0) {
    const sb = csStoryBox();
    if (!csInside(mouseX, mouseY, sb.x, sb.y, sb.w, sb.h)) {
      csStoryOpen = -1;
    }
    return false;
  }

  // Continue button -> save the selected class and move on.
  const b = csDoneBox();
  if (csInside(mouseX, mouseY, b.x, b.y, b.w, b.h)) {
    if (csSelected < 0) return false;

    if (!setSelectedClassId(CS_CARDS[csSelected].id)) {
      csSaveError = "Unable to save selected class. Select a profile and try again.";
      return false;
    }

    // Continue Adventure: the tutorial first if this profile has not seen it, otherwise a battle
    if (csStartsBattle) {
      const tutorial = selectedProfile.tutorialSeen ? "" : "tutorial&";
      window.location.href = "combat/combat_testing.html?" + tutorial + "profile=" + selectedProfile.id;
      return false;
    }

    if (buttonClickSound && buttonClickSound.isLoaded()) {
        buttonClickSound.play();
    }
    gameState = CS_NEXT_STATE;
    return false;
  }

  // Click on a card -> select it and open its story box.
  for (let i = 0; i < CS_NUM_CARDS; i++) {
    if (csHovered(i)) {
      if (buttonClickSound && buttonClickSound.isLoaded()) {
        buttonClickSound.play();
      }


      csSelected = i;
      csStoryOpen = i;
      csSaveError = "";
      return false;
    }
  }
  return false;
}