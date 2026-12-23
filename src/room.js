import {catTower} from "./cat-tower.js";
import {createRagdoll} from "./ragdoll.js";
﻿import {dining} from "./dining.js";
import {RoundedBoxGeometry} from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import {windowViews} from "./window-views.js";
import {createChandelier} from "./chandelier.js";
import { penthouse } from "./penthouse.js";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { createHarborPanoramaTexture } from "./harbor-panorama.js";

const canvas = document.querySelector("#room-canvas");
const scene = new THREE.Scene();
scene.background = new THREE.Color("#061b48");
scene.fog = new THREE.Fog("#061b48", 10000, 100000);
const camera = new THREE.PerspectiveCamera(72, innerWidth / innerHeight, 1, 115000);
camera.position.set(-145, 392, 928);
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
controls.maxDistance = 14000;
controls.minPolarAngle = 0.42;
controls.maxPolarAngle = Math.PI / 2 - 0.035;
controls.target.set(42, 280, 25);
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
if (mallView) {
  drawMallInterior();
  entranceCanvas.style.display = "block";
  canvas.style.display = "none";
  document.querySelector(".room-title span").textContent = "SHOPPING MALL";
  document.querySelector(".room-title p").textContent = "GLASS ATRIUM & BOUTIQUES";
  document.querySelector(".room-tone").style.display = "none";
}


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
const floor = new THREE.Mesh(new THREE.PlaneGeometry(25, 20), materials.marble);
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
room.add(floor);

function addFrame(width, height, x, z, rotationY = 0) {
  const frame = new THREE.Group();
  frame.position.set(x, 0, z);
  frame.rotation.y = rotationY;
  for (const y of [0.06, height - 0.06]) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(width, 0.075, 0.09), materials.dark);
    bar.position.y = y;
    frame.add(bar);
  }
  const divisions = Math.floor(width / 3.4);
  for (let i = 0; i <= divisions; i++) {
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.045, height, 0.07), materials.dark);
    mullion.position.set(-width / 2 + (width * i) / divisions, height / 2, 0);
    frame.add(mullion);
  }
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(width, height - 0.14), materials.glass);
  glass.position.y = height / 2;
  glass.renderOrder = 2;
  frame.add(glass);
  room.add(frame);
}
// The headboard wall replaces the rear glazing.
addFrame(25, 7.8, 0, 10, Math.PI);
addFrame(20, 7.8, -12.5, 0, Math.PI / 2);
addFrame(20, 7.8, 12.5, 0, -Math.PI / 2);
const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(25, 20), materials.wall);
ceiling.rotation.x = Math.PI / 2;
ceiling.position.y = 7.8;
room.add(ceiling);

const harbor = new THREE.Mesh(
  new THREE.SphereGeometry(96000, 96, 48),
  new THREE.MeshBasicMaterial({ map: createHarborPanoramaTexture(THREE, renderer.capabilities.getMaxAnisotropy(), "night", false), side: THREE.BackSide, fog: false, depthWrite: false }),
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

const {setLighting,updateTown,liftTarget} = penthouse(room,box,materials,floor);
const updateCottage=dining(room,materials.marble,camera,canvas);
const tower=catTower(room);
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
const televisionX = 5.1;
// Wall mounted on the far side of the room, facing the lounge sofa.
const televisionZ = 9.91;
const televisionTexture = makeTelevisionTexture();
const televisionFrame = new THREE.MeshStandardMaterial({ color: "#fffaf4", roughness: .35, metalness: .06, emissive: "#776d68" });
const television = new THREE.Mesh(new RoundedBoxGeometry(7.09,4.2,.12,4,.06), televisionFrame);
television.position.set(televisionX, 2.72, televisionZ);
television.castShadow = true;
room.add(television);
const champagne=new THREE.MeshStandardMaterial({color:0xe1bf90,metalness:.32,roughness:.3,emissive:0x684934});
const blush=new THREE.MeshStandardMaterial({color:0xf0bfc8,emissive:0x604444});
function detail(shape,finish,x,y,z){
  const mesh=new THREE.Mesh(shape,finish);
  mesh.position.set(x,y,z);
  television.add(mesh);
  return mesh;
}
for(const side of [-1,1]){
  detail(new THREE.BoxGeometry(6.72,.032,.02),champagne,0,side*1.896,-.076);
  detail(new THREE.BoxGeometry(.032,3.82,.02),champagne,side*3.35,0,-.076);
  detail(new RoundedBoxGeometry(6.95,.065,.066,3,.03),televisionFrame,0,side*2.014,-.072);
  detail(new RoundedBoxGeometry(.065,4.05,.066,3,.03),televisionFrame,side*3.46,0,-.072);
  for(const end of [-1,1]){
    const x=side*3.45,y=end*2.01;
    for(let i=0;i<5;i++){
      const a=i*2*Math.PI/5;
      detail(new THREE.SphereGeometry(.055,12,8),televisionFrame,x+.065*Math.sin(a),y+.065*Math.cos(a),-.127);
    }
    detail(new THREE.SphereGeometry(.045,12,8),champagne,x,y,-.16);
  }
  const ribbon=detail(new THREE.TorusGeometry(.155,.033,10,36),blush,side*.226,2.135,-.115);
  ribbon.scale.x=1.48;
  ribbon.rotation.z=side*.32;
}
detail(new THREE.SphereGeometry(.103,20,12),champagne,0,2.085,-.15);
detail(new THREE.SphereGeometry(.076,20,12),televisionFrame,0,2.085,-.215);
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

for (const [x, z] of [[-11.54, -3.72]]) {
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
roomGuest.position.set(-10.9, 0, 2.5);
roomGuest.rotation.y = 0;
room.add(roomGuest);

const chandelier = createChandelier();
chandelier.position.set(-0.5, 0, 0.2);
room.add(chandelier);
const sun = new THREE.DirectionalLight("#fff4dd", 2.6);
sun.position.set(-5, 9, 5);
sun.castShadow = false;
sun.shadow.mapSize.set(1024, 1024);
scene.add(sun);
const hemisphere = new THREE.HemisphereLight("#f5fbff", "#817b72", 1.4);
scene.add(hemisphere);
const roomTone = {
  day: { background: "#eaf3f5", fog: "#eaf3f5", sun: 2.6, hemisphere: 1.4, lightOpacity: 0.48 },
  night: { background: "#102338", fog: "#102338", sun: 0.34, hemisphere: 1.18, lightOpacity: 1 },
};
function applyRoomTone(name) {
  const tone = roomTone[name] || roomTone.day;
  setLighting(name === "night");
  harbor.visible = name === "night";
  scene.background.set(tone.background);
  scene.fog.color.set(tone.fog);
  sun.intensity = tone.sun;
  hemisphere.intensity = tone.hemisphere;
  materials.glass.opacity = name === "night" ? 0.065 : 0.045;
  cityLights.forEach((light) => { light.material.opacity = tone.lightOpacity; });
  document.documentElement.dataset.roomTone = name;
  document.querySelectorAll(".room-tone-button").forEach((button) => button.classList.toggle("active", button.dataset.roomTone === name));
}
document.querySelectorAll(".room-tone-button").forEach((button) => button.addEventListener("click", () => applyRoomTone(button.dataset.roomTone)));
applyRoomTone("night");
const ragdoll=mallView?null:createRagdoll(room,tower);
const followCat=!mallView && windowViews(camera,controls,canvas,room.getObjectByName("VanityMirror"),liftTarget,ragdoll,tower);
function resize() {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
}
window.addEventListener("resize", resize);
window.addEventListener("resize", () => { if (mallView) drawMallInterior(); });
resize();
const clock=new THREE.Clock();
function animate() {
  ragdoll?.update(Math.min(.08,clock.getDelta()));
  if(followCat)followCat();
  const guestStep = performance.now() * .001 * .22;
  const walkingDirection = Math.cos(guestStep);
  roomGuest.position.z = 2.5 + Math.sin(guestStep) * 1.5;
  roomGuest.rotation.y = walkingDirection >= 0 ? 0 : Math.PI;
  guestLeftLeg.rotation.x = Math.sin(guestStep * 7) * .16;
  guestRightLeg.rotation.x = -Math.sin(guestStep * 7) * .16;
  guestRightArm.rotation.x = Math.sin(guestStep * 7 + Math.PI) * .07;

  updateTown(performance.now() / 1000);
  if (controls.enabled) controls.target.y = 280 - Math.max(0, controls.getDistance() - 1600) * .31;
  if (controls.enabled) controls.update();
  if(!mallView)updateCottage();
  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}
animate();




