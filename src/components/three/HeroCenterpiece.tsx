"use client";

import React, {
  Suspense,
  useEffect,
  useRef,
  useState,
} from "react";
import { Bot, Layers, Terminal, Workflow } from "lucide-react";
import {
  ACADEMY_CONFIG,
  type ConnectorStyle,
  type HeroFloatingCard,
} from "@/config/academy";
import { useScrollTelemetry } from "@/components/providers/ThemeScrollController";
import {
  Orbit,
  type OrbitScreenProjection,
  type SatelliteScreenPoint,
} from "./Orbit";
import { OrbitViewSlot, useSharedWebGL } from "./SharedWebGLRoot";
import {
  ACTIVE_LINE_OPACITY,
  arcLengthAtU,
  BASE_LINE_OPACITY,
  buildLeaderBezier,
  buildReticleArcPath,
  computeBorderHighlightWeight,
  computeLeaderLineOpacity,
  computePortArrivalScale,
  computeTileFillWeight,
  createBezierArcLut,
  DOCK_FLASH_END_MS,
  easeInOutCubic,
  estimateHeroModelProjection,
  formatCubicBezierPath,
  getClockwiseDockOrder,
  hasTabletClearance,
  HERO_RETICLE_SCALE,
  HOVER_CYCLE_INTERVAL_MS,
  HOVER_RESUME_DELAY_MS,
  IDLE_CYCLE_INTERVAL_MS,
  pointOnScreenCircle,
  populateBezierArcLut,
  PULSE_DURATION_MS,
  PULSE_START_MS,
  sampleBezierAtArcLength,
  TRAIL_DOT_COUNT,
  TRAIL_SPAN_PX,
  type CubicBezier2D,
  type Point2D,
  type Rect2D,
} from "./HeroDocksMath";

const MAX_DRAG_PITCH_RAD = (20 * Math.PI) / 180; // ±20 degrees vertical limit
const HERO_BASE_CAMERA_Z = 6.45;
const HERO_ASPECT_THRESHOLD = 1.36;

const TRAIL_RADII = [2.45, 2.15, 1.85, 1.55, 1.25, 0.95] as const;
const TRAIL_OPACITIES = [0.72, 0.55, 0.4, 0.27, 0.16, 0.08] as const;

const DEFAULT_SATELLITE_POINTS: SatelliteScreenPoint[] = [
  { xPct: 37, yPct: 34 },
  { xPct: 63, yPct: 36 },
  { xPct: 37, yPct: 66 },
  { xPct: 63, yPct: 64 },
];

// Lazy-loaded only when ACADEMY_CONFIG.connectorStyle === "legacy"
const LazyConnectorsLegacy = React.lazy(() =>
  import("./ConnectorsLegacy").then((mod) => ({
    default: mod.HeroLegacyConnectorsSvg,
  }))
);

function CardIcon({
  name,
  inheritColor = false,
}: {
  name: HeroFloatingCard["iconName"];
  inheritColor?: boolean;
}) {
  const cls = inheritColor
    ? "size-4 shrink-0 text-current"
    : "size-4 shrink-0 text-[#D4FF3F]";
  switch (name) {
    case "terminal":
      return <Terminal className={cls} aria-hidden="true" />;
    case "layers":
      return <Layers className={cls} aria-hidden="true" />;
    case "workflow":
      return <Workflow className={cls} aria-hidden="true" />;
    case "bot":
      return <Bot className={cls} aria-hidden="true" />;
  }
}

function getPortPositionClass(portSide: HeroFloatingCard["portSide"]): string {
  switch (portSide) {
    case "bottom":
      return "-bottom-[4.5px] left-[calc(50%-4px)]";
    case "top":
      return "-top-[4.5px] left-[calc(50%-4px)]";
    case "left":
      return "-left-[4.5px] top-[calc(50%-4px)]";
    case "right":
      return "-right-[4.5px] top-[calc(50%-4px)]";
  }
}

function mixRgbColor(
  r0: number,
  g0: number,
  b0: number,
  r1: number,
  g1: number,
  b1: number,
  t: number,
  alpha?: number
): string {
  const r = Math.round(r0 + (r1 - r0) * t);
  const g = Math.round(g0 + (g1 - g0) * t);
  const b = Math.round(b0 + (b1 - b0) * t);
  if (alpha !== undefined) {
    return `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
  }
  return `rgb(${r}, ${g}, ${b})`;
}

interface HeroCenterpieceProps {
  /** True once the page-load intro curtain lifts or was skipped */
  introReady?: boolean;
}

/**
 * Hero right-column centerpiece:
 * - Reusable <Orbit /> rendered inside the single shared WebGL <Canvas> via drei <View>
 * - Static PNG fallback on mobile, low-power, touch-only, and prefers-reduced-motion
 * - 4 corner glass cards at distinct parallax depths (max 12px) with slow ±6px float (6-9s)
 * - Hero Docks System (or lazy legacy connectors when connectorStyle === "legacy")
 */
export function HeroCenterpiece({ introReady = true }: HeroCenterpieceProps) {
  const { heroProgressRef, heroPointerRef } = useScrollTelemetry();
  const { canRender3D, canvasReady, assets } = useSharedWebGL();
  const [hasInteracted, setHasInteracted] = useState(false);
  const [activeDock, setActiveDock] = useState<number | null>(null);

  const isLegacyConnectors =
    (ACADEMY_CONFIG.connectorStyle as ConnectorStyle) === "legacy";

  const showLive3D =
    canRender3D &&
    canvasReady &&
    Boolean(assets.envMap && assets.marbleColorMap);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const cardBoxRefs = useRef<(HTMLDivElement | null)[]>([]);
  const iconTileRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const portRefs = useRef<(HTMLSpanElement | null)[]>([]);

  // Legacy SVG line refs
  const lineRefs = useRef<(SVGLineElement | null)[]>([]);
  const satellitePointsRef = useRef<SatelliteScreenPoint[]>(
    DEFAULT_SATELLITE_POINTS.map((pt) => ({ ...pt }))
  );

  // Docks SVG overlay refs
  const docksSvgRef = useRef<SVGSVGElement | null>(null);
  const reticlePathRefs = useRef<(SVGPathElement | null)[]>([]);
  const leaderPathRefs = useRef<(SVGPathElement | null)[]>([]);
  const dockRingRefs = useRef<(SVGCircleElement | null)[]>([]);
  const dockDotRefs = useRef<(SVGCircleElement | null)[]>([]);
  const pulseGroupRef = useRef<SVGGElement | null>(null);
  const pulseDotRefs = useRef<(SVGCircleElement | null)[]>([]);

  const orbitProjectionRef = useRef<OrbitScreenProjection>({
    cxNorm: 0.5,
    cyNorm: 0.5,
    radiusNormX: 0,
    radiusNormY: 0,
    valid: false,
  });

  const isStageOnScreenRef = useRef(true);
  const introReadyRef = useRef(introReady);
  const showLive3DRef = useRef(showLive3D);
  const lastCommittedActiveDockRef = useRef<number | null>(null);

  useEffect(() => {
    introReadyRef.current = introReady;
  }, [introReady]);

  useEffect(() => {
    showLive3DRef.current = showLive3D;
    if (!showLive3D) {
      orbitProjectionRef.current.valid = false;
    }
  }, [showLive3D]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const cards: readonly HeroFloatingCard[] = ACADEMY_CONFIG.hero.floatingCards;
    const cardCount = cards.length;
    const clockwiseOrder = getClockwiseDockOrder(cards);

    const finePointer = window.matchMedia(
      "(hover: hover) and (pointer: fine)"
    ).matches;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reduced && isLegacyConnectors) return;

    const commitActiveDock = (nextDock: number | null) => {
      if (lastCommittedActiveDockRef.current !== nextDock) {
        lastCommittedActiveDockRef.current = nextDock;
        setActiveDock(nextDock);
      }
    };

    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver(
        ([entry]) => {
          isStageOnScreenRef.current = entry.isIntersecting;
          if (!entry.isIntersecting) {
            commitActiveDock(null);
            if (pulseGroupRef.current) {
              pulseGroupRef.current.style.opacity = "0";
            }
          }
        },
        { rootMargin: "120px" }
      );
      io.observe(stage);
    }

    const cachedStageSize = { width: 0, height: 0 };
    const cachedCardLayouts = cards.map(() => ({
      left: 0,
      top: 0,
      width: 0,
      height: 0,
    }));

    const measureLayout = () => {
      cachedStageSize.width = stage.clientWidth;
      cachedStageSize.height = stage.clientHeight;
      for (let i = 0; i < cardCount; i++) {
        const el = cardRefs.current[i];
        if (!el) continue;
        cachedCardLayouts[i].left = el.offsetLeft;
        cachedCardLayouts[i].top = el.offsetTop;
        cachedCardLayouts[i].width = el.offsetWidth;
        cachedCardLayouts[i].height = el.offsetHeight;
      }
    };

    measureLayout();

    // Reusable per-frame scratch buffers (zero heap churn in rAF)
    const prevShiftX = new Float64Array(cardCount);
    const prevShiftY = new Float64Array(cardCount);
    const nextShiftX = new Float64Array(cardCount);
    const nextShiftY = new Float64Array(cardCount);
    const portRects: Array<DOMRect | null> = new Array(cardCount).fill(null);
    const cardBoxRects: Array<DOMRect | null> = new Array(cardCount).fill(null);
    const portPoints: Point2D[] = cards.map(() => ({ x: 0, y: 0 }));
    const dockPoints: Point2D[] = cards.map(() => ({ x: 0, y: 0 }));
    const cardBoxes: Rect2D[] = cards.map(() => ({
      left: 0,
      top: 0,
      width: 0,
      height: 0,
    }));
    const reticlePaths: string[] = cards.map(() => "");
    const linePaths: string[] = cards.map(() => "");
    const beziers: CubicBezier2D[] = cards.map(() => ({
      p0: { x: 0, y: 0 },
      c1: { x: 0, y: 0 },
      c2: { x: 0, y: 0 },
      p3: { x: 0, y: 0 },
    }));
    const pulseLut = createBezierArcLut();
    const scratchPt: Point2D = { x: 0, y: 0 };
    const lineOpacities = new Float64Array(cardCount);
    const portScales = new Float64Array(cardCount);
    const tileWeights = new Float64Array(cardCount);
    const borderWeights = new Float64Array(cardCount);
    const legacyCoords = cards.map(() => ({
      x1: "0",
      y1: "0",
      x2: "0",
      y2: "0",
      valid: false,
    }));
    const trailCoords: Array<{ cx: number; cy: number; opacity: number }> =
      Array.from({ length: TRAIL_DOT_COUNT + 1 }, () => ({
        cx: 0,
        cy: 0,
        opacity: 0,
      }));
    let prevViewBox = "";

    let hoveredCardIdx: number | null = null;
    let focusedCardIdx: number | null = null;

    const computeDocksFrameGeometry = (
      stageRect: DOMRect,
      viewportW: number,
      applyShiftDelta: boolean
    ): boolean => {
      if (viewportW < 768 || stageRect.width <= 0 || stageRect.height <= 0) {
        return false;
      }

      const proj = orbitProjectionRef.current;
      let cx: number;
      let cy: number;
      let modelRadius: number;

      if (showLive3DRef.current && proj.valid) {
        cx = proj.cxNorm * stageRect.width;
        cy = proj.cyNorm * stageRect.height;
        modelRadius = Math.max(
          proj.radiusNormX * stageRect.width,
          proj.radiusNormY * stageRect.height
        );
      } else {
        const est = estimateHeroModelProjection(
          stageRect.width,
          stageRect.height,
          HERO_BASE_CAMERA_Z,
          HERO_ASPECT_THRESHOLD
        );
        cx = est.cx;
        cy = est.cy;
        modelRadius = est.modelRadius;
      }

      const reticleRadius = modelRadius * HERO_RETICLE_SCALE;

      for (let i = 0; i < cardCount; i++) {
        const dxShift = applyShiftDelta ? nextShiftX[i] - prevShiftX[i] : 0;
        const dyShift = applyShiftDelta ? nextShiftY[i] - prevShiftY[i] : 0;
        const card = cards[i];

        const pRect = portRects[i];
        const bRect = cardBoxRects[i];

        if (bRect && bRect.width > 0) {
          cardBoxes[i].left = bRect.left - stageRect.left + dxShift;
          cardBoxes[i].top = bRect.top - stageRect.top + dyShift;
          cardBoxes[i].width = bRect.width;
          cardBoxes[i].height = bRect.height;
        } else {
          const layout = cachedCardLayouts[i];
          cardBoxes[i].left = layout.left + (applyShiftDelta ? nextShiftX[i] : 0);
          cardBoxes[i].top = layout.top + (applyShiftDelta ? nextShiftY[i] : 0);
          cardBoxes[i].width = layout.width;
          cardBoxes[i].height = layout.height;
        }

        if (pRect && pRect.width > 0) {
          portPoints[i].x =
            pRect.left + pRect.width * 0.5 - stageRect.left + dxShift;
          portPoints[i].y =
            pRect.top + pRect.height * 0.5 - stageRect.top + dyShift;
        } else {
          const box = cardBoxes[i];
          if (card.portSide === "bottom") {
            portPoints[i].x = box.left + box.width * 0.5;
            portPoints[i].y = box.top + box.height;
          } else if (card.portSide === "top") {
            portPoints[i].x = box.left + box.width * 0.5;
            portPoints[i].y = box.top;
          } else if (card.portSide === "left") {
            portPoints[i].x = box.left;
            portPoints[i].y = box.top + box.height * 0.5;
          } else {
            portPoints[i].x = box.left + box.width;
            portPoints[i].y = box.top + box.height * 0.5;
          }
        }

        const dock = pointOnScreenCircle(cx, cy, reticleRadius, card.dockAngle);
        dockPoints[i].x = dock.x;
        dockPoints[i].y = dock.y;

        reticlePaths[i] = buildReticleArcPath(
          cx,
          cy,
          reticleRadius,
          card.dockAngle
        );
        const bez = buildLeaderBezier(
          { x: portPoints[i].x, y: portPoints[i].y },
          card.portSide,
          card.dockAngle,
          cx,
          cy,
          reticleRadius
        );
        beziers[i] = bez;
        linePaths[i] = formatCubicBezierPath(bez);
      }

      if (viewportW >= 768 && viewportW < 1024) {
        return hasTabletClearance(cx, cy, modelRadius, cardBoxes, beziers);
      }
      return true;
    };

    const writeDocksVisuals = (
      stageW: number,
      stageH: number,
      docksVisible: boolean,
      pulseVisible: boolean
    ) => {
      const docksSvg = docksSvgRef.current;
      if (docksSvg) {
        docksSvg.style.visibility = docksVisible ? "visible" : "hidden";
        if (docksVisible && stageW > 0 && stageH > 0) {
          const nextViewBox = `0 0 ${stageW.toFixed(1)} ${stageH.toFixed(1)}`;
          if (nextViewBox !== prevViewBox) {
            prevViewBox = nextViewBox;
            docksSvg.setAttribute("viewBox", nextViewBox);
          }
        }
      }

      for (let i = 0; i < cardCount; i++) {
        const portEl = portRefs.current[i];
        const tileEl = iconTileRefs.current[i];
        const boxEl = cardBoxRefs.current[i];

        if (!docksVisible) {
          if (portEl) {
            portEl.style.opacity = "0";
            portEl.style.transform = "";
          }
          if (tileEl) {
            tileEl.style.backgroundColor = "";
            tileEl.style.borderColor = "";
            tileEl.style.color = "";
          }
          if (boxEl) {
            boxEl.style.borderColor = "";
          }
          continue;
        }

        const reticleEl = reticlePathRefs.current[i];
        if (reticleEl) {
          reticleEl.setAttribute("d", reticlePaths[i]);
        }

        const dxStr = dockPoints[i].x.toFixed(1);
        const dyStr = dockPoints[i].y.toFixed(1);
        const ringEl = dockRingRefs.current[i];
        if (ringEl) {
          ringEl.setAttribute("cx", dxStr);
          ringEl.setAttribute("cy", dyStr);
        }
        const dotEl = dockDotRefs.current[i];
        if (dotEl) {
          dotEl.setAttribute("cx", dxStr);
          dotEl.setAttribute("cy", dyStr);
        }

        const leaderEl = leaderPathRefs.current[i];
        if (leaderEl) {
          leaderEl.setAttribute("d", linePaths[i]);
          leaderEl.setAttribute("stroke-opacity", lineOpacities[i].toFixed(3));
        }

        if (portEl) {
          portEl.style.opacity = "1";
          portEl.style.transform =
            portScales[i] > 1.001 ? `scale(${portScales[i].toFixed(3)})` : "";
        }

        if (tileEl) {
          const tw = tileWeights[i];
          if (tw > 0.002) {
            tileEl.style.backgroundColor = mixRgbColor(
              11,
              11,
              12,
              212,
              255,
              63,
              tw,
              0.8 + 0.2 * tw
            );
            tileEl.style.borderColor = mixRgbColor(
              243,
              239,
              230,
              212,
              255,
              63,
              tw,
              0.16 + 0.84 * tw
            );
            tileEl.style.color = mixRgbColor(212, 255, 63, 11, 11, 12, tw);
          } else {
            tileEl.style.backgroundColor = "";
            tileEl.style.borderColor = "";
            tileEl.style.color = "";
          }
        }

        if (boxEl) {
          const bw = borderWeights[i];
          if (bw > 0.002) {
            boxEl.style.borderColor = mixRgbColor(
              243,
              239,
              230,
              212,
              255,
              63,
              bw,
              0.2 + 0.2 * bw
            );
          } else {
            boxEl.style.borderColor = "";
          }
        }
      }

      const pulseGroup = pulseGroupRef.current;
      if (pulseGroup) {
        if (!docksVisible || !pulseVisible) {
          pulseGroup.style.opacity = "0";
        } else {
          pulseGroup.style.opacity = "1";
          for (let k = 0; k < trailCoords.length; k++) {
            const dot = pulseDotRefs.current[k];
            if (!dot) continue;
            const info = trailCoords[k];
            if (info.opacity <= 0.002) {
              dot.setAttribute("opacity", "0");
            } else {
              dot.setAttribute("cx", info.cx.toFixed(1));
              dot.setAttribute("cy", info.cy.toFixed(1));
              dot.setAttribute("opacity", info.opacity.toFixed(3));
            }
          }
        }
      }
    };

    const updateStaticReducedDocks = () => {
      if (isLegacyConnectors) return;
      // Phase 1: Batched DOM reads first
      const viewportW = window.innerWidth;
      const stageRect = stage.getBoundingClientRect();
      for (let i = 0; i < cardCount; i++) {
        const portEl = portRefs.current[i];
        const boxEl = cardBoxRefs.current[i];
        portRects[i] = portEl ? portEl.getBoundingClientRect() : null;
        cardBoxRects[i] = boxEl ? boxEl.getBoundingClientRect() : null;
      }

      // Phase 2: Pure geometry & reduced-motion highlight state
      const docksVisible = computeDocksFrameGeometry(stageRect, viewportW, false);
      const staticInteractiveIdx = finePointer
        ? (hoveredCardIdx ?? focusedCardIdx)
        : null;

      for (let i = 0; i < cardCount; i++) {
        const highlighted = docksVisible && staticInteractiveIdx === i;
        lineOpacities[i] = highlighted ? ACTIVE_LINE_OPACITY : BASE_LINE_OPACITY;
        portScales[i] = 1;
        tileWeights[i] = 0;
        borderWeights[i] = highlighted ? 1 : 0;
      }

      commitActiveDock(null);

      // Phase 3: Batched DOM writes
      writeDocksVisuals(stageRect.width, stageRect.height, docksVisible, false);
    };

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(() => {
        measureLayout();
        if (reduced) updateStaticReducedDocks();
      });
      ro.observe(stage);
      for (const el of cardRefs.current) {
        if (el) ro.observe(el);
      }
    }

    let fontsCancelled = false;
    if (typeof document !== "undefined" && document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        if (fontsCancelled) return;
        measureLayout();
        if (reduced) updateStaticReducedDocks();
      });
    }

    const onResize = () => {
      measureLayout();
      if (reduced) updateStaticReducedDocks();
    };

    // Card hover & focus-within listeners (finePointer only; NO hover logic on touch)
    const cardCleanupFns: Array<() => void> = [];
    if (finePointer && !isLegacyConnectors) {
      for (let i = 0; i < cardCount; i++) {
        const cardEl = cardRefs.current[i];
        if (!cardEl) continue;

        const onCardPointerEnter = (e: PointerEvent) => {
          if (e.pointerType === "touch") return;
          hoveredCardIdx = i;
          if (reduced) updateStaticReducedDocks();
        };
        const onCardPointerLeave = (e: PointerEvent) => {
          if (e.pointerType === "touch") return;
          if (hoveredCardIdx === i) hoveredCardIdx = null;
          if (reduced) updateStaticReducedDocks();
        };
        const onCardFocusIn = () => {
          focusedCardIdx = i;
          if (reduced) updateStaticReducedDocks();
        };
        const onCardFocusOut = (e: FocusEvent) => {
          const nextTarget = e.relatedTarget as Node | null;
          if (nextTarget && cardEl.contains(nextTarget)) return;
          if (focusedCardIdx === i) focusedCardIdx = null;
          if (reduced) updateStaticReducedDocks();
        };

        cardEl.addEventListener("pointerenter", onCardPointerEnter);
        cardEl.addEventListener("pointerleave", onCardPointerLeave);
        cardEl.addEventListener("focusin", onCardFocusIn);
        cardEl.addEventListener("focusout", onCardFocusOut);

        cardCleanupFns.push(() => {
          cardEl.removeEventListener("pointerenter", onCardPointerEnter);
          cardEl.removeEventListener("pointerleave", onCardPointerLeave);
          cardEl.removeEventListener("focusin", onCardFocusIn);
          cardEl.removeEventListener("focusout", onCardFocusOut);
        });
      }
    }

    // Reduced motion: static Docks overlay only, zero continuous rAF
    if (reduced) {
      updateStaticReducedDocks();
      window.addEventListener("resize", onResize);
      return () => {
        fontsCancelled = true;
        commitActiveDock(null);
        io?.disconnect();
        ro?.disconnect();
        window.removeEventListener("resize", onResize);
        for (const cleanup of cardCleanupFns) cleanup();
      };
    }

    // Full motion state
    let rafId = 0;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let lastDragX = 0;
    let lastDragY = 0;
    let dragVelY = 0;
    let dragVelX = 0;

    // Signal state machine
    type SignalMode = "idle" | "interactive" | "cooldown";
    let signalMode: SignalMode = "idle";
    let idleCursor = 0;
    let activeCardIdx = clockwiseOrder[0] ?? 0;
    let cooldownCardIdx = activeCardIdx;
    let signalElapsedMs = 0;
    let cooldownMs = 0;
    let cooldownFinishPulse = false;
    let wasDragging = false;
    let lastTickMs = performance.now();

    const pointerState = heroPointerRef.current;

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      setHasInteracted(true);
      pointerState.isDragging = true;
      lastDragX = e.clientX;
      lastDragY = e.clientY;
      dragVelY = 0;
      dragVelX = 0;
    };

    const onStageEnter = () => {
      if (!finePointer) return;
      pointerState.isHovering = true;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !finePointer) return;
      const rect = stage.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        pointerState.isHovering =
          e.clientX >= rect.left &&
          e.clientX <= rect.right &&
          e.clientY >= rect.top &&
          e.clientY <= rect.bottom;
        targetX = Math.max(
          -1,
          Math.min(1, ((e.clientX - rect.left) / rect.width - 0.5) * 2)
        );
        targetY = Math.max(
          -1,
          Math.min(1, ((e.clientY - rect.top) / rect.height - 0.5) * 2)
        );
      }

      if (pointerState.isDragging) {
        const dx = e.clientX - lastDragX;
        const dy = e.clientY - lastDragY;
        lastDragX = e.clientX;
        lastDragY = e.clientY;
        const stepY = dx * 0.008;
        const stepX = dy * 0.005;
        dragVelY = stepY;
        dragVelX = stepX;
        pointerState.dragRotY += stepY;
        pointerState.dragRotX = Math.max(
          -MAX_DRAG_PITCH_RAD,
          Math.min(MAX_DRAG_PITCH_RAD, pointerState.dragRotX + stepX)
        );
      }
    };

    const resetDragging = () => {
      pointerState.isDragging = false;
    };

    const onStageLeave = () => {
      pointerState.isHovering = false;
      targetX = 0;
      targetY = 0;
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        commitActiveDock(null);
        if (pulseGroupRef.current) {
          pulseGroupRef.current.style.opacity = "0";
        }
      } else {
        lastTickMs = performance.now();
      }
    };

    const start = performance.now();
    const tick = (now: number) => {
      if (!document.hidden && isStageOnScreenRef.current) {
        const dtMs = Math.min(50, Math.max(0, now - lastTickMs));
        lastTickMs = now;
        const elapsed = (now - start) / 1000;

        // ============================================================
        // PHASE 1: ALL DOM READS FIRST (zero writes yet)
        // ============================================================
        const viewportW = window.innerWidth;
        const stageRect = isLegacyConnectors
          ? null
          : stage.getBoundingClientRect();
        if (!isLegacyConnectors) {
          for (let i = 0; i < cardCount; i++) {
            const portEl = portRefs.current[i];
            const boxEl = cardBoxRefs.current[i];
            portRects[i] = portEl ? portEl.getBoundingClientRect() : null;
            cardBoxRects[i] = boxEl ? boxEl.getBoundingClientRect() : null;
          }
        }

        // ============================================================
        // PHASE 2: PURE CALCULATIONS (pointer, floats, Bezier, signals)
        // ============================================================
        currentX += (targetX - currentX) * 0.08;
        currentY += (targetY - currentY) * 0.08;

        if (!pointerState.isDragging) {
          if (Math.abs(dragVelY) > 0.0001 || Math.abs(dragVelX) > 0.0001) {
            pointerState.dragRotY += dragVelY;
            pointerState.dragRotX = Math.max(
              -MAX_DRAG_PITCH_RAD,
              Math.min(MAX_DRAG_PITCH_RAD, pointerState.dragRotX + dragVelX)
            );
            dragVelY *= 0.92;
            dragVelX *= 0.92;
          }
        }

        pointerState.pointerX = currentX;
        pointerState.pointerY = currentY;

        for (let i = 0; i < cardCount; i++) {
          const card = cards[i];
          const omega = (Math.PI * 2) / card.floatPeriod;
          const floatY = Math.sin(elapsed * omega + card.floatDelay) * 6;
          nextShiftX[i] = finePointer
            ? Math.max(-12, Math.min(12, currentX * card.depth))
            : 0;
          nextShiftY[i] =
            (finePointer
              ? Math.max(-12, Math.min(12, currentY * card.depth * 0.85))
              : 0) + floatY;
        }

        if (isLegacyConnectors) {
          const stageWidth = cachedStageSize.width;
          const stageHeight = cachedStageSize.height;
          for (let i = 0; i < cardCount; i++) {
            const layout = cachedCardLayouts[i];
            if (stageWidth > 0 && stageHeight > 0 && layout.width > 0) {
              const isLeft = i === 0 || i === 2;
              const isTop = i === 0 || i === 1;
              const cardLeft = layout.left + nextShiftX[i];
              const cardTop = layout.top + nextShiftY[i];
              const anchorX = isLeft ? cardLeft + layout.width - 6 : cardLeft + 6;
              const anchorY = isTop ? cardTop + layout.height - 12 : cardTop + 12;
              const sat =
                satellitePointsRef.current[i] ?? DEFAULT_SATELLITE_POINTS[i];
              legacyCoords[i].x1 = ((anchorX / stageWidth) * 100).toFixed(2);
              legacyCoords[i].y1 = ((anchorY / stageHeight) * 100).toFixed(2);
              legacyCoords[i].x2 = sat.xPct.toFixed(2);
              legacyCoords[i].y2 = sat.yPct.toFixed(2);
              legacyCoords[i].valid = true;
            } else {
              legacyCoords[i].valid = false;
            }
          }
        } else if (stageRect) {
          const docksVisible = computeDocksFrameGeometry(
            stageRect,
            viewportW,
            true
          );

          let desiredActiveDock: number | null = null;
          let pulseVisible = false;

          for (let i = 0; i < cardCount; i++) {
            lineOpacities[i] = BASE_LINE_OPACITY;
            portScales[i] = 1;
            tileWeights[i] = 0;
            borderWeights[i] = 0;
          }

          if (!docksVisible || !introReadyRef.current) {
            desiredActiveDock = null;
            pulseVisible = false;
          } else if (pointerState.isDragging) {
            wasDragging = true;
            desiredActiveDock = null;
            pulseVisible = false;
          } else {
            if (wasDragging) {
              wasDragging = false;
              signalElapsedMs = 0;
            }

            const interactiveIdx = finePointer
              ? (hoveredCardIdx ?? focusedCardIdx)
              : null;

            if (interactiveIdx !== null) {
              if (
                signalMode !== "interactive" ||
                activeCardIdx !== interactiveIdx
              ) {
                signalMode = "interactive";
                activeCardIdx = interactiveIdx;
                signalElapsedMs = 0;
              } else {
                signalElapsedMs += dtMs;
                if (signalElapsedMs >= HOVER_CYCLE_INTERVAL_MS) {
                  signalElapsedMs %= HOVER_CYCLE_INTERVAL_MS;
                }
              }
            } else {
              if (signalMode === "interactive") {
                signalMode = "cooldown";
                cooldownCardIdx = activeCardIdx;
                cooldownFinishPulse = signalElapsedMs >= PULSE_START_MS;
                cooldownMs = 0;
                signalElapsedMs += dtMs;
              } else if (signalMode === "cooldown") {
                cooldownMs += dtMs;
                signalElapsedMs += dtMs;
                if (cooldownMs >= HOVER_RESUME_DELAY_MS) {
                  signalMode = "idle";
                  const pos = clockwiseOrder.indexOf(cooldownCardIdx);
                  idleCursor =
                    pos >= 0 ? (pos + 1) % clockwiseOrder.length : 0;
                  activeCardIdx = clockwiseOrder[idleCursor] ?? 0;
                  signalElapsedMs = 0;
                }
              } else {
                signalElapsedMs += dtMs;
                if (signalElapsedMs >= IDLE_CYCLE_INTERVAL_MS) {
                  signalElapsedMs -= IDLE_CYCLE_INTERVAL_MS;
                  idleCursor = (idleCursor + 1) % clockwiseOrder.length;
                  activeCardIdx = clockwiseOrder[idleCursor] ?? 0;
                }
              }
            }

            const maxCycleMs =
              signalMode === "interactive"
                ? HOVER_CYCLE_INTERVAL_MS
                : IDLE_CYCLE_INTERVAL_MS;
            const allowNewSignalLaunch = signalMode !== "cooldown";
            const allowSignalProgress =
              signalMode !== "cooldown" || cooldownFinishPulse;
            const activeCard = cards[activeCardIdx];

            if (
              allowNewSignalLaunch &&
              activeCard &&
              signalElapsedMs >= 0 &&
              signalElapsedMs < DOCK_FLASH_END_MS
            ) {
              desiredActiveDock = activeCard.dockAngle;
            }

            if (activeCard && allowSignalProgress) {
              lineOpacities[activeCardIdx] =
                computeLeaderLineOpacity(signalElapsedMs);
              portScales[activeCardIdx] =
                computePortArrivalScale(signalElapsedMs);
              tileWeights[activeCardIdx] = computeTileFillWeight(
                signalElapsedMs,
                maxCycleMs
              );
              // Preserve CSS hover:border-[#D4FF3F]/50 when pointer hovers directly
              borderWeights[activeCardIdx] =
                hoveredCardIdx === activeCardIdx
                  ? 0
                  : computeBorderHighlightWeight(signalElapsedMs, maxCycleMs);

              if (
                signalElapsedMs >= PULSE_START_MS &&
                signalElapsedMs <= PULSE_START_MS + PULSE_DURATION_MS
              ) {
                const bez = beziers[activeCardIdx];
                populateBezierArcLut(bez, pulseLut);
                const travelT =
                  (signalElapsedMs - PULSE_START_MS) / PULSE_DURATION_MS;
                const uHead = 1 - easeInOutCubic(travelT);
                const sHead = arcLengthAtU(pulseLut, uHead);

                sampleBezierAtArcLength(bez, pulseLut, sHead, scratchPt);
                trailCoords[0].cx = scratchPt.x;
                trailCoords[0].cy = scratchPt.y;
                trailCoords[0].opacity = 1;

                const spacing = TRAIL_SPAN_PX / TRAIL_DOT_COUNT;
                for (let k = 1; k <= TRAIL_DOT_COUNT; k++) {
                  const sTrail = sHead + k * spacing;
                  if (sTrail <= pulseLut.totalLength) {
                    sampleBezierAtArcLength(bez, pulseLut, sTrail, scratchPt);
                    trailCoords[k].cx = scratchPt.x;
                    trailCoords[k].cy = scratchPt.y;
                    trailCoords[k].opacity = TRAIL_OPACITIES[k - 1];
                  } else {
                    trailCoords[k].opacity = 0;
                  }
                }
                pulseVisible = true;
              }
            }
          }

          commitActiveDock(desiredActiveDock);

          // ============================================================
          // PHASE 3: ALL DOM WRITES TOGETHER
          // ============================================================
          for (let i = 0; i < cardCount; i++) {
            const el = cardRefs.current[i];
            if (!el) continue;
            el.style.transform = `translate3d(${nextShiftX[i].toFixed(
              1
            )}px, ${nextShiftY[i].toFixed(1)}px, 0)`;
            prevShiftX[i] = nextShiftX[i];
            prevShiftY[i] = nextShiftY[i];
          }

          writeDocksVisuals(
            stageRect.width,
            stageRect.height,
            docksVisible,
            pulseVisible
          );
        }

        if (isLegacyConnectors) {
          for (let i = 0; i < cardCount; i++) {
            const el = cardRefs.current[i];
            if (el) {
              el.style.transform = `translate3d(${nextShiftX[i].toFixed(
                1
              )}px, ${nextShiftY[i].toFixed(1)}px, 0)`;
              prevShiftX[i] = nextShiftX[i];
              prevShiftY[i] = nextShiftY[i];
            }
            const line = lineRefs.current[i];
            const coords = legacyCoords[i];
            if (line && coords.valid) {
              line.setAttribute("x1", coords.x1);
              line.setAttribute("y1", coords.y1);
              line.setAttribute("x2", coords.x2);
              line.setAttribute("y2", coords.y2);
            }
          }
        }
      } else {
        lastTickMs = now;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    stage.addEventListener("pointerenter", onStageEnter);
    stage.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerup", resetDragging);
    window.addEventListener("pointercancel", resetDragging);
    window.addEventListener("blur", resetDragging);
    stage.addEventListener("pointerleave", onStageLeave);
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisibilityChange);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      fontsCancelled = true;
      pointerState.isDragging = false;
      pointerState.isHovering = false;
      commitActiveDock(null);
      io?.disconnect();
      ro?.disconnect();
      stage.removeEventListener("pointerenter", onStageEnter);
      stage.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", resetDragging);
      window.removeEventListener("pointercancel", resetDragging);
      window.removeEventListener("blur", resetDragging);
      stage.removeEventListener("pointerleave", onStageLeave);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.cancelAnimationFrame(rafId);
      for (const cleanup of cardCleanupFns) cleanup();
    };
  }, [heroPointerRef, isLegacyConnectors]);

  return (
    <div className="relative flex flex-col">
      <div
        ref={stageRef}
        style={{ touchAction: "pan-y" }}
        className={`relative mx-auto flex h-[clamp(240px,78vw,320px)] w-full select-none items-center justify-center sm:h-[420px] lg:h-[450px] xl:h-[500px] ${
          showLive3D ? "cursor-grab active:cursor-grabbing" : ""
        }`}
      >
        {/* 3D Orbit View on capable desktop (shared WebGL canvas); static PNG fallback otherwise */}
        <OrbitViewSlot
          id="hero-orbit"
          className="relative h-full w-full overflow-hidden"
          baseCameraZ={HERO_BASE_CAMERA_Z}
          ariaLabel={
            isLegacyConnectors
              ? "Interactive 3D Neural Core marble sphere wrapped in a luminous node network with an orbiting ring and four satellites."
              : "Interactive 3D Neural Core marble sphere wrapped in a glowing node network docked to four hero capability cards."
          }
          fallbackSrc="/images/orbit-fallback.png"
          fallbackWidth={1000}
          fallbackHeight={840}
          fallbackSizes="(max-width: 767px) 340px, (max-width: 1023px) 90vw, 55vw"
          fallbackClassName="h-auto max-h-full w-full max-w-[340px] object-contain md:max-w-[78%]"
          priorityFallback
        >
          {({ isOnScreen }) => (
            <Orbit
              dissolveRef={heroProgressRef}
              theme="dark"
              pointerRef={heroPointerRef}
              satellitePointsRef={
                isLegacyConnectors ? satellitePointsRef : undefined
              }
              showSatellites={isLegacyConnectors}
              showBackgroundParticles
              seamParticleCount={140}
              fadeOnMount
              assembleLatticeOnEnter
              entered={introReady}
              autoRotateSpeed={0.05}
              maxTiltDeg={6}
              baseCameraZ={HERO_BASE_CAMERA_Z}
              aspectThreshold={HERO_ASPECT_THRESHOLD}
              active={isOnScreen}
              activeDock={isLegacyConnectors ? undefined : activeDock}
              projectionRef={
                isLegacyConnectors ? undefined : orbitProjectionRef
              }
            />
          )}
        </OrbitViewSlot>

        {/* Connector Overlay: Hero Docks System (default) or lazy Legacy lines */}
        {isLegacyConnectors ? (
          <Suspense fallback={null}>
            <LazyConnectorsLegacy lineRefs={lineRefs} />
          </Suspense>
        ) : (
          <svg
            ref={docksSvgRef}
            aria-hidden="true"
            style={{ visibility: "hidden" }}
            className="pointer-events-none absolute inset-0 z-[26] hidden h-full w-full md:block"
          >
            <g
              stroke="#F3EFE6"
              strokeOpacity="0.22"
              strokeWidth="1"
              fill="none"
            >
              {ACADEMY_CONFIG.hero.floatingCards.map((card, idx) => (
                <path
                  key={`reticle-${card.id}`}
                  ref={(el) => {
                    reticlePathRefs.current[idx] = el;
                  }}
                  vectorEffect="non-scaling-stroke"
                />
              ))}
            </g>

            <g
              fill="none"
              stroke="#F3EFE6"
              strokeWidth="1.5"
              strokeLinecap="round"
            >
              {ACADEMY_CONFIG.hero.floatingCards.map((card, idx) => (
                <path
                  key={`leader-${card.id}`}
                  ref={(el) => {
                    leaderPathRefs.current[idx] = el;
                  }}
                  strokeOpacity="0.35"
                  vectorEffect="non-scaling-stroke"
                />
              ))}
            </g>

            <g>
              {ACADEMY_CONFIG.hero.floatingCards.map((card, idx) => (
                <g key={`dock-${card.id}`}>
                  <circle
                    ref={(el) => {
                      dockRingRefs.current[idx] = el;
                    }}
                    r={7}
                    stroke="#D4FF3F"
                    strokeWidth="1.5"
                    fill="none"
                    vectorEffect="non-scaling-stroke"
                  />
                  <circle
                    ref={(el) => {
                      dockDotRefs.current[idx] = el;
                    }}
                    r={2}
                    fill="#D4FF3F"
                  />
                </g>
              ))}
            </g>

            <g ref={pulseGroupRef} style={{ opacity: 0 }}>
              <circle
                ref={(el) => {
                  pulseDotRefs.current[0] = el;
                }}
                r={3}
                fill="#D4FF3F"
                opacity={0}
              />
              {TRAIL_RADII.map((radius, idx) => (
                <circle
                  key={`trail-${idx}`}
                  ref={(el) => {
                    pulseDotRefs.current[idx + 1] = el;
                  }}
                  r={radius}
                  fill="#D4FF3F"
                  opacity={0}
                />
              ))}
            </g>
          </svg>
        )}

        {/* Floating cards at the stage corners (z-30 sits cleanly above shared Canvas z-[25] and Docks SVG z-[26]) */}
        <div className="pointer-events-none absolute inset-0 z-30 hidden md:block">
          {ACADEMY_CONFIG.hero.floatingCards.map((card, index) => (
            <div
              key={card.id}
              ref={(el) => {
                cardRefs.current[index] = el;
              }}
              className={`pointer-events-auto absolute w-[min(212px,42%)] xl:w-[min(232px,45%)] ${card.positionClass}`}
            >
              <div
                ref={(el) => {
                  cardBoxRefs.current[index] = el;
                }}
                tabIndex={isLegacyConnectors ? undefined : 0}
                className="relative flex items-center gap-3 rounded-[var(--radius-panel)] border border-[#F3EFE6]/20 bg-[rgba(11,11,12,0.8)] px-[var(--space-16)] py-[var(--space-12)] text-[#F3EFE6] backdrop-blur-[12px] transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-1 hover:border-[#D4FF3F]/50 hover:shadow-[0_12px_28px_rgba(0,0,0,0.45)]"
              >
                <span
                  ref={(el) => {
                    iconTileRefs.current[index] = el;
                  }}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#F3EFE6]/16 bg-[#0B0B0C]/80 text-[#D4FF3F]"
                >
                  <CardIcon
                    name={card.iconName}
                    inheritColor={!isLegacyConnectors}
                  />
                </span>
                <div className="min-w-0">
                  <p className="text-[15px] font-medium leading-snug text-[#F3EFE6]">
                    {card.label}
                  </p>
                  <p className="text-[15px] leading-snug text-[#C9C5BA]">
                    {card.sublabel}
                  </p>
                </div>

                {!isLegacyConnectors && (
                  <span
                    ref={(el) => {
                      portRefs.current[index] = el;
                    }}
                    aria-hidden="true"
                    style={{ transformOrigin: "center" }}
                    className={`pointer-events-none absolute box-content h-[6px] w-[6px] rounded-full border border-[#0B0B0C] bg-[#D4FF3F] ${getPortPositionClass(
                      card.portSide
                    )}`}
                  />
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom "Drag to rotate" hint pill (13px mono, fades after first interaction) */}
      {showLive3D && (
        <div className="mt-[var(--space-8)] hidden justify-center md:flex">
          <div
            aria-hidden={hasInteracted}
            className={`youvo-mono pointer-events-none rounded-full border border-[#F3EFE6]/20 bg-[rgba(11,11,12,0.78)] px-[var(--space-16)] py-[var(--space-8)] text-[#F3EFE6] backdrop-blur-[12px] transition-opacity duration-300 ${
              hasInteracted ? "opacity-0" : "opacity-100"
            }`}
          >
            Drag to rotate
          </div>
        </div>
      )}

      {/* Mobile 2x2 Grid cleanly below the Orbit scene */}
      <div className="mt-[var(--space-24)] grid grid-cols-2 gap-[var(--space-12)] md:hidden">
        {ACADEMY_CONFIG.hero.floatingCards.map((card) => (
          <div
            key={card.id}
            className="flex items-start gap-[var(--space-8)] rounded-[var(--radius-panel)] border border-[#F3EFE6]/20 bg-[rgba(11,11,12,0.78)] px-[var(--space-12)] py-[var(--space-12)] text-[#F3EFE6] backdrop-blur-[12px]"
          >
            <CardIcon name={card.iconName} />
            <div className="min-w-0">
              <p className="text-[15px] font-medium leading-snug text-[#F3EFE6]">
                {card.label}
              </p>
              <p className="mt-1 text-[15px] leading-snug text-[#C9C5BA]">
                {card.sublabel}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
