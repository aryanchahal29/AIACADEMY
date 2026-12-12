"use client";

import { useEffect, useRef, type MutableRefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import {
  ACADEMY_CONFIG,
  type ConnectorStyle,
  type HeroFloatingCard,
} from "@/config/academy";
import type { SatelliteScreenPoint } from "./Orbit";

const SATELLITE_ANGLES = [
  (150 * Math.PI) / 180,
  (25 * Math.PI) / 180,
  (210 * Math.PI) / 180,
  (335 * Math.PI) / 180,
] as const;

const RING_RADIUS = 1.7;

const DEFAULT_SATELLITE_POINTS: SatelliteScreenPoint[] = [
  { xPct: 37, yPct: 34 },
  { xPct: 63, yPct: 36 },
  { xPct: 37, yPct: 66 },
  { xPct: 63, yPct: 64 },
];

const DEFAULT_FALLBACK_POINT: SatelliteScreenPoint = { xPct: 50, yPct: 50 };

export interface OrbitRingSatellitesLegacyProps {
  /** Rotation ref mirrored from OrbitNeuralCore's orbitRoot each frame */
  orbitRootRotationRef?: MutableRefObject<THREE.Euler>;
  /** Fade ease ref (0..1) mirrored from OrbitNeuralCore */
  fadeEaseRef?: MutableRefObject<number>;
  /** Orbit root scale ref (0.94..1.0) mirrored from OrbitNeuralCore */
  orbitScaleRef?: MutableRefObject<number>;
  /** Optional parent THREE.Group (e.g. orbitRoot) to attach directly into */
  parentGroup?: THREE.Group | null;
  /** Outer scene scale matching Orbit's scale prop */
  scale?: number;
  /** Theme surface under this Orbit ("dark" ink or "light" ivory) */
  theme?: "dark" | "light";
  /** Render the 4 orbital Volt satellites */
  showSatellites?: boolean;
  /** Output ref updated each frame with screen-projected 4 satellite coordinates */
  satellitePointsRef?: MutableRefObject<SatelliteScreenPoint[]>;
  /** Pause frame work when offscreen */
  active?: boolean;
}

interface LegacyRingHandles {
  wrapperGroup: THREE.Group | null;
  ringTiltGroup: THREE.Group;
  ringSpinGroup: THREE.Group;
  ringMat: THREE.MeshBasicMaterial;
  ringBaseOpacity: number;
  satMat: THREE.MeshBasicMaterial | null;
  satOutlineMat: THREE.MeshBasicMaterial | null;
  satelliteMeshes: THREE.Mesh[];
}

function projectSatellites(
  satelliteMeshes: THREE.Mesh[],
  camera: THREE.Camera,
  worldPos: THREE.Vector3,
  satellitePointsRef: MutableRefObject<SatelliteScreenPoint[]>
) {
  for (let i = 0; i < satelliteMeshes.length; i++) {
    satelliteMeshes[i].getWorldPosition(worldPos);
    worldPos.project(camera);
    const xPct = (worldPos.x * 0.5 + 0.5) * 100;
    const yPct = (-worldPos.y * 0.5 + 0.5) * 100;
    if (!Number.isFinite(xPct) || !Number.isFinite(yPct)) continue;

    const existing = satellitePointsRef.current[i];
    if (existing) {
      existing.xPct = xPct;
      existing.yPct = yPct;
    } else {
      satellitePointsRef.current[i] = { xPct, yPct };
    }
  }
}

function OrbitRingSatellitesLegacyInner({
  orbitRootRotationRef,
  fadeEaseRef,
  orbitScaleRef,
  parentGroup = null,
  scale = 1,
  theme = "dark",
  showSatellites = true,
  satellitePointsRef,
  active = true,
}: OrbitRingSatellitesLegacyProps) {
  const prefersReducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const camera = useThree((s) => s.camera);
  const hostRef = useRef<THREE.Group | null>(null);
  const handlesRef = useRef<LegacyRingHandles | null>(null);
  const worldVecRef = useRef(new THREE.Vector3());
  const cameraRef = useRef(camera);
  const activeRef = useRef(active);
  const scaleRef = useRef(scale);
  const themeRef = useRef(theme);

  useEffect(() => {
    cameraRef.current = camera;
  }, [camera]);

  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  useEffect(() => {
    scaleRef.current = scale;
    const handles = handlesRef.current;
    if (handles?.wrapperGroup) {
      const fadeEase = fadeEaseRef ? fadeEaseRef.current : 1;
      const orbitScale = orbitScaleRef
        ? orbitScaleRef.current
        : 0.94 + 0.06 * fadeEase;
      handles.wrapperGroup.scale.setScalar(scale * orbitScale);
    }
  }, [fadeEaseRef, orbitScaleRef, scale]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host && !parentGroup) return;

    const isLight = themeRef.current === "light";
    const initialFadeEase = fadeEaseRef ? fadeEaseRef.current : 1;
    const initialOrbitScale = orbitScaleRef
      ? orbitScaleRef.current
      : 0.94 + 0.06 * initialFadeEase;
    const disposables: Array<{ dispose: () => void }> = [];

    const ringBaseOpacity = isLight ? 0.5 : 0.3;
    const ringGeo = new THREE.TorusGeometry(RING_RADIUS, 0.0065, 12, 160);
    const ringMat = new THREE.MeshBasicMaterial({
      color: isLight ? "#0B0B0C" : "#F3EFE6",
      transparent: true,
      opacity: ringBaseOpacity * initialFadeEase,
    });
    disposables.push(ringGeo, ringMat);

    const ringTiltGroup = new THREE.Group();
    ringTiltGroup.rotation.set(
      THREE.MathUtils.degToRad(62),
      THREE.MathUtils.degToRad(10),
      THREE.MathUtils.degToRad(20)
    );

    const ringSpinGroup = new THREE.Group();
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.renderOrder = 5;
    ringSpinGroup.add(ringMesh);

    let satMat: THREE.MeshBasicMaterial | null = null;
    let satOutlineMat: THREE.MeshBasicMaterial | null = null;
    const satelliteMeshes: THREE.Mesh[] = [];

    if (showSatellites) {
      const satGeo = new THREE.SphereGeometry(0.062, 16, 16);
      satMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color("#D4FF3F"),
        toneMapped: false,
        transparent: true,
        opacity: initialFadeEase,
      });
      disposables.push(satGeo, satMat);

      const satOutlineGeo = new THREE.SphereGeometry(0.074, 16, 16);
      satOutlineMat = new THREE.MeshBasicMaterial({
        color: "#0B0B0C",
        transparent: true,
        opacity: 0.45 * initialFadeEase,
        visible: isLight,
        side: THREE.BackSide,
      });
      disposables.push(satOutlineGeo, satOutlineMat);

      for (const angle of SATELLITE_ANGLES) {
        const satMesh = new THREE.Mesh(satGeo, satMat);
        satMesh.position.set(
          Math.cos(angle) * RING_RADIUS,
          Math.sin(angle) * RING_RADIUS,
          0
        );
        satMesh.renderOrder = 6;
        const outlineMesh = new THREE.Mesh(satOutlineGeo, satOutlineMat);
        outlineMesh.renderOrder = 6;
        satMesh.add(outlineMesh);
        satelliteMeshes.push(satMesh);
        ringSpinGroup.add(satMesh);
      }
    }

    ringTiltGroup.add(ringSpinGroup);

    let wrapperGroup: THREE.Group | null = null;
    const mountTarget = parentGroup ?? host;
    if (parentGroup) {
      parentGroup.add(ringTiltGroup);
    } else if (host) {
      wrapperGroup = new THREE.Group();
      wrapperGroup.scale.setScalar(scaleRef.current * initialOrbitScale);
      if (orbitRootRotationRef) {
        wrapperGroup.rotation.copy(orbitRootRotationRef.current);
      }
      wrapperGroup.add(ringTiltGroup);
      host.add(wrapperGroup);
    }

    handlesRef.current = {
      wrapperGroup,
      ringTiltGroup,
      ringSpinGroup,
      ringMat,
      ringBaseOpacity,
      satMat,
      satOutlineMat,
      satelliteMeshes,
    };

    if (showSatellites && satellitePointsRef && cameraRef.current) {
      ringTiltGroup.updateWorldMatrix(true, true);
      cameraRef.current.updateMatrixWorld();
      projectSatellites(
        satelliteMeshes,
        cameraRef.current,
        worldVecRef.current,
        satellitePointsRef
      );
    }

    return () => {
      handlesRef.current = null;
      if (parentGroup) {
        parentGroup.remove(ringTiltGroup);
      } else if (wrapperGroup && mountTarget) {
        mountTarget.remove(wrapperGroup);
      }
      for (const item of disposables) {
        item.dispose();
      }
    };
  }, [
    fadeEaseRef,
    orbitRootRotationRef,
    orbitScaleRef,
    parentGroup,
    satellitePointsRef,
    showSatellites,
  ]);

  useEffect(() => {
    themeRef.current = theme;
    const handles = handlesRef.current;
    if (!handles) return;

    const isLight = theme === "light";
    const fadeEase = fadeEaseRef ? fadeEaseRef.current : 1;
    handles.ringBaseOpacity = isLight ? 0.5 : 0.3;
    handles.ringMat.color.set(isLight ? "#0B0B0C" : "#F3EFE6");
    handles.ringMat.opacity = handles.ringBaseOpacity * fadeEase;
    if (handles.satOutlineMat) {
      handles.satOutlineMat.visible = isLight;
    }
  }, [fadeEaseRef, theme]);

  useFrame((state, delta) => {
    if (!activeRef.current) return;
    const handles = handlesRef.current;
    if (!handles) return;

    const dt = Math.min(delta, 0.1);
    const fadeEase = fadeEaseRef ? fadeEaseRef.current : 1;

    if (handles.wrapperGroup) {
      const orbitScale = orbitScaleRef
        ? orbitScaleRef.current
        : 0.94 + 0.06 * fadeEase;
      handles.wrapperGroup.scale.setScalar(scaleRef.current * orbitScale);
      if (orbitRootRotationRef) {
        handles.wrapperGroup.rotation.copy(orbitRootRotationRef.current);
      }
    }

    handles.ringMat.opacity = handles.ringBaseOpacity * fadeEase;
    if (handles.satMat) {
      handles.satMat.opacity = fadeEase;
    }
    if (handles.satOutlineMat) {
      handles.satOutlineMat.opacity = 0.45 * fadeEase;
    }

    if (!prefersReducedMotion) {
      handles.ringSpinGroup.rotation.z += dt * 0.045;
    }

    if (showSatellites && satellitePointsRef) {
      handles.ringTiltGroup.updateWorldMatrix(true, true);
      projectSatellites(
        handles.satelliteMeshes,
        state.camera,
        worldVecRef.current,
        satellitePointsRef
      );
    }
  });

  return <group ref={hostRef} />;
}

/**
 * Archived tilted orbital ring + 4 Volt satellites.
 * Only instantiates geometry/materials when ACADEMY_CONFIG.connectorStyle === "legacy".
 */
export function OrbitRingSatellitesLegacy(
  props: OrbitRingSatellitesLegacyProps
) {
  if ((ACADEMY_CONFIG.connectorStyle as ConnectorStyle) !== "legacy") {
    return null;
  }
  return <OrbitRingSatellitesLegacyInner {...props} />;
}

export interface HeroLegacyConnectorsSvgProps {
  /** Floating card definitions (defaults to ACADEMY_CONFIG.hero.floatingCards) */
  cards?: readonly HeroFloatingCard[];
  /** Optional external ref array if the caller drives <line> attributes in its own RAF */
  lineRefs?: MutableRefObject<(SVGLineElement | null)[]>;
  /** Hero stage container ref (used for self-driven RAF when lineRefs is not provided) */
  stageRef?: MutableRefObject<HTMLDivElement | null>;
  /** Floating card element refs (used for self-driven RAF when lineRefs is not provided) */
  cardRefs?: MutableRefObject<(HTMLDivElement | null)[]>;
  /** Live screen-projected satellite coordinates from OrbitRingSatellitesLegacy */
  satellitePointsRef?: MutableRefObject<SatelliteScreenPoint[]>;
  /** Initial fallback satellite coordinates */
  defaultPoints?: readonly SatelliteScreenPoint[];
  /** Override whether this component drives its own RAF loop (defaults to !lineRefs) */
  autoUpdate?: boolean;
  /** Optional className override for the overlay SVG */
  className?: string;
}

function HeroLegacyConnectorsSvgInner({
  cards = ACADEMY_CONFIG.hero.floatingCards,
  lineRefs: externalLineRefs,
  stageRef,
  cardRefs,
  satellitePointsRef,
  defaultPoints = DEFAULT_SATELLITE_POINTS,
  autoUpdate,
  className = "pointer-events-none absolute inset-0 z-[24] hidden h-full w-full md:block",
}: HeroLegacyConnectorsSvgProps) {
  const internalLineRefs = useRef<(SVGLineElement | null)[]>([]);
  const stageOnScreenRef = useRef(true);
  const shouldAutoUpdate = autoUpdate ?? !externalLineRefs;

  useEffect(() => {
    if (!shouldAutoUpdate) return;
    const stage = stageRef?.current;
    if (!stage) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const updateLines = () => {
      const stageRect = stage.getBoundingClientRect();
      if (stageRect.width <= 0 || stageRect.height <= 0) return;

      for (let idx = 0; idx < cards.length; idx++) {
        const line = internalLineRefs.current[idx];
        const cardEl = cardRefs?.current[idx];
        if (!line || !cardEl) continue;

        const cardRect = cardEl.getBoundingClientRect();
        if (cardRect.width <= 0 || cardRect.height <= 0) continue;

        const card = cards[idx];
        const isLeft = card.dockAngle > 90 && card.dockAngle < 270;
        const isTop = card.dockAngle > 0 && card.dockAngle < 180;
        const cardLeft = cardRect.left - stageRect.left;
        const cardTop = cardRect.top - stageRect.top;
        const anchorX = isLeft ? cardLeft + cardRect.width - 6 : cardLeft + 6;
        const anchorY = isTop ? cardTop + cardRect.height - 12 : cardTop + 12;

        const x1Pct = (anchorX / stageRect.width) * 100;
        const y1Pct = (anchorY / stageRect.height) * 100;
        const sat =
          satellitePointsRef?.current[idx] ??
          defaultPoints[idx] ??
          DEFAULT_SATELLITE_POINTS[idx] ??
          DEFAULT_FALLBACK_POINT;

        line.setAttribute("x1", x1Pct.toFixed(2));
        line.setAttribute("y1", y1Pct.toFixed(2));
        line.setAttribute("x2", sat.xPct.toFixed(2));
        line.setAttribute("y2", sat.yPct.toFixed(2));
      }
    };

    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver(
        ([entry]) => {
          stageOnScreenRef.current = entry.isIntersecting;
        },
        { rootMargin: "120px" }
      );
      io.observe(stage);
    }

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(updateLines);
      ro.observe(stage);
      if (cardRefs) {
        for (const el of cardRefs.current) {
          if (el) ro.observe(el);
        }
      }
    }

    let fontsCancelled = false;
    if (typeof document !== "undefined" && document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        if (!fontsCancelled) updateLines();
      });
    }

    updateLines();
    window.addEventListener("resize", updateLines);

    let rafId = 0;
    if (!reduced) {
      const tick = () => {
        if (!document.hidden && stageOnScreenRef.current) {
          updateLines();
        }
        rafId = window.requestAnimationFrame(tick);
      };
      rafId = window.requestAnimationFrame(tick);
    }

    return () => {
      fontsCancelled = true;
      io?.disconnect();
      ro?.disconnect();
      window.removeEventListener("resize", updateLines);
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [
    cardRefs,
    cards,
    defaultPoints,
    satellitePointsRef,
    shouldAutoUpdate,
    stageRef,
  ]);

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      className={className}
    >
      <g stroke="#F3EFE6" strokeOpacity="0.25" strokeWidth="1">
        {cards.map((card, idx) => {
          const isLeft = card.dockAngle > 90 && card.dockAngle < 270;
          const isTop = card.dockAngle > 0 && card.dockAngle < 180;
          const pt =
            defaultPoints[idx] ??
            DEFAULT_SATELLITE_POINTS[idx] ??
            DEFAULT_FALLBACK_POINT;
          return (
            <line
              key={card.id}
              ref={(el) => {
                internalLineRefs.current[idx] = el;
                if (externalLineRefs) {
                  externalLineRefs.current[idx] = el;
                }
              }}
              vectorEffect="non-scaling-stroke"
              x1={isLeft ? "22" : "78"}
              y1={isTop ? "14" : "86"}
              x2={pt.xPct}
              y2={pt.yPct}
            />
          );
        })}
      </g>
    </svg>
  );
}

/**
 * Archived 1px ivory-25% straight SVG connector lines between hero cards and satellites.
 * Renders only when ACADEMY_CONFIG.connectorStyle === "legacy".
 */
export function HeroLegacyConnectorsSvg(props: HeroLegacyConnectorsSvgProps) {
  if ((ACADEMY_CONFIG.connectorStyle as ConnectorStyle) !== "legacy") {
    return null;
  }
  return <HeroLegacyConnectorsSvgInner {...props} />;
}
