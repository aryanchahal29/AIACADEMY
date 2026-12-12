"use client";

import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  type MutableRefObject,
} from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import {
  ACADEMY_CONFIG,
  type ConnectorStyle,
  type HeroModelVariant,
} from "@/config/academy";
import type { HeroPointerDragState } from "@/components/providers/ThemeScrollController";
import {
  createBackgroundParticleField,
  createBackgroundParticleMaterial,
  createMarbleShadowTexture,
  createMarbleTextures,
  createNeuralCoreGraph,
  createNeuralCoreMarbleMaterial,
  createNeuralEdgesMaterial,
  createNeuralPulsesBuffers,
  createNeuralPulsesMaterial,
  createSeededRandom,
  NEURAL_CORE_PULSE_COUNT,
  NEURAL_PULSE_TRAIL_STEPS,
  type NeuralCoreGraphData,
} from "./orbitMaterials";
import { useSharedWebGL, type SharedAssets } from "./SharedWebGLRoot";

const LazyOrbitLegacy = lazy(() =>
  import("./OrbitLegacy").then((mod) => ({ default: mod.OrbitLegacy }))
);

const LazyOrbitRingSatellitesLegacy = lazy(() =>
  import("./ConnectorsLegacy").then((mod) => ({
    default: mod.OrbitRingSatellitesLegacy,
  }))
);

export interface SatelliteScreenPoint {
  xPct: number;
  yPct: number;
}

export interface OrbitScreenProjection {
  cxNorm: number;
  cyNorm: number;
  radiusNormX: number;
  radiusNormY: number;
  valid: boolean;
}

export interface OrbitProps {
  /** Static dissolve fallback (0 = marble core + 60% network, 1 = network-only) */
  dissolve?: number;
  /** Mutable scroll-driven dissolve ref (0..1) so WebGL updates without React re-renders */
  dissolveRef?: MutableRefObject<number>;
  /** Theme surface under this Orbit ("dark" ink or "light" ivory) */
  theme?: "dark" | "light";
  /** Shared pointer & drag ref (Hero stage only) */
  pointerRef?: MutableRefObject<HeroPointerDragState>;
  /** Output ref updated each frame with screen-projected 4 satellite coordinates */
  satellitePointsRef?: MutableRefObject<SatelliteScreenPoint[]>;
  /** Render the 4 orbital Volt satellites (Hero only) */
  showSatellites?: boolean;
  /** Render subtle star/particle field behind the Orbit (Hero only) */
  showBackgroundParticles?: boolean;
  /** Legacy prop preserved for compatibility with OrbitLegacy & callers */
  seamParticleCount?: number;
  /** Animate nodes assembling inward into the network sphere on enter (~1.2s) */
  assembleOnEnter?: boolean;
  /** Legacy prop preserved for compatibility with OrbitLegacy & callers */
  assembleLatticeOnEnter?: boolean;
  /** Fade in cleanly on initial mount */
  fadeOnMount?: boolean;
  /** Whether the host section/stage has entered viewport / curtain has lifted */
  entered?: boolean;
  /** Slow auto-rotation speed in rad/s (default 0.05) */
  autoRotateSpeed?: number;
  /** Maximum pointer-follow tilt in degrees (default 6) */
  maxTiltDeg?: number;
  /** Base camera Z distance for responsive aspect fitting */
  baseCameraZ?: number;
  /** Aspect threshold below which camera pulls back slightly to preserve framing */
  aspectThreshold?: number;
  /** Overall scale of the Orbit assembly */
  scale?: number;
  /** Pause frame work when offscreen */
  active?: boolean;
  /** Active floating card dock angle in degrees (null when none hovered/focused) */
  activeDock?: number | null;
  /** Output ref updated each frame with normalized screen-space sphere projection */
  projectionRef?: MutableRefObject<OrbitScreenProjection>;
}

interface PulseTraveler {
  prevNode: number;
  fromNode: number;
  toNode: number;
  progress: number;
  speed: number;
}

interface NeuralOrbitHandles {
  sceneGroup: THREE.Group;
  orbitRoot: THREE.Group;
  networkGroup: THREE.Group;
  coreMesh: THREE.Mesh;
  coreMat: THREE.MeshPhysicalMaterial;
  nodesMesh: THREE.InstancedMesh;
  nodeMat: THREE.MeshBasicMaterial;
  edgesMesh: THREE.LineSegments;
  pulsesMesh: THREE.Points;
  pulseGeo: THREE.BufferGeometry;
  pulsePositions: Float32Array;
  pulseAlphas: Float32Array;
  pulseSizes: Float32Array;
  graph: NeuralCoreGraphData;
  nodeFlash: Float32Array;
  nodeProx: Float32Array;
  nodeCurrentPos: Float32Array;
  pulses: PulseTraveler[];
  pulseRand: () => number;
  shadowMesh: THREE.Mesh;
  shadowMat: THREE.MeshBasicMaterial;
  localColorMap: THREE.DataTexture | null;
  localBumpMap: THREE.DataTexture | null;
  localShadowTex: THREE.DataTexture | null;
  dissolveUniform: { value: number };
  themeUniform: { value: number };
  bgOpacityUniform: { value: number };
  networkOpacityUniform: { value: number };
  pulseOpacityUniform: { value: number };
  assembleValue: number;
}

const CORE_RADIUS = 0.5;
const MAX_PITCH_RAD = THREE.MathUtils.degToRad(20);
const VOLT_COLOR = new THREE.Color("#D4FF3F");
const IVORY_NODE_COLOR = new THREE.Color("#F3EFE6");
const INK_NODE_COLOR = new THREE.Color("#0B0B0C");

const TRAIL_ALPHA_CURVE = [0.96, 0.56, 0.3, 0.14, 0.05] as const;
const TRAIL_SIZE_CURVE = [1.0, 0.78, 0.6, 0.45, 0.32] as const;

function pickNextPulseNode(
  adjacency: number[][],
  current: number,
  avoid: number,
  rand: () => number
): number {
  const neighbors = adjacency[current];
  if (!neighbors || neighbors.length === 0) return current;
  if (neighbors.length === 1) return neighbors[0];
  let choice = neighbors[Math.floor(rand() * neighbors.length)];
  if (choice === avoid) {
    choice =
      neighbors[(neighbors.indexOf(choice) + 1) % neighbors.length];
  }
  return choice;
}

function createInitialPulses(graph: NeuralCoreGraphData): {
  pulses: PulseTraveler[];
  rand: () => number;
} {
  const rand = createSeededRandom(4409);
  const pulses: PulseTraveler[] = [];

  for (let i = 0; i < NEURAL_CORE_PULSE_COUNT; i++) {
    const startIdx = Math.floor(rand() * graph.nodeCount);
    const neighbors = graph.adjacency[startIdx];
    const nextIdx =
      neighbors && neighbors.length > 0
        ? neighbors[Math.floor(rand() * neighbors.length)]
        : (startIdx + 1) % graph.nodeCount;
    pulses.push({
      prevNode: -1,
      fromNode: startIdx,
      toNode: nextIdx,
      progress: rand(),
      speed: 0.6 + rand() * 0.6,
    });
  }

  return { pulses, rand };
}

function smoothstepJS(edge0: number, edge1: number, x: number): number {
  const t = THREE.MathUtils.clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

interface FrameScratch {
  dummy: THREE.Object3D;
  tmpBase: THREE.Color;
  tmpColor: THREE.Color;
  ndc: THREE.Vector2;
  raycaster: THREE.Raycaster;
  invMat: THREE.Matrix4;
  rayOriginLocal: THREE.Vector3;
  rayEndLocal: THREE.Vector3;
  rayDirLocal: THREE.Vector3;
  camDirLocal: THREE.Vector3;
  netWorldQuat: THREE.Quaternion;
  invCamQuat: THREE.Quaternion;
  nodeToCamQuat: THREE.Quaternion;
  camDir: THREE.Vector3;
  topDockIndices: Int32Array;
  topDockScores: Float32Array;
  vCenter: THREE.Vector3;
  vCenterNdc: THREE.Vector3;
  vRight: THREE.Vector3;
  vUp: THREE.Vector3;
  vEdgeR: THREE.Vector3;
  vEdgeU: THREE.Vector3;
}

function createFrameScratch(): FrameScratch {
  return {
    dummy: new THREE.Object3D(),
    tmpBase: new THREE.Color(),
    tmpColor: new THREE.Color(),
    ndc: new THREE.Vector2(),
    raycaster: new THREE.Raycaster(),
    invMat: new THREE.Matrix4(),
    rayOriginLocal: new THREE.Vector3(),
    rayEndLocal: new THREE.Vector3(),
    rayDirLocal: new THREE.Vector3(),
    camDirLocal: new THREE.Vector3(),
    netWorldQuat: new THREE.Quaternion(),
    invCamQuat: new THREE.Quaternion(),
    nodeToCamQuat: new THREE.Quaternion(),
    camDir: new THREE.Vector3(),
    topDockIndices: new Int32Array(6),
    topDockScores: new Float32Array(6),
    vCenter: new THREE.Vector3(),
    vCenterNdc: new THREE.Vector3(),
    vRight: new THREE.Vector3(),
    vUp: new THREE.Vector3(),
    vEdgeR: new THREE.Vector3(),
    vEdgeU: new THREE.Vector3(),
  };
}

function triggerDockNodeFlash(
  handles: NeuralOrbitHandles,
  scratch: FrameScratch,
  camera: THREE.Camera,
  angleDeg: number
) {
  const angleRad = (angleDeg * Math.PI) / 180;
  const targetX = Math.cos(angleRad);
  const targetY = Math.sin(angleRad);

  handles.networkGroup.updateWorldMatrix(true, false);
  handles.networkGroup.getWorldQuaternion(scratch.netWorldQuat);
  scratch.invCamQuat.copy(camera.quaternion).invert();
  scratch.nodeToCamQuat
    .copy(scratch.invCamQuat)
    .multiply(scratch.netWorldQuat);

  const K = 6;
  scratch.topDockIndices.fill(-1);
  scratch.topDockScores.fill(-Infinity);
  let count = 0;
  let minPos = 0;
  let minScore = -Infinity;

  const { graph } = handles;
  for (let i = 0; i < graph.nodeCount; i++) {
    if (graph.nodeShells[i] !== 2) continue;

    scratch.camDir
      .set(
        graph.nodeDirs[i * 3],
        graph.nodeDirs[i * 3 + 1],
        graph.nodeDirs[i * 3 + 2]
      )
      .applyQuaternion(scratch.nodeToCamQuat);

    if (scratch.camDir.z <= -0.35) continue;
    const score = scratch.camDir.x * targetX + scratch.camDir.y * targetY;

    if (count < K) {
      scratch.topDockIndices[count] = i;
      scratch.topDockScores[count] = score;
      count++;
      if (count === K) {
        minPos = 0;
        minScore = scratch.topDockScores[0];
        for (let m = 1; m < K; m++) {
          if (scratch.topDockScores[m] < minScore) {
            minScore = scratch.topDockScores[m];
            minPos = m;
          }
        }
      }
    } else if (score > minScore) {
      scratch.topDockIndices[minPos] = i;
      scratch.topDockScores[minPos] = score;
      minPos = 0;
      minScore = scratch.topDockScores[0];
      for (let m = 1; m < K; m++) {
        if (scratch.topDockScores[m] < minScore) {
          minScore = scratch.topDockScores[m];
          minPos = m;
        }
      }
    }
  }

  for (let k = 0; k < count; k++) {
    const nodeIdx = scratch.topDockIndices[k];
    if (nodeIdx >= 0) {
      handles.nodeFlash[nodeIdx] = 1;
    }
  }
}

function updateOrbitScreenProjection(
  handles: NeuralOrbitHandles,
  scratch: FrameScratch,
  camera: THREE.Camera,
  target: OrbitScreenProjection
): boolean {
  handles.networkGroup.updateWorldMatrix(true, false);
  scratch.vCenter.set(0, 0, 0).applyMatrix4(handles.networkGroup.matrixWorld);
  scratch.vCenterNdc.copy(scratch.vCenter).project(camera);

  const effectiveOuterRadius =
    1.35 *
    handles.sceneGroup.scale.x *
    handles.orbitRoot.scale.x *
    (1 + 0.08 * handles.dissolveUniform.value);

  scratch.vRight
    .set(1, 0, 0)
    .applyQuaternion(camera.quaternion)
    .normalize();
  scratch.vUp
    .set(0, 1, 0)
    .applyQuaternion(camera.quaternion)
    .normalize();

  scratch.vEdgeR
    .copy(scratch.vCenter)
    .addScaledVector(scratch.vRight, effectiveOuterRadius)
    .project(camera);
  scratch.vEdgeU
    .copy(scratch.vCenter)
    .addScaledVector(scratch.vUp, effectiveOuterRadius)
    .project(camera);

  const cxNorm = scratch.vCenterNdc.x * 0.5 + 0.5;
  const cyNorm = -scratch.vCenterNdc.y * 0.5 + 0.5;
  const radiusNormX = Math.abs(scratch.vEdgeR.x - scratch.vCenterNdc.x) * 0.5;
  const radiusNormY = Math.abs(scratch.vEdgeU.y - scratch.vCenterNdc.y) * 0.5;

  if (
    Number.isFinite(cxNorm) &&
    Number.isFinite(cyNorm) &&
    Number.isFinite(radiusNormX) &&
    Number.isFinite(radiusNormY) &&
    radiusNormX > 0.001 &&
    radiusNormY > 0.001
  ) {
    target.cxNorm = cxNorm;
    target.cyNorm = cyNorm;
    target.radiusNormX = radiusNormX;
    target.radiusNormY = radiusNormY;
    target.valid = true;
    return true;
  }

  return false;
}

function OrbitNeuralCore({
  dissolve = 0,
  dissolveRef,
  theme = "dark",
  pointerRef,
  satellitePointsRef,
  showSatellites = false,
  showBackgroundParticles = false,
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
  activeDock = null,
  projectionRef,
}: OrbitProps) {
  const { assets } = useSharedWebGL();
  const camera = useThree((s) => s.camera);
  const viewportSize = useThree((s) => s.size);

  const prefersReducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer =
    typeof window !== "undefined" &&
    window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  const hostRef = useRef<THREE.Group | null>(null);
  const handlesRef = useRef<NeuralOrbitHandles | null>(null);
  const scratchRef = useRef<FrameScratch | null>(null);
  const orbitRootRotationRef = useRef(new THREE.Euler());
  const fadeEaseRef = useRef(1);
  const orbitScaleRef = useRef(1);
  const autoRotYRef = useRef(0);
  const breathTimeRef = useRef(0);
  const assembleElapsedRef = useRef(
    !prefersReducedMotion && (assembleOnEnter || assembleLatticeOnEnter)
      ? 0
      : 1
  );
  const fadeElapsedRef = useRef(
    !prefersReducedMotion && (fadeOnMount || assembleOnEnter || !entered)
      ? 0
      : 1
  );

  const enteredRef = useRef(entered);
  const activeRef = useRef(active);
  const staticDissolveRef = useRef(dissolve);
  const themeRef = useRef(theme);
  const scaleRef = useRef(scale);
  const assetsRef = useRef<SharedAssets>(assets);
  const assembleOnEnterRef = useRef(assembleOnEnter);
  const assembleLatticeOnEnterRef = useRef(assembleLatticeOnEnter);
  const activeDockRef = useRef<number | null>(activeDock ?? null);
  const lastTriggeredDockRef = useRef<number | null>(null);
  const projectionOutputRef = useRef<
    MutableRefObject<OrbitScreenProjection> | undefined
  >(projectionRef);
  const cameraRef = useRef(camera);
  const viewportSizeRef = useRef(viewportSize);
  const baseCameraZRef = useRef(baseCameraZ);
  const aspectThresholdRef = useRef(aspectThreshold);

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
    const normalized = activeDock ?? null;
    activeDockRef.current = normalized;
    if (normalized === null) {
      lastTriggeredDockRef.current = null;
    }
  }, [activeDock]);

  useEffect(() => {
    projectionOutputRef.current = projectionRef;
    const handles = handlesRef.current;
    const scratch = scratchRef.current;
    const cam = cameraRef.current;
    if (projectionRef?.current && handles && scratch && cam) {
      cam.updateMatrixWorld();
      updateOrbitScreenProjection(handles, scratch, cam, projectionRef.current);
    }
  }, [projectionRef]);

  useEffect(() => {
    cameraRef.current = camera;
  }, [camera]);

  useEffect(() => {
    viewportSizeRef.current = viewportSize;
  }, [viewportSize]);

  useEffect(() => {
    baseCameraZRef.current = baseCameraZ;
  }, [baseCameraZ]);

  useEffect(() => {
    aspectThresholdRef.current = aspectThreshold;
  }, [aspectThreshold]);

  const applyNeuralCoreState = useCallback(
    (
      handles: NeuralOrbitHandles,
      scratch: FrameScratch,
      dt: number,
      fadeEase: number,
      assembleEase: number,
      d: number,
      breathTime: number,
      hp: HeroPointerDragState | undefined,
      camera: THREE.Camera | null,
      isReduced: boolean,
      isFinePointer: boolean
    ) => {
    const isLight = handles.themeUniform.value > 0.5;
    const isAssembling =
      assembleOnEnterRef.current || assembleLatticeOnEnterRef.current;

    // Dissolve 0 -> 1 transitions marble core & expands network
    const coreScale = THREE.MathUtils.lerp(1, 0.6, d);
    const coreAlpha = Math.max(0, 1 - smoothstepJS(0.05, 0.92, d)) * fadeEase;
    handles.coreMesh.scale.setScalar(coreScale);
    handles.coreMesh.visible = coreAlpha > 0.004 && d < 0.992;
    handles.coreMat.opacity = coreAlpha;
    handles.coreMat.depthWrite = coreAlpha > 0.25;

    const networkBrightness = 0.6 + 0.4 * d;
    const assembleFade = isAssembling
      ? smoothstepJS(0.0, 0.45, assembleEase)
      : 1;
    const networkOpacity = fadeEase * assembleFade;
    handles.networkOpacityUniform.value = networkOpacity;
    handles.bgOpacityUniform.value = fadeEase;
    handles.pulseOpacityUniform.value =
      fadeEase * (isAssembling ? smoothstepJS(0.25, 0.9, assembleEase) : 1);

    handles.nodeMat.opacity = networkBrightness * networkOpacity;
    handles.nodeMat.depthWrite = handles.nodeMat.opacity > 0.3;

    // Breathing: scale 1 +/- 0.015 over 6s (static 1 under reduced motion)
    const breathScale = !isReduced
      ? 1 + Math.sin(breathTime * ((Math.PI * 2) / 6)) * 0.015
      : 1;
    handles.networkGroup.scale.setScalar(breathScale);

    // Ensure world matrix reflects latest rotation & breathing before raycasting
    handles.networkGroup.updateWorldMatrix(true, false);

    const shellExpand = 1 + 0.08 * d;
    const assembleFactor = isAssembling ? 1 - assembleEase : 0;

    // Pointer proximity in model space (pointer-fine desktop only, paused in reduced motion)
    let hasPointerRay = false;
    if (
      !isReduced &&
      isFinePointer &&
      hp?.isHovering &&
      !hp.isDragging &&
      camera
    ) {
      scratch.ndc.set(hp.pointerX, -hp.pointerY);
      scratch.raycaster.setFromCamera(scratch.ndc, camera);
      scratch.invMat.copy(handles.networkGroup.matrixWorld).invert();
      scratch.rayOriginLocal
        .copy(scratch.raycaster.ray.origin)
        .applyMatrix4(scratch.invMat);
      scratch.rayEndLocal
        .copy(scratch.raycaster.ray.origin)
        .add(scratch.raycaster.ray.direction)
        .applyMatrix4(scratch.invMat);
      scratch.rayDirLocal
        .subVectors(scratch.rayEndLocal, scratch.rayOriginLocal)
        .normalize();
      scratch.camDirLocal.copy(scratch.rayOriginLocal).normalize();
      hasPointerRay = true;
    }

    const { graph, nodeFlash, nodeProx, nodeCurrentPos } = handles;
    const proxDecay = 1 - Math.exp(-dt * 8.5);
    const proxAttack = 1 - Math.exp(-dt * 12);

    // Base node color (dark: soft-lit ivory scaled slightly by brightness; light: crisp Ink)
    if (isLight) {
      scratch.tmpBase.copy(INK_NODE_COLOR);
    } else {
      scratch.tmpBase
        .copy(IVORY_NODE_COLOR)
        .multiplyScalar(0.75 + 0.25 * networkBrightness);
    }

    // Update 200 nodes (1 InstancedMesh draw call)
    for (let i = 0; i < graph.nodeCount; i++) {
      // Decay 300ms Volt flash
      if (nodeFlash[i] > 0 && !isReduced) {
        nodeFlash[i] = Math.max(0, nodeFlash[i] - dt / 0.3);
      } else if (isReduced) {
        nodeFlash[i] = 0;
      }

      const dx = graph.nodeDirs[i * 3];
      const dy = graph.nodeDirs[i * 3 + 1];
      const dz = graph.nodeDirs[i * 3 + 2];

      // Subtle deterministic inward assembly stagger for Final CTA entrance
      const stagger = ((i * 7) % 19) / 19;
      const radialSpread = 1 + assembleFactor * (0.28 + 0.18 * stagger);
      const baseRadius =
        graph.nodeBaseRadii[i] * shellExpand * radialSpread;

      const bx = dx * baseRadius;
      const by = dy * baseRadius;
      const bz = dz * baseRadius;

      let targetProx = 0;
      if (hasPointerRay) {
        const vx = bx - scratch.rayOriginLocal.x;
        const vy = by - scratch.rayOriginLocal.y;
        const vz = bz - scratch.rayOriginLocal.z;
        const t =
          vx * scratch.rayDirLocal.x +
          vy * scratch.rayDirLocal.y +
          vz * scratch.rayDirLocal.z;
        const dSq = vx * vx + vy * vy + vz * vz - t * t;
        if (dSq < 0.25) {
          const frontFace =
            bx * scratch.camDirLocal.x +
            by * scratch.camDirLocal.y +
            bz * scratch.camDirLocal.z;
          if (frontFace > -0.35) {
            const dist = Math.sqrt(Math.max(0, dSq));
            targetProx = smoothstepJS(0.5, 0.05, dist);
          }
        }
      }

      if (isReduced) {
        nodeProx[i] = 0;
      } else {
        const rate = targetProx > nodeProx[i] ? proxAttack : proxDecay;
        nodeProx[i] = THREE.MathUtils.lerp(nodeProx[i], targetProx, rate);
        if (nodeProx[i] < 0.002) nodeProx[i] = 0;
      }

      const finalRadius = baseRadius + nodeProx[i] * 0.06;
      const px = dx * finalRadius;
      const py = dy * finalRadius;
      const pz = dz * finalRadius;

      nodeCurrentPos[i * 3] = px;
      nodeCurrentPos[i * 3 + 1] = py;
      nodeCurrentPos[i * 3 + 2] = pz;

      const nodeScale =
        graph.nodeSizes[i] *
        (1 + 0.5 * nodeFlash[i] + 0.18 * nodeProx[i]) *
        (1 - assembleFactor * 0.25);

      scratch.dummy.position.set(px, py, pz);
      scratch.dummy.scale.setScalar(nodeScale);
      scratch.dummy.updateMatrix();
      handles.nodesMesh.setMatrixAt(i, scratch.dummy.matrix);

      const voltWeight = Math.min(1, Math.max(nodeFlash[i], nodeProx[i]));
      scratch.tmpColor.lerpColors(scratch.tmpBase, VOLT_COLOR, voltWeight);
      handles.nodesMesh.setColorAt(i, scratch.tmpColor);
    }

    handles.nodesMesh.instanceMatrix.needsUpdate = true;
    if (handles.nodesMesh.instanceColor) {
      handles.nodesMesh.instanceColor.needsUpdate = true;
    }

    // Update inter-shell + radial edges (1 LineSegments draw call)
    const baseEdgeAlpha = (isLight ? 0.4 : 0.3) * networkBrightness;
    const { interEdges, radialNodeIndices, edgePositions, edgeAlphas } = graph;

    for (let e = 0; e < interEdges.length; e++) {
      const [a, b] = interEdges[e];
      const vBase = e * 6;
      edgePositions[vBase] = nodeCurrentPos[a * 3];
      edgePositions[vBase + 1] = nodeCurrentPos[a * 3 + 1];
      edgePositions[vBase + 2] = nodeCurrentPos[a * 3 + 2];
      edgePositions[vBase + 3] = nodeCurrentPos[b * 3];
      edgePositions[vBase + 4] = nodeCurrentPos[b * 3 + 1];
      edgePositions[vBase + 5] = nodeCurrentPos[b * 3 + 2];

      const prox = Math.max(nodeProx[a], nodeProx[b]);
      const alpha = THREE.MathUtils.lerp(baseEdgeAlpha, 0.7, prox);
      edgeAlphas[e * 2] = alpha;
      edgeAlphas[e * 2 + 1] = alpha;
    }

    // Keep core surface anchors aligned even during 1.5% breathScale & coreScale shrink
    const coreSurfaceLocalRadius =
      (CORE_RADIUS * coreScale) / Math.max(0.01, breathScale);
    const coreRadialFade = Math.max(
      0,
      1 - smoothstepJS(0.05, 0.92, d)
    );

    for (let r = 0; r < radialNodeIndices.length; r++) {
      const nIdx = radialNodeIndices[r];
      const eIdx = interEdges.length + r;
      const vBase = eIdx * 6;
      edgePositions[vBase] = graph.nodeDirs[nIdx * 3] * coreSurfaceLocalRadius;
      edgePositions[vBase + 1] =
        graph.nodeDirs[nIdx * 3 + 1] * coreSurfaceLocalRadius;
      edgePositions[vBase + 2] =
        graph.nodeDirs[nIdx * 3 + 2] * coreSurfaceLocalRadius;
      edgePositions[vBase + 3] = nodeCurrentPos[nIdx * 3];
      edgePositions[vBase + 4] = nodeCurrentPos[nIdx * 3 + 1];
      edgePositions[vBase + 5] = nodeCurrentPos[nIdx * 3 + 2];

      const radialAlpha =
        THREE.MathUtils.lerp(baseEdgeAlpha, 0.7, nodeProx[nIdx]) *
        coreRadialFade;
      edgeAlphas[eIdx * 2] = radialAlpha;
      edgeAlphas[eIdx * 2 + 1] = radialAlpha;
    }

    (
      graph.edgesGeometry.getAttribute("position") as THREE.BufferAttribute
    ).needsUpdate = true;
    (
      graph.edgesGeometry.getAttribute("aAlpha") as THREE.BufferAttribute
    ).needsUpdate = true;

    // Update 24 Volt pulses + 5-step fading trails (1 Points draw call; hidden on reduced motion)
    if (isReduced) {
      handles.pulsesMesh.visible = false;
    } else {
      handles.pulsesMesh.visible = true;
      const speedMult = 1 + 0.5 * d;
      const { pulses, pulsePositions, pulseAlphas, pulseSizes, pulseRand } =
        handles;

      for (let i = 0; i < pulses.length; i++) {
        const p = pulses[i];
        p.progress += dt * p.speed * speedMult;

        while (p.progress >= 1) {
          p.progress -= 1;
          nodeFlash[p.toNode] = 1;
          const next = pickNextPulseNode(
            graph.adjacency,
            p.toNode,
            p.fromNode,
            pulseRand
          );
          p.prevNode = p.fromNode;
          p.fromNode = p.toNode;
          p.toNode = next;
          p.speed = 0.6 + pulseRand() * 0.6;
        }

        for (let step = 0; step < NEURAL_PULSE_TRAIL_STEPS; step++) {
          const pIdx = i * NEURAL_PULSE_TRAIL_STEPS + step;
          const lag = p.progress - step * 0.14;
          let ax: number;
          let ay: number;
          let az: number;
          let stepVisible = true;

          if (lag >= 0) {
            const u = lag;
            const f = p.fromNode * 3;
            const tIdx = p.toNode * 3;
            ax = THREE.MathUtils.lerp(
              nodeCurrentPos[f],
              nodeCurrentPos[tIdx],
              u
            );
            ay = THREE.MathUtils.lerp(
              nodeCurrentPos[f + 1],
              nodeCurrentPos[tIdx + 1],
              u
            );
            az = THREE.MathUtils.lerp(
              nodeCurrentPos[f + 2],
              nodeCurrentPos[tIdx + 2],
              u
            );
          } else if (p.prevNode >= 0) {
            const u = THREE.MathUtils.clamp(1 + lag, 0, 1);
            const pr = p.prevNode * 3;
            const f = p.fromNode * 3;
            ax = THREE.MathUtils.lerp(
              nodeCurrentPos[pr],
              nodeCurrentPos[f],
              u
            );
            ay = THREE.MathUtils.lerp(
              nodeCurrentPos[pr + 1],
              nodeCurrentPos[f + 1],
              u
            );
            az = THREE.MathUtils.lerp(
              nodeCurrentPos[pr + 2],
              nodeCurrentPos[f + 2],
              u
            );
          } else {
            ax = nodeCurrentPos[p.fromNode * 3];
            ay = nodeCurrentPos[p.fromNode * 3 + 1];
            az = nodeCurrentPos[p.fromNode * 3 + 2];
            stepVisible = false;
          }

          pulsePositions[pIdx * 3] = ax;
          pulsePositions[pIdx * 3 + 1] = ay;
          pulsePositions[pIdx * 3 + 2] = az;
          pulseAlphas[pIdx] = stepVisible
            ? TRAIL_ALPHA_CURVE[step] * networkBrightness
            : 0;
          pulseSizes[pIdx] = TRAIL_SIZE_CURVE[step];
        }
      }

      (
        handles.pulseGeo.getAttribute("position") as THREE.BufferAttribute
      ).needsUpdate = true;
      (
        handles.pulseGeo.getAttribute("aAlpha") as THREE.BufferAttribute
      ).needsUpdate = true;
      (
        handles.pulseGeo.getAttribute("aSize") as THREE.BufferAttribute
      ).needsUpdate = true;
    }

    // Orbit root scale & ivory soft shadow underneath the marble core
    handles.orbitRoot.scale.setScalar(0.94 + 0.06 * fadeEase);

    const shadowWeight = Math.max(0, 1 - smoothstepJS(0.05, 0.92, d));
    handles.shadowMat.opacity = 0.9 * shadowWeight * fadeEase;
    handles.shadowMesh.visible =
      isLight &&
      d < 0.992 &&
      handles.shadowMat.opacity > 0.01 &&
      fadeEase > 0.002;
  },
  []);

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
    const bgOpacityUniform = { value: initialFadeEase };
    const networkOpacityUniform = {
      value:
        initialFadeEase *
        (assembleOnEnterRef.current || assembleLatticeOnEnterRef.current
          ? smoothstepJS(0, 0.45, initialAssembleEase)
          : 1),
    };
    const pulseOpacityUniform = {
      value:
        initialFadeEase *
        (assembleOnEnterRef.current || assembleLatticeOnEnterRef.current
          ? smoothstepJS(0.25, 0.9, initialAssembleEase)
          : 1),
    };

    const disposables: Array<{ dispose: () => void }> = [];

    const sceneGroup = new THREE.Group();
    sceneGroup.scale.setScalar(scaleRef.current);

    // Optional background ambient star/particle field (Hero only, 500 pts)
    if (showBackgroundParticles) {
      const bgGeo = createBackgroundParticleField(500);
      const bgMat = createBackgroundParticleMaterial(
        bgOpacityUniform,
        pixelRatio,
        themeUniform
      );
      disposables.push(bgGeo, bgMat);
      const bgPoints = new THREE.Points(bgGeo, bgMat);
      bgPoints.renderOrder = 0;
      sceneGroup.add(bgPoints);
    }

    const orbitRoot = new THREE.Group();
    orbitRoot.scale.setScalar(0.94 + 0.06 * initialFadeEase);

    // Shared or fallback marble & shadow textures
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

    let shadowTex = currentAssets.shadowTex;
    let localShadowTex: THREE.DataTexture | null = null;
    if (!shadowTex) {
      localShadowTex = createMarbleShadowTexture();
      shadowTex = localShadowTex;
    }

    // 1. Marble Core (radius 0.5, polished ivory marble #EDE8DC)
    const coreGeo = new THREE.SphereGeometry(CORE_RADIUS, 64, 64);
    const coreMat = createNeuralCoreMarbleMaterial(
      colorMap,
      bumpMap,
      themeUniform
    );
    coreMat.envMapIntensity = isLight ? 0.65 : 0.85;
    if (currentAssets.envMap) {
      coreMat.envMap = currentAssets.envMap;
      coreMat.needsUpdate = true;
    }
    disposables.push(coreGeo, coreMat);

    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    coreMesh.renderOrder = 1;
    orbitRoot.add(coreMesh);

    // Soft shadow under the marble core on ivory sections
    const shadowGeo = new THREE.PlaneGeometry(1.75, 1.75);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.9 * initialFadeEase,
    });
    disposables.push(shadowGeo, shadowMat);

    const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
    shadowMesh.position.set(0, -0.92, -0.1);
    shadowMesh.rotation.x = -Math.PI / 2;
    shadowMesh.renderOrder = 0;
    sceneGroup.add(shadowMesh);

    // Neural Network container (handles breathing around sphere center)
    const networkGroup = new THREE.Group();
    orbitRoot.add(networkGroup);

    const graph = createNeuralCoreGraph();
    disposables.push(graph.edgesGeometry);

    // 2. 200 Nodes (1 InstancedMesh draw call)
    const nodeGeo = new THREE.SphereGeometry(1, 12, 10);
    const nodeMat = new THREE.MeshBasicMaterial({
      color: "#FFFFFF",
      toneMapped: false,
      transparent: true,
      opacity: 1,
    });
    disposables.push(nodeGeo, nodeMat);

    const nodesMesh = new THREE.InstancedMesh(nodeGeo, nodeMat, graph.nodeCount);
    nodesMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    nodesMesh.frustumCulled = false;
    nodesMesh.renderOrder = 3;
    networkGroup.add(nodesMesh);

    // 3. Edges (1 LineSegments draw call)
    const edgesMat = createNeuralEdgesMaterial(
      themeUniform,
      networkOpacityUniform
    );
    disposables.push(edgesMat);

    const edgesMesh = new THREE.LineSegments(graph.edgesGeometry, edgesMat);
    edgesMesh.frustumCulled = false;
    edgesMesh.renderOrder = 2;
    networkGroup.add(edgesMesh);

    // 4. 24 Volt Pulses + trailing dots (1 Points draw call)
    const pulseBuffers = createNeuralPulsesBuffers();
    const pulsesMat = createNeuralPulsesMaterial(
      themeUniform,
      pulseOpacityUniform,
      pixelRatio
    );
    disposables.push(pulseBuffers.geometry, pulsesMat);

    const pulsesMesh = new THREE.Points(pulseBuffers.geometry, pulsesMat);
    pulsesMesh.frustumCulled = false;
    pulsesMesh.renderOrder = 4;
    networkGroup.add(pulsesMesh);

    const { pulses, rand: pulseRand } = createInitialPulses(graph);

    sceneGroup.add(orbitRoot);
    host.add(sceneGroup);

    const handles: NeuralOrbitHandles = {
      sceneGroup,
      orbitRoot,
      networkGroup,
      coreMesh,
      coreMat,
      nodesMesh,
      nodeMat,
      edgesMesh,
      pulsesMesh,
      pulseGeo: pulseBuffers.geometry,
      pulsePositions: pulseBuffers.positions,
      pulseAlphas: pulseBuffers.alphas,
      pulseSizes: pulseBuffers.sizes,
      graph,
      nodeFlash: new Float32Array(graph.nodeCount),
      nodeProx: new Float32Array(graph.nodeCount),
      nodeCurrentPos: new Float32Array(graph.nodeCount * 3),
      pulses,
      pulseRand,
      shadowMesh,
      shadowMat,
      localColorMap,
      localBumpMap,
      localShadowTex,
      dissolveUniform,
      themeUniform,
      bgOpacityUniform,
      networkOpacityUniform,
      pulseOpacityUniform,
      assembleValue: initialAssembleEase,
    };
    handlesRef.current = handles;
    if (!scratchRef.current) {
      scratchRef.current = createFrameScratch();
    }

    // Populate initial instance matrices, instance colors, edges & pulses synchronously
    applyNeuralCoreState(
      handles,
      scratchRef.current,
      0,
      initialFadeEase,
      initialAssembleEase,
      initialDissolve,
      breathTimeRef.current,
      undefined,
      null,
      prefersReducedMotion,
      finePointer
    );

    fadeEaseRef.current = initialFadeEase;
    orbitScaleRef.current = handles.orbitRoot.scale.x;
    orbitRootRotationRef.current.copy(handles.orbitRoot.rotation);

    const projOutput = projectionOutputRef.current;
    if (projOutput?.current) {
      const cam = cameraRef.current;
      let wroteValid = false;
      if (cam) {
        cam.updateMatrixWorld();
        wroteValid = updateOrbitScreenProjection(
          handles,
          scratchRef.current,
          cam,
          projOutput.current
        );
      }
      if (!wroteValid) {
        const vp = viewportSizeRef.current;
        const rawAspect =
          cam instanceof THREE.PerspectiveCamera && cam.aspect > 0
            ? cam.aspect
            : vp.height > 0
              ? vp.width / vp.height
              : 1.2;
        const aspect = rawAspect > 0 ? rawAspect : 1.2;
        const minAspectFactor = Math.min(
          1,
          aspect / aspectThresholdRef.current
        );
        const desiredZ =
          baseCameraZRef.current / Math.max(0.75, minAspectFactor);
        const fovDeg =
          cam instanceof THREE.PerspectiveCamera && cam.fov > 0 ? cam.fov : 35;
        const halfHeight =
          Math.tan(THREE.MathUtils.degToRad(fovDeg) * 0.5) * desiredZ;
        const effectiveOuterRadius =
          1.35 *
          handles.sceneGroup.scale.x *
          handles.orbitRoot.scale.x *
          (1 + 0.08 * handles.dissolveUniform.value);
        const radiusNormY = effectiveOuterRadius / (2 * halfHeight);
        const radiusNormX = radiusNormY / aspect;
        projOutput.current.cxNorm = 0.5;
        projOutput.current.cyNorm = 0.5;
        projOutput.current.radiusNormX = radiusNormX;
        projOutput.current.radiusNormY = radiusNormY;
        projOutput.current.valid = true;
      }
    }

    return () => {
      const currentHandles = handlesRef.current;
      handlesRef.current = null;
      host.remove(sceneGroup);
      currentHandles?.localColorMap?.dispose();
      currentHandles?.localBumpMap?.dispose();
      currentHandles?.localShadowTex?.dispose();
      for (const item of disposables) {
        item.dispose();
      }
    };
  }, [
    applyNeuralCoreState,
    assembleOnEnter,
    dissolveRef,
    finePointer,
    prefersReducedMotion,
    showBackgroundParticles,
  ]);

  useEffect(() => {
    scaleRef.current = scale;
    handlesRef.current?.sceneGroup.scale.setScalar(scale);
  }, [scale]);

  useEffect(() => {
    themeRef.current = theme;
    const handles = handlesRef.current;
    if (!handles) return;

    const isLight = theme === "light";
    handles.themeUniform.value = isLight ? 1 : 0;
    handles.coreMat.envMapIntensity = isLight ? 0.65 : 0.85;

    const d = handles.dissolveUniform.value;
    const shadowWeight = Math.max(0, 1 - smoothstepJS(0.05, 0.92, d));
    handles.shadowMat.opacity =
      0.9 * shadowWeight * handles.bgOpacityUniform.value;
    handles.shadowMesh.visible =
      isLight &&
      d < 0.992 &&
      handles.shadowMat.opacity > 0.01 &&
      handles.bgOpacityUniform.value > 0.002;
  }, [theme]);

  useEffect(() => {
    assetsRef.current = assets;
    const handles = handlesRef.current;
    if (!handles) return;

    let marbleDirty = false;
    if (
      assets.marbleColorMap &&
      assets.marbleBumpMap &&
      (handles.coreMat.map !== assets.marbleColorMap ||
        handles.coreMat.bumpMap !== assets.marbleBumpMap)
    ) {
      handles.coreMat.map = assets.marbleColorMap;
      handles.coreMat.bumpMap = assets.marbleBumpMap;
      handles.localColorMap?.dispose();
      handles.localColorMap = null;
      handles.localBumpMap?.dispose();
      handles.localBumpMap = null;
      marbleDirty = true;
    }

    if (handles.coreMat.envMap !== assets.envMap) {
      handles.coreMat.envMap = assets.envMap;
      marbleDirty = true;
    }

    if (marbleDirty) {
      handles.coreMat.needsUpdate = true;
    }

    if (assets.shadowTex && handles.shadowMat.map !== assets.shadowTex) {
      handles.shadowMat.map = assets.shadowTex;
      handles.localShadowTex?.dispose();
      handles.localShadowTex = null;
      handles.shadowMat.needsUpdate = true;
    }
  }, [
    assets,
    assets.envMap,
    assets.marbleBumpMap,
    assets.marbleColorMap,
    assets.shadowTex,
  ]);

  const maxTiltRad = THREE.MathUtils.degToRad(maxTiltDeg);

  useFrame((state, delta) => {
    if (!activeRef.current) return;
    const handles = handlesRef.current;
    if (!scratchRef.current) {
      scratchRef.current = createFrameScratch();
    }
    const scratch = scratchRef.current;
    if (!handles) return;

    const dt = Math.min(delta, 0.1);
    breathTimeRef.current += dt;

    // Smooth entry fade & inward network assembly (~1.2s once entered && active)
    if (enteredRef.current) {
      if (fadeElapsedRef.current < 1) {
        fadeElapsedRef.current = Math.min(1, fadeElapsedRef.current + dt / 0.65);
      }
      if (
        (assembleOnEnterRef.current || assembleLatticeOnEnterRef.current) &&
        assembleElapsedRef.current < 1
      ) {
        assembleElapsedRef.current = Math.min(
          1,
          assembleElapsedRef.current + dt / 1.2
        );
      }
    }

    const fadeEase = 1 - Math.pow(1 - fadeElapsedRef.current, 3);
    const assembleEase =
      assembleOnEnterRef.current || assembleLatticeOnEnterRef.current
        ? 1 - Math.pow(1 - assembleElapsedRef.current, 3)
        : 1;
    handles.assembleValue = assembleEase;

    const targetDissolve = THREE.MathUtils.clamp(
      dissolveRef ? dissolveRef.current : staticDissolveRef.current,
      0,
      1
    );
    handles.dissolveUniform.value = prefersReducedMotion
      ? targetDissolve
      : THREE.MathUtils.lerp(
          handles.dissolveUniform.value,
          targetDissolve,
          1 - Math.exp(-dt * 10)
        );

    // Slow auto-rotation (0.05 rad/s), pointer-follow tilt (<= 6 deg), damped drag (+/- 20 deg)
    if (!prefersReducedMotion) {
      autoRotYRef.current += dt * autoRotateSpeed;
    }
    const hp = pointerRef?.current;
    const targetRotY =
      autoRotYRef.current + (hp ? hp.pointerX * maxTiltRad + hp.dragRotY : 0);
    const pointerTiltX = hp ? hp.pointerY * maxTiltRad : 0;
    const dragRotX = hp ? hp.dragRotX : 0;
    const targetRotX = THREE.MathUtils.clamp(
      pointerTiltX + dragRotX,
      -MAX_PITCH_RAD,
      MAX_PITCH_RAD
    );

    const damp = 1 - Math.exp(-dt * 8);
    handles.orbitRoot.rotation.y = prefersReducedMotion
      ? targetRotY
      : THREE.MathUtils.lerp(handles.orbitRoot.rotation.y, targetRotY, damp);
    handles.orbitRoot.rotation.x = prefersReducedMotion
      ? targetRotX
      : THREE.MathUtils.lerp(handles.orbitRoot.rotation.x, targetRotX, damp);
    handles.orbitRoot.scale.setScalar(0.94 + 0.06 * fadeEase);

    fadeEaseRef.current = fadeEase;
    orbitScaleRef.current = handles.orbitRoot.scale.x;
    orbitRootRotationRef.current.copy(handles.orbitRoot.rotation);

    const currentDock = activeDockRef.current;
    if (currentDock === null) {
      lastTriggeredDockRef.current = null;
    } else if (
      currentDock !== lastTriggeredDockRef.current &&
      !prefersReducedMotion
    ) {
      lastTriggeredDockRef.current = currentDock;
      triggerDockNodeFlash(handles, scratch, state.camera, currentDock);
    }

    // Apply Neural Core nodes, edges, pulses, breathing, pointer proximity, and dissolve
    applyNeuralCoreState(
      handles,
      scratch,
      dt,
      fadeEase,
      assembleEase,
      handles.dissolveUniform.value,
      breathTimeRef.current,
      hp,
      state.camera,
      prefersReducedMotion,
      finePointer
    );

    // Fit cleanly inside the view at every desktop aspect without touching corners
    const rawAspect =
      state.camera instanceof THREE.PerspectiveCamera && state.camera.aspect > 0
        ? state.camera.aspect
        : state.viewport.aspect;
    const aspect = rawAspect > 0 ? rawAspect : 1;
    const minAspectFactor = Math.min(1, aspect / aspectThreshold);
    const desiredZ = baseCameraZ / Math.max(0.75, minAspectFactor);
    if (Math.abs(state.camera.position.z - desiredZ) > 0.01) {
      state.camera.position.z = desiredZ;
      state.camera.updateProjectionMatrix();
      state.camera.updateMatrixWorld();
    }

    const projOutput = projectionOutputRef.current;
    if (projOutput?.current) {
      updateOrbitScreenProjection(
        handles,
        scratch,
        state.camera,
        projOutput.current
      );
    }
  });

  const isLight = theme === "light";

  return (
    <group ref={hostRef}>
      {/* One key light, one rim light, plus gentle soft bounce & shared PMREM envMap */}
      <ambientLight intensity={isLight ? 0.36 : 0.28} color="#F3EFE6" />
      <directionalLight
        position={[-3.6, 3.2, 4.4]}
        intensity={isLight ? 1.85 : 2.2}
        color="#FFFDF8"
      />
      <directionalLight
        position={[3.6, 2.0, -3.8]}
        intensity={isLight ? 1.15 : 1.45}
        color="#F3EFE6"
      />
      {(ACADEMY_CONFIG.connectorStyle as ConnectorStyle) === "legacy" &&
        showSatellites && (
          <Suspense fallback={null}>
            <LazyOrbitRingSatellitesLegacy
              orbitRootRotationRef={orbitRootRotationRef}
              fadeEaseRef={fadeEaseRef}
              orbitScaleRef={orbitScaleRef}
              scale={scale}
              theme={theme}
              showSatellites={showSatellites}
              satellitePointsRef={satellitePointsRef}
              active={active}
            />
          </Suspense>
        )}
    </group>
  );
}

export function Orbit(props: OrbitProps) {
  if ((ACADEMY_CONFIG.heroModel as HeroModelVariant) === "legacy") {
    return (
      <Suspense fallback={null}>
        <LazyOrbitLegacy {...props} />
      </Suspense>
    );
  }
  return <OrbitNeuralCore {...props} />;
}
