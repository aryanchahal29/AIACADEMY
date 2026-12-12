"use client";

import React, { useEffect, useLayoutEffect, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { createSeededRandom } from "@/components/three/orbitMaterials";

export interface FinalFieldProps {
  /** Whether the Final CTA view slot is currently visible on screen */
  active: boolean;
  /** Whether the CTA section has entered the viewport once */
  entered: boolean;
  /** Ref to #final-cta section for delegated hover / focus-visible / click listeners */
  sectionRef: React.RefObject<HTMLElement | null>;
  /** Ref to the Ripple Field zone container */
  zoneContainerRef: React.RefObject<HTMLDivElement | null>;
}

type FieldTier = "desktop" | "tablet" | "mobile";

interface FieldMetrics {
  tier: FieldTier;
  cols: number;
  rows: number;
  zoneW: number;
  zoneH: number;
  camY: number;
  camZ: number;
  viewZNear: number;
  thetaNear: number;
  fieldWidth: number;
  swellAmp: number;
  rippleAmp: number;
  originZ: number;
  originVisibleW: number;
}

const WORLD_SCALE = 0.01;
const CAMERA_FOV_DEG = 32;
const CAMERA_HALF_FOV_RAD = THREE.MathUtils.degToRad(CAMERA_FOV_DEG * 0.5);
const CAMERA_TAN_HALF_FOV = Math.tan(CAMERA_HALF_FOV_RAD);
const CAMERA_NEAR = 0.1;
const CAMERA_FAR = 200;
const CAMERA_PITCH_RAD = THREE.MathUtils.degToRad(20);

const NEAR_NDC_Y = -0.985;
const FAR_NDC_Y = 0.92;
const ORIGIN_SCREEN_FRAC = 0.36;

const ENTRANCE_DURATION_SEC = 0.9;
const RIPPLE_SPEED_PX = 360;
const RIPPLE_HALF_WIDTH_PX = 35;
const RIPPLE_LIFETIME_SEC = 2.0;
const RIPPLE_SLOTS = 3;
const HOVER_FOCUS_COOLDOWN_MS = 1200;
const REBUILD_SIZE_THRESHOLD_PX = 4;
const FIELD_JITTER_SEED = 0x594f5556;

const VERTEX_SHADER = /* glsl */ `
  attribute float aDepth;

  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uSwellScale;
  uniform float uSwellAmp;
  uniform float uRippleAmp;
  uniform float uFieldWidth;
  uniform float uRippleOriginZ;
  uniform float uRippleSpeed;
  uniform float uRippleHalfWidth;
  uniform float uRippleOriginX[3];
  uniform float uRippleStartTime[3];
  uniform float uRippleStrength[3];

  varying float vTargetRadiusPx;
  varying float vPointSize;
  varying float vAlpha;
  varying float vVolt;

  const float PI = 3.141592653589793;
  const float TWO_PI = 6.283185307179586;

  void main() {
    float waveLen1 = max(uFieldWidth * 0.85, 4.5);
    float waveLen2 = max(uFieldWidth * 0.58, 3.2);
    float k1 = TWO_PI / waveLen1;
    float k2 = TWO_PI / waveLen2;

    float phase1 = (position.x * 0.86 + position.z * 0.50) * k1 - uTime * 0.25;
    float phase2 = (position.x * 0.62 - position.z * 0.78) * k2 + uTime * 0.21;
    float swellWave = 0.58 * sin(phase1) + 0.42 * sin(phase2);

    float swellDepthEnv = mix(0.10, 1.0, smoothstep(0.0, 0.08, aDepth)) * (1.0 - smoothstep(0.08, 0.92, aDepth));
    float rippleDepthEnv = 1.0 - smoothstep(0.76, 0.98, aDepth);
    float swellY = swellWave * uSwellAmp * uSwellScale * swellDepthEnv;

    float rippleY = 0.0;
    float voltAccum = 0.0;
    for (int i = 0; i < 3; i++) {
      float strength = uRippleStrength[i];
      float age = uTime - uRippleStartTime[i];
      if (strength > 0.001 && age >= 0.0 && age < 2.0) {
        float lifeFade = 1.0 - age * 0.5;
        float radius = age * uRippleSpeed;
        float dist = length(vec2(position.x - uRippleOriginX[i], position.z - uRippleOriginZ));
        float d = abs(dist - radius);
        if (d < uRippleHalfWidth) {
          float normD = clamp(d / uRippleHalfWidth, 0.0, 1.0);
          float band = 0.5 + 0.5 * cos(normD * PI);
          rippleY += uRippleAmp * strength * lifeFade * band * rippleDepthEnv;
          voltAccum += min(strength, 1.0) * lifeFade * band;
        }
      }
    }

    vec3 displaced = vec3(position.x, position.y + swellY + rippleY, position.z);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);

    float dotCssSize = mix(2.5, 1.0, aDepth);
    vTargetRadiusPx = 0.5 * dotCssSize * uPixelRatio;
    vPointSize = dotCssSize * uPixelRatio + 2.5;
    gl_PointSize = vPointSize;

    float depthAlpha = 0.75 * (1.0 - smoothstep(0.0, 1.0, aDepth));
    float topSafetyFade = 0.0;
    float sideFade = 0.0;
    if (gl_Position.w > 0.0001) {
      float ndcX = gl_Position.x / gl_Position.w;
      float ndcY = gl_Position.y / gl_Position.w;
      float screenU = ndcX * 0.5 + 0.5;
      topSafetyFade = 1.0 - smoothstep(0.84, 0.98, ndcY);
      sideFade = smoothstep(0.0, 0.10, screenU) * (1.0 - smoothstep(0.90, 1.0, screenU));
    }

    vAlpha = depthAlpha * topSafetyFade * sideFade;
    vVolt = clamp(voltAccum, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform float uEntranceOpacity;

  varying float vTargetRadiusPx;
  varying float vPointSize;
  varying float vAlpha;
  varying float vVolt;

  const vec3 IVORY = vec3(0.95294, 0.93725, 0.90196);
  const vec3 VOLT = vec3(0.83137, 1.0, 0.24706);

  void main() {
    vec2 centeredPx = (gl_PointCoord - 0.5) * vPointSize;
    float distPx = length(centeredPx);
    float aaEdge0 = max(0.0, vTargetRadiusPx - 0.5);
    float aaEdge1 = max(aaEdge0 + 0.001, vTargetRadiusPx + 0.5);
    float circle = 1.0 - smoothstep(aaEdge0, aaEdge1, distPx);

    float alpha = circle * vAlpha * uEntranceOpacity;
    if (alpha <= 0.002) discard;

    vec3 color = mix(IVORY, VOLT, vVolt);
    gl_FragColor = vec4(color, alpha);
  }
`;

/** Evaluates CSS `cubic-bezier(0.22, 1, 0.36, 1)` cleanly. */
function easeEditorial(t: number): number {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  const x1 = 0.22;
  const x2 = 0.36;
  let lo = 0;
  let hi = 1;
  let u = t;
  for (let i = 0; i < 12; i++) {
    u = (lo + hi) * 0.5;
    const inv = 1 - u;
    const x = 3 * inv * inv * u * x1 + 3 * inv * u * u * x2 + u * u * u;
    if (x < t) lo = u;
    else hi = u;
  }
  const inv = 1 - u;
  return 3 * inv * inv * u + 3 * inv * u * u + u * u * u;
}

function getFieldTier(viewportW: number): {
  tier: FieldTier;
  cols: number;
  rows: number;
} {
  if (viewportW >= 1024) {
    return { tier: "desktop", cols: 96, rows: 36 };
  }
  if (viewportW >= 768) {
    return { tier: "tablet", cols: 72, rows: 28 };
  }
  return { tier: "mobile", cols: 48, rows: 20 };
}

function computeFieldMetrics(
  zoneW: number,
  zoneH: number,
  viewportW: number
): FieldMetrics {
  const { tier, cols, rows } = getFieldTier(viewportW);
  const viewZNear = (zoneH * WORLD_SCALE) / (2 * CAMERA_TAN_HALF_FOV);
  const betaNear = -Math.atan(Math.abs(NEAR_NDC_Y) * CAMERA_TAN_HALF_FOV);
  const thetaNear = CAMERA_PITCH_RAD - betaNear;
  const camY = (viewZNear * Math.sin(thetaNear)) / Math.cos(betaNear);
  const camZ = camY / Math.tan(thetaNear);

  const originNdcY = THREE.MathUtils.lerp(
    NEAR_NDC_Y,
    FAR_NDC_Y,
    ORIGIN_SCREEN_FRAC
  );
  const originBeta = Math.atan(originNdcY * CAMERA_TAN_HALF_FOV);
  const originZ = camZ - camY / Math.tan(CAMERA_PITCH_RAD - originBeta);
  const originViewZ =
    camY * Math.sin(CAMERA_PITCH_RAD) +
    (camZ - originZ) * Math.cos(CAMERA_PITCH_RAD);
  const fieldWidth = zoneW * WORLD_SCALE;
  const originVisibleW = fieldWidth * (originViewZ / viewZNear);

  const cosThetaNear = Math.cos(thetaNear);
  const swellScaleFactor = Math.min(1, zoneH / 200);
  const swellAmp = (18 * swellScaleFactor * WORLD_SCALE) / cosThetaNear;
  const rippleAmp = (16 * WORLD_SCALE) / cosThetaNear;

  return {
    tier,
    cols,
    rows,
    zoneW,
    zoneH,
    camY,
    camZ,
    viewZNear,
    thetaNear,
    fieldWidth,
    swellAmp,
    rippleAmp,
    originZ,
    originVisibleW,
  };
}

function applyFieldCamera(
  camera: THREE.PerspectiveCamera,
  m: FieldMetrics
): void {
  camera.fov = CAMERA_FOV_DEG;
  camera.near = CAMERA_NEAR;
  camera.far = CAMERA_FAR;
  camera.aspect = m.zoneW / Math.max(1, m.zoneH);
  camera.up.set(0, 1, 0);
  camera.position.set(0, m.camY, m.camZ);
  camera.lookAt(
    0,
    m.camY - Math.sin(CAMERA_PITCH_RAD) * 10,
    m.camZ - Math.cos(CAMERA_PITCH_RAD) * 10
  );
  camera.updateMatrixWorld();
  camera.updateProjectionMatrix();
}

function createEmptyFieldGeometry(): THREE.BufferGeometry {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(0), 3));
  geo.setAttribute("aDepth", new THREE.BufferAttribute(new Float32Array(0), 1));
  return geo;
}

function buildFieldGeometry(m: FieldMetrics): THREE.BufferGeometry {
  const { cols, rows, camY, camZ, viewZNear, fieldWidth } = m;
  const total = cols * rows;
  const positions = new Float32Array(total * 3);
  const depths = new Float32Array(total);

  const rowU = new Float32Array(rows);
  const rowScreenFrac = new Float32Array(rows);
  const rowZBase = new Float32Array(rows);

  for (let r = 0; r < rows; r++) {
    const u = r / Math.max(1, rows - 1);
    const screenFrac = 1 - Math.pow(1 - u, 1.45);
    const ndcY = THREE.MathUtils.lerp(NEAR_NDC_Y, FAR_NDC_Y, screenFrac);
    const beta = Math.atan(ndcY * CAMERA_TAN_HALF_FOV);
    rowU[r] = u;
    rowScreenFrac[r] = screenFrac;
    rowZBase[r] = camZ - camY / Math.tan(CAMERA_PITCH_RAD - beta);
  }

  const rng = createSeededRandom(FIELD_JITTER_SEED);
  const sinPitch = Math.sin(CAMERA_PITCH_RAD);
  const cosPitch = Math.cos(CAMERA_PITCH_RAD);

  let idx = 0;
  for (let r = 0; r < rows; r++) {
    const u = rowU[r];
    const screenFrac = rowScreenFrac[r];
    const zBase = rowZBase[r];

    const viewZ = camY * sinPitch + (camZ - zBase) * cosPitch;
    const visibleW = fieldWidth * (viewZ / viewZNear);
    const rowW = visibleW * THREE.MathUtils.lerp(1.56, 1.12, u);
    const colSpacing = rowW / Math.max(1, cols - 1);

    let rowSpacingZ: number;
    if (rows <= 1) {
      rowSpacingZ = 0;
    } else if (r === 0) {
      rowSpacingZ = Math.abs(rowZBase[1] - rowZBase[0]);
    } else if (r === rows - 1) {
      rowSpacingZ = Math.abs(rowZBase[rows - 1] - rowZBase[rows - 2]);
    } else {
      rowSpacingZ =
        0.5 *
        (Math.abs(rowZBase[r] - rowZBase[r - 1]) +
          Math.abs(rowZBase[r + 1] - rowZBase[r]));
    }

    for (let c = 0; c < cols; c++) {
      const xBase = (c / Math.max(1, cols - 1) - 0.5) * rowW;
      const jitterX = (rng() * 2 - 1) * 0.08 * colSpacing;
      const rawJitterZ = (rng() * 2 - 1) * 0.08 * rowSpacingZ;
      // Keep bottom row biased slightly into the field (-Z) so it sits flush along the footer hairline without clipping
      const jitterZ = r === 0 ? -Math.abs(rawJitterZ) * 0.5 : rawJitterZ;

      positions[idx * 3 + 0] = xBase + jitterX;
      positions[idx * 3 + 1] = 0;
      positions[idx * 3 + 2] = zBase + jitterZ;
      depths[idx] = screenFrac;
      idx++;
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geo.setAttribute("aDepth", new THREE.BufferAttribute(depths, 1));
  return geo;
}

function enqueueFieldRipple(
  material: THREE.ShaderMaterial,
  originX: number,
  strength: number,
  now: number
): void {
  const originXArr = material.uniforms.uRippleOriginX.value as number[];
  const startTimeArr = material.uniforms.uRippleStartTime.value as number[];
  const strengthArr = material.uniforms.uRippleStrength.value as number[];

  let slot = -1;
  let oldestTime = Infinity;
  let oldestIdx = 0;

  for (let i = 0; i < RIPPLE_SLOTS; i++) {
    const st = startTimeArr[i];
    if (st < 0 || now - st >= RIPPLE_LIFETIME_SEC) {
      slot = i;
      break;
    }
    if (st < oldestTime) {
      oldestTime = st;
      oldestIdx = i;
    }
  }

  const targetSlot = slot >= 0 ? slot : oldestIdx;
  originXArr[targetSlot] = originX;
  startTimeArr[targetSlot] = now;
  strengthArr[targetSlot] = strength;
}

function createFieldMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    depthTest: false,
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: 1 },
      uEntranceOpacity: { value: 0 },
      uSwellScale: { value: 1 },
      uSwellAmp: { value: 0 },
      uRippleAmp: { value: 0 },
      uFieldWidth: { value: 10 },
      uRippleOriginZ: { value: -2 },
      uRippleSpeed: { value: RIPPLE_SPEED_PX * WORLD_SCALE },
      uRippleHalfWidth: { value: RIPPLE_HALF_WIDTH_PX * WORLD_SCALE },
      uRippleOriginX: { value: [0, 0, 0] },
      uRippleStartTime: { value: [-100, -100, -100] },
      uRippleStrength: { value: [0, 0, 0] },
    },
    vertexShader: VERTEX_SHADER,
    fragmentShader: FRAGMENT_SHADER,
  });
}

export function FinalField({
  active,
  entered,
  sectionRef,
  zoneContainerRef,
}: FinalFieldProps) {
  const camera = useThree((state) => state.camera);
  const invalidate = useThree((state) => state.invalidate);

  const pointsRef = useRef<THREE.Points | null>(null);
  const materialRef = useRef<THREE.ShaderMaterial | null>(null);
  const cameraRef = useRef<THREE.Camera>(camera);
  const metricsRef = useRef<FieldMetrics | null>(null);
  const activeRef = useRef(active);

  const reducedMotionRef = useRef(false);
  const pointerFineRef = useRef(false);
  const timeRef = useRef(0);

  const entranceStartedRef = useRef(false);
  const entranceDoneRef = useRef(false);
  const entranceElapsedRef = useRef(0);
  const entranceRippleFiredRef = useRef(false);
  const lastHoverFocusRippleMsRef = useRef(-Infinity);

  // Create and bind the ShaderMaterial imperatively so React never freezes it or overwrites uniforms
  useLayoutEffect(() => {
    const pts = pointsRef.current;
    if (!pts) return;

    const mat = createFieldMaterial();
    const initialMat = pts.material;
    pts.material = mat;
    if (Array.isArray(initialMat)) {
      initialMat.forEach((m) => m.dispose());
    } else {
      initialMat?.dispose();
    }
    materialRef.current = mat;

    return () => {
      materialRef.current = null;
      mat.dispose();
    };
  }, []);

  useLayoutEffect(() => {
    activeRef.current = active;
  }, [active]);

  useLayoutEffect(() => {
    cameraRef.current = camera;
    const m = metricsRef.current;
    if (camera instanceof THREE.PerspectiveCamera && m) {
      applyFieldCamera(camera, m);
      invalidate();
    }
  }, [camera, active, entered, invalidate]);

  // Sync prefers-reduced-motion & pointer:fine media queries
  useEffect(() => {
    const rmQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const fineQuery = window.matchMedia("(pointer: fine)");

    const syncReduced = () => {
      const reduced = rmQuery.matches;
      reducedMotionRef.current = reduced;
      const mat = materialRef.current;
      if (mat) {
        const startTimes = mat.uniforms.uRippleStartTime.value as number[];
        const strengths = mat.uniforms.uRippleStrength.value as number[];

        if (reduced) {
          mat.uniforms.uEntranceOpacity.value = 1;
          mat.uniforms.uSwellScale.value = 0;
          for (let i = 0; i < RIPPLE_SLOTS; i++) {
            startTimes[i] = -100;
            strengths[i] = 0;
          }
          entranceDoneRef.current = true;
          entranceRippleFiredRef.current = true;
        } else {
          mat.uniforms.uSwellScale.value = 1;
          mat.uniforms.uEntranceOpacity.value = entranceDoneRef.current
            ? 1
            : entranceStartedRef.current
            ? easeEditorial(
                Math.min(1, entranceElapsedRef.current / ENTRANCE_DURATION_SEC)
              )
            : 0;
        }
      }
      invalidate();
    };

    const syncFine = () => {
      pointerFineRef.current = fineQuery.matches;
    };

    syncReduced();
    syncFine();
    rmQuery.addEventListener("change", syncReduced);
    fineQuery.addEventListener("change", syncFine);
    return () => {
      rmQuery.removeEventListener("change", syncReduced);
      fineQuery.removeEventListener("change", syncFine);
    };
  }, [invalidate]);

  // Measure zone container, configure camera, and rebuild BufferGeometry (> 4px or tier change)
  useLayoutEffect(() => {
    const pts = pointsRef.current;
    const zoneEl = zoneContainerRef.current;
    if (!pts || !zoneEl) return;

    let activeGeo: THREE.BufferGeometry = createEmptyFieldGeometry();
    const initialDefaultGeo = pts.geometry;
    pts.geometry = activeGeo;
    initialDefaultGeo?.dispose();

    let lastBuild: { tier: FieldTier; w: number; h: number } | null = null;
    let rafId = 0;

    const rebuildIfNeeded = () => {
      const rect = zoneEl.getBoundingClientRect();
      const zoneW = rect.width;
      const zoneH = rect.height;
      if (zoneW < 4 || zoneH < 4) {
        metricsRef.current = null;
        return;
      }

      const viewportW =
        typeof window !== "undefined" && window.innerWidth > 0
          ? window.innerWidth
          : zoneW;
      const nextMetrics = computeFieldMetrics(zoneW, zoneH, viewportW);
      metricsRef.current = nextMetrics;

      const mat = materialRef.current;
      if (mat) {
        mat.uniforms.uPixelRatio.value = Math.min(
          2,
          window.devicePixelRatio || 1
        );
        mat.uniforms.uFieldWidth.value = nextMetrics.fieldWidth;
        mat.uniforms.uSwellAmp.value = nextMetrics.swellAmp;
        mat.uniforms.uRippleAmp.value = nextMetrics.rippleAmp;
        mat.uniforms.uRippleOriginZ.value = nextMetrics.originZ;
      }

      if (cameraRef.current instanceof THREE.PerspectiveCamera) {
        applyFieldCamera(cameraRef.current, nextMetrics);
      }

      const needsRebuild =
        !lastBuild ||
        lastBuild.tier !== nextMetrics.tier ||
        Math.abs(lastBuild.w - zoneW) > REBUILD_SIZE_THRESHOLD_PX ||
        Math.abs(lastBuild.h - zoneH) > REBUILD_SIZE_THRESHOLD_PX;

      if (needsRebuild) {
        const nextGeo = buildFieldGeometry(nextMetrics);
        const prevGeo = activeGeo;
        activeGeo = nextGeo;
        pts.geometry = nextGeo;
        prevGeo.dispose();
        lastBuild = { tier: nextMetrics.tier, w: zoneW, h: zoneH };
      }

      invalidate();
    };

    const scheduleRebuild = () => {
      window.cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(rebuildIfNeeded);
    };

    rebuildIfNeeded();

    const ro =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(scheduleRebuild)
        : null;
    ro?.observe(zoneEl);

    window.addEventListener("resize", scheduleRebuild, { passive: true });

    let cancelled = false;
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) scheduleRebuild();
      });
    }

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      ro?.disconnect();
      window.removeEventListener("resize", scheduleRebuild);
      activeGeo.dispose();
    };
  }, [zoneContainerRef, invalidate]);

  // Entrance sequence trigger once when section enters viewport
  useEffect(() => {
    if (!entered || entranceStartedRef.current) return;
    entranceStartedRef.current = true;
    const mat = materialRef.current;
    if (reducedMotionRef.current) {
      if (mat) mat.uniforms.uEntranceOpacity.value = 1;
      entranceDoneRef.current = true;
      entranceRippleFiredRef.current = true;
    } else {
      entranceElapsedRef.current = 0;
      entranceDoneRef.current = false;
      entranceRippleFiredRef.current = false;
      if (mat) mat.uniforms.uEntranceOpacity.value = 0;
    }
    invalidate();
  }, [entered, invalidate]);

  // Delegated passive button listeners on #final-cta section (never blocks clicks)
  useEffect(() => {
    const secEl = sectionRef.current;
    if (!secEl) return;

    const triggerRipple = (originX: number, strength: number) => {
      const mat = materialRef.current;
      if (!mat) return;
      enqueueFieldRipple(mat, originX, strength, timeRef.current);
      invalidate();
    };

    const projectButtonOriginX = (btn: HTMLButtonElement): number => {
      const zoneEl = zoneContainerRef.current;
      const m = metricsRef.current;
      if (!zoneEl || !m) return 0;
      const zoneRect = zoneEl.getBoundingClientRect();
      if (zoneRect.width <= 0) return 0;
      const btnRect = btn.getBoundingClientRect();
      const ndcX =
        (btnRect.left +
          btnRect.width * 0.5 -
          (zoneRect.left + zoneRect.width * 0.5)) /
        (zoneRect.width * 0.5);
      return ndcX * m.originVisibleW * 0.5;
    };

    const onPointerOver = (e: PointerEvent) => {
      if (
        !activeRef.current ||
        reducedMotionRef.current ||
        !pointerFineRef.current ||
        window.innerWidth < 768 ||
        e.pointerType === "touch"
      ) {
        return;
      }
      const target = e.target;
      if (!(target instanceof Element)) return;
      const btn = target.closest("button");
      if (!btn) return;
      if (e.relatedTarget instanceof Node && btn.contains(e.relatedTarget)) {
        return;
      }

      const nowMs = performance.now();
      if (nowMs - lastHoverFocusRippleMsRef.current < HOVER_FOCUS_COOLDOWN_MS) {
        return;
      }
      lastHoverFocusRippleMsRef.current = nowMs;
      triggerRipple(projectButtonOriginX(btn), 1.0);
    };

    const onFocusIn = (e: FocusEvent) => {
      if (
        !activeRef.current ||
        reducedMotionRef.current ||
        window.innerWidth < 768
      ) {
        return;
      }
      const target = e.target;
      if (!(target instanceof Element)) return;
      const btn = target.closest("button");
      if (!btn) return;

      let focusVisible = false;
      try {
        focusVisible = btn.matches(":focus-visible");
      } catch {
        focusVisible = false;
      }
      if (!focusVisible) return;

      const nowMs = performance.now();
      if (nowMs - lastHoverFocusRippleMsRef.current < HOVER_FOCUS_COOLDOWN_MS) {
        return;
      }
      lastHoverFocusRippleMsRef.current = nowMs;
      triggerRipple(projectButtonOriginX(btn), 1.0);
    };

    const onClick = (e: MouseEvent) => {
      if (!activeRef.current || reducedMotionRef.current) return;
      const target = e.target;
      if (!(target instanceof Element)) return;
      const btn = target.closest("button");
      if (!btn) return;
      triggerRipple(projectButtonOriginX(btn), 1.3);
    };

    secEl.addEventListener("pointerover", onPointerOver, { passive: true });
    secEl.addEventListener("focusin", onFocusIn, { passive: true });
    secEl.addEventListener("click", onClick, { passive: true });

    return () => {
      secEl.removeEventListener("pointerover", onPointerOver);
      secEl.removeEventListener("focusin", onFocusIn);
      secEl.removeEventListener("click", onClick);
    };
  }, [sectionRef, zoneContainerRef, invalidate]);

  // Priority 0 runs strictly before <View> scissor-renders at priority 1
  useFrame((state, delta) => {
    if (!active || document.hidden) return;
    const m = metricsRef.current;
    const mat = materialRef.current;
    if (!m || !mat) return;

    if (state.camera instanceof THREE.PerspectiveCamera) {
      applyFieldCamera(state.camera, m);
    }
    mat.uniforms.uPixelRatio.value = Math.min(2, window.devicePixelRatio || 1);

    if (reducedMotionRef.current) return;

    const dt = Math.min(delta, 0.05);
    timeRef.current += dt;
    mat.uniforms.uTime.value = timeRef.current;

    if (entranceStartedRef.current && !entranceDoneRef.current) {
      entranceElapsedRef.current += dt;
      const raw = Math.min(1, entranceElapsedRef.current / ENTRANCE_DURATION_SEC);
      mat.uniforms.uEntranceOpacity.value = easeEditorial(raw);

      if (raw >= 1) {
        entranceDoneRef.current = true;
        mat.uniforms.uEntranceOpacity.value = 1;
        if (!entranceRippleFiredRef.current) {
          entranceRippleFiredRef.current = true;
          enqueueFieldRipple(mat, 0, 1.0, timeRef.current);
        }
      }
    }
  }, 0);

  return <points ref={pointsRef} frustumCulled={false} />;
}
