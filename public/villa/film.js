import * as THREE from 'three';

export const FILM_DURATION = 34.0;

const FILM_ACTS = [
  {
    id: 'arrival',
    start: 0.0,
    end: 5.5,
    kicker: 'ACT I · ARRIVAL',
    title: 'MODERN GREEN VILLA · 30×50 FT G+2',
    subtitle: 'Golden-hour facade with wrought-iron 191 gateway',
    cutaway: 'full',
    lighting: 'golden',
    lightsOn: true,
    posPoints: [
      [-4.2, 3.1, 18.8],
      [-1.2, 2.8, 15.6],
      [1.8, 2.5, 12.6],
      [3.02, 2.25, 9.6]
    ],
    tgtPoints: [
      [0.4, 4.2, 4.0],
      [1.2, 3.8, 4.8],
      [2.5, 2.6, 6.2],
      [3.02, 1.85, 5.2]
    ],
    fovStart: 42,
    fovEnd: 40
  },
  {
    id: 'tower',
    start: 5.5,
    end: 11.2,
    kicker: 'ACT II · FACADE CRAFT',
    title: 'SIGNATURE CHARCOAL ARCH TOWER',
    subtitle: 'Double-height arched casements & overflowing bougainvillea',
    cutaway: 'full',
    lighting: 'golden',
    lightsOn: true,
    posPoints: [
      [3.02, 2.25, 9.6],
      [2.95, 4.15, 8.55],
      [2.85, 6.55, 8.35],
      [1.85, 8.10, 9.10],
      [-1.2, 8.70, 11.8]
    ],
    tgtPoints: [
      [3.05, 3.80, 5.45],
      [3.05, 4.45, 5.45],
      [3.05, 6.85, 5.45],
      [1.20, 7.20, 5.15],
      [-0.80, 6.40, 4.80]
    ],
    fovStart: 38,
    fovEnd: 42
  },
  {
    id: 'aerial_cutaway',
    start: 11.2,
    end: 17.4,
    kicker: 'ACT III · SPATIAL VOLUMES',
    title: 'THREE-LEVEL ARCHITECTURAL CUTAWAY',
    subtitle: 'Seamless Ground, 1st & 2nd Floor spatial breakdown',
    cutaway: 'dynamic',
    lighting: 'golden',
    lightsOn: true,
    posPoints: [
      [-1.2, 8.70, 11.8],
      [-9.8, 14.5, 14.2],
      [-11.0, 16.8, 9.8],
      [-4.2, 18.8, 11.4],
      [0.6, 17.6, 11.2]
    ],
    tgtPoints: [
      [-0.4, 6.0, 3.0],
      [0.0, 5.2, 0.6],
      [0.0, 4.5, 0.2],
      [0.0, 2.2, 0.4],
      [0.0, 1.2, 0.8]
    ],
    fovStart: 42,
    fovEnd: 42
  },
  {
    id: 'ground_living',
    start: 17.4,
    end: 23.4,
    kicker: 'ACT IV · GROUND LIVING',
    title: 'GROUND FLOOR · LIVING & MODULAR KITCHEN',
    subtitle: 'Bookmatched marble, fluted walnut & handleless taupe kitchen',
    cutaway: 'full',
    lighting: 'golden',
    lightsOn: true,
    posPoints: [
      [0.72, 1.64, 1.05],
      [0.45, 1.62, 0.45],
      [0.15, 1.64, -0.35],
      [0.05, 1.66, -2.05]
    ],
    tgtPoints: [
      [-2.80, 1.40, 2.85],
      [-3.00, 1.42, 1.20],
      [-2.25, 1.34, -2.10],
      [-2.05, 1.22, -4.35]
    ],
    fovStart: 54,
    fovEnd: 54
  },
  {
    id: 'master_suite',
    start: 23.4,
    end: 28.4,
    kicker: 'ACT V · PRIVATE SANCTUARY',
    title: 'MASTER SUITE & FLUTED LED COVE',
    subtitle: '2nd Floor grid-tufted headboard & bespoke vertical lighting',
    cutaway: 'full',
    lighting: 'golden',
    lightsOn: true,
    posPoints: [
      [0.58, 7.84, 0.65],
      [0.35, 7.80, 1.55],
      [-0.15, 7.82, 2.75],
      [-0.55, 7.88, 3.65]
    ],
    tgtPoints: [
      [-3.15, 7.52, 2.48],
      [-3.25, 7.55, 2.42],
      [-2.95, 7.45, 1.95],
      [-2.25, 7.35, 0.95]
    ],
    fovStart: 54,
    fovEnd: 52
  },
  {
    id: 'terrace_finale',
    start: 28.4,
    end: 34.0,
    kicker: 'ACT VI · ROOFTOP LOUNGE',
    title: 'TERRACE LOUNGE · EDISON PERGOLA',
    subtitle: 'Golden twilight ascend over warm slatted timber lounge',
    cutaway: 'full',
    lighting: 'golden',
    lightsOn: true,
    posPoints: [
      [0.15, 11.10, 3.15],
      [-0.48, 11.18, 3.30],
      [-1.35, 11.95, 5.65],
      [2.20, 14.30, 11.40],
      [8.60, 16.10, 18.40]
    ],
    tgtPoints: [
      [-2.15, 10.30, 0.75],
      [-2.05, 10.30, 0.85],
      [-1.55, 10.22, 1.05],
      [-0.35, 7.60, 1.15],
      [0.00, 5.20, 0.80]
    ],
    fovStart: 52,
    fovEnd: 41
  }
];

function smoothstep01(t) {
  const x = Math.max(0, Math.min(1, t));
  return x * x * (3 - 2 * x);
}

function easeInOutSine(t) {
  const x = Math.max(0, Math.min(1, t));
  return -(Math.cos(Math.PI * x) - 1) * 0.5;
}

function formatTimecode(sec) {
  const s = Math.max(0, Math.floor(sec));
  const mm = String(Math.floor(s / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

export function createVillaFilmController({
  camera,
  orbit,
  renderFrame,
  markDirty,
  applyCutaway,
  applyLighting,
  applyLightsOn,
  applyGateOpen,
  setEnvironmentVisibility,
  onFilmActiveChange,
  getSnapshotState,
  restoreSnapshotState
}) {
  const compiledActs = FILM_ACTS.map((act) => ({
    ...act,
    posCurve: new THREE.CatmullRomCurve3(
      act.posPoints.map((p) => new THREE.Vector3(p[0], p[1], p[2])),
      false,
      'catmullrom',
      0.45
    ),
    tgtCurve: new THREE.CatmullRomCurve3(
      act.tgtPoints.map((p) => new THREE.Vector3(p[0], p[1], p[2])),
      false,
      'catmullrom',
      0.45
    )
  }));

  const overlayEl = document.getElementById('film-overlay');
  const captionEl = document.getElementById('film-caption');
  const kickerEl = document.getElementById('film-caption-kicker');
  const titleEl = document.getElementById('film-caption-title');
  const subEl = document.getElementById('film-caption-sub');
  const scrubEl = document.getElementById('film-scrub');
  const timeEl = document.getElementById('film-timecode');
  const pauseBtn = document.getElementById('btn-film-pause');
  const replayBtn = document.getElementById('btn-film-replay');
  const exitBtn = document.getElementById('btn-film-exit');

  const tmpPos = new THREE.Vector3();
  const tmpTgt = new THREE.Vector3();

  let playing = false;
  let filmOpen = false;
  let captureMode = new URLSearchParams(window.location.search).get('capture') === '1';
  let currentTime = 0;
  let lastCaptionId = '';
  let lastCutawayApplied = '';
  let lastLightingApplied = '';
  let lastLightsOnApplied = null;
  let savedSnapshot = null;

  if (captureMode) {
    document.body.classList.add('is-capture-mode');
  }

  function setCaptureMode(enabled) {
    captureMode = Boolean(enabled);
    document.body.classList.toggle('is-capture-mode', captureMode);
  }

  function resolveCutawayForTime(act, t) {
    if (act.cutaway !== 'dynamic') return act.cutaway;
    if (t < 13.0) return 'full';
    if (t < 14.4) return 'ground';
    if (t < 15.8) return 'first';
    return 'second';
  }

  function resolveGateForTime(t) {
    if (t < 1.4) return 0;
    if (t < 4.2) return smoothstep01((t - 1.4) / 2.8);
    if (t < 11.4) return 1.0;
    return 0.0;
  }

  function applyFilmState(tSeconds) {
    const t = Math.max(0, Math.min(FILM_DURATION, Number(tSeconds) || 0));
    currentTime = t;

    let act = compiledActs[compiledActs.length - 1];
    for (let i = 0; i < compiledActs.length; i++) {
      if (t <= compiledActs[i].end || i === compiledActs.length - 1) {
        act = compiledActs[i];
        break;
      }
    }

    const span = Math.max(0.001, act.end - act.start);
    const rawU = Math.max(0, Math.min(1, (t - act.start) / span));
    // Gentle ease-in-out on bounded acts; smooth flow on continuous acts
    const u = act.id === 'tower' ? rawU : easeInOutSine(rawU) * 0.65 + rawU * 0.35;

    act.posCurve.getPoint(u, tmpPos);
    act.tgtCurve.getPoint(u, tmpTgt);

    camera.position.copy(tmpPos);
    const nextFov = act.fovStart + (act.fovEnd - act.fovStart) * u;
    if (Math.abs(camera.fov - nextFov) > 0.02) {
      camera.fov = nextFov;
      camera.updateProjectionMatrix();
    }
    orbit.target.copy(tmpTgt);
    camera.lookAt(tmpTgt);

    setEnvironmentVisibility(true, true);

    const desiredCutaway = resolveCutawayForTime(act, t);
    if (desiredCutaway !== lastCutawayApplied) {
      lastCutawayApplied = desiredCutaway;
      applyCutaway(desiredCutaway, true);
    }

    if (lastLightingApplied !== act.lighting) {
      lastLightingApplied = act.lighting;
      applyLighting(act.lighting, true);
    }
    if (lastLightsOnApplied !== act.lightsOn) {
      lastLightsOnApplied = act.lightsOn;
      applyLightsOn(act.lightsOn, true);
    }
    applyGateOpen(resolveGateForTime(t), true);

    if (lastCaptionId !== act.id) {
      lastCaptionId = act.id;
      if (kickerEl) kickerEl.textContent = act.kicker;
      if (titleEl) titleEl.textContent = act.title;
      if (subEl) subEl.textContent = act.subtitle;
    }

    // Brief subtle caption fade near exact end of an act
    if (captionEl) {
      const localSec = t - act.start;
      const remSec = act.end - t;
      const showCap = localSec >= 0.15 && (remSec >= 0.25 || act.id === 'terrace_finale');
      captionEl.classList.toggle('is-hidden', !showCap);
    }

    if (scrubEl) scrubEl.value = String(t.toFixed(2));
    if (timeEl) timeEl.textContent = `${formatTimecode(t)} / ${formatTimecode(FILM_DURATION)}`;
  }

  function showFilmUI(active) {
    filmOpen = active;
    document.body.classList.toggle('is-film', active);
    if (overlayEl) overlayEl.setAttribute('aria-hidden', active ? 'false' : 'true');
    if (pauseBtn) pauseBtn.textContent = playing ? 'Pause' : 'Play';
    onFilmActiveChange?.(active);
  }

  function start(fromTime = 0) {
    if (!filmOpen && getSnapshotState) {
      savedSnapshot = getSnapshotState();
    }
    currentTime = Math.max(0, Math.min(FILM_DURATION, fromTime));
    lastCaptionId = '';
    lastCutawayApplied = '';
    lastLightingApplied = '';
    lastLightsOnApplied = null;
    playing = true;
    showFilmUI(true);
    applyFilmState(currentTime);
    markDirty(2, true);
  }

  function pause() {
    playing = false;
    if (pauseBtn) pauseBtn.textContent = 'Play';
  }

  function resume() {
    if (!filmOpen) {
      start(currentTime);
      return;
    }
    if (currentTime >= FILM_DURATION - 0.05) {
      currentTime = 0;
    }
    playing = true;
    if (pauseBtn) pauseBtn.textContent = 'Pause';
  }

  function stop() {
    playing = false;
    lastCaptionId = '';
    lastCutawayApplied = '';
    lastLightingApplied = '';
    lastLightsOnApplied = null;
    showFilmUI(false);
    if (savedSnapshot && restoreSnapshotState) {
      restoreSnapshotState(savedSnapshot);
      savedSnapshot = null;
    }
    markDirty(4, true);
  }

  function seekTo(tSeconds) {
    if (!filmOpen) {
      if (getSnapshotState && !savedSnapshot) savedSnapshot = getSnapshotState();
      showFilmUI(true);
    }
    playing = false;
    if (pauseBtn) pauseBtn.textContent = 'Play';
    applyFilmState(tSeconds);
    markDirty(2, true);
    renderFrame(true);
  }

  function update(dt) {
    if (!playing) return false;
    currentTime += Math.min(dt, 0.1);
    if (currentTime >= FILM_DURATION) {
      currentTime = FILM_DURATION;
      applyFilmState(currentTime);
      playing = false;
      if (pauseBtn) pauseBtn.textContent = 'Replay';
      markDirty(2, true);
      return true;
    }
    applyFilmState(currentTime);
    markDirty(2, false);
    return true;
  }

  pauseBtn?.addEventListener('click', () => {
    if (playing) {
      pause();
    } else {
      resume();
    }
  });

  replayBtn?.addEventListener('click', () => {
    start(0);
  });

  exitBtn?.addEventListener('click', () => {
    stop();
  });

  scrubEl?.addEventListener('input', (e) => {
    const val = parseFloat(e.target.value);
    if (Number.isFinite(val)) {
      seekTo(val);
    }
  });

  const api = {
    duration: FILM_DURATION,
    get isPlaying() {
      return playing;
    },
    get isOpen() {
      return filmOpen;
    },
    get currentTime() {
      return currentTime;
    },
    start,
    stop,
    pause,
    resume,
    seekTo,
    applyFilmState,
    setCaptureMode,
    update
  };

  window.__VILLA_FILM__ = api;
  return api;
}
