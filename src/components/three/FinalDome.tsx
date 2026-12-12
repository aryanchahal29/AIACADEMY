"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { useSharedWebGL } from "@/components/three/SharedWebGLRoot";
import { createMarbleTextures } from "@/components/three/orbitMaterials";

export interface DomeMetrics {
  /** Viewport width in CSS pixels */
  vw: number;
  /** Cap height h above bottom edge (CSS px) */
  h: number;
  /** Base chord width c at section bottom edge (CSS px) */
  c: number;
  /** Sphere radius r in CSS px: (c^2 / 4 + h^2) / (2h) */
  r: number;
  /** Dome zone container height (h + 56px on >=768px, h + 40px below 768px) */
  zoneH: number;
  /** Half arc length from top apex to left/right base endpoint (CSS px) */
  halfArcLen: number;
}

/**
 * Pure responsive sizing formula for the Rising Dome cap and SVG rim arc.
 * Matches CSS padding-bottom tokens on #final-cta across every breakpoint.
 */
export function computeDomeMetrics(viewportWidth: number): DomeMetrics {
  const vw = Math.max(320, viewportWidth);
  let h: number;
  let c: number;
  let clearAbove: number;

  if (vw < 768) {
    h = 120;
    c = 1.4 * vw;
    clearAbove = 40;
  } else if (vw < 1024) {
    h = Math.min(240, Math.max(150, 0.15 * vw));
    c = 0.9 * vw;
    clearAbove = 56;
  } else {
    h = Math.min(240, Math.max(150, 0.15 * vw));
    c = Math.min(960, 0.7 * vw);
    clearAbove = 56;
  }

  const r = (c * c * 0.25 + h * h) / (2 * h);
  const theta = Math.atan2(c * 0.5, r - h);
  const halfArcLen = r * theta;

  return {
    vw,
    h,
    c,
    r,
    zoneH: h + clearAbove,
    halfArcLen,
  };
}

const DOME_SPIN_AXIS_TILT = THREE.MathUtils.degToRad(12);
const DOME_SPIN_SPEED = 0.02; // rad/s
const ENTRANCE_OFFSET_PX = 60;
const ENTRANCE_DURATION_SEC = 1.0;
const RIM_DELAY_SEC = 1.0;
const RIM_DURATION_SEC = 0.8;

const KEY_BASE_POS = new THREE.Vector3(-1150, 1180, -480);
const KEY_POINTER_SHIFT = 72; // equivalent subtle light highlight shift across radius r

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

export interface FinalDomeProps {
  /** Whether the Final CTA view slot is currently visible on screen */
  active: boolean;
  /** Whether the CTA section has entered the viewport once */
  entered: boolean;
  /** Ref to the Dome Zone container housing View + SVG */
  zoneContainerRef: React.RefObject<HTMLDivElement | null>;
}

export function FinalDome({
  active,
  entered,
  zoneContainerRef,
}: FinalDomeProps) {
  const { assets } = useSharedWebGL();
  const invalidate = useThree((state) => state.invalidate);

  const [metrics, setMetrics] = useState<DomeMetrics | null>(null);

  const riseGroupRef = useRef<THREE.Group | null>(null);
  const sphereMeshRef = useRef<THREE.Mesh | null>(null);
  const keyLightRef = useRef<THREE.DirectionalLight | null>(null);

  const reducedMotionRef = useRef(false);
  const pointerFineRef = useRef(false);
  const pointerTargetRef = useRef({ x: 0, y: 0 });
  const pointerCurrRef = useRef({ x: 0, y: 0 });

  const entranceStartedRef = useRef(false);
  const entranceTimeRef = useRef(0);
  const metricsRef = useRef<DomeMetrics | null>(null);

  // Sync media queries
  useEffect(() => {
    const rmQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const fineQuery = window.matchMedia("(pointer: fine)");
    const onRM = () => {
      reducedMotionRef.current = rmQuery.matches;
      invalidate();
    };
    const onFine = () => {
      pointerFineRef.current = fineQuery.matches;
      if (!fineQuery.matches) {
        pointerTargetRef.current.x = 0;
        pointerTargetRef.current.y = 0;
      }
    };
    onRM();
    onFine();
    rmQuery.addEventListener("change", onRM);
    fineQuery.addEventListener("change", onFine);
    return () => {
      rmQuery.removeEventListener("change", onRM);
      fineQuery.removeEventListener("change", onFine);
    };
  }, [invalidate]);

  // Recompute exact circle metrics on container resize, window resize, and after fonts.ready
  useEffect(() => {
    const zoneEl = zoneContainerRef.current;
    if (!zoneEl) return;

    let rafId = 0;
    const recompute = () => {
      window.cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(() => {
        const rect = zoneEl.getBoundingClientRect();
        const w = rect.width > 0 ? rect.width : window.innerWidth;
        const next = computeDomeMetrics(w);
        metricsRef.current = next;
        setMetrics((prev) => {
          if (
            prev &&
            Math.abs(prev.vw - next.vw) < 0.5 &&
            Math.abs(prev.zoneH - next.zoneH) < 0.5
          ) {
            return prev;
          }
          return next;
        });
        invalidate();
      });
    };

    recompute();
    const ro = new ResizeObserver(recompute);
    ro.observe(zoneEl);

    let cancelled = false;
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) recompute();
      });
    }
    window.addEventListener("resize", recompute, { passive: true });
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener("resize", recompute);
    };
  }, [zoneContainerRef, invalidate]);

  // Passive pointer-follow on key light ONLY (<= 6px equivalent, fine pointer only)
  useEffect(() => {
    if (!active) return;
    const onMove = (e: PointerEvent) => {
      if (!pointerFineRef.current || reducedMotionRef.current) return;
      pointerTargetRef.current.x = Math.max(
        -1,
        Math.min(1, (e.clientX / window.innerWidth) * 2 - 1)
      );
      pointerTargetRef.current.y = Math.max(
        -1,
        Math.min(1, (e.clientY / window.innerHeight) * 2 - 1)
      );
    };
    const onLeave = () => {
      pointerTargetRef.current.x = 0;
      pointerTargetRef.current.y = 0;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, [active]);

  // Trigger single viewport entrance sequence
  useEffect(() => {
    if (entered && !entranceStartedRef.current) {
      entranceStartedRef.current = true;
      entranceTimeRef.current = reducedMotionRef.current ? 10 : 0;
      invalidate();
    }
  }, [entered, invalidate]);

  // Single unit sphere geometry & polished #EDE8DC marble material (1 draw call total)
  const resources = useMemo(() => {
    const localTex =
      assets.marbleColorMap && assets.marbleBumpMap
        ? null
        : createMarbleTextures();
    const colorMap = assets.marbleColorMap ?? localTex!.colorMap;
    const bumpMap = assets.marbleBumpMap ?? localTex!.bumpMap;

    const geo = new THREE.SphereGeometry(1, 128, 84);
    const mat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#EDE8DC"),
      map: colorMap,
      bumpMap,
      bumpScale: 0.18,
      roughness: 0.3,
      metalness: 0.02,
      clearcoat: 0.5,
      clearcoatRoughness: 0.36,
      envMap: assets.envMap,
      envMapIntensity: 0.16,
    });

    return { geo, mat, localTex };
  }, [assets.marbleColorMap, assets.marbleBumpMap, assets.envMap]);

  // Clean GPU disposal on unmount / variant toggle
  useEffect(() => {
    return () => {
      resources.geo.dispose();
      resources.mat.dispose();
      if (resources.localTex) {
        resources.localTex.colorMap.dispose();
        resources.localTex.bumpMap.dispose();
      }
    };
  }, [resources]);

  useFrame((_, delta) => {
    const m = metricsRef.current;
    if (!m) return;

    const dt = Math.min(delta, 0.05);
    const reduced = reducedMotionRef.current;

    // 1. Entrance vertical rise (translateY 60px -> 0 over 1.0s)
    if (entranceStartedRef.current && !reduced) {
      entranceTimeRef.current += dt;
    }
    const entRaw = reduced
      ? 1
      : entranceStartedRef.current
      ? Math.min(1, entranceTimeRef.current / ENTRANCE_DURATION_SEC)
      : 0;
    const riseY = -ENTRANCE_OFFSET_PX * (1 - easeEditorial(entRaw));

    if (riseGroupRef.current) {
      const centerWorldY = -(m.zoneH * 0.5 + (m.r - m.h));
      riseGroupRef.current.position.set(0, centerWorldY + riseY, 0);
      riseGroupRef.current.scale.setScalar(m.r);
    }

    // 2. Slow self-rotation around 12deg tilted axis (~0.02 rad/s), zero tilt of sphere silhouette
    if (sphereMeshRef.current && !reduced) {
      sphereMeshRef.current.rotation.y += DOME_SPIN_SPEED * dt;
    }

    // 3. Subtle fine-pointer shift on key light only (never tilts dome itself)
    if (!reduced && pointerFineRef.current) {
      const k = 1 - Math.exp(-6 * dt);
      pointerCurrRef.current.x +=
        (pointerTargetRef.current.x - pointerCurrRef.current.x) * k;
      pointerCurrRef.current.y +=
        (pointerTargetRef.current.y - pointerCurrRef.current.y) * k;
    } else {
      pointerCurrRef.current.x = 0;
      pointerCurrRef.current.y = 0;
    }

    if (keyLightRef.current) {
      keyLightRef.current.position.set(
        KEY_BASE_POS.x + pointerCurrRef.current.x * KEY_POINTER_SHIFT,
        KEY_BASE_POS.y - pointerCurrRef.current.y * KEY_POINTER_SHIFT,
        KEY_BASE_POS.z
      );
    }
  });

  if (!metrics) return null;

  return (
    <>
      {/* Local lights ONLY (lower region falls off naturally toward Ink without gradient overlay) */}
      <ambientLight intensity={0.03} color="#F3EFE6" />
      <directionalLight
        ref={keyLightRef}
        position={[KEY_BASE_POS.x, KEY_BASE_POS.y, KEY_BASE_POS.z]}
        intensity={1.65}
        color="#FFFDF8"
      />
      <directionalLight
        position={[0, 520, -1750]}
        intensity={1.2}
        color="#F3EFE6"
      />

      <group ref={riseGroupRef}>
        {/* Tilt ONLY the marble veining spin axis 12deg; sphere silhouette stays strictly circular */}
        <group rotation={[0, 0, DOME_SPIN_AXIS_TILT]}>
          <mesh
            ref={sphereMeshRef}
            geometry={resources.geo}
            material={resources.mat}
          />
        </group>
      </group>
    </>
  );
}

export interface DomeRimOverlayProps {
  /** Whether CTA has entered viewport once */
  entered: boolean;
  /** Ref to the Dome Zone container */
  zoneContainerRef: React.RefObject<HTMLDivElement | null>;
}

/**
 * Crisp 1.5px Volt (#D4FF3F @ 80%) SVG arc overlay hugging the dome's top silhouette edge,
 * drawing outward symmetrically from top center after the 1.0s entrance rise.
 */
export function DomeRimOverlay({
  entered,
  zoneContainerRef,
}: DomeRimOverlayProps) {
  const [box, setBox] = useState<{ w: number; h: number } | null>(null);
  const [drawPhase, setDrawPhase] = useState<"idle" | "drawing" | "done">(
    "idle"
  );
  const [isReducedMotion, setIsReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setIsReducedMotion(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const el = zoneContainerRef.current;
    if (!el) return;

    let rafId = 0;
    const measure = () => {
      window.cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(() => {
        const rect = el.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;
        setBox((prev) =>
          prev &&
          Math.abs(prev.w - rect.width) < 0.5 &&
          Math.abs(prev.h - rect.height) < 0.5
            ? prev
            : { w: rect.width, h: rect.height }
        );
      });
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);

    let cancelled = false;
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) measure();
      });
    }
    window.addEventListener("resize", measure, { passive: true });
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [zoneContainerRef]);

  useEffect(() => {
    if (!entered) return;
    if (isReducedMotion) {
      const raf = window.requestAnimationFrame(() => setDrawPhase("done"));
      return () => window.cancelAnimationFrame(raf);
    }

    const startTimer = window.setTimeout(() => {
      setDrawPhase("drawing");
    }, RIM_DELAY_SEC * 1000);

    const endTimer = window.setTimeout(() => {
      setDrawPhase("done");
    }, (RIM_DELAY_SEC + RIM_DURATION_SEC) * 1000 + 40);

    return () => {
      window.clearTimeout(startTimer);
      window.clearTimeout(endTimer);
    };
  }, [entered, isReducedMotion]);

  if (!box) return null;

  const metrics = computeDomeMetrics(box.w);
  const cx = box.w * 0.5;
  const yBot = box.h;
  const yTop = Math.max(0, box.h - metrics.h);
  const xLeft = cx - metrics.c * 0.5;
  const xRight = cx + metrics.c * 0.5;
  const r = metrics.r;
  const halfArc = metrics.halfArcLen;

  const leftPath = `M ${cx.toFixed(2)} ${yTop.toFixed(2)} A ${r.toFixed(
    2
  )} ${r.toFixed(2)} 0 0 0 ${xLeft.toFixed(2)} ${yBot.toFixed(2)}`;
  const rightPath = `M ${cx.toFixed(2)} ${yTop.toFixed(2)} A ${r.toFixed(
    2
  )} ${r.toFixed(2)} 0 0 1 ${xRight.toFixed(2)} ${yBot.toFixed(2)}`;

  const visible = drawPhase !== "idle";
  const dashArray = drawPhase === "done" ? undefined : halfArc;
  const dashOffset = drawPhase === "idle" ? halfArc : 0;

  return (
    <svg
      aria-hidden="true"
      width={box.w}
      height={box.h}
      viewBox={`0 0 ${box.w} ${box.h}`}
      style={{ overflow: "clip" }}
      className="pointer-events-none block h-full w-full"
    >
      <g
        opacity={visible ? 0.8 : 0}
        fill="none"
        stroke="#D4FF3F"
        strokeWidth={1.5}
        strokeLinecap="round"
      >
        <path
          d={leftPath}
          vectorEffect="non-scaling-stroke"
          strokeDasharray={dashArray}
          strokeDashoffset={dashOffset}
          style={
            drawPhase === "drawing"
              ? {
                  transition: `stroke-dashoffset ${RIM_DURATION_SEC}s cubic-bezier(0.22, 1, 0.36, 1)`,
                }
              : undefined
          }
        />
        <path
          d={rightPath}
          vectorEffect="non-scaling-stroke"
          strokeDasharray={dashArray}
          strokeDashoffset={dashOffset}
          style={
            drawPhase === "drawing"
              ? {
                  transition: `stroke-dashoffset ${RIM_DURATION_SEC}s cubic-bezier(0.22, 1, 0.36, 1)`,
                }
              : undefined
          }
        />
      </g>
    </svg>
  );
}
