"use client";

import React, { useCallback, useEffect } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrthographicCamera, PerspectiveCamera, View } from "@react-three/drei";
import * as THREE from "three";
import {
  createMarbleShadowTexture,
  createMarbleTextures,
  createSoftStudioEnvMap,
} from "./orbitMaterials";

export interface CreatedWebGLAssets {
  envMap: THREE.Texture;
  envMapDispose: () => void;
  marbleColorMap: THREE.DataTexture;
  marbleBumpMap: THREE.DataTexture;
  shadowTex: THREE.DataTexture;
}

export interface SharedCanvasPortalProps {
  active: boolean;
  onRegisterInvalidate: (fn: () => void) => void;
  onAssetsCreated: (assets: CreatedWebGLAssets) => void;
  onPortalDispose: () => void;
}

export interface SharedOrbitViewProps {
  isOnScreen: boolean;
  baseCameraZ: number;
  cameraType?: "perspective" | "orthographic";
  children: React.ReactNode;
}

/** Clears the entire shared canvas once at priority -1 before View ports scissor-render at priority 1 */
function ClearBeforeViews() {
  useFrame(({ gl }) => {
    gl.setScissorTest(false);
    gl.setClearColor(0x000000, 0);
    gl.clear(true, true, true);
  }, -1);
  return null;
}

/**
 * Drives frameloop="demand" strictly while at least one View is on screen and tab is visible.
 * Performs one final clear frame when all Views leave screen so no stale pixels linger.
 */
function DemandRenderDriver({
  active,
  onRegisterInvalidate,
}: {
  active: boolean;
  onRegisterInvalidate: (fn: () => void) => void;
}) {
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    onRegisterInvalidate(invalidate);
  }, [invalidate, onRegisterInvalidate]);

  useEffect(() => {
    if (!active) {
      // One clear pass when the last View scrolls offscreen or tab hides
      invalidate();
      return;
    }

    let rafId = 0;
    const loop = () => {
      invalidate();
      rafId = window.requestAnimationFrame(loop);
    };
    rafId = window.requestAnimationFrame(loop);

    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [active, invalidate]);

  return null;
}

export function SharedOrbitView({
  isOnScreen,
  baseCameraZ,
  cameraType = "perspective",
  children,
}: SharedOrbitViewProps) {
  return (
    <View
      visible={isOnScreen}
      frames={Infinity}
      style={{ pointerEvents: "none", touchAction: "auto" }}
      className="pointer-events-none h-full w-full [&_*]:!pointer-events-none"
    >
      {cameraType === "orthographic" ? (
        <OrthographicCamera
          makeDefault
          zoom={1}
          position={[0, 0, baseCameraZ]}
          near={0.1}
          far={Math.max(100, baseCameraZ * 3)}
        />
      ) : (
        <PerspectiveCamera
          makeDefault
          position={[0, 0, baseCameraZ]}
          fov={35}
          near={0.1}
          far={50}
        />
      )}
      {children}
    </View>
  );
}

export default function SharedCanvasPortal({
  active,
  onRegisterInvalidate,
  onAssetsCreated,
  onPortalDispose,
}: SharedCanvasPortalProps) {
  useEffect(() => {
    return () => {
      onPortalDispose();
    };
  }, [onPortalDispose]);

  const handleCreated = useCallback(
    ({ gl }: { gl: THREE.WebGLRenderer }) => {
      gl.toneMapping = THREE.ACESFilmicToneMapping;
      gl.toneMappingExposure = 1.05;
      gl.domElement.setAttribute("aria-hidden", "true");
      gl.domElement.style.pointerEvents = "none";
      gl.domElement.style.touchAction = "auto";

      const envResult = createSoftStudioEnvMap(gl);
      const { colorMap, bumpMap } = createMarbleTextures();
      const shadowTex = createMarbleShadowTexture();

      onAssetsCreated({
        envMap: envResult.texture,
        envMapDispose: envResult.dispose,
        marbleColorMap: colorMap,
        marbleBumpMap: bumpMap,
        shadowTex,
      });
    },
    [onAssetsCreated]
  );

  return (
    <div
      aria-hidden="true"
      style={{ pointerEvents: "none", touchAction: "auto" }}
      className="pointer-events-none fixed inset-0 z-[25] overflow-hidden [&_*]:!pointer-events-none"
    >
      <Canvas
        dpr={[1, 2]}
        frameloop="demand"
        style={{ pointerEvents: "none", touchAction: "auto" }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
        }}
        onCreated={handleCreated}
        className="pointer-events-none h-full w-full [&_*]:!pointer-events-none"
      >
        <ClearBeforeViews />
        <DemandRenderDriver
          active={active}
          onRegisterInvalidate={onRegisterInvalidate}
        />
        <View.Port />
      </Canvas>
    </div>
  );
}
