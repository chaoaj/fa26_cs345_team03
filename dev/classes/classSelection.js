/** Whimsy & Woe - Class Selection Screen */
const CS_NEXT_STATE = "mainMenu";
const CS_NUM_CARDS = 4;
const CS_CARD_W = 215, CS_CARD_H = 200, CS_GAP = 24, CS_CARD_Y = 85;
const CS_DESC_H = 235, CS_DESC_GAP = 12, CS_DESC_PAD_X = 14, CS_DESC_PAD_Y = 12;
const CS_DONE = { w: 200, h: 50, y: 570 };
const CS_CARDS = [
  { id: "bear", name: "Bear Class", description: "When the corruption reached its forest, the bear stayed, taking hit after hit to protect its home. Each hit left it a little tougher, and its scars became a thicker hide, an armor in which to shield itself. The cost to call the bear is few, as it’s the bear’s nature to protect.", color: [110,150,230], image: "assets/cards/bear/Pixel Art Teddy Bear Sprite.png" },
  { id: "bunny", name: "Bunny Class", description: "The bunny has always been the smallest creature in the woods, scavenging for mushrooms and roots to use as poison to protect itself. When the blight arrived, it didn’t matter the size of the creature; it corrupted all. It is no cost for the bunny to fight back.", color: [110,200,150], image: "assets/cards/bunny/Bunny_Art.png" },
  { id: "owl", name: "Owl Class", description: "When the corruption crept up the roots of its tree, and the bark began to rot, the owl stopped watching and started striking. Each devastating strike comes from its need to protect its home. Its strikes hit harder than any creature in the woods, which is a high cost.", color: [165,110,215], image: "assets/cards/owl/Owl_Art.png" },
  { id: "wolf", name: "Wolf Class", description: "When the blight threatened to scatter its pack, the wolf leaped into action. The wolf learned to strike fast, landing blow after blow on the most critical spots. The wolf’s campaign to protect its pack is a heavy cost.", color: [210,85,95], image: "assets/cards/wolf/Wolf_Art.png" }
];
let csSelected = -1;
let csSaveError = "";
const CS_IMG_CROP = { x: 0.22, y: 0.03, w: 0.54, h: 0.96 };
const CS_ART_H = 135;
let csImagesRequested = false;
function csLoadImages() {
  if (csImagesRequested) return;
  csImagesRequested = true;
  for (const c of CS_CARDS) if (c.image) c.img = loadImage(encodeURI(c.image));
}
function csReset() {
  csSelected = CS_CARDS.findIndex(card => card.id === getSelectedClassId());
  csSaveError = "";
}
function csCardX(i) {
  const total = CS_NUM_CARDS * CS_CARD_W + (CS_NUM_CARDS - 1) * CS_GAP;
  return (width - total) / 2 + i * (CS_CARD_W + CS_GAP);
}
function csDoneBox() { return { x: (width-CS_DONE.w)/2, y: CS_DONE.y, w: CS_DONE.w, h: CS_DONE.h }; }
function csInside(px,py,x,y,w,h) { return px>=x && px<=x+w && py>=y && py<=y+h; }
function csHovered(i) { return csInside(mouseX,mouseY,csCardX(i),CS_CARD_Y,CS_CARD_W,CS_CARD_H+CS_DESC_GAP+CS_DESC_H); }
function csActive(i) { return csSelected===i || csHovered(i); }
function csWrapLines(str,maxW) {
  const lines=[]; let line="";
  for (const word of str.split(" ")) {
    const test=line ? line+" "+word : word;
    if (line && textWidth(test)>maxW) { lines.push(line); line=word; } else line=test;
  }
  if(line) lines.push(line); return lines;
}
function csFitDescription(c) {
  if(c.fit) return c.fit;
  const maxW=CS_CARD_W-CS_DESC_PAD_X*2, maxH=CS_DESC_H-CS_DESC_PAD_Y*2;
  let fit=null;
  for(let size=16;size>=9;size--) {
    textSize(size); const leading=size*1.35, lines=csWrapLines(c.description,maxW);
    fit={size,leading,lines}; if(lines.length*leading<=maxH) break;
  }
  c.fit=fit; return fit;
}
function csDraw() {
  csLoadImages(); push(); background(28,20,48);
  if(typeof mmBackground!=="undefined" && mmBackground && mmBackground.width>1) image(mmBackground,0,0,width,height);
  noStroke(); fill(10,7,22,110); rect(0,0,width,height);
  textFont("Georgia"); textAlign(CENTER,CENTER); noStroke(); fill("#ffe0a0"); textSize(32);
  text("Select Your Class",width/2,42);
  for(let i=0;i<CS_NUM_CARDS;i++){csDrawCard(i);csDrawDescription(i);}
  csDrawDone();
  if(csSaveError){noStroke();fill("#ffaaaa");textSize(13);textAlign(CENTER,CENTER);text(csSaveError,width/2,637);}
  pop(); drawCursorParticles(); drawMagicCursor();
}
function csDrawCard(i) {
  const c=CS_CARDS[i], x=csCardX(i), y=CS_CARD_Y, active=csActive(i);
  stroke(csSelected===i ? "#ffe0a0" : active ? color(255,255,255,140) : color(255,255,255,40));
  strokeWeight(csSelected===i?3:2);
  fill(active?color(c.color[0],c.color[1],c.color[2],235):color(75,75,82,230));
  rect(x,y,CS_CARD_W,CS_CARD_H,14);
  if(c.img && c.img.width>1){
    const crop = c.id === "bear" ? CS_IMG_CROP : {x:0,y:0,w:1,h:1};
    const sx=c.img.width*crop.x, sy=c.img.height*crop.y, sw=c.img.width*crop.w, sh=c.img.height*crop.h;
    const artScale=Math.min(CS_ART_H/sh,(CS_CARD_W-24)/sw);
    const artW=sw*artScale, artH=sh*artScale; push(); noSmooth(); if(active) noTint(); else tint(110,110,118);
    image(c.img,x+(CS_CARD_W-artW)/2,y+10+(CS_ART_H-artH)/2,artW,artH,sx,sy,sw,sh); pop();
  } else {noStroke();fill(255,255,255,active?60:25);ellipse(x+CS_CARD_W/2,y+10+CS_ART_H/2,90,90);}
  noStroke();fill(active?color(40,25,60):color(135));textSize(22);textAlign(CENTER,CENTER);text(c.name,x+CS_CARD_W/2,y+CS_CARD_H-28);
}
function csDrawDescription(i){
  const c=CS_CARDS[i], x=csCardX(i), y=CS_CARD_Y+CS_CARD_H+CS_DESC_GAP, active=csActive(i);
  stroke(active?color(255,255,255,110):color(255,255,255,30));strokeWeight(1);fill(active?color(15,10,28,210):color(40,40,46,200));rect(x,y,CS_CARD_W,CS_DESC_H,10);
  const fit=csFitDescription(c), startY=y+(CS_DESC_H-fit.lines.length*fit.leading)/2;
  noStroke();fill(active?color(235):color(120));textSize(fit.size);textAlign(CENTER,TOP);
  for(let k=0;k<fit.lines.length;k++) text(fit.lines[k],x+CS_CARD_W/2,startY+k*fit.leading);
}
function csDrawDone(){
  const b=csDoneBox(), enabled=csSelected>=0 && !!selectedProfile, hovered=enabled && csInside(mouseX,mouseY,b.x,b.y,b.w,b.h);
  stroke(255,255,255,120);strokeWeight(2);fill(!enabled?color(75,75,82):hovered?color(90,190,110):color(70,160,90));rect(b.x,b.y,b.w,b.h,10);
  noStroke();fill(enabled?255:135);textSize(22);textAlign(CENTER,CENTER);text("Done",b.x+b.w/2,b.y+b.h/2);
}
function csMousePressed(){
  const b=csDoneBox();
  if(csInside(mouseX,mouseY,b.x,b.y,b.w,b.h)){
    if(csSelected<0) return false;
    if(!setSelectedClassId(CS_CARDS[csSelected].id)){csSaveError="Unable to save selected class. Select a profile and try again.";return false;}
    gameState=CS_NEXT_STATE;return false;
  }
  for(let i=0;i<CS_NUM_CARDS;i++) if(csHovered(i)){csSelected=i;csSaveError="";return false;}
  return false;
}
