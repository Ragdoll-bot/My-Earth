import * as THREE from "three";
import { mutedBuilding } from "./town-palette.js";
import { createDistrict } from "./district.js";
export const residence = {x:-11.2,z:-21.78,scale:1.755};
export function addFacade(facadeBox,frame,brass,pane,glow){
for (let floor = 0; floor < 50; floor++) {
  const y = 3.35 + floor * .49;
  facadeBox(brass, 0,y,0,7.45,.045,6.05);
  for (const side of [-1,1]) {
    for (let i=-3;i<=3;i++) {
      const lit = (floor*17+i*13+side*7+100)%11 < 5;
      facadeBox(lit ? glow : frame, i*.97,y+.235,side*2.92,.84,.325,.04);
    }
    for (let i=-2;i<=2;i++) {
      facadeBox((floor+3*i+8)%4===0 ? glow : frame,side>0?3.62:-4.97,y+.23,i*1.1,.05,.31,.89);
    }
    // Alternating corner balconies wrap around the glass tower.
    const x = side*((Math.floor(floor/5)%2) ? 2.02 : 2.48);
    const z = side*3.37;
    facadeBox(frame,x,y,z,2.38,.08,.96);
    facadeBox(pane,x,y+.12,side*3.8,2.38,.18,.055);
    facadeBox(brass,x,y+.225,side*3.8,2.42,.035,.075);
    for (const edge of [-1,1])
      facadeBox(pane,x+edge*1.16,y+.12,z,.055,.18,.87);
  }
}
}
export function addSkyline(world,mansionHeight){
let districtSeed = 77431;
const districtRandom = () => { districtSeed = (districtSeed * 1664525 + 1013904223) >>> 0; return districtSeed / 4294967296; };
const districtPalette = ["#68727a", "#78828a", "#5d6871", "#899198", "#626d76", "#737c83", "#515d66"];
const districtCandidates = [];
for (const x of [-48, -40, -32, -24, 27, 35, 43, 51]) {
  for (const z of [-45, -36, -27, 27, 36, 45]) {
    if (x < 25 && z < 0) continue; // Keep the existing distant city district clear.
    if (Math.abs(x) < 7 || Math.abs(x - 18) < 7) continue; // Road corridors.
    if (Math.abs(z) < 8 || Math.abs(z - 18) < 8) continue;
    if (Math.hypot(x - 5, z - 12) < 21) continue; // The park and its promenades.
    if (x >= -42 && x < 0 && z > 0 && z <= 36) continue; // Shopping center.
    const nearCastle = x < 0 && z < 0 && z >= -36;
    const nearPark = x > 0 && (z === 36 || (x <= 43 && z === 27));
    districtCandidates.push([x > 0 && z < 0 ? x + 36 : x, nearCastle ? z - 36 : nearPark ? z + 27 : x > 0 && z === 45 ? 47 : z]);
  }
}
for (let i = districtCandidates.length - 1; i > 0; i--) {
  const j = Math.floor(districtRandom() * (i + 1));
  [districtCandidates[i], districtCandidates[j]] = [districtCandidates[j], districtCandidates[i]];
}
function addDistrictTower(x, z, floors, gray) {
  const building = new THREE.Group();
  const width = 4.4 + districtRandom() * 1.45;
  const depth = 4.2 + districtRandom() * 1.3;
  const floorHeight = .96;
  const height = floors * floorHeight;
  const facade = new THREE.MeshStandardMaterial({ color: mutedBuilding(gray), roughness: .76, metalness: .12 });
  const tower = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), facade);
  tower.position.y = height / 2; tower.castShadow = true; tower.receiveShadow = true; building.add(tower);
  const sillMaterial = new THREE.MeshStandardMaterial({ color: mutedBuilding(gray).multiplyScalar(1.2), roughness: .58, metalness: .16 });
  const floorBands = new THREE.InstancedMesh(new THREE.BoxGeometry(width + .18, .055, depth + .18), sillMaterial, floors);
  const dummy = new THREE.Object3D();
  for (let floor = 0; floor < floors; floor++) {
    dummy.position.set(0, .65 + floor * floorHeight, 0); dummy.updateMatrix(); floorBands.setMatrixAt(floor, dummy.matrix);
  }
  floorBands.instanceMatrix.needsUpdate = true; building.add(floorBands);
  const cornerGeometry = new THREE.BoxGeometry(.14, height + .18, .14);
  for (const cx of [-1, 1]) for (const cz of [-1, 1]) {
    const rib = new THREE.Mesh(cornerGeometry, sillMaterial);
    rib.position.set(cx * (width / 2 - .08), height / 2, cz * (depth / 2 - .08)); building.add(rib);
  }
  const glassTones = ["#9ba8ad", "#aeb9bd", "#89979e", "#bec6c7"];
  const glass = new THREE.MeshStandardMaterial({ color: mutedBuilding(glassTones[Math.floor(districtRandom() * glassTones.length)]), roughness: .24, metalness: .25, emissive: mutedBuilding("#52616a"), emissiveIntensity: .12 });
  const columns = Math.max(3, Math.floor(width / .92));
  const rows = floors - 1;
  const windowCount = rows * columns * 4;
  const windows = new THREE.InstancedMesh(new THREE.BoxGeometry(.48, .55, .045), glass, windowCount);
  let instance = 0;
  const addWindow = (px, py, pz, rotationY = 0) => {
    dummy.position.set(px, py, pz); dummy.rotation.set(0, rotationY, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
    windows.setMatrixAt(instance++, dummy.matrix);
  };
  for (let floor = 1; floor < floors; floor++) {
    const y = floor * floorHeight - .36;
    for (let column = 0; column < columns; column++) {
      const px = -width / 2 + .55 + column * ((width - 1.1) / Math.max(1, columns - 1));
      const pz = -depth / 2 + .55 + column * ((depth - 1.1) / Math.max(1, columns - 1));
      addWindow(px, y, depth / 2 + .025);
      addWindow(px, y, -depth / 2 - .025, Math.PI);
      addWindow(width / 2 + .025, y, pz, Math.PI / 2);
      addWindow(-width / 2 - .025, y, pz, -Math.PI / 2);
    }
  }
  windows.instanceMatrix.needsUpdate = true; building.add(windows);
  const crown = new THREE.Mesh(new THREE.BoxGeometry(width + .65, .62, depth + .65), sillMaterial);
  crown.position.y = height + .28; building.add(crown);
  const rooftop = new THREE.Mesh(new THREE.BoxGeometry(width * .44, 1.0 + districtRandom(), depth * .42), facade);
  rooftop.position.set(0, height + .95, 0); building.add(rooftop);
  building.position.set(x, 0, z); building.rotation.y = Math.round(districtRandom() * 3) * Math.PI / 2;
  if (!(x < 0 && z === 45) && !(x>57 && z<0)) world.add(building);
}
districtCandidates.slice(0, 24).forEach(([x, z]) => addDistrictTower(x, z, 20 + Math.floor(districtRandom() * 11), districtPalette[Math.floor(districtRandom() * districtPalette.length)]));

const infill = createDistrict(districtCandidates.slice(0,24).filter(([x,z])=>!(x<0 && z===45)),mansionHeight);
world.add(infill);
return infill;
}

export const streets = [
  [-57,-80,-57,72], [57,-80,57,72], [94,-80,94,72],
  [-57,-80,94,-80], [-57,72,94,72],
  [-57,-36,0,-36], [-22.55,-36,-22.55,0], [0,-80,0,-29],
  [-57,38,-42,38], [43.3,40.6,57,40.6],
  [0,40.3,0,72], [18,40.6,18,72],
  [57,-18,94,-18], [57,18,94,18],
  [-57,55,0,55], [-57,-54,0,-54],
];

export function placePark(park,settings){
  park.position.set(21.65,0,22.92);
  park.scale.setScalar(1.21 * (0.728 + THREE.MathUtils.clamp((settings.parkScale ?? 100) / 100, 0, 1) * 0.35));
}
export function downtown(materials){
const city = new THREE.Group();

function addCityRoad(x, z, width, depth) {
  const road = new THREE.Mesh(new THREE.PlaneGeometry(width, depth), materials.asphalt);
  road.rotation.x = Math.PI / 2;
  road.position.set(x, 0.014, z);
  road.receiveShadow = true;
  city.add(road);
}

function addCityCrossing(x, z) {
  for (let i = -3; i <= 3; i++) {
    const stripe = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 2.1), materials.house);
    stripe.rotation.x = Math.PI / 2;
    stripe.position.set(x + i * 0.72, 0.025, z - 2.15);
    city.add(stripe);
  }
}

function addTowerBuilding(x, z, width, depth, height, glass = false) {
  const group = new THREE.Group();
  const buildingMaterial = glass ? materials.glass : materials.house;
  const body = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), buildingMaterial);
  body.position.y = height / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  const rows = Math.max(3, Math.floor(height / 1.15));
  const columns = Math.max(2, Math.floor(width / 1.15));
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      const windowMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.42), materials.window);
      windowMesh.position.set(
        -width / 2 + 0.6 + column * ((width - 1.2) / Math.max(1, columns - 1)),
        0.75 + row * 1.05,
        depth / 2 + 0.006,
      );
      group.add(windowMesh);
    }
  }

  group.position.set(x, 0, z);
  city.add(group);
  return group;
}

function addIlluminatedStrip(group, width, y, z, color = "#f2caa5") {
  const stripMaterial = new THREE.MeshBasicMaterial({ color });
  const strip = new THREE.Mesh(new THREE.BoxGeometry(width, 0.09, 0.08), stripMaterial);
  strip.position.set(0, y, z);
  group.add(strip);
}

function addUmedaSkyBuilding(x, z) {
  const building = new THREE.Group();
  for (const offset of [-2.25, 2.25]) {
    const tower = new THREE.Mesh(new THREE.BoxGeometry(3.2, 19, 3.2), materials.glass);
    tower.position.set(offset, 9.5, 0);
    tower.castShadow = true;
    building.add(tower);

    const cap = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 2.1, 1.2, 24), materials.house);
    cap.position.set(offset, 19.5, 0);
    building.add(cap);
  }

  const skyBridge = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.48, 16, 48), materials.house);
  skyBridge.position.y = 18.3;
  skyBridge.rotation.x = Math.PI / 2;
  skyBridge.scale.set(1, 0.58, 1);
  building.add(skyBridge);

  const bridgeGlass = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 2.8, 0.72, 48), materials.window);
  bridgeGlass.position.y = 18.3;
  building.add(bridgeGlass);

  addIlluminatedStrip(building, 7.2, 18.2, 1.65, "#f5bf90");
  building.position.set(x, 0, z);
  city.add(building);
}

function addGrandFront(x, z) {
  const complex = new THREE.Group();
  const towers = [
    [-3.2, 14, 5.2, 5.2],
    [0, 18, 6.2, 6.2],
    [3.4, 12, 4.8, 5.2],
  ];
  towers.forEach(([offset, height, width, depth]) => {
    const tower = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), materials.glass);
    tower.position.set(offset, height / 2, 0);
    tower.castShadow = true;
    complex.add(tower);
    addIlluminatedStrip(complex, width * 0.82, height * 0.78, depth / 2 + 0.02, "#a8d8e5");
  });
  const podium = new THREE.Mesh(new THREE.BoxGeometry(12.8, 4.2, 7.2), materials.house);
  podium.position.set(0, 2.1, 1.1);
  complex.add(podium);
  addIlluminatedStrip(complex, 11.2, 3.9, 4.65, "#edb7c5");
  complex.position.set(x, 0, z);
  city.add(complex);
}

function addTrafficLight(x, z) {
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 2.8, 8), materials.park);
  pole.position.set(x, 1.4, z);
  city.add(pole);
  const signal = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.72, 0.24), materials.house);
  signal.position.set(x, 2.55, z);
  city.add(signal);
  for (const [offset, color] of [[-0.16, "#d84c56"], [0, "#d8b95f"], [0.16, "#63bb80"]]) {
    const light = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), new THREE.MeshBasicMaterial({ color }));
    light.position.set(x + offset, 2.62, z + 0.13);
    city.add(light);
  }
}

addUmedaSkyBuilding(26, -10);
addGrandFront(17, 6);


addTowerBuilding(42, -9, 5.2, 5.2, 16, true);
addTowerBuilding(42, 2, 6.2, 5.2, 12, false);

for (let i = -4; i <= 4; i++) {
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 8), materials.window);
  lamp.position.set(17 + i * 2.2, 0.8, 12);
  lamp.castShadow = true;
  city.add(lamp);
}

addTrafficLight(18, 0);
addTrafficLight(18, 18);


addCityRoad(18, 0, 4.6, 48);
addCityRoad(-1.5, 18, 45, 4.6);
addCityCrossing(18, 0);
addCityCrossing(18, 18);

city.position.set(-15, 0, -96);
city.scale.setScalar(0.82);
city.renderOrder = 1;
city.traverse((object) => {
  if (!object.isMesh) return;
  object.material = object.material.clone();
  object.frustumCulled = false;
});
return city;
}
