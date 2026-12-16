import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

const canvas = document.querySelector("#earth-canvas");
const isCustomizePage = document.body.dataset.page === "customize";
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0xf7f4f5, 0.018);

const camera = new THREE.PerspectiveCamera(38, innerWidth / innerHeight, 0.1, 100);
camera.position.set(0, 0.15, 8.5);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.enablePan = false;
controls.minDistance = 4.2;
controls.maxDistance = 13;
controls.rotateSpeed = 0.55;
controls.zoomSpeed = 0.7;

const world = new THREE.Group();
world.position.set(2.1, 0.15, 0);
scene.add(world);

const noise = `
  float hash(vec3 p) {
    p = fract(p * .3183099 + .1);
    p *= 17.;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }
  float noise(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3. - 2. * f);
    return mix(mix(mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
                   mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
                   mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
  }
  float fbm(vec3 p) {
    float v = 0.;
    float a = .5;
    for (int i = 0; i < 5; i++) {
      v += a * noise(p);
      p *= 2.03;
      a *= .5;
    }
    return v;
  }
`;

// Keep the original island and sample six separated points on the sphere.
const islands = [new THREE.Vector3(-.32, .14, Math.sqrt(1 - .32 ** 2 - .14 ** 2))];
while (islands.length < 7) {
  const point = new THREE.Vector3().randomDirection();
  if (islands.every(center => center.dot(point) < .75)) islands.push(point);
}

const earthMaterial = new THREE.ShaderMaterial({
  uniforms: {
    islands: { value: islands },
    landColor: { value: new THREE.Color("#f7f4f5") },
    oceanColor: { value: new THREE.Color("#aab9bb") },
    accentColor: { value: new THREE.Color("#edb7c5") },
    sunDirection: { value: new THREE.Vector3(-0.8, 0.35, 0.7).normalize() },
  },
  vertexShader: `
    varying vec3 vNormal;
    varying vec3 vPosition;
    void main() {
      vNormal = normalize(normalMatrix * normal);
      vPosition = position;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
    }
  `,
  fragmentShader: `
    uniform vec3 landColor;
    uniform vec3 oceanColor;
    uniform vec3 accentColor;
    uniform vec3 sunDirection;
    uniform vec3 islands[7];
    varying vec3 vNormal;
    varying vec3 vPosition;
    ${noise}
    void main() {
      vec3 p = normalize(vPosition);
      float continent = fbm(p * 3.1 + vec3(2.3, 1.1, 4.7));
      float detail = fbm(p * 9. + vec3(5.1, 2.7, 1.4));
      float landMask = smoothstep(.46, .56, continent + detail * .13);
      // Shape the coastline before applying the shared terrain colors and relief.
      for (int i = 0; i < 7; i++) {
        vec3 center = islands[i];
        if (dot(p, center) < .975) continue;
        vec3 east = normalize(cross(vec3(0., 1., 0.), center));
        vec2 island = vec2(dot(p, east), dot(p, cross(center, east)));
        if (i == 0) island = p.xy - center.xy;
        vec2 h = mat2(.918, .397, -.397, .918) * island / .063;
        h.y -= .65 * sqrt(abs(h.x)) - .27;
        float coast = length(h) + (noise(p * 68.) - .5) * .15;
        float shore = 1. - smoothstep(.86, 1.06, coast);
        float sea = smoothstep(.078, .19, length(island) + (detail - .5) * .05);
        landMask = max(shore, landMask * sea);
        break;
      }
      vec3 base = mix(oceanColor, landColor, landMask);
      float ridge = smoothstep(.53, .72, detail) * landMask;
      base = mix(base, accentColor, ridge * .24);
      float diffuse = max(dot(vNormal, sunDirection), 0.);
      float rim = pow(1. - max(dot(vNormal, vec3(0.,0.,1.)), 0.), 3.);
      vec3 lit = base * (.42 + diffuse * .72);
      lit += accentColor * rim * .13;
      gl_FragColor = vec4(lit, 1.);
    }
  `,
});

const earth = new THREE.Mesh(new THREE.SphereGeometry(2.25, 128, 128), earthMaterial);
earth.rotation.z = THREE.MathUtils.degToRad(-23.4);
world.add(earth);

const cloudMaterial = new THREE.ShaderMaterial({
  uniforms: {
    density: { value: 0.65 },
    sunDirection: { value: new THREE.Vector3(-0.8, 0.35, 0.7).normalize() },
  },
  vertexShader: `
    varying vec3 vNormal;
    varying vec3 vPosition;
    void main() {
      vNormal = normalize(normalMatrix * normal);
      vPosition = position;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
    }
  `,
  fragmentShader: `
    uniform float density;
    uniform vec3 sunDirection;
    varying vec3 vNormal;
    varying vec3 vPosition;
    ${noise}
    void main() {
      vec3 p = normalize(vPosition);
      float cloud = fbm(p * 5.4 + vec3(8., 2., 3.));
      float band = sin(p.y * 14. + cloud * 3.) * .12;
      float alpha = smoothstep(.56 - density * .12, .68 - density * .12, cloud + band) * density;
      float diffuse = max(dot(vNormal, sunDirection), 0.);
      vec3 color = vec3(.98, .96, .96) * (.55 + diffuse * .55);
      gl_FragColor = vec4(color, alpha * .72);
    }
  `,
  transparent: true,
  depthWrite: false,
  blending: THREE.NormalBlending,
});

const clouds = new THREE.Mesh(new THREE.SphereGeometry(2.29, 128, 128), cloudMaterial);
clouds.rotation.z = earth.rotation.z;
world.add(clouds);

const atmosphereMaterial = new THREE.ShaderMaterial({
  uniforms: {
    density: { value: 0.6 },
    accentColor: { value: new THREE.Color("#edb7c5") },
  },
  vertexShader: `
    varying vec3 vNormal;
    void main() {
      vNormal = normalize(normalMatrix * normal);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
    }
  `,
  fragmentShader: `
    uniform float density;
    uniform vec3 accentColor;
    varying vec3 vNormal;
    void main() {
      float rim = pow(1. - max(dot(vNormal, vec3(0.,0.,1.)), 0.), 3.);
      float alpha = rim * density * .48;
      gl_FragColor = vec4(accentColor, alpha);
    }
  `,
  side: THREE.BackSide,
  transparent: true,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
});

const atmosphere = new THREE.Mesh(new THREE.SphereGeometry(isCustomizePage ? 2.39 : 2.36, 96, 96), atmosphereMaterial);
world.add(atmosphere);

const light = new THREE.DirectionalLight(0xffffff, 2.2);
light.position.set(-5, 3, 6);
scene.add(light);
scene.add(new THREE.AmbientLight(0xf4edf0, 0.45));

const starGeometry = new THREE.BufferGeometry();
const starPositions = [];
for (let i = 0; i < 700; i++) {
  const radius = THREE.MathUtils.randFloat(12, 28);
  const theta = THREE.MathUtils.randFloat(0, Math.PI * 2);
  const phi = Math.acos(THREE.MathUtils.randFloat(-1, 1));
  starPositions.push(
    radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta),
  );
}
starGeometry.setAttribute("position", new THREE.Float32BufferAttribute(starPositions, 3));
const stars = new THREE.Points(
  starGeometry,
  new THREE.PointsMaterial({ color: 0xd6c5c9, size: 0.035, transparent: true, opacity: 0.55 }),
);
scene.add(stars);

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let pointerStart = null;

function updatePointer(event) {
  pointer.x = (event.clientX / innerWidth) * 2 - 1;
  pointer.y = -(event.clientY / innerHeight) * 2 + 1;
}

function isEarthHit(event) {
  updatePointer(event);
  raycaster.setFromCamera(pointer, camera);
  return raycaster.intersectObject(earth, false).length > 0;
}

canvas.addEventListener("pointerdown", (event) => {
  pointerStart = { x: event.clientX, y: event.clientY };
});

canvas.addEventListener("pointerup", (event) => {
  if (!pointerStart) return;
  const moved = Math.hypot(event.clientX - pointerStart.x, event.clientY - pointerStart.y);
  pointerStart = null;
  if (isCustomizePage) return;
  if (moved < 5 && isEarthHit(event)) {
    window.location.href = "./customize.html";
  }
});

canvas.addEventListener("pointermove", (event) => {
  if (isCustomizePage) return;
  canvas.style.cursor = isEarthHit(event) ? "pointer" : "grab";
});

const defaults = {
  land: "#f7f4f5",
  ocean: "#aab9bb",
  accent: "#edb7c5",
  rotation: 0.2,
  clouds: 65,
  atmosphere: 60,
  light: 72,
  autoRotate: true,
  stars: true,
};

let settings = { ...defaults };
try {
  settings = { ...defaults, ...JSON.parse(localStorage.getItem("rose-earth-settings") || "{}") };
} catch {
  settings = { ...defaults };
}

const elements = {
  land: document.querySelector("#land-color"),
  ocean: document.querySelector("#ocean-color"),
  accent: document.querySelector("#accent-color"),
  rotation: document.querySelector("#rotation-speed"),
  clouds: document.querySelector("#cloud-density"),
  atmosphere: document.querySelector("#atmosphere-density"),
  light: document.querySelector("#light-strength"),
  autoRotate: document.querySelector("#auto-rotate"),
  stars: document.querySelector("#stars-toggle"),
};

function saveSettings() {
  localStorage.setItem("rose-earth-settings", JSON.stringify(settings));
}

function applySettings() {
  earthMaterial.uniforms.landColor.value.set(settings.land);
  earthMaterial.uniforms.oceanColor.value.set(settings.ocean);
  earthMaterial.uniforms.accentColor.value.set(settings.accent);
  atmosphereMaterial.uniforms.accentColor.value.set(settings.accent);
  cloudMaterial.uniforms.density.value = settings.clouds / 100;
  atmosphereMaterial.uniforms.density.value = settings.atmosphere / 100;
  light.intensity = settings.light / 100 * 3;
  stars.visible = settings.stars;

  elements.land.value = settings.land;
  elements.ocean.value = settings.ocean;
  elements.accent.value = settings.accent;
  elements.rotation.value = settings.rotation;
  elements.clouds.value = settings.clouds;
  elements.atmosphere.value = settings.atmosphere;
  elements.light.value = settings.light;
  elements.autoRotate.checked = settings.autoRotate;
  elements.stars.checked = settings.stars;

  document.querySelector("#land-value").textContent = settings.land.toUpperCase();
  document.querySelector("#ocean-value").textContent = settings.ocean.toUpperCase();
  document.querySelector("#accent-value").textContent = settings.accent.toUpperCase();
  document.querySelector("#rotation-value").textContent = `${settings.rotation.toFixed(2)}×`;
  document.querySelector("#cloud-value").textContent = `${settings.clouds}%`;
  document.querySelector("#atmosphere-value").textContent = `${settings.atmosphere}%`;
  document.querySelector("#light-value").textContent = `${settings.light}%`;
}

const presets = {
  rose: ["#f7f4f5", "#aab9bb", "#edb7c5"],
  pearl: ["#ffffff", "#d9e4e6", "#9aa8ac"],
  blush: ["#fff8f8", "#f2cbd4", "#e7aab8"],
  dusk: ["#f5f1f4", "#71808a", "#c7aab7"],
};

document.querySelectorAll(".palette").forEach((button) => {
  button.addEventListener("click", () => {
    const [land, ocean, accent] = presets[button.dataset.preset];
    settings = { ...settings, land, ocean, accent };
    document.querySelectorAll(".palette").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    applySettings();
    saveSettings();
  });
});

const onColor = (key) => (event) => {
  settings[key] = event.target.value;
  applySettings();
  saveSettings();
};

elements.land.addEventListener("input", onColor("land"));
elements.ocean.addEventListener("input", onColor("ocean"));
elements.accent.addEventListener("input", onColor("accent"));

const rangeBindings = [
  ["rotation", "rotation", (v) => Number(v)],
  ["clouds", "clouds", (v) => Number(v)],
  ["atmosphere", "atmosphere", (v) => Number(v)],
  ["light", "light", (v) => Number(v)],
];

rangeBindings.forEach(([elementKey, settingKey, parse]) => {
  elements[elementKey].addEventListener("input", (event) => {
    settings[settingKey] = parse(event.target.value);
    applySettings();
    saveSettings();
  });
});

elements.autoRotate.addEventListener("change", (event) => {
  settings.autoRotate = event.target.checked;
  saveSettings();
});

elements.stars.addEventListener("change", (event) => {
  settings.stars = event.target.checked;
  applySettings();
  saveSettings();
});

document.querySelector("#reset-button").addEventListener("click", () => {
  settings = { ...defaults };
  applySettings();
  saveSettings();
});

const customizer = document.querySelector("#customizer");
document.querySelector("#panel-toggle")?.addEventListener("click", () => customizer.classList.toggle("open"));
document.querySelector("#panel-close")?.addEventListener("click", () => {
  if (isCustomizePage) {
    window.location.href = "./index.html";
  } else {
    customizer.classList.remove("open");
  }
});

if (isCustomizePage) {
  customizer.classList.add("open");
}

applySettings();

function resize() {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  world.position.x = innerWidth < 760 ? 0 : isCustomizePage ? -1.45 : 2.1;
  world.position.y = innerWidth < 760 ? -0.9 : 0.15;
  world.scale.setScalar(innerWidth < 760 ? 0.82 : 1);
}

window.addEventListener("resize", resize);
resize();

const clock = new THREE.Clock();
function animate() {
  const delta = clock.getDelta();
  if (settings.autoRotate) {
    earth.rotation.y += delta * settings.rotation * 0.32;
    clouds.rotation.y += delta * settings.rotation * 0.42;
  }
  stars.rotation.y += delta * 0.006;
  controls.update();
  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}

animate();
