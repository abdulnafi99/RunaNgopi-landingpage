import * as THREE from 'three';
import {
  createContactShadowTexture,
  createFrontDecalTexture,
  createWoodRoughnessMap,
} from './cartTextures';

export interface CoffeeCartAssembly {
  root: THREE.Group;
  leftWingPivot: THREE.Group;
  rightWingPivot: THREE.Group;
  dispose: () => void;
}

/**
 * Builds a composite 3D replica of RumaNgopi's real white folding coffee booth
 * matching both supplied photos:
 *  - Front panel with curved bottom arch cutout & barista cat "Ruma ngopi" graphic
 *  - Left & right folding side walls with bottom arch cutouts
 *  - Overhanging tabletop slab with apron lip
 *  - Left & right folding extension side wings with triangular support brackets
 *  - 4 brushed stainless steel interior butt hinges (visible from rear photo)
 *  - Grounded flush at y = 0 with a soft radial contact shadow
 */
export function buildCoffeeCart(
  maxAnisotropy: number,
  onDecalLoaded?: () => void
): CoffeeCartAssembly {
  const root = new THREE.Group();
  root.name = 'rumangopi_booth_cart';

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };
  const trackTex = <T extends THREE.Texture>(t: T): T => {
    textures.push(t);
    return t;
  };

  // Exact proportions matching the user's real folding booth photos
  const W = 0.94; // main front width
  const H = 0.94; // height from floor to underside of tabletop lip
  const D = 0.54; // booth side panel depth
  const T = 0.024; // wood board thickness
  const topThickness = 0.032;
  const topLipHeight = 0.068;
  const topOverhangX = 0.026;
  const topOverhangZ = 0.032;
  const wingWidth = 0.34;
  const wingDepth = 0.44;
  const wingY = H - 0.022;

  // Materials — varied roughness/metalness between painted wood, stainless hinges, and glides
  const woodRoughnessMap = trackTex(createWoodRoughnessMap(maxAnisotropy));

  const whiteWoodMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf4f2ee,
      roughness: 0.58,
      roughnessMap: woodRoughnessMap,
      metalness: 0.02,
    })
  );

  const tabletopMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf8f6f2,
      roughness: 0.42,
      roughnessMap: woodRoughnessMap,
      metalness: 0.03,
    })
  );

  const innerShadeWoodMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xebe8e2,
      roughness: 0.65,
      roughnessMap: woodRoughnessMap,
      metalness: 0.01,
    })
  );

  const steelHingeMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xc8ccd0,
      metalness: 0.92,
      roughness: 0.24,
      clearcoat: 0.3,
      clearcoatRoughness: 0.25,
    })
  );

  const glideMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x2b2520,
      roughness: 0.9,
      metalness: 0.05,
    })
  );

  const decalTexture = trackTex(createFrontDecalTexture(maxAnisotropy, onDecalLoaded));
  const decalMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: decalTexture,
      transparent: true,
      roughness: 0.56,
      metalness: 0.0,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );

  // 1. FRONT PANEL (curved arch bottom cutout, feet left & right, beveled edges)
  const frontShape = new THREE.Shape();
  const halfW = W / 2;
  const footW = 0.14;
  const archPeakY = 0.145;
  const footCornerY = 0.026;

  frontShape.moveTo(-halfW, footCornerY);
  frontShape.quadraticCurveTo(-halfW, 0, -halfW + footCornerY, 0);
  frontShape.lineTo(-halfW + footW - 0.02, 0);
  frontShape.quadraticCurveTo(-halfW + footW, 0.012, -halfW + footW + 0.02, 0.068);
  frontShape.quadraticCurveTo(0, archPeakY, halfW - footW - 0.02, 0.068);
  frontShape.quadraticCurveTo(halfW - footW, 0.012, halfW - footW + 0.02, 0);
  frontShape.lineTo(halfW - footCornerY, 0);
  frontShape.quadraticCurveTo(halfW, 0, halfW, footCornerY);
  frontShape.lineTo(halfW, H);
  frontShape.lineTo(-halfW, H);
  frontShape.closePath();

  const frontGeo = trackGeo(
    new THREE.ExtrudeGeometry(frontShape, {
      depth: T,
      bevelEnabled: true,
      bevelThickness: 0.003,
      bevelSize: 0.0025,
      bevelSegments: 2,
      curveSegments: 24,
    })
  );
  frontGeo.translate(0, 0, -T);
  const frontMesh = new THREE.Mesh(frontGeo, whiteWoodMat);
  frontMesh.name = 'front_panel';
  frontMesh.position.z = D / 2;
  frontMesh.castShadow = true;
  frontMesh.receiveShadow = true;
  root.add(frontMesh);

  // 2. FRONT GRAPHIC DECAL (exact extracted "Ruma ngopi" barista cat print from photo)
  const decalGeo = trackGeo(new THREE.PlaneGeometry(0.68, 0.68));
  const decalMesh = new THREE.Mesh(decalGeo, decalMat);
  decalMesh.name = 'front_logo_decal';
  decalMesh.position.set(0.01, 0.45, D / 2 + 0.0045);
  root.add(decalMesh);

  // 3. LEFT & RIGHT SIDE PANELS (curved arch bottom cutout matching back photo!)
  const sideShape = new THREE.Shape();
  const sideLen = D - T;
  const sideFootW = 0.075;
  const sideArchY = 0.165;

  sideShape.moveTo(0, 0);
  sideShape.lineTo(sideFootW, 0);
  sideShape.quadraticCurveTo(sideFootW + 0.035, sideArchY * 0.96, sideLen / 2, sideArchY);
  sideShape.quadraticCurveTo(
    sideLen - sideFootW - 0.035,
    sideArchY * 0.96,
    sideLen - sideFootW,
    0
  );
  sideShape.lineTo(sideLen, 0);
  sideShape.lineTo(sideLen, H);
  sideShape.lineTo(0, H);
  sideShape.closePath();

  const sideGeo = trackGeo(
    new THREE.ExtrudeGeometry(sideShape, {
      depth: T,
      bevelEnabled: true,
      bevelThickness: 0.0025,
      bevelSize: 0.002,
      bevelSegments: 2,
      curveSegments: 20,
    })
  );

  // Left side wall (folded 90° backward from left inner corner of front panel)
  const leftSideMesh = new THREE.Mesh(sideGeo, innerShadeWoodMat);
  leftSideMesh.name = 'left_side_panel';
  leftSideMesh.rotation.y = Math.PI / 2;
  leftSideMesh.position.set(-halfW, 0, D / 2 - T);
  leftSideMesh.castShadow = true;
  leftSideMesh.receiveShadow = true;
  root.add(leftSideMesh);

  // Right side wall
  const rightSideMesh = new THREE.Mesh(sideGeo, innerShadeWoodMat);
  rightSideMesh.name = 'right_side_panel';
  rightSideMesh.rotation.y = Math.PI / 2;
  rightSideMesh.position.set(halfW - T, 0, D / 2 - T);
  rightSideMesh.castShadow = true;
  rightSideMesh.receiveShadow = true;
  root.add(rightSideMesh);

  // 4. OVERHANGING TABLETOP SLAB & THICK FRONT/SIDE APRON LIP
  const topW = W + topOverhangX * 2;
  const topD = D + topOverhangZ * 2;

  const topSlabGeo = trackGeo(new THREE.BoxGeometry(topW, topThickness, topD));
  const topSlabMesh = new THREE.Mesh(topSlabGeo, tabletopMat);
  topSlabMesh.name = 'tabletop_slab';
  topSlabMesh.position.set(0, H + topThickness / 2, 0);
  topSlabMesh.castShadow = true;
  topSlabMesh.receiveShadow = true;
  root.add(topSlabMesh);

  // Outer fascia lip around the tabletop perimeter (matches thicker rim on photos)
  const lipFrontGeo = trackGeo(new THREE.BoxGeometry(topW, topLipHeight, 0.022));
  const lipFront = new THREE.Mesh(lipFrontGeo, whiteWoodMat);
  lipFront.position.set(0, H + topThickness - topLipHeight / 2, topD / 2 - 0.011);
  lipFront.castShadow = true;
  lipFront.receiveShadow = true;
  root.add(lipFront);

  const lipBack = new THREE.Mesh(lipFrontGeo, whiteWoodMat);
  lipBack.position.set(0, H + topThickness - topLipHeight / 2, -topD / 2 + 0.011);
  lipBack.castShadow = true;
  lipBack.receiveShadow = true;
  root.add(lipBack);

  const lipSideGeo = trackGeo(new THREE.BoxGeometry(0.022, topLipHeight, topD - 0.044));
  const lipLeft = new THREE.Mesh(lipSideGeo, whiteWoodMat);
  lipLeft.position.set(-topW / 2 + 0.011, H + topThickness - topLipHeight / 2, 0);
  lipLeft.castShadow = true;
  lipLeft.receiveShadow = true;
  root.add(lipLeft);

  const lipRight = new THREE.Mesh(lipSideGeo, whiteWoodMat);
  lipRight.position.set(topW / 2 - 0.011, H + topThickness - topLipHeight / 2, 0);
  lipRight.castShadow = true;
  lipRight.receiveShadow = true;
  root.add(lipRight);

  // Internal under-top wooden rail cleat for realistic rear carpentry look
  const cleatGeo = trackGeo(new THREE.BoxGeometry(W - T * 2, 0.036, 0.034));
  const cleatMesh = new THREE.Mesh(cleatGeo, innerShadeWoodMat);
  cleatMesh.position.set(0, H - 0.022, D / 2 - T - 0.017);
  cleatMesh.castShadow = true;
  cleatMesh.receiveShadow = true;
  root.add(cleatMesh);

  // 5. FOLDING SIDE WING SHELVES (LEFT & RIGHT) + TRIANGULAR SUPPORT BRACKETS
  const wingBoardGeo = trackGeo(new THREE.BoxGeometry(wingWidth, 0.022, wingDepth));
  const bracketShape = new THREE.Shape();
  bracketShape.moveTo(0, 0);
  bracketShape.lineTo(wingWidth * 0.65, 0);
  bracketShape.lineTo(0, -0.14);
  bracketShape.closePath();

  const bracketGeo = trackGeo(
    new THREE.ExtrudeGeometry(bracketShape, {
      depth: 0.018,
      bevelEnabled: false,
    })
  );
  bracketGeo.translate(0, 0, -0.009);

  // Left folding wing pivot (hinged at outer edge of left side wall)
  const leftWingPivot = new THREE.Group();
  leftWingPivot.name = 'left_wing_pivot';
  leftWingPivot.position.set(-halfW, wingY, -0.02);

  const leftWingMesh = new THREE.Mesh(wingBoardGeo, tabletopMat);
  leftWingMesh.position.set(-wingWidth / 2, -0.011, 0);
  leftWingMesh.castShadow = true;
  leftWingMesh.receiveShadow = true;
  leftWingPivot.add(leftWingMesh);

  [-wingDepth * 0.34, wingDepth * 0.34].forEach((zPos) => {
    const bracket = new THREE.Mesh(bracketGeo, innerShadeWoodMat);
    bracket.rotation.y = Math.PI;
    bracket.position.set(0, -0.022, zPos);
    bracket.castShadow = true;
    bracket.receiveShadow = true;
    leftWingPivot.add(bracket);
  });
  root.add(leftWingPivot);

  // Right folding wing pivot
  const rightWingPivot = new THREE.Group();
  rightWingPivot.name = 'right_wing_pivot';
  rightWingPivot.position.set(halfW, wingY, -0.02);

  const rightWingMesh = new THREE.Mesh(wingBoardGeo, tabletopMat);
  rightWingMesh.position.set(wingWidth / 2, -0.011, 0);
  rightWingMesh.castShadow = true;
  rightWingMesh.receiveShadow = true;
  rightWingPivot.add(rightWingMesh);

  [-wingDepth * 0.34, wingDepth * 0.34].forEach((zPos) => {
    const bracket = new THREE.Mesh(bracketGeo, innerShadeWoodMat);
    bracket.position.set(0, -0.022, zPos);
    bracket.castShadow = true;
    bracket.receiveShadow = true;
    rightWingPivot.add(bracket);
  });
  root.add(rightWingPivot);

  // 6. FOUR STAINLESS STEEL INTERIOR BUTT HINGES (seen clearly in the back photo!)
  const hingeLeafGeo = trackGeo(new THREE.BoxGeometry(0.032, 0.088, 0.005));
  const hingeSideLeafGeo = trackGeo(new THREE.BoxGeometry(0.005, 0.088, 0.032));
  const hingePinGeo = trackGeo(new THREE.CylinderGeometry(0.006, 0.006, 0.094, 12));
  const screwGeo = trackGeo(new THREE.CylinderGeometry(0.0032, 0.0032, 0.003, 8));

  const createHinge = (side: -1 | 1, yPos: number) => {
    const hingeGroup = new THREE.Group();
    hingeGroup.position.set(side * (halfW - T), yPos, D / 2 - T);

    // Leaf mounted on front panel inner face
    const frontLeaf = new THREE.Mesh(hingeLeafGeo, steelHingeMat);
    frontLeaf.position.set(-side * 0.016, 0, -0.003);
    hingeGroup.add(frontLeaf);

    // Leaf mounted on side panel inner face
    const sideLeaf = new THREE.Mesh(hingeSideLeafGeo, steelHingeMat);
    sideLeaf.position.set(-side * 0.003, 0, -0.016);
    hingeGroup.add(sideLeaf);

    // Barrel pin at inner corner
    const pin = new THREE.Mesh(hingePinGeo, steelHingeMat);
    pin.position.set(-side * 0.006, 0, -0.006);
    hingeGroup.add(pin);

    // Subtle screw heads on front leaf
    [-0.024, 0, 0.024].forEach((sy) => {
      const screw = new THREE.Mesh(screwGeo, glideMat);
      screw.rotation.x = Math.PI / 2;
      screw.position.set(-side * 0.018, sy, -0.006);
      hingeGroup.add(screw);
    });

    return hingeGroup;
  };

  root.add(createHinge(-1, 0.72));
  root.add(createHinge(-1, 0.38));
  root.add(createHinge(1, 0.72));
  root.add(createHinge(1, 0.38));

  // 7. RUBBER FOOT LEVELING GLIDES (grounding accents at y = 0)
  const glideGeo = trackGeo(new THREE.BoxGeometry(0.022, 0.008, 0.055));
  const glidePositions: [number, number][] = [
    [-halfW + 0.012, D / 2 - 0.032],
    [-halfW + 0.012, -D / 2 + 0.032],
    [halfW - 0.012, D / 2 - 0.032],
    [halfW - 0.012, -D / 2 + 0.032],
  ];
  glidePositions.forEach(([gx, gz]) => {
    const glide = new THREE.Mesh(glideGeo, glideMat);
    glide.position.set(gx, 0.004, gz);
    root.add(glide);
  });

  // Shift slight Y offset so glides sit flush at y = 0
  // (panels start at y=0, glides barely kiss bottom edges cleanly)

  // 8. SOFT RADIAL CONTACT SHADOW PLANE (grounding anchor)
  const shadowTexture = trackTex(createContactShadowTexture());
  const shadowGeo = trackGeo(new THREE.PlaneGeometry(1.95, 1.35));
  const shadowMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: shadowTexture,
      transparent: true,
      depthWrite: false,
      opacity: 0.9,
    })
  );
  const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
  shadowPlane.name = 'contact_shadow';
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.001;
  root.add(shadowPlane);

  const dispose = () => {
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
    textures.forEach((t) => t.dispose());
  };

  return { root, leftWingPivot, rightWingPivot, dispose };
}
