import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { createHarborPanoramaTexture } from "./harbor-panorama.js";

const canvas = document.querySelector("#room-canvas");
const scene = new THREE.Scene();
scene.background = new THREE.Color("#061b48");
scene.fog = new THREE.Fog("#061b48", 1800, 3600);
const camera = new THREE.PerspectiveCamera(48, innerWidth / innerHeight, 0.1, 5000);
camera.position.set(850, 430, -210);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.18;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.enablePan = false;
controls.minDistance = 500;
controls.maxDistance = 2050;
controls.minPolarAngle = 0.42;
controls.maxPolarAngle = Math.PI / 2 - 0.035;
controls.target.set(340, 235, 90);
const room = new THREE.Group();
room.scale.setScalar(100);
scene.add(room);
const cityLights = [];

// The mall uses its own full-screen illustration.
const entranceCanvas = document.querySelector("#entrance-canvas");
const entranceContext = entranceCanvas.getContext("2d");
function drawMallInterior() {
  const w = entranceCanvas.width = Math.max(1, Math.round(innerWidth * Math.min(devicePixelRatio, 2)));
  const h = entranceCanvas.height = Math.max(1, Math.round(innerHeight * Math.min(devicePixelRatio, 2)));
  entranceContext.setTransform(w / 2400, 0, 0, h / 1200, 0, 0);
  const c = entranceContext;
  const grad = (x0,y0,x1,y1,stops) => { const g=c.createLinearGradient(x0,y0,x1,y1); stops.forEach(([p,color])=>g.addColorStop(p,color)); return g; };
  c.fillStyle=grad(0,0,0,1200,[[0,"#e8f0f1"],[.58,"#f7f5ef"],[1,"#d1c9bc"]]); c.fillRect(0,0,2400,1200);
  // A tall glass atrium roof, divided into elegant curved bays.
  c.fillStyle=grad(0,0,0,500,[[0,"#d9edf5"],[.7,"#f8fbf8"],[1,"#e8e5dc"]]);
  c.beginPath(); c.moveTo(0,0); c.lineTo(2400,0); c.lineTo(2110,250); c.quadraticCurveTo(1200,440,290,250); c.closePath(); c.fill();
  c.strokeStyle="rgba(116,146,153,.52)"; c.lineWidth=10;
  c.beginPath(); c.moveTo(1200,0); c.quadraticCurveTo(1200,260,1200,420); c.stroke();
  for(let i=0;i<=8;i++){const x=i*300;c.beginPath();c.moveTo(x,0);c.quadraticCurveTo(1200+(x-1200)*.58,250,x+(1200-x)*.18,385);c.stroke();}
  // Upper galleries and curved glass balustrades on three levels.
  for(let level=0;level<3;level++){
    const y=280+level*175, inset=level*105;
    c.fillStyle=level%2?"#e8e6df":"#f1efe8"; c.fillRect(0,y,2400,105);
    c.fillStyle="rgba(115,153,164,.2)"; c.fillRect(0,y+4,2400,72);
    c.strokeStyle="#b9b4a9"; c.lineWidth=8; c.beginPath();c.moveTo(0,y+8);c.bezierCurveTo(650,y+48,900,y+90,1200,y+72);c.bezierCurveTo(1550,y+88,1850,y+40,2400,y+8);c.stroke();
    c.strokeStyle="rgba(255,255,255,.9)";c.lineWidth=3;c.beginPath();c.moveTo(0,y);c.bezierCurveTo(650,y+40,900,y+82,1200,y+64);c.bezierCurveTo(1550,y+80,1850,y+32,2400,y);c.stroke();
    // Shopfronts recede along both sides of the atrium.
    for(const side of [-1,1]){
      const sx=side<0?80+inset:1660-inset;
      for(let store=0;store<4;store++){
        const x=sx+store*155;
        c.fillStyle=["#efe5d5","#d8e1df","#e7d9ce","#e8e8df"][(store+level)%4];c.fillRect(x,y+18,132,69);
        c.fillStyle="#495d62";c.fillRect(x+8,y+33,116,54);
        c.fillStyle=["#d2b88d","#d6a99e","#bdc9bf","#c3b3cf"][(store+level)%4];c.fillRect(x+15,y+39,102,43);
        c.fillStyle="#fffaf0";c.fillRect(x+23,y+26,86,4);
      }
    }
  }
  // Ground-floor boutiques surround a broad, open central concourse.
  c.fillStyle="#e5e1d8";c.fillRect(0,790,2400,410);
  for(const x of [40,260,480,700,1700,1920,2140]){
    c.fillStyle="#465b61";c.fillRect(x,560,190,235);
    c.fillStyle="#eee6d8";c.fillRect(x+10,575,170,198);
    c.fillStyle="#8aa4a6";c.fillRect(x+22,603,146,170);
    c.fillStyle="#fff8e8";c.fillRect(x+24,595,142,7);
    c.fillStyle="#c4a775";c.fillRect(x,550,190,18);
  }
  // A pair of broad escalators rises to the upper galleries.
  c.fillStyle="#41494a";c.beginPath();c.moveTo(860,820);c.lineTo(1040,560);c.lineTo(1100,560);c.lineTo(965,820);c.fill();
  c.fillStyle="#41494a";c.beginPath();c.moveTo(1540,820);c.lineTo(1360,560);c.lineTo(1300,560);c.lineTo(1435,820);c.fill();
  c.strokeStyle="#d5d5d0";c.lineWidth=12;c.beginPath();c.moveTo(845,805);c.lineTo(1040,535);c.moveTo(1555,805);c.lineTo(1360,535);c.stroke();
  // Polished stone floor with perspective joints and soft skylight reflections.
  c.fillStyle=grad(0,790,0,1200,[[0,"#e9e6df"],[.5,"#f8f6f0"],[1,"#d5cec1"]]);c.fillRect(0,790,2400,410);
  c.strokeStyle="rgba(142,131,112,.3)";c.lineWidth=3;
  for(let i=-6;i<=6;i++){c.beginPath();c.moveTo(1200+i*90,790);c.lineTo(1200+i*310,1200);c.stroke();}
  [875,970,1080].forEach(y=>{c.beginPath();c.moveTo(0,y);c.lineTo(2400,y);c.stroke();});
  const reflection=c.createRadialGradient(1200,835,20,1200,835,480);reflection.addColorStop(0,"rgba(255,255,255,.65)");reflection.addColorStop(1,"rgba(255,255,255,0)");c.fillStyle=reflection;c.fillRect(700,760,1000,440);
  // Planter islands and lounge benches add scale to the open atrium.
  for(const x of [330,2070]){
    c.fillStyle="#776b58";c.beginPath();c.ellipse(x,940,145,42,0,0,Math.PI*2);c.fill();
    c.fillStyle="#82917b";for(let i=0;i<9;i++){const a=i*Math.PI*2/9;c.beginPath();c.ellipse(x+Math.cos(a)*76,900+Math.sin(a)*28,17,58,a,0,Math.PI*2);c.fill();}
    c.fillStyle="#6a5240";c.fillRect(x-105,950,210,28);c.fillStyle="#9a795a";c.fillRect(x-95,977,12,36);c.fillRect(x+83,977,12,36);
  }
  c.fillStyle="rgba(255,255,255,.75)";c.fillRect(1140,760,120,5);
}
const mallView = new URLSearchParams(window.location.search).get("view") === "mall";
const entranceToggle = document.querySelector("#entrance-toggle");
if (mallView) {
  drawMallInterior();
  entranceCanvas.style.display = "block";
  canvas.style.display = "none";
  entranceToggle.textContent = "TOWN";
  document.querySelector(".room-title span").textContent = "SHOPPING MALL";
  document.querySelector(".room-title p").textContent = "GLASS ATRIUM & BOUTIQUES";
  document.querySelector(".room-tone").style.display = "none";
}
entranceToggle.addEventListener("click", () => {
  window.location.href = mallView ? "./customize.html" : "./entrance.html";
});

function makeMarbleTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const context = canvas.getContext("2d");
  context.fillStyle = "#f7f6f2";
  context.fillRect(0, 0, 512, 512);
  context.lineCap = "round";
  for (let i = 0; i < 18; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    context.beginPath();
    context.moveTo(x - 180, y - 90);
    context.bezierCurveTo(x - 65, y - 150, x + 70, y + 80, x + 210, y + 25);
    context.strokeStyle = i % 3 === 0 ? "rgba(166,166,160,0.20)" : "rgba(190,188,180,0.12)";
    context.lineWidth = i % 4 === 0 ? 2 : 1;
    context.stroke();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3, 2);
  return texture;
}
const materials = {
  wall: new THREE.MeshStandardMaterial({ color: "#fffefa", roughness: 0.86 }),
  marble: new THREE.MeshStandardMaterial({ color: "#fffefa", map: makeMarbleTexture(), roughness: 0.28 }),
  wood: new THREE.MeshStandardMaterial({ color: "#654c3c", roughness: 0.55 }),
  fabric: new THREE.MeshStandardMaterial({ color: "#f8f7f3", roughness: 0.92 }),
  cushion: new THREE.MeshStandardMaterial({ color: "#dedbd4", roughness: 0.94 }),
  brass: new THREE.MeshStandardMaterial({ color: "#b79b70", roughness: 0.25, metalness: 0.72 }),
  chrome: new THREE.MeshStandardMaterial({ color: "#c5c9c8", roughness: 0.16, metalness: 0.82 }),
  dark: new THREE.MeshStandardMaterial({ color: "#282c30", roughness: 0.38 }),
  glass: new THREE.MeshPhysicalMaterial({ color: "#dceff3", roughness: 0.08, metalness: 0.06, transparent: true, opacity: 0.14, depthWrite: false, side: THREE.DoubleSide }),
};
const floor = new THREE.Mesh(new THREE.PlaneGeometry(20, 16), materials.marble);
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
room.add(floor);

function addFrame(width, height, x, z, rotationY = 0) {
  const frame = new THREE.Group();
  frame.position.set(x, 0, z);
  frame.rotation.y = rotationY;
  for (const y of [0.06, height - 0.06]) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(width, 0.075, 0.09), materials.brass);
    bar.position.y = y;
    frame.add(bar);
  }
  const divisions = Math.floor(width / 3.4);
  for (let i = 0; i <= divisions; i++) {
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.045, height, 0.07), materials.brass);
    mullion.position.set(-width / 2 + (width * i) / divisions, height / 2, 0);
    frame.add(mullion);
  }
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(width, height - 0.14), materials.glass);
  glass.position.y = height / 2;
  glass.renderOrder = 2;
  frame.add(glass);
  room.add(frame);
}
// Thin, pale glass wraps all four walls for an uninterrupted 360-degree view.
addFrame(20, 7.8, 0, -8);
addFrame(20, 7.8, 0, 8, Math.PI);
addFrame(16, 7.8, -10, 0, Math.PI / 2);
addFrame(16, 7.8, 10, 0, -Math.PI / 2);
const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(20, 16), materials.wall);
ceiling.rotation.x = Math.PI / 2;
ceiling.position.y = 7.8;
room.add(ceiling);

// A carefully layered harbor panorama, painted at high resolution and placed
// just beyond the main window: the night sky, Rokko mountains, Kobe skyline,
// Port Tower, waterfront and their reflections all share one coherent horizon.
function makeHarborPanorama() {
  const art = document.createElement("canvas");
  art.width = 2400;
  art.height = 1200;
  const ctx = art.getContext("2d");
  const sky = ctx.createLinearGradient(0, 0, 0, 850);
  sky.addColorStop(0, "#06143c"); sky.addColorStop(0.54, "#092961"); sky.addColorStop(1, "#1764a0");
  ctx.fillStyle = sky; ctx.fillRect(0, 0, 2400, 1200);
  // Soft cobalt glow and long, wispy clouds above the harbor.
  const glow = ctx.createRadialGradient(760, 500, 10, 760, 500, 620);
  glow.addColorStop(0, "rgba(46,119,255,.31)"); glow.addColorStop(1, "rgba(26,87,210,0)");
  ctx.fillStyle = glow; ctx.fillRect(0, 0, 1500, 900);
  for (let i = 0; i < 15; i++) {
    const y = 270 + i * 32;
    ctx.beginPath(); ctx.moveTo(0, y + Math.sin(i) * 18);
    ctx.bezierCurveTo(500, y - 60, 900, y + 58, 1430, y - 18);
    ctx.bezierCurveTo(1800, y - 68, 2100, y + 20, 2400, y - 25);
    ctx.strokeStyle = `rgba(47,112,214,${0.025 + (i % 4) * 0.009})`; ctx.lineWidth = 32 + (i % 3) * 15; ctx.stroke();
  }
  // The Rokko range sits low and dark behind the buildings.
  ctx.beginPath(); ctx.moveTo(0, 755); ctx.lineTo(0, 610); ctx.lineTo(180, 560); ctx.lineTo(340, 595); ctx.lineTo(510, 520); ctx.lineTo(700, 572); ctx.lineTo(900, 500); ctx.lineTo(1080, 565); ctx.lineTo(1270, 510); ctx.lineTo(1450, 572); ctx.lineTo(1650, 495); ctx.lineTo(1820, 554); ctx.lineTo(2020, 505); ctx.lineTo(2200, 560); ctx.lineTo(2400, 515); ctx.lineTo(2400, 790); ctx.closePath();
  const mountain = ctx.createLinearGradient(0, 500, 0, 790); mountain.addColorStop(0, "#102b51"); mountain.addColorStop(1, "#07162f"); ctx.fillStyle = mountain; ctx.fill();
  // Sea, with a faint blue band at the distant shore.
  const water = ctx.createLinearGradient(0, 790, 0, 1200); water.addColorStop(0, "#07518a"); water.addColorStop(.24, "#063b70"); water.addColorStop(1, "#041b43"); ctx.fillStyle = water; ctx.fillRect(0, 790, 2400, 410);
  ctx.fillStyle = "rgba(95,204,255,.58)"; ctx.fillRect(0, 785, 2400, 5);

  // Buildings are individually varied, with fine window grids and rooftop detail.
  const buildings = [
    [35,560,108,225],[165,510,138,275],[320,600,95,185],[430,535,150,250],
    [600,570,124,215],[742,480,142,305],[900,555,116,230],[1030,520,158,265],
    [1205,590,104,195],[1325,505,142,280],[1485,565,104,220],[1605,490,138,295],
    [1770,555,118,230],[1910,520,150,265],[2088,585,108,200],[2220,540,145,245]
  ];
  buildings.forEach(([x, y, w, h], bi) => {
    const palette = ["#183451", "#203a55", "#29435a", "#152f4d", "#30495b"];
    ctx.fillStyle = palette[bi % palette.length]; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = "rgba(131,190,223,.42)"; ctx.fillRect(x + 5, y + 5, w - 10, 3);
    if (bi % 3 === 1) { ctx.fillStyle = "#263d51"; ctx.fillRect(x + w * .43, y - 20, 4, 20); }
    const cols = Math.max(4, Math.floor(w / 15)); const rows = Math.floor(h / 17);
    for (let row = 0; row < rows; row++) for (let col = 0; col < cols; col++) {
      const lit = ((row * 7 + col * 11 + bi * 13) % 9) < 5;
      ctx.fillStyle = lit ? (row % 3 === 0 ? "rgba(255,214,145,.92)" : "rgba(165,222,255,.8)") : "rgba(9,25,46,.8)";
      ctx.fillRect(x + 8 + col * ((w - 16) / cols), y + 13 + row * 16, Math.max(3, (w - 25) / cols * .55), 5);
    }
    ctx.fillStyle = "rgba(170,225,255,.26)"; ctx.fillRect(x + w * .12, y, 2, h);
  });

  // Kobe Port Tower: its red lattice narrows in the middle and opens at both ends.
  const towerX = 1840, baseY = 800, topY = 505;
  ctx.save(); ctx.shadowColor = "#ff3150"; ctx.shadowBlur = 24;
  ctx.fillStyle = "#f32f4b"; ctx.beginPath();
  ctx.moveTo(towerX - 43, baseY); ctx.lineTo(towerX - 13, 670); ctx.lineTo(towerX - 20, 610); ctx.lineTo(towerX - 31, topY);
  ctx.lineTo(towerX + 31, topY); ctx.lineTo(towerX + 20, 610); ctx.lineTo(towerX + 13, 670); ctx.lineTo(towerX + 43, baseY); ctx.closePath(); ctx.fill(); ctx.restore();
  ctx.fillStyle = "#f4d7c2"; ctx.fillRect(towerX - 33, 548, 66, 28);
  ctx.fillStyle = "#fff0c9"; ctx.fillRect(towerX - 28, 553, 56, 4); ctx.fillRect(towerX - 28, 566, 56, 4);
  ctx.strokeStyle = "rgba(255,227,211,.85)"; ctx.lineWidth = 3;
  for (let i = 0; i < 5; i++) { const y = 600 + i * 34; ctx.beginPath(); ctx.moveTo(towerX - 20 + i * 2, y); ctx.lineTo(towerX + 20 - i * 2, y + 34); ctx.moveTo(towerX + 20 - i * 2, y); ctx.lineTo(towerX - 20 + i * 2, y + 34); ctx.stroke(); }
  ctx.fillStyle = "#e52d47"; ctx.fillRect(towerX - 58, 795, 116, 13);
  // Illuminated waterfront promenade and a low, graceful roofline.
  ctx.fillStyle = "#142b43"; ctx.beginPath(); ctx.moveTo(1920, 795); ctx.lineTo(1980, 700); ctx.lineTo(2090, 700); ctx.lineTo(2170, 795); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#fff1cb"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(1970, 744); ctx.lineTo(2088, 744); ctx.lineTo(2144, 792); ctx.stroke();
  ctx.fillStyle = "#244c63"; ctx.fillRect(0, 805, 2400, 22);
  for (let i = 0; i < 68; i++) { const x = i * 37; ctx.fillStyle = i % 4 ? "#ffd994" : "#bdeeff"; ctx.fillRect(x, 806 + (i % 3) * 4, 13, 3); }

  // Fine reflections break up the dark water; the tower's red reflection anchors the view.
  for (let i = 0; i < 160; i++) {
    const x = (i * 149) % 2400, y = 842 + ((i * 67) % 340), len = 8 + ((i * 17) % 54);
    ctx.fillStyle = i % 5 === 0 ? "rgba(123,218,255,.32)" : "rgba(93,167,220,.17)";
    ctx.fillRect(x, y, len, 1 + (i % 2));
  }
  const redReflection = ctx.createLinearGradient(0, 800, 0, 1110); redReflection.addColorStop(0, "rgba(255,47,76,.65)"); redReflection.addColorStop(1, "rgba(255,47,76,0)");
  ctx.fillStyle = redReflection; ctx.beginPath(); ctx.moveTo(towerX - 22, 805); ctx.lineTo(towerX + 22, 805); ctx.lineTo(towerX + 76, 1110); ctx.lineTo(towerX - 73, 1110); ctx.closePath(); ctx.fill();

  // Two overlapping fireworks with fine, curved trails and bright cores.
  function firework(cx, cy, radius, seed) {
    ctx.save(); ctx.globalCompositeOperation = "lighter";
    const colors = ["#b8f4ff", "#e4d8ff", "#fff2d2", "#8dbdff"];
    for (let ray = 0; ray < 185; ray++) {
      const angle = (ray / 185) * Math.PI * 2 + seed;
      const reach = radius * (.54 + ((ray * 37 + seed * 91) % 47) / 100);
      const bend = ((ray % 7) - 3) * .008;
      const ex = cx + Math.cos(angle) * reach, ey = cy + Math.sin(angle) * reach * .78 + reach * reach * bend / radius;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.quadraticCurveTo(cx + Math.cos(angle) * reach * .62 - 8, cy + Math.sin(angle) * reach * .48, ex, ey);
      ctx.strokeStyle = colors[ray % colors.length]; ctx.globalAlpha = .38 + (ray % 5) * .1; ctx.lineWidth = ray % 11 === 0 ? 2.3 : 1.15; ctx.stroke();
      ctx.beginPath(); ctx.arc(ex, ey, ray % 9 === 0 ? 2.2 : 1.2, 0, Math.PI * 2); ctx.fillStyle = "#fff"; ctx.globalAlpha = .9; ctx.fill();
    }
    const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius * .35); core.addColorStop(0, "rgba(255,255,255,.95)"); core.addColorStop(.12, "rgba(190,227,255,.55)"); core.addColorStop(1, "rgba(70,130,255,0)");
    ctx.globalAlpha = 1; ctx.fillStyle = core; ctx.beginPath(); ctx.arc(cx, cy, radius * .35, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }
  firework(690, 310, 230, 1.7); firework(880, 385, 150, 3.1); firework(505, 410, 105, .4);
  const texture = new THREE.CanvasTexture(art); texture.colorSpace = THREE.SRGBColorSpace; texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return texture;
}
const harbor = new THREE.Mesh(
  new THREE.SphereGeometry(3000, 96, 48),
  new THREE.MeshBasicMaterial({ map: createHarborPanoramaTexture(THREE, renderer.capabilities.getMaxAnisotropy()), side: THREE.BackSide, fog: false, depthWrite: false }),
);
harbor.renderOrder = -100;
harbor.frustumCulled = false;
scene.add(harbor);
function box(width, height, depth, material, x, y, z, parent = room) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), material);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

// Light, open kitchen with walnut fronts and a marble counter.
box(5.1, 1.1, 1.55, materials.wood, -5.8, 0.55, -4.2);
box(5.35, 0.16, 1.76, materials.marble, -5.8, 1.18, -4.2);
box(1.45, 0.12, 0.9, materials.chrome, -6.6, 1.31, -4.2);
box(0.62, 0.68, 0.07, materials.dark, -4.15, 0.64, -4.17);
for (const x of [-7.15, -5.8, -4.45]) box(0.06, 0.56, 0.08, materials.brass, x, 0.67, -3.39);
for (const x of [-7.2, -5.8, -4.4]) {
  const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.12, 24), materials.fabric);
  seat.position.set(x, 0.65, -2.85);
  room.add(seat);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.07, 0.58, 12), materials.brass);
  stem.position.set(x, 0.34, -2.85);
  room.add(stem);
}

// Central dining table, six light chairs and generous open floor space.
box(4.7, 0.16, 1.9, materials.wood, -0.5, 1.45, 0.2);
for (const x of [-2.2, 1.2]) for (const z of [-0.45, 0.85]) box(0.12, 1.38, 0.12, materials.brass, x, 0.72, z);
for (const [x, z, rotation] of [[-3.35, 0.2, Math.PI / 2], [-3.35, 1.3, Math.PI / 2], [2.35, 0.2, -Math.PI / 2], [2.35, 1.3, -Math.PI / 2], [-0.5, -1.25, 0], [-0.5, 1.65, Math.PI]]) {
  const chair = new THREE.Group();
  box(0.72, 0.16, 0.72, materials.fabric, 0, 0.56, 0, chair);
  box(0.72, 0.82, 0.12, materials.fabric, 0, 1.0, -0.3, chair);
  for (const legX of [-0.25, 0.25]) for (const legZ of [-0.24, 0.24]) box(0.055, 0.53, 0.055, materials.brass, legX, 0.27, legZ, chair);
  chair.position.set(x, 0, z);
  chair.rotation.y = rotation;
  room.add(chair);
}

// Oversized ivory modular sofa with deep seats, broad arms and full cushions.
box(8.4, 0.72, 1.85, materials.fabric, 3.8, 0.48, -4.55);
box(8.4, 1.45, 0.42, materials.fabric, 3.8, 1.3, -5.35);
box(0.5, 1.05, 2.0, materials.fabric, -0.4, 0.66, -4.62);
box(0.5, 1.05, 2.0, materials.fabric, 8.0, 0.66, -4.62);
for (const x of [0.65, 2.2, 3.8, 5.4, 6.95]) {
  box(1.48, 0.26, 1.48, materials.cushion, x, 0.89, -4.58);
  box(1.42, 0.92, 0.22, materials.cushion, x, 1.48, -5.08);
}
box(1.45, 0.14, 1.0, materials.marble, 8.55, 0.72, -3.45);

// A 300-inch 16:9 cinema screen faces the sofa across the lounge.
function makeTelevisionTexture() {
  const art = document.createElement("canvas");
  art.width = 1600;
  art.height = 900;
  const ctx = art.getContext("2d");
  const texture = new THREE.CanvasTexture(art);
  texture.colorSpace = THREE.SRGBColorSpace;
  const photo = new Image();
  photo.src = new URL("./assets/ragdoll.jpg", import.meta.url).href;
  const drawPhoto = () => {
    const scaleCover = Math.max(1600 / photo.width, 900 / photo.height);
    const bgW = photo.width * scaleCover, bgH = photo.height * scaleCover;
    ctx.save();
    ctx.filter = "blur(34px) brightness(.72)";
    ctx.drawImage(photo, (1600 - bgW) / 2, (900 - bgH) / 2, bgW, bgH);
    ctx.restore();
    const scaleContain = Math.min(1600 / photo.width, 900 / photo.height);
    const imageW = photo.width * scaleContain, imageH = photo.height * scaleContain;
    ctx.drawImage(photo, (1600 - imageW) / 2, (900 - imageH) / 2, imageW, imageH);
    texture.needsUpdate = true;
  };
  photo.onload = drawPhoto;
  if (photo.complete && photo.naturalWidth) drawPhoto();
  return texture;
}
const televisionX = 3.8;
// Wall mounted on the far side of the room, facing the lounge sofa.
const televisionZ = 7.91;
const televisionTexture = makeTelevisionTexture();
const televisionFrame = new THREE.MeshStandardMaterial({ color: "#171a20", roughness: 0.24, metalness: 0.42 });
const television = new THREE.Mesh(new THREE.BoxGeometry(6.84, 4.0, 0.12), televisionFrame);
television.position.set(televisionX, 2.72, televisionZ);
television.castShadow = true;
room.add(television);
const televisionScreen = new THREE.Mesh(
  new THREE.PlaneGeometry(6.64, 3.74),
  new THREE.MeshBasicMaterial({ map: televisionTexture, toneMapped: false }),
);
televisionScreen.rotation.y = Math.PI;
televisionScreen.position.set(televisionX, 2.72, televisionZ - 0.064);
room.add(televisionScreen);
const televisionMount = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.72, 0.045), materials.dark);
televisionMount.position.set(televisionX, 2.72, televisionZ + 0.075);
room.add(televisionMount);

for (const [x, z] of [[-8.1, 5.8]]) {
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.34, 0.72, 20), materials.brass);
  pot.position.set(x, 0.36, z);
  room.add(pot);
  for (let i = 0; i < 7; i++) {
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.36, 12, 10), new THREE.MeshStandardMaterial({ color: i % 2 ? "#788d72" : "#91a886", roughness: 0.86 }));
    const angle = (i / 7) * Math.PI * 2;
    leaf.position.set(x + Math.cos(angle) * 0.32, 1.1 + (i % 3) * 0.22, z + Math.sin(angle) * 0.32);
    leaf.scale.set(0.62, 1.45, 0.62);
    room.add(leaf);
  }
}

// Ornate ivory dressing table and matching stool in the back-right corner beside the TV.
const dresserIvory = new THREE.MeshStandardMaterial({ color: "#f2eee5", roughness: 0.48 });
const dresserDetail = new THREE.MeshStandardMaterial({ color: "#c1a879", roughness: 0.32, metalness: 0.58 });
const dresserX = 8.65;
const dresserZ = 7.55;
box(2.45, 0.16, 0.78, dresserIvory, dresserX, 1.12, dresserZ);
box(2.28, 0.7, 0.62, dresserIvory, dresserX, 0.68, dresserZ + 0.03);
// Centered knee space, with two small drawer stacks on either side.
box(0.72, 0.62, 0.64, materials.wall, dresserX, 0.57, dresserZ + 0.035);
for (const side of [-1, 1]) {
  const stackX = dresserX + side * 0.79;
  for (const y of [0.48, 0.88]) {
    box(0.68, 0.31, 0.045, dresserIvory, stackX, y, dresserZ - 0.3);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 10), dresserDetail);
    knob.position.set(stackX, y, dresserZ - 0.34);
    room.add(knob);
  }
  for (const legX of [stackX - 0.22, stackX + 0.22]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.085, 0.72, 12), dresserIvory);
    leg.position.set(legX, 0.37, dresserZ + 0.13);
    leg.castShadow = true;
    room.add(leg);
  }
}
// Small raised mirror with a softly arched crown and fine gold trim.
box(1.42, 0.07, 0.08, dresserDetail, dresserX, 2.17, dresserZ + 0.28);
box(1.32, 0.92, 0.075, dresserDetail, dresserX, 2.62, dresserZ + 0.28);
const mirror = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.79), new THREE.MeshPhysicalMaterial({ color: "#e6edf0", metalness: 0.72, roughness: 0.12, side: THREE.DoubleSide }));
mirror.position.set(dresserX, 2.59, dresserZ + 0.235);
mirror.rotation.y = Math.PI;
room.add(mirror);
const mirrorCrown = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.045, 8, 24, Math.PI), dresserDetail);
mirrorCrown.position.set(dresserX, 3.07, dresserZ + 0.28);
room.add(mirrorCrown);
// Matching upholstered stool in front of the dressing table.
box(1.0, 0.18, 0.62, dresserIvory, dresserX, 0.63, dresserZ - 0.72);
box(0.88, 0.2, 0.52, materials.cushion, dresserX, 0.82, dresserZ - 0.72);
for (const sx of [-0.34, 0.34]) for (const sz of [-0.18, 0.18]) {
  const stoolLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.075, 0.58, 10), dresserIvory);
  stoolLeg.position.set(dresserX + sx, 0.31, dresserZ - 0.72 + sz);
  stoolLeg.rotation.z = sx * -0.18;
  stoolLeg.castShadow = true;
  room.add(stoolLeg);
}

// A quiet guest in an ivory bathrobe strolls through the room with a glass
// of red wine held carefully in the left hand.
const roomGuest = new THREE.Group();
const robe = new THREE.MeshStandardMaterial({ color: "#d8d0c4", roughness: .94 });
const robeEdge = new THREE.MeshStandardMaterial({ color: "#f0e9dc", roughness: .9 });
const robeBelt = new THREE.MeshStandardMaterial({ color: "#a99b88", roughness: .92 });
const skin = new THREE.MeshStandardMaterial({ color: "#d6ae91", roughness: .88 });
const hair = new THREE.MeshStandardMaterial({ color: "#51443d", roughness: .9 });
const slipper = new THREE.MeshStandardMaterial({ color: "#8e8273", roughness: .9 });
function guestSegment(radius, start, end, material) {
  const a = new THREE.Vector3(...start), b = new THREE.Vector3(...end), direction = b.clone().sub(a);
  const segment = new THREE.Mesh(new THREE.CylinderGeometry(radius * .82, radius, direction.length(), 10), material);
  segment.position.copy(a.add(b).multiplyScalar(.5));
  segment.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
  segment.castShadow = true; roomGuest.add(segment); return segment;
}
const robeSkirt = new THREE.Mesh(new THREE.CylinderGeometry(.38, .53, .76, 12), robe);
robeSkirt.position.y = .58; robeSkirt.castShadow = true; roomGuest.add(robeSkirt);
const robeTorso = new THREE.Mesh(new THREE.CapsuleGeometry(.29, .52, 5, 12), robe);
robeTorso.position.y = 1.18; robeTorso.castShadow = true; roomGuest.add(robeTorso);
const robeBeltMesh = new THREE.Mesh(new THREE.BoxGeometry(.69, .085, .39), robeBelt);
robeBeltMesh.position.set(0, .9, .015); roomGuest.add(robeBeltMesh);
for (const side of [-1, 1]) {
  const lapel = new THREE.Mesh(new THREE.BoxGeometry(.18, .66, .055), robeEdge);
  lapel.position.set(side * .13, 1.38, .235); lapel.rotation.z = side * -.34; roomGuest.add(lapel);
  const cuff = new THREE.Mesh(new THREE.CylinderGeometry(.105, .12, .13, 10), robeEdge);
  cuff.position.set(side * .46, 1.09, .12); cuff.rotation.z = side * -.45; roomGuest.add(cuff);
}
const neck = new THREE.Mesh(new THREE.CylinderGeometry(.095, .1, .16, 12), skin); neck.position.y = 1.62; roomGuest.add(neck);
const face = new THREE.Mesh(new THREE.SphereGeometry(.19, 18, 14), skin); face.position.set(0, 1.82, .035); face.scale.set(.88, 1.06, .9); roomGuest.add(face);
const hairCap = new THREE.Mesh(new THREE.SphereGeometry(.196, 18, 12, 0, Math.PI * 2, 0, Math.PI * .55), hair);
hairCap.position.set(0, 1.88, .025); roomGuest.add(hairCap);
// Arms are softly bent; the left forearm stays level to steady the wine glass.
guestSegment(.145, [.25, 1.45, 0], [.43, 1.27, .08], robe);
guestSegment(.12, [.43, 1.27, .08], [.5, 1.1, .18], robe);
guestSegment(.145, [-.25, 1.45, 0], [-.42, 1.29, .06], robe);
const guestRightArm = guestSegment(.12, [-.42, 1.29, .06], [-.5, 1.13, .13], robe);
const guestLeftHand = new THREE.Mesh(new THREE.SphereGeometry(.09, 12, 10), skin);
guestLeftHand.position.set(.5, 1.08, .2); roomGuest.add(guestLeftHand);
const glassware = new THREE.Group();
const clearGlass = new THREE.MeshPhysicalMaterial({ color: "#f7fbfa", roughness: .08, metalness: .04, transparent: true, opacity: .48, transmission: .28, thickness: .18 });
const redWine = new THREE.MeshPhysicalMaterial({ color: "#6e1224", roughness: .18, transparent: true, opacity: .92 });
const gobletBowl = new THREE.Mesh(new THREE.SphereGeometry(.16, 18, 14, 0, Math.PI * 2, 0, Math.PI * .65), clearGlass);
gobletBowl.position.y = .29; gobletBowl.scale.y = .86; glassware.add(gobletBowl);
const wineSurface = new THREE.Mesh(new THREE.SphereGeometry(.127, 16, 10, 0, Math.PI * 2, 0, Math.PI * .62), redWine);
wineSurface.position.set(0, .315, .005); wineSurface.scale.y = .62; glassware.add(wineSurface);
const gobletStem = new THREE.Mesh(new THREE.CylinderGeometry(.018, .018, .2, 10), clearGlass); gobletStem.position.y = .12; glassware.add(gobletStem);
const gobletFoot = new THREE.Mesh(new THREE.CylinderGeometry(.09, .105, .025, 16), clearGlass); gobletFoot.position.y = .015; glassware.add(gobletFoot);
glassware.position.set(.5, 1.08, .2); roomGuest.add(glassware);
const guestLeftLeg = guestSegment(.09, [.16, .43, 0], [.17, .12, .025], robe);
const guestLeftSlipper = new THREE.Mesh(new THREE.BoxGeometry(.21, .11, .34), slipper);
guestLeftSlipper.position.set(.17, .09, .12); roomGuest.add(guestLeftSlipper);
const guestRightLeg = guestSegment(.09, [-.16, .43, 0], [-.17, .12, .025], robe);
const guestRightSlipper = new THREE.Mesh(new THREE.BoxGeometry(.21, .11, .34), slipper);
guestRightSlipper.position.set(-.17, .09, .12); roomGuest.add(guestRightSlipper);
roomGuest.position.set(-4.4, 0, 2.5);
roomGuest.rotation.y = 0;
room.add(roomGuest);

const chandelier = new THREE.Group();
const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.1, 12), materials.brass);
stem.position.y = 6.9;
chandelier.add(stem);
for (let level = 0; level < 4; level++) {
  const radius = 1.35 - level * 0.22;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.045, 10, 48), materials.brass);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 6.25 - level * 0.46;
  chandelier.add(ring);
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2;
    const crystal = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.44, 8), new THREE.MeshPhysicalMaterial({ color: "#fffefa", roughness: 0.12, transmission: 0.18, thickness: 0.4 }));
    crystal.position.set(Math.cos(angle) * radius, ring.position.y - 0.18, Math.sin(angle) * radius);
    chandelier.add(crystal);
  }
}
chandelier.position.set(-0.5, 0, 0.2);
room.add(chandelier);
const sun = new THREE.DirectionalLight("#fff4dd", 2.6);
sun.position.set(-5, 9, 5);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
scene.add(sun);
const hemisphere = new THREE.HemisphereLight("#f5fbff", "#817b72", 1.4);
scene.add(hemisphere);
const roomTone = {
  day: { background: "#eaf3f5", fog: "#eaf3f5", sun: 2.6, hemisphere: 1.4, lightOpacity: 0.48 },
  night: { background: "#102338", fog: "#102338", sun: 0.34, hemisphere: 0.48, lightOpacity: 1 },
};
function applyRoomTone(name) {
  const tone = roomTone[name] || roomTone.day;
  scene.background.set(tone.background);
  scene.fog.color.set(tone.fog);
  sun.intensity = tone.sun;
  hemisphere.intensity = tone.hemisphere;
  materials.glass.opacity = name === "night" ? 0.18 : 0.12;
  cityLights.forEach((light) => { light.material.opacity = tone.lightOpacity; });
  document.documentElement.dataset.roomTone = name;
  document.querySelectorAll(".room-tone-button").forEach((button) => button.classList.toggle("active", button.dataset.roomTone === name));
}
document.querySelectorAll(".room-tone-button").forEach((button) => button.addEventListener("click", () => applyRoomTone(button.dataset.roomTone)));
applyRoomTone("night");
function resize() {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
}
window.addEventListener("resize", resize);
window.addEventListener("resize", () => { if (mallView) drawMallInterior(); });
resize();
function animate() {
  const guestStep = performance.now() * .001 * .22;
  const walkingDirection = Math.cos(guestStep);
  roomGuest.position.z = 2.5 + Math.sin(guestStep) * 1.5;
  roomGuest.rotation.y = walkingDirection >= 0 ? 0 : Math.PI;
  guestLeftLeg.rotation.x = Math.sin(guestStep * 7) * .16;
  guestRightLeg.rotation.x = -Math.sin(guestStep * 7) * .16;
  guestRightArm.rotation.x = Math.sin(guestStep * 7 + Math.PI) * .07;
  controls.update();
  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}
animate();
