import * as THREE from "three";
import { createResort } from './resort.js';
import { createFerrisWheel } from './ferris-wheel.js';
import { createCarousel } from './carousel.js';
import { createLimousine } from './limousine.js';
import { createRoadster } from './roadster.js';
export const personProfiles = [
  { outfit: "#edb7c5", accent: "#fff8f8", hair: "#6f5654", skin: "#f2d7c9", speed: 0.78, scale: 0.82, style: "dress" },
  { outfit: "#aab9bb", accent: "#d9e4e6", hair: "#3b3335", skin: "#d8b79f", speed: 1.08, scale: 0.76, style: "coat" },
  { outfit: "#c7aab7", accent: "#f7f4f5", hair: "#8c6d61", skin: "#f1d4c4", speed: 0.92, scale: 0.88, style: "dress" },
  { outfit: "#71808a", accent: "#f7f4f5", hair: "#2f3033", skin: "#bd8d72", speed: 1.22, scale: 0.86, style: "coat" },
  { outfit: "#d6c0c6", accent: "#aab9bb", hair: "#6f4a43", skin: "#e8c8b8", speed: 0.68, scale: 0.78, style: "dress" },
  { outfit: "#9aa8ac", accent: "#fff8f8", hair: "#403638", skin: "#c9997d", speed: 1.34, scale: 0.84, style: "coat" },
  { outfit: "#e7aab8", accent: "#f7f4f5", hair: "#8a654f", skin: "#f0ceb9", speed: 0.86, scale: 0.74, style: "dress" },
  { outfit: "#7e9b96", accent: "#b89068", hair: "#4d4141", skin: "#d5ad94", speed: 1.16, scale: 0.92, style: "coat" },
];

export function createPerson(profile, index) {
  const person = new THREE.Group();
  const bodyMaterial = new THREE.MeshStandardMaterial({ color: profile.outfit, roughness: 0.78 });
  const accentMaterial = new THREE.MeshStandardMaterial({ color: profile.accent, roughness: 0.82 });
  const skinMaterial = new THREE.MeshStandardMaterial({ color: profile.skin, roughness: 0.88 });
  const hairMaterial = new THREE.MeshStandardMaterial({ color: profile.hair, roughness: 0.92 });

  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.25, 0.82, 10), bodyMaterial);
  body.position.y = 0.92;
  body.castShadow = true;
  person.add(body);

  if (profile.style === "dress") {
    const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.42, 0.55, 12), accentMaterial);
    skirt.position.y = 0.62;
    skirt.castShadow = true;
    person.add(skirt);
  } else {
    const scarf = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 0.12), accentMaterial);
    scarf.position.set(0, 1.22, 0.18);
    scarf.rotation.z = -0.18;
    scarf.castShadow = true;
    person.add(scarf);
  }

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.19, 12, 10), skinMaterial);
  head.position.y = 1.48;
  head.castShadow = true;
  person.add(head);

  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.205, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.56), hairMaterial);
  hair.position.set(0, 1.56, -0.015);
  hair.castShadow = true;
  person.add(hair);

  const leftLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.68, 8), bodyMaterial);
  leftLeg.position.set(-0.11, 0.34, 0);
  person.add(leftLeg);
  const rightLeg = leftLeg.clone();
  rightLeg.position.x = 0.11;
  person.add(rightLeg);

  person.scale.setScalar(profile.scale);
  person.userData = {
    offset: index / personProfiles.length,
    speed: profile.speed,
    leftLeg,
    rightLeg,
  };
  return person;
}


export function addTraffic(world){
const trafficCars = [];
const carPaints = [0x111419,0xf3f0e8,0x22324a,0x9ca3a8,0x282c30,0xe6dfd1];
function makeTrafficCar(direction, laneZ, startX, paint, style = ["benz", "coupe", "touring"][trafficCars.length % 3]) {
  const car = style === "roadster" ? createRoadster(paint) : createLimousine(paint,style).car;
  car.scale.setScalar(.92);
  car.position.set(startX, .05, laneZ);
  if (direction < 0) car.rotation.y = Math.PI;
  world.add(car);
  trafficCars.push({ mesh: car, direction, laneZ, startX, speed: 5.2 + (trafficCars.length % 3) * .65 });
}
for (const laneZ of [-1.25]) {
  makeTrafficCar(1, laneZ, -26, carPaints[trafficCars.length % carPaints.length]);
  makeTrafficCar(1, laneZ, 4, carPaints[trafficCars.length % carPaints.length]);
}
for (const laneZ of [1.25]) {
  makeTrafficCar(-1, laneZ, 26, carPaints[trafficCars.length % carPaints.length]);
  makeTrafficCar(-1, laneZ, -4, carPaints[trafficCars.length % carPaints.length]);
}

makeTrafficCar(1,-1.25,-15,0xa80d26,"roadster");
makeTrafficCar(-1,1.25,13,0xf6f1e6,"roadster");
makeTrafficCar(1,-1.25,-65,0x17396c,"roadster");
makeTrafficCar(-1,1.25,68,0xbcc6cc,"roadster");


return trafficCars;
}
export function moveTraffic(trafficCars,delta,eastState,westState){
  trafficCars.forEach((trafficCar) => {
    const { mesh, direction, speed } = trafficCar;
    const distanceToCrossing = -direction * mesh.position.x;
    const state = direction > 0 ? eastState : westState;
    let travel = speed * delta;
    if (state === "red" && distanceToCrossing >= 5.8) {
      travel = Math.min(travel,distanceToCrossing-5.8);
    }
    for(const other of trafficCars){
      if(other===trafficCar || other.laneZ!==trafficCar.laneZ) continue;
      const gap=(direction*(other.mesh.position.x-mesh.position.x)+190)%190;
      travel=Math.min(travel,Math.max(0,gap-4.1));
    }
    mesh.position.x += direction * travel;
    if (mesh.position.x > 95) mesh.position.x -= 190;
    if (mesh.position.x < -95) mesh.position.x += 190;
  });

}
export function addPark(world,materials){
const park = new THREE.Group();
const parkBase = new THREE.Mesh(new THREE.BoxGeometry(29, 0.28, 22), materials.parkGreen);
parkBase.position.y = 0.14;
parkBase.receiveShadow = true;
park.add(parkBase);

const poolZone = new THREE.Group();
poolZone.scale.setScalar(.55);
poolZone.position.set(-4, .13, -1);
park.add(poolZone);
const poolDeck = new THREE.Mesh(new THREE.CylinderGeometry(8.8, 9.1, 0.22, 64), materials.parkWhite);
poolDeck.position.set(-1, 0.24, 5.1);
poolDeck.receiveShadow = true;
poolZone.add(poolDeck);
const poolShape = new THREE.Shape();
poolShape.moveTo(-7.5, -0.3);
poolShape.bezierCurveTo(-8.5, -2.7, -5.4, -4.4, -2.2, -4.1);
poolShape.bezierCurveTo(1.2, -3.8, 2.2, -5.2, 5.2, -4.2);
poolShape.bezierCurveTo(8.3, -3.1, 7.3, -0.1, 6.4, 1.1);
poolShape.bezierCurveTo(5.2, 2.7, 7.1, 3.6, 4.7, 4.5);
poolShape.bezierCurveTo(1.6, 5.7, -0.2, 3.8, -2.5, 4.3);
poolShape.bezierCurveTo(-5.4, 5.1, -8.8, 3.0, -7.5, -0.3);
const poolWater = new THREE.Mesh(new THREE.ShapeGeometry(poolShape, 24), new THREE.MeshPhysicalMaterial({ color: "#27c3e2", roughness: 0.18, metalness: 0.04, clearcoat: 0.9, transparent: true, opacity: 0.9, side: THREE.DoubleSide }));
poolWater.rotation.x = -Math.PI / 2;
poolWater.position.set(-1, 0.39, 5.1);
poolWater.receiveShadow = true;
poolZone.add(poolWater);
const updateResort = createResort(poolZone,poolWater,poolShape);
const slidePlatform = new THREE.Mesh(new THREE.BoxGeometry(2.5, 5.5, 2.2), materials.parkWhite);
slidePlatform.position.set(-6.5, 2.9, 0.2);
slidePlatform.castShadow = true;
poolZone.add(slidePlatform);
for (const [color, offset] of [[materials.parkBlue, -0.48], [materials.parkYellow, 0.48]]) {
  const slideCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-6.5 + offset, 5.8, -0.8),
    new THREE.Vector3(-6.5 + offset, 5.5, 1.2),
    new THREE.Vector3(-5.8 + offset, 3.8, 2.7),
    new THREE.Vector3(-4.1 + offset, 1.4, 3.3),
    new THREE.Vector3(-2.9 + offset, 0.48, 4.6),
  ]);
  const slide = new THREE.Mesh(new THREE.TubeGeometry(slideCurve, 64, 0.2, 10, false), color);
  slide.castShadow = true;
  poolZone.add(slide);
}
const ferrisWheel = createFerrisWheel();
park.add(ferrisWheel.base);
park.position.set(21.65, 0, 22.92);

world.add(park);

const coaster = new THREE.Group();
const white = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .48 });
function rideBox(parent, width, height, depth, x, y, z) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), white);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  parent.add(mesh);
  return mesh;
}

// Offset the exit sideways so the train clears the approach at the bottom.
const loopSteps = 32;
const loopPoints = Array.from({length: loopSteps + 1}, (_,i) => {
  const t = i / loopSteps;
  const a = 2 * Math.PI * t;
  return [3.5*Math.sin(a), 1.2+3.5*(1-Math.cos(a)), -9.45+2.6*t];
});
const approach = [
  [7,1,8], [4,1,8], [-4,1,8], [-7,1,8],
  [-11,2.5,6], [-12,7.5,1], [-11.8,12.4,-4.6],
  [-10.6,13.6,-7.5], [-9,13.1,-8.95], [-7.85,11,-9.38],
  [-5.7,3.85,-9.45], [-4.2,1.95,-9.48], [-1.6,1.28,-9.5],
];
const coasterCurve = new THREE.CatmullRomCurve3([
  ...approach, ...loopPoints,
  [1.6,1.28,-6.8], [4,2.6,-6.8], [7.7,8.6,-7],
  [10,9.8,-6.6], [11.6,9.15,-5.1], [12,7.55,-3.8],
  [12,3.15,-1.3], [11.9,1.65,.65], [10,1.2,6],
].map(p => new THREE.Vector3(...p)), true);
coasterCurve.arcLengthDivisions = 1600;
// A wider invisible hit area makes the narrow rails tappable on phones.
const trackTarget = new THREE.Mesh(new THREE.TubeGeometry(coasterCurve,360,.52,6,true),
  new THREE.MeshBasicMaterial({visible:false,side:THREE.DoubleSide}));
coaster.add(trackTarget);
const lengthOfTrack = coasterCurve.getLength();
const upAxis = new THREE.Vector3(0,1,0);
function trackRight(u, forward) {
  const index = coasterCurve.getUtoTmapping(u) * coasterCurve.points.length;
  // A fixed loop axis keeps the wheels against the rails through both verticals.
  if (index >= approach.length-1 && index <= approach.length+loopSteps+1) {
    return new THREE.Vector3(0,0,-1).addScaledVector(forward,forward.z).normalize();
  }
  return new THREE.Vector3().crossVectors(upAxis, forward).normalize();
}
function placeOnTrack(object, u) {
  const forward = coasterCurve.getTangentAt(u);
  const right = trackRight(u,forward);
  const normal = new THREE.Vector3().crossVectors(forward, right);
  object.position.copy(coasterCurve.getPointAt(u));
  object.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(right, normal, forward));
}

for (const side of [-1, 1]) {
  const rail = new THREE.Curve();
  rail.getPoint = (u, target = new THREE.Vector3()) => {
    const right = trackRight(u,coasterCurve.getTangentAt(u));
    return coasterCurve.getPointAt(u, target).addScaledVector(right, side * .34);
  };
  coaster.add(new THREE.Mesh(new THREE.TubeGeometry(rail, 480, .065, 8, true), white));
}
for (let i = 0; i < 120; i++) {
  const tie = new THREE.Group();
  placeOnTrack(tie, i / 120);
  rideBox(tie, .97, .1, .14, 0, -.1, 0);
  coaster.add(tie);
  if (i % 4 === 0 && !(tie.position.z < -6 && Math.abs(tie.position.x) < 3.8 && tie.position.y > 1.6)) {
    const {x,y,z} = tie.position;
    rideBox(coaster, .17, y - .1, .17, x, (y - .1)/2, z);
  }
}

// Raised platform, canopy and steps along the front of the park.
rideBox(coaster, 7, .99, 1.65, 0, .775, 9.45);
rideBox(coaster, 7.3, .16, 3.25, 0, 3.2, 8.8);
for (const x of [-3.3, 0, 3.3]) rideBox(coaster, .13, 2, .13, x, 2.2, 10);
for (let i = 0; i < 5; i++) {
  const height = .99 * (5-i)/6;
  rideBox(coaster, .36, height, 1.5, 3.68 + i*.36, .28 + height/2, 9.45);
}

const coasterCars = Array.from({length: 4}, () => {
  const car = new THREE.Group();
  rideBox(car, 1, .18, 1.05, 0, .28, 0);
  rideBox(car, 1, .59, .1, 0, .6, -.46);
  rideBox(car, 1, .32, .1, 0, .5, .46);
  rideBox(car, 1, .07, .07, 0, .78, .28);
  for (const side of [-1,1]) {
    rideBox(car, .08, .32, 1, side*.46, .51, 0);
    const roller = new THREE.Mesh(new THREE.CylinderGeometry(.115,.115,.14,16), white);
    roller.rotation.z = Math.PI/2;
    roller.position.set(side*.34,.18,0);
    car.add(roller);
  }
  coaster.add(car);
  return car;
});
park.add(coaster);
const carousel = createCarousel();
park.add(carousel.base);

function updatePark(elapsed){
  ferrisWheel.update(elapsed);
  const coasterProgress = (elapsed * 0.065) % 1;
  coasterCars.forEach((car, i) => {
    placeOnTrack(car, (1 + coasterProgress - i * 1.38 / lengthOfTrack) % 1);
  });

  carousel.update(elapsed);

  updateResort(elapsed);
}
return {park,coaster,carousel,coasterCars,rideBox,updatePark};
}
