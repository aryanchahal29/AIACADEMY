"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { useSharedWebGL } from "@/components/three/SharedWebGLRoot";
import { createMarbleTextures } from "@/components/three/orbitMaterials";

export interface FinalDoorwayProps {
  /** Whether the Final CTA section is currently visible in viewport */
  active: boolean;
  /** Whether the CTA section has entered viewport at least once */
  entered: boolean;
  /** Viewport View slot Z distance matching PerspectiveCamera fov=35 */
  baseCameraZ?: number;
  /** Ref to #final-cta section element */
  sectionRef: React.RefObject<HTMLElement | null>;
  /** Ref to the .youvo-container wrapping CTA text & controls */
  contentContainerRef: React.RefObject<HTMLDivElement | null>;
  /** Ref to the DOM container of OrbitViewSlot to compute world<->pixel scale */
  slotContainerRef: React.RefObject<HTMLDivElement | null>;
}

const FOV_DEG = 35;
const BAND_WIDTH_PX = 6;
const FRAME_DEPTH_PX = 28;
const FRAME_BEVEL_PX = 1;
const PREFERRED_PADDING_PX = 56;
const MIN_PADDING_PX = 40;
const SECTION_VERTICAL_MARGIN_PX = 24;
const BOTTOM_RADIUS_PX = 12;
const MAX_TOP_RADIUS_PX = 160;
const BEAD_RADIUS_PX = 7;
const TRAIL_DOT_COUNT = 8;
const TOTAL_PARTICLES = 240;
const FALLBACK_PARTICLES = 120;
const PARTICLE_OPACITY = 0.35;
const FLOOR_LINE_EXTEND_RATIO = 0.12;
const FLOOR_LINE_OPACITY = 0.14;
const PARTICLE_GUARD_PX = 40;

const LOOP_DURATION_SEC = 9.0;
const HOVER_SPEED_MULTIPLIER = 1.6;
const YAW_SWAY_MAX = THREE.MathUtils.degToRad(6);
const YAW_SWAY_PERIOD_SEC = 14.0;
const PARALLAX_MAX_PX = 6;

const ENTRANCE_FRAME_OFFSET_PX = 40;
const ENTRANCE_FRAME_DUR_SEC = 0.9;
const ENTRANCE_BEAD_DUR_SEC = 0.25;
const ENTRANCE_PARTICLES_DELAY_SEC = 0.95;
const ENTRANCE_PARTICLES_DUR_SEC = 0.8;

const MARBLE_COLOR = new THREE.Color("#EDE8DC");
const VOLT_COLOR = new THREE.Color("#D4FF3F");

interface MeasuredLayout {
  slotW: number;
  slotH: number;
  secW: number;
  secH: number;
  sheetRadius: number;
  mode: "full" | "fallback";
  /** Inner opening dimensions in CSS px */
  openW: number;
  openH: number;
  /** Y center of inner opening relative to slot center (Up is +Y, CSS px) */
  openCenterY: number;
  /** Tight content half-bounds relative to slot center (CSS px) for hard 40px safety */
  contentHalfW: number;
  contentHalfH: number;
  contentCenterY: number;
  /** Applied clearance padding (between 40 and 56 px) */
  paddingPx: number;
  /** Clamped parallax amplitude in px so clearance never dips < 40px */
  parallaxLimitX: number;
  parallaxLimitY: number;
}

interface ArcSegment {
  length: number;
  sample: (localS: number, out: THREE.Vector2) => void;
}

interface CenterlineLoop {
  totalLength: number;
  segments: ArcSegment[];
  sampleAtFraction: (t: number, out: THREE.Vector2) => void;
}

interface ParticleSeed {
  side: -1 | 1;
  xNorm: number; // 0..1 across side band
  yPx: number; // current Y relative to slot center
  vyPx: number; // 20..40 px/s
  sizePx: number; // 2..3 px
}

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

/** Builds a rounded rectangle path (CW or CCW) with distinct top & bottom corner radii. */
function appendRoundedDoorwayContour(
  path: THREE.Path,
  halfW: number,
  topY: number,
  botY: number,
  rTop: number,
  rBot: number,
  clockwise: boolean
) {
  const rt = Math.min(rTop, halfW - 1, (topY - botY) * 0.48);
  const rb = Math.min(rBot, halfW - 1, (topY - botY) * 0.48);

  if (!clockwise) {
    // Counter-clockwise starting at bottom center
    path.moveTo(0, botY);
    path.lineTo(halfW - rb, botY);
    path.absarc(halfW - rb, botY + rb, rb, -Math.PI / 2, 0, false);
    path.lineTo(halfW, topY - rt);
    path.absarc(halfW - rt, topY - rt, rt, 0, Math.PI / 2, false);
    path.lineTo(-halfW + rt, topY);
    path.absarc(-halfW + rt, topY - rt, rt, Math.PI / 2, Math.PI, false);
    path.lineTo(-halfW, botY + rb);
    path.absarc(-halfW + rb, botY + rb, rb, Math.PI, Math.PI * 1.5, false);
    path.lineTo(0, botY);
  } else {
    // Clockwise starting at bottom center (used for ExtrudeGeometry hole)
    path.moveTo(0, botY);
    path.lineTo(-halfW + rb, botY);
    path.absarc(-halfW + rb, botY + rb, rb, -Math.PI / 2, -Math.PI, true);
    path.lineTo(-halfW, topY - rt);
    path.absarc(-halfW + rt, topY - rt, rt, Math.PI, Math.PI / 2, true);
    path.lineTo(halfW - rt, topY);
    path.absarc(halfW - rt, topY - rt, rt, Math.PI / 2, 0, true);
    path.lineTo(halfW, botY + rb);
    path.absarc(halfW - rb, botY + rb, rb, 0, -Math.PI / 2, true);
    path.lineTo(0, botY);
  }
}

/**
 * Parameterizes the clockwise closed centerline path starting at bottom center
 * (t = 0 -> bottom center; goes left, up left leg, over top, down right leg, back).
 */
function buildCenterlineLoop(
  cHalfW: number,
  cTopY: number,
  cBotY: number,
  rTop: number,
  rBot: number
): CenterlineLoop {
  const rt = Math.min(rTop, cHalfW - 0.001, (cTopY - cBotY) * 0.48);
  const rb = Math.min(rBot, cHalfW - 0.001, (cTopY - cBotY) * 0.48);

  const lineSeg = (
    x0: number,
    y0: number,
    x1: number,
    y1: number
  ): ArcSegment => {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const length = Math.hypot(dx, dy);
    return {
      length,
      sample: (s, out) => {
        const u = length > 0 ? s / length : 0;
        out.set(x0 + dx * u, y0 + dy * u);
      },
    };
  };

  const arcSeg = (
    cx: number,
    cy: number,
    rad: number,
    a0: number,
    a1: number
  ): ArcSegment => {
    const delta = a1 - a0;
    const length = Math.abs(delta) * rad;
    return {
      length,
      sample: (s, out) => {
        const u = length > 0 ? s / length : 0;
        const ang = a0 + delta * u;
        out.set(cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad);
      },
    };
  };

  const segments: ArcSegment[] = [
    // 1. Bottom-center -> bottom-left corner start
    lineSeg(0, cBotY, -cHalfW + rb, cBotY),
    // 2. Bottom-left quarter arc
    arcSeg(-cHalfW + rb, cBotY + rb, rb, -Math.PI / 2, -Math.PI),
    // 3. Up the left vertical leg
    lineSeg(-cHalfW, cBotY + rb, -cHalfW, cTopY - rt),
    // 4. Top-left quarter arc
    arcSeg(-cHalfW + rt, cTopY - rt, rt, Math.PI, Math.PI / 2),
    // 5. Across the top horizontal lintel
    lineSeg(-cHalfW + rt, cTopY, cHalfW - rt, cTopY),
    // 6. Top-right quarter arc
    arcSeg(cHalfW - rt, cTopY - rt, rt, Math.PI / 2, 0),
    // 7. Down the right vertical leg
    lineSeg(cHalfW, cTopY - rt, cHalfW, cBotY + rb),
    // 8. Bottom-right quarter arc
    arcSeg(cHalfW - rb, cBotY + rb, rb, 0, -Math.PI / 2),
    // 9. Back to bottom-center
    lineSeg(cHalfW - rb, cBotY, 0, cBotY),
  ];

  const totalLength = segments.reduce((acc, seg) => acc + seg.length, 0);

  return {
    totalLength,
    segments,
    sampleAtFraction(t: number, out: THREE.Vector2) {
      const wrapped = ((t % 1) + 1) % 1;
      let rem = wrapped * totalLength;
      for (let i = 0; i < segments.length; i++) {
        const seg = segments[i];
        if (rem <= seg.length || i === segments.length - 1) {
          seg.sample(Math.max(0, Math.min(seg.length, rem)), out);
          return;
        }
        rem -= seg.length;
      }
      out.set(0, cBotY);
    },
  };
}

/** Signed distance in 2D pixels to a doorway box with top corner rTop and bottom corner rBot (<= 0 inside). */
function sdDoorway2D(
  px: number,
  py: number,
  halfW: number,
  halfH: number,
  rTop: number,
  rBot: number
): number {
  const r = py > 0 ? rTop : rBot;
  const qx = Math.abs(px) - halfW + r;
  const qy = Math.abs(py) - halfH + r;
  const outDist = Math.hypot(Math.max(qx, 0), Math.max(qy, 0));
  const inDist = Math.min(Math.max(qx, qy), 0);
  return outDist + inDist - r;
}

/**
 * Measures tight CTA content block bounds (pill top to final link bottom, and widest
 * visible text/button box) inside #final-cta and decides full frame vs fallback.
 */
function measureFinalCtaLayout(
  sec: HTMLElement | null,
  container: HTMLElement | null,
  slot: HTMLElement | null
): MeasuredLayout | null {
  if (!sec || !container || !slot || typeof window === "undefined") {
    return null;
  }

  const sr = sec.getBoundingClientRect();
  const slotR = slot.getBoundingClientRect();
  if (slotR.width < 10 || slotR.height < 10) return null;

  const pill = container.querySelector("span.type-label");
  const h2 = container.querySelector("h2");
  const sub = container.querySelector("p.type-lead");
  const btns = Array.from(container.querySelectorAll("button"));
  const reas = container.querySelector("p.type-meta-medium");
  const link = container.querySelector("a");

  const items = [pill, h2, sub, ...btns, reas, link].filter(
    (el): el is Element => Boolean(el)
  );
  if (items.length === 0) return null;

  const boxRects: { l: number; r: number; t: number; b: number }[] = [];
  let minL = Infinity;
  let maxR = -Infinity;
  let minT = Infinity;
  let maxB = -Infinity;

  for (const el of items) {
    let rect: DOMRect;
    if (
      el.tagName === "BUTTON" ||
      el.classList.contains("type-label") ||
      el.tagName === "A"
    ) {
      rect = el.getBoundingClientRect();
    } else {
      const range = document.createRange();
      range.selectNodeContents(el);
      rect = range.getBoundingClientRect();
    }
    if (rect.width <= 0 || rect.height <= 0) continue;
    boxRects.push({ l: rect.left, r: rect.right, t: rect.top, b: rect.bottom });
    minL = Math.min(minL, rect.left);
    maxR = Math.max(maxR, rect.right);
    minT = Math.min(minT, rect.top);
    maxB = Math.max(maxB, rect.bottom);
  }

  if (!Number.isFinite(minL) || !Number.isFinite(minT)) return null;

  const slotCenterX = slotR.left + slotR.width * 0.5;
  const slotCenterY = slotR.top + slotR.height * 0.5;

  // Compute symmetric half-width around slotCenterX so frame stays horizontally centered
  const maxHalfXFromCenter = Math.max(
    Math.abs(minL - slotCenterX),
    Math.abs(maxR - slotCenterX)
  );
  const contentH = maxB - minT;
  const contentCenterYDom = (minT + maxB) * 0.5;
  const contentCenterY = slotCenterY - contentCenterYDom; // +Y is UP

  const sheetRadiusRaw = parseFloat(
    getComputedStyle(document.documentElement).getPropertyValue(
      "--sheet-radius"
    )
  );
  const sheetRadius = Number.isFinite(sheetRadiusRaw) ? sheetRadiusRaw : 48;

  const winW = window.innerWidth;
  if (winW < 768) {
    return {
      slotW: slotR.width,
      slotH: slotR.height,
      secW: sr.width,
      secH: sr.height,
      sheetRadius,
      mode: "fallback",
      openW: maxHalfXFromCenter * 2 + MIN_PADDING_PX * 2,
      openH: contentH + MIN_PADDING_PX * 2,
      openCenterY: contentCenterY,
      contentHalfW: maxHalfXFromCenter,
      contentHalfH: contentH * 0.5,
      contentCenterY,
      paddingPx: MIN_PADDING_PX,
      parallaxLimitX: 0,
      parallaxLimitY: 0,
    };
  }

  // Available room inside section with 24px margins + 4px bead outer overhang
  const beadOverhang = Math.max(0, BEAD_RADIUS_PX - BAND_WIDTH_PX * 0.5);
  const topRoom =
    minT - sr.top - SECTION_VERTICAL_MARGIN_PX - BAND_WIDTH_PX - beadOverhang;
  const botRoom =
    sr.bottom - maxB - SECTION_VERTICAL_MARGIN_PX - BAND_WIDTH_PX - beadOverhang;
  const sideRoom =
    Math.min(slotCenterX - sr.left, sr.right - slotCenterX) -
    maxHalfXFromCenter -
    SECTION_VERTICAL_MARGIN_PX -
    BAND_WIDTH_PX -
    beadOverhang;

  const maxVerticalPad = Math.min(topRoom, botRoom);
  const maxHorizontalPad = sideRoom;

  // Candidate padding starts at 56px and reduces down to 40px if constrained
  let pad = Math.min(PREFERRED_PADDING_PX, maxVerticalPad, maxHorizontalPad);

  // If 768-1023px or tight viewport drops below 40px, use fallback instead of squeezing
  if (pad < MIN_PADDING_PX) {
    return {
      slotW: slotR.width,
      slotH: slotR.height,
      secW: sr.width,
      secH: sr.height,
      sheetRadius,
      mode: "fallback",
      openW: maxHalfXFromCenter * 2 + MIN_PADDING_PX * 2,
      openH: contentH + MIN_PADDING_PX * 2,
      openCenterY: contentCenterY,
      contentHalfW: maxHalfXFromCenter,
      contentHalfH: contentH * 0.5,
      contentCenterY,
      paddingPx: MIN_PADDING_PX,
      parallaxLimitX: 0,
      parallaxLimitY: 0,
    };
  }

  // Clamp integer padding cleanly to [40, 56]
  pad = Math.max(MIN_PADDING_PX, Math.min(PREFERRED_PADDING_PX, Math.floor(pad)));

  let openW = maxHalfXFromCenter * 2 + pad * 2;
  const openH = contentH + pad * 2;
  const openCenterY = contentCenterY;

  // Check every individual content element against large top corner radius so
  // even a wide upper element never comes within 40px of the curved corner arc
  const rTop = Math.min(MAX_TOP_RADIUS_PX, openW / 5);
  let requiredExtraW = 0;
  for (const r of boxRects) {
    const cxL = r.l - slotCenterX;
    const cxR = r.r - slotCenterX;
    const elemHalfW = Math.max(Math.abs(cxL), Math.abs(cxR));
    const elemTopRel = openCenterY + openH * 0.5 - (slotCenterY - r.t); // distance below opening top edge
    if (elemTopRel < rTop) {
      // Circle center is at y = rTop from top edge; vertical offset from arc center = rTop - elemTopRel
      const dy = rTop - elemTopRel;
      if (dy < rTop) {
        const arcChord = rTop - Math.sqrt(Math.max(0, rTop * rTop - dy * dy));
        const neededHalfW = elemHalfW + MIN_PADDING_PX + arcChord + 4;
        requiredExtraW = Math.max(requiredExtraW, neededHalfW * 2 - openW);
      }
    }
  }
  if (requiredExtraW > 0) {
    const canExpand = Math.max(
      0,
      Math.min(sr.width - SECTION_VERTICAL_MARGIN_PX * 2 - BAND_WIDTH_PX * 2 - openW, requiredExtraW)
    );
    openW += canExpand;
    if (canExpand + 1 < requiredExtraW) {
      return {
        slotW: slotR.width,
        slotH: slotR.height,
        secW: sr.width,
        secH: sr.height,
        sheetRadius,
        mode: "fallback",
        openW,
        openH,
        openCenterY,
        contentHalfW: maxHalfXFromCenter,
        contentHalfH: contentH * 0.5,
        contentCenterY,
        paddingPx: pad,
        parallaxLimitX: 0,
        parallaxLimitY: 0,
      };
    }
  }

  // Account for yaw sway cosine/perspective foreshortening + 6px parallax while keeping >= 40px clearance
  const parallaxLimitX = Math.max(
    0,
    Math.min(PARALLAX_MAX_PX, openW * 0.5 - maxHalfXFromCenter - MIN_PADDING_PX - 3)
  );
  const parallaxLimitY = Math.max(
    0,
    Math.min(PARALLAX_MAX_PX, pad - MIN_PADDING_PX)
  );

  return {
    slotW: slotR.width,
    slotH: slotR.height,
    secW: sr.width,
    secH: sr.height,
    sheetRadius,
    mode: "full",
    openW,
    openH,
    openCenterY,
    contentHalfW: maxHalfXFromCenter,
    contentHalfH: contentH * 0.5,
    contentCenterY,
    paddingPx: pad,
    parallaxLimitX,
    parallaxLimitY,
  };
}

export function FinalDoorway({
  active,
  entered,
  baseCameraZ = 10.5,
  sectionRef,
  contentContainerRef,
  slotContainerRef,
}: FinalDoorwayProps) {
  const { assets } = useSharedWebGL();
  const invalidate = useThree((state) => state.invalidate);

  const [layout, setLayout] = useState<MeasuredLayout | null>(null);

  const doorwayGroupRef = useRef<THREE.Group | null>(null);
  const frameMeshRef = useRef<THREE.Mesh | null>(null);
  const trailMeshRef = useRef<THREE.Mesh | null>(null);
  const beadMeshRef = useRef<THREE.Mesh | null>(null);
  const particlesRef = useRef<THREE.Points | null>(null);

  const reducedMotionRef = useRef(false);
  const pointerFineRef = useRef(false);
  const pointerTargetRef = useRef({ x: 0, y: 0 });
  const pointerCurrRef = useRef({ x: 0, y: 0 });

  const hoverSpeedTargetRef = useRef(1.0);
  const speedCurrRef = useRef(1.0);
  const beadFracRef = useRef(0);

  const entranceStartedRef = useRef(false);
  const entranceTimeRef = useRef(0);

  // Layout snapshot used inside useFrame without triggering hook immutability checks
  const activeLayoutRef = useRef<MeasuredLayout | null>(null);
  const centerlineRef = useRef<CenterlineLoop | null>(null);
  const loopParamsRef = useRef({
    outerHalfW: 0,
    outerBotY: 0,
    beadRadiusWorld: 0.05,
    pxToWorld: 0.01,
    centerZ: 0,
    floorLineHalfW: 1,
    dotSizeWorld: 0.02,
  });

  // Immutable seed metadata for 240 particles + separate mutable Y array ref
  const particleSeeds = useMemo(() => {
    let seed = 13379;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const seeds: Omit<ParticleSeed, "yPx">[] = [];
    for (let i = 0; i < TOTAL_PARTICLES; i++) {
      seeds.push({
        side: i % 2 === 0 ? -1 : 1,
        xNorm: rand(),
        vyPx: 20 + rand() * 20, // 20..40 px/s
        sizePx: 2 + rand(), // 2..3 px
      });
    }
    return seeds;
  }, []);
  const particleYRef = useRef<Float32Array | null>(null);

  // Subscribe to media queries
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

  // Measure CTA content block via ResizeObserver and after document.fonts.ready
  useEffect(() => {
    const sec = sectionRef.current;
    const container = contentContainerRef.current;
    const slot = slotContainerRef.current;
    if (!sec || !container || !slot) return;

    let rafId = 0;
    const runMeasure = () => {
      window.cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(() => {
        const next = measureFinalCtaLayout(sec, container, slot);
        if (!next) return;
        setLayout((prev) => {
          if (
            prev &&
            prev.mode === next.mode &&
            Math.abs(prev.slotW - next.slotW) < 1 &&
            Math.abs(prev.slotH - next.slotH) < 1 &&
            Math.abs(prev.openW - next.openW) < 1 &&
            Math.abs(prev.openH - next.openH) < 1 &&
            Math.abs(prev.openCenterY - next.openCenterY) < 1
          ) {
            return prev;
          }
          return next;
        });
        invalidate();
      });
    };

    runMeasure();

    const ro = new ResizeObserver(runMeasure);
    ro.observe(sec);
    ro.observe(container);
    ro.observe(slot);

    let cancelled = false;
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) runMeasure();
      });
    }

    window.addEventListener("resize", runMeasure, { passive: true });
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener("resize", runMeasure);
    };
  }, [sectionRef, contentContainerRef, slotContainerRef, invalidate]);

  // Observe Enroll button hover/focus without changing button props or markup
  useEffect(() => {
    const container = contentContainerRef.current;
    if (!container) return;
    const buttons = Array.from(container.querySelectorAll("button"));
    if (buttons.length === 0) return;

    let activeCount = 0;
    const bump = () => {
      activeCount++;
      hoverSpeedTargetRef.current = HOVER_SPEED_MULTIPLIER;
    };
    const drop = () => {
      activeCount = Math.max(0, activeCount - 1);
      if (activeCount === 0) hoverSpeedTargetRef.current = 1.0;
    };

    for (const btn of buttons) {
      btn.addEventListener("mouseenter", bump, { passive: true });
      btn.addEventListener("mouseleave", drop, { passive: true });
      btn.addEventListener("focus", bump, { passive: true });
      btn.addEventListener("blur", drop, { passive: true });
    }
    return () => {
      for (const btn of buttons) {
        btn.removeEventListener("mouseenter", bump);
        btn.removeEventListener("mouseleave", drop);
        btn.removeEventListener("focus", bump);
        btn.removeEventListener("blur", drop);
      }
      hoverSpeedTargetRef.current = 1.0;
    };
  }, [contentContainerRef]);

  // Pointer-follow subtle parallax (<= 6px, pointer-fine only)
  useEffect(() => {
    if (!active) return;
    const onMove = (e: PointerEvent) => {
      if (!pointerFineRef.current || reducedMotionRef.current) return;
      const nx = Math.max(-1, Math.min(1, (e.clientX / window.innerWidth) * 2 - 1));
      const ny = Math.max(-1, Math.min(1, (e.clientY / window.innerHeight) * 2 - 1));
      pointerTargetRef.current.x = nx;
      pointerTargetRef.current.y = -ny;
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

  // Trigger entrance clock once on first viewport entry
  useEffect(() => {
    if (entered && !entranceStartedRef.current) {
      entranceStartedRef.current = true;
      entranceTimeRef.current = reducedMotionRef.current ? 10 : 0;
      invalidate();
    }
  }, [entered, invalidate]);

  // Marble textures (reusing shared WebGL portal textures safely)
  const marbleTextures = useMemo(() => {
    const local =
      assets.marbleColorMap && assets.marbleBumpMap
        ? null
        : createMarbleTextures();
    return {
      colorMap: assets.marbleColorMap ?? local!.colorMap,
      bumpMap: assets.marbleBumpMap ?? local!.bumpMap,
      local,
    };
  }, [assets.marbleColorMap, assets.marbleBumpMap]);

  // Persistent materials (disposed on unmount)
  const materials = useMemo(() => {
    const frameMat = new THREE.MeshPhysicalMaterial({
      color: MARBLE_COLOR.clone(),
      map: marbleTextures.colorMap,
      bumpMap: marbleTextures.bumpMap,
      bumpScale: 0.012,
      roughness: 0.3,
      metalness: 0.03,
      clearcoat: 0.5,
      clearcoatRoughness: 0.2,
      envMap: assets.envMap,
      envMapIntensity: 0.85,
      transparent: true,
      opacity: 0,
      depthWrite: true,
    });

    const beadMat = new THREE.MeshPhysicalMaterial({
      color: VOLT_COLOR.clone(),
      roughness: 0.18,
      metalness: 0.04,
      clearcoat: 0.8,
      clearcoatRoughness: 0.14,
      envMap: assets.envMap,
      envMapIntensity: 0.9,
      transparent: true,
      opacity: 0,
    });

    const trailAndFloorMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: true,
      uniforms: {
        uColor: { value: new THREE.Color("#F3EFE6") },
      },
      vertexShader: `
        attribute float aKind;
        attribute float aAlpha;
        varying vec2 vUv;
        varying float vKind;
        varying float vAlpha;
        void main() {
          vUv = uv;
          vKind = aKind;
          vAlpha = aAlpha;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        varying vec2 vUv;
        varying float vKind;
        varying float vAlpha;
        void main() {
          float a = vAlpha;
          if (vKind > 0.5) {
            vec2 d = (vUv - 0.5) * 2.0;
            float dist = length(d);
            float circle = 1.0 - smoothstep(0.55, 1.0, dist);
            a *= circle;
          }
          if (a <= 0.001) discard;
          gl_FragColor = vec4(uColor, a);
        }
      `,
    });

    const particleMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: false,
      uniforms: {
        uColor: { value: new THREE.Color("#F3EFE6") },
        uPixelRatio: { value: 1 },
      },
      vertexShader: `
        attribute float aSize;
        attribute float aAlpha;
        uniform float uPixelRatio;
        varying float vAlpha;
        void main() {
          vAlpha = aAlpha;
          gl_PointSize = aSize * uPixelRatio;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        varying float vAlpha;
        void main() {
          vec2 d = (gl_PointCoord - 0.5) * 2.0;
          float circle = 1.0 - smoothstep(0.45, 1.0, length(d));
          float a = circle * vAlpha;
          if (a <= 0.001) discard;
          gl_FragColor = vec4(uColor, a);
        }
      `,
    });

    return { frameMat, beadMat, trailAndFloorMat, particleMat };
  }, [marbleTextures.colorMap, marbleTextures.bumpMap, assets.envMap]);

  // Persistent unit sphere & dynamic quad/point buffers (disposed cleanly on unmount)
  const staticBuffers = useMemo(() => {
    const beadGeo = new THREE.SphereGeometry(1, 24, 18);

    // Quad 0 = 1px Floor Line, Quads 1..8 = 8 Trail Dots -> 1 single BufferGeometry
    const quadCount = 1 + TRAIL_DOT_COUNT;
    const positions = new Float32Array(quadCount * 4 * 3);
    const uvs = new Float32Array(quadCount * 4 * 2);
    const kinds = new Float32Array(quadCount * 4);
    const alphas = new Float32Array(quadCount * 4);
    const indices: number[] = [];

    for (let q = 0; q < quadCount; q++) {
      const vBase = q * 4;
      uvs[(vBase + 0) * 2 + 0] = 0;
      uvs[(vBase + 0) * 2 + 1] = 0;
      uvs[(vBase + 1) * 2 + 0] = 1;
      uvs[(vBase + 1) * 2 + 1] = 0;
      uvs[(vBase + 2) * 2 + 0] = 1;
      uvs[(vBase + 2) * 2 + 1] = 1;
      uvs[(vBase + 3) * 2 + 0] = 0;
      uvs[(vBase + 3) * 2 + 1] = 1;

      const kind = q === 0 ? 0.0 : 1.0;
      for (let k = 0; k < 4; k++) {
        kinds[vBase + k] = kind;
      }
      indices.push(
        vBase + 0,
        vBase + 1,
        vBase + 2,
        vBase + 0,
        vBase + 2,
        vBase + 3
      );
    }

    const trailFloorGeo = new THREE.BufferGeometry();
    trailFloorGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    trailFloorGeo.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
    trailFloorGeo.setAttribute("aKind", new THREE.BufferAttribute(kinds, 1));
    trailFloorGeo.setAttribute("aAlpha", new THREE.BufferAttribute(alphas, 1));
    trailFloorGeo.setIndex(indices);

    const particlePositions = new Float32Array(TOTAL_PARTICLES * 3);
    const particleSizes = new Float32Array(TOTAL_PARTICLES);
    const particleAlphas = new Float32Array(TOTAL_PARTICLES);
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(particlePositions, 3)
    );
    particleGeo.setAttribute(
      "aSize",
      new THREE.BufferAttribute(particleSizes, 1)
    );
    particleGeo.setAttribute(
      "aAlpha",
      new THREE.BufferAttribute(particleAlphas, 1)
    );
    particleGeo.setDrawRange(0, TOTAL_PARTICLES);

    return { beadGeo, trailFloorGeo, particleGeo };
  }, []);

  // Build / rebuild ExtrudeGeometry whenever measured CTA layout changes; dispose previous geometry cleanly
  const frameGeometry = useMemo(() => {
    if (!layout || layout.mode !== "full") return null;

    const worldH =
      2 * baseCameraZ * Math.tan(THREE.MathUtils.degToRad(FOV_DEG * 0.5));
    const pxToWorld = worldH / Math.max(1, layout.slotH);

    const openHalfWPx = layout.openW * 0.5;
    const openHalfHPx = layout.openH * 0.5;
    const openTopYPx = openHalfHPx;
    const openBotYPx = -openHalfHPx;
    const rTopInnerPx = Math.min(MAX_TOP_RADIUS_PX, layout.openW / 5);
    const rBotInnerPx = BOTTOM_RADIUS_PX;

    const outerHalfWPx = openHalfWPx + BAND_WIDTH_PX;
    const outerTopYPx = openTopYPx + BAND_WIDTH_PX;
    const outerBotYPx = openBotYPx - BAND_WIDTH_PX;
    const rTopOuterPx = rTopInnerPx + BAND_WIDTH_PX;
    const rBotOuterPx = rBotInnerPx + BAND_WIDTH_PX;

    // Account for ExtrudeGeometry bevelSize expansion so finished face band width === exact 6px
    const bevelWorld = FRAME_BEVEL_PX * pxToWorld;
    const extOuterHalfW = (outerHalfWPx - FRAME_BEVEL_PX) * pxToWorld;
    const extOuterTopY = (outerTopYPx - FRAME_BEVEL_PX) * pxToWorld;
    const extOuterBotY = (outerBotYPx + FRAME_BEVEL_PX) * pxToWorld;
    const extOuterRTop = (rTopOuterPx - FRAME_BEVEL_PX) * pxToWorld;
    const extOuterRBot = (rBotOuterPx - FRAME_BEVEL_PX) * pxToWorld;

    const extHoleHalfW = (openHalfWPx + FRAME_BEVEL_PX) * pxToWorld;
    const extHoleTopY = (openTopYPx - FRAME_BEVEL_PX) * pxToWorld;
    const extHoleBotY = (openBotYPx + FRAME_BEVEL_PX) * pxToWorld;
    const extHoleRTop = Math.max(0.002, (rTopInnerPx - FRAME_BEVEL_PX) * pxToWorld);
    const extHoleRBot = Math.max(0.002, (rBotInnerPx - FRAME_BEVEL_PX) * pxToWorld);

    const outerShape = new THREE.Shape();
    appendRoundedDoorwayContour(
      outerShape,
      extOuterHalfW,
      extOuterTopY,
      extOuterBotY,
      extOuterRTop,
      extOuterRBot,
      false
    );

    const holePath = new THREE.Path();
    appendRoundedDoorwayContour(
      holePath,
      extHoleHalfW,
      extHoleTopY,
      extHoleBotY,
      extHoleRTop,
      extHoleRBot,
      true
    );
    outerShape.holes.push(holePath);

    const extrudeDepth = Math.max(
      0.01,
      (FRAME_DEPTH_PX - FRAME_BEVEL_PX * 2) * pxToWorld
    );
    const geo = new THREE.ExtrudeGeometry(outerShape, {
      depth: extrudeDepth,
      bevelEnabled: true,
      bevelThickness: bevelWorld,
      bevelSize: bevelWorld,
      bevelSegments: 2,
      curveSegments: 36,
    });
    // Center extrusion in Z around 0 so [-14px .. +14px] is symmetric
    geo.translate(0, 0, -extrudeDepth * 0.5);

    // Normalize UVs across finished doorway bounds so marble veining maps evenly
    const minX = -outerHalfWPx * pxToWorld;
    const spanX = Math.max(0.001, outerHalfWPx * 2 * pxToWorld);
    const minY = outerBotYPx * pxToWorld;
    const spanY = Math.max(0.001, (outerTopYPx - outerBotYPx) * pxToWorld);

    const posAttr = geo.attributes.position as THREE.BufferAttribute;
    const uvAttr = geo.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < posAttr.count; i++) {
      const vx = posAttr.getX(i);
      const vy = posAttr.getY(i);
      const u = 0.05 + 0.9 * ((vx - minX) / spanX);
      const v = 0.05 + 0.9 * ((vy - minY) / spanY);
      uvAttr.setXY(i, u, v);
    }
    uvAttr.needsUpdate = true;
    geo.computeVertexNormals();

    return geo;
  }, [layout, baseCameraZ]);

  // Dispose rebuilt ExtrudeGeometry cleanly whenever replaced or unmounted
  useEffect(() => {
    return () => {
      if (frameGeometry) frameGeometry.dispose();
    };
  }, [frameGeometry]);

  // Sync layout metrics, centerline path, particle sizes, and floor line geometry safely
  useEffect(() => {
    activeLayoutRef.current = layout;
    if (!layout) return;

    const worldH =
      2 * baseCameraZ * Math.tan(THREE.MathUtils.degToRad(FOV_DEG * 0.5));
    const pxToWorld = worldH / Math.max(1, layout.slotH);

    const openHalfWPx = layout.openW * 0.5;
    const openHalfHPx = layout.openH * 0.5;
    const rTopInnerPx = Math.min(MAX_TOP_RADIUS_PX, layout.openW / 5);
    const rBotInnerPx = BOTTOM_RADIUS_PX;

    const outerHalfW = (openHalfWPx + BAND_WIDTH_PX) * pxToWorld;
    const outerBotY = -(openHalfHPx + BAND_WIDTH_PX) * pxToWorld;

    // Frame centerline sits at inner + 3px (exact middle of 6px band)
    const cHalfW = (openHalfWPx + BAND_WIDTH_PX * 0.5) * pxToWorld;
    const cTopY = (openHalfHPx + BAND_WIDTH_PX * 0.5) * pxToWorld;
    const cBotY = -(openHalfHPx + BAND_WIDTH_PX * 0.5) * pxToWorld;
    const cRTop = (rTopInnerPx + BAND_WIDTH_PX * 0.5) * pxToWorld;
    const cRBot = (rBotInnerPx + BAND_WIDTH_PX * 0.5) * pxToWorld;

    centerlineRef.current = buildCenterlineLoop(
      cHalfW,
      cTopY,
      cBotY,
      cRTop,
      cRBot
    );

    const floorHalfW = outerHalfW * (1 + FLOOR_LINE_EXTEND_RATIO);
    const fallbackFloorY =
      layout.mode === "fallback"
        ? (layout.contentCenterY - layout.contentHalfH - MIN_PADDING_PX) * pxToWorld
        : outerBotY;

    loopParamsRef.current = {
      outerHalfW: layout.mode === "full" ? outerHalfW : (layout.contentHalfW + MIN_PADDING_PX) * pxToWorld,
      outerBotY: fallbackFloorY,
      beadRadiusWorld: BEAD_RADIUS_PX * pxToWorld,
      pxToWorld,
      centerZ: (FRAME_DEPTH_PX * 0.5 + 0.5) * pxToWorld,
      floorLineHalfW: floorHalfW,
      dotSizeWorld: 2.8 * pxToWorld,
    };

    // Update Quad 0 (1px horizontal floor line) right on mount/resize
    const trailMesh = trailMeshRef.current;
    if (trailMesh) {
      const posAttr = trailMesh.geometry.attributes
        .position as THREE.BufferAttribute;
      const halfLineH = 0.55 * pxToWorld;
      const yLine = layout.mode === "fallback" ? fallbackFloorY : outerBotY;
      const fw =
        layout.mode === "fallback"
          ? Math.min(
              layout.slotW * 0.45 * pxToWorld,
              (layout.contentHalfW + 40) * (1 + FLOOR_LINE_EXTEND_RATIO) * pxToWorld
            )
          : floorHalfW;
      posAttr.setXYZ(0, -fw, yLine - halfLineH, 0);
      posAttr.setXYZ(1, fw, yLine - halfLineH, 0);
      posAttr.setXYZ(2, fw, yLine + halfLineH, 0);
      posAttr.setXYZ(3, -fw, yLine + halfLineH, 0);
      posAttr.needsUpdate = true;
    }

    // Update particle seed sizes, initial Y positions, and active count (240 / 120)
    if (!particleYRef.current) {
      const initY = new Float32Array(TOTAL_PARTICLES);
      let s = 54321;
      for (let i = 0; i < TOTAL_PARTICLES; i++) {
        s = (s * 1664525 + 1013904223) >>> 0;
        initY[i] = (s / 4294967296 - 0.5) * Math.max(300, layout.slotH - 40);
      }
      particleYRef.current = initY;
    }

    const pts = particlesRef.current;
    if (pts) {
      const activeCount =
        layout.mode === "fallback" ? FALLBACK_PARTICLES : TOTAL_PARTICLES;
      pts.geometry.setDrawRange(0, activeCount);
      const sizeAttr = pts.geometry.attributes.aSize as THREE.BufferAttribute;
      for (let i = 0; i < TOTAL_PARTICLES; i++) {
        sizeAttr.setX(i, particleSeeds[i].sizePx);
      }
      sizeAttr.needsUpdate = true;
    }

    invalidate();
  }, [layout, baseCameraZ, particleSeeds, invalidate]);

  // Final cleanup on unmount: dispose all Three.js geometries, materials, local textures
  useEffect(() => {
    return () => {
      materials.frameMat.dispose();
      materials.beadMat.dispose();
      materials.trailAndFloorMat.dispose();
      materials.particleMat.dispose();
      staticBuffers.beadGeo.dispose();
      staticBuffers.trailFloorGeo.dispose();
      staticBuffers.particleGeo.dispose();
      if (marbleTextures.local) {
        marbleTextures.local.colorMap.dispose();
        marbleTextures.local.bumpMap.dispose();
      }
    };
  }, [materials, staticBuffers, marbleTextures]);

  const tmpPosVecRef = useRef(new THREE.Vector2());

  useFrame((state, delta) => {
    const curLayout = activeLayoutRef.current;
    if (!curLayout) return;

    const dt = Math.min(delta, 0.05);
    const reduced = reducedMotionRef.current;
    const isFallback = curLayout.mode === "fallback";
    const params = loopParamsRef.current;
    const pxToWorld = params.pxToWorld;

    // 1. Entrance sequence clock (frame 0.9s -> bead bottom appear & start -> particles 0.8s)
    if (entranceStartedRef.current && !reduced) {
      entranceTimeRef.current += dt;
    }
    const entT = reduced ? 10 : entranceTimeRef.current;
    const frameEntRaw = Math.max(0, Math.min(1, entT / ENTRANCE_FRAME_DUR_SEC));
    const frameEntEased = easeEditorial(frameEntRaw);
    const frameOpacity = reduced ? 1 : frameEntEased;
    const frameRisePx = reduced ? 0 : -ENTRANCE_FRAME_OFFSET_PX * (1 - frameEntEased);

    const beadEntRaw = reduced
      ? 1
      : entT >= ENTRANCE_FRAME_DUR_SEC
      ? Math.min(1, (entT - ENTRANCE_FRAME_DUR_SEC) / ENTRANCE_BEAD_DUR_SEC)
      : 0;
    const beadScaleFactor = easeEditorial(beadEntRaw);

    const partEntRaw = reduced
      ? 0
      : entT >= ENTRANCE_PARTICLES_DELAY_SEC
      ? Math.min(
          1,
          (entT - ENTRANCE_PARTICLES_DELAY_SEC) / ENTRANCE_PARTICLES_DUR_SEC
        )
      : 0;
    const particleEntrance = easeEditorial(partEntRaw);

    // 2. Gentle yaw sway (±6deg, ~14s) + pointer-follow parallax (<= 6px, fine pointer only)
    const elapsed = state.clock.elapsedTime;
    const swayYaw =
      reduced || isFallback
        ? 0
        : Math.sin((elapsed * Math.PI * 2) / YAW_SWAY_PERIOD_SEC) * YAW_SWAY_MAX;

    if (!reduced && !isFallback && pointerFineRef.current) {
      const k = 1 - Math.exp(-7 * dt);
      pointerCurrRef.current.x +=
        (pointerTargetRef.current.x - pointerCurrRef.current.x) * k;
      pointerCurrRef.current.y +=
        (pointerTargetRef.current.y - pointerCurrRef.current.y) * k;
    } else {
      pointerCurrRef.current.x = 0;
      pointerCurrRef.current.y = 0;
    }

    const parallaxXPx = pointerCurrRef.current.x * curLayout.parallaxLimitX;
    const parallaxYPx = pointerCurrRef.current.y * curLayout.parallaxLimitY;

    if (doorwayGroupRef.current) {
      doorwayGroupRef.current.rotation.y = swayYaw;
      const baseCenterYWorld = isFallback
        ? 0
        : curLayout.openCenterY * pxToWorld;
      doorwayGroupRef.current.position.set(
        parallaxXPx * pxToWorld,
        baseCenterYWorld + (frameRisePx + parallaxYPx) * pxToWorld,
        0
      );
    }

    // 3. Marble Frame material & Bead material opacities (mounted mesh refs)
    if (frameMeshRef.current) {
      const fMat = frameMeshRef.current.material as THREE.MeshPhysicalMaterial;
      fMat.opacity = isFallback ? 0 : frameOpacity;
      frameMeshRef.current.visible = !isFallback && frameOpacity > 0.001;
    }

    // 4. Bead loop & hover/focus 1.6x smooth speed ramp
    const speedK = 1 - Math.exp(-5.5 * dt);
    speedCurrRef.current +=
      (hoverSpeedTargetRef.current - speedCurrRef.current) * speedK;

    if (reduced) {
      // Static reduced-motion frame: bead sits cleanly at top center of the frame
      beadFracRef.current = 0.5;
    } else if (!isFallback && beadEntRaw > 0) {
      beadFracRef.current =
        (beadFracRef.current + (dt * speedCurrRef.current) / LOOP_DURATION_SEC) %
        1;
    }

    const centerline = centerlineRef.current;
    const posVec = tmpPosVecRef.current;

    if (beadMeshRef.current && centerline && !isFallback) {
      centerline.sampleAtFraction(beadFracRef.current, posVec);
      beadMeshRef.current.position.set(posVec.x, posVec.y, params.centerZ);
      const rWorld = params.beadRadiusWorld * beadScaleFactor;
      beadMeshRef.current.scale.setScalar(Math.max(0.0001, rWorld));
      const bMat = beadMeshRef.current.material as THREE.MeshPhysicalMaterial;
      bMat.opacity = beadScaleFactor;
      beadMeshRef.current.visible = beadScaleFactor > 0.005;
    } else if (beadMeshRef.current) {
      beadMeshRef.current.visible = false;
    }

    // 5. Update Floor Line (Quad 0) & 8 Trail Dots (Quads 1..8) in ONE BufferGeometry
    const trailMesh = trailMeshRef.current;
    if (trailMesh) {
      const posAttr = trailMesh.geometry.attributes
        .position as THREE.BufferAttribute;
      const alphaAttr = trailMesh.geometry.attributes
        .aAlpha as THREE.BufferAttribute;

      const floorAlpha = (isFallback ? 1 : frameOpacity) * FLOOR_LINE_OPACITY;
      for (let k = 0; k < 4; k++) {
        alphaAttr.setX(k, floorAlpha);
      }

      const showTrail = !isFallback && !reduced && beadScaleFactor > 0.05;
      const trailSpacingFrac =
        centerline && centerline.totalLength > 0
          ? (11 * pxToWorld) / centerline.totalLength
          : 0.01;

      for (let d = 0; d < TRAIL_DOT_COUNT; d++) {
        const quadIdx = 1 + d;
        const vBase = quadIdx * 4;
        if (showTrail && centerline) {
          const frac = beadFracRef.current - (d + 1) * trailSpacingFrac;
          centerline.sampleAtFraction(frac, posVec);
          const falloff = 1 - d / TRAIL_DOT_COUNT;
          const dotAlpha = falloff * falloff * 0.62 * beadScaleFactor;
          const dotR = params.dotSizeWorld * (0.45 + 0.55 * falloff);
          const z = params.centerZ + 0.5 * pxToWorld;

          posAttr.setXYZ(vBase + 0, posVec.x - dotR, posVec.y - dotR, z);
          posAttr.setXYZ(vBase + 1, posVec.x + dotR, posVec.y - dotR, z);
          posAttr.setXYZ(vBase + 2, posVec.x + dotR, posVec.y + dotR, z);
          posAttr.setXYZ(vBase + 3, posVec.x - dotR, posVec.y + dotR, z);
          for (let k = 0; k < 4; k++) alphaAttr.setX(vBase + k, dotAlpha);
        } else {
          for (let k = 0; k < 4; k++) alphaAttr.setX(vBase + k, 0);
        }
      }
      posAttr.needsUpdate = true;
      alphaAttr.needsUpdate = true;
    }

    // 6. Update upward-drifting ivory particles (strictly outside frame + >= 40px guard!)
    const pts = particlesRef.current;
    if (pts) {
      const pMat = pts.material as THREE.ShaderMaterial;
      pMat.uniforms.uPixelRatio.value = Math.min(2, window.devicePixelRatio || 1);

      const posAttr = pts.geometry.attributes.position as THREE.BufferAttribute;
      const alphaAttr = pts.geometry.attributes.aAlpha as THREE.BufferAttribute;

      const activeCount = isFallback ? FALLBACK_PARTICLES : TOTAL_PARTICLES;
      const guardHalfW = isFallback
        ? curLayout.contentHalfW + PARTICLE_GUARD_PX
        : curLayout.openW * 0.5 + BAND_WIDTH_PX + PARTICLE_GUARD_PX;
      const guardHalfH = isFallback
        ? curLayout.contentHalfH + PARTICLE_GUARD_PX
        : curLayout.openH * 0.5 + BAND_WIDTH_PX + PARTICLE_GUARD_PX;
      const guardRTop = isFallback
        ? 24
        : Math.min(MAX_TOP_RADIUS_PX, curLayout.openW / 5) + PARTICLE_GUARD_PX;
      const guardRBot = isFallback ? 24 : BOTTOM_RADIUS_PX + PARTICLE_GUARD_PX;
      const guardCenterY = curLayout.openCenterY;

      const outerMaxX = curLayout.slotW * 0.5 - 16;
      const topLimitY = curLayout.slotH * 0.5 - 12;
      const botLimitY = -curLayout.slotH * 0.5 + 24; // stay clear of footer hairline
      const bandWidth = Math.max(0, outerMaxX - guardHalfW);
      const ySpan = Math.max(40, topLimitY - botLimitY);

      const effectiveGlobal = reduced ? 0 : isFallback ? 1 : particleEntrance;
      const pY = particleYRef.current;
      const sheetHalfW = curLayout.slotW * 0.5;
      const sheetTopY = curLayout.slotH * 0.5;
      const sheetR = curLayout.sheetRadius;

      for (let i = 0; i < activeCount; i++) {
        const seed = particleSeeds[i];
        if (!pY) continue;
        pY[i] += seed.vyPx * dt;
        if (pY[i] > topLimitY) {
          pY[i] = botLimitY + ((pY[i] - topLimitY) % ySpan);
        }

        if (bandWidth < 2 || effectiveGlobal <= 0.001) {
          alphaAttr.setX(i, 0);
          continue;
        }

        const xPx = seed.side * (guardHalfW + 4 + seed.xNorm * (bandWidth - 4));
        const yPx = pY[i];

        // Hard 40px guard against outer frame / content block
        const distFrame = sdDoorway2D(
          xPx,
          yPx - guardCenterY,
          guardHalfW - PARTICLE_GUARD_PX,
          guardHalfH - PARTICLE_GUARD_PX,
          guardRTop - PARTICLE_GUARD_PX,
          guardRBot - PARTICLE_GUARD_PX
        );
        const frameSafeFade = THREE.MathUtils.smoothstep(
          distFrame,
          PARTICLE_GUARD_PX,
          PARTICLE_GUARD_PX + 18
        );

        // Keep particles strictly inside top rounded sheet corners
        let cornerFade = 1;
        const absX = Math.abs(xPx);
        const cornerCx = sheetHalfW - sheetR;
        const cornerCy = sheetTopY - sheetR;
        if (absX > cornerCx && yPx > cornerCy && sheetR > 14) {
          const dCorner = Math.hypot(absX - cornerCx, yPx - cornerCy);
          cornerFade =
            1 - THREE.MathUtils.smoothstep(dCorner, sheetR - 14, sheetR - 4);
        }

        // Soft fade out near top edge and bottom footer hairline
        const topFade =
          1 - THREE.MathUtils.smoothstep(yPx, topLimitY - 64, topLimitY);
        const botFade =
          THREE.MathUtils.smoothstep(yPx, botLimitY, botLimitY + 34);

        const alpha =
          PARTICLE_OPACITY *
          effectiveGlobal *
          frameSafeFade *
          cornerFade *
          topFade *
          botFade;

        posAttr.setXYZ(i, xPx * pxToWorld, yPx * pxToWorld, -0.05);
        alphaAttr.setX(i, alpha);
      }

      posAttr.needsUpdate = true;
      alphaAttr.needsUpdate = true;
    }
  });

  return (
    <>
      <ambientLight intensity={0.28} color="#F3EFE6" />
      <directionalLight
        position={[-4.5, 4.2, 5.2]}
        intensity={2.1}
        color="#FFFDF8"
      />
      <directionalLight
        position={[4.2, 2.2, -3.5]}
        intensity={1.35}
        color="#F3EFE6"
      />

      {/* Draw Call 4: 240 Ivory Particles strictly outside frame (>= 40px clear) */}
      <points
        ref={particlesRef}
        geometry={staticBuffers.particleGeo}
        material={materials.particleMat}
        frustumCulled={false}
      />

      <group ref={doorwayGroupRef}>
        {/* Draw Call 1: Polished Ivory Marble Extruded Doorway Frame */}
        {frameGeometry && (
          <mesh
            ref={frameMeshRef}
            geometry={frameGeometry}
            material={materials.frameMat}
            renderOrder={2}
          />
        )}

        {/* Draw Call 2: 1px Horizontal Floor Line + 8 Fading Ivory Trail Dots */}
        <mesh
          ref={trailMeshRef}
          geometry={staticBuffers.trailFloorGeo}
          material={materials.trailAndFloorMat}
          renderOrder={3}
          frustumCulled={false}
        />

        {/* Draw Call 3: Glossy Volt Sphere Bead (radius 7px) */}
        <mesh
          ref={beadMeshRef}
          geometry={staticBuffers.beadGeo}
          material={materials.beadMat}
          renderOrder={4}
        />
      </group>
    </>
  );
}
