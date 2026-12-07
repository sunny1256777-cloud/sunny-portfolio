import * as THREE from 'three';
import {
  QUALITY_PRESETS,
  initRenderer,
  createTextures,
  createMaterials,
  setupLighting
} from './textures.js';
import { createHelpers } from './helpers.js';
import { buildExterior } from './exterior.js';
import { buildInteriors } from './interiors.js';
import { createVillaFilmController } from './film.js';

// =============================================================================
// 1. ARCHITECTURAL CAMERA PRESETS (15 views matched to reference sheet)
// =============================================================================
const CAMERA_PRESETS = [
  // Exterior & Roof (7)
  {
    id: 'front',
    label: 'Front',
    category: 'exterior',
    pos: [0.0, 5.2, 26.8],
    target: [0.0, 5.5, 1.5],
    fov: 40,
    cutaway: 'full',
    neighborsVisible: true,
    streetVisible: true
  },
  {
    id: 'front_right',
    label: 'Front-Right',
    category: 'exterior',
    pos: [14.2, 5.2, 22.4],
    target: [0.4, 5.5, 1.2],
    fov: 41,
    cutaway: 'full',
    neighborsVisible: false,
    streetVisible: true
  },
  {
    id: 'aerial_3d',
    label: 'Aerial 3D',
    category: 'exterior',
    pos: [-12.2, 16.4, 18.6],
    target: [0.3, 4.8, 0.4],
    fov: 42,
    cutaway: 'full',
    neighborsVisible: true,
    streetVisible: true
  },
  {
    id: 'left_side',
    label: 'Left Side',
    category: 'exterior',
    pos: [-24.5, 5.6, -0.4],
    target: [0.0, 5.6, -0.4],
    fov: 42,
    cutaway: 'full',
    neighborsVisible: false,
    streetVisible: true
  },
  {
    id: 'rear',
    label: 'Rear',
    category: 'exterior',
    pos: [0.0, 5.0, -23.0],
    target: [0.0, 5.3, -2.5],
    fov: 40,
    cutaway: 'full',
    neighborsVisible: true,
    streetVisible: true
  },
  {
    id: 'right_side',
    label: 'Right Side',
    category: 'exterior',
    pos: [24.5, 5.6, -0.4],
    target: [0.0, 5.6, -0.4],
    fov: 42,
    cutaway: 'full',
    neighborsVisible: false,
    streetVisible: true
  },
  {
    id: 'roof_top',
    label: 'Roof Top',
    category: 'exterior',
    pos: [0.0, 29.8, 2.4],
    target: [0.0, 9.8, 0.2],
    fov: 42,
    cutaway: 'terrace',
    neighborsVisible: true,
    streetVisible: true
  },

  // 3D Cutaway Plans (3)
  {
    id: 'ground_plan',
    label: 'Ground Plan',
    category: 'plans',
    pos: [0.0, 18.8, 11.6],
    target: [0.0, 0.8, 0.4],
    fov: 42,
    cutaway: 'ground',
    neighborsVisible: false,
    streetVisible: false
  },
  {
    id: 'first_plan',
    label: '1st Floor Plan',
    category: 'plans',
    pos: [0.0, 20.8, 11.8],
    target: [0.0, 3.8, -0.2],
    fov: 42,
    cutaway: 'first',
    neighborsVisible: false,
    streetVisible: false
  },
  {
    id: 'second_plan',
    label: '2nd Floor Plan',
    category: 'plans',
    pos: [0.0, 24.0, 11.8],
    target: [0.0, 7.0, -0.2],
    fov: 42,
    cutaway: 'second',
    neighborsVisible: false,
    streetVisible: false
  },

  // Interior Showcase & Detail (5)
  {
    id: 'living_room',
    label: 'Living Room',
    category: 'interiors',
    pos: [0.65, 1.62, 0.72],
    target: [-2.75, 1.38, 2.95],
    fov: 54,
    cutaway: 'full',
    neighborsVisible: true,
    streetVisible: true,
    isInterior: true
  },
  {
    id: 'dining_kitchen',
    label: 'Dining & Kitchen',
    category: 'interiors',
    pos: [-0.35, 1.64, 0.35],
    target: [-2.45, 1.32, -3.55],
    fov: 54,
    cutaway: 'full',
    neighborsVisible: true,
    streetVisible: true,
    isInterior: true
  },
  {
    id: 'master_bedroom',
    label: 'Master Bedroom',
    category: 'interiors',
    pos: [0.55, 7.82, 0.72],
    target: [-3.15, 7.52, 2.55],
    fov: 54,
    cutaway: 'full',
    neighborsVisible: true,
    streetVisible: true,
    isInterior: true
  },
  {
    id: 'terrace_lounge',
    label: 'Terrace Lounge',
    category: 'interiors',
    pos: [0.25, 11.15, 3.20],
    target: [-2.15, 10.30, 0.75],
    fov: 52,
    cutaway: 'full',
    neighborsVisible: true,
    streetVisible: true,
    isInterior: true
  },
  {
    id: 'macro_detail',
    label: 'Macro Detail',
    category: 'interiors',
    pos: [4.35, 4.65, 8.25],
    target: [3.05, 4.35, 5.45],
    fov: 34,
    cutaway: 'full',
    neighborsVisible: true,
    streetVisible: true
  }
];

const PRESET_MAP = new Map(CAMERA_PRESETS.map((p) => [p.id, p]));

// =============================================================================
// 2. DOM REFERENCES & LOADING PROGRESS
// =============================================================================
const canvas = document.getElementById('villa-canvas');
const loadingOverlay = document.getElementById('loading-overlay');
const loadingBar = document.getElementById('loading-bar-fill');
const loadingStatus = document.getElementById('loading-status');

const categoryTabs = document.querySelectorAll('#category-tabs .cat-tab');
const presetChipsEl = document.getElementById('preset-chips');
const controlsToggleBtn = document.getElementById('btn-controls-toggle');
const controlsDrawer = document.getElementById('controls-drawer');
const drawerCloseBtn = document.getElementById('btn-drawer-close');
const playFilmBtn = document.getElementById('btn-play-film');
const walkModeBtn = document.getElementById('btn-walk-mode');
const walkExitBtn = document.getElementById('btn-walk-exit');
const interactPromptEl = document.getElementById('interact-prompt');

const cutawayBtns = document.querySelectorAll('#cutaway-controls .ctrl-chip');
const lightingBtns = document.querySelectorAll('#lighting-controls .ctrl-chip');
const qualityBtns = document.querySelectorAll('#quality-controls .ctrl-chip');
const gateToggleBtn = document.getElementById('btn-gate-toggle');
const gateStateLabel = document.getElementById('gate-state-label');
const lightsToggleBtn = document.getElementById('btn-lights-toggle');
const lightsStateLabel = document.getElementById('lights-state-label');

const touchWalkPad = document.getElementById('touch-walk-pad');
const joystickKnob = document.getElementById('joystick-knob');
const touchJumpBtn = document.getElementById('btn-walk-jump');

function setProgress(pct, msg) {
  if (loadingBar) loadingBar.style.width = `${pct}%`;
  if (loadingStatus && msg) loadingStatus.textContent = msg;
}

// =============================================================================
// 3. INITIALIZE SCENE, LOOKDEV, EXTERIOR & INTERIORS
// =============================================================================
setProgress(22, 'Initializing WebGL2 & SSAO studio pipeline…');
const {
  renderer,
  scene,
  camera,
  orbit,
  renderFrame,
  markDirty,
  setQuality,
  getQuality,
  setSize
} = initRenderer(canvas);

// Allow gentle architectural upward tilt in Front/Interior views while keeping outdoor ground safe
orbit.maxPolarAngle = Math.PI * 0.62;

setProgress(45, 'Generating high-resolution procedural PBR maps…');
const maxAniso = renderer.capabilities.getMaxAnisotropy();
const tex = createTextures(maxAniso);
const mats = createMaterials(tex);
const lightingCtrl = setupLighting(scene);

const colliders = [];
const interactables = [];
const helpers = createHelpers(scene, colliders, tex, mats);

setProgress(68, 'Constructing multi-story interiors & terrace lounge…');
const interiors = buildInteriors({ scene, tex, mats, helpers, colliders, interactables });

setProgress(84, 'Constructing Modern Green Villa exterior & 191 gateway…');
const exterior = buildExterior({
  scene,
  tex,
  mats,
  helpers,
  colliders,
  interactables,
  floorGroups: interiors.floorGroups
});

// Wire driveway gate meshes into interactable raycasting for Walk Mode
const gateInteractable = interactables.find((item) => item.id === 'driveway_gate');
if (gateInteractable && exterior.gateGroup) {
  exterior.gateGroup.traverse((child) => {
    if (child.isMesh) child.userData.interactable = gateInteractable;
  });
}

// =============================================================================
// 4. APPLICATION STATE & ARCHITECTURAL CONTROLLERS
// =============================================================================
let activeCategory = 'exterior';
let activePresetId = 'front';
let activeCutaway = 'full';
let activeLighting = 'golden';
let lightsEnabled = true;
let gateTargetOpen = 0;
let gateAnimCurrent = 0;

let walkMode = false;
let cameraTween = null;

function setEnvironmentVisibility(streetVisible = true, neighborsVisible = true) {
  if (exterior.streetGroup) {
    exterior.streetGroup.visible = streetVisible;
    if (exterior.streetGroup.userData.neighborsGroup) {
      exterior.streetGroup.userData.neighborsGroup.visible = neighborsVisible;
    }
  }
}

function syncChipActive(buttons, attr, val) {
  buttons.forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset[attr] === val);
  });
}

function applyCutaway(mode = 'full', silent = false) {
  activeCutaway = mode;
  interiors.setActiveCutaway(mode);
  syncChipActive(cutawayBtns, 'cutaway', mode);
  if (!silent) {
    markDirty(4, true);
  }
}

function applyLighting(mode = 'golden', silent = false) {
  activeLighting = mode;
  lightingCtrl.setLightingPreset(mode);
  syncChipActive(lightingBtns, 'lighting', mode);
  if (!silent) {
    markDirty(4, true);
  }
}

function applyLightsOn(enabled, silent = false) {
  lightsEnabled = Boolean(enabled);
  lightingCtrl.setArchitecturalLights(lightsEnabled);
  interiors.setInteriorLights(lightsEnabled);
  exterior.sconceCones?.setLit?.(lightsEnabled);
  if (lightsToggleBtn) {
    lightsToggleBtn.classList.toggle('is-on', lightsEnabled);
    lightsToggleBtn.setAttribute('aria-pressed', String(lightsEnabled));
  }
  if (lightsStateLabel) lightsStateLabel.textContent = lightsEnabled ? 'On' : 'Off';
  if (!silent) {
    markDirty(4, false);
  }
}

function applyGateOpen(openOrProgress, immediate = false) {
  const val = typeof openOrProgress === 'number'
    ? Math.max(0, Math.min(1, openOrProgress))
    : (openOrProgress ? 1 : 0);
  gateTargetOpen = val;
  if (immediate) {
    gateAnimCurrent = val;
    exterior.setGateOpen(val);
  }
  const isOpen = val > 0.5;
  if (gateToggleBtn) {
    gateToggleBtn.classList.toggle('is-on', isOpen);
    gateToggleBtn.setAttribute('aria-pressed', String(isOpen));
  }
  if (gateStateLabel) gateStateLabel.textContent = isOpen ? 'Open' : 'Closed';
  markDirty(4, true);
}

function applyQualityPreset(mode) {
  if (!QUALITY_PRESETS[mode]) return;
  setQuality(mode);
  syncChipActive(qualityBtns, 'quality', mode);
  markDirty(4, true);
}

// =============================================================================
// 5. PRESET NAVIGATION & SMOOTH CAMERA TWEEN
// =============================================================================
function renderPresetChips() {
  if (!presetChipsEl) return;
  presetChipsEl.innerHTML = '';
  const list = CAMERA_PRESETS.filter((p) => p.category === activeCategory);
  for (const preset of list) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'preset-btn' + (preset.id === activePresetId ? ' is-active' : '');
    btn.dataset.preset = preset.id;
    btn.textContent = preset.label;
    btn.addEventListener('click', () => selectPreset(preset.id));
    presetChipsEl.appendChild(btn);
  }
}

function setCategory(cat) {
  activeCategory = cat;
  categoryTabs.forEach((tab) => {
    tab.classList.toggle('is-active', tab.dataset.category === cat);
  });
  renderPresetChips();
}

function selectPreset(presetId, immediate = false) {
  const preset = PRESET_MAP.get(presetId);
  if (!preset) return;

  if (walkMode) setWalkMode(false);
  if (filmController.isOpen) filmController.stop();

  activePresetId = preset.id;
  if (preset.category !== activeCategory) {
    setCategory(preset.category);
  } else {
    presetChipsEl?.querySelectorAll('.preset-btn').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.preset === preset.id);
    });
  }

  setEnvironmentVisibility(preset.streetVisible, preset.neighborsVisible);
  applyCutaway(preset.cutaway, false);

  orbit.maxPolarAngle = preset.isInterior ? Math.PI * 0.85 : Math.PI * 0.62;

  const targetPos = new THREE.Vector3(...preset.pos);
  const targetLook = new THREE.Vector3(...preset.target);

  if (immediate) {
    cameraTween = null;
    camera.position.copy(targetPos);
    camera.fov = preset.fov;
    camera.updateProjectionMatrix();
    orbit.target.copy(targetLook);
    orbit.update();
    markDirty(4, true);
    renderFrame(true);
    return;
  }

  cameraTween = {
    startPos: camera.position.clone(),
    endPos: targetPos,
    startTgt: orbit.target.clone(),
    endTgt: targetLook,
    startFov: camera.fov,
    endFov: preset.fov,
    elapsed: 0,
    duration: 0.72
  };
  markDirty(6, true);
}

// =============================================================================
// 6. FIRST-PERSON WALK MODE (WASD + COLLIDERS + STAIRS + MOBILE TOUCH PAD)
// =============================================================================
const walkState = {
  pos: new THREE.Vector3(3.0, 0.14, 10.6),
  velY: 0,
  yaw: 0,
  pitch: 0.04,
  grounded: true,
  keys: new Set(),
  joyX: 0,
  joyY: 0,
  pointerDragging: false,
  lastPointerX: 0,
  lastPointerY: 0,
  joyPointerId: null
};

const PLAYER_RADIUS = 0.26;
const PLAYER_EYE_H = 1.62;
const PLAYER_HEIGHT = 1.76;
const STEP_HEIGHT = 0.36;

function isPointBlocked(nx, footY, nz) {
  const headY = footY + PLAYER_HEIGHT;
  const checkTopMin = footY + STEP_HEIGHT;

  // Dynamic closed gate block across driveway gap (X: 1.82..4.18, Z: 7.36..7.64)
  if (gateAnimCurrent < 0.55) {
    if (nx + PLAYER_RADIUS > 1.82 && nx - PLAYER_RADIUS < 4.18 && nz + PLAYER_RADIUS > 7.36 && nz - PLAYER_RADIUS < 7.64 && footY < 2.2) {
      return true;
    }
  }

  for (let i = 0; i < colliders.length; i++) {
    const c = colliders[i];
    if (c.maxY <= checkTopMin || c.minY >= headY) continue;
    if (
      nx + PLAYER_RADIUS > c.minX &&
      nx - PLAYER_RADIUS < c.maxX &&
      nz + PLAYER_RADIUS > c.minZ &&
      nz - PLAYER_RADIUS < c.maxZ
    ) {
      return true;
    }
  }
  return false;
}

function getFloorSupportY(x, footY, z) {
  const inPlot = Math.abs(x) <= 4.6 && Math.abs(z) <= 7.6;
  let support = inPlot ? 0.14 : 0.02;
  const stepReach = footY + STEP_HEIGHT + 0.04;

  for (let i = 0; i < colliders.length; i++) {
    const c = colliders[i];
    if (c.maxY > stepReach) continue;
    if (x + 0.14 > c.minX && x - 0.14 < c.maxX && z + 0.14 > c.minZ && z - 0.14 < c.maxZ) {
      if (c.maxY > support) {
        support = c.maxY;
      }
    }
  }
  return support;
}

function setWalkMode(enabled) {
  walkMode = Boolean(enabled);
  document.body.classList.toggle('is-walking', walkMode);
  document.getElementById('walk-hud')?.setAttribute('aria-hidden', walkMode ? 'false' : 'true');
  walkModeBtn?.classList.toggle('is-active', walkMode);
  walkModeBtn?.setAttribute('aria-pressed', String(walkMode));

  const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0 || window.innerWidth <= 780;
  document.body.classList.toggle('is-touch-ui', isTouch);

  if (walkMode) {
    if (filmController.isOpen) filmController.stop();
    cameraTween = null;
    orbit.enabled = false;
    setEnvironmentVisibility(true, true);
    applyCutaway('full', true);
    applyGateOpen(1, false); // swing gate open welcomingly on walk start

    // Start smoothly either inside current interior level or on front street facing 191 gate
    const activePreset = PRESET_MAP.get(activePresetId);
    if (activePreset?.isInterior) {
      walkState.pos.set(camera.position.x, Math.max(0.14, camera.position.y - PLAYER_EYE_H), camera.position.z);
    } else {
      walkState.pos.set(3.0, 0.14, 10.6);
      walkState.yaw = 0;
      walkState.pitch = 0.04;
    }
    walkState.velY = 0;
    walkState.grounded = true;
    camera.fov = 60;
    camera.updateProjectionMatrix();
    updateWalkCameraTransform();
    markDirty(4, true);
  } else {
    orbit.enabled = true;
    walkState.keys.clear();
    walkState.joyX = 0;
    walkState.joyY = 0;
    if (document.pointerLockElement === canvas) {
      document.exitPointerLock?.();
    }
    if (interactPromptEl) interactPromptEl.classList.remove('is-visible');
    selectPreset(activePresetId, false);
  }
}

function updateWalkCameraTransform() {
  const eyeY = walkState.pos.y + PLAYER_EYE_H;
  camera.position.set(walkState.pos.x, eyeY, walkState.pos.z);
  const lookDir = new THREE.Vector3(
    -Math.sin(walkState.yaw) * Math.cos(walkState.pitch),
    Math.sin(walkState.pitch),
    -Math.cos(walkState.yaw) * Math.cos(walkState.pitch)
  );
  camera.lookAt(walkState.pos.x + lookDir.x, eyeY + lookDir.y, walkState.pos.z + lookDir.z);
}

const raycaster = new THREE.Raycaster();
const centerNdc = new THREE.Vector2(0, 0);
let hoveredInteractable = null;

function updateWalkRaycast() {
  if (!walkMode) return;
  raycaster.setFromCamera(centerNdc, camera);
  raycaster.far = 3.8;
  const hits = raycaster.intersectObjects(scene.children, true);
  let found = null;
  for (let i = 0; i < hits.length; i++) {
    let obj = hits[i].object;
    while (obj) {
      if (obj.userData && obj.userData.interactable) {
        found = obj.userData.interactable;
        break;
      }
      obj = obj.parent;
    }
    if (found) break;
  }
  hoveredInteractable = found;
  if (interactPromptEl) {
    if (found) {
      interactPromptEl.textContent = `Press E · ${found.label || found.name}`;
      interactPromptEl.classList.add('is-visible');
    } else {
      interactPromptEl.classList.remove('is-visible');
    }
  }
}

function triggerHoveredInteractable() {
  if (!hoveredInteractable) return;
  if (hoveredInteractable.id === 'driveway_gate') {
    applyGateOpen(gateTargetOpen > 0.5 ? 0 : 1);
  } else {
    hoveredInteractable.toggle?.();
  }
  markDirty(4, true);
}

function updateWalkPhysics(dt) {
  if (!walkMode) return false;
  const stepDt = Math.min(dt, 0.05);

  let forward = 0;
  let strafe = 0;
  if (walkState.keys.has('KeyW') || walkState.keys.has('ArrowUp')) forward += 1;
  if (walkState.keys.has('KeyS') || walkState.keys.has('ArrowDown')) forward -= 1;
  if (walkState.keys.has('KeyA') || walkState.keys.has('ArrowLeft')) strafe -= 1;
  if (walkState.keys.has('KeyD') || walkState.keys.has('ArrowRight')) strafe += 1;

  forward -= walkState.joyY;
  strafe += walkState.joyX;

  const mag = Math.hypot(forward, strafe);
  let moved = false;

  if (mag > 0.02) {
    const nf = forward / Math.max(1, mag);
    const ns = strafe / Math.max(1, mag);
    const speed = walkState.keys.has('ShiftLeft') || walkState.keys.has('ShiftRight') ? 5.2 : 3.35;

    const sinY = Math.sin(walkState.yaw);
    const cosY = Math.cos(walkState.yaw);
    const dx = (-sinY * nf + cosY * ns) * speed * stepDt;
    const dz = (-cosY * nf - sinY * ns) * speed * stepDt;

    if (!isPointBlocked(walkState.pos.x + dx, walkState.pos.y, walkState.pos.z)) {
      walkState.pos.x = Math.max(-24, Math.min(24, walkState.pos.x + dx));
      moved = true;
    }
    if (!isPointBlocked(walkState.pos.x, walkState.pos.y, walkState.pos.z + dz)) {
      walkState.pos.z = Math.max(-22, Math.min(24, walkState.pos.z + dz));
      moved = true;
    }
  }

  // Gravity & floor/stair stepping
  walkState.velY -= 14.5 * stepDt;
  walkState.pos.y += walkState.velY * stepDt;

  const supportY = getFloorSupportY(walkState.pos.x, walkState.pos.y, walkState.pos.z);
  if (walkState.pos.y <= supportY) {
    if (Math.abs(walkState.pos.y - supportY) > 0.002) moved = true;
    walkState.pos.y = supportY;
    walkState.velY = 0;
    walkState.grounded = true;
  } else {
    walkState.grounded = false;
    moved = true;
  }

  updateWalkCameraTransform();
  updateWalkRaycast();
  if (moved) markDirty(2, false);
  return moved;
}

// =============================================================================
// 7. CINEMA FILM CONTROLLER (34s 6-ACT SHOWCASE)
// =============================================================================
const filmController = createVillaFilmController({
  camera,
  orbit,
  renderFrame,
  markDirty,
  applyCutaway,
  applyLighting,
  applyLightsOn,
  applyGateOpen,
  setEnvironmentVisibility,
  getSnapshotState: () => ({
    presetId: activePresetId,
    cutaway: activeCutaway,
    lighting: activeLighting,
    lightsEnabled,
    gateTargetOpen
  }),
  restoreSnapshotState: (snap) => {
    applyLighting(snap.lighting, true);
    applyLightsOn(snap.lightsEnabled, true);
    applyGateOpen(snap.gateTargetOpen, true);
    selectPreset(snap.presetId || 'front', true);
  },
  onFilmActiveChange: (isActive) => {
    if (isActive && walkMode) {
      walkMode = false;
      document.body.classList.remove('is-walking');
    }
    orbit.enabled = !isActive && !walkMode;
  }
});

// =============================================================================
// 8. UI EVENTS, KEYBOARD SHORTCUTS & TOUCH JOYSTICK
// =============================================================================
categoryTabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    const cat = tab.dataset.category;
    setCategory(cat);
    const firstInCat = CAMERA_PRESETS.find((p) => p.category === cat);
    if (firstInCat) selectPreset(firstInCat.id);
  });
});

function toggleControlsDrawer(forceState = null) {
  if (!controlsDrawer || !controlsToggleBtn) return;
  const open = forceState !== null ? Boolean(forceState) : !controlsDrawer.classList.contains('is-open');
  controlsDrawer.classList.toggle('is-open', open);
  controlsDrawer.setAttribute('aria-hidden', open ? 'false' : 'true');
  controlsToggleBtn.classList.toggle('is-active', open);
  controlsToggleBtn.setAttribute('aria-expanded', String(open));
}

controlsToggleBtn?.addEventListener('click', () => toggleControlsDrawer());
drawerCloseBtn?.addEventListener('click', () => toggleControlsDrawer(false));

cutawayBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const mode = btn.dataset.cutaway;
    applyCutaway(mode);
  });
});

lightingBtns.forEach((btn) => {
  btn.addEventListener('click', () => applyLighting(btn.dataset.lighting));
});

qualityBtns.forEach((btn) => {
  btn.addEventListener('click', () => applyQualityPreset(btn.dataset.quality));
});

gateToggleBtn?.addEventListener('click', () => {
  applyGateOpen(gateTargetOpen > 0.5 ? 0 : 1);
});

lightsToggleBtn?.addEventListener('click', () => {
  applyLightsOn(!lightsEnabled);
});

playFilmBtn?.addEventListener('click', () => {
  toggleControlsDrawer(false);
  filmController.start(0);
});

walkModeBtn?.addEventListener('click', () => setWalkMode(!walkMode));
walkExitBtn?.addEventListener('click', () => setWalkMode(false));

// Canvas pointer look in Walk Mode + PointerLock support + Orbit dirty tracking
canvas.addEventListener('pointerdown', (e) => {
  if (!walkMode) return;
  walkState.pointerDragging = true;
  walkState.lastPointerX = e.clientX;
  walkState.lastPointerY = e.clientY;
  if (e.pointerType === 'mouse' && !document.pointerLockElement && canvas.requestPointerLock) {
    try {
      canvas.requestPointerLock();
    } catch {
      // Ignore pointer lock rejection in headless/sandboxed environments
    }
  }
});

window.addEventListener('pointermove', (e) => {
  if (!walkMode) return;
  if (document.pointerLockElement === canvas) {
    walkState.yaw -= e.movementX * 0.0024;
    walkState.pitch = Math.max(-1.15, Math.min(1.15, walkState.pitch - e.movementY * 0.0024));
    updateWalkCameraTransform();
    markDirty(2, false);
  } else if (walkState.pointerDragging && e.pointerId !== walkState.joyPointerId) {
    const dx = e.clientX - walkState.lastPointerX;
    const dy = e.clientY - walkState.lastPointerY;
    walkState.lastPointerX = e.clientX;
    walkState.lastPointerY = e.clientY;
    walkState.yaw -= dx * 0.0042;
    walkState.pitch = Math.max(-1.15, Math.min(1.15, walkState.pitch - dy * 0.0042));
    updateWalkCameraTransform();
    markDirty(2, false);
  }
});

window.addEventListener('pointerup', (e) => {
  if (e.pointerId !== walkState.joyPointerId) {
    walkState.pointerDragging = false;
  }
});

// Touch Joystick (#touch-walk-pad)
function updateJoystickFromClient(clientX, clientY) {
  if (!touchWalkPad || !joystickKnob) return;
  const rect = touchWalkPad.getBoundingClientRect();
  const cx = rect.left + rect.width * 0.5;
  const cy = rect.top + rect.height * 0.5;
  const maxR = 34;
  let dx = clientX - cx;
  let dy = clientY - cy;
  const dist = Math.hypot(dx, dy);
  if (dist > maxR) {
    dx = (dx / dist) * maxR;
    dy = (dy / dist) * maxR;
  }
  walkState.joyX = dx / maxR;
  walkState.joyY = dy / maxR;
  joystickKnob.style.transform = `translate(${dx}px, ${dy}px)`;
}

function resetJoystick() {
  walkState.joyPointerId = null;
  walkState.joyX = 0;
  walkState.joyY = 0;
  if (joystickKnob) joystickKnob.style.transform = 'translate(0px, 0px)';
}

touchWalkPad?.addEventListener('pointerdown', (e) => {
  e.stopPropagation();
  walkState.joyPointerId = e.pointerId;
  touchWalkPad.setPointerCapture?.(e.pointerId);
  updateJoystickFromClient(e.clientX, e.clientY);
});

touchWalkPad?.addEventListener('pointermove', (e) => {
  if (e.pointerId !== walkState.joyPointerId) return;
  e.stopPropagation();
  updateJoystickFromClient(e.clientX, e.clientY);
});

touchWalkPad?.addEventListener('pointerup', (e) => {
  if (e.pointerId === walkState.joyPointerId) resetJoystick();
});
touchWalkPad?.addEventListener('pointercancel', resetJoystick);

touchJumpBtn?.addEventListener('pointerdown', (e) => {
  e.stopPropagation();
  if (walkMode && walkState.grounded) {
    walkState.velY = 4.9;
    walkState.grounded = false;
  }
});

// Keyboard shortcuts
window.addEventListener('keydown', (e) => {
  if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;

  if (walkMode) {
    walkState.keys.add(e.code);
    if (e.code === 'Space' && walkState.grounded) {
      e.preventDefault();
      walkState.velY = 4.9;
      walkState.grounded = false;
    }
    if (e.code === 'KeyE') {
      triggerHoveredInteractable();
    }
  }

  if (e.code === 'KeyV') {
    setWalkMode(!walkMode);
  } else if (e.code === 'KeyF') {
    if (filmController.isOpen) {
      filmController.stop();
    } else {
      filmController.start(0);
    }
  } else if (e.code === 'Escape') {
    if (filmController.isOpen) filmController.stop();
    else if (walkMode) setWalkMode(false);
    else toggleControlsDrawer(false);
  } else if (e.code === 'KeyG') {
    applyGateOpen(gateTargetOpen > 0.5 ? 0 : 1);
  } else if (e.code === 'KeyL') {
    applyLightsOn(!lightsEnabled);
  } else if (e.key >= '1' && e.key <= '9') {
    const idx = Number(e.key) - 1;
    if (CAMERA_PRESETS[idx]) {
      selectPreset(CAMERA_PRESETS[idx].id);
    }
  }
});

window.addEventListener('keyup', (e) => {
  walkState.keys.delete(e.code);
});

// Orbit interaction dirty signaling & floor clamp
orbit.addEventListener('change', () => {
  if (!walkMode && !filmController.isOpen && !cameraTween) {
    if (camera.position.y < 0.25) camera.position.y = 0.25;
    markDirty(3, false);
  }
});

window.addEventListener('resize', () => {
  setSize(window.innerWidth, window.innerHeight);
  markDirty(3, false);
});

// =============================================================================
// 9. INITIAL RENDER (DEFERRED AFTER PAINT), LOADER FADE-OUT & ANIMATION LOOP
// =============================================================================
function configureInitialViewState() {
  renderPresetChips();
  applyQualityPreset(getQuality());
  applyLighting('golden', true);
  applyLightsOn(true, true);
  applyGateOpen(0, true);

  const front = PRESET_MAP.get('front');
  if (front) {
    activePresetId = front.id;
    setEnvironmentVisibility(front.streetVisible, front.neighborsVisible);
    applyCutaway(front.cutaway, true);
    orbit.maxPolarAngle = Math.PI * 0.62;
    camera.position.set(...front.pos);
    camera.fov = front.fov;
    camera.updateProjectionMatrix();
    orbit.target.set(...front.target);
    orbit.update();
  }
}

configureInitialViewState();

window.__VILLA_APP__ = {
  presets: CAMERA_PRESETS.map((p) => p.id),
  selectPreset,
  setCategory,
  setCutaway: applyCutaway,
  setLighting: applyLighting,
  setQuality: applyQualityPreset,
  setGateOpen: applyGateOpen,
  setLightsOn: applyLightsOn,
  setWalkMode,
  getQuality,
  renderFrame
};

let prevTime = performance.now();

function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min(0.08, Math.max(0.001, (now - prevTime) / 1000));
  prevTime = now;

  // Smooth driveway gate animation outside film mode
  if (!filmController.isOpen && Math.abs(gateAnimCurrent - gateTargetOpen) > 0.002) {
    gateAnimCurrent += (gateTargetOpen - gateAnimCurrent) * Math.min(1, dt * 6.5);
    if (Math.abs(gateAnimCurrent - gateTargetOpen) <= 0.002) {
      gateAnimCurrent = gateTargetOpen;
    }
    exterior.setGateOpen(gateAnimCurrent);
    markDirty(2, true);
  }

  // Smooth camera preset transition
  if (cameraTween && !filmController.isOpen && !walkMode) {
    cameraTween.elapsed += dt;
    const raw = Math.min(1, cameraTween.elapsed / cameraTween.duration);
    const ease = raw < 0.5 ? 4 * raw * raw * raw : 1 - Math.pow(-2 * raw + 2, 3) / 2;

    camera.position.lerpVectors(cameraTween.startPos, cameraTween.endPos, ease);
    orbit.target.lerpVectors(cameraTween.startTgt, cameraTween.endTgt, ease);
    const nextFov = cameraTween.startFov + (cameraTween.endFov - cameraTween.startFov) * ease;
    if (Math.abs(camera.fov - nextFov) > 0.02) {
      camera.fov = nextFov;
      camera.updateProjectionMatrix();
    }
    orbit.update();
    markDirty(2, false);
    if (raw >= 1) {
      cameraTween = null;
      markDirty(3, false);
    }
  } else if (!walkMode && !filmController.isOpen) {
    if (orbit.update()) {
      markDirty(2, false);
    }
  }

  if (filmController.isOpen) {
    filmController.update(dt);
  } else if (walkMode) {
    updateWalkPhysics(dt);
  }

  renderFrame(false);
}

// Defer first GPU shader compile & WebGL render until after DOMContentLoaded + first UI paint
async function startInitialRender() {
  setProgress(92, 'Compiling studio shaders…');
  try {
    if (typeof renderer.compileAsync === 'function') {
      await renderer.compileAsync(scene, camera);
    }
  } catch {
    // Fallback cleanly to synchronous compile on first renderFrame
  }
  markDirty(3, true);
  renderFrame(true);
  setProgress(100, 'Ready · 4K Architectural Showcase');
  if (loadingOverlay) loadingOverlay.classList.add('is-hidden');
  prevTime = performance.now();
  requestAnimationFrame(animate);
}

if (document.readyState === 'loading') {
  window.addEventListener('DOMContentLoaded', () => {
    setTimeout(startInitialRender, 0);
  }, { once: true });
} else {
  setTimeout(startInitialRender, 0);
}
