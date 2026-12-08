"use client";

import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  createBustParticleGeometry,
  createSculpturalBustGeometry,
} from "./sculptBust";

interface HeroBustSceneProps {
  heroProgressRef: MutableRefObject<number>;
  pointerRef: MutableRefObject<{ x: number; y: number }>;
}

const MARBLE_VERTEX_SHADER = /* glsl */ `
  varying vec3 vNormalView;
  varying vec3 vViewPos;
  varying vec3 vLocalPos;

  void main() {
    vLocalPos = position;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vViewPos = -mvPosition.xyz;
    vNormalView = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const MARBLE_FRAGMENT_SHADER = /* glsl */ `
  uniform float uDissolve;
  uniform float uTime;

  varying vec3 vNormalView;
  varying vec3 vViewPos;
  varying vec3 vLocalPos;

  float hash31(vec3 p) {
    p = fract(p * 0.1031);
    p += dot(p, p.yzx + 33.33);
    return fract((p.x + p.y) * p.z);
  }

  float noise3d(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);

    return mix(
      mix(
        mix(hash31(i + vec3(0,0,0)), hash31(i + vec3(1,0,0)), f.x),
        mix(hash31(i + vec3(0,1,0)), hash31(i + vec3(1,1,0)), f.x),
        f.y
      ),
      mix(
        mix(hash31(i + vec3(0,0,1)), hash31(i + vec3(1,0,1)), f.x),
        mix(hash31(i + vec3(0,1,1)), hash31(i + vec3(1,1,1)), f.x),
        f.y
      ),
      f.z
    );
  }

  float fbm(vec3 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise3d(p);
      p = p * 2.05 + vec3(1.7, 9.2, 4.3);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    // Organic fracture plane crossing from right side inward as uDissolve increases
    float crackNoise = fbm(vLocalPos * 2.8 + vec3(0.0, uTime * 0.03, 0.0));
    float fractureField = vLocalPos.x * 0.88 + vLocalPos.y * 0.16 + (crackNoise - 0.5) * 0.72;
    float threshold = mix(0.28, -0.82, uDissolve);

    if (fractureField > threshold) {
      discard;
    }

    // Marble veining
    float veinPattern = sin(vLocalPos.y * 5.2 + vLocalPos.x * 3.1 + fbm(vLocalPos * 3.4) * 5.5);
    float veinMask = smoothstep(0.68, 0.98, abs(veinPattern));
    vec3 marbleBase = vec3(0.953, 0.937, 0.902); // Ivory #F3EFE6
    vec3 marbleVein = vec3(0.58, 0.555, 0.52);   // Stone gray vein
    vec3 albedo = mix(marbleBase, marbleVein, veinMask * 0.42);

    // Three-point sculptural lighting in view space
    vec3 N = normalize(vNormalView);
    vec3 V = normalize(vViewPos);
    vec3 keyDir = normalize(vec3(-0.6, 0.75, 0.75));
    vec3 fillDir = normalize(vec3(0.7, -0.25, 0.45));

    float keyDiff = max(dot(N, keyDir), 0.0);
    float wrapDiff = max(0.0, (dot(N, keyDir) + 0.42) / 1.42);
    float fillDiff = max(dot(N, fillDir), 0.0) * 0.25;

    vec3 H = normalize(keyDir + V);
    float spec = pow(max(dot(N, H), 0.0), 42.0) * 0.26;
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.0);

    vec3 lit = albedo * (0.14 + wrapDiff * 0.68 + keyDiff * 0.25 + fillDiff);
    lit += vec3(0.98, 0.96, 0.92) * spec;
    // Subtle ivory rim on human left side, subtle volt kiss on right rim
    lit += vec3(0.831, 1.0, 0.247) * fresnel * 0.18;

    // Luminous fracture edge glow
    float edgeDist = threshold - fractureField;
    float edgeBand = 1.0 - smoothstep(0.0, 0.075, edgeDist);
    vec3 voltColor = vec3(0.831, 1.0, 0.247); // #D4FF3F
    lit = mix(lit, voltColor * 1.15, edgeBand * 0.92);

    gl_FragColor = vec4(lit, 1.0);
  }
`;

const PARTICLE_VERTEX_SHADER = /* glsl */ `
  attribute vec3 aNormal;
  attribute vec3 aRandom;
  attribute float aFracture;

  uniform float uTime;
  uniform float uDissolve;
  uniform float uPixelRatio;

  varying float vMixVolt;
  varying float vAlpha;

  void main() {
    float threshold = mix(0.28, -0.82, uDissolve);
    float activeAmount = clamp((aFracture - (threshold - 0.18)) * 1.45, 0.0, 1.0);

    // Drift outward along normal + curl-like vertical shimmer
    float drift = activeAmount * (0.14 + aRandom.x * 0.72 + uDissolve * 0.55);
    vec3 displaced = position + aNormal * drift;
    displaced.x += activeAmount * (0.16 + aRandom.y * 0.45) + sin(uTime * 0.8 + aRandom.z * 6.28) * 0.045 * activeAmount;
    displaced.y += sin(uTime * 0.75 + aRandom.x * 6.28) * 0.06 * activeAmount + activeAmount * 0.12;
    displaced.z += cos(uTime * 0.65 + aRandom.y * 6.28) * 0.05 * activeAmount;

    vec4 mvPosition = modelViewMatrix * vec4(displaced, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float size = (10.5 + aRandom.z * 14.0) * uPixelRatio * (0.55 + activeAmount * 0.75);
    gl_PointSize = clamp(size / max(-mvPosition.z, 1.0), 1.5, 9.0);

    vMixVolt = step(0.45, aRandom.x);
    vAlpha = smoothstep(0.02, 0.28, activeAmount) * (0.45 + aRandom.y * 0.5);
  }
`;

const PARTICLE_FRAGMENT_SHADER = /* glsl */ `
  varying float vMixVolt;
  varying float vAlpha;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;

    float soft = smoothstep(0.5, 0.08, d);
    vec3 ivory = vec3(0.953, 0.937, 0.902);
    vec3 volt = vec3(0.831, 1.0, 0.247);
    vec3 color = mix(ivory, volt, vMixVolt);

    gl_FragColor = vec4(color, soft * vAlpha);
  }
`;

function BustAssembly({
  heroProgressRef,
  pointerRef,
}: HeroBustSceneProps) {
  const groupRef = useRef<THREE.Group | null>(null);
  const marbleMatRef = useRef<THREE.ShaderMaterial | null>(null);
  const particleMatRef = useRef<THREE.ShaderMaterial | null>(null);

  const { bustGeo, wireframeGeo, particleGeo, marbleUniforms, particleUniforms } =
    useMemo(() => {
      const bust = createSculpturalBustGeometry(104);
      const wireframe = createSculpturalBustGeometry(24);
      const particles = createBustParticleGeometry(bust, 2200);

      return {
        bustGeo: bust,
        wireframeGeo: wireframe,
        particleGeo: particles,
        marbleUniforms: {
          uDissolve: { value: 0.22 },
          uTime: { value: 0 },
        },
        particleUniforms: {
          uTime: { value: 0 },
          uDissolve: { value: 0.22 },
          uPixelRatio: {
            value:
              typeof window !== "undefined"
                ? Math.min(window.devicePixelRatio || 1, 2)
                : 1,
          },
        },
      };
    }, []);

  useEffect(() => {
    return () => {
      bustGeo.dispose();
      wireframeGeo.dispose();
      particleGeo.dispose();
    };
  }, [bustGeo, wireframeGeo, particleGeo]);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    const scrollP = heroProgressRef.current;
    const pointer = pointerRef.current;

    const dissolve = THREE.MathUtils.clamp(0.22 + scrollP * 0.72, 0.18, 0.95);
    if (marbleMatRef.current) {
      marbleMatRef.current.uniforms.uTime.value = t;
      marbleMatRef.current.uniforms.uDissolve.value = dissolve;
    }
    if (particleMatRef.current) {
      particleMatRef.current.uniforms.uTime.value = t;
      particleMatRef.current.uniforms.uDissolve.value = dissolve;
    }

    if (groupRef.current) {
      const targetRotY = -0.22 + pointer.x * 0.26 + scrollP * 0.95;
      const targetRotX = pointer.y * 0.14 - scrollP * 0.12;
      const targetPosX = scrollP * 0.65;
      const targetPosY = Math.sin(t * 0.65) * 0.045 - scrollP * 0.18;

      const lerpFactor = 1 - Math.exp(-delta * 5.5);
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        targetRotY,
        lerpFactor
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        targetRotX,
        lerpFactor
      );
      groupRef.current.position.x = THREE.MathUtils.lerp(
        groupRef.current.position.x,
        targetPosX,
        lerpFactor
      );
      groupRef.current.position.y = THREE.MathUtils.lerp(
        groupRef.current.position.y,
        targetPosY,
        lerpFactor
      );
    }
  });

  return (
    <group ref={groupRef} scale={1.12} position={[0, -0.04, 0]}>
      {/* Sculpted Carrara Marble Shell with GLSL Fracture Seam */}
      <mesh geometry={bustGeo}>
        <shaderMaterial
          ref={marbleMatRef}
          vertexShader={MARBLE_VERTEX_SHADER}
          fragmentShader={MARBLE_FRAGMENT_SHADER}
          uniforms={marbleUniforms}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Inner Geodesic / Sculpted Wireframe Lattice revealed through cracks */}
      <mesh geometry={wireframeGeo} scale={0.965}>
        <meshBasicMaterial
          color="#D4FF3F"
          wireframe
          transparent
          opacity={0.34}
        />
      </mesh>
      <mesh geometry={wireframeGeo} scale={0.92}>
        <meshBasicMaterial
          color="#F3EFE6"
          wireframe
          transparent
          opacity={0.1}
        />
      </mesh>

      {/* Subtle architectural orbital lattice ring */}
      <mesh rotation={[Math.PI * 0.36, 0.35, 0.15]}>
        <torusGeometry args={[1.45, 0.004, 8, 96]} />
        <meshBasicMaterial color="#D4FF3F" transparent opacity={0.28} />
      </mesh>
      <mesh rotation={[Math.PI * 0.58, -0.45, 0]}>
        <torusGeometry args={[1.64, 0.003, 8, 96]} />
        <meshBasicMaterial color="#F3EFE6" transparent opacity={0.14} />
      </mesh>

      {/* Dissolving GPU Particle Halo */}
      <points geometry={particleGeo}>
        <shaderMaterial
          ref={particleMatRef}
          vertexShader={PARTICLE_VERTEX_SHADER}
          fragmentShader={PARTICLE_FRAGMENT_SHADER}
          uniforms={particleUniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
}

export default function HeroBustScene({
  heroProgressRef,
  pointerRef,
}: HeroBustSceneProps) {
  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ position: [0, 0.15, 4.15], fov: 38 }}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.0;
        gl.domElement.setAttribute("role", "img");
        gl.domElement.setAttribute(
          "aria-label",
          "Interactive 3D marble bust partially dissolving into a luminous wireframe lattice and particles"
        );
      }}
      className="h-full w-full"
    >
      <BustAssembly heroProgressRef={heroProgressRef} pointerRef={pointerRef} />
    </Canvas>
  );
}
