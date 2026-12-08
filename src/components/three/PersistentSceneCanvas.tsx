"use client";

import { useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useScrollTelemetry } from "@/components/providers/ThemeScrollController";

function createCurriculumGridGeometry(): THREE.BufferGeometry {
  const pts: number[] = [];
  const half = 6;
  const step = 0.75;
  for (let i = -half; i <= half; i += step) {
    pts.push(-half, 0, i, half, 0, i);
    pts.push(i, 0, -half, i, 0, half);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
  return geo;
}

interface BackgroundHandles {
  coursesGroup: THREE.Group;
  essentialsMat: THREE.MeshStandardMaterial;
  masteryMat: THREE.MeshBasicMaterial;
  bridgeMat: THREE.LineBasicMaterial;
  bridgeGeo: THREE.BufferGeometry;
  gridGroup: THREE.Group;
  gridMat: THREE.LineBasicMaterial;
  methodRing: THREE.Mesh;
  methodRingMat: THREE.MeshBasicMaterial;
}

/**
 * Middle-scroll subtle ambient geometry (Acts 2-4):
 * - Courses: marble sphere + lattice + bezier curve (delayed past section hairline)
 * - Curriculum: subtle perspective lattice grid
 * - Method: ONE faint large orbital ring at <= 8% opacity positioned right
 */
function AmbientScrollDirector() {
  const {
    coursesProgressRef,
    curriculumProgressRef,
    methodProgressRef,
  } = useScrollTelemetry();

  const hostRef = useRef<THREE.Group | null>(null);
  const handlesRef = useRef<BackgroundHandles | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const essGeo = new THREE.SphereGeometry(0.58, 48, 48);
    const essMat = new THREE.MeshStandardMaterial({
      color: "#FAF7F0",
      roughness: 0.35,
      metalness: 0.05,
      transparent: true,
      opacity: 0,
    });
    const essMesh = new THREE.Mesh(essGeo, essMat);
    essMesh.position.set(-1.55, -0.25, 0);

    const masGeo = new THREE.IcosahedronGeometry(0.62, 2);
    const masMat = new THREE.MeshBasicMaterial({
      color: "#0B0B0C",
      wireframe: true,
      transparent: true,
      opacity: 0,
    });
    const masMesh = new THREE.Mesh(masGeo, masMat);
    masMesh.position.set(1.55, -0.25, 0);

    const curve = new THREE.CubicBezierCurve3(
      new THREE.Vector3(-1.35, -0.25, 0),
      new THREE.Vector3(-0.45, 0.15, 0.35),
      new THREE.Vector3(0.45, -0.65, 0.35),
      new THREE.Vector3(1.35, -0.25, 0)
    );
    const bridgeGeo = new THREE.BufferGeometry().setFromPoints(
      curve.getPoints(90)
    );
    const bridgeMat = new THREE.LineBasicMaterial({
      color: "#0B0B0C",
      transparent: true,
      opacity: 0,
    });
    const bridgeLine = new THREE.Line(bridgeGeo, bridgeMat);

    const coursesGroup = new THREE.Group();
    coursesGroup.visible = false;
    coursesGroup.add(essMesh, masMesh, bridgeLine);

    const gridGeo = createCurriculumGridGeometry();
    const gridMat = new THREE.LineBasicMaterial({
      color: "#0B0B0C",
      transparent: true,
      opacity: 0,
    });
    const gridLines = new THREE.LineSegments(gridGeo, gridMat);
    const gridGroup = new THREE.Group();
    gridGroup.visible = false;
    gridGroup.position.set(0, -0.5, -1.5);
    gridGroup.add(gridLines);

    const ringGeo = new THREE.TorusGeometry(1.7, 0.008, 8, 96);
    const methodRingMat = new THREE.MeshBasicMaterial({
      color: "#0B0B0C",
      transparent: true,
      opacity: 0,
    });
    const methodRing = new THREE.Mesh(ringGeo, methodRingMat);
    methodRing.visible = false;
    methodRing.position.set(2.45, -0.25, -0.5);
    methodRing.rotation.set(0.45, 0.25, 0);

    const sceneRoot = new THREE.Group();
    sceneRoot.add(coursesGroup, gridGroup, methodRing);
    host.add(sceneRoot);

    handlesRef.current = {
      coursesGroup,
      essentialsMat: essMat,
      masteryMat: masMat,
      bridgeMat,
      bridgeGeo,
      gridGroup,
      gridMat,
      methodRing,
      methodRingMat,
    };

    return () => {
      handlesRef.current = null;
      host.remove(sceneRoot);
      essGeo.dispose();
      essMat.dispose();
      masGeo.dispose();
      masMat.dispose();
      bridgeGeo.dispose();
      bridgeMat.dispose();
      gridGeo.dispose();
      gridMat.dispose();
      ringGeo.dispose();
      methodRingMat.dispose();
    };
  }, []);

  useFrame((state, delta) => {
    const h = handlesRef.current;
    if (!h) return;

    const coursesP = THREE.MathUtils.clamp(coursesProgressRef.current, 0, 1);
    const currP = THREE.MathUtils.clamp(curriculumProgressRef.current, 0, 1);
    const methodP = THREE.MathUtils.clamp(methodProgressRef.current, 0, 1);

    const lerpFactor = 1 - Math.exp(-Math.min(delta, 0.1) * 6);

    const coursesWeight =
      THREE.MathUtils.smoothstep(coursesP, 0.22, 0.42) *
      (1 - THREE.MathUtils.smoothstep(coursesP, 0.78, 0.96));

    h.coursesGroup.visible = coursesWeight > 0.01;
    h.coursesGroup.rotation.y = Math.sin(coursesP * Math.PI) * 0.14;
    h.essentialsMat.opacity = coursesWeight * 0.45;
    h.masteryMat.opacity = coursesWeight * 0.32;
    h.bridgeMat.opacity = coursesWeight * 0.22;
    const drawProgress = THREE.MathUtils.clamp((coursesP - 0.18) * 1.6, 0, 1);
    h.bridgeGeo.setDrawRange(0, Math.floor(91 * drawProgress));

    const currWeight =
      THREE.MathUtils.smoothstep(currP, 0.05, 0.28) *
      (1 - THREE.MathUtils.smoothstep(currP, 0.75, 0.98));
    h.gridGroup.visible = currWeight > 0.01;
    h.gridGroup.position.z = -1.4 - currP * 1.4;
    h.gridGroup.rotation.x = 0.62 + currP * 0.16;
    h.gridMat.opacity = currWeight * 0.12;

    const methodWeight =
      THREE.MathUtils.smoothstep(methodP, 0.08, 0.25) *
      (1 - THREE.MathUtils.smoothstep(methodP, 0.82, 0.98));
    h.methodRing.visible = methodWeight > 0.01;
    h.methodRing.rotation.z = -methodP * Math.PI * 0.25;
    h.methodRingMat.opacity = methodWeight * 0.07;

    state.camera.position.z = THREE.MathUtils.lerp(
      state.camera.position.z,
      4.65 + coursesWeight * 0.35,
      lerpFactor
    );
  });

  return (
    <group ref={hostRef}>
      <ambientLight intensity={0.75} />
      <directionalLight position={[-3, 4, 4]} intensity={1.1} color="#F3EFE6" />
    </group>
  );
}

export default function PersistentSceneCanvas() {
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const onVisibility = () => {
      setPaused(document.hidden);
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  return (
    <Canvas
      dpr={[1, 2]}
      frameloop={paused ? "never" : "always"}
      camera={{ position: [0, 0.04, 4.65], fov: 35 }}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.0;
        gl.domElement.setAttribute("aria-hidden", "true");
      }}
      className="h-full w-full"
    >
      <AmbientScrollDirector />
    </Canvas>
  );
}
