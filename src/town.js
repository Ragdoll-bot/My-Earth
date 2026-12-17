import {addTraffic,moveTraffic,addPark,personProfiles,createPerson} from "./town-activities.js";
import {createMountain} from './mountain.js';
import { createPromenade } from './promenade.js';
import { mutedBuilding } from './town-palette.js';
import { addSkyline, addFacade, streets, downtown, placePark, residence } from './skyline.js';
import { townGreen } from './town-palette.js';
import { parkBridge } from './park-bridge.js';
import { createGarage } from './garage.js';
import { createMall } from './mall.js';
import { dropOff, estateRide } from './rides.js';
import { createManor } from './manor.js';
import { createCastle } from './castle.js';
import { createLimousine } from './limousine.js';
import { createOutskirts, createEdgeBlur } from './outskirts.js';
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";


const canvas = document.querySelector("#earth-canvas");
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(42, innerWidth / innerHeight, 0.1, 660);
camera.position.set(-4.7, 33, 18);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.setClearColor(0x000000, 1);

const skyCanvas = document.createElement("canvas");
skyCanvas.width = 4;
skyCanvas.height = 1024;
const skyContext = skyCanvas.getContext("2d");
const skyTexture = new THREE.CanvasTexture(skyCanvas);
skyTexture.colorSpace = THREE.SRGBColorSpace;
scene.background = skyTexture;

function updateSkyGradient(stops) {
  const gradient = skyContext.createLinearGradient(0, 0, 0, skyCanvas.height);
  stops.forEach(([position, color]) => gradient.addColorStop(position, color));
  skyContext.fillStyle = gradient;
  skyContext.fillRect(0, 0, skyCanvas.width, skyCanvas.height);
  skyTexture.needsUpdate = true;
}

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.enablePan = false;
controls.minDistance = 5;
controls.maxDistance = 210;
controls.minPolarAngle = 0.45;
controls.maxPolarAngle = Math.PI / 2 + 0.18;
controls.target.set(-1.2, 27, 0);
controls.autoRotateSpeed = 0.55;

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let pointerStart = null;

canvas.addEventListener("pointerdown", (event) => {
  pointerStart = { x: event.clientX, y: event.clientY };
});

canvas.addEventListener("pointerup", (event) => {
  if (!pointerStart) return;
  const moved = Math.hypot(event.clientX - pointerStart.x, event.clientY - pointerStart.y);
  pointerStart = null;
  if (moved > 6 || riding || ascending) return;

  pointer.x = (event.clientX / innerWidth) * 2 - 1;
  pointer.y = -(event.clientY / innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hit = mansion.visible && raycaster.intersectObject(mansion, true)[0];
  const coasterHit = park.visible && raycaster.intersectObject(coaster,true)[0];
  const carouselHit = park.visible && raycaster.intersectObject(carousel.base,true)[0];
  const rideHit = carouselHit && (!coasterHit || carouselHit.distance < coasterHit.distance)
    ? carouselHit : coasterHit;
  const mallHit = raycaster.intersectObject(frontMall, true)[0];
  const liftHit=raycaster.intersectObjects([...mountain.stations,...mountain.cabins],true)[0];
  if(liftHit && liftHit.distance<Math.min(hit?.distance??Infinity,rideHit?.distance??Infinity,mallHit?.distance??Infinity)){
    if(!customizer.classList.contains("open"))boardLift();
    return;
  }
  if (rideHit && !customizer.classList.contains("open") &&
      rideHit.distance < Math.min(hit?.distance ?? Infinity, mallHit?.distance ?? Infinity)) {
    setRiding(true,rideHit===carouselHit ? carousel.riderEye : riderEye);
    return;
  }
  if (hit?.object.userData.isMansion) {
    window.location.href = "./entrance.html";
    return;
  }
  if (mallHit?.object.userData.isMall) {
    window.location.href = "./room.html?view=mall";
  }
});

const world = new THREE.Group();
world.position.x = -1.2;
world.renderOrder = 10;
scene.add(world);



const materials = {
  ground: new THREE.MeshStandardMaterial({ color: "#e7ece7", roughness: 0.92 }),
  road: new THREE.MeshStandardMaterial({ color: "#687478", roughness: 1 }),
  house: new THREE.MeshStandardMaterial({ color: "#f5f1e8", roughness: 0.82 }),
  roof: new THREE.MeshStandardMaterial({ color: "#697d78", roughness: 0.8 }),
  accent: new THREE.MeshStandardMaterial({ color: "#b89068", roughness: 0.72 }),
  castle: new THREE.MeshStandardMaterial({ color: "#f7f4f5", roughness: 0.78 }),
  park: new THREE.MeshStandardMaterial({ color: "#9a765e", roughness: 0.72 }),
  tree: new THREE.MeshStandardMaterial({ color: townGreen, roughness: 0.9 }),
  glass: new THREE.MeshStandardMaterial({ color: "#91b9bd", roughness: 0.18, metalness: 0.18 }),
  window: new THREE.MeshStandardMaterial({ color: "#ffe4b3", emissive: "#d9aa68", emissiveIntensity: 0.4, roughness: 0.8 }),
  asphalt: new THREE.MeshStandardMaterial({ color: "#444c4e", roughness: 1 }),
  parkPink: new THREE.MeshStandardMaterial({ color: "#e77e78", roughness: 0.58 }),
  parkBlue: new THREE.MeshStandardMaterial({ color: "#21b9d5", roughness: 0.56 }),
  parkYellow: new THREE.MeshStandardMaterial({ color: "#f2c66d", roughness: 0.58 }),
  parkGreen: new THREE.MeshStandardMaterial({ color: townGreen, roughness: 0.58 }),
  parkRed: new THREE.MeshStandardMaterial({ color: "#d96e66", roughness: 0.58 }),
  parkWhite: new THREE.MeshStandardMaterial({ color: "#fffdf7", roughness: 0.62 }),
  parkPurple: new THREE.MeshStandardMaterial({ color: "#9684ac", roughness: 0.58 }),
  mansionDark: new THREE.MeshStandardMaterial({ color: "#303b40", roughness: 0.3, metalness: 0.28 }),
  mansionGold: new THREE.MeshStandardMaterial({ color: "#c3a06d", roughness: 0.28, metalness: 0.64 }),
  mansionGlass: new THREE.MeshStandardMaterial({ color: "#708a8e", roughness: 0.12, metalness: 0.35 }),
};

const ground = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), materials.ground);
ground.rotation.x = Math.PI / 2;
ground.receiveShadow = true;
ground.material.side = THREE.DoubleSide;
ground.frustumCulled = false;
world.add(ground);
const outskirts = createOutskirts(ground);
world.add(outskirts);
const renderTown = createEdgeBlur(renderer,scene,camera,world);

function addRoad(x, z, width, depth) {
  const road = new THREE.Mesh(new THREE.PlaneGeometry(width, depth), materials.road);
  road.rotation.x = Math.PI / 2;
  road.material.side = THREE.DoubleSide;
  road.position.set(x, 0.012, z);
  road.receiveShadow = true;
  road.frustumCulled = false;
  world.add(road);
}

addRoad(0, 0, 4.6, 58);
addRoad(0, 0, 192, 10.8);
addRoad(-37, -9.9, 12, 9);
const manorDrive = new THREE.Mesh(new THREE.PlaneGeometry(12, 15.6), materials.asphalt);
manorDrive.rotation.x = -Math.PI/2;
manorDrive.position.set(28.35,.165,-13.2);
world.add(manorDrive);
addRoad(43.3, 18.8, 4.6, 48.2);
addRoad(-21, 38, 42, 4.6);
addRoad(0, 34.65, 4.6, 11.3);
addRoad(21.65, 40.6, 43.3, 4.6);

// Outer avenues and cross streets follow the gaps between the existing lots.
const laneDashes=[];
for(const [x1,z1,x2,z2] of streets){
  const dx=x2-x1, dz=z2-z1;
  addRoad((x1+x2)/2,(z1+z2)/2,dx+4.6,dz+4.6);
  for(let d=4;d<dx+dz-3;d+=4){
    const x=x1+(dx?d:0),z=z1+(dz?d:0);
    if(Math.abs(z)<6.5) continue;
    laneDashes.push(new THREE.Matrix4().makeScale(dx?1.9:.1,.006,dz?1.9:.1).setPosition(x,.023,z));
  }
}
// Four lane boulevard markings: two lanes each way and a double amber center.
const lanePaint = new THREE.MeshBasicMaterial({ color: "#f5eee0" });
const dashMesh=new THREE.InstancedMesh(new THREE.BoxGeometry(),lanePaint,laneDashes.length);
laneDashes.forEach((m,i)=>dashMesh.setMatrixAt(i,m));
world.add(dashMesh);
const centerPaint = new THREE.MeshBasicMaterial({ color: "#e9bd61" });
function roadStripe(x, z, width, depth, material) {
  const stripe = new THREE.Mesh(new THREE.PlaneGeometry(width, depth), material);
  stripe.rotation.x = -Math.PI / 2; stripe.position.set(x, .031, z); world.add(stripe);
}
for (const z of [-2.7, 2.7]) {
  for (let x = -94; x <= 94; x += 4.2) roadStripe(x, z, 2.1, .12, lanePaint);
}
for (const z of [-.16, .16]) roadStripe(0, z, 192, .1, centerPaint);
for (const z of [-5.05, 5.05]) roadStripe(0, z, 192, .14, lanePaint);

function addCrossing(x, z) {
  const crossing = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 7.2), materials.asphalt);
  crossing.rotation.x = Math.PI / 2;
  crossing.position.set(x, 0.014, z);
  crossing.receiveShadow = true;
  world.add(crossing);

  for (let i = -3; i <= 3; i++) {
    const stripe = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 2.2), materials.house);
    stripe.rotation.x = Math.PI / 2;
    stripe.position.set(x + i * 0.72, 0.022, z - 2.15);
    world.add(stripe);
  }
}

addCrossing(43.3, 0);

function addBoulevardCrossing(x, halfCount = 6) {
  const width = halfCount * 1.24 + .96;
  const crossingBed = new THREE.Mesh(new THREE.PlaneGeometry(width, 9.5), materials.asphalt);
  crossingBed.rotation.x = -Math.PI / 2; crossingBed.position.set(x, .025, 0); world.add(crossingBed);
  for (let i = -halfCount; i <= halfCount; i++) roadStripe(x + i * .62, 0, .42, 8.9, lanePaint);
  for (const side of [-1, 1]) roadStripe(x + side * (width / 2 - .1), 0, .18, 9.3, lanePaint);
  // Contrasting tactile paving on both sidewalks.
  for (const z of [-6.1, 6.1]) {
    const tactile = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(2.2, width * .4), .55), new THREE.MeshBasicMaterial({ color: "#d9b77b" }));
    tactile.rotation.x = -Math.PI / 2; tactile.position.set(x, .035, z); world.add(tactile);
  }
}
addBoulevardCrossing(-9, 3);
addBoulevardCrossing(0);
addBoulevardCrossing(9);

const mansion = new THREE.Group();
const mansionBase = new THREE.Mesh(new THREE.BoxGeometry(9.8, 3.2, 8.2), materials.mansionDark);
mansionBase.position.y = 1.6;
mansionBase.castShadow = true;
mansionBase.receiveShadow = true;
mansion.add(mansionBase);

const mansionTower = new THREE.Mesh(new THREE.BoxGeometry(7.2, 24.5, 5.8), materials.mansionGlass);
mansionTower.position.y = 15.5;
mansionTower.castShadow = true;
mansionTower.receiveShadow = true;
mansion.add(mansionTower);

const mansionSide = new THREE.Mesh(new THREE.BoxGeometry(1.4, 22.5, 6.6), materials.mansionDark);
mansionSide.position.set(-4.25, 14.9, 0);
mansionSide.castShadow = true;
mansion.add(mansionSide);

// Batch the repeated facade details by finish.
const facadeParts = new Map();
function facadeBox(material, x, y, z, w, h, d) {
  if (!facadeParts.has(material)) facadeParts.set(material, []);
  facadeParts.get(material).push(new THREE.Matrix4().makeScale(w,h,d).setPosition(x,y,z));
}
const { mansionDark: frame, mansionGold: brass, mansionGlass: pane, window: glow } = materials;
addFacade(facadeBox,frame,brass,pane,glow);
for (const side of [-1,1]) {
  for(const x of [-3.55,-1.46,1.46,3.55])
    facadeBox(brass,x,15.5,side*3.06,.075,24.4,.13);
  // Full-height lobby glazing, bronze fins and a framed double door.
  facadeBox(pane,side*3.21,1.57,4.11,2.86,2.73,.08);
  for(let i=0;i<7;i++)
    facadeBox(i%3===0?glow:brass,side*(1.88+i*.44),1.57,4.2,.075,2.84,.16);
  facadeBox(frame,side*.71,1.36,4.24,1.34,2.64,.08);
  facadeBox(pane,side*.71,1.36,4.3,1.2,2.48,.05);
  facadeBox(brass,side*.16,1.32,4.39,.055,.76,.09);
  for(let i=0;i<5;i++)
    facadeBox(glow,side*(.35+i*.46),3.11,5.3,.055,.04,1.89);
}
const topPenthouse = new THREE.Mesh(new THREE.BoxGeometry(7.1, 1.25, 5.8), materials.castle);
topPenthouse.position.y = 28.25;
topPenthouse.castShadow = true;
mansion.add(topPenthouse);

for (const x of [-2.25, 0, 2.25]) {
  const penthouseWindow = new THREE.Mesh(new THREE.PlaneGeometry(1.55, 0.62), materials.window);
  penthouseWindow.position.set(x, 28.28, 2.91);
  mansion.add(penthouseWindow);
}

const penthouseAccent = new THREE.Mesh(new THREE.BoxGeometry(7.25, 0.12, 5.95), materials.mansionGold);
penthouseAccent.position.y = 28.9;
mansion.add(penthouseAccent);

const entrance = new THREE.Mesh(new THREE.BoxGeometry(3.1, 3.1, 0.18), materials.mansionGlass);
entrance.position.set(0, 1.55, 4.12);
mansion.add(entrance);

const entranceGlow = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.14, 0.22), materials.window);
entranceGlow.position.set(0, 3.18, 4.2);
mansion.add(entranceGlow);

// Layered bronze fascia and illuminated coffered soffit.
const ivoryStone = new THREE.MeshStandardMaterial({color:0xe6d9bf,roughness:.32});
const warmLight = new THREE.MeshBasicMaterial({color:0xffe2a1});
facadeBox(frame,0,3.4,5.36,8.56,.64,3.48);
for(const y of [3.09,3.71]) {
  facadeBox(brass,0,y,5.36,8.74,.085,3.61);
  facadeBox(warmLight,0,y+(y<3.4?.07:-.07),7.11,8.5,.042,.05);
}
for(let i=-6;i<=6;i++) {
  facadeBox(brass,i*.62,3.04,5.67,.04,.07,2.81);
  if(Math.abs(i)>2) facadeBox(warmLight,i*.62+.14,3.035,5.65,.045,.07,2.66);
}
for(const side of [-1,1]){
  for(const x of [1.8,3.87]){
    facadeBox(ivoryStone,side*x,1.52,4.51,.39,3,.5);
    for(const y of [.16,2.93]) facadeBox(brass,side*x,y,4.52,.51,.21,.61);
    for(const dx of [-.145,.145]) facadeBox(brass,side*x+dx,1.54,4.78,.032,2.6,.035);
    facadeBox(frame,side*x,1.69,4.8,.16,1.26,.08);
    facadeBox(warmLight,side*x,1.69,4.86,.09,1.1,.06);
  }
  for(let i=0;i<10;i++) facadeBox(brass,side*(2.11+i*.215),3.4,7.12,.045,.4,.065);
  facadeBox(brass,side*1.47,1.51,4.36,.09,3,.12);
  facadeBox(brass,side*.98,.049,4.86,.036,.012,1.06);
}
facadeBox(ivoryStone,0,.02,4.85,8.46,.04,1.14);
facadeBox(frame,0,.043,4.86,2.13,.006,1.08);
// Suspended concentric rings above the drop-off lane.
for(const [radius,y] of [[.94,2.91],[.69,2.68],[.42,2.46]]){
  const halo = new THREE.Mesh(new THREE.TorusGeometry(radius,.044,8,48),warmLight);
  halo.rotation.x=Math.PI/2;
  halo.position.set(0,y,5.72);
  mansion.add(halo);
  for(const side of [-1,1]) facadeBox(brass,side*radius,(3.08+y)/2,5.72,.018,3.08-y,.018);
}
const lobbyLight = new THREE.PointLight(0xffd495,6,5);
lobbyLight.position.set(0,2.32,5.72);
mansion.add(lobbyLight);
const signCanvas=document.createElement("canvas");
signCanvas.width=1024;
signCanvas.height=128;
const signContext=signCanvas.getContext("2d");
signContext.fillStyle="#ffe1a0";
signContext.font="64px Georgia, serif";
signContext.textAlign="center";
signContext.textBaseline="middle";
signContext.fillText("M Y   E A R T H   •   R E S I D E N C E",512,66,974);
const signMap=new THREE.CanvasTexture(signCanvas);
signMap.colorSpace=THREE.SRGBColorSpace;
const plaque=new THREE.Mesh(new THREE.PlaneGeometry(3.94,.49),new THREE.MeshBasicMaterial({map:signMap,transparent:true}));
plaque.position.set(0,3.4,7.15);
mansion.add(plaque);
for (const [material, matrices] of facadeParts) {
  const parts = new THREE.InstancedMesh(new THREE.BoxGeometry(),material,matrices.length);
  matrices.forEach((matrix,index)=>parts.setMatrixAt(index,matrix));
  parts.castShadow = material !== glow;
  parts.receiveShadow = true;
  mansion.add(parts);
}
mansion.position.set(residence.x, 0, residence.z);
mansion.scale.setScalar(residence.scale);

const driveway = new THREE.Mesh(new THREE.PlaneGeometry(17.8,9.3),materials.asphalt);
driveway.rotation.x = -Math.PI/2;
driveway.position.set(-11.2,.032,-10.04);
world.add(driveway);
const myRoomBadgeCanvas = document.createElement("canvas");
myRoomBadgeCanvas.width = 560;
myRoomBadgeCanvas.height = 144;
const myRoomBadgeContext = myRoomBadgeCanvas.getContext("2d");
myRoomBadgeContext.fillStyle = "rgba(27, 35, 42, .94)";
myRoomBadgeContext.beginPath();
myRoomBadgeContext.roundRect(12, 12, 536, 120, 30);
myRoomBadgeContext.fill();
myRoomBadgeContext.strokeStyle = "#e6c98f";
myRoomBadgeContext.lineWidth = 7;
myRoomBadgeContext.stroke();
myRoomBadgeContext.fillStyle = "#fff8e9";
myRoomBadgeContext.font = "600 48px Georgia, serif";
myRoomBadgeContext.textAlign = "center";
myRoomBadgeContext.textBaseline = "middle";
myRoomBadgeContext.fillText("MY ROOM", 280, 72);
const myRoomBadgeTexture = new THREE.CanvasTexture(myRoomBadgeCanvas);
myRoomBadgeTexture.colorSpace = THREE.SRGBColorSpace;
const myRoomBadge = new THREE.Sprite(new THREE.SpriteMaterial({ map: myRoomBadgeTexture, transparent: true, depthFunc: THREE.AlwaysDepth, depthWrite: true, alphaTest: .04 }));
myRoomBadge.renderOrder = 1000;
myRoomBadge.position.set(0, 30.45, 2.78);
myRoomBadge.scale.set(6.4, 1.65, 1);
myRoomBadge.userData.isMansion = true;
mansion.add(myRoomBadge);
mansion.userData.isMansion = true;
mansion.traverse((object) => {
  if (object.isMesh) object.userData.isMansion = true;
});
world.add(mansion);

const manor = createManor();
world.add(manor);
const manorTap = document.querySelector("#manor-tap");
const manorAnchor = new THREE.Vector3();
function positionManorTap() {
  manorAnchor.set(0, 8.2, 1).applyMatrix4(manor.matrixWorld).project(camera);
  const x=(1+manorAnchor.x)*innerWidth/2, y=(1-manorAnchor.y)*innerHeight/2;
  manorTap.hidden=Math.abs(manorAnchor.z)>1 || x<0 || x>innerWidth || y<0 || y>innerHeight;
  manorTap.style.left=THREE.MathUtils.clamp(x,44,innerWidth-44)+"px";
  manorTap.style.top=Math.max(50,y)+"px";
}
const mountain=createMountain();
world.add(mountain.group);
const summitTap=document.querySelector("#summit-tap");
const liftUI=document.querySelector("#lift-controls");
const liftView=document.querySelector("#lift-view");
const liftArrival=document.querySelector("#lift-arrival");
const liftCamera=new THREE.PerspectiveCamera(64,camera.aspect,.04,520);
let ascending=false,liftTime=0,lookBack=false,liftPhase=0;
function locateSummit(view){
  const p=mountain.peak.clone().add(new THREE.Vector3(0,8.7,0)).applyMatrix4(world.matrixWorld).project(view);
  summitTap.hidden=Math.abs(p.z)>1 || Math.abs(p.x)>1 || Math.abs(p.y)>1;
  summitTap.style.left=THREE.MathUtils.clamp((1+p.x)*innerWidth/2,30,innerWidth-30)+"px";
  summitTap.style.top=Math.max(44,(1-p.y)*innerHeight/2)+"px";
}
function boardLift(){
  if(riding||ascending)return;
  ascending=true;
  liftTime=0;lookBack=true;
  liftView.hidden=false;
  liftView.textContent="山頂を眺める";
  liftArrival.textContent="山頂へ進む →";
  controls.enabled=false;myRoomBadge.visible=false;
  liftUI.hidden=false;
  document.body.classList.add("ascending");
  liftPhase=0;
}
function leaveLift(){
  ascending=false;controls.enabled=true;myRoomBadge.visible=true;
  liftUI.hidden=true;document.body.classList.remove("ascending");
}
document.querySelector("#ropeway").onclick=boardLift;
document.querySelector("#lift-exit").onclick=leaveLift;
liftView.onclick=()=>{
  lookBack=!lookBack;
  liftView.textContent=lookBack?"山頂を眺める":"町を眺める";
};
window.addEventListener("keydown",e=>{if(e.key==="Escape"&&ascending)leaveLift()});
function showLift(delta){
  liftTime+=delta;
  const u=Math.min(1,liftTime/18);
  liftPhase=u;
  mountain.update(u);
  const cabin=mountain.cabins[0].position.clone();
  const zoom=THREE.MathUtils.smoothstep(u,0,.88);
  const arrival=THREE.MathUtils.smoothstep(u,.82,1);
  const from=cabin.clone().add(lookBack?new THREE.Vector3(-1.5,-1.9,-.9):new THREE.Vector3(-6,3.8,9));
  const aim=lookBack
    ? new THREE.Vector3(12,8,13).lerp(new THREE.Vector3(-6,12,-9),zoom)
    : cabin.clone().add(new THREE.Vector3(1,-.7,-2));
  // Swing around the outside of the station, keeping the camera above the hillside.
  from.lerp(mountain.peak.clone().add(new THREE.Vector3(-11,10,19)),arrival);
  const stationCenter=mountain.peak.clone().add(new THREE.Vector3(0,3,0));
  if(lookBack){
    const direction=aim.sub(from).normalize();
    const target=stationCenter.clone().sub(from).normalize();
    const heading=THREE.MathUtils.lerp(Math.atan2(direction.x,direction.z),Math.atan2(target.x,target.z),arrival);
    const pitch=THREE.MathUtils.lerp(Math.asin(direction.y),Math.asin(target.y),arrival);
    aim.copy(from).add(new THREE.Vector3(Math.sin(heading),Math.tan(pitch),Math.cos(heading)));
  }else aim.lerp(stationCenter,arrival);
  liftCamera.fov=lookBack?THREE.MathUtils.lerp(57-34*zoom,57,arrival):64;
  world.updateMatrixWorld();
  liftCamera.position.copy(world.localToWorld(from));
  liftCamera.lookAt(world.localToWorld(aim));
  liftCamera.aspect=camera.aspect;
  liftCamera.updateProjectionMatrix();
  updateCelestialPosition(liftCamera);
  renderer.render(scene,liftCamera);
  summitTap.hidden=true;
  liftView.hidden=u>=.82;
  if(u>=1)liftArrival.textContent="山頂に到着 · ハーブ園へ →";
  if(liftTime>=19.3){
    leaveLift();
    location.assign(liftArrival.href);
  }
}
world.add(createCastle());

const frontMall = createMall();
world.add(frontMall);
const parking = createGarage();
world.add(parking.garage);
const parkLink = parkBridge();
world.add(parkLink.bridge);

// Fill the outer vacant blocks with varied 20–30 floor gray office towers.
const infill = addSkyline(world,30.22*mansion.scale.y);

const signalPost = new THREE.MeshStandardMaterial({ color: '#414a4c', roughness: .8 });
// Matched road signals control both approaches; pedestrian indicators invert
// the car signal so the crossings have a clear walk phase.
const roadSignals = [];
const walkSignals = [];
function addBoulevardSignal(x, z, direction) {
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(.075, .11, 3.65, 10), signalPost);
  pole.position.set(x, 1.82, z); world.add(pole);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(.12, .12, 1.15), signalPost);
  arm.position.set(x, 3.55, z + (z < 0 ? 1 : -1) * .5); world.add(arm);
  const head = new THREE.Mesh(new THREE.BoxGeometry(.48, 1.28, .38), new THREE.MeshStandardMaterial({ color: "#252521", roughness: .8 }));
  head.position.set(x, 3.42, z + (z < 0 ? 1 : -1) * .22); world.add(head);
  const lamps = {};
  [["red", "#ef4d48"], ["yellow", "#ffd451"], ["green", "#5ee18a"]].forEach(([name, color], index) => {
    const material = new THREE.MeshBasicMaterial({ color: "#302923" });
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(.13, 12, 10), material);
    lamp.position.set(x, 3.83 - index * .4, z + (z < 0 ? 1 : -1) * .425); world.add(lamp);
    lamps[name] = { material, color };
  });
  roadSignals.push({ direction, lamps });
  const walkPanel = new THREE.Mesh(new THREE.BoxGeometry(.5, .68, .18), new THREE.MeshStandardMaterial({ color: "#292824" }));
  walkPanel.position.set(x, 1.8, z + (z < 0 ? 1 : -1) * .72); world.add(walkPanel);
  const walkLampMaterial = new THREE.MeshBasicMaterial({ color: "#ef4d48" });
  const walkLamp = new THREE.Mesh(new THREE.SphereGeometry(.16, 12, 10), walkLampMaterial);
  walkLamp.position.set(x, 1.9, z + (z < 0 ? 1 : -1) * .83); world.add(walkLamp);
  walkSignals.push({ material: walkLampMaterial, direction });
}
addBoulevardSignal(-5.2,-5.9,1);
addBoulevardSignal(5.2,5.9,-1);

const trafficCars=addTraffic(world);
const {park,coaster,carousel,coasterCars,rideBox,updatePark}=addPark(world,materials);
const city = downtown(materials);
world.add(city);

const people = [];
// Switchback queue, with a landing at the right end of the station stairs.
function buildStationQueue(){
  const brass=new THREE.MeshStandardMaterial({color:0xd5b171,metalness:.5,roughness:.32});
  const teal=new THREE.MeshStandardMaterial({color:0x154748});
  const glow=new THREE.MeshBasicMaterial({color:0xffe4ac});
  function trim(m,x,y,z,w,h,d){
    rideBox(coaster,w,h,d,x,y,z).material=m;
  }
  trim(teal,0,3.18,10.44,7.4,.38,.12);
  for(const y of [2.99,3.37])trim(brass,0,y,10.51,7.44,.045,.05);
  trim(glow,0,3.09,9.83,7,.04,.09);
  const sign=document.createElement("canvas");
  sign.width=1024;sign.height=96;
  const ctx=sign.getContext("2d");
  ctx.fillStyle="#ffe6af";ctx.textAlign="center";ctx.font="bold 65px Georgia";
  ctx.fillText("✦   S K Y   E X P R E S S   ✦",512,71);
  const map=new THREE.CanvasTexture(sign);map.colorSpace=THREE.SRGBColorSpace;
  const label=new THREE.Mesh(new THREE.PlaneGeometry(3.5,.33),new THREE.MeshBasicMaterial({map,transparent:true}));
  label.position.set(0,3.18,10.55);coaster.add(label);
  trim(materials.parkWhite,8.55,.31,9.87,6.5,.06,2.12);
  for(const z of [8.87,9.86,10.86]){
    const end=z===9.86?10.78:11.78;
    trim(teal,(5.34+end)/2,.88,z,end-5.34,.057,.057);
    for(let i=0;i<=6;i++){
      const x=5.34+(end-5.34)*i/6;
      trim(brass,x,.64,z,.054,.62,.054);
      trim(glow,x,.97,z,.092,.092,.092);
    }
  }
  trim(teal,11.78,.88,9.87,.057,.057,2);
  for(let i=0;i<22;i++){
    const guest=createPerson(personProfiles[(i*5+1)%personProfiles.length],i);
    guest.scale.multiplyScalar(.75);
    const step=i<3?5-2*i:0;
    const x=step?3.68+(5-step)*.36:i<13?5.67+(i-3)*.61:i===13?11.32:10.76-(i-14)*.66;
    guest.position.set(x,step?.28+.99*step/6:.34,(i<13?9.36:i===13?9.91:10.36)+.07*Math.sin(i*4));
    guest.rotation.y=(i<13?-Math.PI/2:i===13?Math.PI:Math.PI/2)+.22*Math.sin(i);
    coaster.add(guest);
  }
}
buildStationQueue();
// The walking lanes meet at the ends of each promenade.
const promenades = [
  [-38,17.86,-6,17.86,10], [-38,35.28,-5,35.28,8],
  [-4.28,19,-4.28,33,4], [-32,6.42,-16,6.42,5],
  [7,6.96,32,6.96,8], [7,37.8,37,37.8,7],
  [-48,-12,-42,-12,3], [-32,-12,-26,-12,4],
  [6,-6.26,19,-6.26,5], [37,-6.26,51,-6.26,5],
  [-18,-30,-4,-30,5],
];
for(const [x1,z1,x2,z2,count] of promenades){
  const dx=x2-x1,dz=z2-z1,length=Math.hypot(dx,dz);
  for(let i=0;i<count;i++){
    const index=people.length;
    const walker=createPerson(personProfiles[index%personProfiles.length],index);
    walker.userData.route={x1,z1,ux:dx/length,uz:dz/length,length,phase:(i+.3)/count};
    world.add(walker);
    people.push(walker);
  }
}
coasterCars.forEach((car, index) => {
  const rider = createPerson(personProfiles[index * 2 + 1], index);
  rider.scale.setScalar(.85);
  rider.position.set(0, -.02, -.13);
  for (const leg of [rider.userData.leftLeg, rider.userData.rightLeg]) {
    leg.rotation.x = -Math.PI / 2;
    leg.position.set(leg.position.x, .56, .29);
  }
  car.add(rider);
  car.userData.rider = rider;
});

const rideCamera = new THREE.PerspectiveCamera(78,camera.aspect,.025,500);
const rideExit = document.querySelector("#ride-exit");
const riderEye = new THREE.Object3D();
riderEye.position.set(0,1.26,.03);
riderEye.rotation.order="YXZ";
riderEye.rotation.set(-.12,Math.PI,0);
coasterCars[0].add(riderEye);
let riding=false;
let activeEye=riderEye;
function setRiding(active,eye=riderEye){
  activeEye=eye;
  riding=active;
  controls.enabled=!active;
  rideExit.hidden=!active;
  document.body.classList.toggle("riding",active);
  myRoomBadge.visible=!active;
  coasterCars[0].userData.rider.visible=!active || eye!==riderEye;
  if(active) rideExit.focus();
}
rideExit.onclick=()=>setRiding(false);
window.addEventListener("keydown",e=>{if(riding && e.key==="Escape")setRiding(false)});

const promenade = createPromenade(i=>createPerson(personProfiles[i%personProfiles.length],i));
world.add(promenade.garden);

const mansionRides = [0x191e28,0xf3efe6].map((paint,i)=>{
  const {car,update}=createLimousine(paint);
  world.add(car);
  const walk=dropOff(world,createPerson(personProfiles[i],i),-11.2,-11.34,-14.08,-.35);
  return elapsed=>{
    const time=update(elapsed+i*9.8,mansion.visible);
    walk(time-4.25,mansion.visible);
  };
});
const estateRides = [false,false,false,true,true].map((coach,i)=>{
  const guest=createPerson(personProfiles[i+2],i+2);
  return estateRide(world,guest,coach,(coach?i-3:i)*10);
});
const sunLight = new THREE.DirectionalLight("#ffffff", 2.2);
sunLight.position.set(-7, 10, 8);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(1024, 1024);
sunLight.shadow.camera.left = -18;
sunLight.shadow.camera.right = 18;
sunLight.shadow.camera.top = 18;
sunLight.shadow.camera.bottom = -18;
scene.add(sunLight);
const ambient = new THREE.HemisphereLight("#ffffff", "#b9a8ad", 1.15);
scene.add(ambient);

const starCatalog = [
  ["Sirius", 6.7525, -16.7161, -1.46],
  ["Canopus", 6.3992, -52.6957, -0.74],
  ["Arcturus", 14.2610, 19.1825, -0.05],
  ["Vega", 18.6156, 38.7837, 0.03],
  ["Capella", 5.2782, 45.9980, 0.08],
  ["Rigel", 5.2423, -8.2016, 0.13],
  ["Procyon", 7.6550, 5.2250, 0.34],
  ["Betelgeuse", 5.9195, 7.4071, 0.42],
  ["Achernar", 1.6286, -57.2368, 0.46],
  ["Altair", 19.8464, 8.8683, 0.77],
  ["Acrux", 12.4433, -63.0991, 0.76],
  ["Antares", 16.4901, -26.4320, 1.06],
  ["Spica", 13.4199, -11.1614, 0.98],
  ["Pollux", 7.7553, 28.0262, 1.14],
  ["Fomalhaut", 22.9609, -29.6222, 1.16],
  ["Deneb", 20.6905, 45.2803, 1.25],
  ["Regulus", 10.1395, 11.9672, 1.35],
  ["Castor", 7.5767, 31.8883, 1.58],
  ["Bellatrix", 5.4189, 6.3497, 1.64],
  ["Elnath", 5.4382, 28.6075, 1.65],
  ["Alnilam", 5.6036, -1.2019, 1.69],
  ["Alnitak", 5.6793, -1.9426, 1.74],
  ["Mintaka", 5.5334, -0.2991, 2.23],
  ["Alioth", 12.9005, 55.9598, 1.76],
  ["Dubhe", 11.0621, 61.7508, 1.79],
  ["Merak", 11.0307, 56.3824, 2.37],
  ["Phecda", 11.8972, 53.6948, 2.44],
  ["Megrez", 12.2571, 57.0326, 3.31],
  ["Mizar", 13.3987, 54.9254, 2.23],
  ["Alkaid", 13.7923, 49.3133, 1.86],
  ["Polaris", 2.5303, 89.2641, 1.98],
  ["Diphda", 0.7261, -17.9866, 2.02],
  ["Mirach", 1.1622, 35.6206, 2.05],
  ["Alpheratz", 0.1398, 29.0904, 2.06],
  ["Schedar", 0.6751, 56.5373, 2.24],
  ["Caph", 0.1529, 59.1498, 2.28],
  ["Rasalhague", 17.5822, 12.5600, 2.08],
  ["Nunki", 18.9211, -26.2967, 2.05],
  ["Tarazed", 19.4872, 10.6133, 2.72],
  ["Sadr", 20.3705, 40.2567, 2.23],
];

const starCanvas = document.querySelector("#star-canvas");
const starContext = starCanvas.getContext("2d");

function getMoonPhase(date = new Date()) {
  const knownNewMoon = Date.UTC(2000, 0, 6, 18, 14);
  const synodicMonth = 29.53058867;
  const days = (date.getTime() - knownNewMoon) / 86400000;
  return ((days % synodicMonth) + synodicMonth) % synodicMonth / synodicMonth;
}

function applyRealtimeMoon() {
  const phase = getMoonPhase();
  const moonElement = document.querySelector(".celestial-moon");
  const phaseAngle = phase * Math.PI * 2;
  const illumination = (1 - Math.cos(phaseAngle)) / 2;
  const shadowOffset = phase < 0.5 ? 96 - illumination * 98 : -96 + illumination * 98;

  moonElement.style.setProperty("--moon-shadow", `${shadowOffset}%`);
  moonElement.dataset.phase = phase.toFixed(3);
  moonElement.dataset.illumination = illumination.toFixed(3);
  moonElement.setAttribute("aria-label", "Moon phase");
}

function applyRealtimeStars() {
  const now = new Date();
  const nightTime = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 22, 0, 0);
  const julianDate = nightTime.getTime() / 86400000 + 2440587.5;
  const centuries = (julianDate - 2451545) / 36525;
  const gmst = 280.46061837 + 360.98564736629 * (julianDate - 2451545) + 0.000387933 * centuries ** 2 - centuries ** 3 / 38710000;
  const localSidereal = ((gmst + 139.6503) % 360 + 360) % 360;
  const latitude = THREE.MathUtils.degToRad(35.6762);
  const dpr = Math.min(devicePixelRatio, 2);
  const canvasHeight = innerHeight * 0.36;
  starCanvas.width = innerWidth * dpr;
  starCanvas.height = canvasHeight * dpr;
  starContext.setTransform(dpr, 0, 0, dpr, 0, 0);
  starContext.clearRect(0, 0, innerWidth, canvasHeight);

  starCatalog.forEach(([name, rightAscension, declination, magnitude]) => {
    const ra = rightAscension * 15;
    const dec = THREE.MathUtils.degToRad(declination);
    const hourAngle = THREE.MathUtils.degToRad(localSidereal - ra);
    const altitude = Math.asin(Math.sin(latitude) * Math.sin(dec) + Math.cos(latitude) * Math.cos(dec) * Math.cos(hourAngle));
    const azimuth = Math.atan2(Math.sin(hourAngle), Math.cos(hourAngle) * Math.sin(latitude) - Math.tan(dec) * Math.cos(latitude));
    if (altitude <= 0) return;
    const screenX = (azimuth / (Math.PI * 2) + 0.5) * 100;
    const screenY = (1 - altitude / (Math.PI / 2)) * 36;
    const size = 4.2 + Math.max(0, 2.8 - magnitude) * 1.5;
    const opacity = 0.92 + Math.max(0, 2.8 - magnitude) * 0.04;
    starContext.beginPath();
    starContext.arc(screenX / 100 * innerWidth, screenY / 36 * canvasHeight, size * 0.55, 0, Math.PI * 2);
    starContext.fillStyle = `rgba(255,255,255,${opacity})`;
    starContext.shadowColor = "rgba(255,255,255,0.78)";
    starContext.shadowBlur = size * 1.8;
    starContext.fill();
    starContext.shadowBlur = 0;
  });
}
const defaults = {
  ground: "#e7ece7",
  sky: "#91cef5",
  accent: "#b89068",
  peopleSpeed: 0.2,
  parkScale: 100,
  viewDistance: 60,
  light: 86,
  autoCamera: true,
  tone: "day",
  mansion: true,
  park: true,
  city: true,
};

let settings = { ...defaults };
try {
  const stored = JSON.parse(localStorage.getItem("my-earth-town-settings") || "{}");
  settings = { ...defaults, ...stored };
  if (!stored.parkVersion) settings.parkScale = defaults.parkScale;
  if (stored.light === 72 && !stored.lightVersion) settings.light = defaults.light;
  if (stored.ground === "#f7f4f5") settings.ground = defaults.ground;
  if (stored.accent === "#edb7c5") settings.accent = defaults.accent;
  if (stored.tone === "night" && (!stored.sky || stored.sky === "#4a444b" || stored.sky === "#05070d")) {
    settings.sky = "#071a32";
  }
  if (stored.tone === "morning" && (!stored.sky || stored.sky === "#efc4b8")) {
    settings.sky = "#b7dde8";
  }
  if (!stored.tone) {
    settings.tone = stored.night ? "night" : "day";
    settings.sky = settings.tone === "night" ? "#4a444b" : "#aab9bb";
  }
} catch {
  settings = { ...defaults };
}

const elements = {
  ground: document.querySelector("#land-color"),
  sky: document.querySelector("#ocean-color"),
  accent: document.querySelector("#accent-color"),
  peopleSpeed: document.querySelector("#rotation-speed"),
  parkScale: document.querySelector("#cloud-density"),
  viewDistance: document.querySelector("#atmosphere-density"),
  light: document.querySelector("#light-strength"),
  autoCamera: document.querySelector("#auto-rotate"),
  mansion: document.querySelector("#mansion-toggle"),
  park: document.querySelector("#park-toggle"),
  city: document.querySelector("#city-toggle"),
};

function saveSettings() {
  localStorage.setItem("my-earth-town-settings", JSON.stringify({ ...settings, lightVersion: 1, parkVersion: 1 }));
}

function setCameraDistance() {
  const distance = 44 + 1.6 * Number(settings.viewDistance);
  const direction = camera.position.clone().sub(controls.target).normalize();
  camera.position.copy(controls.target).add(direction.multiplyScalar(distance));
}

const toneConfigs = {
    morning: {
      sky: "#b7dde8",
      sunlight: 2.35,
      ambient: 1.15,
    },
    day: {
      sky: "#91cef5",
      sunlight: 2.7,
      ambient: 1.25,
    },
    night: {
      sky: "#071a32",
      sunlight: 0.38,
      ambient: 0.38,
    },
};

function applyTone() {
  const tone = toneConfigs[settings.tone] || toneConfigs.day;
  document.body.dataset.tone = settings.tone;
  const skyGradients = {
    morning: [[0, "#72b9d5"], [0.46, "#b7dde8"], [0.82, "#f5fbfd"], [1, "#f5fbfd"]],
    day: [[0, "#438fda"], [0.32, "#91cef5"], [0.56, "#d8efff"], [1, "#f5fbff"]],
    night: [[0, "#071a32"], [0.62, "#123f60"], [1, "#0b2b49"]],
  };
  updateSkyGradient(skyGradients[settings.tone] || skyGradients.day);
  sunLight.position.set(-26, settings.tone === "morning" ? 5 : 10, -23);
  sunLight.intensity = tone.sunlight * settings.light / 72;
  ambient.intensity = tone.ambient * settings.light / 72;

  document.querySelectorAll(".tone-button").forEach((button) => {
    button.classList.toggle("active", button.dataset.tone === settings.tone);
  });
}

// A distant disc follows camera translation only, with a fixed bearing in the sky.
const sunDisc = document.createElement("canvas");
sunDisc.width = sunDisc.height = 256;
const sunContext = sunDisc.getContext("2d");
const sunlight = sunContext.createRadialGradient(128,128,0,128,128,128);
for(const [stop,color] of [[0,"#ffffff"],[.28,"#fff9da"],[.32,"#ffedb6"],[.34,"#ffe7a870"],[.62,"#ffefbe28"],[1,"#fff4da00"]]){
  sunlight.addColorStop(stop,color);
}
sunContext.fillStyle=sunlight;
sunContext.fillRect(0,0,256,256);
const sunMap=new THREE.CanvasTexture(sunDisc);
sunMap.colorSpace=THREE.SRGBColorSpace;
const skySun=new THREE.Sprite(new THREE.SpriteMaterial({
  map:sunMap,transparent:true,depthTest:true,depthWrite:false,toneMapped:false
}));
skySun.scale.set(94,94,1);
skySun.renderOrder=-100;
scene.add(skySun);
function updateCelestialPosition(view) {
  skySun.visible=settings.tone!=="night";
  if(skySun.visible) skySun.position.copy(view.position).addScaledVector(sunLight.position,380/sunLight.position.length());
}
function applySettings() {
  materials.ground.color.set(settings.ground);
  materials.house.color.set(settings.ground);
  materials.accent.color.set(settings.accent);
  materials.roof.color.set(settings.accent);
  placePark(park,settings);
  controls.autoRotate = settings.autoCamera;
  mansion.visible = settings.mansion;
  park.visible = settings.park;
  parkLink.fit(park);
  parking.gate.visible = !park.visible;
  city.visible = settings.city;
  infill.visible = settings.city;
  outskirts.visible = settings.city;

  applyTone();

  elements.ground.value = settings.ground;
  elements.sky.value = settings.sky;
  elements.accent.value = settings.accent;
  elements.peopleSpeed.value = settings.peopleSpeed;
  elements.parkScale.value = settings.parkScale;
  elements.viewDistance.value = settings.viewDistance;
  elements.light.value = settings.light;
  elements.autoCamera.checked = settings.autoCamera;
  elements.mansion.checked = settings.mansion;
  elements.park.checked = settings.park;
  elements.city.checked = settings.city;

  document.querySelector("#land-value").textContent = settings.ground.toUpperCase();
  document.querySelector("#ocean-value").textContent = settings.sky.toUpperCase();
  document.querySelector("#accent-value").textContent = settings.accent.toUpperCase();
  document.querySelector("#rotation-value").textContent = `${settings.peopleSpeed.toFixed(2)}×`;
  document.querySelector("#cloud-value").textContent = `${settings.parkScale}%`;
  document.querySelector("#atmosphere-value").textContent = `${settings.viewDistance}%`;
  document.querySelector("#light-value").textContent = `${settings.light}%`;
  setCameraDistance();
}

elements.ground.addEventListener("input", (event) => {
  settings.ground = event.target.value;
  applySettings();
  saveSettings();
});
elements.sky.addEventListener("input", (event) => {
  settings.sky = event.target.value;
  applySettings();
  saveSettings();
});
elements.accent.addEventListener("input", (event) => {
  settings.accent = event.target.value;
  applySettings();
  saveSettings();
});

[
  ["peopleSpeed", "rotation-speed", Number],
  ["parkScale", "cloud-density", Number],
  ["viewDistance", "atmosphere-density", Number],
  ["light", "light-strength", Number],
].forEach(([key, id, parse]) => {
  document.querySelector(`#${id}`).addEventListener("input", (event) => {
    settings[key] = parse(event.target.value);
    applySettings();
    saveSettings();
  });
});

elements.autoCamera.addEventListener("change", (event) => {
  settings.autoCamera = event.target.checked;
  applySettings();
  saveSettings();
});

document.querySelectorAll(".tone-button").forEach((button) => {
  button.addEventListener("click", () => {
    settings.tone = button.dataset.tone;
    settings.sky = toneConfigs[settings.tone].sky;
    if (settings.tone === "night") applyRealtimeStars();
    applySettings();
    saveSettings();
  });
});

elements.mansion.addEventListener("change", (event) => {
  settings.mansion = event.target.checked;
  applySettings();
  saveSettings();
});

elements.park.addEventListener("change", (event) => {
  settings.park = event.target.checked;
  applySettings();
  saveSettings();
});

elements.city.addEventListener("change", (event) => {
  settings.city = event.target.checked;
  applySettings();
  saveSettings();
});

document.querySelector("#reset-button").addEventListener("click", () => {
  settings = { ...defaults };
  applySettings();
  saveSettings();
});

const customizer = document.querySelector("#customizer");
const customizeButton = document.querySelector("#customize-button");

customizeButton.addEventListener("click", () => {
  customizer.classList.add("open");
  document.body.classList.add("panel-open");
  customizeButton.setAttribute("aria-expanded", "true");
});

document.querySelector("#panel-close").addEventListener("click", () => {
  customizer.classList.remove("open");
  document.body.classList.remove("panel-open");
  customizeButton.setAttribute("aria-expanded", "false");
});

applySettings();
applyRealtimeMoon();
applyRealtimeStars();

let motionPaused = false;
const motionToggle = document.querySelector("#motion-toggle");
motionToggle.addEventListener("click", () => {
  motionPaused = !motionPaused;
  motionToggle.classList.toggle("paused", motionPaused);
  motionToggle.textContent = motionPaused ? "PLAY MOTION" : "STOP MOTION";
  motionToggle.setAttribute("aria-pressed", String(motionPaused));
  controls.autoRotate = settings.autoCamera && !motionPaused;
  controls.enableDamping = !motionPaused;
});

function resize() {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  world.position.x = innerWidth < 760 ? 0 : -1.2;
  world.scale.setScalar(innerWidth < 760 ? 0.92 : 1.18);
  if (settings.tone === "night") applyRealtimeStars();
  controls.target.x = innerWidth < 760 ? 0 : -1.2;
}

window.addEventListener("resize", resize);
resize();

const clock = new THREE.Clock();
let motionTime = 0;
if(location.hash==="#ropeway") boardLift();
function animate() {
  const paused = !ascending && !riding && (motionPaused || customizer.classList.contains("open"));
  const frameTime = clock.getDelta();
  const delta = paused ? 0 : Math.min(frameTime,.1);
  motionTime += delta;
  const elapsed = motionTime;
  frontMall.userData.animate(elapsed);
  parking.update(elapsed);
  const signalPhase = elapsed % 44;
  const eastState = signalPhase < 15 ? "green" : signalPhase < 18 ? "yellow" : "red";
  driveway.visible = mansion.visible;
  mansionRides.forEach(ride=>ride(elapsed));
  estateRides.forEach(ride=>ride(elapsed));
  const westState = signalPhase < 22 ? "red" : signalPhase < 37 ? "green" : signalPhase < 40 ? "yellow" : "red";
  const walkAllowed = signalPhase >= 18 && signalPhase < 22 || signalPhase >= 40;
  roadSignals.forEach(({ direction, lamps }) => {
    const state = direction > 0 ? eastState : westState;
    Object.entries(lamps).forEach(([name, lamp]) => lamp.material.color.set(name === state ? lamp.color : "#302923"));
  });
  walkSignals.forEach(({ material }) => material.color.set(walkAllowed ? "#65e895" : "#ef4d48"));
  moveTraffic(trafficCars,delta,eastState,westState);
  people.forEach(person=>{
    const {x1,z1,ux,uz,length,phase}=person.userData.route;
    const distance=elapsed*settings.peopleSpeed*5*person.userData.speed;
    const t=(distance+phase*2*length)%(2*length);
    const along=length-Math.abs(length-t);
    const turn=Math.min(1,along,length-along);
    const side=(t<length?1:-1)*turn;
    person.position.set(x1+ux*along-uz*side*.31,0,z1+uz*along+ux*side*.31);
    person.rotation.y=Math.atan2(ux,uz)+(t<length?0:Math.PI);
    const stride=Math.sin(distance*5+phase*6.28)*.48;
    person.userData.leftLeg.rotation.x = stride;
    person.userData.rightLeg.rotation.x = -stride;
  });
  updatePark(elapsed);
  promenade.update(elapsed);

  if(ascending){
    showLift(delta);
    requestAnimationFrame(animate);
    return;
  }
  liftPhase=(liftPhase+delta/18)%2;
  mountain.update(liftPhase);
  if(riding){
    activeEye.getWorldPosition(rideCamera.position);
    activeEye.getWorldQuaternion(rideCamera.quaternion);
    if(rideCamera.aspect!==camera.aspect){
      rideCamera.aspect=camera.aspect;
      rideCamera.updateProjectionMatrix();
    }
    updateCelestialPosition(rideCamera);
    renderer.render(scene,rideCamera);
    requestAnimationFrame(animate);
    return;
  }

  controls.autoRotate = settings.autoCamera && !paused;
  controls.enableDamping = !paused;
  controls.update();
  updateCelestialPosition(camera);
  renderTown();
  positionManorTap();
  locateSummit(camera);
  requestAnimationFrame(animate);
}

animate();
