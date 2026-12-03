/** Single animated class banner, suspended from the illuminated tree branch. */
const CB_CLASSES = [
  {id:'bear', name:'Bear', dark:'#203453', light:'#527db4'},
  {id:'bunny', name:'Bunny', dark:'#193d2a', light:'#55965b'},
  {id:'owl', name:'Owl', dark:'#38204f', light:'#9255c7'},
  {id:'wolf', name:'Wolf', dark:'#481820', light:'#b92f40'}
];
const CB_LAYOUT = {x:149, y:70, w:82, h:229};
let cbParticles = [];
let cbLastClass = null;
let cbTime = 0;
// The top edge stays fixed; the wind displacement grows toward the tip.
function cbWind(y) {
  const f = Math.max(0,y/CB_LAYOUT.h);
  return f*f*(9*Math.sin(cbTime*1.7-y*.035)+4*Math.sin(cbTime*2.6-y*.061));
}
function cbDraw() {
  const active = typeof getSelectedClassId === 'function' ? getSelectedClassId() : 'bear';
  const c = CB_CLASSES.find(item=>item.id===active);
  if (!c) return;
  const dt = Math.min(50, Math.max(0, deltaTime || 16.67));
  cbTime += dt/1000;
  if(active!==cbLastClass){cbParticles=[];cbLastClass=active;}
  push(); translate(CB_LAYOUT.x,CB_LAYOUT.y);
  cbDrawBanner(c); cbDrawParticles(0,0,dt); pop();
  cbDrawButterflies(c);
}
function cbShape(w,h,inset=0) {
  const bottom=h-28-inset;
  beginShape();
  vertex(inset,inset); vertex(w-inset,inset);
  for(let y=inset+5;y<bottom;y+=5) vertex(w-inset+cbWind(y),y);
  vertex(w-inset+cbWind(bottom),bottom);
  vertex(w/2+cbWind(h-inset),h-inset);
  vertex(inset+cbWind(bottom),bottom);
  for(let y=bottom-5;y>inset;y-=5) vertex(inset+cbWind(y),y);
  endShape(CLOSE);
}
function cbDrawBanner(c) {
  const {w,h}=CB_LAYOUT;
  push();
  const ctx=drawingContext; ctx.save();
  ctx.shadowColor='rgba(255,196,80,0.32)'; ctx.shadowBlur=3.5+1.5*Math.sin(cbTime*2);
  const fabric=lerpColor(color(c.dark),color(c.light),.58);
  fabric.setAlpha(153);
  stroke(203,168,106,145); strokeWeight(1.5); fill(fabric); cbShape(w,h);
  ctx.shadowBlur=0;
  // Clip moving fabric folds to the silhouette.
  ctx.save(); ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(w,0);
  for(let y=5;y<h-28;y+=5) ctx.lineTo(w+cbWind(y),y);
  ctx.lineTo(w+cbWind(h-28),h-28); ctx.lineTo(w/2+cbWind(h),h); ctx.lineTo(cbWind(h-28),h-28);
  for(let y=h-33;y>0;y-=5) ctx.lineTo(cbWind(y),y);
  ctx.closePath();ctx.clip();
  noStroke();
  for(let x=0;x<w;x+=3){
    for(let y=0;y<h;y+=5){
      const fold=Math.sin(x*.16+cbTime*1.8-y*.035);
      if(fold>0) fill(255,219,148,fold*12); else fill(15,9,22,-fold*22);
      rect(x+cbWind(y),y,3.5,5.5);
    }
  }
  ctx.restore();
  noFill(); stroke(224,189,124,135); strokeWeight(1); cbShape(w,h,5);
  // Fabric is fixed directly against the branch; no rod or cords.
  noStroke();
  fill(244,219,160,205); cbEmblem(c.id,w/2+cbWind(72),72);
  textFont('Georgia'); textAlign(CENTER,CENTER); textStyle(BOLD); textSize(15); text(c.name,w/2+cbWind(130),130);
  ctx.restore(); pop();
}
// Temporary vector emblems; replace with transparent class icon images later.
function cbEmblem(id,x,y) {
  push(); translate(x,y); noStroke();
  if(id==='bear') { ellipse(0,7,25,21); for(let i=0;i<4;i++) ellipse(-14+i*9,-8-Math.sin(i*Math.PI/3)*5,8,11); }
  if(id==='bunny') { ellipse(-7,-14,8,26); ellipse(7,-14,8,26); ellipse(0,7,27,26); }
  if(id==='owl') { beginShape(); vertex(-17,-15); vertex(-6,-9); vertex(6,-9); vertex(17,-15); vertex(15,9); vertex(0,19); vertex(-15,9); endShape(CLOSE); fill('#38204f'); circle(-7,0,9); circle(7,0,9); triangle(-3,7,3,7,0,12); }
  if(id==='wolf') { beginShape(); vertex(-17,-20); vertex(-5,-9); vertex(5,-9); vertex(17,-20); vertex(15,5); vertex(0,20); vertex(-15,5); endShape(CLOSE); fill('#491923'); triangle(-10,-1,-3,1,-7,5); triangle(10,-1,3,1,7,5); ellipse(0,12,6,4); }
  pop();
}
function cbDrawParticles(x,y,dt) {
  const w=CB_LAYOUT.w,h=CB_LAYOUT.h;
  if(cbParticles.length<32 && random()<dt/65) cbParticles.push({x:random(-12,w+12),y:random(h*.35,h+10),life:random(600,1500),max:1500,s:random(1.4,3.5),phase:random(TWO_PI)});
  push(); noStroke();
  for(const p of cbParticles) { p.life-=dt; p.y-=dt*.035; const a=155*Math.min(1,Math.max(0,p.life/400)); fill(255,211,100,a); circle(x+p.x+sin(frameCount*.04+p.phase)*5,y+p.y,p.s); }
  cbParticles=cbParticles.filter(p=>p.life>0 && p.y>-20); pop();
}

// Small luminous butterflies, restricted to the illuminated forest.
const CB_BUTTERFLY_COLORS = {bear:[105,190,255],bunny:[110,245,155],owl:[190,125,255],wolf:[255,65,80]};
function cbDrawButterflies(c) {
  const rgb=CB_BUTTERFLY_COLORS[c.id];
  push(); noStroke();
  for(let i=0;i<5;i++) {
    const t=cbTime*(.36+i*.035)+i*2.39;
    const x=85+i*43+Math.sin(t)*35+Math.sin(t*1.7)*12;
    const y=235+i*24+Math.cos(t*1.2)*48+Math.sin(t*.7)*19;
    const size=0.65+(i%3)*.16;
    for(let j=1;j<=5;j++) {
      const u=t-j*.045;
      const tx=85+i*43+Math.sin(u)*35+Math.sin(u*1.7)*12;
      const ty=235+i*24+Math.cos(u*1.2)*48+Math.sin(u*.7)*19;
      fill(...rgb,45-j*7); circle(tx,ty,2.5-j*.25);
    }
    push(); translate(x,y); scale(size); rotate(Math.sin(t*1.4)*.5);
    const flap=.22+.78*Math.abs(Math.sin(cbTime*9+i*1.7));
    drawingContext.shadowColor=`rgba(${rgb.join(',')},0.65)`;
    drawingContext.shadowBlur=9;
    for(const side of [-1,1]) {
      push(); scale(side*flap,1);
      fill(...rgb,175); ellipse(4,-3,8,11); ellipse(3.5,4,6,7);
      fill(255,245,220,130); ellipse(3,-3,2.5,5); pop();
    }
    drawingContext.shadowBlur=0;
    fill(...rgb,220); ellipse(0,0,1.8,9);
    pop();
  }
  pop();
}
