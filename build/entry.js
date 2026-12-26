import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { HDRLoader } from 'three/examples/jsm/loaders/HDRLoader.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

const canvas = document.getElementById('scene');
const stage = document.querySelector('.stage');
const loaderEl = document.getElementById('loader');
const loaderBar = document.getElementById('loader-bar');

const prefersReduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const isSmall = matchMedia('(max-width: 780px)').matches;
const isTablet = matchMedia('(max-width: 1024px)').matches;

/* ---------- Renderer ---------- */
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: !isSmall,
  powerPreference: 'high-performance',
  alpha: false
});
renderer.setPixelRatio(Math.min(devicePixelRatio, isSmall ? 1.5 : 1.75));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.74;
renderer.shadowMap.enabled = !isSmall;
renderer.shadowMap.type = THREE.PCFShadowMap;

/* ---------- Scene ---------- */
const scene = new THREE.Scene();
scene.background = new THREE.Color('#000000');

const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 1000);

/* ---------- Lights: orange point key + white cone, as in the reference ---------- */
const point = new THREE.PointLight('#ff7600', 22, 14, 2);
point.position.set(0.7, 4.6, 0.6);
scene.add(point);

const spot = new THREE.SpotLight('#ffffff', 95, 0, 0.8, 0.5, 2);
spot.position.set(0, 4.6, -1.2);
spot.castShadow = !isSmall;
spot.shadow.mapSize.set(1024, 1024);
spot.shadow.bias = -0.0008;
spot.target.position.set(0, 1.2, 0);
scene.add(spot, spot.target);

const rim = new THREE.DirectionalLight('#8fb4ff', 0.55);
rim.position.set(-3.5, 2.4, -3);
scene.add(rim);

const fill = new THREE.DirectionalLight('#fff2df', 0.16);
fill.position.set(3, 1.4, 3);
scene.add(fill);

// A whisper of ambient so the darkest metal does not crush to pure black
scene.add(new THREE.HemisphereLight('#2a1a12', '#000000', 0.12));

/* ---------- Environment (HDRI) ---------- */
const pmrem = new THREE.PMREMGenerator(renderer);
pmrem.compileEquirectangularShader();

new HDRLoader().load(
  '/assets/studio.hdr',
  (hdr) => {
    hdr.mapping = THREE.EquirectangularReflectionMapping;
    const env = pmrem.fromEquirectangular(hdr).texture;
    scene.environment = env;
    hdr.dispose();
    pmrem.dispose();
  },
  undefined,
  () => { /* environment is optional: lights already carry the scene */ }
);

/* ---------- Camera rig path, driven by scroll ---------- */
/* Keyframes follow the reference rhythm: wide, closer, close on the face,
   pass to the side, then pull far away. */
const LOOK_X = isSmall ? 0 : isTablet ? -0.7 : -1.55;
const PULL = isSmall ? 1.28 : isTablet ? 1.12 : 1;

const RAW_KEYS = [
  [0.00, [-5.2, 2.2, 6.6], 1.55],
  [0.18, [-2.6, 1.9, 6.6], 1.75],
  [0.36, [1.2, 2.0, 6.8], 2.0],
  [0.54, [4.8, 2.6, 4.6], 2.15],
  [0.72, [5.8, 2.4, -2.4], 1.9],
  [0.88, [1.6, 2.8, -9.2], 1.9],
  [1.00, [-4.4, 3.0, -13.5], 2.1]
];

const KEYS = RAW_KEYS.map(function (k) {
  return {
    t: k[0],
    p: [k[1][0] * PULL, k[1][1] * (isSmall ? 0.92 : 1), k[1][2] * PULL],
    look: [LOOK_X, k[2] * (isSmall ? 0.72 : 1), 0]
  };
});

const camPos = new THREE.Vector3();
const camLook = new THREE.Vector3();
const tmpA = new THREE.Vector3();
const tmpB = new THREE.Vector3();

function samplePath(t) {
  t = Math.min(1, Math.max(0, t));
  let i = 0;
  while (i < KEYS.length - 2 && t > KEYS[i + 1].t) i++;
  const a = KEYS[i];
  const b = KEYS[i + 1];
  const span = b.t - a.t || 1;
  let k = (t - a.t) / span;
  k = k * k * (3 - 2 * k); // smoothstep, like Theatre's eased keys
  tmpA.fromArray(a.p).lerp(tmpB.fromArray(b.p), k);
  camPos.copy(tmpA);
  tmpA.fromArray(a.look).lerp(tmpB.fromArray(b.look), k);
  camLook.copy(tmpA);
}

/* ---------- Scroll progress ---------- */
let progress = 0;
let targetProgress = 0;

function readScroll() {
  const max = document.documentElement.scrollHeight - innerHeight;
  targetProgress = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
}

/* ---------- Post-processing ---------- */
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.22, 0.55, 0.78);
composer.addPass(bloom);
composer.addPass(new OutputPass());

/* ---------- Resize ---------- */
function resize() {
  const w = stage.clientWidth;
  const h = stage.clientHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h, false);
  composer.setSize(w, h);
  bloom.resolution.set(w, h);
}
addEventListener('resize', resize);

/* ---------- Model ---------- */
const gltfLoader = new GLTFLoader();
gltfLoader.setMeshoptDecoder(MeshoptDecoder);

let model = null;

gltfLoader.load(
  '/assets/viking-warrior.glb',
  (gltf) => {
    model = gltf.scene;

    // Normalize scale: 4 units tall, feet at y=0
    const box = new THREE.Box3().setFromObject(model);
    const size = box.getSize(new THREE.Vector3());
    const scale = 4 / (size.y || 1);
    model.scale.setScalar(scale);

    const box2 = new THREE.Box3().setFromObject(model);
    const center = box2.getCenter(new THREE.Vector3());
    model.position.set(-center.x, -box2.min.y, -center.z);

    model.traverse((o) => {
      if (!o.isMesh) return;
      o.castShadow = !isSmall;
      o.receiveShadow = false;
      const m = o.material;
      if (m && 'envMapIntensity' in m) m.envMapIntensity = 0.45;
      if (m) m.needsUpdate = true;
    });

    scene.add(model);
    document.body.classList.add('is-ready');
    if (loaderEl) loaderEl.setAttribute('hidden', '');
  },
  (evt) => {
    if (!loaderBar || !evt.total) return;
    const pct = Math.round((evt.loaded / evt.total) * 100);
    loaderBar.style.width = pct + '%';
  },
  () => {
    if (loaderEl) loaderEl.setAttribute('hidden', '');
    stage.classList.add('is-fallback');
    document.body.classList.add('is-ready');
  }
);

/* ---------- Loop ---------- */
const timer = new THREE.Timer();
timer.connect(document);

function frame(timestamp) {
  timer.update(timestamp);
  const dt = Math.min(timer.getDelta(), 0.05);

  if (!prefersReduced) {
    progress += (targetProgress - progress) * Math.min(1, dt * 6);
  } else {
    progress = 0.36; // fixed framing when motion is reduced
  }

  samplePath(progress);
  camera.position.copy(camPos);
  camera.lookAt(camLook);

  // Slow breathing light so the metal keeps living even when idle
  if (!prefersReduced) {
    const t = timer.getElapsed();
    point.intensity = 22 + Math.sin(t * 0.6) * 2.2;
    bloom.strength = 0.22 + Math.sin(t * 0.4) * 0.02;
  }

  composer.render();
  requestAnimationFrame(frame);
}

addEventListener('scroll', readScroll, { passive: true });
addEventListener('load', readScroll);

resize();
readScroll();
samplePath(progress);
camera.position.copy(camPos);
camera.lookAt(camLook);
requestAnimationFrame(frame);
