import * as THREE from "three";

/**
 * Deterministic PRNG so procedural textures, particles, and network topology
 * never use Math.random during render or cause visual flicker across builds.
 */
export function createSeededRandom(seed: number) {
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
  const width = 512;
  const height = 256;
  const colorData = new Uint8Array(width * height * 4);
  const bumpData = new Uint8Array(width * height * 4);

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

      const ribbon = Math.abs(
        Math.sin((sy * 2.6 + sx * 1.4 + warp * 3.2) * Math.PI)
      );
      const fineVein = Math.pow(Math.max(0, 1 - ribbon * 2.5), 2.2);
      const broadShade = (secondary - 0.5) * 0.12;

      const mixAmt = Math.min(0.46, fineVein * 0.44 + Math.max(0, broadShade));
      const r = Math.round(237 - mixAmt * 54);
      const g = Math.round(232 - mixAmt * 55);
      const b = Math.round(220 - mixAmt * 52);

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

  const colorMap = new THREE.DataTexture(
    colorData,
    width,
    height,
    THREE.RGBAFormat
  );
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.wrapS = THREE.RepeatWrapping;
  colorMap.wrapT = THREE.ClampToEdgeWrapping;
  colorMap.minFilter = THREE.LinearMipmapLinearFilter;
  colorMap.magFilter = THREE.LinearFilter;
  colorMap.generateMipmaps = true;
  colorMap.needsUpdate = true;

  const bumpMap = new THREE.DataTexture(
    bumpData,
    width,
    height,
    THREE.RGBAFormat
  );
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.ClampToEdgeWrapping;
  bumpMap.minFilter = THREE.LinearMipmapLinearFilter;
  bumpMap.magFilter = THREE.LinearFilter;
  bumpMap.generateMipmaps = true;
  bumpMap.needsUpdate = true;

  return { colorMap, bumpMap };
}

/**
 * Generates a self-contained soft studio environment cubemap via PMREMGenerator.
 * Zero remote HDR downloads; disposes temporary studio scene geometries/materials immediately.
 */
export function createSoftStudioEnvMap(gl: THREE.WebGLRenderer): {
  texture: THREE.Texture;
  dispose: () => void;
} {
  const pmrem = new THREE.PMREMGenerator(gl);
  pmrem.compileEquirectangularShader();

  const studioScene = new THREE.Scene();
  studioScene.background = new THREE.Color("#141417");

  const keyGeo = new THREE.PlaneGeometry(8, 8);
  const keyMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color("#FFFDF8").multiplyScalar(1.8),
    side: THREE.DoubleSide,
  });
  const keyLight = new THREE.Mesh(keyGeo, keyMat);
  keyLight.position.set(-5, 4.5, 5);
  keyLight.lookAt(0, 0, 0);

  const rimGeo = new THREE.PlaneGeometry(7, 7);
  const rimMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color("#E8E2D4").multiplyScalar(1.2),
    side: THREE.DoubleSide,
  });
  const rimLight = new THREE.Mesh(rimGeo, rimMat);
  rimLight.position.set(5.5, 2.5, -5);
  rimLight.lookAt(0, 0, 0);

  const floorGeo = new THREE.PlaneGeometry(14, 14);
  const floorMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color("#0B0B0C"),
    side: THREE.DoubleSide,
  });
  const floorBounce = new THREE.Mesh(floorGeo, floorMat);
  floorBounce.position.set(0, -5, 0);
  floorBounce.rotation.x = -Math.PI / 2;

  studioScene.add(keyLight, rimLight, floorBounce);

  const renderTarget = pmrem.fromScene(studioScene, 0.04);

  keyGeo.dispose();
  keyMat.dispose();
  rimGeo.dispose();
  rimMat.dispose();
  floorGeo.dispose();
  floorMat.dispose();
  studioScene.clear();
  pmrem.dispose();

  return {
    texture: renderTarget.texture,
    dispose: () => renderTarget.dispose(),
  };
}

/**
 * Soft radial shadow disc placed beneath the core on ivory backgrounds
 * so the ivory marble sphere keeps depth and never washes out into #ECE6DA.
 */
export function createMarbleShadowTexture(): THREE.DataTexture {
  const size = 128;
  const data = new Uint8Array(size * size * 4);
  const half = (size - 1) / 2;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const nx = (x - half) / half;
      const ny = (y - half) / half;
      const d = Math.min(1, Math.sqrt(nx * nx + ny * ny));
      const alpha = Math.pow(1 - d, 2.2) * 0.24;
      const idx = (y * size + x) * 4;
      data[idx] = 11;
      data[idx + 1] = 11;
      data[idx + 2] = 12;
      data[idx + 3] = Math.round(alpha * 255);
    }
  }

  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Glossy ivory marble material (#EDE8DC, roughness 0.3, clearcoat 0.6, fine grey veining)
 * for the Neural Core sphere (radius 0.5). Preserves soft lower-hemisphere shadow on ivory.
 */
export function createNeuralCoreMarbleMaterial(
  colorMap: THREE.DataTexture,
  bumpMap: THREE.DataTexture,
  themeUniform: { value: number }
): THREE.MeshPhysicalMaterial {
  const material = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color("#EDE8DC"),
    map: colorMap,
    bumpMap,
    bumpScale: 0.014,
    roughness: 0.3,
    metalness: 0.02,
    clearcoat: 0.6,
    clearcoatRoughness: 0.16,
    envMapIntensity: 0.85,
    transparent: true,
  });

  material.customProgramCacheKey = () => "youvo-neural-core-marble-v1";
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTheme = themeUniform;
    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        `#include <common>\nvarying vec3 vNeuralLocalPos;`
      )
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>\nvNeuralLocalPos = position;`
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>\nuniform float uTheme;\nvarying vec3 vNeuralLocalPos;`
      )
      .replace(
        "#include <map_fragment>",
        `#include <map_fragment>\nif (uTheme > 0.5) {\n  float lowerShade = smoothstep(0.35, -0.95, normalize(vNeuralLocalPos).y);\n  diffuseColor.rgb *= mix(1.0, 0.78, lowerShade);\n}`
      );
  };

  return material;
}

export interface NeuralCoreGraphData {
  nodeCount: number;
  nodeDirs: Float32Array;
  nodeBaseRadii: Float32Array;
  nodeSizes: Float32Array;
  nodeShells: Uint8Array;
  interEdges: Array<[number, number]>;
  radialNodeIndices: number[];
  adjacency: number[][];
  edgesGeometry: THREE.BufferGeometry;
  edgePositions: Float32Array;
  edgeAlphas: Float32Array;
}

export const NEURAL_CORE_NODE_COUNT = 200;
export const NEURAL_CORE_PULSE_COUNT = 24;
export const NEURAL_PULSE_TRAIL_STEPS = 5;

/**
 * Generates the 3-shell Fibonacci Neural Core graph:
 * - 200 nodes across shells r=0.85 (40), r=1.10 (70), r=1.35 (90) with ±0.04 jitter (outer <= 1.35)
 * - Up to 3 nearest neighbors per node (same/adjacent shell, max edge length 0.5)
 * - 20 radial links from inner shell (r=0.85) to core surface (r=0.50)
 */
export function createNeuralCoreGraph(): NeuralCoreGraphData {
  const rand = createSeededRandom(202612);
  const shells = [
    { radius: 0.85, count: 40, offset: 0 },
    { radius: 1.1, count: 70, offset: 17 },
    { radius: 1.35, count: 90, offset: 43 },
  ] as const;

  const nodeCount = NEURAL_CORE_NODE_COUNT;
  const nodeDirs = new Float32Array(nodeCount * 3);
  const nodeBaseRadii = new Float32Array(nodeCount);
  const nodeSizes = new Float32Array(nodeCount);
  const nodeShells = new Uint8Array(nodeCount);
  const rawPts: Array<[number, number, number]> = [];

  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  let idx = 0;

  for (let s = 0; s < shells.length; s++) {
    const { radius, count, offset } = shells[s];
    for (let k = 0; k < count; k++) {
      const y = 1 - ((k + 0.5) / count) * 2;
      const radAtY = Math.sqrt(Math.max(0, 1 - y * y));
      const phi = (k + offset) * goldenAngle;

      let x = Math.cos(phi) * radAtY * radius + (rand() * 2 - 1) * 0.04;
      let py = y * radius + (rand() * 2 - 1) * 0.04;
      let z = Math.sin(phi) * radAtY * radius + (rand() * 2 - 1) * 0.04;

      let len = Math.hypot(x, py, z);
      // Keep outer shell strictly <= 1.35 so it sits cleanly inside the 1.70 ring
      if (s === 2 && len > 1.35) {
        const clampScale = 1.35 / len;
        x *= clampScale;
        py *= clampScale;
        z *= clampScale;
        len = 1.35;
      }

      rawPts.push([x, py, z]);
      nodeDirs[idx * 3] = x / len;
      nodeDirs[idx * 3 + 1] = py / len;
      nodeDirs[idx * 3 + 2] = z / len;
      nodeBaseRadii[idx] = len;
      nodeSizes[idx] = 0.02 + rand() * 0.01;
      nodeShells[idx] = s;
      idx++;
    }
  }

  const edgeSet = new Set<string>();
  const interEdges: Array<[number, number]> = [];
  const adjacency: number[][] = Array.from({ length: nodeCount }, () => []);

  for (let i = 0; i < nodeCount; i++) {
    const candidates: Array<[number, number]> = [];
    for (let j = 0; j < nodeCount; j++) {
      if (i === j || Math.abs(nodeShells[i] - nodeShells[j]) > 1) continue;
      const d = Math.hypot(
        rawPts[i][0] - rawPts[j][0],
        rawPts[i][1] - rawPts[j][1],
        rawPts[i][2] - rawPts[j][2]
      );
      if (d <= 0.5) {
        candidates.push([d, j]);
      }
    }
    candidates.sort((a, b) => a[0] - b[0]);

    const limit = Math.min(3, candidates.length);
    for (let k = 0; k < limit; k++) {
      const j = candidates[k][1];
      const min = Math.min(i, j);
      const max = Math.max(i, j);
      const key = `${min}_${max}`;
      if (!edgeSet.has(key)) {
        edgeSet.add(key);
        interEdges.push([min, max]);
        adjacency[min].push(max);
        adjacency[max].push(min);
      }
    }
  }

  // ~20 radial links from inner shell (40 nodes, indices 0..39) to core surface (r=0.50)
  const radialNodeIndices: number[] = [];
  for (let i = 0; i < 40; i += 2) {
    radialNodeIndices.push(i);
  }

  const totalEdges = interEdges.length + radialNodeIndices.length;
  const edgePositions = new Float32Array(totalEdges * 2 * 3);
  const edgeAlphas = new Float32Array(totalEdges * 2);

  // Initialize starting positions & alpha
  for (let e = 0; e < interEdges.length; e++) {
    const [a, b] = interEdges[e];
    const vBase = e * 6;
    edgePositions[vBase] = rawPts[a][0];
    edgePositions[vBase + 1] = rawPts[a][1];
    edgePositions[vBase + 2] = rawPts[a][2];
    edgePositions[vBase + 3] = rawPts[b][0];
    edgePositions[vBase + 4] = rawPts[b][1];
    edgePositions[vBase + 5] = rawPts[b][2];
    edgeAlphas[e * 2] = 0.3;
    edgeAlphas[e * 2 + 1] = 0.3;
  }

  for (let r = 0; r < radialNodeIndices.length; r++) {
    const nIdx = radialNodeIndices[r];
    const eIdx = interEdges.length + r;
    const vBase = eIdx * 6;
    edgePositions[vBase] = nodeDirs[nIdx * 3] * 0.5;
    edgePositions[vBase + 1] = nodeDirs[nIdx * 3 + 1] * 0.5;
    edgePositions[vBase + 2] = nodeDirs[nIdx * 3 + 2] * 0.5;
    edgePositions[vBase + 3] = rawPts[nIdx][0];
    edgePositions[vBase + 4] = rawPts[nIdx][1];
    edgePositions[vBase + 5] = rawPts[nIdx][2];
    edgeAlphas[eIdx * 2] = 0.3;
    edgeAlphas[eIdx * 2 + 1] = 0.3;
  }

  const edgesGeometry = new THREE.BufferGeometry();
  const posAttr = new THREE.BufferAttribute(edgePositions, 3);
  posAttr.setUsage(THREE.DynamicDrawUsage);
  const alphaAttr = new THREE.BufferAttribute(edgeAlphas, 1);
  alphaAttr.setUsage(THREE.DynamicDrawUsage);
  edgesGeometry.setAttribute("position", posAttr);
  edgesGeometry.setAttribute("aAlpha", alphaAttr);

  return {
    nodeCount,
    nodeDirs,
    nodeBaseRadii,
    nodeSizes,
    nodeShells,
    interEdges,
    radialNodeIndices,
    adjacency,
    edgesGeometry,
    edgePositions,
    edgeAlphas,
  };
}

/**
 * 1px LineSegments shader for Neural Core edges:
 * - Dark theme: Ivory (#F3EFE6) at 30% base (brightening to 70% on pointer proximity)
 * - Light theme (ivory): Ink (#0B0B0C) at 40% base (brightening to 70% on proximity, never Volt)
 */
export function createNeuralEdgesMaterial(
  themeUniform: { value: number },
  opacityUniform: { value: number }
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTheme: themeUniform,
      uOpacity: opacityUniform,
    },
    transparent: true,
    depthWrite: false,
    vertexShader: /* glsl */ `
      attribute float aAlpha;
      varying float vAlpha;
      void main() {
        vAlpha = aAlpha;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTheme;
      uniform float uOpacity;
      varying float vAlpha;
      void main() {
        if (vAlpha <= 0.004) discard;
        vec3 ivory = vec3(0.953, 0.937, 0.902);
        vec3 ink = vec3(0.043, 0.043, 0.047);
        vec3 color = mix(ivory, ink, uTheme);
        gl_FragColor = vec4(color, vAlpha * uOpacity);
      }
    `,
  });
}

export function createNeuralPulsesBuffers(): {
  geometry: THREE.BufferGeometry;
  positions: Float32Array;
  alphas: Float32Array;
  sizes: Float32Array;
} {
  const totalPoints = NEURAL_CORE_PULSE_COUNT * NEURAL_PULSE_TRAIL_STEPS;
  const positions = new Float32Array(totalPoints * 3);
  const alphas = new Float32Array(totalPoints);
  const sizes = new Float32Array(totalPoints);

  const geometry = new THREE.BufferGeometry();
  const posAttr = new THREE.BufferAttribute(positions, 3);
  posAttr.setUsage(THREE.DynamicDrawUsage);
  const alphaAttr = new THREE.BufferAttribute(alphas, 1);
  alphaAttr.setUsage(THREE.DynamicDrawUsage);
  const sizeAttr = new THREE.BufferAttribute(sizes, 1);
  sizeAttr.setUsage(THREE.DynamicDrawUsage);

  geometry.setAttribute("position", posAttr);
  geometry.setAttribute("aAlpha", alphaAttr);
  geometry.setAttribute("aSize", sizeAttr);

  return { geometry, positions, alphas, sizes };
}

/**
 * Single-draw-call Points material for 24 Volt pulses + fading dot trails.
 * Renders circular filled Volt dots (#D4FF3F) with crisp edges on ivory.
 */
export function createNeuralPulsesMaterial(
  themeUniform: { value: number },
  opacityUniform: { value: number },
  pixelRatio: number
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTheme: themeUniform,
      uOpacity: opacityUniform,
      uPixelRatio: { value: pixelRatio },
    },
    transparent: true,
    depthWrite: false,
    vertexShader: /* glsl */ `
      attribute float aAlpha;
      attribute float aSize;
      uniform float uPixelRatio;
      varying float vAlpha;
      void main() {
        vAlpha = aAlpha;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mv;
        float basePx = (34.0 * aSize * uPixelRatio) / max(-mv.z, 1.0);
        gl_PointSize = clamp(basePx, 2.2 * uPixelRatio * aSize, 8.5 * uPixelRatio * aSize);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTheme;
      uniform float uOpacity;
      varying float vAlpha;
      void main() {
        if (vAlpha <= 0.01) discard;
        float d = length(gl_PointCoord - 0.5);
        if (d > 0.5) discard;
        // Crisp circular filled Volt dot (slightly firmer edge on ivory)
        float soft = mix(smoothstep(0.5, 0.14, d), smoothstep(0.5, 0.34, d), uTheme);
        vec3 volt = vec3(0.831, 1.0, 0.247);
        vec3 ink = vec3(0.043, 0.043, 0.047);
        float rim = smoothstep(0.36, 0.48, d) * uTheme * 0.45;
        vec3 color = mix(volt, ink, rim);
        gl_FragColor = vec4(color, soft * vAlpha * uOpacity);
      }
    `,
  });
}

/**
 * Background ambient star/particle field (kept identical to original scene, 500 points).
 */
export function createBackgroundParticleField(
  count = 500
): THREE.BufferGeometry {
  const rand = createSeededRandom(9817);
  const safeCount = Math.min(500, count);
  const positions = new Float32Array(safeCount * 3);
  const alphas = new Float32Array(safeCount);

  for (let i = 0; i < safeCount; i++) {
    positions[i * 3] = (rand() - 0.5) * 7.6;
    positions[i * 3 + 1] = (rand() - 0.5) * 5.2;
    positions[i * 3 + 2] = -0.8 - rand() * 2.8;
    alphas[i] = 0.16 + rand() * 0.22;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geo.setAttribute("aAlpha", new THREE.BufferAttribute(alphas, 1));
  return geo;
}

export function createBackgroundParticleMaterial(
  opacityUniform: { value: number },
  pixelRatio: number,
  themeUniform: { value: number } = { value: 0 }
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uOpacity: opacityUniform,
      uTheme: themeUniform,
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
        gl_PointSize = clamp((14.0 * uPixelRatio) / max(-mv.z, 1.0), 1.2 * uPixelRatio, 2.8 * uPixelRatio);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uOpacity;
      uniform float uTheme;
      varying float vAlpha;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        if (d > 0.5) discard;
        float soft = smoothstep(0.5, 0.15, d);
        vec3 ivory = vec3(0.953, 0.937, 0.902);
        vec3 ink = vec3(0.043, 0.043, 0.047);
        vec3 color = mix(ivory, ink, uTheme);
        gl_FragColor = vec4(color, soft * vAlpha * uOpacity);
      }
    `,
  });
}
