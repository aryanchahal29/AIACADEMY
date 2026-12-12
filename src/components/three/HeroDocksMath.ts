import type { HeroFloatingCard } from "@/config/academy";

export interface Point2D {
  x: number;
  y: number;
}

export interface Rect2D {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface CubicBezier2D {
  /** Port anchor (u = 0) */
  p0: Point2D;
  /** Outward port departure control point */
  c1: Point2D;
  /** Radial dock arrival control point */
  c2: Point2D;
  /** Dock anchor on reticle (u = 1) */
  p3: Point2D;
}

export interface BezierArcLut {
  u: Float64Array;
  s: Float64Array;
  totalLength: number;
}

export interface DockGeometry {
  cx: number;
  cy: number;
  modelRadius: number;
  reticleRadius: number;
  reticlePaths: string[];
  dockPoints: Point2D[];
  beziers: CubicBezier2D[];
  linePaths: string[];
}

export const HERO_RETICLE_SCALE = 1.12;
export const HERO_RETICLE_HALF_SPAN_DEG = 25;
export const HERO_CROWN_RETICLE_HALF_SPAN_DEG = 15;
export const HERO_TABLET_MIN_CLEARANCE_PX = 24;
export const HERO_CROWN_MIN_SCALE = 0.85;
export const HERO_CROWN_MIN_CLEARANCE_PX = 24;
export const HERO_CROWN_STAGGER_TRIGGER_PX = 16;
export const HERO_CROWN_STAGGER_MIN_GAP_PX = 12;

export const IDLE_CYCLE_INTERVAL_MS = 2400;
export const HOVER_CYCLE_INTERVAL_MS = 1600;
export const HOVER_RESUME_DELAY_MS = 800;
export const DOCK_FLASH_END_MS = 350;
export const PULSE_START_MS = 300;
export const PULSE_DURATION_MS = 700;
export const LINE_SEQUENCE_END_MS = 1600;
export const ARRIVAL_MS = 1000;
export const PORT_PULSE_DURATION_MS = 450;
export const TILE_HOLD_END_MS = 1500;
export const BORDER_HOLD_END_MS = 1800;
export const TRAIL_DOT_COUNT = 6;
export const TRAIL_SPAN_PX = 24;
export const BASE_LINE_OPACITY = 0.35;
export const ACTIVE_LINE_OPACITY = 0.7;

export const BEZIER_LUT_STEPS = 24;

/**
 * Returns floating card indices sorted clockwise on screen starting from
 * top-left (135 deg -> 90 deg -> 45 deg -> 315 deg -> 270 deg -> 225 deg).
 */
export function getClockwiseDockOrder(
  cards: readonly Pick<HeroFloatingCard, "dockAngle">[]
): number[] {
  return cards
    .map((card, index) => ({
      index,
      cwKey: (((135 - card.dockAngle) % 360) + 360) % 360,
    }))
    .sort((a, b) => a.cwKey - b.cwKey)
    .map((entry) => entry.index);
}

/**
 * Geometric projection fallback matching Orbit's camera framing
 * before WebGL paints frame 1 or when the static PNG fallback is active.
 */
export function estimateHeroModelProjection(
  stageW: number,
  stageH: number,
  baseCameraZ = 6.45,
  aspectThreshold = 1.36,
  fovDeg = 35,
  outerShellRadius = 1.35,
  modelScale = 1
): { cx: number; cy: number; modelRadius: number } {
  const safeW = Math.max(1, stageW);
  const safeH = Math.max(1, stageH);
  const aspect = safeW / safeH;
  const minAspectFactor = Math.min(1, aspect / aspectThreshold);
  const desiredZ = baseCameraZ / Math.max(0.75, minAspectFactor);
  const halfHeightWorld = desiredZ * Math.tan((fovDeg * Math.PI) / 360);
  const radiusNormY = ((outerShellRadius * modelScale) / halfHeightWorld) * 0.5;
  return {
    cx: safeW * 0.5,
    cy: safeH * 0.5,
    modelRadius: radiusNormY * safeH,
  };
}

/** Converts a screen-space angle in degrees (0=right, 90=up) to stage pixel coordinates. */
export function pointOnScreenCircle(
  cx: number,
  cy: number,
  radius: number,
  angleDeg: number
): Point2D {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: cx + radius * Math.cos(rad),
    y: cy - radius * Math.sin(rad),
  };
}

/** Builds a static reticle SVG arc centered at `dockAngleDeg` (default 50 deg wide; 30 deg when `halfSpanDeg = 15`). */
export function buildReticleArcPath(
  cx: number,
  cy: number,
  radius: number,
  dockAngleDeg: number,
  halfSpanDeg = HERO_RETICLE_HALF_SPAN_DEG
): string {
  const start = pointOnScreenCircle(cx, cy, radius, dockAngleDeg - halfSpanDeg);
  const end = pointOnScreenCircle(cx, cy, radius, dockAngleDeg + halfSpanDeg);
  return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${radius.toFixed(
    2
  )} ${radius.toFixed(2)} 0 0 0 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
}

export function getPortOutwardNormal(
  portSide: HeroFloatingCard["portSide"]
): Point2D {
  switch (portSide) {
    case "bottom":
      return { x: 0, y: 1 };
    case "top":
      return { x: 0, y: -1 };
    case "left":
      return { x: -1, y: 0 };
    case "right":
      return { x: 1, y: 0 };
  }
}

export function evalCubicBezier(
  bezier: CubicBezier2D,
  t: number,
  out?: Point2D
): Point2D {
  const omt = 1 - t;
  const omt2 = omt * omt;
  const t2 = t * t;
  const w0 = omt2 * omt;
  const w1 = 3 * omt2 * t;
  const w2 = 3 * omt * t2;
  const w3 = t2 * t;

  const x =
    w0 * bezier.p0.x + w1 * bezier.c1.x + w2 * bezier.c2.x + w3 * bezier.p3.x;
  const y =
    w0 * bezier.p0.y + w1 * bezier.c1.y + w2 * bezier.c2.y + w3 * bezier.p3.y;

  if (out) {
    out.x = x;
    out.y = y;
    return out;
  }
  return { x, y };
}

function clampToDockQuadrant(
  pt: Point2D,
  port: Point2D,
  cx: number,
  cy: number,
  ux: number,
  uy: number
): void {
  const margin = 2;
  if (Math.abs(ux) > 0.15) {
    const qx = Math.sign(ux);
    if ((port.x - cx) * qx >= 0) {
      if (qx < 0 && pt.x > cx - margin) pt.x = cx - margin;
      if (qx > 0 && pt.x < cx + margin) pt.x = cx + margin;
    }
  }
  if (Math.abs(uy) > 0.15) {
    const qy = Math.sign(uy);
    if ((port.y - cy) * qy >= 0) {
      if (qy < 0 && pt.y > cy - margin) pt.y = cy - margin;
      if (qy > 0 && pt.y < cy + margin) pt.y = cy + margin;
    }
  }
}

/**
 * Constructs a smooth cubic Bezier leader line from card port `P` to reticle dock `D`
 * with geometric invariant guards ensuring the curve stays outside reticle `R`,
 * never crosses the network, and stays within its dock quadrant.
 */
export function buildLeaderBezier(
  port: Point2D,
  portSide: HeroFloatingCard["portSide"],
  dockAngleDeg: number,
  cx: number,
  cy: number,
  reticleRadius: number
): CubicBezier2D {
  const rad = (dockAngleDeg * Math.PI) / 180;
  const ux = Math.cos(rad);
  const uy = -Math.sin(rad);
  const dock: Point2D = {
    x: cx + reticleRadius * ux,
    y: cy + reticleRadius * uy,
  };

  const L = Math.hypot(dock.x - port.x, dock.y - port.y);
  const normal = getPortOutwardNormal(portSide);

  let len1 = L * 0.4;
  let len2 = L * 0.3;

  // Prevent C2 from pulling back across the card edge when dock & port are vertically close
  const outwardSpan =
    (dock.x - port.x) * normal.x + (dock.y - port.y) * normal.y;
  const radialProj = ux * normal.x + uy * normal.y;
  if (outwardSpan > 4 && radialProj < -0.05) {
    const maxLen2 = Math.max(0, (outwardSpan - 2) / -radialProj);
    len2 = Math.min(len2, maxLen2);
  }

  const c1: Point2D = {
    x: port.x + normal.x * len1,
    y: port.y + normal.y * len1,
  };
  const c2: Point2D = {
    x: dock.x + ux * len2,
    y: dock.y + uy * len2,
  };

  clampToDockQuadrant(c1, port, cx, cy, ux, uy);
  clampToDockQuadrant(c2, port, cx, cy, ux, uy);

  // Guard: shrink C1 if leaving perpendicularly pulls it inside reticle R
  const c1Dist = Math.hypot(c1.x - cx, c1.y - cy);
  if (c1Dist < reticleRadius + 1 && Math.hypot(port.x - cx, port.y - cy) >= reticleRadius) {
    let low = 0.08 * L;
    let high = len1;
    for (let iter = 0; iter < 6; iter++) {
      const mid = (low + high) * 0.5;
      const mx = port.x + normal.x * mid;
      const my = port.y + normal.y * mid;
      if (Math.hypot(mx - cx, my - cy) >= reticleRadius + 1) {
        low = mid;
      } else {
        high = mid;
      }
    }
    len1 = low;
    c1.x = port.x + normal.x * len1;
    c1.y = port.y + normal.y * len1;
    clampToDockQuadrant(c1, port, cx, cy, ux, uy);
  }

  const bezier: CubicBezier2D = { p0: port, c1, c2, p3: dock };
  const samplePt: Point2D = { x: 0, y: 0 };

  // Sample t in [0.05..0.95] and nudge C1 outward if any point dips inside reticle R
  for (let pass = 0; pass < 6; pass++) {
    let minRadius = Infinity;
    let worstPtX = 0;
    let worstPtY = 0;

    for (let s = 0; s <= 18; s++) {
      const t = 0.05 + (0.9 * s) / 18;
      evalCubicBezier(bezier, t, samplePt);
      const dist = Math.hypot(samplePt.x - cx, samplePt.y - cy);
      if (dist < minRadius) {
        minRadius = dist;
        worstPtX = samplePt.x;
        worstPtY = samplePt.y;
      }
    }

    if (minRadius >= reticleRadius - 0.5) break;

    const deficit = reticleRadius + 2 - minRadius;
    const rx = worstPtX - cx;
    const ry = worstPtY - cy;
    const rLen = Math.hypot(rx, ry) || 1;
    c1.x += (rx / rLen) * deficit * 1.45;
    c1.y += (ry / rLen) * deficit * 1.45;
    clampToDockQuadrant(c1, port, cx, cy, ux, uy);
  }

  return bezier;
}

export function formatCubicBezierPath(b: CubicBezier2D): string {
  return `M ${b.p0.x.toFixed(1)} ${b.p0.y.toFixed(1)} C ${b.c1.x.toFixed(
    1
  )} ${b.c1.y.toFixed(1)}, ${b.c2.x.toFixed(1)} ${b.c2.y.toFixed(
    1
  )}, ${b.p3.x.toFixed(1)} ${b.p3.y.toFixed(1)}`;
}

export function distPointToRect(px: number, py: number, r: Rect2D): number {
  const dx =
    px < r.left
      ? r.left - px
      : px > r.left + r.width
        ? px - (r.left + r.width)
        : 0;
  const dy =
    py < r.top
      ? r.top - py
      : py > r.top + r.height
        ? py - (r.top + r.height)
        : 0;
  return Math.hypot(dx, dy);
}

/**
 * Checks whether every sampled leader line (t in 0.04..0.96) maintains at least
 * `minClearance` px from ALL 4 card bounding boxes and from the projected model circle.
 */
export function hasTabletClearance(
  cx: number,
  cy: number,
  modelRadius: number,
  cardRects: readonly Rect2D[],
  beziers: readonly CubicBezier2D[],
  minClearance = HERO_TABLET_MIN_CLEARANCE_PX
): boolean {
  const pt: Point2D = { x: 0, y: 0 };
  const sampleSteps = 23;

  for (let i = 0; i < beziers.length; i++) {
    const bez = beziers[i];
    for (let s = 0; s <= sampleSteps; s++) {
      const t = 0.04 + (0.92 * s) / sampleSteps;
      evalCubicBezier(bez, t, pt);

      const modelClearance = Math.hypot(pt.x - cx, pt.y - cy) - modelRadius;
      if (modelClearance < minClearance) {
        return false;
      }

      for (let j = 0; j < cardRects.length; j++) {
        if (distPointToRect(pt.x, pt.y, cardRects[j]) < minClearance) {
          return false;
        }
      }
    }
  }

  return true;
}

export function createBezierArcLut(steps = BEZIER_LUT_STEPS): BezierArcLut {
  return {
    u: new Float64Array(steps + 1),
    s: new Float64Array(steps + 1),
    totalLength: 0,
  };
}

/** Populates a pre-allocated arc-length lookup table without heap allocations. */
export function populateBezierArcLut(
  bezier: CubicBezier2D,
  lut: BezierArcLut
): void {
  const steps = lut.u.length - 1;
  let prevX = bezier.p0.x;
  let prevY = bezier.p0.y;
  let accum = 0;
  const pt: Point2D = { x: 0, y: 0 };

  lut.u[0] = 0;
  lut.s[0] = 0;

  for (let i = 1; i <= steps; i++) {
    const u = i / steps;
    evalCubicBezier(bezier, u, pt);
    accum += Math.hypot(pt.x - prevX, pt.y - prevY);
    lut.u[i] = u;
    lut.s[i] = accum;
    prevX = pt.x;
    prevY = pt.y;
  }

  lut.totalLength = accum;
}

/** Maps Bezier parameter `u` in [0, 1] to cumulative arc length `s`. */
export function arcLengthAtU(lut: BezierArcLut, u: number): number {
  const steps = lut.u.length - 1;
  const clamped = Math.max(0, Math.min(1, u));
  const scaled = clamped * steps;
  const idx = Math.min(steps - 1, Math.floor(scaled));
  const frac = scaled - idx;
  return lut.s[idx] + (lut.s[idx + 1] - lut.s[idx]) * frac;
}

/** Maps cumulative arc length `s` back to Bezier parameter `u` and evaluates point. */
export function sampleBezierAtArcLength(
  bezier: CubicBezier2D,
  lut: BezierArcLut,
  targetS: number,
  out: Point2D
): void {
  const steps = lut.u.length - 1;
  if (targetS <= 0) {
    out.x = bezier.p0.x;
    out.y = bezier.p0.y;
    return;
  }
  if (targetS >= lut.totalLength) {
    out.x = bezier.p3.x;
    out.y = bezier.p3.y;
    return;
  }

  let idx = 0;
  while (idx < steps - 1 && lut.s[idx + 1] < targetS) {
    idx++;
  }

  const segLen = lut.s[idx + 1] - lut.s[idx];
  const frac = segLen > 1e-6 ? (targetS - lut.s[idx]) / segLen : 0;
  const u = lut.u[idx] + (lut.u[idx + 1] - lut.u[idx]) * frac;
  evalCubicBezier(bezier, u, out);
}

export function easeInOutCubic(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

export function easeOutCubic(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - c, 3);
}

export function computeLeaderLineOpacity(ms: number): number {
  if (ms <= 0 || ms >= LINE_SEQUENCE_END_MS) return BASE_LINE_OPACITY;
  const delta = ACTIVE_LINE_OPACITY - BASE_LINE_OPACITY;
  if (ms < 250) {
    return BASE_LINE_OPACITY + delta * easeOutCubic(ms / 250);
  }
  if (ms <= 1050) {
    return ACTIVE_LINE_OPACITY;
  }
  return (
    ACTIVE_LINE_OPACITY -
    delta * easeInOutCubic((ms - 1050) / (LINE_SEQUENCE_END_MS - 1050))
  );
}

export function computePortArrivalScale(ms: number): number {
  if (ms < ARRIVAL_MS || ms >= ARRIVAL_MS + PORT_PULSE_DURATION_MS) return 1;
  const p = (ms - ARRIVAL_MS) / PORT_PULSE_DURATION_MS;
  if (p < 0.32) {
    return 1 + 0.4 * easeOutCubic(p / 0.32);
  }
  return 1 + 0.4 * (1 - easeInOutCubic((p - 0.32) / 0.68));
}

export function computeTileFillWeight(
  ms: number,
  maxCycleMs: number
): number {
  if (ms < ARRIVAL_MS) return 0;
  const fadeOutEnd = Math.min(maxCycleMs, TILE_HOLD_END_MS + 180);
  if (ms >= fadeOutEnd) return 0;
  if (ms < ARRIVAL_MS + 45) {
    return easeOutCubic((ms - ARRIVAL_MS) / 45);
  }
  if (ms <= TILE_HOLD_END_MS) return 1;
  return 1 - easeInOutCubic((ms - TILE_HOLD_END_MS) / (fadeOutEnd - TILE_HOLD_END_MS));
}

export function computeBorderHighlightWeight(
  ms: number,
  maxCycleMs: number
): number {
  if (ms < ARRIVAL_MS) return 0;
  const holdEnd = Math.min(BORDER_HOLD_END_MS, maxCycleMs - 100);
  const fadeOutEnd = Math.min(maxCycleMs, holdEnd + 200);
  if (ms >= fadeOutEnd) return 0;
  if (ms < ARRIVAL_MS + 60) {
    return easeOutCubic((ms - ARRIVAL_MS) / 60);
  }
  if (ms <= holdEnd) return 1;
  return 1 - easeInOutCubic((ms - holdEnd) / Math.max(1, fadeOutEnd - holdEnd));
}

export interface CrownCardMetric {
  id: string;
  dockAngle: number;
  portSide: HeroFloatingCard["portSide"];
  width: number;
  height: number;
}

export interface CrownLayoutInput {
  viewportW: number;
  viewportH: number;
  navBottom: number;
  stageW: number;
  stageBaseH: number;
  naturalCyViewport: number;
  cards: readonly CrownCardMetric[];
  dragPillW: number;
  dragPillH: number;
  baseCameraZ?: number;
  aspectThreshold?: number;
}

export interface CrownCardPosition {
  left: number;
  top: number;
}

export interface CrownLayoutSolution {
  satisfied: boolean;
  scale: number;
  stageH: number;
  stageTopOffset: number;
  cx: number;
  cy: number;
  modelRadius: number;
  reticleRadius: number;
  staggered: boolean;
  cardPositions: CrownCardPosition[];
  dragHintMode: "below" | "left";
  dragHintLeft: number;
  dragHintTop: number;
}

function normalizeDeg(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

function getCardPortAnchor(
  rect: Rect2D,
  portSide: HeroFloatingCard["portSide"]
): Point2D {
  switch (portSide) {
    case "bottom":
      return { x: rect.left + rect.width * 0.5, y: rect.top + rect.height };
    case "top":
      return { x: rect.left + rect.width * 0.5, y: rect.top };
    case "left":
      return { x: rect.left, y: rect.top + rect.height * 0.5 };
    case "right":
      return { x: rect.left + rect.width, y: rect.top + rect.height * 0.5 };
  }
}

function hasCrownLineAndMarkerClearance(
  cx: number,
  cy: number,
  reticleRadius: number,
  cards: readonly CrownCardMetric[],
  rects: readonly Rect2D[]
): boolean {
  const dockPts: Point2D[] = new Array(cards.length);
  const samplePt: Point2D = { x: 0, y: 0 };

  for (let i = 0; i < cards.length; i++) {
    const card = cards[i];
    const rect = rects[i];
    const port = getCardPortAnchor(rect, card.portSide);
    const dock = pointOnScreenCircle(cx, cy, reticleRadius, card.dockAngle);
    dockPts[i] = dock;

    // Marker (14px diameter -> 7px radius) must stay clear of all cards
    for (let j = 0; j < rects.length; j++) {
      if (distPointToRect(dock.x, dock.y, rects[j]) < HERO_CROWN_MIN_CLEARANCE_PX) {
        return false;
      }
    }

    const bez = buildLeaderBezier(
      port,
      card.portSide,
      card.dockAngle,
      cx,
      cy,
      reticleRadius
    );
    const steps = 24;
    for (let s = 0; s <= steps; s++) {
      const t = 0.02 + (0.96 * s) / steps;
      evalCubicBezier(bez, t, samplePt);
      if (Math.hypot(samplePt.x - cx, samplePt.y - cy) < reticleRadius - 0.5) {
        return false;
      }
      for (let j = 0; j < rects.length; j++) {
        if (j === i) continue;
        if (
          distPointToRect(samplePt.x, samplePt.y, rects[j]) <
          HERO_CROWN_MIN_CLEARANCE_PX
        ) {
          return false;
        }
      }
    }
  }

  for (let i = 0; i < dockPts.length; i++) {
    for (let j = i + 1; j < dockPts.length; j++) {
      if (
        Math.hypot(dockPts[i].x - dockPts[j].x, dockPts[i].y - dockPts[j].y) <
        HERO_CROWN_MIN_CLEARANCE_PX
      ) {
        return false;
      }
    }
  }

  return true;
}

/**
 * Computes exact Crown (3-above / 3-below) geometry, uniform model+reticle
 * scale factor in [0.85, 1.0], scene vertical offset, and Drag hint placement.
 * Returns `satisfied: false` whenever clearances or 100svh bounds cannot be met.
 */
export function solveHeroCrownLayout(
  input: CrownLayoutInput
): CrownLayoutSolution {
  const {
    viewportW,
    viewportH,
    navBottom,
    stageW,
    stageBaseH,
    naturalCyViewport,
    cards,
    dragPillW,
    dragPillH,
    baseCameraZ = 6.45,
    aspectThreshold = 1.36,
  } = input;

  const emptySolution: CrownLayoutSolution = {
    satisfied: false,
    scale: 1,
    stageH: stageBaseH,
    stageTopOffset: 0,
    cx: stageW * 0.5,
    cy: stageBaseH * 0.5,
    modelRadius: 0,
    reticleRadius: 0,
    staggered: false,
    cardPositions: [],
    dragHintMode: "below",
    dragHintLeft: 0,
    dragHintTop: 0,
  };

  if (
    viewportW < 1200 ||
    stageW <= 0 ||
    stageBaseH <= 0 ||
    cards.length < 5
  ) {
    return emptySolution;
  }

  let idxTL = -1;
  let idxTC = -1;
  let idxTR = -1;
  let idxBR = -1;
  let idxBC = -1;
  let idxBL = -1;

  for (let i = 0; i < cards.length; i++) {
    const c = cards[i];
    if (c.width <= 0 || c.height <= 0) return emptySolution;
    const deg = normalizeDeg(c.dockAngle);
    if (Math.abs(deg - 90) < 1) idxTC = i;
    else if (Math.abs(deg - 270) < 1) idxBC = i;
    else if (deg > 90 && deg < 180) idxTL = i;
    else if (deg > 0 && deg < 90) idxTR = i;
    else if (deg > 270 && deg < 360) idxBR = i;
    else if (deg > 180 && deg < 270) idxBL = i;
  }

  if (
    idxTL < 0 ||
    idxTC < 0 ||
    idxTR < 0 ||
    idxBR < 0 ||
    idxBC < 0 ||
    idxBL < 0
  ) {
    return emptySolution;
  }

  const topLeft = cards[idxTL];
  const topCenter = cards[idxTC];
  const topRight = cards[idxTR];
  const botRight = cards[idxBR];
  const botCenter = cards[idxBC];
  const botLeft = cards[idxBL];

  const cx = stageW * 0.5;
  const minHorizGap = Math.min(
    cx - topCenter.width * 0.5 - topLeft.width,
    stageW - topRight.width - (cx + topCenter.width * 0.5),
    cx - botCenter.width * 0.5 - botLeft.width,
    stageW - botRight.width - (cx + botCenter.width * 0.5)
  );
  const staggered = minHorizGap < HERO_CROWN_MIN_CLEARANCE_PX;

  const candidateHeights =
    viewportW >= 1280
      ? stageBaseH > 450
        ? [stageBaseH, 450, 440, 420]
        : [stageBaseH, 440, 420]
      : stageBaseH > 420
        ? [stageBaseH, 420]
        : [stageBaseH];

  // Maintain >=24px clearances and >=12px stagger gap even during ±6px vertical idle float
  const floatBuffer = 6;
  const minTopViewport = navBottom + HERO_CROWN_MIN_CLEARANCE_PX + floatBuffer;
  const maxBotViewport = viewportH - floatBuffer;

  const tiers: Array<[number, number]> = [
    [30, 24],
    [28, 24],
    [26, 24],
  ];

  for (const stageH of candidateHeights) {
    const cyLocal = stageH * 0.5;
    for (const [retClear, stagGap] of tiers) {
      for (const pinCorners of [true, false]) {
        for (let step = 0; step <= 15; step++) {
          const scale = Math.round((1 - step * 0.01) * 100) / 100;
          if (scale < HERO_CROWN_MIN_SCALE) break;

          const est = estimateHeroModelProjection(
            stageW,
            stageH,
            baseCameraZ,
            aspectThreshold,
            35,
            1.35,
            scale
          );
          const mr = est.modelRadius;
          const rr = mr * HERO_RETICLE_SCALE;
          const rClear = rr + retClear;

          const dxTL = cx - topLeft.width;
          const dxTR = cx - topRight.width;
          const dxBL = cx - botLeft.width;
          const dxBR = cx - botRight.width;

          let yTopCornerInner = Math.max(
            HERO_CROWN_MIN_CLEARANCE_PX,
            Math.sqrt(Math.max(0, rClear * rClear - dxTL * dxTL)),
            Math.sqrt(Math.max(0, rClear * rClear - dxTR * dxTR))
          );
          let yBotCornerInner = Math.max(
            HERO_CROWN_MIN_CLEARANCE_PX,
            Math.sqrt(Math.max(0, rClear * rClear - dxBL * dxBL)),
            Math.sqrt(Math.max(0, rClear * rClear - dxBR * dxBR))
          );

          const topCornerMaxH = Math.max(topLeft.height, topRight.height);
          const botCornerMaxH = Math.max(botLeft.height, botRight.height);

          let yTopCornerOuter: number;
          let yBotCornerOuter: number;
          if (
            pinCorners &&
            stageH * 0.5 - topCornerMaxH >= yTopCornerInner &&
            stageH * 0.5 - botCornerMaxH >= yBotCornerInner
          ) {
            yTopCornerOuter = stageH * 0.5;
            yTopCornerInner = yTopCornerOuter - topCornerMaxH;
            yBotCornerOuter = stageH * 0.5;
            yBotCornerInner = yBotCornerOuter - botCornerMaxH;
          } else {
            yTopCornerOuter = yTopCornerInner + topCornerMaxH;
            yBotCornerOuter = yBotCornerInner + botCornerMaxH;
          }

          const yTopCenterInner = staggered
            ? Math.max(rr + retClear, yTopCornerOuter + stagGap)
            : Math.max(rr + retClear, yTopCornerInner);
          const yBotCenterInner = staggered
            ? Math.max(rr + retClear, yBotCornerOuter + stagGap)
            : Math.max(rr + retClear, yBotCornerInner);

          const yTopCenterOuter = yTopCenterInner + topCenter.height;
          const yBotCenterOuter = yBotCenterInner + botCenter.height;

          const rects: Rect2D[] = cards.map((card, i) => {
            if (i === idxTL) {
              return {
                left: 0,
                top: cyLocal - yTopCornerOuter,
                width: card.width,
                height: card.height,
              };
            }
            if (i === idxTC) {
              return {
                left: cx - card.width * 0.5,
                top: cyLocal - yTopCenterOuter,
                width: card.width,
                height: card.height,
              };
            }
            if (i === idxTR) {
              return {
                left: stageW - card.width,
                top: cyLocal - yTopCornerOuter,
                width: card.width,
                height: card.height,
              };
            }
            if (i === idxBR) {
              return {
                left: stageW - card.width,
                top: cyLocal + yBotCornerInner,
                width: card.width,
                height: card.height,
              };
            }
            if (i === idxBC) {
              return {
                left: cx - card.width * 0.5,
                top: cyLocal + yBotCenterInner,
                width: card.width,
                height: card.height,
              };
            }
            return {
              left: 0,
              top: cyLocal + yBotCornerInner,
              width: card.width,
              height: card.height,
            };
          });

          let insideHoriz = true;
          for (const r of rects) {
            if (r.left < -0.5 || r.left + r.width > stageW + 0.5) {
              insideHoriz = false;
              break;
            }
          }
          if (!insideHoriz) continue;

          if (!hasCrownLineAndMarkerClearance(cx, cyLocal, rr, cards, rects)) {
            continue;
          }

          const cardPositions = rects.map((r) => ({
            left: r.left,
            top: r.top,
          }));

          // Preferred Drag hint position: centered below AI chatbots
          const dragGap = 12;
          const dragExtra = dragGap + dragPillH;
          const cyMinBelow = minTopViewport + yTopCenterOuter;
          const cyMaxBelow = maxBotViewport - yBotCenterOuter - dragExtra;
          if (cyMinBelow <= cyMaxBelow) {
            const cyTarget = Math.max(
              cyMinBelow,
              Math.min(cyMaxBelow, naturalCyViewport)
            );
            return {
              satisfied: true,
              scale,
              stageH,
              stageTopOffset: cyTarget - naturalCyViewport,
              cx,
              cy: cyLocal,
              modelRadius: mr,
              reticleRadius: rr,
              staggered,
              cardPositions,
              dragHintMode: "below",
              dragHintLeft: cx - dragPillW * 0.5,
              dragHintTop: cyLocal + yBotCenterOuter + dragGap,
            };
          }

          // Fallback Drag hint position: empty band left of model at vertical center
          const leftBandW = cx - rr - HERO_CROWN_MIN_CLEARANCE_PX;
          const cyMinLeft = minTopViewport + yTopCenterOuter;
          const cyMaxLeft = maxBotViewport - yBotCenterOuter;
          if (
            leftBandW >= dragPillW &&
            yTopCornerInner >= dragPillH * 0.5 + HERO_CROWN_MIN_CLEARANCE_PX &&
            yBotCornerInner >= dragPillH * 0.5 + HERO_CROWN_MIN_CLEARANCE_PX &&
            cyMinLeft <= cyMaxLeft
          ) {
            const cyTarget = Math.max(
              cyMinLeft,
              Math.min(cyMaxLeft, naturalCyViewport)
            );
            return {
              satisfied: true,
              scale,
              stageH,
              stageTopOffset: cyTarget - naturalCyViewport,
              cx,
              cy: cyLocal,
              modelRadius: mr,
              reticleRadius: rr,
              staggered,
              cardPositions,
              dragHintMode: "left",
              dragHintLeft: (leftBandW - dragPillW) * 0.5,
              dragHintTop: cyLocal - dragPillH * 0.5,
            };
          }
        }
      }
    }
  }

  return emptySolution;
}
