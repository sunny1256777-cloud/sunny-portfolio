import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { SSAOPass } from 'three/addons/postprocessing/SSAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

export const QUALITY_PRESETS = {
  ultra4k: { label: 'Ultra 4K', maxDpr: 2.0, ssao: true, bloom: true, msaa: 4 },
  balanced: { label: 'Balanced HD', maxDpr: 1.5, ssao: true, bloom: true, msaa: 2 },
  fast: { label: 'Fast Preview', maxDpr: 1.0, ssao: false, bloom: true, msaa: 0 }
};

function createSeededRng(seed) {
  let a = seed >>> 0;
  return function rng() {
    a |= 0;
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeCanvas(w, h, drawFn) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  drawFn(ctx, w, h);
  return c;
}

function makeTex(w, h, drawFn, maxAniso = 8, isColor = true, repeat = true) {
  const c = makeCanvas(w, h, drawFn);
  const t = new THREE.CanvasTexture(c);
  t.anisotropy = Math.min(16, Math.max(1, maxAniso));
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  if (isColor) {
    t.colorSpace = THREE.SRGBColorSpace;
  }
  if (repeat) {
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
  } else {
    t.wrapS = THREE.ClampToEdgeWrapping;
    t.wrapT = THREE.ClampToEdgeWrapping;
  }
  return t;
}

function drawSoftCloud(ctx, w, h, x, y, r, colorRgb, peakAlpha) {
  for (let ox = -w; ox <= w; ox += w) {
    for (let oy = -h; oy <= h; oy += h) {
      const px = x + ox;
      const py = y + oy;
      if (px + r < 0 || px - r > w || py + r < 0 || py - r > h) continue;
      const rg = ctx.createRadialGradient(px, py, 0, px, py, r);
      rg.addColorStop(0.0, `rgba(${colorRgb},${peakAlpha})`);
      rg.addColorStop(0.55, `rgba(${colorRgb},${(peakAlpha * 0.42).toFixed(4)})`);
      rg.addColorStop(1.0, `rgba(${colorRgb},0)`);
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawSeamlessCircle(ctx, w, h, x, y, r, fillStyle) {
  ctx.fillStyle = fillStyle;
  for (let ox = -w; ox <= w; ox += w) {
    for (let oy = -h; oy <= h; oy += h) {
      const px = x + ox;
      const py = y + oy;
      if (px + r < 0 || px - r > w || py + r < 0 || py - r > h) continue;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function createNoisePattern(ctx, size, seed, darkRgba, lightRgba, count = 420) {
  const rng = createSeededRng(seed);
  const stamp = makeCanvas(size, size, (sctx, w, h) => {
    for (let i = 0; i < count; i++) {
      const x = rng() * w;
      const y = rng() * h;
      const r = 0.7 + rng() * 2.2;
      const style = rng() > 0.5 ? lightRgba : darkRgba;
      drawSeamlessCircle(sctx, w, h, x, y, r, style);
    }
  });
  return ctx.createPattern(stamp, 'repeat');
}

function createNormalGrainPattern(ctx, size, seed, intensity = 16, count = 450) {
  const rng = createSeededRng(seed);
  const stamp = makeCanvas(size, size, (sctx, w, h) => {
    sctx.fillStyle = 'rgb(128, 128, 255)';
    sctx.fillRect(0, 0, w, h);
    for (let i = 0; i < count; i++) {
      const x = rng() * w;
      const y = rng() * h;
      const r = 1.2 + rng() * 3.8;
      const dx = (rng() - 0.5) * 2 * intensity;
      const dy = (rng() - 0.5) * 2 * intensity;
      const cr = Math.max(40, Math.min(220, (128 + dx) | 0));
      const cg = Math.max(40, Math.min(220, (128 + dy) | 0));
      drawSeamlessCircle(sctx, w, h, x, y, r, `rgba(${cr},${cg},252,0.42)`);
    }
  });
  return ctx.createPattern(stamp, 'repeat');
}

/**
 * Custom golden-twilight atmospheric PMREM so glass, metallic silver car paint,
 * brass fixtures, marble tiles, and glossy leaves reflect rich natural dusk tones.
 */
function buildGoldenTwilightEnv(renderer) {
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x162036);

  const domeGeo = new THREE.SphereGeometry(28, 32, 20);
  const domeMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    uniforms: {},
    vertexShader: `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec3 vDir;
      void main() {
        float h = vDir.y;
        vec3 zenith = vec3(0.06, 0.12, 0.26);
        vec3 midSky = vec3(0.22, 0.25, 0.39);
        vec3 horizon = vec3(0.95, 0.56, 0.28);
        vec3 ground = vec3(0.11, 0.10, 0.09);
        vec3 col = mix(horizon, midSky, smoothstep(0.0, 0.24, max(0.0, h)));
        col = mix(col, zenith, smoothstep(0.22, 0.82, max(0.0, h)));
        if (h < 0.0) {
          col = mix(horizon * 0.42, ground, smoothstep(0.0, -0.28, h));
        }
        vec3 sunDir = normalize(vec3(-0.74, 0.28, 0.60));
        float sunDot = max(0.0, dot(normalize(vDir), sunDir));
        col += vec3(1.8, 0.95, 0.42) * pow(sunDot, 12.0) * 1.15;
        col += vec3(2.4, 1.65, 0.95) * pow(sunDot, 72.0) * 1.65;
        gl_FragColor = vec4(col, 1.0);
      }
    `
  });
  const dome = new THREE.Mesh(domeGeo, domeMat);
  envScene.add(dome);

  const warmPanelMat = new THREE.MeshBasicMaterial({ color: 0xffc478 });
  const coolSkyMat = new THREE.MeshBasicMaterial({ color: 0x8fb8ec });
  const leafBounceMat = new THREE.MeshBasicMaterial({ color: 0x3b5930 });

  const warmStrip1 = new THREE.Mesh(new THREE.PlaneGeometry(14, 5), warmPanelMat);
  warmStrip1.position.set(-14, 2.5, 16);
  warmStrip1.lookAt(0, 0, 0);
  envScene.add(warmStrip1);

  const warmFloorBounce = new THREE.Mesh(new THREE.PlaneGeometry(18, 18), warmPanelMat);
  warmFloorBounce.rotation.x = -Math.PI / 2;
  warmFloorBounce.position.set(0, -10, 0);
  envScene.add(warmFloorBounce);

  const greenBounce = new THREE.Mesh(new THREE.PlaneGeometry(18, 8), leafBounceMat);
  greenBounce.position.set(0, -4, 15);
  greenBounce.lookAt(0, 0, 0);
  envScene.add(greenBounce);

  const skyBounce = new THREE.Mesh(new THREE.PlaneGeometry(16, 10), coolSkyMat);
  skyBounce.position.set(16, 8, -14);
  skyBounce.lookAt(0, 0, 0);
  envScene.add(skyBounce);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envRT = pmrem.fromScene(envScene, 0.03);
  pmrem.dispose();

  domeGeo.dispose();
  domeMat.dispose();
  warmPanelMat.dispose();
  coolSkyMat.dispose();
  leafBounceMat.dispose();
  warmStrip1.geometry.dispose();
  warmFloorBounce.geometry.dispose();
  greenBounce.geometry.dispose();
  skyBounce.geometry.dispose();

  return envRT.texture;
}

/**
 * Initialize WebGLRenderer, Scene, Camera, OrbitControls, EffectComposer
 * (MSAA + SSAO + subtle Bloom + OutputPass) and smart dirty-frame progressive render.
 */
export function initRenderer(canvas) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: true
  });

  let currentQuality = 'ultra4k';
  const initPreset = QUALITY_PRESETS[currentQuality];
  const isWebGL2 = renderer.capabilities.isWebGL2;
  const maxSamples = isWebGL2 ? (renderer.capabilities.maxSamples || 4) : 0;

  const getClampedDpr = (maxDpr) => Math.min(window.devicePixelRatio || 1, maxDpr);

  const w = Math.max(1, canvas.clientWidth || window.innerWidth);
  const h = Math.max(1, canvas.clientHeight || window.innerHeight);
  let activeDpr = getClampedDpr(initPreset.maxDpr);

  renderer.setPixelRatio(activeDpr);
  renderer.setSize(w, h, false);
  renderer.toneMapping = THREE.AgXToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x1f2b44);
  scene.environment = buildGoldenTwilightEnv(renderer);
  scene.environmentIntensity = 0.62;
  scene.userData.renderer = renderer;

  const camera = new THREE.PerspectiveCamera(44, w / h, 0.14, 125);
  camera.position.set(0.0, 3.6, 22.8);

  let width = w;
  let height = h;

  const orbit = new OrbitControls(camera, canvas);
  orbit.target.set(0.0, 4.1, 1.2);
  orbit.enableDamping = true;
  orbit.dampingFactor = 0.075;
  orbit.minDistance = 0.55;
  orbit.maxDistance = 58;
  orbit.maxPolarAngle = Math.PI * 0.495;
  orbit.update();

  const makeRenderTarget = (tw, th, msaaSamples) =>
    new THREE.WebGLRenderTarget(
      Math.max(1, Math.floor(tw * activeDpr)),
      Math.max(1, Math.floor(th * activeDpr)),
      {
        type: THREE.HalfFloatType,
        samples: isWebGL2 ? Math.min(msaaSamples, maxSamples) : 0
      }
    );

  const composer = new EffectComposer(renderer, makeRenderTarget(width, height, initPreset.msaa));
  composer.setPixelRatio(activeDpr);
  composer.setSize(width, height);

  const renderPass = new RenderPass(scene, camera);
  composer.addPass(renderPass);

  const hiddenForSSAO = [];
  const hideNonSSAO = {
    enabled: true,
    needsSwap: false,
    renderToScreen: false,
    setSize() {},
    dispose() {},
    render() {
      hiddenForSSAO.length = 0;
      scene.traverse((obj) => {
        if (obj.visible && obj.userData && obj.userData.noSSAO) {
          obj.visible = false;
          hiddenForSSAO.push(obj);
        }
      });
    }
  };
  const restoreNonSSAO = {
    enabled: true,
    needsSwap: false,
    renderToScreen: false,
    setSize() {},
    dispose() {},
    render() {
      for (let i = 0; i < hiddenForSSAO.length; i++) {
        hiddenForSSAO[i].visible = true;
      }
      hiddenForSSAO.length = 0;
    }
  };

  const ssaoPass = new SSAOPass(scene, camera, width, height, 16);
  ssaoPass.kernelRadius = 0.34;
  ssaoPass.minDistance = 0.0005;
  ssaoPass.maxDistance = 0.015;
  ssaoPass.enabled = initPreset.ssao;

  const bloomPass = new UnrealBloomPass(new THREE.Vector2(width, height), 0.22, 0.52, 0.86);
  bloomPass.enabled = initPreset.bloom;

  const outputPass = new OutputPass();

  const ArchVizGradeShader = {
    uniforms: {
      tDiffuse: { value: null },
      uResolution: { value: new THREE.Vector2(width * activeDpr, height * activeDpr) }
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D tDiffuse;
      uniform vec2 uResolution;
      varying vec2 vUv;
      void main() {
        vec2 texel = 1.0 / max(uResolution, vec2(1.0));
        vec3 c = texture2D(tDiffuse, vUv).rgb;
        // Subtle 4-tap unsharp detail lift for razor-sharp architectural stonework & botanical edges
        vec3 blur = (
          texture2D(tDiffuse, vUv + vec2(texel.x, 0.0)).rgb +
          texture2D(tDiffuse, vUv - vec2(texel.x, 0.0)).rgb +
          texture2D(tDiffuse, vUv + vec2(0.0, texel.y)).rgb +
          texture2D(tDiffuse, vUv - vec2(0.0, texel.y)).rgb
        ) * 0.25;
        c = clamp(c + (c - blur) * 0.22, 0.0, 1.0);

        // Soft filmic contrast curve + subtle twilight split tone (cool shadows, golden highlights)
        float lum = dot(c, vec3(0.2126, 0.7152, 0.0722));
        vec3 sCurve = c * c * (3.0 - 2.0 * c);
        c = mix(c, sCurve, 0.14);
        c += (1.0 - smoothstep(0.0, 0.42, lum)) * vec3(-0.008, -0.002, 0.014);
        c += smoothstep(0.55, 1.0, lum) * vec3(0.014, 0.006, -0.010);

        // Gentle optical lens vignette
        vec2 d = vUv - 0.5;
        float vig = 1.0 - dot(d, d) * 0.24;
        gl_FragColor = vec4(clamp(c * vig, 0.0, 1.0), 1.0);
      }
    `
  };
  const gradePass = new ShaderPass(ArchVizGradeShader);

  composer.addPass(hideNonSSAO);
  composer.addPass(ssaoPass);
  composer.addPass(restoreNonSSAO);
  composer.addPass(bloomPass);
  composer.addPass(outputPass);
  composer.addPass(gradePass);

  let dirtyFrames = 4;
  let pendingHQ = true;

  function markDirty(frames = 4, updateShadows = false) {
    dirtyFrames = Math.max(dirtyFrames, Math.max(1, frames | 0));
    pendingHQ = true;
    if (updateShadows) {
      renderer.shadowMap.needsUpdate = true;
    }
  }

  function syncSSAOUniforms() {
    if (ssaoPass.enabled && ssaoPass.ssaoMaterial?.uniforms?.cameraProjectionMatrix) {
      ssaoPass.ssaoMaterial.uniforms.cameraProjectionMatrix.value.copy(camera.projectionMatrix);
      ssaoPass.ssaoMaterial.uniforms.cameraInverseProjectionMatrix.value.copy(camera.projectionMatrixInverse);
    }
  }

  function renderFrame(forceHQ = false) {
    const preset = QUALITY_PRESETS[currentQuality] || QUALITY_PRESETS.ultra4k;
    camera.updateMatrixWorld();

    if (forceHQ) {
      ssaoPass.enabled = preset.ssao;
      bloomPass.enabled = preset.bloom;
      syncSSAOUniforms();
      composer.render();
      dirtyFrames = 0;
      pendingHQ = false;
      return true;
    }

    if (dirtyFrames <= 0 && !pendingHQ) {
      return false;
    }

    if (dirtyFrames > 0) {
      dirtyFrames -= 1;
    }

    const isSettleFrame = dirtyFrames === 0;
    if (isSettleFrame || currentQuality === 'fast') {
      ssaoPass.enabled = preset.ssao;
      bloomPass.enabled = preset.bloom;
      syncSSAOUniforms();
      composer.render();
      if (isSettleFrame) pendingHQ = false;
    } else {
      // Fast interactive pass while orbiting/walking; full SSAO settles automatically on final frame
      ssaoPass.enabled = false;
      bloomPass.enabled = preset.bloom;
      composer.render();
    }
    return true;
  }

  function setQuality(mode) {
    if (!QUALITY_PRESETS[mode]) return;
    const preset = QUALITY_PRESETS[mode];
    const nextDpr = getClampedDpr(preset.maxDpr);
    if (mode === currentQuality && activeDpr === nextDpr) return;
    currentQuality = mode;
    activeDpr = nextDpr;

    renderer.setPixelRatio(activeDpr);
    renderer.setSize(width, height, false);

    const newTarget = makeRenderTarget(width, height, preset.msaa);
    composer.renderTarget1?.dispose();
    composer.renderTarget2?.dispose();
    composer.reset(newTarget);
    composer.setPixelRatio(activeDpr);
    composer.setSize(width, height);

    ssaoPass.enabled = preset.ssao;
    ssaoPass.setSize(width, height);
    bloomPass.enabled = preset.bloom;
    bloomPass.setSize(width, height);
    gradePass.uniforms.uResolution.value.set(width * activeDpr, height * activeDpr);

    markDirty(3, true);
  }

  function setSize(w, h) {
    width = Math.max(1, Math.floor(w));
    height = Math.max(1, Math.floor(h));
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    composer.setSize(width, height);
    ssaoPass.setSize(width, height);
    bloomPass.setSize(width, height);
    gradePass.uniforms.uResolution.value.set(width * activeDpr, height * activeDpr);
    markDirty(3);
  }

  function getQuality() {
    return currentQuality;
  }

  return {
    renderer,
    scene,
    camera,
    orbit,
    composer,
    ssaoPass,
    bloomPass,
    renderFrame,
    markDirty,
    setQuality,
    getQuality,
    setSize
  };
}

/**
 * Generate zoom-sharp, fast procedural PBR textures (<150ms total, zero pixel-loop stalls).
 */
export function createTextures(maxAniso = 8) {
  const aniso = Math.min(16, Math.max(1, maxAniso));

  // 1. Cream Lime Stucco (512x512 seamless, zero repeating circles)
  const stuccoCream = makeTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#ebe2d3';
    ctx.fillRect(0, 0, w, h);
    const rng = createSeededRng(101);
    for (let i = 0; i < 36; i++) {
      const x = rng() * w;
      const y = rng() * h;
      const r = 130 + rng() * 160;
      const rgb = rng() > 0.48 ? '248,242,231' : '212,199,180';
      drawSoftCloud(ctx, w, h, x, y, r, rgb, 0.045);
    }
    ctx.fillStyle = createNoisePattern(ctx, 256, 102, 'rgba(176,162,140,0.11)', 'rgba(255,252,245,0.14)', 720);
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = createNoisePattern(ctx, 512, 109, 'rgba(195,182,162,0.06)', 'rgba(250,245,235,0.07)', 460);
    ctx.fillRect(0, 0, w, h);
  }, aniso, true);
  stuccoCream.repeat.set(2, 2);

  const stuccoNormal = makeTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = 'rgb(128,128,255)';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = createNormalGrainPattern(ctx, 256, 103, 15, 620);
    ctx.fillRect(0, 0, w, h);
  }, aniso, false);
  stuccoNormal.repeat.set(2, 2);

  const stuccoRough = makeTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#dcdcdc';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = createNoisePattern(ctx, 256, 104, 'rgba(170,170,170,0.22)', 'rgba(245,245,245,0.22)', 450);
    ctx.fillRect(0, 0, w, h);
  }, aniso, false);
  stuccoRough.repeat.set(2, 2);

  // 2. Matte Charcoal Architectural Slate Plaster (512x512 seamless, zero blotch grid)
  const charcoalSlate = makeTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#2d323a';
    ctx.fillRect(0, 0, w, h);
    const rng = createSeededRng(202);
    for (let i = 0; i < 36; i++) {
      const x = rng() * w;
      const y = rng() * h;
      const r = 120 + rng() * 150;
      const rgb = rng() > 0.5 ? '64,71,82' : '28,32,38';
      drawSoftCloud(ctx, w, h, x, y, r, rgb, 0.06);
    }
    ctx.fillStyle = createNoisePattern(ctx, 256, 203, 'rgba(18,20,24,0.22)', 'rgba(92,98,108,0.16)', 780);
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = createNoisePattern(ctx, 512, 209, 'rgba(24,28,34,0.10)', 'rgba(78,84,96,0.08)', 480);
    ctx.fillRect(0, 0, w, h);
  }, aniso, true);
  charcoalSlate.repeat.set(2, 2);

  const charcoalNormal = makeTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = 'rgb(128,128,255)';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = createNormalGrainPattern(ctx, 256, 204, 24, 720);
    ctx.fillRect(0, 0, w, h);
  }, aniso, false);
  charcoalNormal.repeat.set(2, 2);

  // 3. Limestone Plinth & Coping Stone (512x512)
  const limestonePlinth = makeTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#bfb5a4';
    ctx.fillRect(0, 0, w, h);
    const rng = createSeededRng(301);
    const rows = 4;
    const rh = h / rows;
    for (let r = 0; r < rows; r++) {
      const y0 = r * rh;
      const cols = 2;
      const cw = w / cols;
      const offset = (r % 2) * (cw * 0.5);
      for (let c = -1; c <= cols; c++) {
        const x0 = c * cw + offset;
        const shade = (rng() - 0.5) * 14;
        ctx.fillStyle = `rgb(${(190 + shade) | 0}, ${(180 + shade) | 0}, ${(163 + shade) | 0})`;
        ctx.fillRect(x0 + 2, y0 + 2, cw - 4, rh - 4);
      }
      ctx.fillStyle = 'rgba(115, 106, 94, 0.48)';
      ctx.fillRect(0, y0, w, 3);
    }
    ctx.fillStyle = createNoisePattern(ctx, 256, 302, 'rgba(120,110,96,0.14)', 'rgba(240,235,224,0.14)', 550);
    ctx.fillRect(0, 0, w, h);
  }, aniso, true);
  limestonePlinth.repeat.set(2, 2);

  // 4. Polished Cream Veined Marble Tile (2x2 slabs, 1024x1024) + Normal + Roughness
  const drawMarbleVeins = (ctx, x0, y0, size, seed) => {
    const rng = createSeededRng(seed);
    ctx.save();
    ctx.beginPath();
    ctx.rect(x0, y0, size, size);
    ctx.clip();

    // Soft mineral wash
    const g = ctx.createLinearGradient(x0, y0, x0 + size, y0 + size);
    g.addColorStop(0, rng() > 0.5 ? '#efe7d9' : '#eae0d0');
    g.addColorStop(0.5, '#f2ece0');
    g.addColorStop(1, '#e6dac8');
    ctx.fillStyle = g;
    ctx.fillRect(x0, y0, size, size);

    for (let c = 0; c < 6; c++) {
      const cx = x0 + rng() * size;
      const cy = y0 + rng() * size;
      const rad = size * (0.25 + rng() * 0.4);
      const rg = ctx.createRadialGradient(cx, cy, 4, cx, cy, rad);
      rg.addColorStop(0, 'rgba(210, 194, 170, 0.16)');
      rg.addColorStop(1, 'rgba(210, 194, 170, 0)');
      ctx.fillStyle = rg;
      ctx.fillRect(x0, y0, size, size);
    }

    // Layered delicate gold/taupe veins
    for (let v = 0; v < 5; v++) {
      ctx.beginPath();
      let vx = x0 + (rng() * 0.4 - 0.1) * size;
      let vy = y0 + rng() * size;
      ctx.moveTo(vx, vy);
      const angle = (rng() - 0.35) * 1.1;
      for (let s = 0; s < 5; s++) {
        vx += Math.cos(angle) * (size * 0.25) + (rng() - 0.5) * 40;
        vy += Math.sin(angle) * (size * 0.25) + (rng() - 0.5) * 40;
        ctx.lineTo(vx, vy);
      }
      ctx.strokeStyle = v % 2 === 0 ? 'rgba(182, 162, 134, 0.34)' : 'rgba(202, 185, 158, 0.26)';
      ctx.lineWidth = 1.1 + rng() * 2.4;
      ctx.stroke();
    }
    ctx.restore();
  };

  const marbleTileColor = makeTex(512, 512, (ctx, w, h) => {
    const half = w / 2;
    drawMarbleVeins(ctx, 0, 0, half, 401);
    drawMarbleVeins(ctx, half, 0, half, 402);
    drawMarbleVeins(ctx, 0, half, half, 403);
    drawMarbleVeins(ctx, half, half, half, 404);

    // Subtle crisp grout lines at tile seams
    ctx.fillStyle = 'rgba(165, 154, 138, 0.72)';
    ctx.fillRect(0, 0, w, 3);
    ctx.fillRect(0, half - 1, w, 3);
    ctx.fillRect(0, 0, 3, h);
    ctx.fillRect(half - 1, 0, 3, h);
  }, aniso, true);
  marbleTileColor.repeat.set(2, 2);

  const marbleTileNormal = makeTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = 'rgb(128,128,255)';
    ctx.fillRect(0, 0, w, h);
    const half = w / 2;
    // Recessed grout bevel edges
    const drawSeam = (isVert, pos) => {
      if (isVert) {
        ctx.fillStyle = 'rgb(100,128,248)';
        ctx.fillRect(pos - 2, 0, 2, h);
        ctx.fillStyle = 'rgb(156,128,248)';
        ctx.fillRect(pos + 1, 0, 2, h);
      } else {
        ctx.fillStyle = 'rgb(128,100,248)';
        ctx.fillRect(0, pos - 2, w, 2);
        ctx.fillStyle = 'rgb(128,156,248)';
        ctx.fillRect(0, pos + 1, w, 2);
      }
    };
    drawSeam(true, 1);
    drawSeam(true, half);
    drawSeam(false, 1);
    drawSeam(false, half);
  }, aniso, false);
  marbleTileNormal.repeat.set(2, 2);

  const marbleTileRough = makeTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#383838'; // glossy polished marble ~0.22 roughness
    ctx.fillRect(0, 0, w, h);
    const half = w / 2;
    ctx.fillStyle = '#c8c8c8'; // matte grout
    ctx.fillRect(0, 0, w, 2);
    ctx.fillRect(0, half, w, 2);
    ctx.fillRect(0, 0, 2, h);
    ctx.fillRect(half, 0, 2, h);
  }, aniso, false);
  marbleTileRough.repeat.set(2, 2);

  // 5. Continuous Bookmatched Feature Marble Slab (512x512, smooth curved organic veins, no zig-zags)
  const marbleVeined = makeTex(512, 512, (ctx, w, h) => {
    drawMarbleVeins(ctx, 0, 0, w, 450);
    const rng = createSeededRng(451);
    for (let i = 0; i < 8; i++) {
      let x = rng() * w * 0.25;
      let y = rng() * h;
      ctx.beginPath();
      ctx.moveTo(x, y);
      for (let s = 0; s < 5; s++) {
        const cx = x + w * 0.11 + (rng() - 0.5) * 45;
        const cy = y + (rng() - 0.44) * 75;
        const nx = cx + w * 0.11 + (rng() - 0.5) * 35;
        const ny = cy + (rng() - 0.44) * 75;
        ctx.quadraticCurveTo(cx, cy, nx, ny);
        x = nx;
        y = ny;
      }
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(176, 150, 114, 0.24)' : 'rgba(202, 184, 156, 0.20)';
      ctx.lineWidth = 2.0 + rng() * 3.8;
      ctx.lineCap = 'round';
      ctx.stroke();

      ctx.strokeStyle = 'rgba(148, 122, 88, 0.14)';
      ctx.lineWidth = 0.8 + rng() * 1.2;
      ctx.stroke();
    }
  }, aniso, true);

  // 6. Vertical Fluted Walnut Slats (1024x1024) + Crisp 3D Fluted Normal Map
  const fluteCount = 32;
  const walnutFluted = makeTex(512, 512, (ctx, w, h) => {
    const fw = w / fluteCount;
    const rng = createSeededRng(501);
    for (let i = 0; i < fluteCount; i++) {
      const x = i * fw;
      const fg = ctx.createLinearGradient(x, 0, x + fw, 0);
      fg.addColorStop(0.0, '#1e130c');
      fg.addColorStop(0.18, '#4a3121');
      fg.addColorStop(0.48, '#6e4b33');
      fg.addColorStop(0.78, '#533725');
      fg.addColorStop(1.0, '#1c120b');
      ctx.fillStyle = fg;
      ctx.fillRect(x, 0, fw + 0.5, h);

      // Subtle vertical wood grain streaks per slat
      ctx.strokeStyle = 'rgba(34, 20, 12, 0.25)';
      ctx.lineWidth = 1.1;
      for (let g = 0; g < 4; g++) {
        const gx = x + fw * (0.25 + rng() * 0.5);
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx + (rng() - 0.5) * 3, h);
        ctx.stroke();
      }
    }
  }, aniso, true);
  walnutFluted.repeat.set(2, 1);

  const walnutFlutedNormal = makeTex(512, 512, (ctx, w, h) => {
    const fw = w / fluteCount;
    for (let i = 0; i < fluteCount; i++) {
      const x = i * fw;
      const ng = ctx.createLinearGradient(x, 0, x + fw, 0);
      ng.addColorStop(0.0, 'rgb(42, 128, 205)');
      ng.addColorStop(0.24, 'rgb(75, 128, 240)');
      ng.addColorStop(0.50, 'rgb(128, 128, 255)');
      ng.addColorStop(0.76, 'rgb(181, 128, 240)');
      ng.addColorStop(1.0, 'rgb(214, 128, 205)');
      ctx.fillStyle = ng;
      ctx.fillRect(x, 0, fw + 0.5, h);
    }
  }, aniso, false);
  walnutFlutedNormal.repeat.set(2, 1);

  // 7. Smooth American Walnut Wood (512x512) + Normal
  const walnutWood = makeTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#5e3f2b';
    ctx.fillRect(0, 0, w, h);
    const rng = createSeededRng(550);
    for (let i = 0; i < 160; i++) {
      const y = rng() * h;
      const lw = 1 + rng() * 5;
      ctx.strokeStyle = rng() > 0.4 ? 'rgba(46, 28, 18, 0.24)' : 'rgba(122, 86, 58, 0.18)';
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(0, y);
      const amp = 4 + rng() * 14;
      ctx.bezierCurveTo(w * 0.33, y + amp, w * 0.66, y - amp, w, y);
      ctx.stroke();
    }
  }, aniso, true);
  walnutWood.repeat.set(2, 2);

  const walnutNormal = makeTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = 'rgb(128,128,255)';
    ctx.fillRect(0, 0, w, h);
    const rng = createSeededRng(551);
    for (let i = 0; i < 140; i++) {
      const y = rng() * h;
      ctx.strokeStyle = rng() > 0.5 ? 'rgba(128, 146, 252, 0.38)' : 'rgba(128, 110, 252, 0.38)';
      ctx.lineWidth = 1.2 + rng() * 2.5;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
  }, aniso, false);
  walnutNormal.repeat.set(2, 2);

  // 8. Dark Slate Mumty Roof Shingles (512x512)
  const darkSlateRoof = makeTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#252930';
    ctx.fillRect(0, 0, w, h);
    const rng = createSeededRng(601);
    const rows = 12;
    const rh = h / rows;
    for (let r = 0; r < rows; r++) {
      const y0 = r * rh;
      const cols = 8;
      const cw = w / cols;
      const off = (r % 2) * (cw * 0.5);
      for (let c = -1; c <= cols; c++) {
        const x0 = c * cw + off;
        const v = (rng() - 0.5) * 14;
        ctx.fillStyle = `rgb(${(38 + v) | 0}, ${(42 + v) | 0}, ${(50 + v) | 0})`;
        ctx.fillRect(x0 + 1, y0 + 1, cw - 2, rh - 3);
      }
      ctx.fillStyle = 'rgba(12, 14, 18, 0.72)';
      ctx.fillRect(0, y0 + rh - 3, w, 3);
    }
  }, aniso, true);
  darkSlateRoof.repeat.set(2, 2);

  // 9. Terrace Matte Grey Porcelain Tile (3x3 grid, 512x512) + Normal
  const terraceTile = makeTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#555a61';
    ctx.fillRect(0, 0, w, h);
    const rng = createSeededRng(650);
    const n = 3;
    const step = w / n;
    for (let ry = 0; ry < n; ry++) {
      for (let rx = 0; rx < n; rx++) {
        const shade = (rng() - 0.5) * 10;
        ctx.fillStyle = `rgb(${(86 + shade) | 0}, ${(91 + shade) | 0}, ${(98 + shade) | 0})`;
        ctx.fillRect(rx * step + 2, ry * step + 2, step - 4, step - 4);
      }
    }
    ctx.fillStyle = createNoisePattern(ctx, 256, 651, 'rgba(35,38,42,0.18)', 'rgba(130,136,144,0.14)', 500);
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(36, 39, 44, 0.8)';
    for (let i = 0; i < n; i++) {
      ctx.fillRect(0, i * step, w, 3);
      ctx.fillRect(i * step, 0, 3, h);
    }
  }, aniso, true);
  terraceTile.repeat.set(3, 3);

  const terraceTileNormal = makeTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = 'rgb(128,128,255)';
    ctx.fillRect(0, 0, w, h);
    const n = 3;
    const step = w / n;
    for (let i = 0; i < n; i++) {
      const p = Math.round(i * step);
      ctx.fillStyle = 'rgb(128,95,245)';
      ctx.fillRect(0, p, w, 3);
      ctx.fillStyle = 'rgb(95,128,245)';
      ctx.fillRect(p, 0, 3, h);
    }
  }, aniso, false);
  terraceTileNormal.repeat.set(3, 3);

  // 10. Asphalt Street (512x512 seamless)
  const asphaltRoad = makeTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#292c31';
    ctx.fillRect(0, 0, w, h);
    const rng = createSeededRng(701);
    for (let i = 0; i < 28; i++) {
      drawSoftCloud(ctx, w, h, rng() * w, rng() * h, 110 + rng() * 140, '32,36,42', 0.08);
    }
    ctx.fillStyle = createNoisePattern(ctx, 256, 702, 'rgba(16,18,22,0.42)', 'rgba(92,98,108,0.28)', 900);
    ctx.fillRect(0, 0, w, h);
  }, aniso, true);
  asphaltRoad.repeat.set(4, 4);

  // 11. Interlocking Sidewalk & Driveway Pavers (512x512)
  const sidewalkPaver = makeTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#53575e';
    ctx.fillRect(0, 0, w, h);
    const rng = createSeededRng(750);
    const rows = 8;
    const cols = 4;
    const rh = h / rows;
    const cw = w / cols;
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * (cw * 0.5);
      for (let c = -1; c <= cols; c++) {
        const x = c * cw + off;
        const y = r * rh;
        const v = (rng() - 0.5) * 18;
        ctx.fillStyle = `rgb(${(116 + v) | 0}, ${(119 + v) | 0}, ${(124 + v) | 0})`;
        ctx.fillRect(x + 3, y + 3, cw - 6, rh - 6);
      }
    }
    ctx.fillStyle = createNoisePattern(ctx, 256, 751, 'rgba(40,42,46,0.16)', 'rgba(165,168,174,0.14)', 550);
    ctx.fillRect(0, 0, w, h);
  }, aniso, true);
  sidewalkPaver.repeat.set(3, 3);

  // 12. Lush Manicured Garden Grass Lawn (512x512 seamless)
  const grassLawn = makeTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#3a662b';
    ctx.fillRect(0, 0, w, h);
    const rng = createSeededRng(801);
    for (let i = 0; i < 32; i++) {
      const rgb = rng() > 0.5 ? '86,136,54' : '34,72,26';
      drawSoftCloud(ctx, w, h, rng() * w, rng() * h, 100 + rng() * 140, rgb, 0.09);
    }
    const bladeStamp = makeCanvas(192, 192, (bctx, bw, bh) => {
      const brng = createSeededRng(802);
      for (let i = 0; i < 420; i++) {
        const bx = brng() * bw;
        const by = brng() * bh;
        const len = 4 + brng() * 8;
        const tilt = (brng() - 0.5) * 5;
        bctx.strokeStyle = brng() > 0.45 ? 'rgba(116,166,68,0.45)' : 'rgba(32,68,24,0.45)';
        bctx.lineWidth = 1.2;
        for (let ox = -bw; ox <= bw; ox += bw) {
          for (let oy = -bh; oy <= bh; oy += bh) {
            const px = bx + ox;
            const py = by + oy;
            if (px < -10 || px > bw + 10 || py < -10 || py > bh + 10) continue;
            bctx.beginPath();
            bctx.moveTo(px, py);
            bctx.lineTo(px + tilt, py - len);
            bctx.stroke();
          }
        }
      }
    });
    ctx.fillStyle = ctx.createPattern(bladeStamp, 'repeat');
    ctx.fillRect(0, 0, w, h);
  }, aniso, true);
  grassLawn.repeat.set(3, 3);

  // 13. Woven Area Rug (512x512 seamless boucle weave)
  const wovenRug = makeTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#cfc5b4';
    ctx.fillRect(0, 0, w, h);
    const weaveStamp = makeCanvas(64, 64, (wctx, sw, sh) => {
      const wrng = createSeededRng(850);
      for (let y = 0; y < sh; y += 4) {
        wctx.fillStyle = wrng() > 0.5 ? 'rgba(176,164,145,0.28)' : 'rgba(232,225,212,0.28)';
        wctx.fillRect(0, y, sw, 2);
      }
      for (let x = 0; x < sw; x += 6) {
        wctx.fillStyle = wrng() > 0.5 ? 'rgba(162,148,128,0.22)' : 'rgba(240,234,222,0.22)';
        wctx.fillRect(x, 0, 3, sh);
      }
    });
    ctx.fillStyle = ctx.createPattern(weaveStamp, 'repeat');
    ctx.fillRect(0, 0, w, h);
  }, aniso, true);
  wovenRug.repeat.set(3, 3);

  // 14. Grid-Tufted Beige Upholstered Headboard (4x4 pillows, 512x512) + Normal
  const tuftedLeather = makeTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#c8bca7';
    ctx.fillRect(0, 0, w, h);
    const grid = 4;
    const cell = w / grid;
    for (let r = 0; r < grid; r++) {
      for (let c = 0; c < grid; c++) {
        const x = c * cell;
        const y = r * cell;
        const rg = ctx.createRadialGradient(x + cell * 0.5, y + cell * 0.45, cell * 0.08, x + cell * 0.5, y + cell * 0.5, cell * 0.72);
        rg.addColorStop(0, '#dbd1bf');
        rg.addColorStop(0.65, '#c7ba9f');
        rg.addColorStop(1, '#9d8f79');
        ctx.fillStyle = rg;
        ctx.fillRect(x + 2, y + 2, cell - 4, cell - 4);
      }
    }
    ctx.fillStyle = createNoisePattern(ctx, 256, 860, 'rgba(120,108,92,0.08)', 'rgba(245,240,230,0.08)', 400);
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(110, 98, 82, 0.78)';
    ctx.lineWidth = 4;
    for (let i = 0; i <= grid; i++) {
      ctx.beginPath();
      ctx.moveTo(i * cell, 0);
      ctx.lineTo(i * cell, h);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * cell);
      ctx.lineTo(w, i * cell);
      ctx.stroke();
    }
  }, aniso, true);

  const tuftedLeatherNormal = makeTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = 'rgb(128,128,255)';
    ctx.fillRect(0, 0, w, h);
    const grid = 4;
    const cell = w / grid;
    for (let r = 0; r < grid; r++) {
      for (let c = 0; c < grid; c++) {
        const x = c * cell;
        const y = r * cell;
        const gx = ctx.createLinearGradient(x, 0, x + cell, 0);
        gx.addColorStop(0.0, 'rgb(64,128,225)');
        gx.addColorStop(0.18, 'rgb(112,128,252)');
        gx.addColorStop(0.50, 'rgb(128,128,255)');
        gx.addColorStop(0.82, 'rgb(144,128,252)');
        gx.addColorStop(1.0, 'rgb(192,128,225)');
        ctx.fillStyle = gx;
        ctx.fillRect(x, y, cell, cell);

        const gy = ctx.createLinearGradient(0, y, 0, y + cell);
        gy.addColorStop(0.0, 'rgba(128,192,225,0.5)');
        gy.addColorStop(0.20, 'rgba(128,140,252,0.5)');
        gy.addColorStop(0.50, 'rgba(128,128,255,0.5)');
        gy.addColorStop(0.80, 'rgba(128,116,252,0.5)');
        gy.addColorStop(1.0, 'rgba(128,64,225,0.5)');
        ctx.fillStyle = gy;
        ctx.fillRect(x, y, cell, cell);
      }
    }
  }, aniso, false);

  // 15. Woven Linen Upholstery & Bedding (512x512 seamless)
  const wovenLinen = makeTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#ddd5c7';
    ctx.fillRect(0, 0, w, h);
    const linenStamp = makeCanvas(32, 32, (lctx, lw, lh) => {
      for (let y = 0; y < lh; y += 2) {
        lctx.fillStyle = y % 4 === 0 ? 'rgba(182,172,156,0.18)' : 'rgba(248,244,236,0.18)';
        lctx.fillRect(0, y, lw, 1);
      }
      for (let x = 0; x < lw; x += 2) {
        lctx.fillStyle = x % 4 === 0 ? 'rgba(175,165,148,0.14)' : 'rgba(250,247,240,0.14)';
        lctx.fillRect(x, 0, 1, lh);
      }
    });
    ctx.fillStyle = ctx.createPattern(linenStamp, 'repeat');
    ctx.fillRect(0, 0, w, h);
  }, aniso, true);
  wovenLinen.repeat.set(3, 3);

  // 16. Muted Neighboring House Brick/Masonry (512x512)
  const brickNeighbor = makeTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#6c6258';
    ctx.fillRect(0, 0, w, h);
    const rng = createSeededRng(901);
    const rows = 16;
    const cols = 6;
    const rh = h / rows;
    const cw = w / cols;
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * (cw * 0.5);
      for (let c = -1; c <= cols; c++) {
        const shade = (rng() - 0.5) * 26;
        ctx.fillStyle = `rgb(${(146 + shade) | 0}, ${(124 + shade * 0.8) | 0}, ${(108 + shade * 0.7) | 0})`;
        ctx.fillRect(c * cw + off + 2, r * rh + 2, cw - 4, rh - 4);
      }
    }
  }, aniso, true);
  brickNeighbor.repeat.set(3, 3);

  // 17. Dense Micro-Botanical Foliage Cluster Sprite (1024x1024 crisp alpha cutout)
  // Stratified woody twigs + ~135 small varied natural leaves so closeups look lush, never paper-cutout.
  const leafClusterTex = makeTex(1024, 1024, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const rng = createSeededRng(950);

    // Fine branching dark twigs
    ctx.strokeStyle = '#2d351d';
    ctx.lineCap = 'round';
    const twigs = [
      [512, 950, 495, 680, 514, 340, 6],
      [505, 760, 390, 610, 290, 470, 4],
      [508, 720, 635, 580, 745, 440, 4],
      [506, 560, 410, 410, 340, 250, 3.5],
      [510, 520, 625, 380, 705, 240, 3.5]
    ];
    for (const [x0, y0, cx0, cy0, x1, y1, lw] of twigs) {
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.quadraticCurveTo(cx0, cy0, x1, y1);
      ctx.stroke();
    }

    const drawMicroLeaf = (cx, cy, len, wid, angle, shade) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angle);

      const lg = ctx.createLinearGradient(-wid, 0, wid, -len * 0.6);
      if (shade === 0) {
        lg.addColorStop(0.0, '#102611');
        lg.addColorStop(0.45, '#1d441b');
        lg.addColorStop(1.0, '#2a5a23');
      } else if (shade === 1) {
        lg.addColorStop(0.0, '#183717');
        lg.addColorStop(0.5, '#2b5e25');
        lg.addColorStop(1.0, '#3e7830');
      } else if (shade === 2) {
        lg.addColorStop(0.0, '#20451c');
        lg.addColorStop(0.52, '#3a722d');
        lg.addColorStop(1.0, '#538e3a');
      } else {
        lg.addColorStop(0.0, '#0e200f');
        lg.addColorStop(0.55, '#183416');
        lg.addColorStop(1.0, '#244a1f');
      }

      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-wid * 0.92, -len * 0.28, -wid * 0.85, -len * 0.72, 0, -len);
      ctx.bezierCurveTo(wid * 0.85, -len * 0.72, wid * 0.92, -len * 0.28, 0, 0);
      ctx.closePath();
      ctx.fill();

      // Subtle glossy cuticle sheen & center vein
      ctx.fillStyle = 'rgba(195, 232, 130, 0.12)';
      ctx.beginPath();
      ctx.ellipse(-wid * 0.22, -len * 0.45, wid * 0.22, len * 0.26, -0.15, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(130, 178, 86, 0.42)';
      ctx.lineWidth = Math.max(1.0, wid * 0.055);
      ctx.beginPath();
      ctx.moveTo(0, -2);
      ctx.lineTo(0, -len * 0.90);
      ctx.stroke();

      ctx.restore();
    };

    // Stratified 135 natural leaves (back dark -> mid dense -> outer tips)
    for (let i = 0; i < 135; i++) {
      const layer = i < 48 ? 3 : i < 98 ? (i % 2) : (i % 3 === 0 ? 2 : 1);
      const rad = Math.sqrt(rng()) * 375;
      const theta = rng() * Math.PI * 2;
      const lx = 512 + Math.cos(theta) * rad;
      const ly = 512 + Math.sin(theta) * rad * 0.94;
      const len = 72 + rng() * 64;
      const wid = len * (0.28 + rng() * 0.12);
      const ang = theta + Math.PI * 0.5 + (rng() - 0.5) * 1.15;
      drawMicroLeaf(lx, ly, len, wid, ang, layer);
    }
  }, aniso, true, false);

  // 18. Dense Botanical Bougainvillea Spray Sprite (1024x1024 crisp alpha cutout)
  // Dark under-leaves + 68 delicate crinkled 3-bract papery blossoms so flowers sit naturally in foliage.
  const bougainvilleaTex = makeTex(1024, 1024, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const rng = createSeededRng(960);

    // Subtle dark foliage backing inside flower clusters (neutral sage-olive so instance tint only hits softly)
    for (let l = 0; l < 42; l++) {
      const rad = Math.sqrt(rng()) * 335;
      const th = rng() * Math.PI * 2;
      const lx = 512 + Math.cos(th) * rad;
      const ly = 512 + Math.sin(th) * rad;
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(th + (rng() - 0.5) * 1.2);
      ctx.fillStyle = l % 2 === 0 ? '#273a25' : '#32482e';
      ctx.beginPath();
      ctx.ellipse(0, -28, 18, 34, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    const drawBougainvilleaTrio = (cx, cy, r, rotOffset, shadeIdx) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rotOffset);
      const shades = [
        ['#ffffff', '#efe0e8', '#bfa1b1'],
        ['#fcf6f9', '#e5cfdc', '#b492a6'],
        ['#f5e8ef', '#d9becf', '#a68297']
      ];
      const pal = shades[shadeIdx % shades.length];

      for (let b = 0; b < 3; b++) {
        const ang = (b * Math.PI * 2) / 3 + (rng() - 0.5) * 0.34;
        ctx.save();
        ctx.rotate(ang);

        const bg = ctx.createRadialGradient(0, -r * 0.34, r * 0.05, 0, -r * 0.55, r * 0.88);
        bg.addColorStop(0.0, pal[0]);
        bg.addColorStop(0.58, pal[1]);
        bg.addColorStop(1.0, pal[2]);
        ctx.fillStyle = bg;

        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(-r * 0.55, -r * 0.14, -r * 0.68, -r * 0.60, -r * 0.32, -r * 0.86);
        ctx.quadraticCurveTo(-r * 0.10, -r * 1.0, 0, -r * 1.02);
        ctx.quadraticCurveTo(r * 0.10, -r * 1.0, r * 0.32, -r * 0.86);
        ctx.bezierCurveTo(r * 0.68, -r * 0.60, r * 0.55, -r * 0.14, 0, 0);
        ctx.fill();

        ctx.strokeStyle = 'rgba(130, 102, 118, 0.38)';
        ctx.lineWidth = 1.2;
        ctx.stroke();

        ctx.strokeStyle = 'rgba(148, 120, 136, 0.45)';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(0, -2);
        ctx.quadraticCurveTo(r * 0.03, -r * 0.46, 0, -r * 0.90);
        ctx.stroke();
        ctx.restore();
      }

      // Tiny cream-white inner floret tube
      ctx.fillStyle = '#fff9ee';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    for (let i = 0; i < 68; i++) {
      const rad = Math.sqrt(rng()) * 365;
      const th = rng() * Math.PI * 2;
      const fx = 512 + Math.cos(th) * rad;
      const fy = 512 + Math.sin(th) * rad;
      const fr = 40 + rng() * 28;
      drawBougainvilleaTrio(fx, fy, fr, rng() * Math.PI * 2, i);
    }
  }, aniso, true, false);

  // 18b. Feathery Pinnate Areca Palm Frond Cutout (512x1024 alpha cutout)
  const palmFrondTex = makeTex(512, 1024, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const rng = createSeededRng(970);

    // Central tapering yellow-green rachis spine
    const spineG = ctx.createLinearGradient(0, h, 0, 40);
    spineG.addColorStop(0.0, '#3e5e26');
    spineG.addColorStop(0.65, '#4b732e');
    spineG.addColorStop(1.0, '#628d3a');
    ctx.strokeStyle = spineG;
    ctx.lineCap = 'round';
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(256, 1005);
    ctx.quadraticCurveTo(252, 520, 256, 48);
    ctx.stroke();

    // 44 alternating narrow arched palm leaflets per side
    for (let i = 0; i < 44; i++) {
      const t = i / 43;
      const yBase = 955 - t * 885;
      const env = Math.sin(Math.pow(t, 0.72) * Math.PI * 0.94 + 0.08);
      const bladeLen = 78 + env * 168 + (rng() - 0.5) * 18;
      const bladeW = 9 + env * 7;

      for (const side of [-1, 1]) {
        const yJ = yBase + (side > 0 ? 8 : 0) + (rng() - 0.5) * 6;
        const tipX = 256 + side * bladeLen * (0.86 + (1.0 - t) * 0.12);
        const tipY = yJ - 45 - t * 55 + bladeLen * 0.14;
        const midX = 256 + side * bladeLen * 0.52;
        const midY = yJ - 68 - t * 38;

        const lg = ctx.createLinearGradient(256, yJ, tipX, tipY);
        lg.addColorStop(0.0, '#22471d');
        lg.addColorStop(0.52, '#356c29');
        lg.addColorStop(1.0, '#4d8734');

        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.moveTo(256, yJ - bladeW * 0.5);
        ctx.quadraticCurveTo(midX, midY - bladeW * 0.55, tipX, tipY);
        ctx.quadraticCurveTo(midX, midY + bladeW * 0.45, 256, yJ + bladeW * 0.5);
        ctx.closePath();
        ctx.fill();
      }
    }
  }, aniso, true, false);

  // 18c. Rough Furrowed Tree Bark Diffuse + Normal Map (512x512)
  const barkTex = makeTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#4a3d31';
    ctx.fillRect(0, 0, w, h);
    const rng = createSeededRng(985);
    for (let i = 0; i < 420; i++) {
      const bx = rng() * w;
      const by = rng() * h;
      const bw = 3 + rng() * 9;
      const bh = 35 + rng() * 95;
      const dark = rng() > 0.42;
      ctx.fillStyle = dark ? `rgba(28, 22, 16, ${0.25 + rng() * 0.35})` : `rgba(112, 96, 78, ${0.18 + rng() * 0.24})`;
      ctx.fillRect(bx, by, bw, bh);
    }
    // Subtle moss/lichen flecks
    for (let i = 0; i < 90; i++) {
      ctx.fillStyle = `rgba(68, 84, 52, ${0.12 + rng() * 0.18})`;
      ctx.beginPath();
      ctx.ellipse(rng() * w, rng() * h, 4 + rng() * 12, 8 + rng() * 20, rng() * 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }, aniso, true);
  barkTex.repeat.set(2, 4);

  const barkNormal = makeTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = 'rgb(128,128,255)';
    ctx.fillRect(0, 0, w, h);
    const rng = createSeededRng(986);
    for (let i = 0; i < 360; i++) {
      const bx = rng() * w;
      const by = rng() * h;
      const bh = 32 + rng() * 90;
      ctx.strokeStyle = rng() > 0.5 ? 'rgba(170, 134, 248, 0.42)' : 'rgba(86, 122, 248, 0.42)';
      ctx.lineWidth = 2 + rng() * 4;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.quadraticCurveTo(bx + (rng() - 0.5) * 14, by + bh * 0.5, bx + (rng() - 0.5) * 10, by + bh);
      ctx.stroke();
    }
  }, aniso, false);
  barkNormal.repeat.set(2, 4);

  // 19. Warm Wall-Wash Conical Sconce Gradient (128x256)
  // Bottom (y=h) = narrow bright fixture core; Top (y=0) = wide feathered parabolic wall wash
  const sconceConeTex = makeTex(128, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const img = ctx.createImageData(w, h);
    const data = img.data;
    for (let y = 0; y < h; y++) {
      // t = 0 at bottom fixture origin, t = 1 at far top fade
      const t = 1.0 - y / (h - 1);
      const verticalFade = Math.pow(1.0 - t, 1.55) * Math.min(1.0, t * 14.0 + 0.15);
      const halfSpread = 0.065 + Math.pow(t, 0.78) * 0.39;
      for (let x = 0; x < w; x++) {
        const nx = (x / (w - 1) - 0.5) * 2.0; // -1..1
        const dist = Math.abs(nx) / halfSpread;
        if (dist >= 1.25) continue;
        const radial = Math.exp(-dist * dist * 2.4) * Math.max(0.0, 1.0 - Math.pow(dist / 1.25, 3.0));
        const alpha = Math.max(0, Math.min(1, verticalFade * radial));
        if (alpha <= 0.002) continue;
        const idx = (y * w + x) * 4;
        data[idx] = 255;
        data[idx + 1] = Math.round(224 - t * 44);
        data[idx + 2] = Math.round(156 - t * 62);
        data[idx + 3] = Math.round(alpha * 255);
      }
    }
    ctx.putImageData(img, 0, 0);
  }, aniso, true, false);

  // 20. Gate Pier House Number Plaque "191" (512x256)
  const houseNumber191 = makeTex(512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#1e2127';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#d1af6e';
    ctx.lineWidth = 10;
    ctx.strokeRect(14, 14, w - 28, h - 28);
    ctx.strokeStyle = 'rgba(209, 175, 110, 0.45)';
    ctx.lineWidth = 2;
    ctx.strokeRect(26, 26, w - 52, h - 52);

    ctx.fillStyle = '#e7ca88';
    ctx.font = '700 132px Georgia, "Times New Roman", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('191', w / 2, h / 2 + 6);
  }, aniso, true, false);

  return {
    stuccoCream,
    stuccoNormal,
    stuccoRough,
    charcoalSlate,
    charcoalNormal,
    limestonePlinth,
    marbleTileColor,
    marbleTileNormal,
    marbleTileRough,
    marbleVeined,
    walnutFluted,
    walnutFlutedNormal,
    walnutWood,
    walnutNormal,
    darkSlateRoof,
    terraceTile,
    terraceTileNormal,
    asphaltRoad,
    sidewalkPaver,
    grassLawn,
    wovenRug,
    tuftedLeather,
    tuftedLeatherNormal,
    wovenLinen,
    brickNeighbor,
    leafClusterTex,
    bougainvilleaTex,
    palmFrondTex,
    barkTex,
    barkNormal,
    sconceConeTex,
    houseNumber191
  };
}

/**
 * Inject world-space architectural weathering, moisture base grounding,
 * and roughness breakup via a shared cached GLSL program key.
 */
function applyArchWeathering(mat, strength = 0.085) {
  mat.customProgramCacheKey = () => 'arch-weather-v1';
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uWeatherStrength = { value: strength };
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        '#include <common>\nvarying vec3 vArchWorldPos;'
      )
      .replace(
        '#include <worldpos_vertex>',
        '#include <worldpos_vertex>\nvec4 wpArch = modelMatrix * vec4(transformed, 1.0);\nvArchWorldPos = wpArch.xyz;'
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec3 vArchWorldPos;
uniform float uWeatherStrength;
float archHash(vec3 p) {
  p = fract(p * 0.3183099 + vec3(0.11, 0.17, 0.13));
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}`
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
float macroN = archHash(floor(vArchWorldPos * 1.15));
float microN = archHash(floor(vArchWorldPos * 5.2));
float weatherMod = (macroN - 0.5) * uWeatherStrength + (microN - 0.5) * (uWeatherStrength * 0.45);
float baseDamp = mix(0.87, 1.0, smoothstep(0.02, 0.58, vArchWorldPos.y));
diffuseColor.rgb *= (1.0 + weatherMod) * baseDamp;`
      );
  };
  return mat;
}

/**
 * Build calibrated PBR materials using procedural textures and real-world UV tile sizes.
 */
export function createMaterials(tex) {
  const stuccoCream = applyArchWeathering(new THREE.MeshStandardMaterial({
    map: tex.stuccoCream,
    normalMap: tex.stuccoNormal,
    normalScale: new THREE.Vector2(0.55, 0.55),
    roughness: 0.89,
    metalness: 0.02,
    userData: { tileMeters: 1.8 }
  }), 0.09);

  const stuccoWarmTaupe = applyArchWeathering(new THREE.MeshStandardMaterial({
    color: 0xc5b9a6,
    map: tex.stuccoCream,
    normalMap: tex.stuccoNormal,
    normalScale: new THREE.Vector2(0.50, 0.50),
    roughness: 0.87,
    metalness: 0.02,
    userData: { tileMeters: 1.8 }
  }), 0.085);

  const charcoalSlate = applyArchWeathering(new THREE.MeshStandardMaterial({
    map: tex.charcoalSlate,
    normalMap: tex.charcoalNormal,
    normalScale: new THREE.Vector2(0.42, 0.42),
    roughness: 0.85,
    metalness: 0.05,
    userData: { tileMeters: 1.8 }
  }), 0.09);

  const archTrimCream = applyArchWeathering(new THREE.MeshStandardMaterial({
    color: 0xeadcc2,
    map: tex.stuccoCream,
    normalMap: tex.stuccoNormal,
    normalScale: new THREE.Vector2(0.18, 0.18),
    roughness: 0.60,
    metalness: 0.04,
    userData: { tileMeters: 1.5 }
  }), 0.055);

  const limestonePlinth = applyArchWeathering(new THREE.MeshStandardMaterial({
    map: tex.limestonePlinth,
    normalMap: tex.stuccoNormal,
    normalScale: new THREE.Vector2(0.48, 0.48),
    roughness: 0.78,
    metalness: 0.04,
    userData: { tileMeters: 2.0 }
  }), 0.09);

  const darkSlateRoof = new THREE.MeshStandardMaterial({
    map: tex.darkSlateRoof,
    normalMap: tex.charcoalNormal,
    normalScale: new THREE.Vector2(0.48, 0.48),
    roughness: 0.74,
    metalness: 0.08,
    userData: { tileMeters: 2.0 }
  });

  const terraceTile = new THREE.MeshStandardMaterial({
    map: tex.terraceTile,
    normalMap: tex.terraceTileNormal,
    normalScale: new THREE.Vector2(0.44, 0.44),
    roughness: 0.68,
    metalness: 0.05,
    userData: { tileMeters: 1.8 }
  });

  const asphaltRoad = applyArchWeathering(new THREE.MeshStandardMaterial({
    map: tex.asphaltRoad,
    normalMap: tex.stuccoNormal,
    normalScale: new THREE.Vector2(0.45, 0.45),
    roughness: 0.89,
    metalness: 0.02,
    userData: { tileMeters: 3.0 }
  }), 0.14);

  const sidewalkPaver = applyArchWeathering(new THREE.MeshStandardMaterial({
    map: tex.sidewalkPaver,
    normalMap: tex.terraceTileNormal,
    normalScale: new THREE.Vector2(0.52, 0.52),
    roughness: 0.85,
    metalness: 0.02,
    userData: { tileMeters: 1.6 }
  }), 0.10);

  const grassLawn = applyArchWeathering(new THREE.MeshStandardMaterial({
    map: tex.grassLawn,
    normalMap: tex.stuccoNormal,
    normalScale: new THREE.Vector2(0.55, 0.55),
    roughness: 0.93,
    metalness: 0.0,
    userData: { tileMeters: 2.0 }
  }), 0.14);

  const brickNeighbor = applyArchWeathering(new THREE.MeshStandardMaterial({
    map: tex.brickNeighbor,
    normalMap: tex.stuccoNormal,
    normalScale: new THREE.Vector2(0.48, 0.48),
    roughness: 0.91,
    metalness: 0.02,
    userData: { tileMeters: 2.2 }
  }), 0.12);

  const concreteNeighbor = applyArchWeathering(new THREE.MeshStandardMaterial({
    color: 0x868078,
    map: tex.stuccoCream,
    normalMap: tex.stuccoNormal,
    normalScale: new THREE.Vector2(0.38, 0.38),
    roughness: 0.93,
    metalness: 0.02,
    userData: { tileMeters: 2.5 }
  }), 0.11);

  const blackMetal = new THREE.MeshStandardMaterial({
    color: 0x16191e,
    roughness: 0.34,
    metalness: 0.86
  });

  const darkBronze = new THREE.MeshStandardMaterial({
    color: 0x261f18,
    roughness: 0.30,
    metalness: 0.86
  });

  const brass = new THREE.MeshStandardMaterial({
    color: 0xd1af6e,
    roughness: 0.24,
    metalness: 0.92
  });

  const chrome = new THREE.MeshStandardMaterial({
    color: 0xdde3e8,
    roughness: 0.14,
    metalness: 0.96
  });

  const glassArch = new THREE.MeshStandardMaterial({
    color: 0x0d1620,
    roughness: 0.04,
    metalness: 0.36,
    transparent: true,
    opacity: 0.44,
    envMapIntensity: 2.35,
    depthWrite: false
  });

  const glassClear = new THREE.MeshStandardMaterial({
    color: 0xd6e6f0,
    roughness: 0.03,
    metalness: 0.18,
    transparent: true,
    opacity: 0.28,
    envMapIntensity: 2.05,
    depthWrite: false
  });

  const carPaintSilver = new THREE.MeshStandardMaterial({
    color: 0xb2bac2,
    metalness: 0.84,
    roughness: 0.24,
    envMapIntensity: 1.32
  });

  const carGlass = new THREE.MeshStandardMaterial({
    color: 0x090e14,
    metalness: 0.28,
    roughness: 0.04,
    envMapIntensity: 2.25
  });

  const carTireRubber = new THREE.MeshStandardMaterial({
    color: 0x17191c,
    roughness: 0.86,
    metalness: 0.04
  });

  const carHeadlight = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xfff2d6,
    emissiveIntensity: 2.2,
    roughness: 0.1
  });

  const carTaillight = new THREE.MeshStandardMaterial({
    color: 0xb01520,
    emissive: 0xff2430,
    emissiveIntensity: 1.8,
    roughness: 0.15
  });

  const marbleTile = new THREE.MeshStandardMaterial({
    map: tex.marbleTileColor,
    normalMap: tex.marbleTileNormal,
    normalScale: new THREE.Vector2(0.32, 0.32),
    roughness: 0.20,
    metalness: 0.04,
    envMapIntensity: 1.25,
    userData: { tileMeters: 1.6 }
  });

  const marbleVeined = new THREE.MeshStandardMaterial({
    map: tex.marbleVeined,
    normalMap: tex.stuccoNormal,
    normalScale: new THREE.Vector2(0.12, 0.12),
    roughness: 0.18,
    metalness: 0.04,
    envMapIntensity: 1.15,
    userData: { tileMeters: 2.2 }
  });

  const interiorWall = new THREE.MeshStandardMaterial({
    color: 0xf2ece1,
    map: tex.stuccoCream,
    normalMap: tex.stuccoNormal,
    normalScale: new THREE.Vector2(0.18, 0.18),
    roughness: 0.82,
    metalness: 0.01,
    userData: { tileMeters: 2.0 }
  });

  const interiorCeiling = new THREE.MeshStandardMaterial({
    color: 0xf6f2ea,
    roughness: 0.88,
    metalness: 0.01
  });

  const walnutFluted = new THREE.MeshStandardMaterial({
    map: tex.walnutFluted,
    normalMap: tex.walnutFlutedNormal,
    normalScale: new THREE.Vector2(0.85, 0.85),
    roughness: 0.56,
    metalness: 0.04,
    userData: { tileMeters: 1.1 }
  });

  const walnutWood = new THREE.MeshStandardMaterial({
    map: tex.walnutWood,
    normalMap: tex.walnutNormal,
    normalScale: new THREE.Vector2(0.35, 0.35),
    roughness: 0.44,
    metalness: 0.04,
    userData: { tileMeters: 1.4 }
  });

  const oakWood = new THREE.MeshStandardMaterial({
    color: 0xb0845c,
    map: tex.walnutWood,
    normalMap: tex.walnutNormal,
    normalScale: new THREE.Vector2(0.28, 0.28),
    roughness: 0.48,
    metalness: 0.03,
    userData: { tileMeters: 1.4 }
  });

  const taupeCabinet = new THREE.MeshStandardMaterial({
    color: 0x7c7062,
    roughness: 0.36,
    metalness: 0.06
  });

  const quartzCounter = new THREE.MeshStandardMaterial({
    color: 0xe6dfd3,
    map: tex.marbleVeined,
    normalMap: tex.stuccoNormal,
    normalScale: new THREE.Vector2(0.10, 0.10),
    roughness: 0.24,
    metalness: 0.02,
    userData: { tileMeters: 1.8 }
  });

  const wovenRug = new THREE.MeshStandardMaterial({
    map: tex.wovenRug,
    normalMap: tex.stuccoNormal,
    normalScale: new THREE.Vector2(0.38, 0.38),
    roughness: 0.94,
    metalness: 0.0,
    userData: { tileMeters: 1.4 }
  });

  const tuftedLeather = new THREE.MeshStandardMaterial({
    map: tex.tuftedLeather,
    normalMap: tex.tuftedLeatherNormal,
    normalScale: new THREE.Vector2(0.75, 0.75),
    roughness: 0.68,
    metalness: 0.03,
    userData: { tileMeters: 1.6 }
  });

  const linenSofa = new THREE.MeshStandardMaterial({
    color: 0xd9d0c1,
    map: tex.wovenLinen,
    normalMap: tex.stuccoNormal,
    normalScale: new THREE.Vector2(0.22, 0.22),
    roughness: 0.90,
    metalness: 0.0,
    userData: { tileMeters: 0.8 }
  });

  const linenSheet = new THREE.MeshStandardMaterial({
    color: 0xf4f0e8,
    map: tex.wovenLinen,
    normalMap: tex.stuccoNormal,
    normalScale: new THREE.Vector2(0.16, 0.16),
    roughness: 0.86,
    metalness: 0.0,
    userData: { tileMeters: 0.8 }
  });

  const taupeThrow = new THREE.MeshStandardMaterial({
    color: 0x8f8273,
    map: tex.wovenLinen,
    normalMap: tex.stuccoNormal,
    normalScale: new THREE.Vector2(0.18, 0.18),
    roughness: 0.88,
    metalness: 0.0,
    userData: { tileMeters: 0.8 }
  });

  const sheerCurtain = new THREE.MeshStandardMaterial({
    color: 0xf5efe3,
    roughness: 0.92,
    transparent: true,
    opacity: 0.38,
    side: THREE.DoubleSide
  });

  const tvScreen = new THREE.MeshStandardMaterial({
    color: 0x090b0f,
    roughness: 0.08,
    metalness: 0.28,
    envMapIntensity: 1.55
  });

  const ceramicWhite = new THREE.MeshStandardMaterial({
    color: 0xf7f5f0,
    roughness: 0.16,
    metalness: 0.04,
    envMapIntensity: 1.10
  });

  const terracottaPot = new THREE.MeshStandardMaterial({
    color: 0xa6583a,
    map: tex.stuccoCream,
    normalMap: tex.stuccoNormal,
    normalScale: new THREE.Vector2(0.32, 0.32),
    roughness: 0.84,
    metalness: 0.02,
    userData: { tileMeters: 0.6 }
  });

  const ceramicPotDark = new THREE.MeshStandardMaterial({
    color: 0x383b40,
    roughness: 0.64,
    metalness: 0.06
  });

  const ceramicPotCream = new THREE.MeshStandardMaterial({
    color: 0xe4dccf,
    roughness: 0.56,
    metalness: 0.04
  });

  const barkWood = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: tex.barkTex,
    normalMap: tex.barkNormal,
    normalScale: new THREE.Vector2(0.74, 0.74),
    roughness: 0.95,
    metalness: 0.0,
    userData: { tileMeters: 0.7 }
  });

  const soilMat = new THREE.MeshStandardMaterial({
    color: 0x241a13,
    roughness: 0.97,
    metalness: 0.0
  });

  const warmLedCove = new THREE.MeshStandardMaterial({
    color: 0xfff0d4,
    emissive: 0xffc46b,
    emissiveIntensity: 2.0,
    roughness: 0.3
  });

  const edisonBulb = new THREE.MeshStandardMaterial({
    color: 0xffe8b0,
    emissive: 0xffb84d,
    emissiveIntensity: 3.1,
    roughness: 0.15
  });

  const sconceLens = new THREE.MeshStandardMaterial({
    color: 0xfff2d6,
    emissive: 0xffc86e,
    emissiveIntensity: 2.8,
    roughness: 0.2
  });

  const windowWarmGlow = new THREE.MeshStandardMaterial({
    color: 0x3b2c1d,
    emissive: 0xffa64a,
    emissiveIntensity: 0.26,
    transparent: true,
    opacity: 0.55,
    roughness: 0.75
  });

  const sconceConeMat = new THREE.MeshBasicMaterial({
    map: tex.sconceConeTex,
    color: 0xffbe68,
    transparent: true,
    opacity: 0.34,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
    userData: { noSSAO: true }
  });

  const leafMat = new THREE.MeshStandardMaterial({
    map: tex.leafClusterTex,
    color: 0xffffff,
    alphaTest: 0.38,
    transparent: false,
    roughness: 0.38,
    metalness: 0.04,
    envMapIntensity: 1.15,
    side: THREE.DoubleSide
  });

  const flowerMat = new THREE.MeshStandardMaterial({
    map: tex.bougainvilleaTex,
    color: 0xffffff,
    alphaTest: 0.38,
    transparent: false,
    roughness: 0.46,
    metalness: 0.02,
    envMapIntensity: 1.05,
    side: THREE.DoubleSide
  });

  const palmFrondMat = new THREE.MeshStandardMaterial({
    map: tex.palmFrondTex,
    color: 0xffffff,
    alphaTest: 0.35,
    transparent: false,
    roughness: 0.40,
    metalness: 0.04,
    envMapIntensity: 1.12,
    side: THREE.DoubleSide
  });

  const plaque191 = new THREE.MeshStandardMaterial({
    map: tex.houseNumber191,
    normalMap: tex.stuccoNormal,
    normalScale: new THREE.Vector2(0.05, 0.05),
    roughness: 0.42,
    metalness: 0.35,
    userData: { noWorldUV: true }
  });

  return {
    stuccoCream,
    stuccoWarmTaupe,
    charcoalSlate,
    archTrimCream,
    limestonePlinth,
    darkSlateRoof,
    terraceTile,
    asphaltRoad,
    sidewalkPaver,
    grassLawn,
    brickNeighbor,
    concreteNeighbor,
    blackMetal,
    darkBronze,
    brass,
    chrome,
    glassArch,
    glassClear,
    carPaintSilver,
    carGlass,
    carTireRubber,
    carHeadlight,
    carTaillight,
    marbleTile,
    marbleVeined,
    interiorWall,
    interiorCeiling,
    walnutFluted,
    walnutWood,
    oakWood,
    taupeCabinet,
    quartzCounter,
    wovenRug,
    tuftedLeather,
    linenSofa,
    linenSheet,
    taupeThrow,
    sheerCurtain,
    tvScreen,
    ceramicWhite,
    terracottaPot,
    ceramicPotDark,
    ceramicPotCream,
    barkWood,
    soilMat,
    warmLedCove,
    edisonBulb,
    sconceLens,
    windowWarmGlow,
    sconceConeMat,
    leafMat,
    flowerMat,
    palmFrondMat,
    plaque191
  };
}

/**
 * Configure 3 atmospheric architectural lighting presets:
 * 'golden' (default twilight sunset), 'day' (crisp Indian daylight), 'night' (dramatic showcase).
 */
export function setupLighting(scene) {
  const skyUniforms = {
    uZenithColor: { value: new THREE.Color(0x21365e) },
    uMidColor: { value: new THREE.Color(0x636382) },
    uHorizonColor: { value: new THREE.Color(0xe6955e) },
    uGroundColor: { value: new THREE.Color(0x1e2026) },
    uSunGlowColor: { value: new THREE.Color(0xffbd72) },
    uSunDir: { value: new THREE.Vector3(-20, 11, 24).normalize() }
  };

  const skyGeo = new THREE.SphereGeometry(95, 40, 24);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: skyUniforms,
    vertexShader: `
      varying vec3 vWorldDir;
      void main() {
        vWorldDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uZenithColor;
      uniform vec3 uMidColor;
      uniform vec3 uHorizonColor;
      uniform vec3 uGroundColor;
      uniform vec3 uSunGlowColor;
      uniform vec3 uSunDir;
      varying vec3 vWorldDir;
      void main() {
        vec3 dir = normalize(vWorldDir);
        float h = dir.y;
        vec3 col = mix(uHorizonColor, uMidColor, smoothstep(0.0, 0.24, max(0.0, h)));
        col = mix(col, uZenithColor, smoothstep(0.22, 0.78, max(0.0, h)));
        if (h < 0.0) {
          col = mix(uHorizonColor * 0.45, uGroundColor, smoothstep(0.0, -0.25, h));
        }
        float sunAmt = max(0.0, dot(dir, normalize(uSunDir)));
        col += uSunGlowColor * pow(sunAmt, 8.0) * 0.48;
        col += uSunGlowColor * pow(sunAmt, 48.0) * 0.55;
        gl_FragColor = vec4(col, 1.0);
      }
    `
  });
  const skyDome = new THREE.Mesh(skyGeo, skyMat);
  skyDome.userData.noSSAO = true;
  scene.add(skyDome);

  scene.fog = new THREE.FogExp2(0x474557, 0.0055);

  const hemiLight = new THREE.HemisphereLight(0x88a8dc, 0x3b2f24, 0.65);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xffbe76, 2.35);
  sunLight.position.set(-20, 14, 24);
  sunLight.target.position.set(0, 3.5, 0);
  scene.add(sunLight.target);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 2;
  sunLight.shadow.camera.far = 65;
  sunLight.shadow.camera.left = -14;
  sunLight.shadow.camera.right = 14;
  sunLight.shadow.camera.top = 15;
  sunLight.shadow.camera.bottom = -13;
  sunLight.shadow.bias = -0.0004;
  sunLight.shadow.normalBias = 0.025;
  sunLight.shadow.radius = 2.6;
  scene.add(sunLight);

  const frontFacadeGlow = new THREE.PointLight(0xffb562, 1.85, 22, 1.30);
  frontFacadeGlow.position.set(0, 4.4, 9.6);
  frontFacadeGlow.userData.architecturalLight = true;
  scene.add(frontFacadeGlow);

  const groundCoreLight = new THREE.PointLight(0xffcc82, 2.25, 13.5, 1.12);
  groundCoreLight.position.set(-1.3, 2.72, 0.4);
  groundCoreLight.userData.architecturalLight = true;
  scene.add(groundCoreLight);

  const upperCoreLight = new THREE.PointLight(0xffc672, 2.35, 15.0, 1.05);
  upperCoreLight.position.set(-1.4, 11.4, 1.2);
  upperCoreLight.userData.architecturalLight = true;
  scene.add(upperCoreLight);

  const lights = {
    hemiLight,
    sunLight,
    frontFacadeGlow,
    groundCoreLight,
    upperCoreLight
  };

  let archLightsOn = true;
  let activePreset = 'golden';

  function applyIntensities() {
    const mult = archLightsOn ? 1.0 : 0.10;
    const isDay = activePreset === 'day';
    const isNight = activePreset === 'night';

    const facadeBase = isDay ? 0.35 : isNight ? 2.35 : 1.85;
    const groundBase = isDay ? 1.15 : isNight ? 2.60 : 2.25;
    const upperBase = isDay ? 0.85 : isNight ? 2.95 : 2.35;

    frontFacadeGlow.intensity = facadeBase * (archLightsOn ? 1.0 : 0.0);
    groundCoreLight.intensity = groundBase * mult;
    upperCoreLight.intensity = upperBase * (archLightsOn ? 1.0 : 0.12);
  }

  function setLightingPreset(preset = 'golden') {
    activePreset = preset;
    const renderer = scene.userData.renderer;

    if (preset === 'day') {
      skyUniforms.uZenithColor.value.setHex(0x2d6fc9);
      skyUniforms.uMidColor.value.setHex(0x6daee9);
      skyUniforms.uHorizonColor.value.setHex(0xdcebf7);
      skyUniforms.uGroundColor.value.setHex(0x52575b);
      skyUniforms.uSunGlowColor.value.setHex(0xfff4dd);
      sunLight.position.set(-16, 26, 20);
      skyUniforms.uSunDir.value.copy(sunLight.position).normalize();

      sunLight.color.setHex(0xfff5e4);
      sunLight.intensity = 2.95;
      hemiLight.color.setHex(0xcbe2ff);
      hemiLight.groundColor.setHex(0x585246);
      hemiLight.intensity = 0.92;
      scene.fog.color.setHex(0xcbe0f2);
      scene.fog.density = 0.0036;
      scene.environmentIntensity = 0.78;
      if (renderer) renderer.toneMappingExposure = 1.05;
    } else if (preset === 'night') {
      skyUniforms.uZenithColor.value.setHex(0x060a14);
      skyUniforms.uMidColor.value.setHex(0x10192c);
      skyUniforms.uHorizonColor.value.setHex(0x272334);
      skyUniforms.uGroundColor.value.setHex(0x0d0f14);
      skyUniforms.uSunGlowColor.value.setHex(0x3a4d78);
      sunLight.position.set(-14, 18, 20);
      skyUniforms.uSunDir.value.copy(sunLight.position).normalize();

      sunLight.color.setHex(0x6c8cc4);
      sunLight.intensity = 0.48;
      hemiLight.color.setHex(0x3a4f7c);
      hemiLight.groundColor.setHex(0x191614);
      hemiLight.intensity = 0.36;
      scene.fog.color.setHex(0x121826);
      scene.fog.density = 0.0065;
      scene.environmentIntensity = 0.36;
      if (renderer) renderer.toneMappingExposure = 1.02;
    } else {
      // 'golden' — rich architectural blue-hour twilight contrast with raking sunset & warm sconces
      skyUniforms.uZenithColor.value.setHex(0x111f3f);
      skyUniforms.uMidColor.value.setHex(0x3d4364);
      skyUniforms.uHorizonColor.value.setHex(0xd87c45);
      skyUniforms.uGroundColor.value.setHex(0x16181f);
      skyUniforms.uSunGlowColor.value.setHex(0xffb464);
      sunLight.position.set(-21, 12.2, 22);
      skyUniforms.uSunDir.value.copy(sunLight.position).normalize();

      sunLight.color.setHex(0xffb96f);
      sunLight.intensity = 2.15;
      hemiLight.color.setHex(0x7090cc);
      hemiLight.groundColor.setHex(0x28211b);
      hemiLight.intensity = 0.52;
      scene.fog.color.setHex(0x2f3142);
      scene.fog.density = 0.0054;
      scene.environmentIntensity = 0.66;
      if (renderer) renderer.toneMappingExposure = 1.04;
    }

    applyIntensities();
    if (renderer) renderer.shadowMap.needsUpdate = true;
  }

  function setArchitecturalLights(enabled) {
    archLightsOn = Boolean(enabled);
    applyIntensities();
  }

  setLightingPreset('golden');

  return {
    lights,
    setLightingPreset,
    setArchitecturalLights,
    skyDome,
    sunLight
  };
}
