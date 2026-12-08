"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

function EchoLatticeMesh() {
  const groupRef = useRef<THREE.Group | null>(null);

  const { icoGeo, ringGeo, particlesGeo } = useMemo(() => {
    const ico = new THREE.IcosahedronGeometry(1.35, 2);
    const ring = new THREE.TorusGeometry(1.9, 0.005, 8, 96);

    const count = 320;
    const positions = new Float32Array(count * 3);
    let seed = 909;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < count; i++) {
      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(2 * rand() - 1);
      const r = 1.45 + rand() * 0.7;
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);
    }

    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));

    return { icoGeo: ico, ringGeo: ring, particlesGeo: pGeo };
  }, []);

  useEffect(() => {
    return () => {
      icoGeo.dispose();
      ringGeo.dispose();
      particlesGeo.dispose();
    };
  }, [icoGeo, ringGeo, particlesGeo]);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.rotation.y = t * 0.14;
      groupRef.current.rotation.x = Math.sin(t * 0.25) * 0.16;
    }
  });

  return (
    <group ref={groupRef}>
      <mesh geometry={icoGeo}>
        <meshBasicMaterial
          color="#D4FF3F"
          wireframe
          transparent
          opacity={0.22}
        />
      </mesh>
      <mesh geometry={ringGeo} rotation={[Math.PI * 0.4, 0.3, 0]}>
        <meshBasicMaterial color="#F3EFE6" transparent opacity={0.14} />
      </mesh>
      <points geometry={particlesGeo}>
        <pointsMaterial
          color="#D4FF3F"
          size={0.03}
          transparent
          opacity={0.65}
          sizeAttenuation
        />
      </points>
    </group>
  );
}

export function FinalCtaEchoCanvas() {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduced || window.innerWidth < 768) return;

    const el = hostRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "200px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden opacity-60"
    >
      {visible ? (
        <div className="h-[460px] w-[460px] max-w-full">
          <Canvas
            dpr={[1, 1.5]}
            camera={{ position: [0, 0, 4.4], fov: 40 }}
            gl={{ antialias: true, alpha: true }}
          >
            <EchoLatticeMesh />
          </Canvas>
        </div>
      ) : (
        <div className="h-80 w-80 rounded-full border border-dashed border-[#D4FF3F]/20" />
      )}
    </div>
  );
}
