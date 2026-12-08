import * as THREE from "three";

/**
 * Deterministic PRNG so procedural textures, particles, and lattice geometry
 * never use Math.random during render or cause visual flicker across builds.
 */
function createSeededRandom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash3(x: number, y: number, z: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453123;
  return n - Math.floor(n);
}

function noise3(x: number, y: number, z: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fy = y - iy;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const uz = fz * fz * (3 - 2 * fz);

  const n000 = hash3(ix, iy, iz);
  const n100 = hash3(ix + 1, iy, iz);
  const n010 = hash3(ix, iy + 1, iz);
  const n110 = hash3(ix + 1, iy + 1, iz);
  const n001 = hash3(ix, iy, iz + 1);
  const n101 = hash3(ix + 1, iy, iz + 1);
  const n011 = hash3(ix, iy + 1, iz + 1);
  const n111 = hash3(ix + 1, iy + 1, iz + 1);

  const nx00 = n000 + (n100 - n000) * ux;
  const nx10 = n010 + (n110 - n010) * ux;
  const nx01 = n001 + (n101 - n001) * ux;
  const nx11 = n011 + (n111 - n011) * ux;

  const nxy0 = nx00 + (nx10 - nx00) * uy;
  const nxy1 = nx01 + (nx11 - nx01) * uy;

  return nxy0 + (nxy1 - nxy0) * uz;
}

function fbm3(x: number, y: number, z: number): number {
  let value = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < 4; i++) {
    value += amp * noise3(x * freq, y * freq, z * freq);
    freq *= 2.04;
    amp *= 0.5;
  }
  return value;
}

/**
 * Generates paired procedural ivory marble color (#EDE8DC + fine grey veining)
 * and grayscale bump textures mapped seamlessly in 3D spherical space.
 */
export function createMarbleTextures(): {
  colorMap: THREE.DataTexture;
  bumpMap: THREE.DataTexture;
} {
  const width = 1024;
  const height = 512;
  const colorData = new Uint8Array(width * height * 4);
  const bumpData = new Uint8Array(width * height * 4);

  // Base #EDE8DC (237, 232, 220), refined soft grey veining (#B6B0A4)
  for (let y = 0; y < height; y++) {
    const v = y / (height - 1);
    const phi = v * Math.PI;
    const sinPhi = Math.sin(phi);
    const cosPhi = Math.cos(phi);

    for (let x = 0; x < width; x++) {
      const u = x / width;
      const theta = u * Math.PI * 2;
      const sx = sinPhi * Math.cos(theta);
      const sy = cosPhi;
      const sz = sinPhi * Math.sin(theta);

      const warp = fbm3(sx * 2.1 + 3.1, sy * 2.1 - 1.4, sz * 2.1 + 0.8);
      const secondary = fbm3(sx * 4.5 - 2.2, sy * 4.5 + 1.9, sz * 4.5);

      const ribbon = Math.abs(Math.sin((sy * 2.6 + sx * 1.4 + warp * 3.2) * Math.PI));
      const fineVein = Math.pow(Math.max(0, 1 - ribbon * 2.5), 2.2);
      const broadShade = (secondary - 0.5) * 0.12;

      const mixAmt = Math.min(0.45, fineVein * 0.42 + Math.max(0, broadShade));
      const r = Math.round(237 - mixAmt * 52);
      const g = Math.round(232 - mixAmt * 53);
      const b = Math.round(220 - mixAmt * 50);

      const idx = (y * width + x) * 4;
      colorData[idx] = r;
      colorData[idx + 1] = g;
      colorData[idx + 2] = b;
      colorData[idx + 3] = 255;

      const bumpVal = Math.round(128 - fineVein * 32 + broadShade * 28);
      bumpData[idx] = bumpVal;
      bumpData[idx + 1] = bumpVal;
      bumpData[idx + 2] = bumpVal;
      bumpData[idx + 3] = 255;
    }
  }

  const colorMap = new THREE.DataTexture(colorData, width, height, THREE.RGBAFormat);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.wrapS = THREE.RepeatWrapping;
  colorMap.wrapT = THREE.ClampToEdgeWrapping;
  colorMap.minFilter = THREE.LinearMipmapLinearFilter;
  colorMap.magFilter = THREE.LinearFilter;
  colorMap.generateMipmaps = true;
  colorMap.needsUpdate = true;

  const bumpMap = new THREE.DataTexture(bumpData, width, height, THREE.RGBAFormat);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.ClampToEdgeWrapping;
  bumpMap.minFilter = THREE.LinearMipmapLinearFilter;
  bumpMap.magFilter = THREE.LinearFilter;
  bumpMap.generateMipmaps = true;
  bumpMap.needsUpdate = true;

  return { colorMap, bumpMap };
}

/**
 * Extracts unique geodesic edges and vertices from an IcosahedronGeometry(1, detail)
 * so thin lattice lines never overlap doubly and vertex points sit cleanly on nodes.
 */
export function createIcosahedronLatticeBuffers(radius = 1.002, detail = 3): {
  lineGeometry: THREE.BufferGeometry;
  pointsGeometry: THREE.BufferGeometry;
} {
  const raw = new THREE.IcosahedronGeometry(radius, detail);
  const pos = raw.getAttribute("position");

  const vertexMap = new Map<string, number>();
  const uniqueVerts: number[] = [];
  const edgeSet = new Set<string>();
  const linePositions: number[] = [];

  const getVertexIndex = (vx: number, vy: number, vz: number) => {
    const key = `${vx.toFixed(4)},${vy.toFixed(4)},${vz.toFixed(4)}`;
    const existing = vertexMap.get(key);
    if (existing !== undefined) return existing;
    const idx = uniqueVerts.length / 3;
    vertexMap.set(key, idx);
    uniqueVerts.push(vx, vy, vz);
    return idx;
  };

  const addEdge = (aIdx: number, bIdx: number) => {
    const min = Math.min(aIdx, bIdx);
    const max = Math.max(aIdx, bIdx);
    const edgeKey = `${min}_${max}`;
    if (edgeSet.has(edgeKey)) return;
    edgeSet.add(edgeKey);
    linePositions.push(
      uniqueVerts[min * 3],
      uniqueVerts[min * 3 + 1],
      uniqueVerts[min * 3 + 2],
      uniqueVerts[max * 3],
      uniqueVerts[max * 3 + 1],
      uniqueVerts[max * 3 + 2]
    );
  };

  for (let i = 0; i < pos.count; i += 3) {
    const i0 = getVertexIndex(pos.getX(i), pos.getY(i), pos.getZ(i));
    const i1 = getVertexIndex(pos.getX(i + 1), pos.getY(i + 1), pos.getZ(i + 1));
    const i2 = getVertexIndex(pos.getX(i + 2), pos.getY(i + 2), pos.getZ(i + 2));
    addEdge(i0, i1);
    addEdge(i1, i2);
    addEdge(i2, i0);
  }

  raw.dispose();

  const lineGeometry = new THREE.BufferGeometry();
  lineGeometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(linePositions, 3)
  );

  const pointsGeometry = new THREE.BufferGeometry();
  pointsGeometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(uniqueVerts, 3)
  );

  return { lineGeometry, pointsGeometry };
}

/**
 * Compact particle stream along the 15-degree fracture seam drifting from the marble side
 * onto the lattice half. Kept minimal so Volt stays <= 2% of viewport area.
 */
export function createSeamDriftGeometry(count = 160): THREE.BufferGeometry {
  const rand = createSeededRandom(4091);
  const positions = new Float32Array(count * 3);
  const seeds = new Float32Array(count * 3);

  const tilt = THREE.MathUtils.degToRad(15);
  const nx = Math.cos(tilt);
  const ny = Math.sin(tilt);
  // Two orthonormal tangent basis vectors in the 15-deg plane
  const tx = -Math.sin(tilt);
  const ty = Math.cos(tilt);

  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + (rand() - 0.5) * 0.14;
    const ca = Math.cos(angle);
    const sa = Math.sin(angle);
    const px = tx * ca;
    const py = ty * ca;
    const pz = sa;

    // Store sphere unit direction with small tangential jitter in plane
    const jitterAlongNormal = (rand() - 0.5) * 0.05;
    positions[i * 3] = px + nx * jitterAlongNormal;
    positions[i * 3 + 1] = py + ny * jitterAlongNormal;
    positions[i * 3 + 2] = pz;

    seeds[i * 3] = rand();
    seeds[i * 3 + 1] = rand();
    seeds[i * 3 + 2] = rand();
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geo.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 3));
  return geo;
}

/**
 * Background ambient particle field capped strictly <= 1500 points (960 points).
 */
export function createBackgroundParticleField(count = 960): THREE.BufferGeometry {
  const rand = createSeededRandom(9817);
  const safeCount = Math.min(1500, count);
  const positions = new Float32Array(safeCount * 3);
  const alphas = new Float32Array(safeCount);

  for (let i = 0; i < safeCount; i++) {
    positions[i * 3] = (rand() - 0.5) * 8.4;
    positions[i * 3 + 1] = (rand() - 0.5) * 5.8;
    positions[i * 3 + 2] = -0.8 - rand() * 3.0;
    alphas[i] = 0.18 + rand() * 0.24;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geo.setAttribute("aAlpha", new THREE.BufferAttribute(alphas, 1));
  return geo;
}

// 15-degree split plane normal constant shared across GLSL shaders:
// cos(15 deg) = 0.9659258, sin(15 deg) = 0.2588190
const SPLIT_GLSL = /* glsl */ `
  float splitField(vec3 p) {
    float planeDist = p.x * 0.9659258 + p.y * 0.2588190;
    float crack = sin(p.x * 8.5 + p.y * 5.5) * sin(p.z * 7.0 + p.y * 4.5) * 0.015;
    return planeDist + crack;
  }
`;

export function createMarblePhysicalMaterial(
  colorMap: THREE.DataTexture,
  bumpMap: THREE.DataTexture,
  dissolveUniform: { value: number }
): THREE.MeshPhysicalMaterial {
  const material = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color("#EDE8DC"),
    map: colorMap,
    bumpMap,
    bumpScale: 0.012,
    roughness: 0.3,
    metalness: 0.02,
    clearcoat: 0.5,
    clearcoatRoughness: 0.18,
    side: THREE.DoubleSide,
  });

  material.customProgramCacheKey = () => "youvo-orbit-marble-v2";
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uDissolve = dissolveUniform;

    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        /* glsl */ `#include <common>
varying vec3 vOrbitLocalPos;`
      )
      .replace(
        "#include <begin_vertex>",
        /* glsl */ `#include <begin_vertex>
vOrbitLocalPos = position;`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        /* glsl */ `#include <common>
uniform float uDissolve;
varying vec3 vOrbitLocalPos;
${SPLIT_GLSL}`
      )
      .replace(
        "#include <clipping_planes_fragment>",
        /* glsl */ `#include <clipping_planes_fragment>
float orbitThreshold = mix(0.0, -1.18, uDissolve);
float orbitField = splitField(normalize(vOrbitLocalPos));
float orbitSeamDist = orbitField - orbitThreshold;
if (orbitSeamDist > 0.0) discard;`
      )
      .replace(
        "#include <map_fragment>",
        /* glsl */ `#include <map_fragment>
if (!gl_FrontFacing) {
  diffuseColor.rgb *= 0.16;
}`
      )
      .replace(
        "#include <emissivemap_fragment>",
        /* glsl */ `#include <emissivemap_fragment>
float seamGlowBand = gl_FrontFacing ? (1.0 - smoothstep(0.0, 0.026, -orbitSeamDist)) : 0.0;
totalEmissiveRadiance += vec3(0.831, 1.0, 0.247) * seamGlowBand * 1.15;`
      );
  };

  return material;
}

export function createLatticeLineMaterial(dissolveUniform: {
  value: number;
}): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uDissolve: dissolveUniform,
    },
    transparent: true,
    depthWrite: false,
    vertexShader: /* glsl */ `
      varying vec3 vLocalPos;
      void main() {
        vLocalPos = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uDissolve;
      varying vec3 vLocalPos;
      ${SPLIT_GLSL}
      void main() {
        float threshold = mix(0.0, -1.18, uDissolve);
        float field = splitField(normalize(vLocalPos));
        float dist = field - threshold;
        if (dist < -0.025) discard;

        vec3 ivory = vec3(0.953, 0.937, 0.902);
        vec3 volt = vec3(0.831, 1.0, 0.247);
        float seamHighlight = (1.0 - smoothstep(0.0, 0.04, abs(dist))) * (1.0 - smoothstep(0.92, 1.0, uDissolve));
        vec3 color = mix(ivory, volt, seamHighlight * 0.55);
        gl_FragColor = vec4(color, 0.40);
      }
    `,
  });
}

export function createLatticePointsMaterial(
  dissolveUniform: { value: number },
  pixelRatio: number
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uDissolve: dissolveUniform,
      uPixelRatio: { value: pixelRatio },
    },
    transparent: true,
    depthWrite: false,
    vertexShader: /* glsl */ `
      uniform float uPixelRatio;
      varying vec3 vLocalPos;
      void main() {
        vLocalPos = position;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = clamp((19.0 * uPixelRatio) / max(-mv.z, 1.0), 1.8, 4.2);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uDissolve;
      varying vec3 vLocalPos;
      ${SPLIT_GLSL}
      void main() {
        float threshold = mix(0.0, -1.18, uDissolve);
        float field = splitField(normalize(vLocalPos));
        float dist = field - threshold;
        if (dist < -0.025) discard;

        vec2 c = gl_PointCoord - 0.5;
        float d = length(c);
        if (d > 0.5) discard;

        float soft = smoothstep(0.5, 0.15, d);
        vec3 ivory = vec3(0.953, 0.937, 0.902);
        vec3 volt = vec3(0.831, 1.0, 0.247);
        float seamHighlight = (1.0 - smoothstep(0.0, 0.05, abs(dist))) * (1.0 - smoothstep(0.92, 1.0, uDissolve));
        vec3 color = mix(ivory, volt, seamHighlight * 0.72);
        gl_FragColor = vec4(color, soft * 0.58);
      }
    `,
  });
}

export function createSeamDriftMaterial(
  dissolveUniform: { value: number },
  timeUniform: { value: number },
  pixelRatio: number
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uDissolve: dissolveUniform,
      uTime: timeUniform,
      uPixelRatio: { value: pixelRatio },
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      attribute vec3 aSeed;
      uniform float uDissolve;
      uniform float uTime;
      uniform float uPixelRatio;
      varying float vAlpha;

      void main() {
        float life = fract(aSeed.x + uTime * (0.22 + aSeed.y * 0.18));
        float threshold = mix(0.0, -1.18, uDissolve);
        vec3 planeNormal = vec3(0.9659258, 0.2588190, 0.0);

        // Anchor each particle on the sphere cross-section slice at current threshold
        float sliceRadius = sqrt(max(0.02, 1.0 - clamp(threshold, -0.98, 0.98) * threshold));
        vec3 baseOnSlice = normalize(position - planeNormal * dot(position, planeNormal)) * sliceRadius;
        vec3 startPos = baseOnSlice + planeNormal * threshold;

        // Drift across into the lattice side and fade smoothly
        float driftDist = life * (0.14 + aSeed.z * 0.22);
        vec3 pos = startPos + planeNormal * driftDist + normalize(startPos) * (life * 0.05);
        pos.y += sin(uTime * 1.4 + aSeed.y * 6.283) * 0.02 * life;

        vec4 mv = modelViewMatrix * vec4(pos, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = clamp((16.0 * uPixelRatio) / max(-mv.z, 1.0), 1.5, 4.0);

        float hideAtFullDissolve = 1.0 - smoothstep(0.88, 1.0, uDissolve);
        vAlpha = sin(life * 3.14159265) * 0.85 * hideAtFullDissolve;
      }
    `,
    fragmentShader: /* glsl */ `
      varying float vAlpha;
      void main() {
        if (vAlpha <= 0.01) discard;
        float d = length(gl_PointCoord - 0.5);
        if (d > 0.5) discard;
        float soft = smoothstep(0.5, 0.12, d);
        gl_FragColor = vec4(0.831, 1.0, 0.247, soft * vAlpha);
      }
    `,
  });
}

export function createBackgroundParticleMaterial(pixelRatio: number): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uPixelRatio: { value: pixelRatio },
    },
    transparent: true,
    depthWrite: false,
    vertexShader: /* glsl */ `
      attribute float aAlpha;
      uniform float uPixelRatio;
      varying float vAlpha;
      void main() {
        vAlpha = aAlpha;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = clamp((14.0 * uPixelRatio) / max(-mv.z, 1.0), 1.2, 2.8);
      }
    `,
    fragmentShader: /* glsl */ `
      varying float vAlpha;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        if (d > 0.5) discard;
        float soft = smoothstep(0.5, 0.15, d);
        gl_FragColor = vec4(0.953, 0.937, 0.902, soft * vAlpha);
      }
    `,
  });
}
