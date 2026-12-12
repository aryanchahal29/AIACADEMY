"use client";

import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { ACADEMY_CONFIG } from "@/config/academy";
import { useSharedWebGL } from "@/components/three/SharedWebGLRoot";
import { createMarbleTextures } from "@/components/three/orbitMaterials";

export interface PathStairsProps {
  /** Whether the path card is currently visible in the viewport */
  active: boolean;
  /** Zero-based index (0..3) of the current stepper node */
  currentStep: number;
  /** Highest reached step index (-1 when none reached yet, 0..3 otherwise) */
  maxReachedStep: number;
  /** Optional preview step index (0..3) from label hover/focus */
  previewStep: number | null;
  /** Reference to the card element whose CSS background token is sampled */
  cardElementRef: React.RefObject<HTMLElement | null>;
}

const STEP_WIDTH = 0.75;
const STEP_DEPTH = 1.0;
const STEP_GAP = 0.05;
const STEP_HEIGHTS = [0.4, 0.8, 1.2, 1.6] as const;
const MARBLE_RADIUS = 0.06;
const LATTICE_SEG_TARGET = 0.2;
const NODE_RADIUS = 0.018;
const MARKER_RADIUS = 0.17;
const Y_FLOOR = -0.76;
const GROUP_SCALE = 0.88;

// +35deg object yaw corresponds to a -35deg 3/4 camera angle from front-left
// so shorter foreground steps never hide behind taller ones as they climb right.
const BASE_YAW = THREE.MathUtils.degToRad(35);
const BASE_PITCH = THREE.MathUtils.degToRad(14);
const SWAY_AMPLITUDE = THREE.MathUtils.degToRad(18);
const SWAY_PERIOD_SEC = 14;
const POINTER_TILT_MAX = THREE.MathUtils.degToRad(5);
const MIN_YAW = THREE.MathUtils.degToRad(12);
const MAX_YAW = THREE.MathUtils.degToRad(58);

const ENTRANCE_OFFSET_Y = -0.3;
const ENTRANCE_STAGGER_SEC = 0.12;
const ENTRANCE_DURATION_SEC = 0.62;

const HOP_DURATION_SEC = 0.55;
const HOP_HEIGHT = 0.35;
const SQUASH_DURATION_SEC = 0.12;
const SQUASH_MIN_SCALE_Y = 0.9;
const IDLE_BOB_AMPLITUDE = 0.02;
const IDLE_BOB_PERIOD_SEC = 3.0;
const LATTICE_DRAW_DURATION_SEC = 0.6;

const INK_COLOR = new THREE.Color("#0B0B0C");
const MARBLE_REACHED_SURFACE = new THREE.Color("#E4DDCD");
// Base RGB baked inside createMarbleTextures() (#EDE8DC) so map * color stays accurate
const MARBLE_TEX_BASE = new THREE.Color(237 / 255, 232 / 255, 220 / 255);
const MARBLE_BASE_COLOR = new THREE.Color(
  MARBLE_REACHED_SURFACE.r / MARBLE_TEX_BASE.r,
  MARBLE_REACHED_SURFACE.g / MARBLE_TEX_BASE.g,
  MARBLE_REACHED_SURFACE.b / MARBLE_TEX_BASE.b
);
const VOLT_COLOR = new THREE.Color("#D4FF3F");

const totalStepsSpan =
  STEP_HEIGHTS.length * STEP_WIDTH + (STEP_HEIGHTS.length - 1) * STEP_GAP;
const STEP_CENTERS_X = STEP_HEIGHTS.map(
  (_, i) => -totalStepsSpan / 2 + STEP_WIDTH / 2 + i * (STEP_WIDTH + STEP_GAP)
);

/** Evaluates CSS `cubic-bezier(0.22, 1, 0.36, 1)` with binary search on parameter u. */
function easeEditorial(t: number): number {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  const x1 = 0.22;
  const y1 = 1.0;
  const x2 = 0.36;
  const y2 = 1.0;

  let lo = 0;
  let hi = 1;
  let u = t;
  for (let i = 0; i < 12; i++) {
    u = (lo + hi) * 0.5;
    const inv = 1 - u;
    const x =
      3 * inv * inv * u * x1 + 3 * inv * u * u * x2 + u * u * u;
    if (x < t) lo = u;
    else hi = u;
  }
  const inv = 1 - u;
  return 3 * inv * inv * u * y1 + 3 * inv * u * u * y2 + u * u * u;
}

function easeInOutQuad(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2;
}

/**
 * Builds crisp 1px outer silhouette edge segments (12 rounded edges + 8 corner arcs)
 * hugging the surface of RoundedBoxGeometry(w, h, d, segments, r) with zero bevel hatching.
 */
function buildRoundedBoxOutlineGeometry(
  w: number,
  h: number,
  d: number,
  r: number,
  centerX: number,
  centerY: number
): THREE.BufferGeometry {
  const bias = 0.0012;
  const hx = w / 2 + bias;
  const hy = h / 2 + bias;
  const hz = d / 2 + bias;
  const rr = Math.min(r, hx * 0.45, hy * 0.45, hz * 0.45);
  const cx = hx - rr;
  const cy = hy - rr;
  const cz = hz - rr;
  const ridgeOffset = rr * Math.SQRT1_2;
  const cornerScalar = rr / Math.sqrt(3);

  const verts: number[] = [];
  const pushSeg = (
    x0: number,
    y0: number,
    z0: number,
    x1: number,
    y1: number,
    z1: number
  ) => {
    verts.push(x0 + centerX, y0 + centerY, z0, x1 + centerX, y1 + centerY, z1);
  };

  // 4 edges parallel to X, 4 parallel to Y, 4 parallel to Z along the 45deg bevel ridges
  for (const sy of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const oy = sy * (cy + ridgeOffset);
      const oz = sz * (cz + ridgeOffset);
      pushSeg(-cx, oy, oz, cx, oy, oz);
    }
  }
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const ox = sx * (cx + ridgeOffset);
      const oz = sz * (cz + ridgeOffset);
      pushSeg(ox, -cy, oz, ox, cy, oz);
    }
  }
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      const ox = sx * (cx + ridgeOffset);
      const oy = sy * (cy + ridgeOffset);
      pushSeg(ox, oy, -cz, ox, oy, cz);
    }
  }

  // Smooth corner arcs joining the 3 incident ridge ends to the spherical corner summit
  const vSum = new THREE.Vector3();
  const vRidge = new THREE.Vector3();
  const vMid = new THREE.Vector3();
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const bx = sx * cx;
        const by = sy * cy;
        const bz = sz * cz;
        vSum.set(sx * cornerScalar, sy * cornerScalar, sz * cornerScalar);

        const ridgeDirs: [number, number, number][] = [
          [0, sy * ridgeOffset, sz * ridgeOffset],
          [sx * ridgeOffset, 0, sz * ridgeOffset],
          [sx * ridgeOffset, sy * ridgeOffset, 0],
        ];
        for (const [rx, ry, rz] of ridgeDirs) {
          vRidge.set(rx, ry, rz);
          vMid.copy(vRidge).lerp(vSum, 0.5).normalize().multiplyScalar(rr);
          pushSeg(
            bx + vRidge.x,
            by + vRidge.y,
            bz + vRidge.z,
            bx + vMid.x,
            by + vMid.y,
            bz + vMid.z
          );
          pushSeg(
            bx + vMid.x,
            by + vMid.y,
            bz + vMid.z,
            bx + vSum.x,
            by + vSum.y,
            bz + vSum.z
          );
        }
      }
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
  return geo;
}

/**
 * Generates sorted bottom-to-top wireframe segments for one lattice box step so
 * setDrawRange / groups animate clean upward line reveal.
 */
function buildSortedLatticeStepPositions(
  width: number,
  height: number,
  depth: number,
  centerX: number,
  floorY: number
): Float32Array {
  const segX = Math.max(1, Math.round(width / LATTICE_SEG_TARGET));
  const segY = Math.max(1, Math.round(height / LATTICE_SEG_TARGET));
  const segZ = Math.max(1, Math.round(depth / LATTICE_SEG_TARGET));

  const box = new THREE.BoxGeometry(width, height, depth, segX, segY, segZ);
  const wf = new THREE.WireframeGeometry(box);
  box.dispose();

  const raw = wf.attributes.position.array as Float32Array;
  const segCount = Math.floor(raw.length / 6);
  const offsetY = floorY + height / 2;

  const segments: {
    ax: number;
    ay: number;
    az: number;
    bx: number;
    by: number;
    bz: number;
    minY: number;
    maxY: number;
    midX: number;
  }[] = [];

  for (let s = 0; s < segCount; s++) {
    const i = s * 6;
    const ax = raw[i] + centerX;
    const ay = raw[i + 1] + offsetY;
    const az = raw[i + 2];
    const bx = raw[i + 3] + centerX;
    const by = raw[i + 4] + offsetY;
    const bz = raw[i + 5];
    segments.push({
      ax,
      ay,
      az,
      bx,
      by,
      bz,
      minY: Math.min(ay, by),
      maxY: Math.max(ay, by),
      midX: (ax + bx) * 0.5,
    });
  }
  wf.dispose();

  segments.sort(
    (a, b) => a.minY - b.minY || a.maxY - b.maxY || a.midX - b.midX
  );

  const sorted = new Float32Array(segCount * 6);
  for (let s = 0; s < segCount; s++) {
    const seg = segments[s];
    const i = s * 6;
    sorted[i] = seg.ax;
    sorted[i + 1] = seg.ay;
    sorted[i + 2] = seg.az;
    sorted[i + 3] = seg.bx;
    sorted[i + 4] = seg.by;
    sorted[i + 5] = seg.bz;
  }
  return sorted;
}

/**
 * Resolves the card background color dynamically from its computed CSS token
 * without hard-coding a fallback hex string.
 */
function resolveCardBgColor(el: HTMLElement | null): THREE.Color {
  const color = new THREE.Color();
  if (typeof window === "undefined") return color;
  const target =
    el ??
    (document.getElementById("courses") as HTMLElement | null) ??
    document.documentElement;
  const style = getComputedStyle(target);
  const cssVar = style.getPropertyValue("--surface-card").trim();
  if (cssVar) {
    color.set(cssVar);
    return color;
  }
  const computedBg = style.backgroundColor;
  if (computedBg && computedBg !== "rgba(0, 0, 0, 0)" && computedBg !== "transparent") {
    color.set(computedBg);
  }
  return color;
}

export function PathStairs({
  active,
  currentStep,
  maxReachedStep,
  previewStep,
  cardElementRef,
}: PathStairsProps) {
  const { assets } = useSharedWebGL();
  const { invalidate } = useThree();

  const pitchGroupRef = useRef<THREE.Group | null>(null);
  const yawGroupRef = useRef<THREE.Group | null>(null);
  const shadowsInstancedRef = useRef<THREE.InstancedMesh | null>(null);
  const cornersInstancedRef = useRef<THREE.InstancedMesh | null>(null);
  const markerMeshRef = useRef<THREE.Mesh | null>(null);
  const latticeLineRef = useRef<THREE.LineSegments | null>(null);
  const marbleOutlinesRef = useRef<THREE.LineSegments | null>(null);

  const cardBgColorRef = useRef<THREE.Color>(new THREE.Color());
  const hasCardBgRef = useRef(false);
  const reducedMotionRef = useRef(false);

  // Pointer tilt target & current state (radians, pointer-fine only)
  const pointerFineRef = useRef(false);
  const targetTiltRef = useRef({ yaw: 0, pitch: 0 });
  const currentTiltRef = useRef({ yaw: 0, pitch: 0 });

  // Viewport entrance stagger (runs once on first entry unless reduced motion)
  const entranceStartedRef = useRef(false);
  const entranceCompletedRef = useRef(false);
  const entranceClockRef = useRef(0);
  const stepRiseRef = useRef<[number, number, number, number]>([0, 0, 0, 0]);

  // Lattice per-step draw-in progress [0..1]
  const latticeDrawRef = useRef<[number, number]>([0, 0]);
  const prevLatticeReachedRef = useRef<[boolean, boolean]>([false, false]);

  // Volt marker hop & squash state
  const targetMarkerStep = Math.max(
    0,
    Math.min(3, previewStep !== null ? previewStep : currentStep)
  );
  const markerStateRef = useRef({
    initialized: false,
    settledStep: 0,
    hopping: false,
    hopElapsed: 0,
    fromX: STEP_CENTERS_X[0],
    fromTopY: Y_FLOOR + STEP_HEIGHTS[0],
    toX: STEP_CENTERS_X[0],
    toTopY: Y_FLOOR + STEP_HEIGHTS[0],
    toStep: 0,
    squashTimer: -1,
    idleTime: 0,
  });

  // Read CSS background color and media queries on mount
  useEffect(() => {
    cardBgColorRef.current = resolveCardBgColor(cardElementRef.current);
    hasCardBgRef.current = true;

    const rmQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const fineQuery = window.matchMedia("(pointer: fine)");

    const updateRM = () => {
      reducedMotionRef.current = rmQuery.matches;
      invalidate();
    };
    const updateFine = () => {
      pointerFineRef.current = fineQuery.matches;
      if (!fineQuery.matches) {
        targetTiltRef.current.yaw = 0;
        targetTiltRef.current.pitch = 0;
      }
    };

    updateRM();
    updateFine();
    rmQuery.addEventListener("change", updateRM);
    fineQuery.addEventListener("change", updateFine);
    return () => {
      rmQuery.removeEventListener("change", updateRM);
      fineQuery.removeEventListener("change", updateFine);
    };
  }, [cardElementRef, invalidate]);

  // Passive window pointermove for subtle <= 5deg pointer tilt (pointer-fine only)
  useEffect(() => {
    if (!active) return;
    const onPointerMove = (e: PointerEvent) => {
      if (!pointerFineRef.current || reducedMotionRef.current) return;
      const card = cardElementRef.current;
      let nx = 0;
      let ny = 0;
      if (card) {
        const rect = card.getBoundingClientRect();
        const cx = rect.left + rect.width * 0.5;
        const cy = rect.top + rect.height * 0.5;
        const halfW = Math.max(240, rect.width * 0.65);
        const halfH = Math.max(180, rect.height * 0.65);
        nx = Math.max(-1, Math.min(1, (e.clientX - cx) / halfW));
        ny = Math.max(-1, Math.min(1, (e.clientY - cy) / halfH));
      } else {
        nx = Math.max(-1, Math.min(1, (e.clientX / window.innerWidth) * 2 - 1));
        ny = Math.max(-1, Math.min(1, (e.clientY / window.innerHeight) * 2 - 1));
      }
      targetTiltRef.current.yaw = nx * POINTER_TILT_MAX;
      targetTiltRef.current.pitch = ny * POINTER_TILT_MAX;
    };
    const onPointerLeave = () => {
      targetTiltRef.current.yaw = 0;
      targetTiltRef.current.pitch = 0;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("mouseleave", onPointerLeave, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("mouseleave", onPointerLeave);
    };
  }, [active, cardElementRef]);

  // Trigger entrance rise once when the card first becomes visible
  useEffect(() => {
    if (!active) return;
    if (!entranceStartedRef.current) {
      entranceStartedRef.current = true;
      if (reducedMotionRef.current) {
        entranceCompletedRef.current = true;
        stepRiseRef.current = [0, 0, 0, 0];
      } else {
        entranceClockRef.current = 0;
        stepRiseRef.current = [
          ENTRANCE_OFFSET_Y,
          ENTRANCE_OFFSET_Y,
          ENTRANCE_OFFSET_Y,
          ENTRANCE_OFFSET_Y,
        ];
      }
    }
    invalidate();
  }, [active, invalidate]);

  // Trigger Volt marker hop when targetMarkerStep changes
  useEffect(() => {
    const st = markerStateRef.current;
    const destX = STEP_CENTERS_X[targetMarkerStep];
    const destTopY = Y_FLOOR + STEP_HEIGHTS[targetMarkerStep];

    if (!st.initialized || reducedMotionRef.current) {
      st.initialized = true;
      st.settledStep = targetMarkerStep;
      st.toStep = targetMarkerStep;
      st.hopping = false;
      st.hopElapsed = 0;
      st.squashTimer = -1;
      st.fromX = destX;
      st.fromTopY = destTopY;
      st.toX = destX;
      st.toTopY = destTopY;
      invalidate();
      return;
    }

    if (targetMarkerStep !== st.toStep) {
      // Compute current live position as new hop origin so rapid changes never teleport
      const curX = st.hopping
        ? THREE.MathUtils.lerp(
            st.fromX,
            st.toX,
            easeInOutQuad(st.hopElapsed / HOP_DURATION_SEC)
          )
        : STEP_CENTERS_X[st.settledStep];
      const curTopY = st.hopping
        ? THREE.MathUtils.lerp(
            st.fromTopY,
            st.toTopY,
            easeInOutQuad(st.hopElapsed / HOP_DURATION_SEC)
          ) +
          4 *
            easeInOutQuad(st.hopElapsed / HOP_DURATION_SEC) *
            (1 - easeInOutQuad(st.hopElapsed / HOP_DURATION_SEC)) *
            HOP_HEIGHT
        : Y_FLOOR + STEP_HEIGHTS[st.settledStep];

      st.fromX = curX;
      st.fromTopY = curTopY;
      st.toX = destX;
      st.toTopY = destTopY;
      st.toStep = targetMarkerStep;
      st.hopping = true;
      st.hopElapsed = 0;
      st.squashTimer = -1;
      invalidate();
    }
  }, [targetMarkerStep, invalidate]);

  // Build all geometries, materials, and metadata once; reuse shared textures safely
  const sceneObjects = useMemo(() => {
    const stepConfigs = ACADEMY_CONFIG.pathSteps.slice(0, 4);
    const localTex =
      assets.marbleColorMap && assets.marbleBumpMap
        ? null
        : createMarbleTextures();
    const colorMap = assets.marbleColorMap ?? localTex!.colorMap;
    const bumpMap = assets.marbleBumpMap ?? localTex!.bumpMap;

    const marbleIndices: number[] = [];
    const latticeIndices: number[] = [];
    stepConfigs.forEach((cfg, idx) => {
      if (cfg.style === "lattice") latticeIndices.push(idx);
      else marbleIndices.push(idx);
    });

    // 1. Marble Step geometries + materials
    const marbleItems = marbleIndices.map((idx) => {
      const h = STEP_HEIGHTS[idx];
      const geo = new RoundedBoxGeometry(
        STEP_WIDTH,
        h,
        STEP_DEPTH,
        2,
        MARBLE_RADIUS
      );
      const mat = new THREE.MeshPhysicalMaterial({
        color: MARBLE_BASE_COLOR.clone(),
        map: colorMap,
        bumpMap,
        bumpScale: 0.011,
        roughness: 0.35,
        metalness: 0.03,
        clearcoat: 0.4,
        clearcoatRoughness: 0.25,
        envMap: assets.envMap,
        envMapIntensity: 0.65,
      });
      return {
        stepIdx: idx,
        baseX: STEP_CENTERS_X[idx],
        baseY: Y_FLOOR + h / 2,
        geo,
        mat,
      };
    });

    // 2. Marble 1px Edge Outlines merged into ONE LineSegments with per-step color/rise sync
    const outlinePieces = marbleIndices.map((idx) => {
      const h = STEP_HEIGHTS[idx];
      const g = buildRoundedBoxOutlineGeometry(
        STEP_WIDTH,
        h,
        STEP_DEPTH,
        MARBLE_RADIUS,
        STEP_CENTERS_X[idx],
        Y_FLOOR + h / 2
      );
      return { idx, geo: g };
    });
    const marbleOutlinesGeo = mergeGeometries(
      outlinePieces.map((p) => p.geo),
      false
    );
    outlinePieces.forEach((p) => p.geo.dispose());

    const outlinePosAttr = marbleOutlinesGeo.attributes
      .position as THREE.BufferAttribute;
    const outlineVertCount = outlinePosAttr.count;
    const outlineBasePositions = new Float32Array(outlinePosAttr.array);
    const outlineStepIds = new Uint8Array(outlineVertCount);
    const outlineColors = new Float32Array(outlineVertCount * 3);

    // Map each half of the merged geometry back to its step index cleanly
    const halfVerts = Math.floor(outlineVertCount / Math.max(1, marbleIndices.length));
    for (let v = 0; v < outlineVertCount; v++) {
      const pieceIdx = Math.min(
        marbleIndices.length - 1,
        Math.floor(v / Math.max(1, halfVerts))
      );
      outlineStepIds[v] = marbleIndices[pieceIdx] ?? 0;
      outlineColors[v * 3] = INK_COLOR.r;
      outlineColors[v * 3 + 1] = INK_COLOR.g;
      outlineColors[v * 3 + 2] = INK_COLOR.b;
    }
    marbleOutlinesGeo.setAttribute(
      "color",
      new THREE.BufferAttribute(outlineColors, 3)
    );
    const marbleOutlinesMat = new THREE.LineBasicMaterial({
      color: 0xffffff,
      vertexColors: true,
      transparent: true,
      opacity: 0.18,
      depthWrite: false,
    });

    // 3. Lattice Steps 3 & 4 as ONE LineSegments (WireframeGeometry sorted bottom-to-top)
    const latticeSlices = latticeIndices.map((idx) => {
      const h = STEP_HEIGHTS[idx];
      const sorted = buildSortedLatticeStepPositions(
        STEP_WIDTH,
        h,
        STEP_DEPTH,
        STEP_CENTERS_X[idx],
        Y_FLOOR
      );
      return { idx, sorted, vertCount: sorted.length / 3 };
    });

    const totalLatticeVerts = latticeSlices.reduce(
      (sum, s) => sum + s.vertCount,
      0
    );
    const latticeBasePositions = new Float32Array(totalLatticeVerts * 3);
    const latticeVertRanges: { idx: number; start: number; count: number }[] = [];
    let cursor = 0;
    for (const slice of latticeSlices) {
      latticeBasePositions.set(slice.sorted, cursor * 3);
      latticeVertRanges.push({
        idx: slice.idx,
        start: cursor,
        count: slice.vertCount,
      });
      cursor += slice.vertCount;
    }

    const latticeGeo = new THREE.BufferGeometry();
    latticeGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(new Float32Array(latticeBasePositions), 3)
    );
    latticeGeo.setDrawRange(0, totalLatticeVerts);

    const latticeReachedMat = new THREE.LineBasicMaterial({
      color: INK_COLOR.clone(),
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    });
    const latticeUnreachedMat = new THREE.LineBasicMaterial({
      color: INK_COLOR.clone(),
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    });

    // 4. Lattice corner vertex nodes (radius 0.018, 8 corners per lattice step = 16 instances)
    const cornerPositions: {
      stepIdx: number;
      x: number;
      y: number;
      z: number;
    }[] = [];
    for (const idx of latticeIndices) {
      const cx = STEP_CENTERS_X[idx];
      const h = STEP_HEIGHTS[idx];
      for (const sx of [-1, 1]) {
        for (const sy of [0, h]) {
          for (const sz of [-1, 1]) {
            cornerPositions.push({
              stepIdx: idx,
              x: cx + sx * (STEP_WIDTH * 0.5),
              y: Y_FLOOR + sy,
              z: sz * (STEP_DEPTH * 0.5),
            });
          }
        }
      }
    }
    const cornerGeo = new THREE.SphereGeometry(NODE_RADIUS, 10, 8);
    const cornerMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      toneMapped: false,
    });

    // 5. Volt glossy marker sphere (radius 0.17)
    const markerGeo = new THREE.SphereGeometry(MARKER_RADIUS, 28, 20);
    const markerMat = new THREE.MeshPhysicalMaterial({
      color: VOLT_COLOR.clone(),
      roughness: 0.18,
      metalness: 0.04,
      clearcoat: 0.78,
      clearcoatRoughness: 0.14,
      envMap: assets.envMap,
      envMapIntensity: 0.9,
    });

    // 6. Soft Contact Shadows (Floor Ink 14% + Marker Ink 20%) in ONE InstancedMesh (1 draw call)
    const shadowGeo = new THREE.PlaneGeometry(1, 1);
    shadowGeo.rotateX(-Math.PI / 2);
    const shadowAlphas = new Float32Array([0.14, 0.2]);
    const shadowAlphaAttr = new THREE.InstancedBufferAttribute(
      shadowAlphas,
      1
    );
    shadowGeo.setAttribute("aAlpha", shadowAlphaAttr);

    const shadowMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uInkColor: { value: INK_COLOR.clone() },
      },
      vertexShader: `
        attribute float aAlpha;
        varying vec2 vUv;
        varying float vAlpha;
        void main() {
          vUv = uv;
          vAlpha = aAlpha;
          vec4 mvPosition = modelViewMatrix * instanceMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        uniform vec3 uInkColor;
        varying vec2 vUv;
        varying float vAlpha;
        void main() {
          vec2 d = (vUv - 0.5) * 2.0;
          float dist = min(1.0, length(d));
          float falloff = pow(1.0 - dist, 2.2);
          gl_FragColor = vec4(uInkColor, falloff * vAlpha);
        }
      `,
    });

    return {
      localTex,
      marbleItems,
      marbleOutlinesGeo,
      marbleOutlinesMat,
      outlineBasePositions,
      outlineStepIds,
      latticeGeo,
      latticeBasePositions,
      latticeVertRanges,
      totalLatticeVerts,
      latticeReachedMat,
      latticeUnreachedMat,
      latticeMaterials: [latticeReachedMat, latticeUnreachedMat],
      cornerPositions,
      cornerGeo,
      cornerMat,
      markerGeo,
      markerMat,
      shadowGeo,
      shadowMat,
      shadowAlphaAttr,
    };
  }, [assets.marbleColorMap, assets.marbleBumpMap, assets.envMap]);

  // Initialize instanced matrices & colors once mounted, and dispose ALL created resources on unmount
  useEffect(() => {
    const corners = cornersInstancedRef.current;
    if (corners) {
      const dummy = new THREE.Object3D();
      sceneObjects.cornerPositions.forEach((pt, i) => {
        dummy.position.set(pt.x, pt.y, pt.z);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        corners.setMatrixAt(i, dummy.matrix);
        corners.setColorAt(i, INK_COLOR);
      });
      corners.instanceMatrix.needsUpdate = true;
      if (corners.instanceColor) corners.instanceColor.needsUpdate = true;
    }

    const shadows = shadowsInstancedRef.current;
    if (shadows) {
      const dummy = new THREE.Object3D();
      // Instance 0: floor contact shadow under whole staircase group
      dummy.position.set(0, Y_FLOOR - 0.005, 0);
      dummy.scale.set(3.85, 1, 1.75);
      dummy.updateMatrix();
      shadows.setMatrixAt(0, dummy.matrix);
      // Instance 1: marker contact shadow directly under marker sphere
      dummy.position.set(
        STEP_CENTERS_X[0],
        Y_FLOOR + STEP_HEIGHTS[0] + 0.004,
        0
      );
      dummy.scale.set(0.44, 1, 0.44);
      dummy.updateMatrix();
      shadows.setMatrixAt(1, dummy.matrix);
      shadows.instanceMatrix.needsUpdate = true;
    }

    return () => {
      sceneObjects.marbleItems.forEach((m) => {
        m.geo.dispose();
        m.mat.dispose();
      });
      sceneObjects.marbleOutlinesGeo.dispose();
      sceneObjects.marbleOutlinesMat.dispose();
      sceneObjects.latticeGeo.dispose();
      sceneObjects.latticeReachedMat.dispose();
      sceneObjects.latticeUnreachedMat.dispose();
      sceneObjects.cornerGeo.dispose();
      sceneObjects.cornerMat.dispose();
      sceneObjects.markerGeo.dispose();
      sceneObjects.markerMat.dispose();
      sceneObjects.shadowGeo.dispose();
      sceneObjects.shadowMat.dispose();
      if (sceneObjects.localTex) {
        sceneObjects.localTex.colorMap.dispose();
        sceneObjects.localTex.bumpMap.dispose();
      }
    };
  }, [sceneObjects]);

  const tmpMatrixRef = useRef<THREE.Matrix4>(new THREE.Matrix4());
  const tmpColorRef = useRef<THREE.Color>(new THREE.Color());

  // Re-usable per-frame animation update
  useFrame((state, delta) => {
    const tmpMatrix = tmpMatrixRef.current;
    const tmpColor = tmpColorRef.current;
    const dt = Math.min(delta, 0.05);
    const reduced = reducedMotionRef.current;
    if (!hasCardBgRef.current) {
      cardBgColorRef.current = resolveCardBgColor(cardElementRef.current);
      hasCardBgRef.current = true;
    }
    const cardBg = cardBgColorRef.current;

    // 1. Viewport staggered entrance rise (0.3 -> 0, 120ms stagger, once only)
    if (entranceStartedRef.current && !entranceCompletedRef.current) {
      if (reduced) {
        stepRiseRef.current = [0, 0, 0, 0];
        entranceCompletedRef.current = true;
      } else {
        entranceClockRef.current += dt;
        let allDone = true;
        for (let i = 0; i < 4; i++) {
          const localT =
            (entranceClockRef.current - i * ENTRANCE_STAGGER_SEC) /
            ENTRANCE_DURATION_SEC;
          if (localT < 1) allDone = false;
          const eased = easeEditorial(Math.max(0, Math.min(1, localT)));
          stepRiseRef.current[i] = ENTRANCE_OFFSET_Y * (1 - eased);
        }
        if (allDone) {
          stepRiseRef.current = [0, 0, 0, 0];
          entranceCompletedRef.current = true;
        }
      }
    }

    // 2. Yaw sway (±18°, ~14s sine) + fine pointer tilt (<= 5°), never edge-on
    const elapsed = state.clock.elapsedTime;
    const swayYaw = reduced
      ? 0
      : Math.sin((elapsed * Math.PI * 2) / SWAY_PERIOD_SEC) * SWAY_AMPLITUDE;

    if (!reduced && pointerFineRef.current) {
      const k = 1 - Math.exp(-7.5 * dt);
      currentTiltRef.current.yaw +=
        (targetTiltRef.current.yaw - currentTiltRef.current.yaw) * k;
      currentTiltRef.current.pitch +=
        (targetTiltRef.current.pitch - currentTiltRef.current.pitch) * k;
    } else {
      currentTiltRef.current.yaw = 0;
      currentTiltRef.current.pitch = 0;
    }

    if (pitchGroupRef.current && yawGroupRef.current) {
      pitchGroupRef.current.rotation.x =
        BASE_PITCH + currentTiltRef.current.pitch;
      yawGroupRef.current.rotation.y = THREE.MathUtils.clamp(
        BASE_YAW + swayYaw + currentTiltRef.current.yaw,
        MIN_YAW,
        MAX_YAW
      );
    }

    // 3. Reached vs unreached color blending (45% toward cardBg, never via opacity)
    const isStepReached = (idx: number) => reduced || maxReachedStep >= idx;

    // 3a. Marble step meshes
    const marbleChildren = yawGroupRef.current?.children;
    if (marbleChildren) {
      for (let i = 0; i < sceneObjects.marbleItems.length; i++) {
        const item = sceneObjects.marbleItems[i];
        const riseY = stepRiseRef.current[item.stepIdx];
        const reached = isStepReached(item.stepIdx);
        tmpColor.copy(MARBLE_REACHED_SURFACE);
        if (!reached) tmpColor.lerp(cardBg, 0.45);
        const mesh = yawGroupRef.current?.getObjectByName(
          `marble-step-${item.stepIdx}`
        ) as THREE.Mesh | undefined;
        if (mesh) {
          mesh.position.y = item.baseY + riseY;
          const mat = mesh.material as THREE.MeshPhysicalMaterial;
          mat.color.setRGB(
            tmpColor.r / MARBLE_TEX_BASE.r,
            tmpColor.g / MARBLE_TEX_BASE.g,
            tmpColor.b / MARBLE_TEX_BASE.b
          );
        }
      }
    }

    // 3b. Marble edge outlines (Ink 18%, blended 45% toward cardBg if step unreached + entrance Y)
    if (marbleOutlinesRef.current) {
      const outlinesGeo = marbleOutlinesRef.current.geometry;
      const posAttr = outlinesGeo.attributes.position as THREE.BufferAttribute;
      const colAttr = outlinesGeo.attributes.color as THREE.BufferAttribute;
      const basePos = sceneObjects.outlineBasePositions;
      const ids = sceneObjects.outlineStepIds;
      for (let v = 0; v < posAttr.count; v++) {
        const idx = ids[v];
        posAttr.setY(v, basePos[v * 3 + 1] + stepRiseRef.current[idx]);
        tmpColor.copy(INK_COLOR);
        if (!isStepReached(idx)) tmpColor.lerp(cardBg, 0.45);
        colAttr.setXYZ(v, tmpColor.r, tmpColor.g, tmpColor.b);
      }
      posAttr.needsUpdate = true;
      colAttr.needsUpdate = true;
    }

    // 4. Lattice WireframeGeometry ONE LineSegments + 600ms setDrawRange / groups
    const latticeLine = latticeLineRef.current;
    const ranges = sceneObjects.latticeVertRanges;
    if (latticeLine && ranges.length === 2) {
      const latticeMats = latticeLine.material as THREE.LineBasicMaterial[];
      if (latticeMats[1]) {
        latticeMats[1].color.copy(INK_COLOR).lerp(cardBg, 0.45);
      }
      const latticeGeo = latticeLine.geometry;

      const r0 = isStepReached(ranges[0].idx);
      const r1 = isStepReached(ranges[1].idx);

      if (reduced) {
        latticeDrawRef.current[0] = 1;
        latticeDrawRef.current[1] = 1;
      } else {
        latticeDrawRef.current[0] = r0
          ? Math.min(1, latticeDrawRef.current[0] + dt / LATTICE_DRAW_DURATION_SEC)
          : 0;
        // Sequence Step 4 draw-in right after Step 3 completes so <= 2 groups (max 8 draw calls)
        latticeDrawRef.current[1] =
          r1 && latticeDrawRef.current[0] >= 0.999
            ? Math.min(
                1,
                latticeDrawRef.current[1] + dt / LATTICE_DRAW_DURATION_SEC
              )
            : r1
            ? latticeDrawRef.current[1]
            : 0;
      }
      prevLatticeReachedRef.current = [r0, r1];

      // Update lattice Y positions during entrance rise
      const latPosAttr = latticeGeo.attributes.position as THREE.BufferAttribute;
      const latBase = sceneObjects.latticeBasePositions;
      for (let k = 0; k < ranges.length; k++) {
        const range = ranges[k];
        const riseY = stepRiseRef.current[range.idx];
        const end = range.start + range.count;
        for (let v = range.start; v < end; v++) {
          latPosAttr.setY(v, latBase[v * 3 + 1] + riseY);
        }
      }
      latPosAttr.needsUpdate = true;

      // Compute even vertex boundary separating reached vs unreached segments
      const count0 =
        Math.floor(ranges[0].count * easeEditorial(latticeDrawRef.current[0])) &
        ~1;
      const count1 =
        count0 >= ranges[0].count
          ? Math.floor(
              ranges[1].count * easeEditorial(latticeDrawRef.current[1])
            ) & ~1
          : 0;
      const reachedVertEnd = Math.min(
        sceneObjects.totalLatticeVerts,
        count0 + count1
      );
      const total = sceneObjects.totalLatticeVerts;

      latticeGeo.setDrawRange(0, total);
      latticeGeo.clearGroups();
      if (reachedVertEnd > 0 && reachedVertEnd < total) {
        latticeGeo.addGroup(0, reachedVertEnd, 0);
        latticeGeo.addGroup(
          reachedVertEnd,
          total - reachedVertEnd,
          1
        );
      } else if (reachedVertEnd >= total) {
        latticeGeo.addGroup(0, total, 0);
      } else {
        latticeGeo.addGroup(0, total, 1);
      }
    }

    // 5. Lattice Corner Vertex Nodes (InstancedMesh)
    const corners = cornersInstancedRef.current;
    if (corners) {
      sceneObjects.cornerPositions.forEach((pt, i) => {
        const riseY = stepRiseRef.current[pt.stepIdx];
        tmpMatrix.makeTranslation(pt.x, pt.y + riseY, pt.z);
        corners.setMatrixAt(i, tmpMatrix);
        tmpColor.copy(INK_COLOR);
        if (!isStepReached(pt.stepIdx)) tmpColor.lerp(cardBg, 0.45);
        corners.setColorAt(i, tmpColor);
      });
      corners.instanceMatrix.needsUpdate = true;
      if (corners.instanceColor) corners.instanceColor.needsUpdate = true;
    }

    // 6. Volt Marker sphere (hop parabolic arc 0.55s h=0.35 + landing squash 0.9 120ms + 3s ±0.02 bob)
    const mst = markerStateRef.current;
    let markerX = STEP_CENTERS_X[mst.settledStep];
    let markerSurfaceTopY = Y_FLOOR + STEP_HEIGHTS[mst.settledStep];
    let markerCenterY = markerSurfaceTopY + MARKER_RADIUS;
    let markerScaleY = 1;
    let markerScaleXZ = 1;
    let markerGroundShadowScale = 0.44;
    let markerShadowAlpha = 0.2;

    if (reduced) {
      markerX = STEP_CENTERS_X[targetMarkerStep];
      markerSurfaceTopY =
        Y_FLOOR + STEP_HEIGHTS[targetMarkerStep] + stepRiseRef.current[targetMarkerStep];
      markerCenterY = markerSurfaceTopY + MARKER_RADIUS;
    } else if (mst.hopping) {
      mst.hopElapsed += dt;
      const rawT = Math.min(1, mst.hopElapsed / HOP_DURATION_SEC);
      const u = easeInOutQuad(rawT);
      markerX = THREE.MathUtils.lerp(mst.fromX, mst.toX, u);
      const groundRise =
        u < 0.5
          ? stepRiseRef.current[mst.settledStep]
          : stepRiseRef.current[mst.toStep];
      const baseTopY = THREE.MathUtils.lerp(mst.fromTopY, mst.toTopY, u);
      const arcOffset = 4 * u * (1 - u) * HOP_HEIGHT;
      markerCenterY = baseTopY + groundRise + arcOffset + MARKER_RADIUS;

      // Anchor marker shadow cleanly on the takeoff or landing step (never mid-air)
      if (u < 0.35) {
        const fade = Math.max(0, 1 - u / 0.35);
        markerSurfaceTopY = mst.fromTopY + stepRiseRef.current[mst.settledStep];
        markerGroundShadowScale = 0.44 * (0.7 + 0.3 * fade);
        markerShadowAlpha = 0.2 * fade;
      } else if (u > 0.65) {
        const fade = Math.max(0, (u - 0.65) / 0.35);
        markerSurfaceTopY = mst.toTopY + stepRiseRef.current[mst.toStep];
        markerGroundShadowScale = 0.44 * (0.7 + 0.3 * fade);
        markerShadowAlpha = 0.2 * fade;
      } else {
        markerSurfaceTopY = mst.toTopY + groundRise;
        markerShadowAlpha = 0;
      }

      if (rawT >= 1) {
        mst.hopping = false;
        mst.settledStep = mst.toStep;
        mst.squashTimer = 0;
        mst.idleTime = 0;
      }
    } else {
      const rise = stepRiseRef.current[mst.settledStep];
      markerX = STEP_CENTERS_X[mst.settledStep];
      markerSurfaceTopY = Y_FLOOR + STEP_HEIGHTS[mst.settledStep] + rise;

      if (mst.squashTimer >= 0) {
        mst.squashTimer += dt;
        const st = Math.min(1, mst.squashTimer / SQUASH_DURATION_SEC);
        const s = Math.sin(st * Math.PI);
        markerScaleY = 1 - (1 - SQUASH_MIN_SCALE_Y) * s;
        markerScaleXZ = 1 / Math.sqrt(markerScaleY);
        // Keep sphere bottom flush against top face during squash
        markerCenterY = markerSurfaceTopY + MARKER_RADIUS * markerScaleY;
        if (st >= 1) {
          mst.squashTimer = -1;
        }
      } else {
        mst.idleTime += dt;
        const bob =
          Math.sin((mst.idleTime * Math.PI * 2) / IDLE_BOB_PERIOD_SEC) *
          IDLE_BOB_AMPLITUDE;
        markerCenterY = markerSurfaceTopY + MARKER_RADIUS + bob;
        const bobNorm = bob / IDLE_BOB_AMPLITUDE;
        markerGroundShadowScale = 0.44 * (1 - 0.06 * bobNorm);
      }
    }

    if (markerMeshRef.current) {
      markerMeshRef.current.position.set(markerX, markerCenterY, 0);
      markerMeshRef.current.scale.set(
        markerScaleXZ,
        markerScaleY,
        markerScaleXZ
      );
    }

    // 7. Contact shadows (Instance 0 = floor Ink 14%, Instance 1 = marker shadow Ink 20%)
    const shadows = shadowsInstancedRef.current;
    if (shadows) {
      tmpMatrix.makeScale(3.85, 1, 1.75);
      tmpMatrix.setPosition(0, Y_FLOOR - 0.005, 0);
      shadows.setMatrixAt(0, tmpMatrix);

      tmpMatrix.makeScale(
        markerGroundShadowScale,
        1,
        markerGroundShadowScale
      );
      tmpMatrix.setPosition(markerX, markerSurfaceTopY + 0.004, 0);
      shadows.setMatrixAt(1, tmpMatrix);
      shadows.instanceMatrix.needsUpdate = true;

      const shadowAlphaAttr = shadows.geometry.attributes
        .aAlpha as THREE.InstancedBufferAttribute;
      shadowAlphaAttr.setX(1, markerShadowAlpha);
      shadowAlphaAttr.needsUpdate = true;
    }
  });

  return (
    <>
      <ambientLight intensity={0.44} color="#F3EFE6" />
      <directionalLight
        position={[-3.6, 3.2, 4.4]}
        intensity={1.75}
        color="#FFFDF8"
      />
      <directionalLight
        position={[3.6, 2.0, 2.2]}
        intensity={0.95}
        color="#F3EFE6"
      />

      <group ref={pitchGroupRef} rotation={[BASE_PITCH, 0, 0]}>
        <group
          ref={yawGroupRef}
          rotation={[0, BASE_YAW, 0]}
          scale={GROUP_SCALE}
        >
          {/* Soft Floor + Marker Contact Shadows (1 draw call total) */}
          <instancedMesh
            ref={shadowsInstancedRef}
            args={[sceneObjects.shadowGeo, sceneObjects.shadowMat, 2]}
            frustumCulled={false}
          />

          {/* Marble Steps (1 and 2) */}
          {sceneObjects.marbleItems.map((item) => (
            <mesh
              key={item.stepIdx}
              name={`marble-step-${item.stepIdx}`}
              position={[item.baseX, item.baseY, 0]}
              geometry={item.geo}
              material={item.mat}
            />
          ))}

          {/* Marble 1px Edge Outlines (Ink 18%, 1 draw call) */}
          <lineSegments
            ref={marbleOutlinesRef}
            geometry={sceneObjects.marbleOutlinesGeo}
            material={sceneObjects.marbleOutlinesMat}
            renderOrder={2}
          />

          {/* Lattice Steps (3 and 4) as ONE LineSegments */}
          <lineSegments
            ref={latticeLineRef}
            geometry={sceneObjects.latticeGeo}
            material={sceneObjects.latticeMaterials}
            renderOrder={3}
          />

          {/* Lattice Corner Vertex Nodes (r=0.018, 1 InstancedMesh) */}
          <instancedMesh
            ref={cornersInstancedRef}
            args={[
              sceneObjects.cornerGeo,
              sceneObjects.cornerMat,
              sceneObjects.cornerPositions.length,
            ]}
            renderOrder={4}
            frustumCulled={false}
          />

          {/* Volt Marker Sphere (r=0.17) */}
          <mesh
            ref={markerMeshRef}
            position={[
              STEP_CENTERS_X[0],
              Y_FLOOR + STEP_HEIGHTS[0] + MARKER_RADIUS,
              0,
            ]}
            geometry={sceneObjects.markerGeo}
            material={sceneObjects.markerMat}
            renderOrder={5}
          />
        </group>
      </group>
    </>
  );
}
