import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const PLOT = {
  W: 9.14,
  D: 15.24,
  HALF_W: 4.57,
  HALF_D: 7.62,
  FLOOR_H: 3.15
};

let _sharedLeafRosetteGeo = null;
let _sharedFlowerRosetteGeo = null;
let _sharedPalmFrondGeo = null;
let _sharedPillowGeoCache = new Map();

/**
 * Create a 3-plane intersecting curved botanical cluster geometry (~18 tris)
 * so instanced leaves & bougainvillea blossoms read volumetrically from every camera angle.
 */
function getBotanicalClusterGeo(width = 0.25, height = 0.25, curve = 0.04) {
  const planes = [];
  for (let p = 0; p < 3; p++) {
    const g = new THREE.PlaneGeometry(width, height, 2, 2);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vy = pos.getY(i);
      const radial = (vx * vx + vy * vy) / (width * width * 0.5);
      pos.setZ(i, -curve * radial);
    }
    const angle = (p * Math.PI) / 3;
    g.rotateY(angle);
    g.rotateX(p === 0 ? 0.16 : p === 1 ? -0.14 : 0.08);
    g.computeVertexNormals();
    planes.push(g);
  }
  return mergeSimpleGeos(planes);
}

function mergeSimpleGeos(geos) {
  let totalVerts = 0;
  let totalIdx = 0;
  for (const g of geos) {
    totalVerts += g.attributes.position.count;
    totalIdx += g.index ? g.index.count : g.attributes.position.count;
  }
  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);
  const uvs = new Float32Array(totalVerts * 2);
  const indices = new Uint16Array(totalIdx);

  let vOff = 0;
  let iOff = 0;
  for (const g of geos) {
    const p = g.attributes.position;
    const n = g.attributes.normal;
    const u = g.attributes.uv;
    positions.set(p.array, vOff * 3);
    normals.set(n.array, vOff * 3);
    uvs.set(u.array, vOff * 2);
    if (g.index) {
      const idx = g.index.array;
      for (let k = 0; k < idx.length; k++) {
        indices[iOff + k] = idx[k] + vOff;
      }
      iOff += idx.length;
    } else {
      for (let k = 0; k < p.count; k++) {
        indices[iOff + k] = k + vOff;
      }
      iOff += p.count;
    }
    vOff += p.count;
    g.dispose();
  }

  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  merged.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  merged.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  merged.setIndex(new THREE.BufferAttribute(indices, 1));
  return merged;
}

function getLeafRosetteGeo() {
  if (!_sharedLeafRosetteGeo) {
    _sharedLeafRosetteGeo = getBotanicalClusterGeo(0.24, 0.24, 0.045);
  }
  return _sharedLeafRosetteGeo;
}

function getFlowerRosetteGeo() {
  if (!_sharedFlowerRosetteGeo) {
    _sharedFlowerRosetteGeo = getBotanicalClusterGeo(0.20, 0.20, 0.04);
  }
  return _sharedFlowerRosetteGeo;
}

/**
 * Curved 3D arching Areca palm frond blade anchored at base (0,0,0) and drooping gracefully along +Z.
 */
function getPalmFrondGeo() {
  if (!_sharedPalmFrondGeo) {
    const g = new THREE.PlaneGeometry(0.46, 1.0, 2, 10);
    g.translate(0, 0.5, 0);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const t = Math.max(0, Math.min(1, pos.getY(i)));
      // Arch forward along +Z, rise quickly, then droop smoothly toward tip; slight V-fold along spine
      const forward = Math.sin(t * 1.15) * 0.78 + t * 0.25;
      const archY = Math.sin(t * 2.05) * 0.34 - Math.pow(t, 2.2) * 0.24 - Math.abs(vx) * 0.18;
      pos.setX(i, vx * (0.65 + 0.55 * Math.sin(t * Math.PI)));
      pos.setY(i, archY);
      pos.setZ(i, forward);
    }
    g.computeVertexNormals();
    _sharedPalmFrondGeo = g;
  }
  return _sharedPalmFrondGeo;
}

function getSoftPillowGeo(w, h, d) {
  const key = `${w.toFixed(2)}_${h.toFixed(2)}_${d.toFixed(2)}`;
  if (_sharedPillowGeoCache.has(key)) return _sharedPillowGeoCache.get(key);

  const geo = new THREE.BoxGeometry(w, h, d, 14, 14, 5);
  const pos = geo.attributes.position;
  const hw = w * 0.5;
  const hh = h * 0.5;
  const hd = d * 0.5;

  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vy = pos.getY(i);
    const vz = pos.getZ(i);
    const nx = vx / hw;
    const ny = vy / hh;
    const nz = vz / hd;
    const ax = Math.abs(nx);
    const ay = Math.abs(ny);

    const cornerness = Math.pow(ax * ay, 1.3);
    const midEdgeX = (1 - ay * ay) * ax * ax;
    const midEdgeY = (1 - ax * ax) * ay * ay;
    const px = vx * (1 + 0.06 * cornerness - 0.04 * midEdgeY);
    const py = vy * (1 + 0.07 * cornerness - 0.04 * midEdgeX);

    const edgeDist = Math.max(ax, ay);
    const edgeEnv = Math.max(0.16, (1 - 0.42 * ax * ax) * (1 - 0.42 * ay * ay));
    const centerPuff = 1.0 + 0.44 * (1 - ax * ax) * (1 - ay * ay);
    const seamBevel = 1.0 - 0.20 * Math.exp(-Math.pow((edgeDist - 0.91) / 0.055, 2));
    const crease =
      0.007 * Math.sin(nx * 5.2 + ny * 0.7) * (1 - ay * ay) +
      0.005 * Math.cos(ny * 4.4) * (1 - ax * ax);
    const zSign = vz >= 0 ? 1 : -1;
    const pz = vz * edgeEnv * centerPuff * seamBevel + crease * (0.35 + 0.65 * Math.abs(nz)) * zSign;
    pos.setXYZ(i, px, py, pz);
  }
  geo.computeVertexNormals();
  _sharedPillowGeoCache.set(key, geo);
  return geo;
}

function getMatTileMetrics(mat, tileMetersOverride = null) {
  const map = mat?.map || mat?.normalMap || mat?.roughnessMap;
  if (!map || mat?.userData?.noWorldUV) return null;
  const tileMeters = tileMetersOverride || mat?.userData?.tileMeters || 1.8;
  const rx = map.repeat ? map.repeat.x : 1;
  const ry = map.repeat ? map.repeat.y : 1;
  return {
    scaleX: tileMeters * Math.max(0.01, rx),
    scaleY: tileMeters * Math.max(0.01, ry)
  };
}

function applyBoxWorldUVs(geo, w, h, d, mat, tileMetersOverride = null) {
  const m = getMatTileMetrics(mat, tileMetersOverride);
  if (!m) return;
  const uv = geo.attributes.uv;
  if (!uv || uv.count !== 24) return;
  const faceDims = [
    [d, h], // +X
    [d, h], // -X
    [w, d], // +Y
    [w, d], // -Y
    [w, h], // +Z
    [w, h]  // -Z
  ];
  for (let f = 0; f < 6; f++) {
    const [fw, fh] = faceDims[f];
    const base = f * 4;
    for (let v = 0; v < 4; v++) {
      const idx = base + v;
      uv.setXY(idx, (uv.getX(idx) * fw) / m.scaleX, (uv.getY(idx) * fh) / m.scaleY);
    }
  }
  uv.needsUpdate = true;
}

function applyTriplanarWorldUVs(geo, mat, tileMetersOverride = null) {
  const m = getMatTileMetrics(mat, tileMetersOverride);
  if (!m) return;
  const pos = geo.attributes.position;
  const norm = geo.attributes.normal;
  const uv = geo.attributes.uv;
  if (!pos || !norm || !uv) return;

  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i);
    const py = pos.getY(i);
    const pz = pos.getZ(i);
    const nx = Math.abs(norm.getX(i));
    const ny = Math.abs(norm.getY(i));
    const nz = Math.abs(norm.getZ(i));

    if (ny >= nx && ny >= nz) {
      uv.setXY(i, px / m.scaleX + 0.5, pz / m.scaleY + 0.5);
    } else if (nx >= ny && nx >= nz) {
      uv.setXY(i, pz / m.scaleX + 0.5, py / m.scaleY + 0.5);
    } else {
      uv.setXY(i, px / m.scaleX + 0.5, py / m.scaleY + 0.5);
    }
  }
  uv.needsUpdate = true;
}

function seededNoise(x, y, z) {
  const s = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453;
  return s - Math.floor(s);
}

const FLOWER_PALETTES = {
  mixed: [0xb81a52, 0xc8263e, 0xd84c7c, 0xd6961e, 0xc84a28, 0xe8dfd4],
  pink: [0xcc4474, 0xd96e94, 0xb02256, 0xead0d8],
  magenta: [0xb41854, 0x8e1240, 0xd43876, 0xe2729c],
  crimson: [0xa6182c, 0xc4283c, 0x821020, 0xd94c5c],
  gold: [0xd9961e, 0xc46e18, 0xe4b838, 0xcf521e],
  white: [0xeae3d6, 0xdfd4c2, 0xf2ece2, 0xe8c4cc]
};

const LEAF_SHADES = [0x6e855c, 0x8ea67a, 0xb2c998, 0xd4e2ba, 0xffffff];

/**
 * Create modular geometry, architectural trim, lighting sconce, botanical,
 * opening, and furniture builders bound to a scene, collider array, textures, and materials.
 */
export function createHelpers(scene, colliders = [], tex = null, mats = null) {
  const fallbackBlackMat = mats?.blackMetal || new THREE.MeshStandardMaterial({ color: 0x1b1e23, roughness: 0.38, metalness: 0.82 });
  const fallbackBrassMat = mats?.brass || new THREE.MeshStandardMaterial({ color: 0xd1af6e, roughness: 0.25, metalness: 0.9 });
  const fallbackGlassMat = mats?.glassArch || new THREE.MeshStandardMaterial({ color: 0x20303b, transparent: true, opacity: 0.36, roughness: 0.06, metalness: 0.25 });
  const fallbackCreamMat = mats?.archTrimCream || new THREE.MeshStandardMaterial({ color: 0xeee2ca, roughness: 0.65 });
  const fallbackWoodMat = mats?.walnutWood || new THREE.MeshStandardMaterial({ color: 0x5c3e2b, roughness: 0.45 });
  const fallbackSoilMat = mats?.soilMat || new THREE.MeshStandardMaterial({ color: 0x2a2018, roughness: 0.95 });
  const fallbackLeafMat = mats?.leafMat || new THREE.MeshStandardMaterial({ color: 0x3b7630, roughness: 0.42, side: THREE.DoubleSide });
  const fallbackFlowerMat = mats?.flowerMat || new THREE.MeshStandardMaterial({ color: 0xb81a52, roughness: 0.48, side: THREE.DoubleSide });
  const fallbackPalmMat = mats?.palmFrondMat || fallbackLeafMat;

  const leafRosetteGeo = getLeafRosetteGeo();
  const flowerRosetteGeo = getFlowerRosetteGeo();
  const palmFrondGeo = getPalmFrondGeo();

  function registerCollider(mesh, opts) {
    if (!opts?.collider || !colliders) return;
    let root = mesh;
    while (root.parent) root = root.parent;
    root.updateMatrixWorld(true);
    const b = new THREE.Box3().setFromObject(mesh);
    colliders.push({
      minX: b.min.x,
      maxX: b.max.x,
      minY: b.min.y,
      maxY: b.max.y,
      minZ: b.min.z,
      maxZ: b.max.z,
      name: opts.name || ''
    });
  }

  function applyTransformAndAttach(mesh, parent, x, y, z, opts = {}) {
    mesh.position.set(x, y, z);
    if (opts.rx) mesh.rotation.x = opts.rx;
    if (opts.ry) mesh.rotation.y = opts.ry;
    if (opts.rz) mesh.rotation.z = opts.rz;
    mesh.castShadow = opts.cast !== undefined ? opts.cast : true;
    mesh.receiveShadow = opts.receive !== undefined ? opts.receive : true;
    if (opts.name) mesh.name = opts.name;
    (parent || scene).add(mesh);
    registerCollider(mesh, opts);
    return mesh;
  }

  function box(parent, w, h, d, x, y, z, mat, opts = {}) {
    const geo = new THREE.BoxGeometry(w, h, d);
    if (!opts.keepUV) {
      applyBoxWorldUVs(geo, w, h, d, mat, opts.tileMeters || null);
    }
    const mesh = new THREE.Mesh(geo, mat);
    return applyTransformAndAttach(mesh, parent, x, y, z, opts);
  }

  function rbox(parent, w, h, d, x, y, z, radius = 0.04, mat, opts = {}) {
    const safeR = Math.min(radius, Math.min(w, h, d) * 0.45);
    const geo = new RoundedBoxGeometry(w, h, d, 3, safeR);
    if (!opts.keepUV) {
      applyTriplanarWorldUVs(geo, mat, opts.tileMeters || null);
    }
    const mesh = new THREE.Mesh(geo, mat);
    return applyTransformAndAttach(mesh, parent, x, y, z, opts);
  }

  function cyl(parent, rt, rb, h, segs = 20, x = 0, y = 0, z = 0, mat, opts = {}) {
    const geo = new THREE.CylinderGeometry(rt, rb, h, segs, 1, Boolean(opts.openEnded));
    const mesh = new THREE.Mesh(geo, mat);
    return applyTransformAndAttach(mesh, parent, x, y, z, opts);
  }

  function archTrim(parent, outerW, innerW, depth, archRadius, legH, mat, x, y, z, opts = {}) {
    const rIn = innerW > 0 ? innerW * 0.5 : Math.max(0.18, archRadius - 0.10);
    const rOut = Math.max(rIn + 0.06, Math.max(outerW * 0.5, archRadius));
    const hLeg = Math.max(0.0, legH);

    const shape = new THREE.Shape();
    shape.moveTo(-rOut, 0);
    if (hLeg > 0) shape.lineTo(-rOut, hLeg);
    shape.absarc(0, hLeg, rOut, Math.PI, 0, true);
    if (hLeg > 0) shape.lineTo(rOut, 0);
    shape.lineTo(rIn, 0);
    if (hLeg > 0) shape.lineTo(rIn, hLeg);
    shape.absarc(0, hLeg, rIn, 0, Math.PI, false);
    if (hLeg > 0) shape.lineTo(-rIn, 0);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth,
      curveSegments: 28,
      bevelEnabled: true,
      bevelThickness: 0.014,
      bevelSize: 0.012,
      bevelSegments: 2
    });
    geo.translate(0, 0, -depth * 0.5);
    applyTriplanarWorldUVs(geo, mat || fallbackCreamMat, opts.tileMeters || null);

    const mesh = new THREE.Mesh(geo, mat || fallbackCreamMat);
    return applyTransformAndAttach(mesh, parent, x, y, z, opts);
  }

  function buildWallSconce(parent, x, y, z, rotY = 0, mode = 'both') {
    const group = new THREE.Group();
    group.position.set(x, y, z);
    group.rotation.y = rotY;
    (parent || scene).add(group);

    // Backplate & matte black cylindrical sconce body
    box(group, 0.072, 0.14, 0.028, 0, 0, 0.014, fallbackBlackMat, { cast: false, receive: false });
    box(group, 0.042, 0.036, 0.055, 0, 0, 0.038, fallbackBlackMat, { cast: false, receive: false });
    cyl(group, 0.044, 0.044, 0.23, 18, 0, 0, 0.068, fallbackBlackMat, { cast: true, receive: false });
    cyl(group, 0.0455, 0.0455, 0.009, 18, 0, 0.095, 0.068, fallbackBrassMat, { cast: false, receive: false });
    cyl(group, 0.0455, 0.0455, 0.009, 18, 0, -0.095, 0.068, fallbackBrassMat, { cast: false, receive: false });

    const lensMat = mats?.sconceLens || new THREE.MeshStandardMaterial({
      color: 0xfff2d6,
      emissive: 0xffc86e,
      emissiveIntensity: 3.0
    });
    const coneMat = mats?.sconceConeMat || new THREE.MeshBasicMaterial({
      map: tex?.sconceConeTex || null,
      color: 0xffca7a,
      transparent: true,
      opacity: 0.48,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide
    });

    const lenses = [];
    const cones = [];

    const addConeDir = (isUp) => {
      const sign = isUp ? 1 : -1;
      const lens = cyl(group, 0.036, 0.036, 0.01, 14, 0, sign * 0.114, 0.068, lensMat, { cast: false, receive: false });
      lenses.push(lens);

      const conePlane = new THREE.Mesh(new THREE.PlaneGeometry(0.96, 1.45), coneMat);
      conePlane.position.set(0, sign * 0.79, 0.018);
      if (!isUp) conePlane.rotation.z = Math.PI;
      conePlane.userData.noSSAO = true;
      conePlane.userData.isSconceCone = true;
      conePlane.renderOrder = 3;
      group.add(conePlane);
      cones.push(conePlane);

      // Gently outward-tilted secondary soft wash (strictly z > 0, zero wall clipping)
      const crossPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 1.28), coneMat);
      crossPlane.position.set(0, sign * 0.71, 0.085);
      crossPlane.rotation.x = 0.055;
      if (!isUp) crossPlane.rotation.z = Math.PI;
      crossPlane.userData.noSSAO = true;
      crossPlane.userData.isSconceCone = true;
      crossPlane.renderOrder = 3;
      group.add(crossPlane);
      cones.push(crossPlane);
    };

    if (mode === 'both' || mode === 'up') addConeDir(true);
    if (mode === 'both' || mode === 'down') addConeDir(false);

    group.userData.lenses = lenses;
    group.userData.cones = cones;
    group.userData.setLit = (on) => {
      for (const c of cones) c.visible = on;
      for (const l of lenses) l.visible = on;
    };

    return group;
  }

  function populateInstancedFoliageAndFlowers(group, leafTransforms, flowerTransforms, palette = 'mixed', seedBase = 1) {
    const leafCount = leafTransforms.length;
    if (leafCount > 0) {
      const leafInst = new THREE.InstancedMesh(leafRosetteGeo, fallbackLeafMat, leafCount);
      leafInst.castShadow = false;
      leafInst.receiveShadow = true;
      leafInst.userData.noSSAO = true;
      const col = new THREE.Color();
      for (let i = 0; i < leafCount; i++) {
        leafInst.setMatrixAt(i, leafTransforms[i]);
        // Inner/early placements tend darker; outer crown tips get warmer sunlit leaf tones
        const frac = i / Math.max(1, leafCount - 1);
        const shadeIdx = Math.min(
          LEAF_SHADES.length - 1,
          Math.floor(frac * (LEAF_SHADES.length - 1) + (i % 3) * 0.5)
        );
        col.setHex(LEAF_SHADES[shadeIdx]);
        leafInst.setColorAt(i, col);
      }
      leafInst.instanceMatrix.needsUpdate = true;
      if (leafInst.instanceColor) leafInst.instanceColor.needsUpdate = true;
      group.add(leafInst);
    }

    if (flowerTransforms.length > 0 && palette !== 'foliage' && palette !== 'palm') {
      const pal = Array.isArray(palette)
        ? palette
        : FLOWER_PALETTES[palette] || FLOWER_PALETTES.mixed;
      const flowerInst = new THREE.InstancedMesh(flowerRosetteGeo, fallbackFlowerMat, flowerTransforms.length);
      flowerInst.castShadow = false;
      flowerInst.receiveShadow = true;
      flowerInst.userData.noSSAO = true;
      const col = new THREE.Color();
      for (let i = 0; i < flowerTransforms.length; i++) {
        flowerInst.setMatrixAt(i, flowerTransforms[i]);
        col.setHex(pal[(i * 3 + seedBase) % pal.length]);
        flowerInst.setColorAt(i, col);
      }
      flowerInst.instanceMatrix.needsUpdate = true;
      if (flowerInst.instanceColor) flowerInst.instanceColor.needsUpdate = true;
      group.add(flowerInst);
    }
  }

  function buildFlowerBox(parent, w, d, x, y, z, style = 'balcony', density = 1.0) {
    const group = new THREE.Group();
    group.position.set(x, y, z);

    const boxH = style === 'basket' || style === 'hanging' ? 0.24 : 0.30;
    const isBasket = style === 'basket' || style === 'hanging';

    if (isBasket) {
      // Curved matte black wrought-iron hanging flower basket matching tower arches & wall niches
      const rimMat = fallbackBlackMat;
      box(group, w, 0.032, d, 0, boxH * 0.48, 0, rimMat, { cast: true, receive: true });
      box(group, w * 0.88, 0.025, d * 0.78, 0, -boxH * 0.36, -d * 0.06, rimMat, { cast: true });
      const barCount = Math.max(5, Math.round(w * 7));
      for (let i = 0; i < barCount; i++) {
        const bx = -w * 0.46 + (i / (barCount - 1)) * (w * 0.92);
        box(group, 0.018, boxH * 0.85, 0.018, bx, 0.02, d * 0.45, rimMat, { cast: true });
      }
      // Dark coir liner + potting soil
      rbox(group, w * 0.92, boxH * 0.72, d * 0.84, 0, 0.02, -d * 0.02, 0.03, fallbackSoilMat, { cast: true, receive: true });
    } else {
      const troughMat = mats?.stuccoCream || fallbackCreamMat;
      box(group, w, boxH, d, 0, 0, 0, troughMat, { cast: true, receive: true });
      box(group, w + 0.04, 0.045, d + 0.04, 0, boxH * 0.5, 0, mats?.limestonePlinth || troughMat, { cast: true, receive: true });
      box(group, w - 0.08, 0.03, d - 0.08, 0, boxH * 0.44, 0, fallbackSoilMat, { cast: false, receive: true });
    }

    const dummy = new THREE.Object3D();
    const leafMats = [];
    const flowerMats = [];
    const seedOffset = Math.abs(Math.round((x * 13 + y * 7 + z * 19) * 10));

    // Upper lush foliage mound
    const topLeaves = Math.max(18, Math.round(52 * w * density));
    for (let i = 0; i < topLeaves; i++) {
      const r1 = seededNoise(i, 1.1, seedOffset);
      const r2 = seededNoise(i, 2.3, seedOffset);
      const r3 = seededNoise(i, 3.7, seedOffset);
      const lx = (r1 - 0.5) * (w * 0.94);
      const lz = (r2 - 0.42) * (d * 1.15);
      const ly = boxH * 0.46 + r3 * 0.28 + (1 - Math.abs(r1 - 0.5) * 1.4) * 0.08;
      const sc = 0.82 + r2 * 0.65;

      dummy.position.set(lx, ly, lz);
      dummy.rotation.set((r1 - 0.5) * 0.7, r2 * Math.PI * 2, (r3 - 0.5) * 0.6);
      dummy.scale.set(sc, sc, sc);
      dummy.updateMatrix();
      leafMats.push(dummy.matrix.clone());
    }

    // Cascading trailing green vines spilling over front edge (+Z)
    const trailLeaves = Math.max(12, Math.round(34 * w * density));
    for (let i = 0; i < trailLeaves; i++) {
      const r1 = seededNoise(i, 4.9, seedOffset);
      const r2 = seededNoise(i, 5.5, seedOffset);
      const r3 = seededNoise(i, 6.2, seedOffset);
      const drop = r2 * (isBasket ? 0.52 : 0.68);
      const lx = (r1 - 0.5) * (w * 0.96);
      const ly = boxH * 0.40 - drop;
      const lz = d * 0.46 + Math.sin(r2 * Math.PI) * 0.14 + r3 * 0.08;
      const sc = 0.72 + (1 - r2 * 0.45) * 0.52;

      dummy.position.set(lx, ly, lz);
      dummy.rotation.set(0.35 + r2 * 0.5, r1 * Math.PI * 2, (r3 - 0.5) * 0.5);
      dummy.scale.set(sc, sc * 1.1, sc);
      dummy.updateMatrix();
      leafMats.push(dummy.matrix.clone());
    }

    // Vibrant multi-color bougainvillea / floral bursts (top & cascading front)
    const flowerCount = Math.max(22, Math.round(64 * w * density));
    for (let i = 0; i < flowerCount; i++) {
      const r1 = seededNoise(i, 7.1, seedOffset);
      const r2 = seededNoise(i, 8.4, seedOffset);
      const r3 = seededNoise(i, 9.6, seedOffset);
      const isTrailing = i % 3 === 0;
      const lx = (r1 - 0.5) * (w * 0.96);
      const ly = isTrailing
        ? boxH * 0.36 - r2 * (isBasket ? 0.46 : 0.58)
        : boxH * 0.50 + r3 * 0.32;
      const lz = isTrailing
        ? d * 0.48 + r3 * 0.14
        : (r2 - 0.38) * (d * 1.25);
      const sc = 0.75 + r3 * 0.68;

      dummy.position.set(lx, ly, lz);
      dummy.rotation.set((r2 - 0.5) * 0.8, r1 * Math.PI * 2, (r3 - 0.5) * 0.8);
      dummy.scale.set(sc, sc, sc);
      dummy.updateMatrix();
      flowerMats.push(dummy.matrix.clone());
    }

    populateInstancedFoliageAndFlowers(group, leafMats, flowerMats, 'mixed', seedOffset);
    (parent || scene).add(group);
    return group;
  }

  function buildPalmClump(group, stemBaseY, stemCount, stemHeight, frondScale, seed) {
    const dummy = new THREE.Object3D();
    const stemMat = mats?.barkWood || fallbackWoodMat;
    const frondMats = [];

    for (let s = 0; s < stemCount; s++) {
      const ang = (s / Math.max(1, stemCount)) * Math.PI * 2 + seededNoise(s, 1.3, seed) * 0.6;
      const spreadR = stemCount > 1 ? 0.05 + seededNoise(s, 2.7, seed) * 0.09 : 0;
      const sx = Math.cos(ang) * spreadR;
      const sz = Math.sin(ang) * spreadR;
      const hS = stemHeight * (0.72 + seededNoise(s, 3.1, seed) * 0.42);
      const leanX = Math.cos(ang) * (0.04 + hS * 0.08);
      const leanZ = Math.sin(ang) * (0.04 + hS * 0.08);

      // Tapered cane-palm stem
      cyl(group, 0.018, 0.032, hS, 8, sx + leanX * 0.5, stemBaseY + hS * 0.5, sz + leanZ * 0.5, stemMat, {
        rx: leanZ * 0.55,
        rz: -leanX * 0.55,
        cast: true,
        receive: true
      });

      const frondsPerStem = stemCount > 2 ? 5 : 8;
      for (let f = 0; f < frondsPerStem; f++) {
        const fYaw = (f / frondsPerStem) * Math.PI * 2 + s * 0.9 + seededNoise(s * 9 + f, 4.1, seed) * 0.4;
        const fPitch = -0.18 - seededNoise(f, 5.2, seed) * 0.45;
        const fSc = frondScale * (0.85 + seededNoise(f, 6.4, seed) * 0.42);
        dummy.position.set(sx + leanX, stemBaseY + hS * 0.95, sz + leanZ);
        dummy.rotation.set(fPitch, fYaw, (seededNoise(f, 7.1, seed) - 0.5) * 0.22);
        dummy.scale.set(fSc, fSc * 1.05, fSc);
        dummy.updateMatrix();
        frondMats.push(dummy.matrix.clone());
      }
    }

    const frondInst = new THREE.InstancedMesh(palmFrondGeo, fallbackPalmMat, frondMats.length);
    frondInst.castShadow = false;
    frondInst.receiveShadow = true;
    frondInst.userData.noSSAO = true;
    const col = new THREE.Color();
    for (let i = 0; i < frondMats.length; i++) {
      frondInst.setMatrixAt(i, frondMats[i]);
      col.setHex(i % 3 === 0 ? 0xdbe8c6 : i % 3 === 1 ? 0xffffff : 0xb5cc9e);
      frondInst.setColorAt(i, col);
    }
    frondInst.instanceMatrix.needsUpdate = true;
    if (frondInst.instanceColor) frondInst.instanceColor.needsUpdate = true;
    group.add(frondInst);
  }

  function buildLushPlanter(parent, x, y, z, scale = 1.0, palette = 'mixed') {
    const group = new THREE.Group();
    group.position.set(x, y, z);

    const seed = Math.abs(Math.round((x * 17 + z * 23) * 10));
    const potChoices = [
      mats?.ceramicPotDark || fallbackBlackMat,
      mats?.ceramicPotCream || fallbackCreamMat,
      mats?.terracottaPot || fallbackCreamMat
    ];
    const potMat = potChoices[seed % potChoices.length];

    const potH = 0.40 * scale;
    const potR = 0.24 * scale;
    cyl(group, potR, potR * 0.74, potH, 18, 0, potH * 0.5, 0, potMat, { cast: true, receive: true });
    cyl(group, potR * 1.05, potR * 1.02, potH * 0.12, 18, 0, potH * 0.94, 0, potMat, { cast: true, receive: true });
    cyl(group, potR * 0.90, potR * 0.90, 0.02, 16, 0, potH - 0.02, 0, fallbackSoilMat, { cast: false, receive: true });

    if (palette === 'palm') {
      buildPalmClump(group, potH - 0.02, 4, 0.48 * scale, 0.85 * scale, seed);
      (parent || scene).add(group);
      return group;
    }

    const dummy = new THREE.Object3D();
    const leafMats = [];
    const flowerMats = [];

    const isFoliageOnly = palette === 'foliage';
    const leafCount = isFoliageOnly ? 38 : 28;
    for (let i = 0; i < leafCount; i++) {
      const ang = i * 2.39996 + seededNoise(i, 1, seed) * 0.3;
      const rad = (0.04 + seededNoise(i, 2, seed) * 0.25) * scale;
      const hFrac = seededNoise(i, 3, seed);
      const ly = potH + (0.05 + hFrac * (isFoliageOnly ? 0.56 : 0.32)) * scale;
      const sc = scale * (0.85 + hFrac * 0.62);

      dummy.position.set(Math.cos(ang) * rad, ly, Math.sin(ang) * rad);
      dummy.rotation.set((hFrac - 0.3) * 0.5, ang, (seededNoise(i, 4, seed) - 0.5) * 0.4);
      dummy.scale.set(sc, sc * (isFoliageOnly ? 1.2 : 1.0), sc);
      dummy.updateMatrix();
      leafMats.push(dummy.matrix.clone());
    }

    if (!isFoliageOnly) {
      const fCount = 24;
      for (let i = 0; i < fCount; i++) {
        const ang = i * 2.39996 + 0.6;
        const rad = (0.05 + seededNoise(i, 5, seed) * 0.26) * scale;
        const ly = potH + (0.10 + seededNoise(i, 6, seed) * 0.34) * scale;
        const sc = scale * (0.76 + seededNoise(i, 7, seed) * 0.52);

        dummy.position.set(Math.cos(ang) * rad, ly, Math.sin(ang) * rad);
        dummy.rotation.set((seededNoise(i, 8, seed) - 0.5) * 0.7, ang, 0);
        dummy.scale.set(sc, sc, sc);
        dummy.updateMatrix();
        flowerMats.push(dummy.matrix.clone());
      }
    }

    populateInstancedFoliageAndFlowers(group, leafMats, flowerMats, palette, seed);
    (parent || scene).add(group);
    return group;
  }

  function addOrganicBranchTube(group, pts, rStart, rEnd, barkMat, radialSegs = 8) {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p[0], p[1], p[2])));
    const tubeGeo = new THREE.TubeGeometry(curve, 10, 1.0, radialSegs, false);
    const pos = tubeGeo.attributes.position;
    const center = new THREE.Vector3();
    const vert = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      const ringIdx = Math.floor(i / (radialSegs + 1));
      const t = ringIdx / 10;
      curve.getPointAt(Math.min(1, t), center);
      vert.fromBufferAttribute(pos, i).sub(center);
      const r = rStart + (rEnd - rStart) * Math.pow(t, 0.85);
      vert.multiplyScalar(r).add(center);
      pos.setXYZ(i, vert.x, vert.y, vert.z);
    }
    tubeGeo.computeVertexNormals();
    const mesh = new THREE.Mesh(tubeGeo, barkMat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  }

  function buildPottedTree(parent, x, y, z, height = 2.6, spread = 1.3, flowerColor = 0xd93664, opts = {}) {
    const group = new THREE.Group();
    group.position.set(x, y, z);

    const seed = Math.abs(Math.round((x * 31 + z * 17) * 10));
    const inPot = opts.inPot !== undefined ? opts.inPot : true;
    const isPalm = Boolean(opts.isPalm);
    const barkMat = mats?.barkWood || fallbackWoodMat;

    let baseY = 0;
    if (inPot) {
      const potH = Math.min(0.62, height * 0.22);
      const potR = Math.min(0.42, spread * 0.30);
      const potChoices = [
        mats?.ceramicPotDark || fallbackBlackMat,
        mats?.limestonePlinth || fallbackCreamMat,
        mats?.terracottaPot || fallbackCreamMat
      ];
      const potMat = potChoices[seed % potChoices.length];

      cyl(group, potR, potR * 0.76, potH, 20, 0, potH * 0.5, 0, potMat, { cast: true, receive: true });
      cyl(group, potR * 1.06, potR * 1.03, potH * 0.12, 20, 0, potH * 0.94, 0, potMat, { cast: true, receive: true });
      cyl(group, potR * 0.90, potR * 0.90, 0.025, 18, 0, potH - 0.02, 0, fallbackSoilMat, { cast: false, receive: true });
      baseY = potH;
    } else {
      // Natural ground root-collar & stone planter pit border
      const pitR = Math.min(0.62, spread * 0.24);
      cyl(group, pitR * 1.06, pitR * 1.12, 0.05, 16, 0, 0.02, 0, mats?.limestonePlinth || fallbackCreamMat, { cast: false, receive: true });
      cyl(group, pitR * 0.95, pitR * 0.95, 0.06, 14, 0, 0.025, 0, fallbackSoilMat, { cast: false, receive: true });
      baseY = 0.03;
    }

    if (isPalm) {
      const palmStems = opts.palmStems || (inPot ? 5 : 4);
      const stemH = (height - baseY) * 0.62;
      const frondSc = Math.max(0.85, spread * 0.75);
      buildPalmClump(group, baseY, palmStems, stemH, frondSc, seed);
      (parent || scene).add(group);
      return group;
    }

    // Organic sinuous tapering bark trunk + lower staggered primary & secondary limbs (no stiff Y-sticks)
    const trunkH = (height - baseY) * 0.44;
    const baseR = Math.min(0.18, Math.max(0.058, height * 0.029));
    const leanX = (seededNoise(seed, 1.1, 2) - 0.5) * spread * 0.18;
    const leanZ = (seededNoise(seed, 2.2, 3) - 0.5) * spread * 0.18;

    addOrganicBranchTube(
      group,
      [
        [0, baseY - 0.02, 0],
        [leanX * 0.42, baseY + trunkH * 0.36, leanZ * 0.32],
        [-leanX * 0.28, baseY + trunkH * 0.72, leanZ * 0.70],
        [leanX * 0.18, baseY + trunkH, leanZ * 0.18]
      ],
      baseR * 1.26,
      baseR * 0.50,
      barkMat,
      9
    );

    const lobeCenters = [];
    const branchCount = 5;
    for (let b = 0; b < branchCount; b++) {
      const ba = (b / branchCount) * Math.PI * 2 + seededNoise(b, 4.1, seed) * 0.65;
      const attachH = baseY + trunkH * (0.46 + (b % 3) * 0.22);
      const reach = spread * (0.30 + seededNoise(b, 5.2, seed) * 0.16);
      const tipY = baseY + trunkH + height * (0.14 + seededNoise(b, 6.3, seed) * 0.18);
      const tipX = Math.cos(ba) * reach;
      const tipZ = Math.sin(ba) * reach;

      addOrganicBranchTube(
        group,
        [
          [leanX * 0.16, attachH, leanZ * 0.16],
          [tipX * 0.52 + (seededNoise(b, 7.1, seed) - 0.5) * 0.12, attachH + (tipY - attachH) * 0.52, tipZ * 0.52],
          [tipX, tipY, tipZ]
        ],
        baseR * 0.42,
        baseR * 0.14,
        barkMat,
        6
      );
      lobeCenters.push([tipX * 0.90, tipY + 0.04, tipZ * 0.90, spread * 0.38]);
      // Secondary lower-outer canopy fill lobe so foliage drapes organically down limbs
      lobeCenters.push([tipX * 0.58, attachH + (tipY - attachH) * 0.72, tipZ * 0.58, spread * 0.28]);
    }
    lobeCenters.push([leanX * 0.1, baseY + height * 0.76, leanZ * 0.1, spread * 0.44]);

    const dummy = new THREE.Object3D();
    const leafMats = [];
    const flowerMats = [];

    // 320 lush layered foliage sprigs distributed across asymmetrical branch clouds
    const leafCount = 320;
    for (let i = 0; i < leafCount; i++) {
      const lobe = lobeCenters[i % lobeCenters.length];
      const r1 = seededNoise(i, 1.4, seed);
      const r2 = seededNoise(i, 2.8, seed);
      const r3 = seededNoise(i, 3.9, seed);
      const theta = i * 2.39996 + r1 * 0.5;
      const phi = Math.acos(1 - 1.68 * r2);
      const rad = lobe[3] * (0.22 + 0.80 * Math.cbrt(r3));

      const lx = lobe[0] + Math.sin(phi) * Math.cos(theta) * rad;
      const ly = lobe[1] + Math.cos(phi) * rad * 0.78;
      const lz = lobe[2] + Math.sin(phi) * Math.sin(theta) * rad;
      const sc = (0.64 + r1 * 0.64) * Math.max(0.76, spread * 0.54);

      dummy.position.set(lx, ly, lz);
      dummy.rotation.set((r2 - 0.5) * 1.15, theta, (r3 - 0.5) * 0.95);
      dummy.scale.set(sc, sc, sc);
      dummy.updateMatrix();
      leafMats.push(dummy.matrix.clone());
    }

    const fPalette = flowerColor !== null && flowerColor !== undefined
      ? [flowerColor, flowerColor, 0xd84c7c]
      : 'foliage';

    if (fPalette !== 'foliage') {
      const fCount = 92;
      for (let i = 0; i < fCount; i++) {
        const lobe = lobeCenters[i % lobeCenters.length];
        const r1 = seededNoise(i, 4.4, seed);
        const r2 = seededNoise(i, 5.8, seed);
        const r3 = seededNoise(i, 6.6, seed);
        const theta = i * 2.39996 + 0.5;
        const phi = Math.acos(1 - 1.32 * r2);
        const rad = lobe[3] * (0.60 + 0.44 * r3);

        const lx = lobe[0] + Math.sin(phi) * Math.cos(theta) * rad;
        const ly = lobe[1] + Math.cos(phi) * rad * 0.76 + 0.04;
        const lz = lobe[2] + Math.sin(phi) * Math.sin(theta) * rad;
        const sc = (0.62 + r1 * 0.54) * Math.max(0.76, spread * 0.54);

        dummy.position.set(lx, ly, lz);
        dummy.rotation.set((r2 - 0.5) * 0.9, theta, (r3 - 0.5) * 0.9);
        dummy.scale.set(sc, sc, sc);
        dummy.updateMatrix();
        flowerMats.push(dummy.matrix.clone());
      }
    }

    populateInstancedFoliageAndFlowers(group, leafMats, flowerMats, fPalette, seed);
    (parent || scene).add(group);
    return group;
  }

  function buildWindowUnit(parent, w, h, x, y, z, rotY = 0, cols = 3, hasCurtains = false) {
    const group = new THREE.Group();
    group.position.set(x, y, z);
    group.rotation.y = rotY;

    const frameT = 0.048;
    const frameD = 0.095;
    const frameMat = mats?.blackMetal || fallbackBlackMat;

    // Perimeter dark bronze/black frame
    box(group, w, frameT, frameD, 0, h * 0.5 - frameT * 0.5, 0, frameMat);
    box(group, w + 0.04, frameT * 1.15, frameD + 0.04, 0, -h * 0.5 + frameT * 0.5, 0.01, frameMat);
    box(group, frameT, h, frameD, -w * 0.5 + frameT * 0.5, 0, 0, frameMat);
    box(group, frameT, h, frameD, w * 0.5 - frameT * 0.5, 0, 0, frameMat);

    // Intermediate vertical mullions
    const numCols = Math.max(1, cols | 0);
    for (let c = 1; c < numCols; c++) {
      const mx = -w * 0.5 + (c / numCols) * w;
      box(group, 0.036, h - frameT * 2, frameD * 0.86, mx, 0, 0, frameMat);
    }

    // Horizontal transom on tall windows/doors
    if (h > 1.75) {
      box(group, w - frameT * 2, 0.034, frameD * 0.84, 0, h * 0.22, 0, frameMat);
    }

    // Physical reflective clearcoat glazing
    const glassMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(Math.max(0.1, w - frameT * 1.6), Math.max(0.1, h - frameT * 1.6)),
      fallbackGlassMat
    );
    glassMesh.userData.noSSAO = true;
    group.add(glassMesh);

    const curtainOpts = typeof hasCurtains === 'object' ? hasCurtains : { curtains: Boolean(hasCurtains) };
    if (curtainOpts.curtains) {
      const drapeMat = mats?.taupeThrow || fallbackWoodMat;
      const sheerMat = mats?.sheerCurtain || fallbackGlassMat;
      const panelW = Math.min(0.32, w * 0.12);
      const sheerW = Math.min(0.36, w * 0.13);
      const panelH = h - 0.08;
      const sheerGeo = new THREE.PlaneGeometry(sheerW, panelH);
      // Left & right pleated taupe drapery + side sheer edge panels (keeps center 50-75% glass crystal clear!)
      for (const side of [-1, 1]) {
        const px = side * (w * 0.5 - panelW * 0.52);
        for (let p = 0; p < 3; p++) {
          const off = (p - 1) * (panelW * 0.30);
          cyl(group, 0.030, 0.034, panelH, 10, px + off, 0, -0.09, drapeMat, { cast: false, receive: true });
        }
        const sheer = new THREE.Mesh(sheerGeo, sheerMat);
        sheer.position.set(side * (w * 0.5 - panelW - sheerW * 0.38), 0, -0.11);
        sheer.userData.noSSAO = true;
        group.add(sheer);
      }
    }

    if (curtainOpts.backlit || hasCurtains === 'backlit') {
      const glowMat = mats?.windowWarmGlow || fallbackCreamMat;
      const backPlane = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.88, h * 0.88), glowMat);
      backPlane.position.set(0, 0, -0.14);
      group.add(backPlane);
    }

    (parent || scene).add(group);
    return group;
  }

  function buildDoor(parent, w, h, x, y, z, rotY = 0, mat) {
    const group = new THREE.Group();
    group.position.set(x, y, z);
    group.rotation.y = rotY;

    const doorMat = mat || mats?.walnutWood || fallbackWoodMat;
    const frameMat = mats?.darkBronze || fallbackBlackMat;
    const jambT = 0.055;
    const jambD = 0.13;

    // Outer casing frame
    box(group, w, jambT, jambD, 0, h * 0.5 - jambT * 0.5, 0, frameMat);
    box(group, jambT, h, jambD, -w * 0.5 + jambT * 0.5, 0, 0, frameMat);
    box(group, jambT, h, jambD, w * 0.5 - jambT * 0.5, 0, 0, frameMat);

    // Main paneled leaf
    const leafW = w - jambT * 2;
    const leafH = h - jambT;
    box(group, leafW, leafH, 0.048, 0, -jambT * 0.5, 0, doorMat);

    // Subtle inset vertical/horizontal molding accent bars
    box(group, leafW * 0.72, leafH * 0.36, 0.058, 0, h * 0.18, 0, doorMat);
    box(group, leafW * 0.72, leafH * 0.36, 0.058, 0, -h * 0.22, 0, doorMat);

    // Brushed brass lever handles on both sides
    const hx = w * 0.34;
    const hy = -h * 0.06;
    cyl(group, 0.018, 0.018, 0.08, 10, hx, hy, 0, fallbackBrassMat, { rx: Math.PI / 2 });
    box(group, 0.11, 0.018, 0.018, hx - 0.045, hy, 0.046, fallbackBrassMat);
    box(group, 0.11, 0.018, 0.018, hx - 0.045, hy, -0.046, fallbackBrassMat);

    (parent || scene).add(group);
    return group;
  }

  function buildBedSet(parent, x, y, z, rotY = 0, width = 1.85, length = 2.15, hasTuftedWall = true) {
    const group = new THREE.Group();
    group.position.set(x, y, z);
    group.rotation.y = rotY;
    (parent || scene).add(group);

    const sheetMat = mats?.linenSheet || fallbackCreamMat;
    const throwMat = mats?.taupeThrow || fallbackWoodMat;
    const tuftedMat = mats?.tuftedLeather || throwMat;
    const flutedMat = mats?.walnutFluted || fallbackWoodMat;
    const woodMat = mats?.walnutWood || fallbackWoodMat;
    const ledMat = mats?.warmLedCove || fallbackBrassMat;

    // Base plinth + rounded bevel mattress
    rbox(group, width + 0.12, 0.24, length + 0.08, 0, 0.12, 0, 0.03, throwMat, { collider: true, name: 'bed_base' });
    rbox(group, width, 0.26, length, 0, 0.36, 0.02, 0.055, sheetMat);

    // Folded duvet covering lower 72% of bed + top collar fold
    const duvetLen = length * 0.70;
    const duvetZ = length * 0.16;
    rbox(group, width + 0.06, 0.085, duvetLen, 0, 0.49, duvetZ, 0.04, sheetMat);
    rbox(group, width + 0.07, 0.048, 0.36, 0, 0.515, duvetZ - duvetLen * 0.38, 0.022, throwMat);

    // Knit taupe throw runner at the foot of bed
    rbox(group, width + 0.08, 0.035, 0.56, 0, 0.53, length * 0.35, 0.016, throwMat);

    // 4 sculpted plump pillows (2 back ivory + 2 front taupe)
    const pBackGeo = getSoftPillowGeo(width * 0.42, 0.34, 0.15);
    const pFrontGeo = getSoftPillowGeo(width * 0.36, 0.28, 0.13);
    for (const side of [-1, 1]) {
      const px = side * (width * 0.24);
      const backP = new THREE.Mesh(pBackGeo, sheetMat);
      backP.position.set(px, 0.62, -length * 0.38);
      backP.rotation.x = -0.36;
      backP.castShadow = true;
      backP.receiveShadow = true;
      group.add(backP);

      const frontP = new THREE.Mesh(pFrontGeo, throwMat);
      frontP.position.set(px * 0.94, 0.58, -length * 0.27);
      frontP.rotation.x = -0.45;
      frontP.castShadow = true;
      frontP.receiveShadow = true;
      group.add(frontP);
    }

    const headZ = -length * 0.5 - 0.04;
    if (hasTuftedWall) {
      // Signature Master Bedroom wall: grid-tufted leather center + fluted walnut wings + vertical warm LED coves
      const centerW = width + 0.30;
      const wallH = 2.86;
      box(group, centerW, wallH, 0.09, 0, wallH * 0.5, headZ - 0.03, tuftedMat);
      const wingW = 0.68;
      for (const side of [-1, 1]) {
        const wx = side * (centerW * 0.5 + wingW * 0.5 + 0.03);
        box(group, wingW, wallH, 0.07, wx, wallH * 0.5, headZ - 0.04, flutedMat);
        // Warm glowing vertical LED strip tucked along the seam
        box(group, 0.025, wallH - 0.16, 0.025, side * (centerW * 0.5 + 0.015), wallH * 0.5, headZ, ledMat, { cast: false });
      }
    } else {
      // Sleek compact padded headboard for guest/secondary bedrooms
      rbox(group, width + 0.16, 1.12, 0.10, 0, 0.62, headZ - 0.02, 0.03, tuftedMat);
    }

    // Twin walnut nightstands + warm bedside cylindrical pendant/table lamps
    const nsOffX = width * 0.5 + 0.36;
    const nsZ = -length * 0.34;
    for (const side of [-1, 1]) {
      const nx = side * nsOffX;
      rbox(group, 0.48, 0.44, 0.42, nx, 0.22, nsZ, 0.02, woodMat);
      if (hasTuftedWall) {
        // Warm cylindrical pendant light hanging from ceiling
        cyl(group, 0.008, 0.008, 1.85, 8, nx, 1.98, nsZ, fallbackBlackMat, { cast: false });
        cyl(group, 0.065, 0.065, 0.24, 16, nx, 1.02, nsZ, fallbackBrassMat);
        cyl(group, 0.056, 0.056, 0.04, 14, nx, 0.90, nsZ, mats?.sconceLens || ledMat, { cast: false });
      } else {
        // Compact bedside table lamp
        cyl(group, 0.07, 0.09, 0.04, 14, nx, 0.46, nsZ, fallbackBrassMat);
        cyl(group, 0.015, 0.015, 0.22, 8, nx, 0.57, nsZ, fallbackBrassMat);
        cyl(group, 0.11, 0.13, 0.18, 16, nx, 0.72, nsZ, mats?.sconceLens || ledMat, { cast: false });
      }
    }

    return group;
  }

  return {
    box,
    rbox,
    cyl,
    archTrim,
    buildWallSconce,
    buildFlowerBox,
    buildLushPlanter,
    buildPottedTree,
    buildWindowUnit,
    buildDoor,
    buildBedSet
  };
}
