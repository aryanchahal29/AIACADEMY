"use client";

import { useEffect, useRef, useState, type MutableRefObject } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  createBackgroundParticleField,
  createBackgroundParticleMaterial,
  createIcosahedronLatticeBuffers,
  createLatticeLineMaterial,
  createLatticePointsMaterial,
  createMarblePhysicalMaterial,
  createMarbleTextures,
  createSeamDriftGeometry,
  createSeamDriftMaterial,
} from "./orbitMaterials";
import type { HeroPointerDragState } from "@/components/providers/ThemeScrollController";

export interface SatelliteScreenPoint {
  xPct: number;
  yPct: number;
}

interface OrbitSceneContentProps {
  dissolveRef?: MutableRefObject<number>;
  staticDissolve?: number;
  pointerRef?: MutableRefObject<HeroPointerDragState>;
  satellitePointsRef?: MutableRefObject<SatelliteScreenPoint[]>;
  showSatellites?: boolean;
  showBackgroundParticles?: boolean;
  baseCameraZ: number;
  maxTiltDeg?: number;
}

const SATELLITE_ANGLES = [
  (150 * Math.PI) / 180,
  (25 * Math.PI) / 180,
  (210 * Math.PI) / 180,
  (335 * Math.PI) / 180,
];

const RING_RADIUS = 1.7;

interface MountedOrbitHandles {
  orbitRoot: THREE.Group;
  marbleMesh: THREE.Mesh;
  ringSpinGroup: THREE.Group;
  satelliteMeshes: THREE.Mesh[];
  dissolveUniform: { value: number };
  timeUniform: { value: number };
}

function OrbitSceneContent({
  dissolveRef,
  staticDissolve = 0,
  pointerRef,
  satellitePointsRef,
  showSatellites = true,
  showBackgroundParticles = true,
  baseCameraZ,
  maxTiltDeg = 6,
}: OrbitSceneContentProps) {
  const hostRef = useRef<THREE.Group | null>(null);
  const handlesRef = useRef<MountedOrbitHandles | null>(null);
  const worldVecRef = useRef(new THREE.Vector3());
  const autoRotYRef = useRef(0);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    const dissolveUniform = { value: staticDissolve };
    const timeUniform = { value: 0 };

    const { colorMap, bumpMap } = createMarbleTextures();
    const marbleGeo = new THREE.SphereGeometry(1, 96, 96);
    const { lineGeometry, pointsGeometry } = createIcosahedronLatticeBuffers(1.002, 3);
    const seamDriftGeo = createSeamDriftGeometry(160);
    const ringGeo = new THREE.TorusGeometry(RING_RADIUS, 0.006, 12, 160);
    const satGeo = new THREE.SphereGeometry(0.06, 16, 16);
    const bgGeo = createBackgroundParticleField(960);

    const marbleMat = createMarblePhysicalMaterial(colorMap, bumpMap, dissolveUniform);
    const latticeLineMat = createLatticeLineMaterial(dissolveUniform);
    const latticePtsMat = createLatticePointsMaterial(dissolveUniform, pixelRatio);
    const seamDriftMat = createSeamDriftMaterial(
      dissolveUniform,
      timeUniform,
      pixelRatio
    );
    const bgMat = createBackgroundParticleMaterial(pixelRatio);
    const ringMat = new THREE.MeshBasicMaterial({
      color: "#F3EFE6",
      transparent: true,
      opacity: 0.3,
    });
    const satMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color("#D4FF3F"),
      toneMapped: false,
    });

    const sceneGroup = new THREE.Group();

    const bgPoints = showBackgroundParticles
      ? new THREE.Points(bgGeo, bgMat)
      : null;
    if (bgPoints) sceneGroup.add(bgPoints);

    const orbitRoot = new THREE.Group();
    const marbleMesh = new THREE.Mesh(marbleGeo, marbleMat);
    marbleMesh.visible = staticDissolve < 0.992;

    const latticeLines = new THREE.LineSegments(lineGeometry, latticeLineMat);
    const latticePoints = new THREE.Points(pointsGeometry, latticePtsMat);
    const seamParticles = new THREE.Points(seamDriftGeo, seamDriftMat);

    orbitRoot.add(marbleMesh, latticeLines, latticePoints, seamParticles);

    const ringTiltGroup = new THREE.Group();
    ringTiltGroup.rotation.set(
      THREE.MathUtils.degToRad(62),
      THREE.MathUtils.degToRad(10),
      THREE.MathUtils.degToRad(20)
    );

    const ringSpinGroup = new THREE.Group();
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringSpinGroup.add(ringMesh);

    const satelliteMeshes: THREE.Mesh[] = [];
    if (showSatellites) {
      for (const angle of SATELLITE_ANGLES) {
        const satMesh = new THREE.Mesh(satGeo, satMat);
        satMesh.position.set(
          Math.cos(angle) * RING_RADIUS,
          Math.sin(angle) * RING_RADIUS,
          0
        );
        satelliteMeshes.push(satMesh);
        ringSpinGroup.add(satMesh);
      }
    }

    ringTiltGroup.add(ringSpinGroup);
    orbitRoot.add(ringTiltGroup);
    sceneGroup.add(orbitRoot);
    host.add(sceneGroup);

    handlesRef.current = {
      orbitRoot,
      marbleMesh,
      ringSpinGroup,
      satelliteMeshes,
      dissolveUniform,
      timeUniform,
    };

    return () => {
      handlesRef.current = null;
      host.remove(sceneGroup);
      colorMap.dispose();
      bumpMap.dispose();
      marbleGeo.dispose();
      lineGeometry.dispose();
      pointsGeometry.dispose();
      seamDriftGeo.dispose();
      ringGeo.dispose();
      satGeo.dispose();
      bgGeo.dispose();
      marbleMat.dispose();
      latticeLineMat.dispose();
      latticePtsMat.dispose();
      seamDriftMat.dispose();
      bgMat.dispose();
      ringMat.dispose();
      satMat.dispose();
    };
  }, [showBackgroundParticles, showSatellites, staticDissolve]);

  const maxTiltRad = THREE.MathUtils.degToRad(maxTiltDeg);

  useFrame((state, delta) => {
    const handles = handlesRef.current;
    if (!handles) return;

    const dt = Math.min(delta, 0.1);
    handles.timeUniform.value = state.clock.getElapsedTime();

    const targetDissolve = THREE.MathUtils.clamp(
      dissolveRef ? dissolveRef.current : staticDissolve,
      0,
      1
    );
    handles.dissolveUniform.value = THREE.MathUtils.lerp(
      handles.dissolveUniform.value,
      targetDissolve,
      1 - Math.exp(-dt * 10)
    );

    handles.marbleMesh.visible = handles.dissolveUniform.value < 0.992;

    // Slow auto-rotation (~0.05 rad/s), mouse-follow tilt <= 6 deg, damped drag
    autoRotYRef.current += dt * 0.05;
    const hp = pointerRef?.current;
    const targetRotY =
      autoRotYRef.current + (hp ? hp.pointerX * maxTiltRad + hp.dragRotY : 0);
    const targetRotX = hp ? hp.pointerY * maxTiltRad + hp.dragRotX : 0;

    const damp = 1 - Math.exp(-dt * 8);
    handles.orbitRoot.rotation.y = THREE.MathUtils.lerp(
      handles.orbitRoot.rotation.y,
      targetRotY,
      damp
    );
    handles.orbitRoot.rotation.x = THREE.MathUtils.lerp(
      handles.orbitRoot.rotation.x,
      targetRotX,
      damp
    );

    // Slowly orbit the 20-deg tilted ring and 4 satellites
    handles.ringSpinGroup.rotation.z += dt * 0.045;

    // Fit cleanly inside <= 70% of right column width at every desktop aspect
    const minAspectFactor = Math.min(1, state.viewport.aspect / 1.15);
    const desiredZ = baseCameraZ / Math.max(0.75, minAspectFactor);
    if (Math.abs(state.camera.position.z - desiredZ) > 0.01) {
      state.camera.position.z = desiredZ;
      state.camera.updateProjectionMatrix();
    }

    if (showSatellites && satellitePointsRef) {
      const worldPos = worldVecRef.current;
      for (let i = 0; i < handles.satelliteMeshes.length; i++) {
        handles.satelliteMeshes[i].getWorldPosition(worldPos);
        worldPos.project(state.camera);
        satellitePointsRef.current[i] = {
          xPct: (worldPos.x * 0.5 + 0.5) * 100,
          yPct: (-worldPos.y * 0.5 + 0.5) * 100,
        };
      }
    }
  });

  return (
    <group ref={hostRef}>
      <ambientLight intensity={0.42} color="#F3EFE6" />
      <directionalLight
        position={[-3.6, 3.2, 4.2]}
        intensity={2.15}
        color="#FFFDF8"
      />
      <directionalLight
        position={[3.4, 1.9, -3.6]}
        intensity={1.35}
        color="#F3EFE6"
      />
    </group>
  );
}

interface OrbitCanvasProps {
  dissolveRef?: MutableRefObject<number>;
  staticDissolve?: number;
  pointerRef?: MutableRefObject<HeroPointerDragState>;
  satellitePointsRef?: MutableRefObject<SatelliteScreenPoint[]>;
  showSatellites?: boolean;
  showBackgroundParticles?: boolean;
  baseCameraZ?: number;
  className?: string;
}

export function OrbitCanvas({
  dissolveRef,
  staticDissolve = 0,
  pointerRef,
  satellitePointsRef,
  showSatellites = true,
  showBackgroundParticles = true,
  baseCameraZ = 9.8,
  className = "h-full w-full",
}: OrbitCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(true);
  const [tabHidden, setTabHidden] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const io = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
      },
      { rootMargin: "120px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const onVis = () => setTabHidden(document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  return (
    <div ref={containerRef} aria-hidden="true" className={className}>
      <Canvas
        dpr={[1, 2]}
        frameloop={inView && !tabHidden ? "always" : "never"}
        camera={{ position: [0, 0, baseCameraZ], fov: 35 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
        }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.05;
          gl.domElement.setAttribute("aria-hidden", "true");
        }}
        className="h-full w-full"
      >
        <OrbitSceneContent
          dissolveRef={dissolveRef}
          staticDissolve={staticDissolve}
          pointerRef={pointerRef}
          satellitePointsRef={satellitePointsRef}
          showSatellites={showSatellites}
          showBackgroundParticles={showBackgroundParticles}
          baseCameraZ={baseCameraZ}
        />
      </Canvas>
    </div>
  );
}
