import * as THREE from 'three';

/**
 * Build a pierced masonry wall segment along X (axis='z') or Z (axis='x')
 * with zero overlapping boxes so windows/doors reveal interiors cleanly.
 */
function buildPiercedWall(helpers, parent, {
  axis,
  fixedPos,
  uMin,
  uMax,
  yBase,
  yTop,
  thickness,
  mat,
  openings = [],
  namePrefix = 'wall'
}) {
  const sorted = [...openings].sort((a, b) => a.u0 - b.u0);
  const fullH = yTop - yBase;
  let cursor = uMin;

  const emitBox = (u0, u1, y0, y1, collider, tag) => {
    const span = u1 - u0;
    const h = y1 - y0;
    if (span <= 0.015 || h <= 0.015) return;
    const uMid = (u0 + u1) * 0.5;
    const yMid = (y0 + y1) * 0.5;
    if (axis === 'z') {
      helpers.box(parent, span, h, thickness, uMid, yMid, fixedPos, mat, {
        collider,
        name: `${namePrefix}_${tag}`
      });
    } else {
      helpers.box(parent, thickness, h, span, fixedPos, yMid, uMid, mat, {
        collider,
        name: `${namePrefix}_${tag}`
      });
    }
  };

  let idx = 0;
  for (const op of sorted) {
    if (op.u0 > cursor + 0.015) {
      emitBox(cursor, op.u0, yBase, yTop, true, `pier_${idx}`);
    }
    if (op.y0 > yBase + 0.015) {
      emitBox(op.u0, op.u1, yBase, op.y0, true, `sill_${idx}`);
    }
    if (yTop > op.y1 + 0.015) {
      emitBox(op.u0, op.u1, op.y1, yTop, false, `lintel_${idx}`);
    }
    cursor = Math.max(cursor, op.u1);
    idx += 1;
  }

  if (uMax > cursor + 0.015) {
    emitBox(cursor, uMax, yBase, yTop, true, `pier_end`);
  }
  if (sorted.length === 0 && fullH > 0.015) {
    // Already emitted via pier_end above
  }
}

/**
 * Apply triplanar world-meter UVs to extruded custom shapes (tower arch wall, car body).
 */
function applyWorldUVs(geo, tileScale = 3.6) {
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
      uv.setXY(i, px / tileScale + 0.5, pz / tileScale + 0.5);
    } else if (nx >= ny && nx >= nz) {
      uv.setXY(i, pz / tileScale + 0.5, py / tileScale + 0.5);
    } else {
      uv.setXY(i, px / tileScale + 0.5, py / tileScale + 0.5);
    }
  }
  uv.needsUpdate = true;
}

/**
 * Build a matte charcoal facade panel with a mathematically exact semicircular arch opening.
 */
function buildArchedWallPanel(parent, {
  width,
  height,
  depth,
  winW,
  sillH,
  legH,
  mat,
  x,
  yBase,
  z
}) {
  const hw = width * 0.5;
  const r = winW * 0.5;
  const shape = new THREE.Shape();
  shape.moveTo(-hw, 0);
  shape.lineTo(hw, 0);
  shape.lineTo(hw, height);
  shape.lineTo(-hw, height);
  shape.closePath();

  const hole = new THREE.Path();
  hole.moveTo(-r, sillH);
  hole.lineTo(-r, sillH + legH);
  hole.absarc(0, sillH + legH, r, Math.PI, 0, true);
  hole.lineTo(r, sillH);
  hole.closePath();
  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    curveSegments: 28,
    bevelEnabled: false
  });
  geo.translate(0, 0, -depth * 0.5);
  applyWorldUVs(geo, 3.6);

  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, yBase, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

/**
 * Build a black multi-pane semicircular casement window inside the Charcoal Tower arch.
 */
function buildArchedCasementWindow(helpers, parent, mats, {
  x,
  ySill,
  z,
  innerW,
  legH,
  backlit = true
}) {
  const grp = new THREE.Group();
  grp.position.set(x, ySill, z);
  parent.add(grp);

  const r = innerW * 0.5;
  const frameMat = mats.blackMetal;

  // Outer black semicircular arch casing
  helpers.archTrim(grp, innerW + 0.02, innerW - 0.09, 0.085, r + 0.01, legH, frameMat, 0, 0, 0);

  // Horizontal sill + transom bar at arch springline
  helpers.box(grp, innerW + 0.04, 0.055, 0.11, 0, 0.028, 0.01, frameMat);
  helpers.box(grp, innerW - 0.04, 0.042, 0.075, 0, legH, 0, frameMat);

  // Vertical mullions in lower rectangular casements (3 panes)
  const mullionH = legH - 0.05;
  helpers.box(grp, 0.032, mullionH, 0.068, -innerW * 0.17, mullionH * 0.5 + 0.03, 0, frameMat);
  helpers.box(grp, 0.032, mullionH, 0.068, innerW * 0.17, mullionH * 0.5 + 0.03, 0, frameMat);

  // Radial fanlight spokes in upper semicircle
  for (const ang of [-0.52, 0, 0.52]) {
    const spokeLen = r - 0.05;
    const spoke = helpers.box(grp, 0.026, spokeLen, 0.055,
      Math.sin(ang) * spokeLen * 0.5,
      legH + Math.cos(ang) * spokeLen * 0.5,
      0,
      frameMat
    );
    spoke.rotation.z = -ang;
  }

  // Semicircular + rectangular glass shape
  const glassShape = new THREE.Shape();
  const gr = r - 0.04;
  glassShape.moveTo(-gr, 0.04);
  glassShape.lineTo(-gr, legH);
  glassShape.absarc(0, legH, gr, Math.PI, 0, true);
  glassShape.lineTo(gr, 0.04);
  glassShape.closePath();

  const glassGeo = new THREE.ShapeGeometry(glassShape, 24);
  const glassMesh = new THREE.Mesh(glassGeo, mats.glassArch);
  glassMesh.position.set(0, 0, 0.005);
  glassMesh.userData.noSSAO = true;
  grp.add(glassMesh);

  if (backlit) {
    // Deep recessed architectural window reveal jambs + side sheers + subtle upper pelmet cove (zero flat cream plane)
    const jambMat = mats.charcoalSlate;
    helpers.box(grp, 0.05, legH, 0.28, -gr + 0.025, legH * 0.5, -0.14, jambMat, { cast: false });
    helpers.box(grp, 0.05, legH, 0.28, gr - 0.025, legH * 0.5, -0.14, jambMat, { cast: false });
    helpers.box(grp, r * 1.9, 0.045, 0.30, 0, 0.022, -0.12, jambMat, { cast: false });
    // Soft semi-transparent interior side sheer drapes framing central deep stairwell view
    for (const side of [-1, 1]) {
      for (let p = 0; p < 3; p++) {
        helpers.box(grp, 0.075, legH + 0.14, 0.032, side * (gr - 0.12 - p * 0.085), (legH + 0.14) * 0.5, -0.18 - (p % 2) * 0.025, mats.sheerCurtain, { cast: false });
      }
    }
    helpers.box(grp, r * 1.15, 0.022, 0.035, 0, legH + r * 0.15, -0.16, mats.warmLedCove, { cast: false });
  }

  return grp;
}

/**
 * Build an ornate wrought-iron double driveway gate (pivotable left & right leaves).
 */
function buildOrnateDoubleGate(helpers, parent, mats, interactables, {
  leftPierInnerX,
  rightPierInnerX,
  zPos,
  yBase
}) {
  const gateGroup = new THREE.Group();
  gateGroup.name = 'driveway_gate_191';
  parent.add(gateGroup);

  const clearW = rightPierInnerX - leftPierInnerX;
  const leafW = clearW * 0.5 - 0.015;
  const sideH = 1.84;
  const centerH = 2.16;
  const frameMat = mats.blackMetal;
  const brassMat = mats.brass;

  const buildLeaf = (isLeft) => {
    const pivot = new THREE.Group();
    pivot.position.set(isLeft ? leftPierInnerX : rightPierInnerX, yBase, zPos);
    gateGroup.add(pivot);

    const dir = isLeft ? 1 : -1;
    // Hinge stile & meeting stile
    helpers.box(pivot, 0.048, sideH, 0.048, dir * 0.024, sideH * 0.5, 0, frameMat);
    helpers.box(pivot, 0.048, centerH, 0.048, dir * (leafW - 0.024), centerH * 0.5, 0, frameMat);

    // Bottom horizontal rail & lower privacy kick band
    helpers.box(pivot, leafW, 0.055, 0.042, dir * leafW * 0.5, 0.06, 0, frameMat);
    helpers.box(pivot, leafW, 0.042, 0.036, dir * leafW * 0.5, 0.62, 0, frameMat);

    // Curved arched top rail built from 8 crisp joined segments
    const segs = 8;
    for (let s = 0; s < segs; s++) {
      const t0 = s / segs;
      const t1 = (s + 1) / segs;
      const x0 = dir * t0 * leafW;
      const x1 = dir * t1 * leafW;
      const h0 = sideH + (centerH - sideH) * Math.sin(t0 * Math.PI * 0.5);
      const h1 = sideH + (centerH - sideH) * Math.sin(t1 * Math.PI * 0.5);
      const dx = x1 - x0;
      const dy = h1 - h0;
      const len = Math.hypot(dx, dy) + 0.012;
      const segMesh = helpers.box(pivot, len, 0.044, 0.040, (x0 + x1) * 0.5, (h0 + h1) * 0.5, 0, frameMat);
      segMesh.rotation.z = Math.atan2(dy, dx);
    }

    // Vertical wrought-iron pickets + decorative lower scroll rings & finials
    const pickets = 9;
    const ringGeo = new THREE.TorusGeometry(0.062, 0.011, 8, 18);
    const smallRingGeo = new THREE.TorusGeometry(0.036, 0.009, 6, 14);
    for (let i = 1; i < pickets; i++) {
      const t = i / pickets;
      const px = dir * t * leafW;
      const topH = sideH + (centerH - sideH) * Math.sin(t * Math.PI * 0.5);
      helpers.cyl(pivot, 0.011, 0.011, topH - 0.08, 8, px, (topH + 0.04) * 0.5, 0, frameMat);
      helpers.cyl(pivot, 0.002, 0.016, 0.075, 8, px, topH + 0.055, 0, frameMat);

      if (i % 2 === 1) {
        const ring = new THREE.Mesh(ringGeo, frameMat);
        ring.position.set(px, 0.34, 0);
        ring.castShadow = true;
        pivot.add(ring);

        const upperScroll = new THREE.Mesh(smallRingGeo, frameMat);
        upperScroll.position.set(px, topH - 0.14, 0);
        pivot.add(upperScroll);
      }
    }

    // Brass latch handle + decorative medallion near center stile
    const latchX = dir * (leafW - 0.11);
    helpers.box(pivot, 0.06, 0.24, 0.056, latchX, 1.05, 0, frameMat);
    helpers.cyl(pivot, 0.022, 0.022, 0.10, 10, latchX, 1.05, 0, brassMat, { rx: Math.PI / 2 });

    return pivot;
  };

  const leftPivot = buildLeaf(true);
  const rightPivot = buildLeaf(false);

  const setGateOpen = (openOrProgress) => {
    const progress = typeof openOrProgress === 'number'
      ? Math.max(0, Math.min(1, openOrProgress))
      : (openOrProgress ? 1 : 0);
    // Swing inward cleanly into driveway (-Z)
    const maxAngle = 1.42;
    leftPivot.rotation.y = progress * maxAngle;
    rightPivot.rotation.y = -progress * maxAngle;
    gateGroup.userData.openProgress = progress;
    gateGroup.userData.isOpen = progress > 0.5;
  };

  setGateOpen(0);

  if (Array.isArray(interactables)) {
    interactables.push({
      id: 'driveway_gate',
      type: 'gate',
      label: 'Driveway Gate 191',
      object: gateGroup,
      toggle: () => setGateOpen(!gateGroup.userData.isOpen),
      setOpen: setGateOpen
    });
  }

  return { gateGroup, setGateOpen };
}

/**
 * Build a realistic sculpted Silver Metallic Sedan with sloped hood, crisp silver roof cap,
 * recessed dark cabin glass inside silver A/B/C pillars, alloy rims, and exposed LED lights.
 */
function buildSilverSedan(helpers, parent, mats, x, y, z) {
  const carGroup = new THREE.Group();
  carGroup.name = 'silver_sedan';
  carGroup.position.set(x, y, z);
  parent.add(carGroup);

  // 1. Lower sculpted body shell (hood, fenders, beltline, trunk deck & wheel arches)
  // Shape XY maps to local (Z, Y) after rotating Y = -Math.PI/2
  const lowerShape = new THREE.Shape();
  lowerShape.moveTo(-2.00, 0.22);
  lowerShape.lineTo(-2.03, 0.44);
  lowerShape.quadraticCurveTo(-1.99, 0.66, -1.80, 0.72);
  lowerShape.lineTo(-1.02, 0.86); // sloped hood
  lowerShape.lineTo(1.36, 0.92);  // beltline across cabin base
  lowerShape.lineTo(1.92, 0.89);  // crisp trunk deck
  lowerShape.quadraticCurveTo(2.02, 0.78, 2.01, 0.48);
  lowerShape.lineTo(1.94, 0.22);
  lowerShape.lineTo(1.62, 0.22);
  lowerShape.absarc(1.26, 0.22, 0.36, 0, Math.PI, false); // rear wheel arch
  lowerShape.lineTo(-0.92, 0.22);
  lowerShape.absarc(-1.28, 0.22, 0.36, 0, Math.PI, false); // front wheel arch
  lowerShape.closePath();

  const bodyW = 1.56;
  const lowerGeo = new THREE.ExtrudeGeometry(lowerShape, {
    depth: bodyW,
    curveSegments: 20,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.035,
    bevelSegments: 3
  });
  lowerGeo.translate(0, 0, -bodyW * 0.5);
  lowerGeo.rotateY(-Math.PI / 2);

  const lowerMesh = new THREE.Mesh(lowerGeo, mats.carPaintSilver);
  lowerMesh.castShadow = true;
  lowerMesh.receiveShadow = true;
  carGroup.add(lowerMesh);

  // 2. Dark tinted cabin greenhouse recessed cleanly inside silver A/C pillars & roof cap
  const glassShape = new THREE.Shape();
  glassShape.moveTo(-0.98, 0.84);
  glassShape.lineTo(-0.42, 1.32);
  glassShape.lineTo(0.68, 1.33);
  glassShape.lineTo(1.36, 0.90);
  glassShape.lineTo(1.16, 0.84);
  glassShape.closePath();

  const glassW = 1.24;
  const glassGeo = new THREE.ExtrudeGeometry(glassShape, {
    depth: glassW,
    curveSegments: 12,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.015,
    bevelSegments: 2
  });
  glassGeo.translate(0, 0, -glassW * 0.5);
  glassGeo.rotateY(-Math.PI / 2);

  const glassMesh = new THREE.Mesh(glassGeo, mats.carGlass);
  carGroup.add(glassMesh);

  // 3. Glossy silver metallic roof cap + sculpted A/B/C pillars wrapping the greenhouse
  // Crisp silver roof panel clearly visible from top-down Ground Plan!
  helpers.rbox(carGroup, 1.26, 0.07, 1.14, 0, 1.355, 0.13, 0.03, mats.carPaintSilver);
  for (const side of [-1, 1]) {
    // Silver roof rails & A/C pillars framing side windows
    helpers.rbox(carGroup, 0.075, 0.075, 1.20, side * 0.61, 1.325, 0.14, 0.02, mats.carPaintSilver);
    const aPillar = helpers.box(carGroup, 0.075, 0.065, 0.74, side * 0.62, 1.10, -0.70, mats.carPaintSilver);
    aPillar.rotation.x = -0.708;
    const cPillar = helpers.box(carGroup, 0.075, 0.068, 0.80, side * 0.62, 1.13, 1.02, mats.carPaintSilver);
    cPillar.rotation.x = 0.553;
    // Matte black B-pillar divider & side mirrors + chrome handles
    helpers.box(carGroup, 0.04, 0.41, 0.08, side * 0.64, 1.09, 0.14, mats.blackMetal);
    helpers.rbox(carGroup, 0.14, 0.085, 0.15, side * 0.84, 0.90, -0.58, 0.03, mats.carPaintSilver);
    helpers.box(carGroup, 0.02, 0.032, 0.13, side * 0.83, 0.78, -0.18, mats.chrome);
    helpers.box(carGroup, 0.02, 0.032, 0.13, side * 0.83, 0.78, 0.54, mats.chrome);
  }

  // 4. Front grille/headlights & exposed rear bumper, taillights & dual chrome exhausts (clear of bevels!)
  helpers.rbox(carGroup, 0.96, 0.20, 0.08, 0, 0.44, -2.07, 0.03, mats.blackMetal);
  helpers.box(carGroup, 1.04, 0.032, 0.09, 0, 0.56, -2.08, mats.chrome);
  // Subtle silver bumper valance + dark lower rear diffuser proud of +2.05 bevel
  helpers.rbox(carGroup, 1.56, 0.16, 0.08, 0, 0.34, 2.04, 0.03, mats.carPaintSilver);
  helpers.rbox(carGroup, 1.12, 0.10, 0.06, 0, 0.26, 2.07, 0.02, mats.blackMetal);
  for (const side of [-1, 1]) {
    helpers.rbox(carGroup, 0.30, 0.10, 0.10, side * 0.56, 0.58, -2.01, 0.025, mats.carHeadlight, { cast: false });
    // Smoked dark glass taillight housing + slim sculpted crimson LED bar inside
    helpers.rbox(carGroup, 0.36, 0.095, 0.08, side * 0.54, 0.75, 2.048, 0.02, mats.carGlass, { cast: false });
    helpers.box(carGroup, 0.30, 0.026, 0.02, side * 0.54, 0.755, 2.084, mats.carTaillight, { cast: false });
    helpers.cyl(carGroup, 0.032, 0.032, 0.08, 12, side * 0.48, 0.24, 2.10, mats.chrome, { rx: Math.PI / 2, cast: false });
  }
  helpers.box(carGroup, 0.96, 0.042, 0.045, 0, 0.755, 2.065, mats.carGlass, { cast: false });
  helpers.box(carGroup, 0.90, 0.016, 0.018, 0, 0.755, 2.084, mats.carTaillight, { cast: false });
  helpers.box(carGroup, 0.38, 0.115, 0.018, 0, 0.52, 2.072, mats.blackMetal, { cast: false });
  helpers.box(carGroup, 0.35, 0.095, 0.02, 0, 0.52, 2.076, mats.linenSheet, { cast: false });

  // 4 detailed wheels (tire + dark wheel-well liner + 5-spoke chrome alloy rim)
  const wheelCoords = [
    [-0.76, -1.28],
    [0.76, -1.28],
    [-0.76, 1.26],
    [0.76, 1.26]
  ];
  for (const [wx, wz] of wheelCoords) {
    const wheelGrp = new THREE.Group();
    wheelGrp.position.set(wx, 0.30, wz);
    carGroup.add(wheelGrp);

    // Inner wheel-well housing
    helpers.cyl(wheelGrp, 0.33, 0.33, 0.24, 18, wx > 0 ? -0.06 : 0.06, 0.02, 0, mats.carTireRubber, {
      rz: Math.PI / 2,
      cast: false
    });
    // Rubber tire
    helpers.cyl(wheelGrp, 0.30, 0.30, 0.21, 24, 0, 0, 0, mats.carTireRubber, {
      rz: Math.PI / 2
    });
    // Alloy rim barrel + 5 spokes
    helpers.cyl(wheelGrp, 0.21, 0.21, 0.218, 18, 0, 0, 0, mats.chrome, {
      rz: Math.PI / 2,
      cast: false
    });
    helpers.cyl(wheelGrp, 0.06, 0.06, 0.23, 12, 0, 0, 0, mats.blackMetal, {
      rz: Math.PI / 2,
      cast: false
    });
    for (let s = 0; s < 5; s++) {
      const ang = (s / 5) * Math.PI * 2;
      const spoke = helpers.box(wheelGrp, 0.225, 0.38, 0.028, 0, 0, 0, mats.chrome, { cast: false });
      spoke.rotation.x = ang;
    }
  }

  return carGroup;
}

/**
 * Build the complete exterior architecture, front compound wall & 191 gate,
 * charcoal arched tower, green facade balconies, silver sedan, and neighborhood grounding.
 */
export function buildExterior({ scene, tex, mats, helpers, colliders, interactables, floorGroups }) {
  const gGround = floorGroups?.ground || scene;
  const gFirst = floorGroups?.first || scene;
  const gSecond = floorGroups?.second || scene;
  const gRoof = floorGroups?.roof || scene;

  const sconceCones = [];
  const sconceGroups = [];

  const addSconce = (parent, x, y, z, rotY = 0, mode = 'both') => {
    const s = helpers.buildWallSconce(parent, x, y, z, rotY, mode);
    sconceGroups.push(s);
    if (s?.userData?.cones) {
      for (const c of s.userData.cones) sconceCones.push(c);
    }
    return s;
  };

  sconceCones.setLit = (on) => {
    for (const s of sconceGroups) {
      if (s?.userData?.setLit) s.userData.setLit(on);
    }
  };

  // ============================================================================
  // 1. PLOT PLINTH, FRONT LAWN, DRIVEWAY & REAR SETBACK YARD (gGround)
  // ============================================================================
  // Main base plinth below Y=0.118 so interiors marble floor (Y=0.12..0.14) and lawns never z-fight
  helpers.box(gGround, 9.14, 0.118, 15.24, 0, 0.059, 0, mats.limestonePlinth, {
    receive: true,
    cast: false,
    name: 'plot_plinth_base'
  });

  // Left-side front manicured grass lawn (X: -4.46 .. +0.38, Z: +4.86 .. +7.42)
  helpers.box(gGround, 4.84, 0.04, 2.56, -2.04, 0.14, 6.14, mats.grassLawn, {
    receive: true,
    cast: false,
    name: 'front_lawn'
  });
  // Garden curb & stepped front pedestrian path (X: +0.38 .. +1.62, Z: +4.86 .. +7.42)
  helpers.box(gGround, 0.10, 0.055, 2.56, 0.43, 0.148, 6.14, mats.limestonePlinth);
  helpers.box(gGround, 1.14, 0.04, 2.56, 1.05, 0.14, 6.14, mats.sidewalkPaver, {
    receive: true,
    cast: false
  });
  // Paved 1-Car Driveway & Garage Porch Floor (X: +1.62 .. +4.46, Z: +0.48 .. +7.50)
  helpers.box(gGround, 2.84, 0.042, 7.02, 3.04, 0.141, 3.99, mats.sidewalkPaver, {
    receive: true,
    cast: false,
    name: 'driveway_pavers'
  });

  // Rear Setback Garden Lawn (X: -4.46 .. +4.46, Z: -7.45 .. -5.66)
  helpers.box(gGround, 8.92, 0.036, 1.79, 0, 0.138, -6.555, mats.grassLawn, {
    receive: true,
    cast: false,
    name: 'rear_garden_lawn'
  });
  // Rear stone walkway strip along rear wall
  helpers.box(gGround, 7.80, 0.042, 0.56, -0.35, 0.142, -5.96, mats.sidewalkPaver, {
    receive: true,
    cast: false
  });

  // Narrow Left & Right side setback plinth strips
  helpers.box(gGround, 0.11, 0.035, 14.90, -4.515, 0.138, 0, mats.limestonePlinth, { receive: true });
  helpers.box(gGround, 0.11, 0.035, 14.90, 4.515, 0.138, 0, mats.limestonePlinth, { receive: true });

  // ============================================================================
  // 2. GROUND FLOOR OUTER STRUCTURAL SHELL (gGround, Y: 0.14 .. 3.15)
  // ============================================================================
  // Left outer wall (smooth cream stucco matching LEFT SIDE VIEW)
  helpers.box(gGround, 0.16, 3.01, 10.52, -4.38, 1.645, -0.40, mats.stuccoCream, {
    collider: true,
    name: 'g_left_wall'
  });
  // Right outer wall (smooth cream stucco up to Charcoal Tower at Z=+4.55)
  helpers.box(gGround, 0.16, 3.01, 10.21, 4.38, 1.645, -0.555, mats.stuccoCream, {
    collider: true,
    name: 'g_right_wall'
  });

  // Rear Ground wall (Z = -5.58): Kitchen sink window (Y=1.06..2.65), solid behind stove/hood, & Guest Bedroom window
  buildPiercedWall(helpers, gGround, {
    axis: 'z',
    fixedPos: -5.58,
    uMin: -4.30,
    uMax: 4.30,
    yBase: 0.14,
    yTop: 3.15,
    thickness: 0.16,
    mat: mats.stuccoCream,
    namePrefix: 'g_rear_wall',
    openings: [
      { u0: -3.85, u1: -1.65, y0: 1.06, y1: 2.65 },
      { u0: 1.95, u1: 3.65, y0: 0.95, y1: 2.55 }
    ]
  });
  helpers.buildWindowUnit(gGround, 2.20, 1.59, -2.75, 1.855, -5.58, Math.PI, 2, true);
  helpers.buildWindowUnit(gGround, 1.70, 1.60, 2.80, 1.75, -5.58, Math.PI, 2, true);

  // 4 Warm Up/Down Sconces cleanly mounted on solid rear piers (matching REAR VIEW)
  for (const sx of [-4.08, -1.15, 1.15, 4.02]) {
    addSconce(gGround, sx, 1.66, -5.665, Math.PI, 'both');
  }

  // Ground Front Living Wall (Z = +4.78, X: -4.30 .. +1.65)
  buildPiercedWall(helpers, gGround, {
    axis: 'z',
    fixedPos: 4.78,
    uMin: -4.30,
    uMax: 1.65,
    yBase: 0.14,
    yTop: 3.15,
    thickness: 0.16,
    mat: mats.stuccoCream,
    namePrefix: 'g_front_wall',
    openings: [
      { u0: -3.85, u1: -0.35, y0: 0.26, y1: 2.75 },
      { u0: 0.48, u1: 1.38, y0: 0.14, y1: 2.55 }
    ]
  });
  helpers.buildWindowUnit(gGround, 3.50, 2.49, -2.10, 1.505, 4.78, 0, 3, true);
  helpers.buildWindowUnit(gGround, 0.90, 2.41, 0.93, 1.345, 4.78, 0, 1, false);
  addSconce(gGround, 0.22, 1.78, 4.865, 0, 'both');

  // Garage-to-Living Divider Wall (X = +1.57, Z: +0.48 .. +4.70) with interior doorway
  buildPiercedWall(helpers, gGround, {
    axis: 'x',
    fixedPos: 1.57,
    uMin: 0.48,
    uMax: 4.70,
    yBase: 0.14,
    yTop: 3.15,
    thickness: 0.15,
    mat: mats.interiorWall,
    namePrefix: 'g_garage_divider',
    openings: [
      { u0: 0.78, u1: 1.68, y0: 0.14, y1: 2.36 }
    ]
  });
  helpers.buildDoor(gGround, 0.90, 2.22, 1.57, 1.25, 1.23, Math.PI / 2, mats.walnutWood);

  // Garage Back Vestibule Wall (Z = +0.41, X: +1.65 .. +4.30) — visible straight through gate!
  buildPiercedWall(helpers, gGround, {
    axis: 'z',
    fixedPos: 0.41,
    uMin: 1.65,
    uMax: 4.30,
    yBase: 0.14,
    yTop: 3.15,
    thickness: 0.14,
    mat: mats.stuccoCream,
    namePrefix: 'g_porch_back',
    openings: [
      { u0: 1.76, u1: 2.58, y0: 0.14, y1: 2.46 }
    ]
  });
  // Signature warm-lit paneled wood & frosted glass main front door in garage vestibule
  helpers.buildDoor(gGround, 0.82, 2.32, 2.17, 1.30, 0.41, 0, mats.walnutWood);
  // Frosted upper sidelight dark-glass insert + glowing sconce over front door
  helpers.box(gGround, 0.16, 1.45, 0.065, 2.17, 1.55, 0.41, mats.glassArch, { cast: false });
  addSconce(gGround, 2.17, 2.66, 0.485, 0, 'down');
  addSconce(gGround, 2.86, 1.76, 0.485, 0, 'both');

  // Ground Base of Front-Right Charcoal Arched Tower Portal (X: +1.65 .. +4.46, Z: +4.55 .. +5.50)
  helpers.box(gGround, 0.24, 3.03, 0.95, 1.77, 1.635, 5.025, mats.charcoalSlate, {
    collider: true,
    name: 'tower_g_pier_l'
  });
  helpers.box(gGround, 0.24, 3.03, 0.95, 4.34, 1.635, 5.025, mats.charcoalSlate, {
    collider: true,
    name: 'tower_g_pier_r'
  });
  // Charcoal portal header lintel & soffit puck attached to gFirst so Ground Plan shows entire sedan!
  helpers.box(gFirst, 2.33, 0.36, 0.95, 3.055, 2.97, 5.025, mats.charcoalSlate, {
    name: 'tower_g_header'
  });
  helpers.cyl(gFirst, 0.07, 0.07, 0.02, 12, 3.05, 2.785, 5.02, mats.sconceLens, { cast: false });
  for (const lz of [1.65, 3.55]) {
    helpers.cyl(gFirst, 0.07, 0.07, 0.02, 12, 3.02, 3.02, lz, mats.sconceLens, { cast: false });
  }

  // Silver Metallic Sedan parked cleanly inside 1-Car Porch (matching GROUND FLOOR 3D PLAN)
  const carGroup = buildSilverSedan(helpers, gGround, mats, 3.30, 0.165, 2.75);
  colliders.push({
    minX: 2.44,
    maxX: 4.16,
    minY: 0.16,
    maxY: 1.60,
    minZ: 0.68,
    maxZ: 4.82,
    name: 'silver_sedan'
  });

  // ============================================================================
  // 3. FRONT COMPOUND WALL, ARCHED FLOWER NICHES, 191 GATE & GARDEN (gGround)
  // ============================================================================
  // Left compound masonry wall (X: -4.57 .. +1.40, Z = +7.50)
  helpers.box(gGround, 5.97, 0.32, 0.28, -1.585, 0.16, 7.50, mats.limestonePlinth, { collider: true });
  helpers.box(gGround, 5.97, 1.72, 0.22, -1.585, 1.18, 7.50, mats.stuccoCream, {
    collider: true,
    name: 'front_compound_wall'
  });
  helpers.box(gGround, 6.01, 0.08, 0.28, -1.585, 2.08, 7.50, mats.limestonePlinth);

  // 3 Protruding compound pillars with warm sconces + pillar pots (clear of Left Gate Pier at X=+1.42)
  const compoundPillars = [-4.38, -1.58, 1.22];
  for (let i = 0; i < compoundPillars.length; i++) {
    const px = compoundPillars[i];
    helpers.box(gGround, 0.36, 2.22, 0.34, px, 1.11, 7.50, mats.stuccoWarmTaupe, { collider: true });
    helpers.box(gGround, 0.44, 0.08, 0.42, px, 2.26, 7.50, mats.limestonePlinth);
    addSconce(gGround, px, 1.24, 7.675, 0, 'both');
    if (i < 2) {
      helpers.buildLushPlanter(gGround, px, 2.30, 7.50, 0.85, i === 0 ? 'crimson' : 'gold');
    }
  }

  // 2 Symmetric Recessed Semicircular Arches + Hanging Crescent Flower Baskets on Compound Wall
  for (const ax of [-2.98, -0.18]) {
    // Subtle dark-taupe niche inset face inside arch
    helpers.box(gGround, 1.70, 1.38, 0.04, ax, 1.15, 7.605, mats.stuccoWarmTaupe, { cast: false });
    helpers.archTrim(gGround, 1.98, 1.70, 0.14, 0.99, 0.56, mats.archTrimCream, ax, 0.46, 7.63);
    addSconce(gGround, ax, 1.76, 7.635, 0, 'down');
    helpers.buildFlowerBox(gGround, 1.36, 0.32, ax, 0.76, 7.75, 'basket', 1.35);
  }

  // Black decorative wrought-iron parapet grille topping the left compound wall (Y: 2.12 .. 2.52)
  helpers.box(gGround, 5.26, 0.032, 0.032, -1.58, 2.50, 7.50, mats.blackMetal);
  helpers.box(gGround, 5.26, 0.028, 0.028, -1.58, 2.15, 7.50, mats.blackMetal);
  for (let gx = -4.16; gx <= 1.02; gx += 0.13) {
    helpers.cyl(gGround, 0.008, 0.008, 0.36, 6, gx, 2.32, 7.50, mats.blackMetal, { cast: false });
  }
  // Overflowing flower planter ledge right behind compound grille
  helpers.buildFlowerBox(gGround, 2.60, 0.34, -2.98, 2.18, 7.30, 'balcony', 1.35);
  helpers.buildFlowerBox(gGround, 2.48, 0.34, -0.18, 2.18, 7.30, 'balcony', 1.35);

  // Street-front flower border bed along base of compound wall (Z = +7.88)
  helpers.buildFlowerBox(gGround, 2.75, 0.40, -3.05, 0.14, 7.88, 'balcony', 1.4);
  helpers.buildFlowerBox(gGround, 2.45, 0.40, -0.20, 0.14, 7.88, 'balcony', 1.4);

  // Compact Red-Flowering Ornamental Garden Tree in Front-Left Lawn (natural root pit, clear of 1F balcony Z<=5.35)
  helpers.buildPottedTree(gGround, -3.45, 0.14, 6.55, 3.05, 1.55, 0xb81a52, { inPot: false });
  helpers.buildLushPlanter(gGround, -3.95, 0.14, 5.55, 0.95, 'magenta');
  helpers.buildLushPlanter(gGround, -0.65, 0.14, 6.35, 0.95, 'foliage');

  // Twin Gate Piers (X = +1.62 & +4.38, Z = +7.50) + Pillar Lanterns + House Number "191" Plaque
  for (const [gx, isRight] of [[1.62, false], [4.38, true]]) {
    helpers.box(gGround, 0.44, 0.30, 0.46, gx, 0.15, 7.50, mats.limestonePlinth, { collider: true });
    helpers.box(gGround, 0.40, 2.16, 0.42, gx, 1.38, 7.50, mats.stuccoWarmTaupe, { collider: true });
    helpers.box(gGround, 0.48, 0.10, 0.50, gx, 2.51, 7.50, mats.limestonePlinth);
    // Warm architectural gate pier lantern on cap
    helpers.box(gGround, 0.24, 0.04, 0.24, gx, 2.58, 7.50, mats.blackMetal);
    helpers.box(gGround, 0.18, 0.22, 0.18, gx, 2.71, 7.50, mats.sconceLens, { cast: false });
    helpers.box(gGround, 0.26, 0.05, 0.26, gx, 2.84, 7.50, mats.blackMetal);

    if (isRight) {
      addSconce(gGround, gx, 2.04, 7.72, 0, 'down');
      // Brass-framed house number plaque "191" on right pier
      helpers.box(gGround, 0.35, 0.19, 0.022, gx, 1.60, 7.72, mats.brass);
      const plaqueMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.16), mats.plaque191);
      plaqueMesh.position.set(gx, 1.60, 7.734);
      gGround.add(plaqueMesh);
    } else {
      addSconce(gGround, gx, 1.62, 7.72, 0, 'both');
    }
  }

  // Ornate Wrought-Iron Double Gate (between X = +1.82 and +4.18)
  const { gateGroup, setGateOpen } = buildOrnateDoubleGate(helpers, gGround, mats, interactables, {
    leftPierInnerX: 1.82,
    rightPierInnerX: 4.18,
    zPos: 7.50,
    yBase: 0.14
  });

  // Flanking feathery Areca palms & bougainvillea outside the 191 gate (kept X>=5.15 on right so 191 plaque is 100% crisp)
  helpers.buildPottedTree(gGround, 1.05, 0.14, 7.92, 1.95, 0.95, null, { inPot: true, isPalm: true, palmStems: 6 });
  helpers.buildLushPlanter(gGround, 0.78, 0.14, 8.18, 0.86, 'crimson');
  helpers.buildLushPlanter(gGround, 1.32, 0.14, 8.15, 0.75, 'gold');

  helpers.buildPottedTree(gGround, 5.45, 0.14, 8.48, 1.85, 0.90, null, { inPot: true, isPalm: true, palmStems: 5 });
  helpers.buildLushPlanter(gGround, 4.88, 0.14, 8.20, 0.74, 'mixed');
  helpers.buildLushPlanter(gGround, 5.48, 0.14, 8.65, 0.78, 'pink');

  // Side & Rear Boundary Compound Walls + 5 Left/Right Wall-Wash Sconces
  // Left boundary wall (X = -4.53)
  helpers.box(gGround, 0.14, 1.86, 14.96, -4.53, 1.05, -0.05, mats.stuccoCream, { collider: true });
  helpers.box(gGround, 0.18, 0.06, 15.00, -4.53, 2.00, -0.05, mats.limestonePlinth);
  for (const sz of [-4.8, -2.5, -0.2, 2.1, 4.4]) {
    addSconce(gGround, -4.605, 1.24, sz, -Math.PI / 2, 'both');
    helpers.buildLushPlanter(gGround, -4.68, 0.12, sz + 0.85, 0.72, 'foliage');
  }

  // Right boundary wall (X = +4.53)
  helpers.box(gGround, 0.14, 1.86, 14.96, 4.53, 1.05, -0.05, mats.stuccoCream, { collider: true });
  helpers.box(gGround, 0.18, 0.06, 15.00, 4.53, 2.00, -0.05, mats.limestonePlinth);
  for (const sz of [-4.8, -2.5, -0.2, 2.1, 4.4]) {
    addSconce(gGround, 4.605, 1.24, sz, Math.PI / 2, 'both');
    helpers.buildLushPlanter(gGround, 4.68, 0.12, sz + 0.85, 0.72, 'foliage');
  }

  // Rear boundary compound wall (Z = -7.53) + shrubs matching REAR VIEW
  helpers.box(gGround, 9.14, 1.76, 0.18, 0, 1.00, -7.53, mats.stuccoCream, { collider: true });
  helpers.box(gGround, 9.18, 0.06, 0.22, 0, 1.91, -7.53, mats.limestonePlinth);
  for (const rx of [-3.3, -1.1, 1.1, 3.3]) {
    addSconce(gGround, rx, 1.02, -7.43, 0, 'both');
    helpers.buildLushPlanter(gGround, rx, 0.14, -7.08, 0.92, 'foliage');
  }

  // ============================================================================
  // 4. FIRST FLOOR (Y: 3.15..6.30) & SECOND FLOOR (Y: 6.30..9.45) SHELLS
  // ============================================================================
  const buildUpperFloorShell = (floorGroup, floorY, floorIdx) => {
    const floorTop = floorY + 3.15;

    // Left outer wall (X = -4.38, Z: -5.66 .. +4.63) with Rear-Left Window (LEFT SIDE VIEW)
    buildPiercedWall(helpers, floorGroup, {
      axis: 'x',
      fixedPos: -4.38,
      uMin: -5.66,
      uMax: 4.63,
      yBase: floorY,
      yTop: floorTop,
      thickness: 0.16,
      mat: mats.stuccoCream,
      namePrefix: `f${floorIdx}_left_wall`,
      openings: [
        { u0: -4.10, u1: -2.60, y0: floorY + 1.00, y1: floorY + 2.45 }
      ]
    });
    helpers.buildWindowUnit(floorGroup, 1.50, 1.45, -4.38, floorY + 1.725, -3.35, -Math.PI / 2, 2, true);

    // Right outer wall (X = +4.38, Z: -5.66 .. +4.55) — clean cream stucco (RIGHT SIDE VIEW)
    helpers.box(floorGroup, 0.16, 3.15, 10.21, 4.38, floorY + 1.575, -0.555, mats.stuccoCream, {
      collider: true,
      name: `f${floorIdx}_right_wall`
    });

    // Rear elevation: Left-Center Recessed Balcony (Z = -4.80) + Right Flush Wall (Z = -5.58)
    buildPiercedWall(helpers, floorGroup, {
      axis: 'z',
      fixedPos: -4.80,
      uMin: -4.30,
      uMax: 1.40,
      yBase: floorY,
      yTop: floorTop,
      thickness: 0.16,
      mat: mats.stuccoCream,
      namePrefix: `f${floorIdx}_rear_balcony_wall`,
      openings: [
        { u0: -3.70, u1: -1.35, y0: floorY + 0.12, y1: floorY + 2.55 },
        { u0: -1.05, u1: 1.05, y0: floorY + 0.12, y1: floorY + 2.55 }
      ]
    });
    helpers.buildWindowUnit(floorGroup, 2.35, 2.43, -2.525, floorY + 1.335, -4.80, Math.PI, 3, true);
    helpers.buildWindowUnit(floorGroup, 2.10, 2.43, 0.0, floorY + 1.335, -4.80, Math.PI, 2, true);

    // Rear Balcony Return Cheek Wall (X = +1.40, Z: -5.50 .. -4.88, cleanly between walls)
    helpers.box(floorGroup, 0.16, 3.15, 0.62, 1.40, floorY + 1.575, -5.19, mats.stuccoCream, { collider: true });

    // Rear Flush Right Bay Wall (Z = -5.58, X: +1.40 .. +4.30)
    buildPiercedWall(helpers, floorGroup, {
      axis: 'z',
      fixedPos: -5.58,
      uMin: 1.40,
      uMax: 4.30,
      yBase: floorY,
      yTop: floorTop,
      thickness: 0.16,
      mat: mats.stuccoCream,
      namePrefix: `f${floorIdx}_rear_right_wall`,
      openings: [
        { u0: 2.05, u1: 3.65, y0: floorY + 0.95, y1: floorY + 2.45 }
      ]
    });
    helpers.buildWindowUnit(floorGroup, 1.60, 1.50, 2.85, floorY + 1.70, -5.58, Math.PI, 2, true);

    // Rear Recessed Balcony Slab + Matte Black Iron Railing + Soffit Lights (REAR VIEW)
    // Placed cleanly at Y: floorY-0.12 .. floorY+0.03 (1cm offset from interiors slab Y+0.02)
    helpers.box(floorGroup, 5.62, 0.15, 0.78, -1.49, floorY - 0.045, -5.27, mats.stuccoCream, {
      receive: true
    });
    // Railing top, mid & bottom bars + vertical balusters along Z = -5.58
    helpers.box(floorGroup, 5.56, 0.036, 0.04, -1.46, floorY + 1.02, -5.58, mats.blackMetal);
    helpers.box(floorGroup, 5.56, 0.025, 0.028, -1.46, floorY + 0.14, -5.58, mats.blackMetal);
    for (let bx = -4.18; bx <= 1.24; bx += 0.24) {
      helpers.box(floorGroup, 0.022, 0.88, 0.022, bx, floorY + 0.58, -5.58, mats.blackMetal, { cast: false });
    }
    // Warm recessed soffit downlights under rear balcony overhang
    for (const dx of [-3.3, -1.5, 0.3]) {
      helpers.cyl(floorGroup, 0.055, 0.055, 0.018, 10, dx, floorTop - 0.08, -5.24, mats.sconceLens, { cast: false });
    }

    // Front Left-Center Glazing Wall (Z = +4.55, X: -4.30 .. +1.65)
    buildPiercedWall(helpers, floorGroup, {
      axis: 'z',
      fixedPos: 4.55,
      uMin: -4.30,
      uMax: 1.65,
      yBase: floorY,
      yTop: floorTop,
      thickness: 0.16,
      mat: mats.stuccoCream,
      namePrefix: `f${floorIdx}_front_wall`,
      openings: [
        { u0: -3.90, u1: 1.05, y0: floorY + 0.12, y1: floorY + 2.62 }
      ]
    });
    helpers.buildWindowUnit(floorGroup, 4.95, 2.50, -1.425, floorY + 1.37, 4.55, 0, 4, true);

    // Front Cantilevered Balcony Slab (strictly Z: +4.63 .. +5.35, Y >= floorY so zero overlap with ground wall)
    helpers.box(floorGroup, 6.11, 0.16, 0.72, -1.405, floorY + 0.08, 4.99, mats.stuccoCream, {
      collider: true,
      receive: true
    });
    // Balcony side cream wing cheeks
    helpers.box(floorGroup, 0.16, 0.62, 0.72, -4.38, floorY + 0.46, 4.99, mats.stuccoCream);
    // Built-in overflowing balcony flower boxes (split cleanly into 2 dense troughs)
    helpers.buildFlowerBox(floorGroup, 2.94, 0.36, -2.90, floorY + 0.30, 5.16, 'balcony', 1.35);
    helpers.buildFlowerBox(floorGroup, 2.94, 0.36, 0.12, floorY + 0.30, 5.16, 'balcony', 1.35);
    // Subtle dark balcony handrail behind planter
    helpers.box(floorGroup, 5.88, 0.032, 0.032, -1.39, floorY + 0.96, 4.96, mats.blackMetal);
    // Warm balcony soffit downlight discs
    for (const lx of [-3.3, -1.4, 0.5]) {
      helpers.cyl(floorGroup, 0.06, 0.06, 0.018, 10, lx, floorTop - 0.08, 4.96, mats.sconceLens, { cast: false });
    }
    if (floorIdx === 2) {
      // Crisp 2F brow soffit fascia header framing the top balcony
      helpers.box(floorGroup, 6.11, 0.22, 0.76, -1.405, floorTop - 0.11, 5.01, mats.stuccoCream);
    }

    // Front-Right Charcoal Arched Tower Bay (X: +1.65 .. +4.46, Z: +4.55 .. +5.50)
    // Cheek side walls terminate cleanly at Z=+5.32 right behind arched front panel
    helpers.box(floorGroup, 0.18, 3.15, 0.77, 1.74, floorY + 1.575, 4.935, mats.charcoalSlate, { collider: true });
    helpers.box(floorGroup, 0.18, 3.15, 0.77, 4.37, floorY + 1.575, 4.935, mats.charcoalSlate, { collider: true });
    // Charcoal tower floor deck connecting inside tower bay cleanly at floorY+0.07
    helpers.box(floorGroup, 2.45, 0.14, 0.77, 3.055, floorY + 0.07, 4.935, mats.charcoalSlate);

    // Front arched charcoal facade wall (extruded mathematically clean arch opening!)
    buildArchedWallPanel(floorGroup, {
      width: 2.81,
      height: 3.15,
      depth: 0.18,
      winW: 1.60,
      sillH: 0.42,
      legH: 1.42,
      mat: mats.charcoalSlate,
      x: 3.055,
      yBase: floorY,
      z: 5.41
    });

    // Signature cream/gold semicircular molded archTrim framing the charcoal arch bay
    helpers.archTrim(floorGroup, 1.84, 1.60, 0.12, 0.92, 1.42, mats.archTrimCream, 3.055, floorY + 0.42, 5.47);

    // Multi-pane black arched casement window + warm interior depth glow
    buildArchedCasementWindow(helpers, floorGroup, mats, {
      x: 3.055,
      ySill: floorY + 0.42,
      z: 5.34,
      innerW: 1.60,
      legH: 1.42,
      backlit: true
    });

    // Hanging curved black wrought-iron flower basket directly beneath the arch
    helpers.buildFlowerBox(floorGroup, 1.46, 0.34, 3.055, floorY + 0.34, 5.60, 'basket', 1.45);
  };

  buildUpperFloorShell(gFirst, 3.15, 1);
  buildUpperFloorShell(gSecond, 6.30, 2);

  // ============================================================================
  // 5. ROOF TERRACE PARAPET & CHARCOAL TOWER CROWN (gRoof, Y: 9.45 .. 11.38)
  // ============================================================================
  // Left, Right & Rear cream parapet walls (cleanly butt-jointed with zero overlap)
  helpers.box(gRoof, 0.18, 0.96, 11.01, -4.37, 9.93, -0.155, mats.stuccoCream, { collider: true });
  helpers.box(gRoof, 0.18, 0.96, 10.21, 4.37, 9.93, -0.555, mats.stuccoCream, { collider: true });
  helpers.box(gRoof, 8.56, 0.96, 0.18, 0, 9.93, -5.57, mats.stuccoCream, { collider: true });

  // Molded limestone coping atop left, right & rear parapets
  helpers.box(gRoof, 0.24, 0.07, 11.06, -4.37, 10.445, -0.155, mats.limestonePlinth);
  helpers.box(gRoof, 0.24, 0.07, 10.26, 4.37, 10.445, -0.555, mats.limestonePlinth);
  helpers.box(gRoof, 8.62, 0.07, 0.24, 0, 10.445, -5.57, mats.limestonePlinth);

  // Waterproof terrace deck bridge closing any front seam up to parapet (sits strictly under interiors tile apron Y=9.448)
  helpers.box(gRoof, 6.03, 0.10, 0.76, -1.335, 9.392, 4.90, mats.terraceTile, {
    receive: true,
    cast: false,
    name: 'roof_front_bridge'
  });

  // Front roof parapet + overflowing front-edge flower planter troughs (FRONT VIEW signature!)
  helpers.box(gRoof, 5.93, 0.56, 0.18, -1.315, 9.73, 5.26, mats.stuccoCream, { collider: true });
  helpers.buildFlowerBox(gRoof, 2.94, 0.38, -2.84, 10.08, 5.14, 'balcony', 1.4);
  helpers.buildFlowerBox(gRoof, 2.94, 0.38, 0.14, 10.08, 5.14, 'balcony', 1.4);

  // Charcoal Tower Crown rising cleanly above terrace parapet (Y: 9.45 .. 11.35)
  helpers.box(gRoof, 2.81, 1.84, 0.95, 3.055, 10.37, 5.025, mats.charcoalSlate, {
    collider: true,
    name: 'tower_roof_crown'
  });
  // Cream/taupe stepped crown cornice band & dark slate cap
  helpers.box(gRoof, 2.95, 0.11, 1.09, 3.055, 11.335, 5.025, mats.archTrimCream);
  helpers.box(gRoof, 2.85, 0.06, 0.99, 3.055, 11.41, 5.025, mats.darkSlateRoof);

  // ============================================================================
  // 6. STREET, SIDEWALK, NEIGHBOR HOUSES & DISTANT TREES (streetGroup)
  // ============================================================================
  const streetGroup = new THREE.Group();
  streetGroup.name = 'neighborhood_context';
  scene.add(streetGroup);

  // Wide subtle ground apron around plot so aerial & side shots have zero void horizon
  helpers.box(streetGroup, 90, 0.12, 90, 0, -0.065, 0, mats.grassLawn, {
    receive: true,
    cast: false
  });

  // Tiled front sidewalk (Z: +7.56 .. +9.28) + concrete street curb
  helpers.box(streetGroup, 58, 0.11, 1.72, 0, 0.055, 8.42, mats.sidewalkPaver, {
    receive: true,
    cast: false
  });
  // Smooth beveled driveway apron ramp from street to gate
  helpers.box(streetGroup, 2.90, 0.11, 1.74, 3.00, 0.056, 8.43, mats.sidewalkPaver, {
    receive: true,
    cast: false
  });
  helpers.box(streetGroup, 58, 0.13, 0.16, 0, 0.065, 9.34, mats.limestonePlinth, {
    receive: true,
    cast: false
  });

  // Smooth Asphalt Front Street (Z: +9.42 .. +25.0) + Rear Alley (Z: -12.0 .. -7.62)
  helpers.box(streetGroup, 72, 0.06, 15.6, 0, 0.01, 17.22, mats.asphaltRoad, {
    receive: true,
    cast: false
  });
  helpers.box(streetGroup, 72, 0.06, 4.40, 0, 0.01, -9.82, mats.asphaltRoad, {
    receive: true,
    cast: false
  });

  // Muted Neighboring Residential Massing grouped so Side Elevation presets can hide adjacent houses cleanly
  const neighborsGroup = new THREE.Group();
  neighborsGroup.name = 'neighbor_houses';
  streetGroup.add(neighborsGroup);
  streetGroup.userData.neighborsGroup = neighborsGroup;

  // Right Neighbor (detailed exposed brick + concrete balcony alcoves, pilasters, window chhajjas)
  const rightNb = new THREE.Group();
  neighborsGroup.add(rightNb);
  helpers.box(rightNb, 7.6, 6.6, 10.6, 9.35, 3.30, -0.30, mats.brickNeighbor, { receive: true });
  helpers.box(rightNb, 7.9, 0.22, 10.9, 9.35, 3.25, -0.20, mats.concreteNeighbor);
  helpers.box(rightNb, 7.9, 0.26, 10.9, 9.35, 6.72, -0.25, mats.concreteNeighbor);
  // Roof parapet & upper brick room setback
  helpers.box(rightNb, 5.8, 1.05, 8.6, 9.5, 7.36, -0.80, mats.brickNeighbor);
  helpers.box(rightNb, 6.0, 0.14, 8.8, 9.5, 7.94, -0.80, mats.concreteNeighbor);
  // Projecting front balcony bay with slab ceiling, pilasters & wrought-iron vertical balustrade
  helpers.box(rightNb, 3.5, 0.24, 1.8, 7.10, 3.22, 4.30, mats.concreteNeighbor);
  helpers.box(rightNb, 3.5, 0.22, 1.8, 7.10, 6.18, 4.30, mats.concreteNeighbor);
  helpers.box(rightNb, 0.34, 2.86, 0.34, 5.55, 4.70, 5.05, mats.brickNeighbor);
  helpers.box(rightNb, 0.34, 2.86, 0.34, 8.65, 4.70, 5.05, mats.brickNeighbor);
  helpers.box(rightNb, 3.1, 0.045, 0.06, 7.10, 4.18, 5.06, mats.blackMetal);
  helpers.box(rightNb, 3.1, 0.04, 0.05, 7.10, 3.38, 5.06, mats.blackMetal);
  for (let i = 0; i <= 14; i++) {
    helpers.box(rightNb, 0.022, 0.80, 0.022, 5.66 + (i / 14) * 2.88, 3.78, 5.06, mats.blackMetal);
  }
  // Recessed dark windows + projecting lintel chhajjas
  helpers.box(rightNb, 1.65, 0.12, 0.36, 6.8, 5.56, 3.60, mats.concreteNeighbor);
  helpers.buildWindowUnit(rightNb, 1.45, 1.38, 6.8, 4.78, 3.44, 0, 2, false);
  helpers.box(rightNb, 1.65, 0.12, 0.36, 6.8, 2.60, 5.05, mats.concreteNeighbor);
  helpers.buildWindowUnit(rightNb, 1.45, 1.38, 6.8, 1.82, 4.92, 0, 2, false);
  helpers.box(rightNb, 7.6, 1.78, 0.24, 9.35, 0.89, 7.48, mats.concreteNeighbor);
  helpers.box(rightNb, 7.7, 0.10, 0.30, 9.35, 1.82, 7.48, mats.brickNeighbor);

  // Left Neighbor (tiered plaster cornice bands + recessed windows + compound coping)
  const leftNb = new THREE.Group();
  neighborsGroup.add(leftNb);
  helpers.box(leftNb, 7.6, 6.9, 10.4, -9.35, 3.45, -0.40, mats.concreteNeighbor, { receive: true });
  helpers.box(leftNb, 7.8, 0.20, 10.6, -9.35, 3.35, -0.35, mats.concreteNeighbor);
  helpers.box(leftNb, 7.8, 0.28, 10.6, -9.35, 7.04, -0.40, mats.brickNeighbor);
  helpers.box(leftNb, 7.7, 0.90, 0.24, -9.35, 7.60, 4.72, mats.concreteNeighbor);
  helpers.box(leftNb, 1.85, 0.12, 0.38, -7.8, 5.56, 4.86, mats.concreteNeighbor);
  helpers.buildWindowUnit(leftNb, 1.6, 1.36, -7.8, 4.8, 4.72, 0, 2, false);
  helpers.box(leftNb, 1.85, 0.12, 0.38, -7.8, 2.60, 4.86, mats.concreteNeighbor);
  helpers.buildWindowUnit(leftNb, 1.6, 1.36, -7.8, 1.8, 4.72, 0, 2, false);
  helpers.box(leftNb, 7.6, 1.78, 0.24, -9.35, 0.89, 7.48, mats.concreteNeighbor);
  helpers.box(leftNb, 7.7, 0.10, 0.30, -9.35, 1.82, 7.48, mats.brickNeighbor);

  // Concrete neighborhood utility pole + insulators + overhead power lines on left sidewalk curb
  // Kept slightly left (-6.65) and below 2F Master Bedroom sightline (y <= 6.35) so views stay clean!
  const poleGroup = new THREE.Group();
  poleGroup.name = 'street_utility_pole';
  streetGroup.add(poleGroup);
  helpers.cyl(poleGroup, 0.08, 0.12, 6.75, 12, -6.65, 3.38, 8.75, mats.concreteNeighbor, { cast: true, receive: true });
  helpers.box(poleGroup, 1.35, 0.075, 0.075, -6.65, 6.32, 8.75, mats.blackMetal);
  helpers.box(poleGroup, 1.05, 0.055, 0.055, -6.65, 5.76, 8.75, mats.blackMetal);
  for (const ix of [-7.20, -6.65, -6.10]) {
    helpers.cyl(poleGroup, 0.025, 0.03, 0.10, 8, ix, 6.40, 8.75, mats.ceramicWhite, { cast: false });
  }
  helpers.cyl(poleGroup, 0.02, 0.024, 1.05, 8, -6.25, 5.95, 9.02, mats.blackMetal, { rz: -0.95, rx: 0.45 });
  helpers.rbox(poleGroup, 0.30, 0.055, 0.16, -5.82, 6.18, 9.30, 0.02, mats.blackMetal);
  for (const [wx, wy] of [[-7.20, 6.44], [-6.10, 6.44], [-6.65, 5.80]]) {
    const wirePts = [
      new THREE.Vector3(wx - 22, wy - 0.50, 8.75),
      new THREE.Vector3(wx - 11, wy - 0.78, 8.75),
      new THREE.Vector3(wx, wy, 8.75),
      new THREE.Vector3(wx + 12, wy - 0.65, 8.75),
      new THREE.Vector3(wx + 24, wy - 0.30, 8.75)
    ];
    const wireMesh = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(wirePts), 24, 0.007, 4, false),
      mats.blackMetal
    );
    poleGroup.add(wireMesh);
  }

  // Lush Neighborhood Curb & Backdrop Trees (single lush specimen per corner + tall street palm)
  const curbAndRearTrees = [
    [-6.15, 0.06, 8.25, 5.0, 2.35, null, { inPot: false }],
    [-8.60, 0.02, 11.40, 7.2, 2.95, null, { inPot: false }],
    [6.15, 0.06, 8.30, 4.45, 2.10, 0xb81a52, { inPot: false }],
    [6.10, 0.04, 6.15, 6.2, 2.1, null, { inPot: false, isPalm: true, palmStems: 3 }],
    [-7.8, 0.02, -11.5, 7.4, 3.4, null, { inPot: false }],
    [6.6, 0.02, -8.5, 6.5, 2.9, null, { inPot: false }],
    [9.4, 0.02, -11.8, 7.2, 3.2, null, { inPot: false }],
    [-6.8, 0.02, -14.8, 6.9, 3.1, null, { inPot: false }],
    [7.2, 0.02, -14.8, 6.8, 3.0, null, { inPot: false }]
  ];
  for (const [tx, ty, tz, th, ts, fc, tOpts] of curbAndRearTrees) {
    helpers.buildPottedTree(streetGroup, tx, ty, tz, th, ts, fc, tOpts);
  }
  const sideBackdropTrees = [
    [-15.2, 0.02, -3.5, 6.8, 2.8, null, { inPot: false }],
    [-15.0, 0.02, 4.2, 6.4, 2.7, null, { inPot: false }],
    [15.2, 0.02, 3.5, 6.8, 2.8, null, { inPot: false }],
    [15.4, 0.02, -3.8, 6.6, 2.8, null, { inPot: false }]
  ];
  for (const [tx, ty, tz, th, ts, fc, tOpts] of sideBackdropTrees) {
    helpers.buildPottedTree(neighborsGroup, tx, ty, tz, th, ts, fc, tOpts);
  }

  return {
    gateGroup,
    setGateOpen,
    sconceCones,
    carGroup,
    streetGroup
  };
}
