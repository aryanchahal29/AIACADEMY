"use client";

import { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  createBackgroundParticleField,
  createBackgroundParticleMaterial,
  createMarbleShadowTexture,
  createMarbleTextures,
} from "./orbitMaterials";
import { useSharedWebGL, type SharedAssets } from "./SharedWebGLRoot";
import type { OrbitProps } from "./Orbit";

const SATELLITE_ANGLES = [
  (150 * Math.PI) / 180,
  (25 * Math.PI) / 180,
  (210 * Math.PI) / 180,
  (335 * Math.PI) / 180,
];

const RING_RADIUS = 1.7;
const MAX_PITCH_RAD = THREE.MathUtils.degToRad(20);

function createSeededRandom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const SPLIT_GLSL = /* glsl */ `
  float splitField(vec3 p) {
    float planeDist = p.x * 0.9659258 + p.y * 0.2588190;
    float crack = sin(p.x * 8.5 + p.y * 5.5) * sin(p.z * 7.0 + p.y * 4.5) * 0.015;
    return planeDist + crack;
  }
`;

function createLegacyLatticeBuffers(radius = 1.002, detail = 3) {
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

  const vertexCount = uniqueVerts.length / 3;
  const rand = createSeededRandom(31415);
  const scatter = new Float32Array(vertexCount * 3);
  for (let i = 0; i < vertexCount; i++) {
    const vx = uniqueVerts[i * 3];
    const vy = uniqueVerts[i * 3 + 1];
    const vz = uniqueVerts[i * 3 + 2];
    const rScale = 1.65 + rand() * 1.45;
    scatter[i * 3] = vx * rScale + (rand() - 0.5) * 0.9;
    scatter[i * 3 + 1] = vy * rScale + (rand() - 0.5) * 0.9;
    scatter[i * 3 + 2] = vz * rScale + (rand() - 0.5) * 0.9;
  }

  const lineGeometry = new THREE.BufferGeometry();
  lineGeometry.setAttribute("position", new THREE.Float32BufferAttribute(linePositions, 3));

  const pointsGeometry = new THREE.BufferGeometry();
  pointsGeometry.setAttribute("position", new THREE.Float32BufferAttribute(uniqueVerts, 3));
  pointsGeometry.setAttribute("aScatter", new THREE.BufferAttribute(scatter, 3));

  return { lineGeometry, pointsGeometry };
}

function createSeamDriftGeometry(count = 140): THREE.BufferGeometry {
  const rand = createSeededRandom(4091);
  const positions = new Float32Array(count * 3);
  const seeds = new Float32Array(count * 3);
  const tilt = THREE.MathUtils.degToRad(15);
  const nx = Math.cos(tilt);
  const ny = Math.sin(tilt);
  const tx = -Math.sin(tilt);
  const ty = Math.cos(tilt);

  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + (rand() - 0.5) * 0.14;
    const ca = Math.cos(angle);
    const sa = Math.sin(angle);
    const jitter = (rand() - 0.5) * 0.05;
    positions[i * 3] = tx * ca + nx * jitter;
    positions[i * 3 + 1] = ty * ca + ny * jitter;
    positions[i * 3 + 2] = sa;
    seeds[i * 3] = rand();
    seeds[i * 3 + 1] = rand();
    seeds[i * 3 + 2] = rand();
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geo.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 3));
  return geo;
}

function createAssembleParticlesGeometry(count = 220): THREE.BufferGeometry {
  const rand = createSeededRandom(7331);
  const positions = new Float32Array(count * 3);
  const scatter = new Float32Array(count * 3);
  const seeds = new Float32Array(count * 2);

  for (let i = 0; i < count; i++) {
    const y = 1 - (i / Math.max(1, count - 1)) * 2;
    const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = i * 2.399963229728653;
    const tx = Math.cos(theta) * radiusAtY * 1.005;
    const ty = y * 1.005;
    const tz = Math.sin(theta) * radiusAtY * 1.005;

    positions[i * 3] = tx;
    positions[i * 3 + 1] = ty;
    positions[i * 3 + 2] = tz;

    const spread = 1.9 + rand() * 1.8;
    scatter[i * 3] = tx * spread + (rand() - 0.5) * 1.25;
    scatter[i * 3 + 1] = ty * spread + (rand() - 0.5) * 1.15;
    scatter[i * 3 + 2] = tz * spread + (rand() - 0.5) * 1.25;
    seeds[i * 2] = rand();
    seeds[i * 2 + 1] = rand();
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geo.setAttribute("aScatter", new THREE.BufferAttribute(scatter, 3));
  geo.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 2));
  return geo;
}

function createLegacyMarbleMaterial(
  colorMap: THREE.DataTexture,
  bumpMap: THREE.DataTexture,
  dissolveUniform: { value: number },
  themeUniform: { value: number }
): THREE.MeshPhysicalMaterial {
  const material = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color("#EDE8DC"),
    map: colorMap,
    bumpMap,
    bumpScale: 0.014,
    roughness: 0.3,
    metalness: 0.02,
    clearcoat: 0.52,
    clearcoatRoughness: 0.18,
    envMapIntensity: 0.85,
    transparent: true,
    side: THREE.DoubleSide,
  });

  material.customProgramCacheKey = () => "youvo-orbit-legacy-marble-v1";
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uDissolve = dissolveUniform;
    shader.uniforms.uTheme = themeUniform;
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vOrbitLocalPos;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvOrbitLocalPos = position;");
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>\nuniform float uDissolve;\nuniform float uTheme;\nvarying vec3 vOrbitLocalPos;\n${SPLIT_GLSL}`
      )
      .replace(
        "#include <clipping_planes_fragment>",
        `#include <clipping_planes_fragment>\nfloat orbitThreshold = mix(0.0, -1.18, uDissolve);\nfloat orbitField = splitField(normalize(vOrbitLocalPos));\nfloat orbitSeamDist = orbitField - orbitThreshold;\nif (orbitSeamDist > 0.0) discard;`
      )
      .replace(
        "#include <map_fragment>",
        `#include <map_fragment>\nif (!gl_FrontFacing) {\n  diffuseColor.rgb *= 0.16;\n} else if (uTheme > 0.5) {\n  float lowerShade = smoothstep(0.35, -0.95, normalize(vOrbitLocalPos).y);\n  diffuseColor.rgb *= mix(1.0, 0.78, lowerShade);\n}`
      )
      .replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>\nfloat seamGlowBand = gl_FrontFacing ? (1.0 - smoothstep(0.0, 0.026, -orbitSeamDist)) : 0.0;\nfloat darkOnly = 1.0 - step(0.5, uTheme);\ntotalEmissiveRadiance += vec3(0.831, 1.0, 0.247) * seamGlowBand * 1.15 * darkOnly;`
      );
  };

  return material;
}

interface LegacyHandles {
  sceneGroup: THREE.Group;
  orbitRoot: THREE.Group;
  marbleMesh: THREE.Mesh;
  marbleMat: THREE.MeshPhysicalMaterial;
  shadowMesh: THREE.Mesh;
  shadowMat: THREE.MeshBasicMaterial;
  ringSpinGroup: THREE.Group;
  ringMat: THREE.MeshBasicMaterial;
  ringBaseOpacity: number;
  satMat: THREE.MeshBasicMaterial;
  satOutlineMat: THREE.MeshBasicMaterial;
  satelliteMeshes: THREE.Mesh[];
  localColorMap: THREE.DataTexture | null;
  localBumpMap: THREE.DataTexture | null;
  localShadowTex: THREE.DataTexture | null;
  dissolveUniform: { value: number };
  themeUniform: { value: number };
  assembleUniform: { value: number };
  opacityUniform: { value: number };
  timeUniform: { value: number };
}

/**
 * Archived half-marble / half-icosahedron Orbit centerpiece.
 * Kept isolated here so switching `heroModel` in `src/config/academy.ts` restores it without bloating Neural Core.
 */
export function OrbitLegacy({
  dissolve = 0,
  dissolveRef,
  theme = "dark",
  pointerRef,
  satellitePointsRef,
  showSatellites = true,
  showBackgroundParticles = false,
  seamParticleCount = 0,
  assembleOnEnter = false,
  assembleLatticeOnEnter = false,
  fadeOnMount = false,
  entered = true,
  autoRotateSpeed = 0.05,
  maxTiltDeg = 6,
  baseCameraZ = 6.2,
  aspectThreshold = 1.25,
  scale = 1,
  active = true,
}: OrbitProps) {
  const { assets } = useSharedWebGL();
  const prefersReducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const hostRef = useRef<THREE.Group | null>(null);
  const handlesRef = useRef<LegacyHandles | null>(null);
  const worldVecRef = useRef(new THREE.Vector3());
  const autoRotYRef = useRef(0);
  const assembleElapsedRef = useRef(
    !prefersReducedMotion && (assembleOnEnter || assembleLatticeOnEnter) ? 0 : 1
  );
  const fadeElapsedRef = useRef(
    !prefersReducedMotion && (fadeOnMount || assembleOnEnter || !entered) ? 0 : 1
  );

  const enteredRef = useRef(entered);
  const activeRef = useRef(active);
  const staticDissolveRef = useRef(dissolve);
  const themeRef = useRef(theme);
  const scaleRef = useRef(scale);
  const assetsRef = useRef<SharedAssets>(assets);
  const assembleOnEnterRef = useRef(assembleOnEnter);
  const assembleLatticeOnEnterRef = useRef(assembleLatticeOnEnter);

  useEffect(() => {
    enteredRef.current = entered;
  }, [entered]);

  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  useEffect(() => {
    staticDissolveRef.current = dissolve;
  }, [dissolve]);

  useEffect(() => {
    assembleOnEnterRef.current = assembleOnEnter;
  }, [assembleOnEnter]);

  useEffect(() => {
    assembleLatticeOnEnterRef.current = assembleLatticeOnEnter;
  }, [assembleLatticeOnEnter]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    const isLight = themeRef.current === "light";
    const initialDissolve = THREE.MathUtils.clamp(
      dissolveRef ? dissolveRef.current : staticDissolveRef.current,
      0,
      1
    );
    const initialFadeEase = 1 - Math.pow(1 - fadeElapsedRef.current, 3);
    const initialAssembleEase =
      assembleOnEnterRef.current || assembleLatticeOnEnterRef.current
        ? 1 - Math.pow(1 - assembleElapsedRef.current, 3)
        : 1;

    const dissolveUniform = { value: initialDissolve };
    const themeUniform = { value: isLight ? 1 : 0 };
    const assembleUniform = { value: initialAssembleEase };
    const opacityUniform = { value: initialFadeEase };
    const timeUniform = { value: 0 };

    const disposables: Array<{ dispose: () => void }> = [];

    const { lineGeometry, pointsGeometry } = createLegacyLatticeBuffers(1.002, 3);
    disposables.push(lineGeometry, pointsGeometry);

    const latticeLineMat = new THREE.ShaderMaterial({
      uniforms: {
        uDissolve: dissolveUniform,
        uTheme: themeUniform,
        uAssemble: assembleUniform,
        uOpacity: opacityUniform,
      },
      transparent: true,
      depthWrite: false,
      vertexShader: `varying vec3 vLocalPos; void main() { vLocalPos = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `
        uniform float uDissolve; uniform float uTheme; uniform float uAssemble; uniform float uOpacity;
        varying vec3 vLocalPos; ${SPLIT_GLSL}
        void main() {
          float threshold = mix(0.0, -1.18, uDissolve);
          float dist = splitField(normalize(vLocalPos)) - threshold;
          if (dist < -0.025) discard;
          vec3 ivory = vec3(0.953, 0.937, 0.902);
          vec3 ink = vec3(0.043, 0.043, 0.047);
          vec3 volt = vec3(0.831, 1.0, 0.247);
          float seamHighlight = (1.0 - smoothstep(0.0, 0.04, abs(dist))) * (1.0 - smoothstep(0.92, 1.0, uDissolve)) * (1.0 - uTheme);
          vec3 color = mix(mix(ivory, ink, uTheme), volt, seamHighlight * 0.6);
          gl_FragColor = vec4(color, mix(0.40, 0.50, uTheme) * smoothstep(0.18, 1.0, uAssemble) * uOpacity);
        }
      `,
    });

    const latticePtsMat = new THREE.ShaderMaterial({
      uniforms: {
        uDissolve: dissolveUniform,
        uTheme: themeUniform,
        uAssemble: assembleUniform,
        uOpacity: opacityUniform,
        uPixelRatio: { value: pixelRatio },
      },
      transparent: true,
      depthWrite: false,
      vertexShader: `
        attribute vec3 aScatter; uniform float uAssemble; uniform float uPixelRatio; varying vec3 vLocalPos;
        void main() {
          vLocalPos = position;
          vec4 mv = modelViewMatrix * vec4(mix(aScatter, position, clamp(uAssemble, 0.0, 1.0)), 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = clamp((19.0 * uPixelRatio) / max(-mv.z, 1.0), 1.8 * uPixelRatio, 4.4 * uPixelRatio);
        }
      `,
      fragmentShader: `
        uniform float uDissolve; uniform float uTheme; uniform float uOpacity;
        varying vec3 vLocalPos; ${SPLIT_GLSL}
        void main() {
          float threshold = mix(0.0, -1.18, uDissolve);
          float dist = splitField(normalize(vLocalPos)) - threshold;
          if (dist < -0.025) discard;
          float d = length(gl_PointCoord - 0.5);
          if (d > 0.5) discard;
          float soft = smoothstep(0.5, 0.14, d);
          vec3 ivory = vec3(0.953, 0.937, 0.902);
          vec3 ink = vec3(0.043, 0.043, 0.047);
          vec3 volt = vec3(0.831, 1.0, 0.247);
          float seamHighlight = (1.0 - smoothstep(0.0, 0.05, abs(dist))) * (1.0 - smoothstep(0.92, 1.0, uDissolve)) * (1.0 - uTheme);
          gl_FragColor = vec4(mix(mix(ivory, ink, uTheme), volt, seamHighlight * 0.72), soft * mix(0.58, 0.52, uTheme) * uOpacity);
        }
      `,
    });
    disposables.push(latticeLineMat, latticePtsMat);

    const ringBaseOpacity = isLight ? 0.5 : 0.3;
    const ringGeo = new THREE.TorusGeometry(RING_RADIUS, 0.0065, 12, 160);
    const ringMat = new THREE.MeshBasicMaterial({
      color: isLight ? "#0B0B0C" : "#F3EFE6",
      transparent: true,
      opacity: ringBaseOpacity * initialFadeEase,
    });
    const satGeo = new THREE.SphereGeometry(0.062, 16, 16);
    const satMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color("#D4FF3F"),
      toneMapped: false,
      transparent: true,
      opacity: initialFadeEase,
    });
    const satOutlineGeo = new THREE.SphereGeometry(0.074, 16, 16);
    const satOutlineMat = new THREE.MeshBasicMaterial({
      color: "#0B0B0C",
      transparent: true,
      opacity: 0.45 * initialFadeEase,
      visible: isLight,
      side: THREE.BackSide,
    });
    disposables.push(ringGeo, ringMat, satGeo, satMat, satOutlineGeo, satOutlineMat);

    const sceneGroup = new THREE.Group();
    sceneGroup.scale.setScalar(scaleRef.current);

    if (showBackgroundParticles) {
      const bgGeo = createBackgroundParticleField(500);
      const bgMat = createBackgroundParticleMaterial(opacityUniform, pixelRatio, themeUniform);
      disposables.push(bgGeo, bgMat);
      sceneGroup.add(new THREE.Points(bgGeo, bgMat));
    }

    const orbitRoot = new THREE.Group();
    orbitRoot.scale.setScalar(0.94 + 0.06 * initialFadeEase);

    const currentAssets = assetsRef.current;
    let colorMap = currentAssets.marbleColorMap;
    let bumpMap = currentAssets.marbleBumpMap;
    let localColorMap: THREE.DataTexture | null = null;
    let localBumpMap: THREE.DataTexture | null = null;
    if (!colorMap || !bumpMap) {
      const localTextures = createMarbleTextures();
      localColorMap = localTextures.colorMap;
      localBumpMap = localTextures.bumpMap;
      colorMap = localColorMap;
      bumpMap = localBumpMap;
    }

    const marbleGeo = new THREE.SphereGeometry(1, 72, 72);
    const marbleMat = createLegacyMarbleMaterial(colorMap, bumpMap, dissolveUniform, themeUniform);
    marbleMat.opacity = initialFadeEase;
    marbleMat.envMapIntensity = isLight ? 0.55 : 0.48;
    if (currentAssets.envMap) {
      marbleMat.envMap = currentAssets.envMap;
      marbleMat.needsUpdate = true;
    }
    disposables.push(marbleGeo, marbleMat);

    const marbleMesh = new THREE.Mesh(marbleGeo, marbleMat);
    marbleMesh.visible = initialDissolve < 0.992 && initialFadeEase > 0.002;
    orbitRoot.add(marbleMesh);

    let shadowTex = currentAssets.shadowTex;
    let localShadowTex: THREE.DataTexture | null = null;
    if (!shadowTex) {
      localShadowTex = createMarbleShadowTexture();
      shadowTex = localShadowTex;
    }
    const shadowGeo = new THREE.PlaneGeometry(2.4, 2.4);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.9 * (1 - initialDissolve * 0.65) * initialFadeEase,
    });
    disposables.push(shadowGeo, shadowMat);

    const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
    shadowMesh.position.set(0, -1.24, -0.1);
    shadowMesh.rotation.x = -Math.PI / 2;
    shadowMesh.visible = isLight && initialDissolve < 0.992 && shadowMat.opacity > 0.01;
    sceneGroup.add(shadowMesh);

    orbitRoot.add(
      new THREE.LineSegments(lineGeometry, latticeLineMat),
      new THREE.Points(pointsGeometry, latticePtsMat)
    );

    if (seamParticleCount > 0) {
      const seamDriftGeo = createSeamDriftGeometry(seamParticleCount);
      const seamDriftMat = new THREE.ShaderMaterial({
        uniforms: {
          uDissolve: dissolveUniform,
          uTime: timeUniform,
          uTheme: themeUniform,
          uOpacity: opacityUniform,
          uPixelRatio: { value: pixelRatio },
        },
        transparent: true,
        depthWrite: false,
        vertexShader: `
          attribute vec3 aSeed; uniform float uDissolve; uniform float uTime; uniform float uPixelRatio; varying float vAlpha;
          void main() {
            float life = fract(aSeed.x + uTime * (0.22 + aSeed.y * 0.18));
            float threshold = mix(0.0, -1.18, uDissolve);
            vec3 planeNormal = vec3(0.9659258, 0.2588190, 0.0);
            float sliceRadius = sqrt(max(0.02, 1.0 - clamp(threshold, -0.98, 0.98) * threshold));
            vec3 startPos = normalize(position - planeNormal * dot(position, planeNormal)) * sliceRadius + planeNormal * threshold;
            vec3 pos = startPos + planeNormal * (life * (0.14 + aSeed.z * 0.22)) + normalize(startPos) * (life * 0.05);
            pos.y += sin(uTime * 1.4 + aSeed.y * 6.283) * 0.02 * life;
            vec4 mv = modelViewMatrix * vec4(pos, 1.0);
            gl_Position = projectionMatrix * mv;
            gl_PointSize = clamp((16.5 * uPixelRatio) / max(-mv.z, 1.0), 1.6 * uPixelRatio, 4.2 * uPixelRatio);
            vAlpha = sin(life * 3.14159265) * 0.82 * (1.0 - smoothstep(0.88, 1.0, uDissolve));
          }
        `,
        fragmentShader: `
          uniform float uTheme; uniform float uOpacity; varying float vAlpha;
          void main() {
            if (vAlpha <= 0.01) discard;
            float d = length(gl_PointCoord - 0.5);
            if (d > 0.5) discard;
            float soft = mix(smoothstep(0.5, 0.12, d), smoothstep(0.5, 0.34, d), uTheme);
            gl_FragColor = vec4(0.831, 1.0, 0.247, soft * vAlpha * uOpacity);
          }
        `,
      });
      disposables.push(seamDriftGeo, seamDriftMat);
      orbitRoot.add(new THREE.Points(seamDriftGeo, seamDriftMat));
    }

    if (assembleOnEnter) {
      const assembleGeo = createAssembleParticlesGeometry(220);
      const assembleMat = new THREE.ShaderMaterial({
        uniforms: {
          uAssemble: assembleUniform,
          uTheme: themeUniform,
          uOpacity: opacityUniform,
          uPixelRatio: { value: pixelRatio },
        },
        transparent: true,
        depthWrite: false,
        vertexShader: `
          attribute vec3 aScatter; attribute vec2 aSeed; uniform float uAssemble; uniform float uPixelRatio;
          varying float vAlpha; varying float vHighlight;
          void main() {
            float delay = aSeed.x * 0.28;
            float localT = clamp((uAssemble - delay) / max(0.01, 1.0 - delay), 0.0, 1.0);
            float eased = 1.0 - pow(1.0 - localT, 3.0);
            vec4 mv = modelViewMatrix * vec4(mix(aScatter, position, eased), 1.0);
            gl_Position = projectionMatrix * mv;
            gl_PointSize = clamp((17.0 * uPixelRatio) / max(-mv.z, 1.0), 1.8 * uPixelRatio, 4.2 * uPixelRatio);
            vHighlight = (1.0 - eased) * aSeed.y;
            vAlpha = smoothstep(0.0, 0.12, uAssemble) * (1.0 - smoothstep(0.72, 1.0, eased)) * 0.85;
          }
        `,
        fragmentShader: `
          uniform float uTheme; uniform float uOpacity; varying float vAlpha; varying float vHighlight;
          void main() {
            if (vAlpha <= 0.01) discard;
            float d = length(gl_PointCoord - 0.5);
            if (d > 0.5) discard;
            vec3 base = mix(vec3(0.953, 0.937, 0.902), vec3(0.043, 0.043, 0.047), uTheme);
            gl_FragColor = vec4(mix(base, vec3(0.831, 1.0, 0.247), vHighlight * 0.65), smoothstep(0.5, 0.15, d) * vAlpha * uOpacity);
          }
        `,
      });
      disposables.push(assembleGeo, assembleMat);
      orbitRoot.add(new THREE.Points(assembleGeo, assembleMat));
    }

    const ringTiltGroup = new THREE.Group();
    ringTiltGroup.rotation.set(
      THREE.MathUtils.degToRad(62),
      THREE.MathUtils.degToRad(10),
      THREE.MathUtils.degToRad(20)
    );
    const ringSpinGroup = new THREE.Group();
    ringSpinGroup.add(new THREE.Mesh(ringGeo, ringMat));

    const satelliteMeshes: THREE.Mesh[] = [];
    if (showSatellites) {
      for (const angle of SATELLITE_ANGLES) {
        const satMesh = new THREE.Mesh(satGeo, satMat);
        satMesh.position.set(Math.cos(angle) * RING_RADIUS, Math.sin(angle) * RING_RADIUS, 0);
        satMesh.add(new THREE.Mesh(satOutlineGeo, satOutlineMat));
        satelliteMeshes.push(satMesh);
        ringSpinGroup.add(satMesh);
      }
    }

    ringTiltGroup.add(ringSpinGroup);
    orbitRoot.add(ringTiltGroup);
    sceneGroup.add(orbitRoot);
    host.add(sceneGroup);

    handlesRef.current = {
      sceneGroup,
      orbitRoot,
      marbleMesh,
      marbleMat,
      shadowMesh,
      shadowMat,
      ringSpinGroup,
      ringMat,
      ringBaseOpacity,
      satMat,
      satOutlineMat,
      satelliteMeshes,
      localColorMap,
      localBumpMap,
      localShadowTex,
      dissolveUniform,
      themeUniform,
      assembleUniform,
      opacityUniform,
      timeUniform,
    };

    return () => {
      const currentHandles = handlesRef.current;
      handlesRef.current = null;
      host.remove(sceneGroup);
      currentHandles?.localColorMap?.dispose();
      currentHandles?.localBumpMap?.dispose();
      currentHandles?.localShadowTex?.dispose();
      for (const item of disposables) item.dispose();
    };
  }, [assembleOnEnter, dissolveRef, seamParticleCount, showBackgroundParticles, showSatellites]);

  useEffect(() => {
    scaleRef.current = scale;
    handlesRef.current?.sceneGroup.scale.setScalar(scale);
  }, [scale]);

  useEffect(() => {
    themeRef.current = theme;
    const h = handlesRef.current;
    if (!h) return;
    const isLight = theme === "light";
    h.themeUniform.value = isLight ? 1 : 0;
    h.ringBaseOpacity = isLight ? 0.5 : 0.3;
    h.ringMat.color.set(isLight ? "#0B0B0C" : "#F3EFE6");
    h.ringMat.opacity = h.ringBaseOpacity * h.opacityUniform.value;
    h.marbleMat.envMapIntensity = isLight ? 0.55 : 0.48;
    h.satOutlineMat.visible = isLight;
  }, [theme]);

  useEffect(() => {
    assetsRef.current = assets;
    const h = handlesRef.current;
    if (!h) return;
    if (assets.marbleColorMap && assets.marbleBumpMap) {
      h.marbleMat.map = assets.marbleColorMap;
      h.marbleMat.bumpMap = assets.marbleBumpMap;
      h.localColorMap?.dispose();
      h.localColorMap = null;
      h.localBumpMap?.dispose();
      h.localBumpMap = null;
    }
    h.marbleMat.envMap = assets.envMap;
    h.marbleMat.needsUpdate = true;
    if (assets.shadowTex) {
      h.shadowMat.map = assets.shadowTex;
      h.localShadowTex?.dispose();
      h.localShadowTex = null;
      h.shadowMat.needsUpdate = true;
    }
  }, [assets]);

  const maxTiltRad = THREE.MathUtils.degToRad(maxTiltDeg);

  useFrame((state, delta) => {
    if (!activeRef.current) return;
    const h = handlesRef.current;
    if (!h) return;

    const dt = Math.min(delta, 0.1);
    h.timeUniform.value = state.clock.getElapsedTime();

    if (enteredRef.current) {
      if (fadeElapsedRef.current < 1) fadeElapsedRef.current = Math.min(1, fadeElapsedRef.current + dt / 0.65);
      if ((assembleOnEnterRef.current || assembleLatticeOnEnterRef.current) && assembleElapsedRef.current < 1) {
        assembleElapsedRef.current = Math.min(1, assembleElapsedRef.current + dt / 1.2);
      }
    }

    const fadeEase = 1 - Math.pow(1 - fadeElapsedRef.current, 3);
    h.opacityUniform.value = fadeEase;
    h.assembleUniform.value =
      assembleOnEnterRef.current || assembleLatticeOnEnterRef.current
        ? 1 - Math.pow(1 - assembleElapsedRef.current, 3)
        : 1;

    const targetDissolve = THREE.MathUtils.clamp(
      dissolveRef ? dissolveRef.current : staticDissolveRef.current,
      0,
      1
    );
    h.dissolveUniform.value = THREE.MathUtils.lerp(h.dissolveUniform.value, targetDissolve, 1 - Math.exp(-dt * 10));
    h.marbleMesh.visible = h.dissolveUniform.value < 0.992 && fadeEase > 0.002;
    h.marbleMat.opacity = fadeEase;
    h.ringMat.opacity = h.ringBaseOpacity * fadeEase;
    h.satMat.opacity = fadeEase;
    h.satOutlineMat.opacity = 0.45 * fadeEase;
    h.orbitRoot.scale.setScalar(0.94 + 0.06 * fadeEase);

    const isLightTheme = h.themeUniform.value > 0.5;
    h.shadowMat.opacity = 0.9 * (1 - h.dissolveUniform.value * 0.65) * fadeEase;
    h.shadowMesh.visible = isLightTheme && h.dissolveUniform.value < 0.992 && h.shadowMat.opacity > 0.01;

    autoRotYRef.current += dt * autoRotateSpeed;
    const hp = pointerRef?.current;
    const targetRotY = autoRotYRef.current + (hp ? hp.pointerX * maxTiltRad + hp.dragRotY : 0);
    const targetRotX = THREE.MathUtils.clamp((hp ? hp.pointerY * maxTiltRad : 0) + (hp ? hp.dragRotX : 0), -MAX_PITCH_RAD, MAX_PITCH_RAD);

    const damp = 1 - Math.exp(-dt * 8);
    h.orbitRoot.rotation.y = THREE.MathUtils.lerp(h.orbitRoot.rotation.y, targetRotY, damp);
    h.orbitRoot.rotation.x = THREE.MathUtils.lerp(h.orbitRoot.rotation.x, targetRotX, damp);
    h.ringSpinGroup.rotation.z += dt * 0.045;

    const rawAspect =
      state.camera instanceof THREE.PerspectiveCamera && state.camera.aspect > 0
        ? state.camera.aspect
        : state.viewport.aspect;
    const desiredZ = baseCameraZ / Math.max(0.75, Math.min(1, (rawAspect > 0 ? rawAspect : 1) / aspectThreshold));
    if (Math.abs(state.camera.position.z - desiredZ) > 0.01) {
      state.camera.position.z = desiredZ;
      state.camera.updateProjectionMatrix();
    }

    if (showSatellites && satellitePointsRef) {
      const worldPos = worldVecRef.current;
      for (let i = 0; i < h.satelliteMeshes.length; i++) {
        h.satelliteMeshes[i].getWorldPosition(worldPos);
        worldPos.project(state.camera);
        satellitePointsRef.current[i] = {
          xPct: (worldPos.x * 0.5 + 0.5) * 100,
          yPct: (-worldPos.y * 0.5 + 0.5) * 100,
        };
      }
    }
  });

  const isLight = theme === "light";
  return (
    <group ref={hostRef}>
      <ambientLight intensity={isLight ? 0.36 : 0.28} color="#F3EFE6" />
      <directionalLight position={[-3.6, 3.2, 4.4]} intensity={isLight ? 1.85 : 2.2} color="#FFFDF8" />
      <directionalLight position={[3.6, 2.0, -3.8]} intensity={isLight ? 1.15 : 1.45} color="#F3EFE6" />
    </group>
  );
}
