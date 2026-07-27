import './style.css';
import * as THREE from 'three';

import { RoomBuilder }       from './environment/RoomBuilder.js';
import { LightingSystem }    from './environment/LightingSystem.js';
import { ParticleSystem }    from './environment/ParticleSystem.js';
import { PostProcessing }    from './graphics/PostProcessing.js';
import { CameraController }  from './graphics/CameraController.js';
import { HUD }               from './ui/HUD.js';
import { ObjectInspector }   from './ui/ObjectInspector.js';
import { ObjExporter }       from './exporters/ObjExporter.js';
import { UnityExporter }     from './exporters/UnityExporter.js';
import { UnrealExporter }    from './exporters/UnrealExporter.js';

// ── State ──────────────────────────────────────────────
let loopState  = 1;

// ── Loading screen ────────────────────────────────────
const loadingScreen = document.getElementById('loading-screen');
const loadingBar    = document.getElementById('loading-bar');
const loadingStatus = document.getElementById('loading-status');

function setLoadProgress(pct, msg) {
  if (loadingBar)    loadingBar.style.width = `${pct}%`;
  if (loadingStatus) loadingStatus.textContent = msg;
}

function hideLoadingScreen() {
  if (loadingScreen) {
    loadingScreen.classList.add('hidden');
    setTimeout(() => loadingScreen.remove(), 900);
  }
}

// ── Renderer ──────────────────────────────────────────
const canvas   = document.getElementById('gl-canvas');
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  powerPreference: 'high-performance',
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type    = THREE.PCFSoftShadowMap;
renderer.toneMapping       = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.75;
renderer.outputColorSpace  = THREE.SRGBColorSpace;

// ── Scene ─────────────────────────────────────────────
const scene  = new THREE.Scene();
scene.background = new THREE.Color(0x121720);
scene.fog        = new THREE.FogExp2(0x121720, 0.003);

// ── Camera (Single-Person First Person) ───────────────
const camera = new THREE.PerspectiveCamera(65, window.innerWidth / window.innerHeight, 0.1, 200);

// ── Async Init ────────────────────────────────────────
async function init() {
  setLoadProgress(15, 'Initializing renderer & first-person physics...');
  await tick();

  setLoadProgress(30, 'Building Chamber 04 temporal environment...');
  await tick();
  const roomBuilder = new RoomBuilder(scene);

  setLoadProgress(48, 'Configuring state-reactive lighting...');
  await tick();
  const lighting = new LightingSystem(scene);
  lighting.applyLoopState(1);

  setLoadProgress(62, 'Spawning chronal particles & volumetric fog...');
  await tick();
  const particles = new ParticleSystem(scene);
  particles.applyLoopState(1);

  setLoadProgress(75, 'Initializing post-processing graphics pipeline...');
  await tick();
  let postFX = null;
  try {
    postFX = new PostProcessing(renderer, scene, camera);
    postFX.applyLoopState(1);
  } catch (e) {
    console.warn('PostProcessing initialized without full shader pipeline', e);
  }

  setLoadProgress(85, 'Binding first-person camera (WASD + SPACE + E)...');
  await tick();
  const camCtrl = new CameraController(camera, canvas);

  setLoadProgress(92, 'Loading interactive objective system...');
  await tick();
  const hud = new HUD();
  hud.applyLoopState(1);

  const inspector = new ObjectInspector(camera, canvas, roomBuilder.getInteractives(), hud, roomBuilder);

  setLoadProgress(100, 'TEMPORAL FACILITY READY — CLICK CANVAS TO PLAY');
  await tick(300);

  // ── Bind Exporters ──────────────────────────────────
  bindExportButtons(scene);

  // ── Window Resize ───────────────────────────────────
  window.addEventListener('resize', () => {
    const w = window.innerWidth, h = window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    postFX?.setSize(w, h);
  });

  // ── Main Render & Update Loop ────────────────────────
  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const t  = clock.elapsedTime;

    // Update FPS camera physics (WASD + Space jump)
    camCtrl.update(dt);

    // Center crosshair raycast & E-key prompt
    inspector.update();

    // Environment updates
    lighting.update(dt, loopState);
    particles.update(dt);
    roomBuilder.update(t, loopState);
    postFX?.update(loopState, t);
    hud.tickFPS();

    if (postFX) {
      postFX.render();
    } else {
      renderer.render(scene, camera);
    }
  }

  hideLoadingScreen();
  animate();
}

// ── Export button binding ─────────────────────────────
function bindExportButtons(scene) {
  const objExp    = new ObjExporter();
  const unityExp  = new UnityExporter();
  const unrealExp = new UnrealExporter();

  const roomData = buildRoomDataArray();

  document.getElementById('exp-obj')?.addEventListener('click', () => objExp.export(scene));
  document.getElementById('exp-unity')?.addEventListener('click', () => unityExp.export(roomData));
  document.getElementById('exp-ue5')?.addEventListener('click', () => unrealExp.export(roomData));
  document.getElementById('exp-json')?.addEventListener('click', () => {
    const json = JSON.stringify({
      facility: 'Σigma-7',
      level: 'B3',
      chamber: '04',
      type: 'Temporal Disruption Laboratory',
      dimensions: { width: 24, height: 8, depth: 18 },
      loopStates: 4,
      objects: roomData,
    }, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href = url; a.download = 'chamber04_blueprint.json'; a.click();
    URL.revokeObjectURL(url);
  });
}

function buildRoomDataArray() {
  return [
    { name: 'Floor',              type: 'box',      pos: [0, -0.15, 0],     scale: [24, 0.3, 18] },
    { name: 'Ceiling',            type: 'box',      pos: [0, 8.0, 0],       scale: [24, 0.3, 18] },
    { name: 'Wall_North',         type: 'box',      pos: [0, 4.0, -9.2],    scale: [24, 8, 0.4]  },
    { name: 'Wall_South',         type: 'box',      pos: [0, 4.0, 9.2],     scale: [24, 8, 0.4]  },
    { name: 'Wall_West',          type: 'box',      pos: [-12.2, 4.0, 0],   scale: [0.4, 8, 18]  },
    { name: 'Platform_East',      type: 'box',      pos: [10, 0.25, 0],     scale: [8, 0.5, 18]  },
    { name: 'ObsDeck_Floor',      type: 'box',      pos: [10, 4.5, 0],      scale: [8, 0.35, 18] },
    { name: 'Catwalk_Plank',      type: 'box',      pos: [0, 6.0, -3],      scale: [16, 0.1, 1.4]},
    { name: 'Reactor_Shell',      type: 'cylinder', pos: [-2, 3.25, 2],     scale: [1.7, 6.5, 1.7]},
    { name: 'Reactor_Core',       type: 'cylinder', pos: [-2, 2.9, 2],      scale: [0.55, 5.8, 0.55]},
    { name: 'Desk_Main',          type: 'box',      pos: [-3, 0.45, -4],    scale: [7, 0.9, 1.2] },
    { name: 'BlastDoor_Frame',    type: 'box',      pos: [-2, 3.6, -9.2],   scale: [4.2, 7.2, 0.5]},
    { name: 'Breaker_Main',       type: 'box',      pos: [-11.5, 2.5, -6],  scale: [1.2, 1.8, 0.22]},
    { name: 'ServerRack_A',       type: 'box',      pos: [10.5, 1.1, 3],    scale: [0.7, 2.2, 0.9]},
    { name: 'ServerRack_B',       type: 'box',      pos: [10.5, 1.1, 4.2],  scale: [0.7, 2.2, 0.9]},
    { name: 'Item_Keycard',       type: 'box',      pos: [-8.3, 0.92, -7.3],scale: [0.25, 0.04, 0.4]},
  ];
}

function tick(ms = 0) {
  return new Promise(r => setTimeout(r, ms));
}

// ── Boot ─────────────────────────────────────────────
init().catch(err => {
  console.error('Init failed:', err);
  if (loadingStatus) loadingStatus.textContent = 'ERROR: ' + err.message;
});
