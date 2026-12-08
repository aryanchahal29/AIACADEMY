import * as THREE from "three";

/**
 * Deterministic spatial sculpting function that transforms a unit sphere
 * into a contemporary classical head, neck, and beveled shoulder bust.
 */
function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function gaussian(x: number, center: number, width: number): number {
  const d = (x - center) / width;
  return Math.exp(-d * d);
}

export function sculptBustVertex(
  vx: number,
  vy: number,
  vz: number,
  out: THREE.Vector3
): THREE.Vector3 {
  // Normalized vertical coordinate h in [-1, 1]
  const h = vy;

  // Base head-vs-torso proportions
  let x = vx * 0.74;
  let y = vy * 1.28;
  let z = vz * 0.84;

  // Pedestal shoulders (lower region h < -0.35)
  const shoulderMask = 1.0 - smoothstep(-0.7, -0.28, h);
  const neckMask = gaussian(h, -0.32, 0.16);
  const headMask = smoothstep(-0.24, 0.08, h);

  // Broaden shoulders horizontally, slim front-to-back
  x *= 1.0 + shoulderMask * 0.92;
  z *= 1.0 - shoulderMask * 0.22;

  // Flatten pedestal base cleanly below h = -0.82
  if (h < -0.82) {
    const baseBlend = smoothstep(-1.0, -0.82, h);
    y = -1.06 + baseBlend * 0.14;
    x *= 0.76 + baseBlend * 0.24;
    z *= 0.76 + baseBlend * 0.24;
  }

  // Taper neck column
  x *= 1.0 - neckMask * 0.36;
  z *= 1.0 - neckMask * 0.26;
  z += neckMask * 0.04;

  // Sculpt head & facial planes (front faces +Z)
  if (headMask > 0.001) {
    const front = smoothstep(-0.1, 0.75, vz);

    // Subtle cranial elongation & jaw taper
    const jawTaper = gaussian(h, -0.05, 0.2) * (1.0 - smoothstep(0.05, 0.35, h));
    x *= 1.0 - jawTaper * 0.16 * front;

    // Brow ridge
    const brow = gaussian(h, 0.36, 0.11) * smoothstep(0.35, 0.85, vz);
    z += brow * 0.085 * headMask;

    // Eye sockets (left & right recesses)
    const eyeHeight = gaussian(h, 0.24, 0.085);
    const eyeLateral = gaussian(Math.abs(vx), 0.31, 0.15);
    const eyeSocket = eyeHeight * eyeLateral * smoothstep(0.35, 0.9, vz);
    z -= eyeSocket * 0.075 * headMask;

    // Classical nose bridge
    const noseHeight =
      smoothstep(0.02, 0.16, h) * (1.0 - smoothstep(0.28, 0.44, h));
    const noseCenter = gaussian(vx, 0, 0.11);
    const noseTip = gaussian(h, 0.11, 0.075);
    z +=
      (noseHeight * 0.11 + noseTip * 0.065) *
      noseCenter *
      smoothstep(0.45, 0.95, vz) *
      headMask;

    // Cheekbone relief
    const cheek =
      gaussian(h, 0.1, 0.13) *
      gaussian(Math.abs(vx), 0.48, 0.16) *
      smoothstep(0.2, 0.8, vz);
    z += cheek * 0.055 * headMask;
    x += Math.sign(vx) * cheek * 0.03 * headMask;

    // Chin prominence
    const chin = gaussian(h, -0.1, 0.09) * gaussian(vx, 0, 0.2);
    z += chin * 0.07 * smoothstep(0.4, 0.9, vz) * headMask;

    // Subtle cranium crown lift
    const crown = smoothstep(0.45, 0.98, h);
    y += crown * 0.07;
  }

  // Slight organic surface facet/chisel nuance
  const chisel =
    Math.sin(vx * 7.5 + vy * 4.2) * Math.cos(vz * 6.5) * 0.008;
  out.set(x + chisel, y, z + chisel);
  return out;
}

export function createSculpturalBustGeometry(
  segments = 112
): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(1, segments, segments);
  const pos = geo.attributes.position;
  const tmp = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    sculptBustVertex(pos.getX(i), pos.getY(i), pos.getZ(i), tmp);
    pos.setXYZ(i, tmp.x, tmp.y, tmp.z);
  }

  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

export function createBustParticleGeometry(
  sourceGeometry: THREE.BufferGeometry,
  maxParticles = 2200
): THREE.BufferGeometry {
  const posAttr = sourceGeometry.attributes.position;
  const normAttr = sourceGeometry.attributes.normal;
  const total = posAttr.count;

  const positions: number[] = [];
  const normals: number[] = [];
  const randoms: number[] = [];
  const fractures: number[] = [];

  // Deterministic pseudo-random helper so SSR/CSR stay consistent
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  const step = Math.max(1, Math.floor(total / (maxParticles * 2.2)));

  for (let i = 0; i < total && positions.length / 3 < maxParticles; i += step) {
    const x = posAttr.getX(i);
    const y = posAttr.getY(i);
    const z = posAttr.getZ(i);

    // Bias particles heavily toward the dissolving right side & seam
    const fractureVal = x * 0.85 + y * 0.16 + Math.sin(y * 4.5 + z * 3.2) * 0.14;
    if (fractureVal < -0.15 && rand() > 0.18) continue;

    positions.push(x, y, z);
    normals.push(normAttr.getX(i), normAttr.getY(i), normAttr.getZ(i));
    randoms.push(rand(), rand(), rand());
    fractures.push(fractureVal);
  }

  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  pGeo.setAttribute("aNormal", new THREE.Float32BufferAttribute(normals, 3));
  pGeo.setAttribute("aRandom", new THREE.Float32BufferAttribute(randoms, 3));
  pGeo.setAttribute("aFracture", new THREE.Float32BufferAttribute(fractures, 1));
  return pGeo;
}
