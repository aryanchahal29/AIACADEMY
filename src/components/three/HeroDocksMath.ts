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
export const HERO_TABLET_MIN_CLEARANCE_PX = 24;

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
 * top-left (135 deg -> 45 deg -> 315 deg -> 225 deg).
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
  outerShellRadius = 1.35
): { cx: number; cy: number; modelRadius: number } {
  const safeW = Math.max(1, stageW);
  const safeH = Math.max(1, stageH);
  const aspect = safeW / safeH;
  const minAspectFactor = Math.min(1, aspect / aspectThreshold);
  const desiredZ = baseCameraZ / Math.max(0.75, minAspectFactor);
  const halfHeightWorld = desiredZ * Math.tan((fovDeg * Math.PI) / 360);
  const radiusNormY = (outerShellRadius / halfHeightWorld) * 0.5;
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

/** Builds a 50-degree static reticle SVG arc centered at `dockAngleDeg`. */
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
