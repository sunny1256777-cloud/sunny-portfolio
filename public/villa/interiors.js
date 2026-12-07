import * as THREE from 'three';

/**
 * Modular multi-story interior architecture, furniture, staircases, tray-lit ceilings,
 * and Roof Terrace Lounge for Modern Green Villa (191).
 *
 * Coordinate alignment (1 unit = 1m):
 *   Outer walls owned by exterior.js:
 *     Left outer inner face:  X = -4.30
 *     Right outer inner face: X = +4.30
 *     Ground Front inner:     Z = +4.70 (X: -4.30 .. +1.50)
 *     Garage back inner:      Z = +0.34 (X: +1.50 .. +4.30)
 *     Garage divider inner:   X = +1.50 (Z: +0.34 .. +4.70)
 *     1F/2F Front inner:      Z = +4.47 (X: -4.30 .. +1.55)
 *     Rear Ground inner:      Z = -5.50
 *     1F/2F Rear inner:       Z = -4.72 (X: -4.30 .. +1.40), Z = -5.50 (X: +1.40 .. +4.30)
 */
export function buildInteriors({
  scene,
  tex,
  mats,
  helpers,
  colliders = [],
  interactables = []
}) {
  const {
    box,
    rbox,
    cyl,
    buildWallSconce,
    buildFlowerBox,
    buildLushPlanter,
    buildPottedTree,
    buildDoor,
    buildBedSet
  } = helpers;

  const floorGroups = {
    ground: new THREE.Group(),
    first: new THREE.Group(),
    second: new THREE.Group(),
    roof: new THREE.Group()
  };
  floorGroups.ground.name = 'floor_ground';
  floorGroups.first.name = 'floor_first';
  floorGroups.second.name = 'floor_second';
  floorGroups.roof.name = 'floor_roof';

  const ceilingGroups = {
    ground: new THREE.Group(),
    first: new THREE.Group(),
    second: new THREE.Group()
  };
  ceilingGroups.ground.name = 'ceiling_ground';
  ceilingGroups.first.name = 'ceiling_first';
  ceilingGroups.second.name = 'ceiling_second';

  const mumtyGroup = new THREE.Group();
  mumtyGroup.name = 'mumty_penthouse';

  scene.add(floorGroups.ground);
  scene.add(floorGroups.first);
  scene.add(floorGroups.second);
  scene.add(floorGroups.roof);
  scene.add(ceilingGroups.ground);
  scene.add(ceilingGroups.first);
  scene.add(ceilingGroups.second);
  floorGroups.roof.add(mumtyGroup);

  // Additional reusable interior accent materials derived cleanly from mats
  const warmCoveLightMat = mats.warmLedCove.clone();
  const livingChandelierMat = mats.warmLedCove.clone();
  const diningPendantMat = mats.warmLedCove.clone();
  const masterCoveMat = mats.warmLedCove.clone();
  const edisonMat = mats.edisonBulb.clone();

  const tvActiveMat = new THREE.MeshStandardMaterial({
    color: 0x101722,
    emissive: 0x26384d,
    emissiveIntensity: 0.45,
    roughness: 0.12,
    metalness: 0.18,
    envMapIntensity: 1.35
  });

  const mirrorMat = new THREE.MeshStandardMaterial({
    color: 0xe8edf2,
    metalness: 0.96,
    roughness: 0.08,
    envMapIntensity: 1.4
  });

  const cooktopGlassMat = new THREE.MeshStandardMaterial({
    color: 0x101216,
    roughness: 0.10,
    metalness: 0.16,
    envMapIntensity: 1.3
  });

  const waterSurfaceMat = new THREE.MeshStandardMaterial({
    color: 0xaad2e4,
    roughness: 0.08,
    metalness: 0.1,
    transparent: true,
    opacity: 0.55
  });

  const frostedGlassMat = new THREE.MeshStandardMaterial({
    color: 0xe6eff4,
    roughness: 0.42,
    metalness: 0.04,
    transparent: true,
    opacity: 0.62,
    depthWrite: false
  });

  const stairLightStripMat = mats.warmLedCove.clone();
  stairLightStripMat.emissiveIntensity = 1.6;

  // Shared stairwell cutout bounds across 1F, 2F, and Roof slabs
  const STAIR_VOID = { minX: 2.18, maxX: 4.30, minZ: -2.94, maxZ: -0.28 };

  // Helper to register interactive elements cleanly
  function registerInteractable({ id, name, label, type, meshes, initialState = true, onApply }) {
    const entry = {
      id,
      name,
      label,
      type,
      meshes: meshes.filter(Boolean),
      isOn: initialState,
      getState() {
        return entry.isOn;
      },
      setState(val) {
        entry.isOn = Boolean(val);
        onApply(entry.isOn);
        return entry.isOn;
      },
      toggle() {
        return entry.setState(!entry.isOn);
      }
    };
    for (const m of entry.meshes) {
      m.userData.interactable = entry;
      m.traverse?.((child) => {
        if (child.isMesh) child.userData.interactable = entry;
      });
    }
    interactables.push(entry);
    return entry;
  }

  // Helper to build a fixed casing + hinged interior walnut door (72 deg ajar by default for Walk Mode)
  function buildHingedInteriorDoor(parent, w, h, x, baseY, z, rotY, openDir = 1, doorId = 'interior_door') {
    const group = new THREE.Group();
    group.position.set(x, baseY + h * 0.5, z);
    group.rotation.y = rotY;
    const jambT = 0.05;
    const jambD = 0.135;
    box(group, w, jambT, jambD, 0, h * 0.5 - jambT * 0.5, 0, mats.darkBronze);
    box(group, jambT, h, jambD, -w * 0.5 + jambT * 0.5, 0, 0, mats.darkBronze);
    box(group, jambT, h, jambD, w * 0.5 - jambT * 0.5, 0, 0, mats.darkBronze);

    const leafW = w - jambT * 2;
    const leafH = h - jambT;
    const hingePivot = new THREE.Group();
    hingePivot.position.set(-w * 0.5 + jambT, -jambT * 0.5, 0);
    hingePivot.rotation.y = openDir * 1.24; // ~71 deg ajar so Walk Mode & 3D Plans flow smoothly

    box(hingePivot, leafW, leafH, 0.044, leafW * 0.5, 0, 0, mats.walnutWood);
    box(hingePivot, leafW * 0.72, leafH * 0.36, 0.052, leafW * 0.5, h * 0.18, 0, mats.walnutWood);
    box(hingePivot, leafW * 0.72, leafH * 0.36, 0.052, leafW * 0.5, -h * 0.22, 0, mats.walnutWood);
    const hx = leafW * 0.85;
    const hy = -h * 0.05;
    cyl(hingePivot, 0.015, 0.015, 0.075, 8, hx, hy, 0, mats.brass, { rx: Math.PI / 2 });
    box(hingePivot, 0.10, 0.016, 0.016, hx - 0.04, hy, 0.042, mats.brass);
    box(hingePivot, 0.10, 0.016, 0.016, hx - 0.04, hy, -0.042, mats.brass);
    group.add(hingePivot);
    parent.add(group);

    registerInteractable({
      id: doorId,
      name: 'Interior Room Door',
      label: 'Room Door',
      type: 'door',
      meshes: [hingePivot],
      initialState: true,
      onApply(open) {
        hingePivot.rotation.y = open ? openDir * 1.24 : 0;
      }
    });
    return group;
  }

  // Helper to build an interior partition wall with a rectangular doorway/opening
  function buildWallWithDoorway(
    parent,
    axis, // 'x' (wall runs along X at fixed z) or 'z' (wall runs along Z at fixed x)
    fixedCoord,
    start,
    end,
    baseY,
    height,
    thickness,
    doorStart,
    doorEnd,
    doorHeight,
    mat,
    opts = {}
  ) {
    const minS = Math.min(start, end);
    const maxS = Math.max(start, end);
    const d0 = Math.max(minS, Math.min(doorStart, doorEnd));
    const d1 = Math.min(maxS, Math.max(doorStart, doorEnd));

    const placeSegment = (s0, s1, y0, h, nameSuffix) => {
      const len = s1 - s0;
      if (len <= 0.02 || h <= 0.02) return;
      const mid = (s0 + s1) * 0.5;
      const cy = y0 + h * 0.5;
      if (axis === 'x') {
        box(parent, len, h, thickness, mid, cy, fixedCoord, mat, {
          collider: opts.collider !== false,
          name: `${opts.name || 'wall'}_${nameSuffix}`
        });
      } else {
        box(parent, thickness, h, len, fixedCoord, cy, mid, mat, {
          collider: opts.collider !== false,
          name: `${opts.name || 'wall'}_${nameSuffix}`
        });
      }
    };

    placeSegment(minS, d0, baseY, height, 'a');
    placeSegment(d1, maxS, baseY, height, 'b');
    placeSegment(d0, d1, baseY + doorHeight, height - doorHeight, 'header');

    if (opts.withDoor) {
      const doorCenter = (d0 + d1) * 0.5;
      const doorW = d1 - d0;
      const dx = axis === 'x' ? doorCenter : fixedCoord;
      const dz = axis === 'x' ? fixedCoord : doorCenter;
      const rotY = axis === 'x' ? 0 : Math.PI / 2;
      buildHingedInteriorDoor(parent, doorW, doorHeight, dx, baseY, dz, rotY, opts.openDir || 1, `${opts.name || 'door'}_hinge`);
    }
  }

  // Helper to build a floor slab with the stairwell void carved cleanly out
  function buildFloorSlabWithStairVoid(parent, topY, thickness, mat, isGround = false) {
    const cy = topY - thickness * 0.5;
    if (isGround) {
      // Living + Dining + Kitchen main zone (X: -4.30 .. +1.50, Z: -5.50 .. +4.70)
      box(parent, 5.80, thickness, 10.20, -1.40, cy, -0.40, mat, { collider: true, name: 'ground_slab_west' });
      // Right rear suite + staircase lobby (X: +1.50 .. +4.30, Z: -5.50 .. +0.34)
      box(parent, 2.80, thickness, 5.84, 2.90, cy, -2.58, mat, { collider: true, name: 'ground_slab_east' });
      return;
    }

    // Left-center wing recessed to Z = -4.72 .. +4.47 on 1F & 2F
    box(parent, 5.70, thickness, 9.19, -1.45, cy, -0.125, mat, { collider: true, name: 'slab_west' });
    // East wing rear of stairwell (X: +1.40 .. +4.30, Z: -5.50 .. -2.94)
    box(parent, 2.90, thickness, 2.56, 2.85, cy, -4.22, mat, { collider: true, name: 'slab_east_rear' });
    // East strip beside stairwell (X: +1.40 .. +2.18, Z: -2.94 .. -0.28)
    box(parent, 0.78, thickness, 2.66, 1.79, cy, -1.61, mat, { collider: true, name: 'slab_stair_corridor' });
    // East wing front of stairwell (X: +1.40 .. +4.30, Z: -0.28 .. +4.55)
    box(parent, 2.90, thickness, 4.83, 2.85, cy, 2.135, mat, { collider: true, name: 'slab_east_front' });
  }

  // Helper to build a tray-lit cove ceiling slab inside ceilingGroups
  function buildTrayCeilingZone(parent, minX, maxX, minZ, maxZ, soffitBottomY, slabTopY, coveMat, namePrefix) {
    const w = maxX - minX;
    const d = maxZ - minZ;
    const cx = (minX + maxX) * 0.5;
    const cz = (minZ + maxZ) * 0.5;
    const trayInset = 0.48;
    const dropH = Math.max(0.10, slabTopY - soffitBottomY - 0.06);

    // Top flat ceiling deck
    box(parent, w, 0.06, d, cx, slabTopY - 0.03, cz, mats.interiorCeiling, { cast: false, receive: true, name: `${namePrefix}_deck` });

    // Perimeter dropped soffit ring forming the recessed central tray
    const ringY = slabTopY - 0.06 - dropH * 0.5;
    box(parent, w, dropH, trayInset, cx, ringY, minZ + trayInset * 0.5, mats.interiorCeiling, { cast: false });
    box(parent, w, dropH, trayInset, cx, ringY, maxZ - trayInset * 0.5, mats.interiorCeiling, { cast: false });
    box(parent, trayInset, dropH, Math.max(0.2, d - trayInset * 2), minX + trayInset * 0.5, ringY, cz, mats.interiorCeiling, { cast: false });
    box(parent, trayInset, dropH, Math.max(0.2, d - trayInset * 2), maxX - trayInset * 0.5, ringY, cz, mats.interiorCeiling, { cast: false });

    // Warm LED cove light strips tucked neatly along the inner tray lip
    const iw = Math.max(0.4, w - trayInset * 2);
    const id = Math.max(0.4, d - trayInset * 2);
    const ledY = slabTopY - 0.075;
    box(parent, iw, 0.022, 0.024, cx, ledY, minZ + trayInset + 0.012, coveMat, { cast: false, receive: false });
    box(parent, iw, 0.022, 0.024, cx, ledY, maxZ - trayInset - 0.012, coveMat, { cast: false, receive: false });
    box(parent, 0.024, 0.022, id, minX + trayInset + 0.012, ledY, cz, coveMat, { cast: false, receive: false });
    box(parent, 0.024, 0.022, id, maxX - trayInset - 0.012, ledY, cz, coveMat, { cast: false, receive: false });
  }

  // Helper to build ceiling structural cover (with stairwell void) for 1F & 2F
  function buildCeilingStructuralDeck(parent, topY, thickness, isGroundCeiling = false) {
    const cy = topY - thickness * 0.5;
    if (isGroundCeiling) {
      box(parent, 5.80, thickness, 9.19, -1.40, cy, -0.125, mats.interiorCeiling, { cast: false, receive: true });
      box(parent, 5.80, thickness, 0.23, -1.40, cy, 4.585, mats.interiorCeiling, { cast: false, receive: true });
      box(parent, 5.80, thickness, 0.78, -1.40, cy, -5.11, mats.interiorCeiling, { cast: false, receive: true });
      box(parent, 2.80, thickness, 2.56, 2.90, cy, -4.22, mats.interiorCeiling, { cast: false, receive: true });
      box(parent, 0.68, thickness, 2.66, 1.84, cy, -1.61, mats.interiorCeiling, { cast: false, receive: true });
      box(parent, 2.80, thickness, 0.62, 2.90, cy, 0.03, mats.interiorCeiling, { cast: false, receive: true });
      return;
    }

    box(parent, 5.70, thickness, 9.19, -1.45, cy, -0.125, mats.interiorCeiling, { cast: false, receive: true });
    box(parent, 2.90, thickness, 2.56, 2.85, cy, -4.22, mats.interiorCeiling, { cast: false, receive: true });
    box(parent, 0.78, thickness, 2.66, 1.79, cy, -1.61, mats.interiorCeiling, { cast: false, receive: true });
    box(parent, 2.90, thickness, 4.83, 2.85, cy, 2.135, mats.interiorCeiling, { cast: false, receive: true });
  }

  // Helper for floor-to-ceiling sheer + taupe drapery pairs (center glazing stays crystal clear)
  function buildDraperySet(parent, axis, fixedCoord, spanStart, spanEnd, baseY, height, faceSign = 1) {
    const group = new THREE.Group();
    const len = Math.abs(spanEnd - spanStart);
    const mid = (spanStart + spanEnd) * 0.5;
    const panelW = Math.min(0.42, len * 0.14);
    const sheerEdgeW = Math.min(0.48, len * 0.16);
    const cy = baseY + height * 0.5;

    // Sheer side curtains tucked on outer edges so center glass stays 100% clear
    const sheerGeo = new THREE.PlaneGeometry(sheerEdgeW, height - 0.04);
    const pleatGeo = new THREE.CylinderGeometry(0.036, 0.040, height - 0.04, 10);
    for (const endSide of [-1, 1]) {
      const minSpan = Math.min(spanStart, spanEnd);
      const maxSpan = Math.max(spanStart, spanEnd);
      const edgeCoord = endSide < 0 ? minSpan + panelW * 0.5 : maxSpan - panelW * 0.5;
      const sheerCoord = endSide < 0 ? minSpan + panelW + sheerEdgeW * 0.42 : maxSpan - panelW - sheerEdgeW * 0.42;

      const sheer = new THREE.Mesh(sheerGeo, mats.sheerCurtain);
      sheer.userData.noSSAO = true;
      if (axis === 'x') {
        sheer.position.set(sheerCoord, cy, fixedCoord);
        if (faceSign < 0) sheer.rotation.y = Math.PI;
      } else {
        sheer.position.set(fixedCoord, cy, sheerCoord);
        sheer.rotation.y = faceSign > 0 ? Math.PI / 2 : -Math.PI / 2;
      }
      group.add(sheer);

      for (let p = 0; p < 4; p++) {
        const off = (p - 1.5) * (panelW * 0.24);
        const pleat = new THREE.Mesh(pleatGeo, mats.taupeThrow);
        pleat.castShadow = true;
        pleat.receiveShadow = true;
        if (axis === 'x') {
          pleat.position.set(edgeCoord + off, cy, fixedCoord + faceSign * 0.03);
        } else {
          pleat.position.set(fixedCoord + faceSign * 0.03, cy, edgeCoord + off);
        }
        group.add(pleat);
      }
    }

    // Matte dark bronze curtain track
    if (axis === 'x') {
      box(group, len, 0.025, 0.03, mid, baseY + height - 0.02, fixedCoord + faceSign * 0.015, mats.darkBronze, { cast: false });
    } else {
      box(group, 0.03, 0.025, len, fixedCoord + faceSign * 0.015, baseY + height - 0.02, mid, mats.darkBronze, { cast: false });
    }

    parent.add(group);
    return group;
  }

  // Helper for sleek bathroom suite (vanity, backlit mirror, WC, glass shower)
  function buildBathroomSuite(parent, minX, maxX, minZ, maxZ, baseY, layout = 'north') {
    const group = new THREE.Group();
    const w = maxX - minX;
    const d = maxZ - minZ;
    const cx = (minX + maxX) * 0.5;
    const cz = (minZ + maxZ) * 0.5;

    // Subtle recessed non-slip shower floor tray
    if (layout === 'east') {
      // Shower in rear-right (+X, -Z), vanity along -X, WC at +X/-Z
      const shW = Math.min(1.05, w * 0.45);
      const shD = Math.min(1.15, d * 0.45);
      box(group, shW, 0.025, shD, maxX - shW * 0.5 - 0.03, baseY + 0.012, minZ + shD * 0.5 + 0.03, mats.terraceTile, { receive: true });
      const glassPane = new THREE.Mesh(new THREE.BoxGeometry(0.016, 2.05, shD), mats.glassClear);
      glassPane.position.set(maxX - shW - 0.03, baseY + 1.04, minZ + shD * 0.5 + 0.03);
      glassPane.userData.noSSAO = true;
      group.add(glassPane);
      box(group, 0.025, 2.08, 0.025, maxX - shW - 0.03, baseY + 1.04, minZ + shD + 0.03, mats.chrome, { cast: false });
      cyl(group, 0.11, 0.11, 0.02, 16, maxX - shW * 0.45, baseY + 2.15, minZ + shD * 0.35, mats.chrome);

      // Floating walnut vanity + vessel sink + backlit mirror along left wall (minX)
      const vanD = Math.min(1.15, d * 0.48);
      rbox(group, 0.46, 0.42, vanD, minX + 0.25, baseY + 0.62, cz + 0.18, 0.02, mats.walnutWood, { collider: true, name: 'vanity' });
      box(group, 0.48, 0.03, vanD + 0.02, minX + 0.25, baseY + 0.84, cz + 0.18, mats.quartzCounter);
      cyl(group, 0.18, 0.14, 0.11, 18, minX + 0.26, baseY + 0.90, cz + 0.18, mats.ceramicWhite);
      cyl(group, 0.016, 0.016, 0.16, 10, minX + 0.14, baseY + 0.94, cz + 0.18, mats.chrome);
      box(group, 0.022, 0.82, vanD * 0.84, minX + 0.04, baseY + 1.48, cz + 0.18, mirrorMat);
      box(group, 0.015, 0.84, vanD * 0.86, minX + 0.025, baseY + 1.48, cz + 0.18, warmCoveLightMat, { cast: false });

      // Modern wall-hung ceramic WC
      rbox(group, 0.38, 0.38, 0.54, maxX - 0.30, baseY + 0.21, maxZ - 0.45, 0.08, mats.ceramicWhite);
      rbox(group, 0.38, 0.36, 0.16, maxX - 0.30, baseY + 0.56, maxZ - 0.22, 0.04, mats.ceramicWhite);
    } else {
      // Compact vertical layout: shower at minZ, vanity on left (minX), WC on right (maxX)
      const shW = Math.min(0.95, w * 0.48);
      const shD = Math.min(1.05, d * 0.42);
      box(group, shW, 0.025, shD, minX + shW * 0.5 + 0.03, baseY + 0.012, minZ + shD * 0.5 + 0.03, mats.terraceTile);
      const glassPane = new THREE.Mesh(new THREE.BoxGeometry(0.016, 2.05, shD), mats.glassClear);
      glassPane.position.set(minX + shW + 0.03, baseY + 1.04, minZ + shD * 0.5 + 0.03);
      glassPane.userData.noSSAO = true;
      group.add(glassPane);
      cyl(group, 0.10, 0.10, 0.02, 16, minX + shW * 0.5, baseY + 2.15, minZ + 0.38, mats.chrome);

      // Floating vanity on minX towards front (maxZ)
      const vanD = Math.min(0.95, d * 0.38);
      rbox(group, 0.44, 0.40, vanD, minX + 0.24, baseY + 0.62, maxZ - vanD * 0.55 - 0.12, 0.02, mats.walnutWood, { collider: true, name: 'vanity' });
      box(group, 0.46, 0.03, vanD + 0.02, minX + 0.24, baseY + 0.83, maxZ - vanD * 0.55 - 0.12, mats.quartzCounter);
      cyl(group, 0.16, 0.12, 0.10, 16, minX + 0.25, baseY + 0.89, maxZ - vanD * 0.55 - 0.12, mats.ceramicWhite);
      box(group, 0.02, 0.78, vanD * 0.82, minX + 0.04, baseY + 1.44, maxZ - vanD * 0.55 - 0.12, mirrorMat);

      // Ceramic WC on maxX
      rbox(group, 0.52, 0.38, 0.38, maxX - 0.32, baseY + 0.21, cz - 0.05, 0.08, mats.ceramicWhite);
      rbox(group, 0.15, 0.36, 0.38, maxX - 0.10, baseY + 0.56, cz - 0.05, 0.04, mats.ceramicWhite);
    }

    parent.add(group);
    return group;
  }

  // Helper to build a full U-turn oak + matte black steel + glass balustrade staircase flight
  function buildStairFlightSet(parent, baseY, topY) {
    const group = new THREE.Group();
    const totalRise = topY - baseY;
    const midY = baseY + totalRise * 0.5;
    const flightSteps = 9;
    const stepRise = (totalRise * 0.5) / flightSteps;

    const flight1X = 2.69; // X: 2.22 .. 3.16 (width 0.94)
    const flight2X = 3.78; // X: 3.30 .. 4.26 (width 0.96)
    const zStart = -0.38;
    const zLandingStart = -2.18;
    const zLandingEnd = -2.92;
    const runPerStep = Math.abs(zLandingStart - zStart) / flightSteps; // 0.20m

    // Flight 1: Z = -0.38 -> -2.18 climbing baseY -> midY
    for (let i = 0; i < flightSteps; i++) {
      const sy = baseY + (i + 1) * stepRise;
      const sz = zStart - (i + 0.5) * runPerStep;
      box(group, 0.92, 0.048, runPerStep + 0.02, flight1X, sy - 0.024, sz, mats.oakWood, {
        collider: true,
        name: `stair_f1_step_${i}`
      });
      // Subtle under-tread LED step glow strip
      box(group, 0.80, 0.012, 0.015, flight1X, sy - 0.052, sz + runPerStep * 0.44, stairLightStripMat, {
        cast: false,
        receive: false
      });
    }

    // Diagonal steel stringers for Flight 1 (low at +Z=-0.38 -> high at -Z=-2.18 => +pitch1)
    const diagLen1 = Math.hypot(zStart - zLandingStart, totalRise * 0.5);
    const pitch1 = Math.atan2(totalRise * 0.5, zStart - zLandingStart);
    for (const sx of [2.24, 3.14]) {
      box(group, 0.04, 0.13, diagLen1, sx, baseY + totalRise * 0.25 - 0.07, (zStart + zLandingStart) * 0.5, mats.blackMetal, {
        rx: pitch1
      });
    }

    // Mid-Landing platform (X: 2.20 .. 4.28, Z: -2.92 .. -2.16, Y = midY)
    box(group, 2.08, 0.08, 0.76, 3.24, midY - 0.04, -2.54, mats.oakWood, {
      collider: true,
      name: 'stair_mid_landing'
    });
    box(group, 2.10, 0.09, 0.06, 3.24, midY - 0.06, -2.18, mats.blackMetal);

    // Flight 2: Z = -2.18 -> -0.38 climbing midY -> topY (low at -Z -> high at +Z => -pitch1)
    for (let i = 0; i < flightSteps; i++) {
      const sy = midY + (i + 1) * stepRise;
      const sz = zLandingStart + (i + 0.5) * runPerStep;
      box(group, 0.94, 0.048, runPerStep + 0.02, flight2X, sy - 0.024, sz, mats.oakWood, {
        collider: true,
        name: `stair_f2_step_${i}`
      });
      box(group, 0.82, 0.012, 0.015, flight2X, sy - 0.052, sz - runPerStep * 0.44, stairLightStripMat, {
        cast: false,
        receive: false
      });
    }

    for (const sx of [3.32, 4.24]) {
      box(group, 0.04, 0.13, diagLen1, sx, midY + totalRise * 0.25 - 0.07, (zStart + zLandingStart) * 0.5, mats.blackMetal, {
        rx: -pitch1
      });
    }

    // Sleek matte black steel handrails + tempered glass balustrades along center void
    const railH = 0.90;
    const midRail1Y = baseY + totalRise * 0.25 + railH;
    const midRail2Y = midY + totalRise * 0.25 + railH;

    // Flight 1 center & outer glass balustrade + top handrail
    const glass1 = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.86, diagLen1), mats.glassClear);
    glass1.position.set(3.20, baseY + totalRise * 0.25 + 0.45, (zStart + zLandingStart) * 0.5);
    glass1.rotation.x = pitch1;
    glass1.userData.noSSAO = true;
    group.add(glass1);
    box(group, 0.036, 0.036, diagLen1 + 0.08, 3.20, midRail1Y, (zStart + zLandingStart) * 0.5, mats.blackMetal, {
      rx: pitch1
    });

    // Flight 2 center glass balustrade + top handrail
    const glass2 = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.86, diagLen1), mats.glassClear);
    glass2.position.set(3.26, midY + totalRise * 0.25 + 0.45, (zStart + zLandingStart) * 0.5);
    glass2.rotation.x = -pitch1;
    glass2.userData.noSSAO = true;
    group.add(glass2);
    box(group, 0.036, 0.036, diagLen1 + 0.08, 3.26, midRail2Y, (zStart + zLandingStart) * 0.5, mats.blackMetal, {
      rx: -pitch1
    });

    // Newel posts anchored cleanly at step ends
    cyl(group, 0.018, 0.018, railH + 0.04, 10, 3.20, baseY + railH * 0.5, zStart, mats.blackMetal);
    cyl(group, 0.018, 0.018, railH + 0.04, 10, 3.23, midY + railH * 0.5, zLandingStart, mats.blackMetal);
    cyl(group, 0.018, 0.018, railH + 0.04, 10, 3.26, topY + railH * 0.5, zStart, mats.blackMetal);

    parent.add(group);
    return group;
  }

  // Helper for upper-floor stairwell perimeter safety glass guardrail
  function buildStairwellGuardrail(parent, floorY) {
    const group = new THREE.Group();
    const railH = 0.94;
    // West guardrail edge along X = 2.18, Z: -2.92 .. -0.32
    const westGlass = new THREE.Mesh(new THREE.BoxGeometry(0.018, railH - 0.08, 2.60), mats.glassClear);
    westGlass.position.set(2.18, floorY + railH * 0.5, -1.62);
    westGlass.userData.noSSAO = true;
    group.add(westGlass);
    box(group, 0.042, 0.038, 2.64, 2.18, floorY + railH, -1.62, mats.blackMetal);
    for (const pz of [-2.90, -1.62, -0.34]) {
      box(group, 0.032, railH, 0.032, 2.18, floorY + railH * 0.5, pz, mats.blackMetal);
    }
    // Front edge guarding Flight 1 drop (Z = -0.32, X: 2.18 .. 3.26)
    const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(1.08, railH - 0.08, 0.018), mats.glassClear);
    frontGlass.position.set(2.72, floorY + railH * 0.5, -0.32);
    frontGlass.userData.noSSAO = true;
    group.add(frontGlass);
    box(group, 1.12, 0.038, 0.042, 2.72, floorY + railH, -0.32, mats.blackMetal);
    box(group, 0.032, railH, 0.032, 3.26, floorY + railH * 0.5, -0.32, mats.blackMetal);
    parent.add(group);
  }

  // =========================================================================
  // 1. GROUND FLOOR (Y = 0.14 .. 3.15)
  // =========================================================================
  buildFloorSlabWithStairVoid(floorGroups.ground, 0.14, 0.04, mats.marbleTile, true);

  // 1A. Front-Left Lawn Stepping Pavers & Low House-Edge Planter Border (X: -4.25 .. +0.36, Z: +4.88 .. +7.26)
  // (Base grassLawn & sidewalkPaver path are owned by exterior.js so zero z-fighting)
  {
    const yard = new THREE.Group();
    yard.name = 'ground_front_lawn';
    // Stepped limestone garden pavers sitting cleanly atop exterior.js front_lawn (Y = 0.16)
    for (let i = 0; i < 3; i++) {
      rbox(yard, 0.84, 0.028, 0.40, -0.35 - i * 0.45, 0.166, 5.48 + i * 0.68, 0.02, mats.limestonePlinth, {
        receive: true,
        cast: false
      });
    }
    // Low cream border planters along the house lawn edge + lush botanical clusters
    box(yard, 4.30, 0.24, 0.32, -2.06, 0.27, 5.04, mats.stuccoCream, { collider: true, name: 'lawn_planter_curb' });
    box(yard, 4.22, 0.04, 0.24, -2.06, 0.39, 5.04, mats.soilMat, { cast: false });
    buildFlowerBox(yard, 2.00, 0.28, -3.08, 0.42, 5.04, 'ground', 0.95);
    buildFlowerBox(yard, 2.00, 0.28, -1.00, 0.42, 5.04, 'ground', 0.95);
    floorGroups.ground.add(yard);
  }

  // 1B. Living Room (X: -4.30 .. +1.48, Z: +0.52 .. +4.70)
  {
    const living = new THREE.Group();
    living.name = 'ground_living_room';

    // Left Feature TV Wall (X = -4.27): marble bookmatch slab + fluted walnut slats + backlit TV panel
    box(living, 0.05, 2.86, 1.48, -4.27, 1.57, 3.84, mats.marbleVeined, { collider: true, name: 'living_marble_feature' });
    box(living, 0.02, 2.86, 0.025, -4.245, 1.57, 3.09, mats.brass, { cast: false });
    box(living, 0.04, 2.86, 2.28, -4.27, 1.57, 1.94, mats.walnutFluted, { collider: true, name: 'living_walnut_slats' });
    // Backlit walnut TV panel
    box(living, 0.05, 1.54, 1.62, -4.23, 1.60, 2.00, mats.walnutWood);
    box(living, 0.02, 1.58, 1.66, -4.25, 1.60, 2.00, warmCoveLightMat, { cast: false });
    // 65" Glossy Smart TV
    box(living, 0.04, 0.88, 1.48, -4.19, 1.60, 2.00, mats.blackMetal);
    const tvPanelMesh = box(living, 0.02, 0.82, 1.42, -4.17, 1.60, 2.00, tvActiveMat, { cast: false, name: 'living_tv_screen' });

    // Floating low cream credenza + walnut top + warm under-cabinet LED + books & vase
    rbox(living, 0.42, 0.34, 2.38, -4.02, 0.46, 2.00, 0.02, mats.archTrimCream, { collider: true, name: 'living_credenza' });
    box(living, 0.43, 0.03, 2.40, -4.02, 0.64, 2.00, mats.walnutWood);
    box(living, 0.14, 0.018, 2.22, -4.05, 0.28, 2.00, warmCoveLightMat, { cast: false });
    // Decor stack of coffee-table books & sculpted ceramic vase
    box(living, 0.22, 0.04, 0.30, -3.98, 0.675, 1.32, mats.taupeThrow);
    box(living, 0.20, 0.035, 0.26, -3.98, 0.71, 1.32, mats.linenSheet);
    cyl(living, 0.055, 0.085, 0.26, 16, -3.98, 0.785, 2.68, mats.ceramicPotCream);
    cyl(living, 0.04, 0.045, 0.14, 14, -3.98, 0.725, 2.86, mats.brass);

    // Tall indoor potted parlor palm at front-left marble wall corner
    const palmPot = buildLushPlanter(living, -3.86, 0.14, 4.24, 1.18, 'palm');
    // Extra tall graceful palm fronds for Living Room vertical framing
    for (let f = 0; f < 6; f++) {
      const ang = (f / 6) * Math.PI * 2 + 0.3;
      cyl(palmPot, 0.012, 0.02, 1.15, 6, Math.cos(ang) * 0.06, 0.92, Math.sin(ang) * 0.06, mats.leafMat, {
        rx: Math.sin(ang) * 0.42,
        rz: -Math.cos(ang) * 0.42,
        cast: true
      });
    }

    // Textured woven area rug
    rbox(living, 2.65, 0.018, 3.10, -2.05, 0.149, 2.48, 0.01, mats.wovenRug, { cast: false, receive: true });

    // Large L-shaped oatmeal-linen sectional sofa facing TV wall & garden window
    // Main 3-seater leg along X = -0.62 (Z: 1.45 .. 3.92)
    rbox(living, 0.92, 0.30, 2.48, -0.62, 0.31, 2.68, 0.04, mats.linenSofa, { collider: true, name: 'living_sofa_main' });
    rbox(living, 0.22, 0.56, 2.48, -0.26, 0.58, 2.68, 0.04, mats.linenSofa);
    // Return chaise leg along Z = 3.62 (X: -2.28 .. -1.06)
    rbox(living, 1.24, 0.30, 0.94, -1.67, 0.31, 3.62, 0.04, mats.linenSofa, { collider: true, name: 'living_sofa_chaise' });
    rbox(living, 1.24, 0.56, 0.22, -1.67, 0.58, 3.98, 0.04, mats.linenSofa);
    // Low armrest on -Z end
    rbox(living, 0.92, 0.46, 0.18, -0.62, 0.39, 1.52, 0.04, mats.linenSofa);
    // Plush back cushions & taupe throw accents
    for (let c = 0; c < 3; c++) {
      rbox(living, 0.18, 0.38, 0.68, -0.44, 0.62, 1.92 + c * 0.74, 0.06, mats.linenSofa, { rz: 0.14 });
    }
    rbox(living, 0.64, 0.38, 0.18, -1.48, 0.62, 3.80, 0.06, mats.linenSofa, { rx: -0.14 });
    rbox(living, 0.16, 0.30, 0.38, -0.54, 0.58, 3.55, 0.05, mats.taupeThrow, { rz: 0.22, ry: 0.35 });
    rbox(living, 0.36, 0.30, 0.16, -1.88, 0.58, 3.72, 0.05, mats.taupeThrow, { rx: -0.24, ry: -0.25 });

    // Two nested marble-top & brushed brass round coffee tables
    const tableGroup = new THREE.Group();
    // Large table
    cyl(tableGroup, 0.48, 0.48, 0.032, 28, -2.05, 0.48, 2.22, mats.marbleVeined);
    cyl(tableGroup, 0.49, 0.49, 0.018, 28, -2.05, 0.465, 2.22, mats.brass);
    cyl(tableGroup, 0.34, 0.34, 0.016, 24, -2.05, 0.18, 2.22, mats.brass);
    for (let l = 0; l < 4; l++) {
      const a = (l * Math.PI) / 2 + Math.PI / 4;
      cyl(tableGroup, 0.012, 0.012, 0.30, 8, -2.05 + Math.cos(a) * 0.33, 0.32, 2.22 + Math.sin(a) * 0.33, mats.brass);
    }
    // Smaller nested table
    cyl(tableGroup, 0.34, 0.34, 0.028, 24, -1.58, 0.40, 1.82, mats.walnutWood);
    cyl(tableGroup, 0.35, 0.35, 0.016, 24, -1.58, 0.386, 1.82, mats.brass);
    for (let l = 0; l < 3; l++) {
      const a = (l * Math.PI * 2) / 3;
      cyl(tableGroup, 0.011, 0.011, 0.25, 8, -1.58 + Math.cos(a) * 0.24, 0.265, 1.82 + Math.sin(a) * 0.24, mats.brass);
    }
    // Small brass tray & ceramic mug on coffee table
    cyl(tableGroup, 0.14, 0.13, 0.014, 20, -2.08, 0.505, 2.26, mats.brass);
    cyl(tableGroup, 0.045, 0.038, 0.08, 14, -2.06, 0.545, 2.24, mats.ceramicWhite);
    living.add(tableGroup);

    // Sheer + taupe floor-to-ceiling drapes along Front Living Window (Z = +4.56)
    buildDraperySet(living, 'x', 4.56, -4.02, -0.25, 0.14, 2.68, -1);
    // Subtle decorative curtain framing along side divider towards foyer (X = +1.42)
    buildDraperySet(living, 'z', 1.42, 2.15, 4.42, 0.14, 2.68, -1);

    // Architectural brass floor reading lamp tucked cleanly behind sofa corner (unobstructed camera sightline)
    cyl(living, 0.16, 0.18, 0.025, 16, -0.68, 0.155, 4.18, mats.brass);
    cyl(living, 0.015, 0.015, 1.56, 10, -0.68, 0.94, 4.18, mats.brass);
    cyl(living, 0.14, 0.19, 0.24, 18, -0.68, 1.68, 4.18, mats.linenSheet);
    cyl(living, 0.11, 0.11, 0.02, 14, -0.68, 1.66, 4.18, livingChandelierMat, { cast: false });

    // Architectural walnut slatted screen portal separating Living & Dining at Z = +0.52 (X: +0.62 .. +1.46)
    for (let s = 0; s < 6; s++) {
      box(living, 0.045, 2.86, 0.085, 0.68 + s * 0.14, 1.57, 0.52, mats.walnutWood, { collider: s === 0 || s === 5 });
    }
    buildLushPlanter(living, 1.18, 0.14, 1.18, 0.86, 'foliage');

    // Cascading Brass Ring Chandelier suspended from Living Tray Ceiling (interactable)
    const chanGroup = new THREE.Group();
    chanGroup.position.set(-2.05, 2.98, 2.55);
    cyl(chanGroup, 0.14, 0.14, 0.028, 20, 0, -0.01, 0, mats.brass);
    const ringRadii = [0.46, 0.34, 0.22];
    const ringDrops = [-0.26, -0.44, -0.60];
    ringRadii.forEach((rad, idx) => {
      const drop = ringDrops[idx];
      const tilt = idx === 1 ? 0.14 : idx === 2 ? -0.12 : 0;
      const ringGeo = new THREE.TorusGeometry(rad, 0.016, 12, 42);
      const ringMesh = new THREE.Mesh(ringGeo, mats.brass);
      ringMesh.rotation.x = Math.PI / 2 + tilt;
      ringMesh.position.y = drop;
      ringMesh.castShadow = true;
      chanGroup.add(ringMesh);

      const ledRingGeo = new THREE.TorusGeometry(rad - 0.012, 0.01, 8, 42);
      const ledRing = new THREE.Mesh(ledRingGeo, livingChandelierMat);
      ledRing.rotation.x = Math.PI / 2 + tilt;
      ledRing.position.y = drop - 0.008;
      chanGroup.add(ledRing);

      for (let w = 0; w < 3; w++) {
        const wa = (w * Math.PI * 2) / 3 + idx * 0.5;
        cyl(chanGroup, 0.004, 0.004, Math.abs(drop), 6, Math.cos(wa) * rad, drop * 0.5, Math.sin(wa) * rad, mats.blackMetal, {
          cast: false
        });
      }
    });
    living.add(chanGroup);

    // Tray Cove Ceiling for Living Room inside ceilingGroups.ground
    buildTrayCeilingZone(ceilingGroups.ground, -4.30, 1.48, 0.52, 4.70, 2.83, 3.01, warmCoveLightMat, 'living_tray');

    registerInteractable({
      id: 'living_chandelier',
      name: 'Living Room Chandelier',
      label: 'Living Chandelier',
      type: 'light',
      meshes: [chanGroup],
      initialState: true,
      onApply(on) {
        livingChandelierMat.emissiveIntensity = on ? 2.4 : 0.06;
      }
    });

    registerInteractable({
      id: 'living_tv',
      name: 'Living Room Smart TV',
      label: 'Living TV',
      type: 'screen',
      meshes: [tvPanelMesh],
      initialState: true,
      onApply(on) {
        tvActiveMat.emissiveIntensity = on ? 0.45 : 0.0;
      }
    });

    floorGroups.ground.add(living);
  }

  // 1C. Dining & Modular Kitchen (X: -4.30 .. +1.50, Z: -5.50 .. +0.52)
  {
    const diningKitchen = new THREE.Group();
    diningKitchen.name = 'ground_dining_kitchen';

    // Left Dining Wall Feature: Double Walnut Doors + Backlit Mirror Art (X = -4.27, Z: -2.65 .. +0.30)
    buildDoor(diningKitchen, 1.56, 2.38, -4.26, 1.33, -0.62, Math.PI / 2, mats.walnutWood);
    // Warm circular backlit mirror & console shelf beside doors
    cyl(diningKitchen, 0.54, 0.54, 0.03, 32, -4.25, 1.66, -2.05, warmCoveLightMat, { rz: Math.PI / 2, cast: false });
    cyl(diningKitchen, 0.49, 0.49, 0.036, 32, -4.23, 1.66, -2.05, mirrorMat, { rz: Math.PI / 2 });
    rbox(diningKitchen, 0.30, 0.06, 0.96, -4.14, 0.88, -2.05, 0.02, mats.walnutWood);
    cyl(diningKitchen, 0.05, 0.07, 0.22, 14, -4.12, 1.02, -2.05, mats.ceramicPotCream);

    // 6-Seater Walnut Rectangular Dining Table (centered at X = -1.68, Z = -1.18)
    const tx = -1.68;
    const tz = -1.18;
    rbox(diningKitchen, 1.96, 0.055, 1.00, tx, 0.77, tz, 0.02, mats.walnutWood, { collider: true, name: 'dining_table' });
    // Sculpted angled walnut pedestal bases + brass feet
    box(diningKitchen, 0.14, 0.72, 0.64, tx - 0.62, 0.38, tz, mats.walnutWood);
    box(diningKitchen, 0.14, 0.72, 0.64, tx + 0.62, 0.38, tz, mats.walnutWood);
    box(diningKitchen, 0.15, 0.03, 0.66, tx - 0.62, 0.155, tz, mats.brass);
    box(diningKitchen, 0.15, 0.03, 0.66, tx + 0.62, 0.155, tz, mats.brass);
    // Table centerpiece: linen runner, ceramic bowl, warm brass candlesticks
    box(diningKitchen, 1.45, 0.008, 0.32, tx, 0.80, tz, mats.taupeThrow, { cast: false });
    cyl(diningKitchen, 0.16, 0.09, 0.08, 20, tx, 0.84, tz, mats.ceramicWhite);
    cyl(diningKitchen, 0.025, 0.035, 0.16, 12, tx - 0.32, 0.88, tz + 0.04, mats.brass);
    cyl(diningKitchen, 0.025, 0.035, 0.12, 12, tx + 0.30, 0.86, tz - 0.04, mats.brass);

    // 6 Curved Cream Upholstered Dining Chairs (2 North, 2 South, 1 West, 1 East)
    const buildDiningChair = (cx, cz, rotY) => {
      const ch = new THREE.Group();
      ch.position.set(cx, 0.14, cz);
      ch.rotation.y = rotY;
      // Seat cushion
      rbox(ch, 0.48, 0.075, 0.46, 0, 0.45, 0, 0.03, mats.linenSofa);
      // Curved wraparound backrest
      rbox(ch, 0.48, 0.36, 0.085, 0, 0.66, -0.20, 0.035, mats.linenSofa);
      rbox(ch, 0.07, 0.24, 0.24, -0.21, 0.59, -0.10, 0.025, mats.linenSofa);
      rbox(ch, 0.07, 0.24, 0.24, 0.21, 0.59, -0.10, 0.025, mats.linenSofa);
      // 4 tapered walnut legs
      for (const lx of [-0.18, 0.18]) {
        for (const lz of [-0.18, 0.18]) {
          cyl(ch, 0.018, 0.013, 0.43, 8, lx, 0.215, lz, mats.walnutWood);
        }
      }
      diningKitchen.add(ch);
    };
    buildDiningChair(tx - 0.44, tz + 0.68, Math.PI);
    buildDiningChair(tx + 0.44, tz + 0.68, Math.PI);
    buildDiningChair(tx - 0.44, tz - 0.68, 0);
    buildDiningChair(tx + 0.44, tz - 0.68, 0);
    buildDiningChair(tx - 1.18, tz, Math.PI / 2);
    buildDiningChair(tx + 1.18, tz, -Math.PI / 2);

    // Minimalist Triple-Ring Warm Dining Pendant Chandelier (interactable)
    const dinChan = new THREE.Group();
    dinChan.position.set(tx, 2.98, tz);
    cyl(dinChan, 0.12, 0.12, 0.025, 20, 0, -0.01, 0, mats.brass);
    box(dinChan, 1.10, 0.025, 0.08, 0, -0.015, 0, mats.blackMetal);
    for (let p = -1; p <= 1; p++) {
      const px = p * 0.40;
      const drop = p === 0 ? -0.68 : -0.60;
      cyl(dinChan, 0.005, 0.005, Math.abs(drop), 6, px, drop * 0.5, 0, mats.blackMetal, { cast: false });
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.014, 10, 28), mats.brass);
      ring.rotation.x = Math.PI / 2;
      ring.position.set(px, drop, 0);
      dinChan.add(ring);
      const glow = new THREE.Mesh(new THREE.TorusGeometry(0.128, 0.01, 8, 28), diningPendantMat);
      glow.rotation.x = Math.PI / 2;
      glow.position.set(px, drop - 0.008, 0);
      dinChan.add(glow);
    }
    diningKitchen.add(dinChan);

    // Sleek Handleless Taupe-Lacquer & Matte Walnut U/L-Shaped Modular Kitchen (Z: -5.48 .. -2.95)
    // Left Wall Tall Built-In Fridge + Oven Tower Column (X: -4.28 .. -3.60, Z: -5.46 .. -3.15)
    box(diningKitchen, 0.66, 2.46, 1.56, -3.95, 1.37, -3.94, mats.taupeCabinet, { collider: true, name: 'kitchen_tall_column' });
    // Built-in double fridge seam & slim brass vertical handles
    box(diningKitchen, 0.02, 2.38, 0.016, -3.61, 1.37, -3.55, mats.darkBronze);
    cyl(diningKitchen, 0.01, 0.01, 1.15, 8, -3.60, 1.45, -3.62, mats.brass);
    cyl(diningKitchen, 0.01, 0.01, 1.15, 8, -3.60, 1.45, -3.48, mats.brass);
    // Built-in black glass double oven unit inside tall column
    box(diningKitchen, 0.03, 0.62, 0.60, -3.61, 1.45, -4.32, cooktopGlassMat);
    box(diningKitchen, 0.04, 0.022, 0.52, -3.59, 1.66, -4.32, mats.chrome);
    box(diningKitchen, 0.03, 0.38, 0.60, -3.61, 2.02, -4.32, cooktopGlassMat);
    box(diningKitchen, 0.04, 0.018, 0.52, -3.59, 2.15, -4.32, mats.chrome);

    // Rear Counter Run along Z = -5.46 (X: -3.62 .. +0.44)
    box(diningKitchen, 4.06, 0.78, 0.66, -1.59, 0.53, -5.15, mats.taupeCabinet, { collider: true, name: 'kitchen_base_run' });
    box(diningKitchen, 4.08, 0.045, 0.68, -1.59, 0.94, -5.15, mats.quartzCounter);
    // Subtle handleless drawer seam lines along front of base cabinets
    for (let d = 0; d < 4; d++) {
      box(diningKitchen, 0.96, 0.012, 0.01, -3.12 + d * 1.00, 0.70, -4.815, mats.darkBronze, { cast: false });
    }
    // Backsplash behind cooktop (X: -1.65 .. +0.44, Y: 0.96 .. 1.68)
    box(diningKitchen, 2.08, 0.72, 0.03, -0.61, 1.32, -5.47, mats.marbleVeined);

    // Corner lower return along left wall (X: -4.28 .. -3.62, Z: -5.48 .. -4.72)
    box(diningKitchen, 0.66, 0.78, 0.76, -3.95, 0.53, -5.10, mats.taupeCabinet);
    box(diningKitchen, 0.68, 0.045, 0.78, -3.95, 0.94, -5.10, mats.quartzCounter);

    // Undermount Stainless Sink & Chrome Gooseneck Faucet (centered under rear window at X = -2.65, Z = -5.15)
    box(diningKitchen, 0.72, 0.02, 0.46, -2.65, 0.958, -5.15, mats.chrome);
    box(diningKitchen, 0.64, 0.015, 0.38, -2.65, 0.962, -5.15, mats.blackMetal);
    cyl(diningKitchen, 0.014, 0.016, 0.24, 10, -2.65, 1.08, -5.36, mats.chrome);
    cyl(diningKitchen, 0.012, 0.012, 0.14, 10, -2.65, 1.20, -5.29, mats.chrome, { rx: Math.PI / 2 });

    // Induction Cooktop & Sleek Matte Taupe Chimney Hood (at X = -0.68, Z = -5.15)
    box(diningKitchen, 0.78, 0.016, 0.52, -0.68, 0.968, -5.15, cooktopGlassMat);
    for (const bx of [-0.88, -0.48]) {
      for (const bz of [-5.27, -5.03]) {
        const burnerRing = new THREE.Mesh(new THREE.RingGeometry(0.06, 0.072, 20), mats.brass);
        burnerRing.rotation.x = -Math.PI / 2;
        burnerRing.position.set(bx, 0.978, bz);
        diningKitchen.add(burnerRing);
      }
    }
    // Upper Taupe Wall Cabinets + Under-Cabinet Warm LED Strip (X: -1.65 .. +0.44, Y: 1.72 .. 2.66)
    box(diningKitchen, 0.64, 0.94, 0.38, -1.33, 2.19, -5.29, mats.taupeCabinet);
    box(diningKitchen, 0.62, 0.94, 0.38, 0.12, 2.19, -5.29, mats.taupeCabinet);
    // Chimney Range Hood centered over induction cooktop (X = -0.68)
    box(diningKitchen, 0.84, 0.14, 0.48, -0.68, 1.79, -5.24, mats.blackMetal);
    box(diningKitchen, 0.36, 0.88, 0.30, -0.68, 2.30, -5.33, mats.taupeCabinet);
    // Under-cabinet warm LED strip running continuously under upper cabinets & hood
    box(diningKitchen, 2.04, 0.018, 0.025, -0.61, 1.71, -5.14, warmCoveLightMat, { cast: false, receive: false });

    // Kitchen Peninsula / Breakfast Bar Counter (Z = -3.05, X: -2.85 .. -0.85) + 2 Barstools
    box(diningKitchen, 1.98, 0.82, 0.72, -1.85, 0.55, -3.08, mats.walnutWood, { collider: true, name: 'kitchen_island' });
    box(diningKitchen, 2.04, 0.045, 0.78, -1.85, 0.98, -3.08, mats.quartzCounter);
    // Tableware & prep props on island & counter
    cyl(diningKitchen, 0.13, 0.08, 0.08, 18, -1.65, 1.04, -3.08, mats.ceramicWhite);
    box(diningKitchen, 0.32, 0.022, 0.24, -2.25, 1.01, -3.06, mats.oakWood);
    cyl(diningKitchen, 0.075, 0.085, 0.18, 14, -3.35, 1.05, -5.18, mats.chrome); // Kettle
    for (const bsx of [-2.28, -1.42]) {
      rbox(diningKitchen, 0.38, 0.055, 0.36, bsx, 0.70, -2.56, 0.02, mats.linenSofa);
      rbox(diningKitchen, 0.38, 0.18, 0.055, bsx, 0.80, -2.41, 0.02, mats.linenSofa);
      cyl(diningKitchen, 0.016, 0.014, 0.54, 8, bsx - 0.14, 0.41, -2.56, mats.blackMetal);
      cyl(diningKitchen, 0.016, 0.014, 0.54, 8, bsx + 0.14, 0.41, -2.56, mats.blackMetal);
    }

    // Tray Cove Ceiling over Dining & Kitchen inside ceilingGroups.ground
    buildTrayCeilingZone(ceilingGroups.ground, -4.30, 1.50, -5.50, 0.50, 2.83, 3.01, warmCoveLightMat, 'dining_tray');

    registerInteractable({
      id: 'dining_pendant',
      name: 'Dining Pendant Chandelier',
      label: 'Dining Pendant',
      type: 'light',
      meshes: [dinChan],
      initialState: true,
      onApply(on) {
        diningPendantMat.emissiveIntensity = on ? 2.4 : 0.06;
      }
    });

    floorGroups.ground.add(diningKitchen);
  }

  // 1D. Ground Rear Guest Bedroom #1 & Bathroom #1 (X: +0.55 .. +4.30, Z: -5.50 .. -3.00)
  {
    const guestSuite = new THREE.Group();
    guestSuite.name = 'ground_guest_suite';

    // Partition walls dividing Bathroom #1 (X: +0.55..+1.82) & Bedroom #1 (X: +1.82..+4.30)
    buildWallWithDoorway(guestSuite, 'x', -3.00, 0.55, 1.82, 0.14, 2.87, 0.12, 0.80, 1.60, 2.22, mats.interiorWall, {
      withDoor: true,
      name: 'ground_bath1_front_wall'
    });
    buildWallWithDoorway(guestSuite, 'x', -3.00, 1.82, 4.30, 0.14, 2.87, 0.12, 2.00, 2.82, 2.22, mats.interiorWall, {
      withDoor: true,
      name: 'ground_bed1_front_wall'
    });
    box(guestSuite, 0.12, 2.87, 2.50, 0.55, 1.575, -4.25, mats.interiorWall, { collider: true, name: 'ground_bath1_west' });
    box(guestSuite, 0.12, 2.87, 2.50, 1.82, 1.575, -4.25, mats.interiorWall, { collider: true, name: 'ground_bed1_west' });

    buildBathroomSuite(guestSuite, 0.62, 1.76, -5.45, -3.08, 0.14, 'north');

    // Ground Guest Bedroom #1 compact bed against X = 1.90 facing +X (clear of rear window at Z = -5.50)
    buildBedSet(guestSuite, 3.00, 0.14, -4.25, Math.PI / 2, 1.15, 1.94, false);
    rbox(guestSuite, 1.95, 0.015, 2.00, 3.06, 0.148, -4.25, 0.01, mats.wovenRug, { cast: false });
    box(guestSuite, 1.00, 2.25, 0.48, 3.72, 1.265, -3.28, mats.walnutWood, { collider: true, name: 'ground_bed1_wardrobe' });
    buildDraperySet(guestSuite, 'x', -5.40, 1.95, 3.65, 0.92, 1.75, 1);

    floorGroups.ground.add(guestSuite);
  }

  // 1E. Ground -> 1F U-Turn Staircase
  buildStairFlightSet(floorGroups.ground, 0.14, 3.15);

  // =========================================================================
  // 2. FIRST FLOOR (Y = 3.15 .. 6.30) — FIRST FLOOR (3D PLAN)
  // =========================================================================
  buildFloorSlabWithStairVoid(floorGroups.first, 3.15, 0.07, mats.marbleTile, false);
  buildCeilingStructuralDeck(ceilingGroups.ground, 3.07, 0.06, true);

  {
    const f1 = floorGroups.first;
    const fy = 3.15;
    const fH = 3.01;

    // Front-Left Bedroom #2 (X: -4.30 .. +1.52, Z: +0.40 .. +4.47)
    buildWallWithDoorway(f1, 'x', 0.40, -4.30, 1.52, fy, fH, 0.12, 0.48, 1.34, 2.26, mats.interiorWall, {
      withDoor: true,
      name: 'f1_bed2_rear_wall'
    });
    box(f1, 0.12, fH, 4.07, 1.52, fy + fH * 0.5, 2.435, mats.interiorWall, { collider: true, name: 'f1_bed2_east_wall' });
    buildBedSet(f1, -3.08, fy, 2.45, Math.PI / 2, 1.80, 2.10, false);
    rbox(f1, 2.55, 0.016, 2.75, -2.55, fy + 0.008, 2.45, 0.01, mats.wovenRug, { cast: false });
    box(f1, 0.56, 2.38, 1.85, 1.18, fy + 1.19, 3.12, mats.walnutWood, { collider: true, name: 'f1_bed2_wardrobe' });
    buildDraperySet(f1, 'x', 4.38, -4.05, 1.05, fy, 2.66, -1);

    // Rear-Left Bedroom #3 (X: -4.30 .. -1.20, Z: -4.72 .. -0.60)
    // Wall at X = -1.20 avoids splitting rear balcony sliders (-3.70..-1.35 and -1.05..+1.05)
    box(f1, 0.12, fH, 4.12, -1.20, fy + fH * 0.5, -2.66, mats.interiorWall, { collider: true, name: 'f1_bed3_east_wall' });
    buildWallWithDoorway(f1, 'x', -0.60, -4.30, -1.20, fy, fH, 0.12, -2.18, -1.34, 2.26, mats.interiorWall, {
      withDoor: true,
      name: 'f1_bed3_front_wall'
    });
    buildBedSet(f1, -2.42, fy, -2.68, -Math.PI / 2, 1.65, 2.04, false);
    rbox(f1, 2.25, 0.016, 2.45, -2.72, fy + 0.008, -2.68, 0.01, mats.wovenRug, { cast: false });
    box(f1, 1.32, 2.35, 0.48, -3.50, fy + 1.175, -0.89, mats.walnutWood, { collider: true, name: 'f1_bed3_wardrobe' });
    buildDraperySet(f1, 'x', -4.64, -3.72, -1.35, fy, 2.58, 1);
    buildDraperySet(f1, 'z', -4.22, -4.10, -2.60, fy + 0.96, 1.52, 1);

    // Rear-Center Bathroom #2 (X: -1.20 .. +1.40, Z: -4.72 .. -2.75)
    buildWallWithDoorway(f1, 'x', -2.75, -1.20, 1.40, fy, fH, 0.12, -0.95, -0.15, 2.22, mats.interiorWall, {
      withDoor: true,
      name: 'f1_bath2_front_wall'
    });
    box(f1, 0.12, fH, 2.75, 1.40, fy + fH * 0.5, -4.12, mats.interiorWall, { collider: true, name: 'f1_bath2_east_wall' });
    buildBathroomSuite(f1, -1.14, 1.34, -4.66, -2.82, fy, 'north');
    // Frosted privacy panel inside rear balcony glazing for Bathroom #2
    const f1Bath2Privacy = new THREE.Mesh(new THREE.PlaneGeometry(2.12, 2.48), frostedGlassMat);
    f1Bath2Privacy.position.set(0.0, fy + 1.30, -4.64);
    f1Bath2Privacy.userData.noSSAO = true;
    f1.add(f1Bath2Privacy);

    // Rear-Right Bathroom #3 (X: +1.40 .. +4.30, Z: -5.50 .. -2.96)
    buildWallWithDoorway(f1, 'x', -2.96, 1.40, 2.22, fy, fH, 0.12, 1.44, 2.16, 2.22, mats.interiorWall, {
      withDoor: true,
      name: 'f1_bath3_front_wall'
    });
    buildBathroomSuite(f1, 1.48, 4.22, -5.42, -3.04, fy, 'east');

    // Front-Right Ensuite Bathroom & Tower Arched Window Alcove (X: +1.55 .. +4.30, Z: +0.55 .. +4.55)
    buildWallWithDoorway(f1, 'x', 0.55, 1.55, 4.30, fy, fH, 0.12, 2.05, 2.85, 2.22, mats.interiorWall, {
      withDoor: true,
      name: 'f1_front_bath_wall'
    });
    buildBathroomSuite(f1, 1.62, 4.22, 0.62, 3.75, fy, 'east');
    // Warm sunlit sheer alcove behind front-right charcoal tower arch
    buildDraperySet(f1, 'x', 4.46, 2.15, 3.95, fy, 2.65, -1);

    // Tray cove ceiling & warm ceiling fixtures in ceilingGroups.first
    buildTrayCeilingZone(ceilingGroups.first, -4.28, 1.50, 0.42, 4.46, fy + 2.72, fy + 2.93, warmCoveLightMat, 'f1_bed2_tray');
    buildTrayCeilingZone(ceilingGroups.first, -4.28, -1.22, -4.70, -0.62, fy + 2.72, fy + 2.93, warmCoveLightMat, 'f1_bed3_tray');

    // Staircase guardrails + 1F -> 2F U-turn stairs
    buildStairwellGuardrail(f1, fy);
    buildStairFlightSet(f1, fy, 6.30);
  }

  // =========================================================================
  // 3. SECOND FLOOR (Y = 6.30 .. 9.45) — SECOND FLOOR (3D PLAN) & BEDROOM RENDER
  // =========================================================================
  buildFloorSlabWithStairVoid(floorGroups.second, 6.30, 0.07, mats.marbleTile, false);
  buildCeilingStructuralDeck(ceilingGroups.first, 6.22, 0.06, false);

  {
    const f2 = floorGroups.second;
    const sy = 6.30;
    const sH = 3.01;

    // 3A. Master Bedroom #4 (X: -4.30 .. +1.52, Z: -0.35 .. +4.47) — nails BEDROOM close-up render!
    buildWallWithDoorway(f2, 'x', -0.35, -4.30, 1.52, sy, sH, 0.12, 0.48, 1.34, 2.26, mats.interiorWall, {
      withDoor: true,
      name: 'f2_master_rear_wall'
    });
    box(f2, 0.12, sH, 4.82, 1.52, sy + sH * 0.5, 2.06, mats.interiorWall, { collider: true, name: 'f2_master_east_wall' });

    // Signature Master Bed + Grid-Tufted Headboard Wall + Fluted Walnut LED Wings + Hanging Pendants
    const masterBed = buildBedSet(f2, -3.06, sy, 2.42, Math.PI / 2, 1.92, 2.18, true);
    // Upgrade Master headboard vertical LED strips to toggleable masterCoveMat
    masterBed.traverse((child) => {
      if (child.isMesh && child.material === mats.warmLedCove) {
        child.material = masterCoveMat;
      }
    });

    // Plush herringbone-feel area rug under Master Bed
    rbox(f2, 3.05, 0.018, 3.35, -2.38, sy + 0.009, 2.42, 0.01, mats.wovenRug, { cast: false, receive: true });

    // Lounge loveseat & small round brass side table inside Master Suite (Z ~ +0.16, matching SECOND FLOOR 3D PLAN)
    rbox(f2, 1.58, 0.28, 0.72, -2.18, sy + 0.26, 0.14, 0.04, mats.linenSofa, { collider: true, name: 'master_lounge_sofa' });
    rbox(f2, 1.58, 0.50, 0.16, -2.18, sy + 0.50, -0.16, 0.04, mats.linenSofa);
    cyl(f2, 0.24, 0.24, 0.025, 20, -1.12, sy + 0.48, 0.20, mats.marbleVeined);
    cyl(f2, 0.016, 0.016, 0.46, 8, -1.12, sy + 0.24, 0.20, mats.brass);

    // Opposite wall walnut wardrobe & sleek 55" TV + floating shelf (X = +1.42) + backlit walnut door/panel on -Z
    box(f2, 0.46, 2.48, 1.65, 1.24, sy + 1.24, 0.95, mats.walnutWood, { collider: true, name: 'master_wardrobe' });
    box(f2, 0.04, 0.78, 1.32, 1.44, sy + 1.50, 2.65, mats.blackMetal);
    box(f2, 0.02, 0.72, 1.26, 1.41, sy + 1.50, 2.65, tvActiveMat, { cast: false });
    rbox(f2, 0.34, 0.22, 1.62, 1.28, sy + 0.56, 2.65, 0.02, mats.walnutWood);
    box(f2, 1.55, 2.55, 0.08, -3.35, sy + 1.275, -0.27, mats.walnutFluted);
    box(f2, 0.03, 2.45, 0.02, -2.55, sy + 1.25, -0.24, masterCoveMat, { cast: false });
    buildLushPlanter(f2, -3.72, sy, 4.18, 0.92, 'foliage');

    // Floor-to-ceiling sheer + taupe drapery along Master Balcony Glazing (Z = +4.38)
    buildDraperySet(f2, 'x', 4.38, -4.05, 1.05, sy, 2.66, -1);

    // 3B. Rear Bedroom #5 (X: -4.30 .. -1.20, Z: -4.72 .. -1.20)
    box(f2, 0.12, sH, 3.52, -1.20, sy + sH * 0.5, -2.96, mats.interiorWall, { collider: true, name: 'f2_bed5_east_wall' });
    buildWallWithDoorway(f2, 'x', -1.20, -4.30, -1.20, sy, sH, 0.12, -2.18, -1.34, 2.26, mats.interiorWall, {
      withDoor: true,
      name: 'f2_bed5_front_wall'
    });
    buildBedSet(f2, -2.42, sy, -2.95, -Math.PI / 2, 1.65, 2.04, false);
    rbox(f2, 2.25, 0.016, 2.45, -2.72, sy + 0.008, -2.95, 0.01, mats.wovenRug, { cast: false });
    box(f2, 1.20, 2.35, 0.46, -3.55, sy + 1.175, -1.46, mats.walnutWood, { collider: true, name: 'f2_bed5_wardrobe' });
    buildDraperySet(f2, 'x', -4.64, -3.72, -1.35, sy, 2.58, 1);
    buildDraperySet(f2, 'z', -4.22, -4.10, -2.60, sy + 0.96, 1.52, 1);

    // 3C. Rear-Center Bathroom #4 (X: -1.20 .. +1.40, Z: -4.72 .. -2.75)
    buildWallWithDoorway(f2, 'x', -2.75, -1.20, 1.40, sy, sH, 0.12, -0.95, -0.15, 2.22, mats.interiorWall, {
      withDoor: true,
      name: 'f2_bath4_front_wall'
    });
    box(f2, 0.12, sH, 2.75, 1.40, sy + sH * 0.5, -4.12, mats.interiorWall, { collider: true, name: 'f2_bath4_east_wall' });
    buildBathroomSuite(f2, -1.14, 1.34, -4.66, -2.82, sy, 'north');
    const f2Bath4Privacy = new THREE.Mesh(new THREE.PlaneGeometry(2.12, 2.48), frostedGlassMat);
    f2Bath4Privacy.position.set(0.0, sy + 1.30, -4.64);
    f2Bath4Privacy.userData.noSSAO = true;
    f2.add(f2Bath4Privacy);

    // 3D. Rear-Right Bathroom #5 (X: +1.40 .. +4.30, Z: -5.50 .. -2.96)
    buildWallWithDoorway(f2, 'x', -2.96, 1.40, 2.22, sy, sH, 0.12, 1.44, 2.16, 2.22, mats.interiorWall, {
      withDoor: true,
      name: 'f2_bath5_front_wall'
    });
    buildBathroomSuite(f2, 1.48, 4.22, -5.42, -3.04, sy, 'east');

    // 3E. Front-Right Ensuite & Tower Window Alcove (X: +1.55 .. +4.30, Z: +0.55 .. +4.55)
    buildWallWithDoorway(f2, 'x', 0.55, 1.55, 4.30, sy, sH, 0.12, 2.05, 2.85, 2.22, mats.interiorWall, {
      withDoor: true,
      name: 'f2_front_bath_wall'
    });
    buildBathroomSuite(f2, 1.62, 4.22, 0.62, 3.75, sy, 'east');
    buildDraperySet(f2, 'x', 4.46, 2.15, 3.95, sy, 2.65, -1);

    // Master Bedroom Tray Cove Ceiling inside ceilingGroups.second (soffit bottom above 2.86m headboard)
    buildTrayCeilingZone(ceilingGroups.second, -4.28, 1.50, -0.33, 4.46, sy + 2.87, sy + 2.97, masterCoveMat, 'f2_master_tray');
    buildTrayCeilingZone(ceilingGroups.second, -4.28, -1.22, -4.70, -1.22, sy + 2.74, sy + 2.93, warmCoveLightMat, 'f2_bed5_tray');

    registerInteractable({
      id: 'master_bedroom_lights',
      name: 'Master Suite LED Coves',
      label: 'Master LED Coves',
      type: 'light',
      meshes: [masterBed],
      initialState: true,
      onApply(on) {
        masterCoveMat.emissiveIntensity = on ? 2.4 : 0.05;
      }
    });

    // Stairwell guardrail + 2F -> Roof Terrace U-turn stairs
    buildStairwellGuardrail(f2, sy);
    buildStairFlightSet(f2, sy, 9.45);
  }

  const terraceSconces = [];
  // =========================================================================
  // 4. ROOF TERRACE LOUNGE & MUMTY PENTHOUSE (Y = 9.45 .. 12.6)
  // =========================================================================
  buildCeilingStructuralDeck(ceilingGroups.second, 9.37, 0.06, false);

  const terraceLights = {
    group: new THREE.Group(),
    bulbsMesh: null,
    isLit: true,
    setLit(on) {
      terraceLights.isLit = Boolean(on);
      edisonMat.emissiveIntensity = terraceLights.isLit ? 3.5 : 0.08;
      if (terraceLights.bulbsMesh) {
        terraceLights.bulbsMesh.visible = true;
      }
    }
  };
  terraceLights.group.name = 'terrace_edison_strings';

  {
    const roof = floorGroups.roof;
    const ry = 9.45;

    // Terrace Matte Porcelain Deck Slab (X: -4.30 .. +4.30, Z: -5.50 .. +5.22, stairwell hole carved inside Mumty)
    box(roof, 5.72, 0.07, 10.12, -1.44, ry - 0.035, -0.44, mats.terraceTile, { collider: true, name: 'roof_deck_west' });
    // Continuous tile apron bridging cleanly across 2F brow soffit right to front parapet (Z: +4.54 .. +5.24, X: -4.30 .. +1.68)
    box(roof, 5.98, 0.014, 0.72, -1.31, ry + 0.005, 4.88, mats.terraceTile, { receive: true, cast: false });
    box(roof, 2.90, 0.07, 2.56, 2.85, ry - 0.035, -4.22, mats.terraceTile, { collider: true, name: 'roof_deck_east_rear' });
    box(roof, 0.78, 0.07, 2.66, 1.79, ry - 0.035, -1.61, mats.terraceTile, { collider: true, name: 'roof_deck_corridor' });
    box(roof, 2.90, 0.07, 4.90, 2.85, ry - 0.035, 2.17, mats.terraceTile, { collider: true, name: 'roof_deck_east_front' });

    // 4A. Charcoal Stepped Staircase Mumty Penthouse (X: +1.15 .. +4.28, Z: -3.40 .. +0.80, Y: 9.45 .. 12.48)
    const mMinX = 1.15;
    const mMaxX = 4.28;
    const mMinZ = -3.40;
    const mMaxZ = 0.80;
    const mW = mMaxX - mMinX;
    const mD = mMaxZ - mMinZ;
    const mCX = (mMinX + mMaxX) * 0.5;
    const mCZ = (mMinZ + mMaxZ) * 0.5;
    const mH = 2.65;

    // Charcoal enclosure walls (with terrace access doorway at X = +1.15, Z: -0.60 .. +0.42)
    box(mumtyGroup, mW, mH, 0.16, mCX, ry + mH * 0.5, mMinZ + 0.08, mats.charcoalSlate, { collider: true, name: 'mumty_north' });
    box(mumtyGroup, mW, mH, 0.16, mCX, ry + mH * 0.5, mMaxZ - 0.08, mats.charcoalSlate, { collider: true, name: 'mumty_south' });
    box(mumtyGroup, 0.16, mH, mD, mMaxX - 0.08, ry + mH * 0.5, mCZ, mats.charcoalSlate, { collider: true, name: 'mumty_east' });
    buildWallWithDoorway(mumtyGroup, 'z', mMinX + 0.08, mMinZ, mMaxZ, ry, mH, 0.16, -0.62, 0.36, 2.18, mats.charcoalSlate, {
      withDoor: false,
      name: 'mumty_west'
    });

    // Interactive Glazed Terrace Access Door in Mumty West Wall
    const doorPivot = new THREE.Group();
    doorPivot.position.set(mMinX + 0.08, ry, -0.60);
    box(doorPivot, 0.06, 2.16, 0.94, 0, 1.08, 0.47, mats.darkBronze);
    const doorGlass = new THREE.Mesh(new THREE.BoxGeometry(0.025, 1.88, 0.78), mats.glassClear);
    doorGlass.position.set(0, 1.12, 0.47);
    doorGlass.userData.noSSAO = true;
    doorPivot.add(doorGlass);
    box(doorPivot, 0.09, 0.24, 0.025, 0, 1.04, 0.84, mats.brass);
    mumtyGroup.add(doorPivot);

    registerInteractable({
      id: 'terrace_door',
      name: 'Roof Terrace Door',
      label: 'Terrace Door',
      type: 'door',
      meshes: [doorPivot],
      initialState: false,
      onApply(open) {
        doorPivot.rotation.y = open ? 1.32 : 0;
      }
    });

    // Mumty sconce beside terrace door + stairwell guardrail inside mumty
    const mumtySconce = buildWallSconce(mumtyGroup, mMinX - 0.002, ry + 1.72, 0.56, -Math.PI / 2, 'both');
    terraceSconces.push(mumtySconce);
    buildStairwellGuardrail(mumtyGroup, ry);

    // Cream/Limestone cornice band + Stepped Dark Grey Hipped Slate Roof (Y = 12.10 .. 12.56)
    box(mumtyGroup, mW + 0.18, 0.12, mD + 0.18, mCX, ry + mH + 0.04, mCZ, mats.limestonePlinth);
    const hipGeo = new THREE.ConeGeometry(Math.max(mW, mD) * 0.62, 0.56, 4);
    hipGeo.rotateY(Math.PI / 4);
    const hipMesh = new THREE.Mesh(hipGeo, mats.darkSlateRoof);
    hipMesh.position.set(mCX, ry + mH + 0.36, mCZ);
    hipMesh.scale.set(mW / Math.max(mW, mD), 1, mD / Math.max(mW, mD));
    hipMesh.castShadow = true;
    hipMesh.receiveShadow = true;
    mumtyGroup.add(hipMesh);

    // 4B. Slatted Dark Timber/Metal Pergola (X: -3.90 .. +0.72, Z: -1.40 .. +3.50, H = 2.65m)
    const pMinX = -3.90;
    const pMaxX = 0.72;
    const pMinZ = -1.40;
    const pMaxZ = 3.50;
    const pW = pMaxX - pMinX;
    const pD = pMaxZ - pMinZ;
    const pCX = (pMinX + pMaxX) * 0.5;
    const pCZ = (pMinZ + pMaxZ) * 0.5;
    const pH = 2.65;
    const pTopY = ry + pH;

    const pergola = new THREE.Group();
    pergola.name = 'terrace_pergola';

    // 6 Dark Bronze Structural Posts
    for (const px of [pMinX + 0.06, pMaxX - 0.06]) {
      for (const pz of [pMinZ + 0.06, pCZ, pMaxZ - 0.06]) {
        box(pergola, 0.12, pH, 0.12, px, ry + pH * 0.5, pz, mats.blackMetal, { collider: true, name: 'pergola_post' });
      }
    }
    // Perimeter header beams
    box(pergola, pW + 0.12, 0.22, 0.14, pCX, pTopY - 0.11, pMinZ + 0.06, mats.darkBronze);
    box(pergola, pW + 0.12, 0.22, 0.14, pCX, pTopY - 0.11, pMaxZ - 0.06, mats.darkBronze);
    box(pergola, 0.14, 0.22, pD + 0.12, pMinX + 0.06, pTopY - 0.11, pCZ, mats.darkBronze);
    box(pergola, 0.14, 0.22, pD + 0.12, pMaxX - 0.06, pTopY - 0.11, pCZ, mats.darkBronze);

    // Instanced Timber Slats across pergola roof (1 draw call for all 20 slats!)
    const slatCount = 20;
    const slatGeo = new THREE.BoxGeometry(pW - 0.16, 0.13, 0.052);
    const slatInst = new THREE.InstancedMesh(slatGeo, mats.walnutWood, slatCount);
    slatInst.castShadow = true;
    slatInst.receiveShadow = true;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < slatCount; i++) {
      const sz = pMinZ + 0.22 + (i / (slatCount - 1)) * (pD - 0.44);
      dummy.position.set(pCX, pTopY - 0.06, sz);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      slatInst.setMatrixAt(i, dummy.matrix);
    }
    slatInst.instanceMatrix.needsUpdate = true;
    pergola.add(slatInst);

    // 4C. Swagged Warm Glowing Edison Bulb String Lights (Catenary Wires + Stem Cords + Sockets + Bulbs)
    const stemMatrices = [];
    const bulbMatrices = [];
    const socketMatrices = [];
    const swagLines = [
      [pMinX + 0.12, pMinZ + 0.28, pMaxX - 0.12, pMinZ + 0.95],
      [pMinX + 0.12, pMinZ + 1.40, pMaxX - 0.12, pMinZ + 0.85],
      [pMinX + 0.12, pMinZ + 2.15, pMaxX - 0.12, pMinZ + 2.75],
      [pMinX + 0.12, pMinZ + 3.45, pMaxX - 0.12, pMinZ + 2.65],
      [pMinX + 0.12, pMaxZ - 0.30, pMaxX - 0.12, pMaxZ - 0.95]
    ];

    swagLines.forEach(([x0, z0, x1, z1]) => {
      const pts = [];
      const segs = 14;
      for (let s = 0; s <= segs; s++) {
        const t = s / segs;
        const px = x0 + (x1 - x0) * t;
        const pz = z0 + (z1 - z0) * t;
        const sag = Math.sin(t * Math.PI) * 0.26;
        const py = pTopY - 0.18 - sag;
        pts.push(new THREE.Vector3(px, py, pz));

        if (s > 0 && s < segs) {
          dummy.position.set(px, py - 0.022, pz);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.set(1, 1, 1);
          dummy.updateMatrix();
          stemMatrices.push(dummy.matrix.clone());

          dummy.position.set(px, py - 0.055, pz);
          dummy.updateMatrix();
          socketMatrices.push(dummy.matrix.clone());

          dummy.position.set(px, py - 0.095, pz);
          dummy.updateMatrix();
          bulbMatrices.push(dummy.matrix.clone());
        }
      }
      const curve = new THREE.CatmullRomCurve3(pts);
      const wireGeo = new THREE.TubeGeometry(curve, 16, 0.006, 5, false);
      const wireMesh = new THREE.Mesh(wireGeo, mats.blackMetal);
      terraceLights.group.add(wireMesh);
    });

    const stemGeo = new THREE.CylinderGeometry(0.004, 0.004, 0.045, 6);
    const stemInst = new THREE.InstancedMesh(stemGeo, mats.blackMetal, stemMatrices.length);
    stemMatrices.forEach((m, i) => stemInst.setMatrixAt(i, m));
    stemInst.instanceMatrix.needsUpdate = true;
    terraceLights.group.add(stemInst);

    const sockGeo = new THREE.CylinderGeometry(0.014, 0.016, 0.036, 8);
    const sockInst = new THREE.InstancedMesh(sockGeo, mats.blackMetal, socketMatrices.length);
    socketMatrices.forEach((m, i) => sockInst.setMatrixAt(i, m));
    sockInst.instanceMatrix.needsUpdate = true;
    terraceLights.group.add(sockInst);

    const bulbGeo = new THREE.SphereGeometry(0.034, 10, 8);
    const bulbInst = new THREE.InstancedMesh(bulbGeo, edisonMat, bulbMatrices.length);
    bulbMatrices.forEach((m, i) => bulbInst.setMatrixAt(i, m));
    bulbInst.instanceMatrix.needsUpdate = true;
    terraceLights.group.add(bulbInst);
    terraceLights.bulbsMesh = bulbInst;

    pergola.add(terraceLights.group);
    roof.add(pergola);

    registerInteractable({
      id: 'terrace_edison_lights',
      name: 'Terrace Edison String Lights',
      label: 'Edison Lights',
      type: 'light',
      meshes: [bulbInst, pergola],
      initialState: true,
      onApply(on) {
        terraceLights.setLit(on);
      }
    });

    // 4D. Under-Pergola Lounge Furniture (matching TERRACE LOUNGE & TOP VIEW (ROOF))
    const lounge = new THREE.Group();
    lounge.name = 'terrace_lounge_furniture';

    // Outdoor woven area rug
    rbox(lounge, 3.35, 0.016, 3.15, pCX + 0.05, ry + 0.008, pCZ, 0.01, mats.wovenRug, { cast: false, receive: true });

    // L-shaped outdoor cream lounge sofa on slatted teak/walnut base
    // Main leg along X = -3.15 (Z: +0.05 .. +2.60, facing +X)
    rbox(lounge, 0.90, 0.14, 2.58, -3.12, ry + 0.14, 1.32, 0.02, mats.walnutWood, { collider: true, name: 'terrace_sofa_w' });
    rbox(lounge, 0.84, 0.22, 2.52, -3.12, ry + 0.30, 1.32, 0.05, mats.linenSofa);
    rbox(lounge, 0.20, 0.44, 2.52, -3.45, ry + 0.52, 1.32, 0.04, mats.linenSofa);

    // Return leg along Z = -0.35 (X: -3.12 .. -0.35, facing +Z)
    rbox(lounge, 2.75, 0.14, 0.90, -1.75, ry + 0.14, -0.35, 0.02, mats.walnutWood, { collider: true, name: 'terrace_sofa_n' });
    rbox(lounge, 2.68, 0.22, 0.84, -1.75, ry + 0.30, -0.35, 0.05, mats.linenSofa);
    rbox(lounge, 2.68, 0.44, 0.20, -1.75, ry + 0.52, -0.68, 0.04, mats.linenSofa);

    // Lounge accent cushions
    for (let i = 0; i < 4; i++) {
      rbox(lounge, 0.16, 0.34, 0.56, -3.28, ry + 0.56, 0.35 + i * 0.62, 0.05, i % 2 === 0 ? mats.linenSheet : mats.taupeThrow, {
        rz: -0.18
      });
    }
    for (let i = 0; i < 3; i++) {
      rbox(lounge, 0.58, 0.34, 0.16, -2.60 + i * 0.78, ry + 0.56, -0.50, 0.05, i % 2 === 1 ? mats.linenSheet : mats.taupeThrow, {
        rx: 0.18
      });
    }

    // Matching outdoor cream lounge armchair on right side
    rbox(lounge, 0.82, 0.14, 0.82, -0.10, ry + 0.14, 1.65, 0.02, mats.walnutWood, { collider: true, name: 'terrace_armchair' });
    rbox(lounge, 0.76, 0.22, 0.76, -0.10, ry + 0.30, 1.65, 0.05, mats.linenSofa);
    rbox(lounge, 0.18, 0.44, 0.76, 0.22, ry + 0.52, 1.65, 0.04, mats.linenSofa);

    // Low Wood Slatted Coffee Table + Glowing Glass Candle Lantern & Tray
    rbox(lounge, 1.18, 0.06, 0.74, -1.62, ry + 0.36, 1.25, 0.02, mats.walnutWood, { collider: true, name: 'terrace_coffee_table' });
    for (const lx of [-2.12, -1.12]) {
      for (const lz of [0.94, 1.56]) {
        box(lounge, 0.05, 0.34, 0.05, lx, ry + 0.17, lz, mats.blackMetal);
      }
    }
    // Glowing candle lantern on terrace coffee table
    box(lounge, 0.18, 0.28, 0.18, -1.48, ry + 0.53, 1.22, mats.glassClear);
    box(lounge, 0.20, 0.025, 0.20, -1.48, ry + 0.68, 1.22, mats.blackMetal);
    cyl(lounge, 0.032, 0.032, 0.10, 10, -1.48, ry + 0.44, 1.22, edisonMat, { cast: false });
    cyl(lounge, 0.14, 0.13, 0.015, 18, -1.85, ry + 0.40, 1.30, mats.ceramicWhite);

    roof.add(lounge);

    // 4E. Terrace Greenery, Terracotta Potted Palms, Bougainvillea Planters & Ornamental Terrace Tree
    const flora = new THREE.Group();
    flora.name = 'terrace_greenery';

    // Terracotta potted palms & shrubs framing pergola lounge (matches TERRACE LOUNGE render!)
    buildLushPlanter(flora, -3.72, ry, 3.35, 1.18, 'palm');
    buildLushPlanter(flora, 0.78, ry, 3.35, 1.15, 'palm');
    buildLushPlanter(flora, 0.76, ry, 1.05, 0.96, 'mixed');
    buildLushPlanter(flora, -3.88, ry, -1.65, 1.05, 'magenta');

    // Upright terracotta/ceramic planters & lush shrubs strictly above Y>=9.45 (zero downward vines through 2F ceiling)
    for (const px of [-3.65, -2.68, -1.72, -0.78]) {
      buildLushPlanter(flora, px, ry, -5.16, 0.88, px < -2.2 ? 'magenta' : 'mixed');
    }
    for (const pz of [-4.45, -3.35, -2.25, -0.95, 0.35, 1.55]) {
      buildLushPlanter(flora, -3.96, ry, pz, 0.86, pz > 0 ? 'foliage' : 'pink');
    }

    buildLushPlanter(flora, 2.75, ry, 3.85, 1.08, 'mixed');
    buildLushPlanter(flora, 3.65, ry, 2.75, 0.98, 'crimson');
    buildLushPlanter(flora, -0.95, ry, 4.55, 1.02, 'gold');

    // Lush Multi-Stem Ornamental Terrace Tree on front-left corner (TOP VIEW & AERIAL VIEW!)
    buildPottedTree(flora, -3.55, ry, 3.98, 2.95, 1.85, 0xd9266b);

    roof.add(flora);
  }

  // =========================================================================
  // 5. CUTAWAY VISIBILITY CONTROLLER
  // =========================================================================
  function setActiveCutaway(mode = 'full') {
    const m = String(mode || 'full').toLowerCase();

    if (m === 'ground') {
      floorGroups.ground.visible = true;
      floorGroups.first.visible = false;
      floorGroups.second.visible = false;
      floorGroups.roof.visible = false;
      ceilingGroups.ground.visible = false;
      ceilingGroups.first.visible = false;
      ceilingGroups.second.visible = false;
      mumtyGroup.visible = false;
    } else if (m === 'first' || m === '1f') {
      floorGroups.ground.visible = true;
      floorGroups.first.visible = true;
      floorGroups.second.visible = false;
      floorGroups.roof.visible = false;
      ceilingGroups.ground.visible = true;
      ceilingGroups.first.visible = false;
      ceilingGroups.second.visible = false;
      mumtyGroup.visible = false;
    } else if (m === 'second' || m === '2f') {
      floorGroups.ground.visible = true;
      floorGroups.first.visible = true;
      floorGroups.second.visible = true;
      floorGroups.roof.visible = false;
      ceilingGroups.ground.visible = true;
      ceilingGroups.first.visible = true;
      ceilingGroups.second.visible = false;
      mumtyGroup.visible = false;
    } else {
      // 'full' or 'terrace' or 'roof': full house & roof terrace unobstructed, ceilings intact!
      floorGroups.ground.visible = true;
      floorGroups.first.visible = true;
      floorGroups.second.visible = true;
      floorGroups.roof.visible = true;
      ceilingGroups.ground.visible = true;
      ceilingGroups.first.visible = true;
      ceilingGroups.second.visible = true;
      mumtyGroup.visible = true;
    }
  }

  function setInteriorLights(enabled) {
    const on = Boolean(enabled);
    warmCoveLightMat.emissiveIntensity = on ? 2.2 : 0.06;
    livingChandelierMat.emissiveIntensity = on ? 2.4 : 0.06;
    diningPendantMat.emissiveIntensity = on ? 2.4 : 0.06;
    masterCoveMat.emissiveIntensity = on ? 2.4 : 0.06;
    stairLightStripMat.emissiveIntensity = on ? 1.6 : 0.05;
    for (const s of terraceSconces) s?.userData?.setLit?.(on);
    terraceLights.setLit(on);
  }

  setActiveCutaway('full');

  return {
    floorGroups,
    ceilingGroups,
    mumtyGroup,
    terraceLights,
    setActiveCutaway,
    setInteriorLights
  };
}
