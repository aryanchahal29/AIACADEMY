"use client";

import { useSyncExternalStore } from "react";

let cachedWebGL: boolean | null = null;

export function hasWebGLSupport(): boolean {
  if (cachedWebGL !== null) return cachedWebGL;
  if (typeof document === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    cachedWebGL = Boolean(
      canvas.getContext("webgl2") || canvas.getContext("webgl")
    );
  } catch {
    cachedWebGL = false;
  }
  return cachedWebGL;
}

function subscribeCapability(cb: () => void) {
  const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
  mql.addEventListener("change", cb);
  window.addEventListener("resize", cb);
  return () => {
    mql.removeEventListener("change", cb);
    window.removeEventListener("resize", cb);
  };
}

function getCanRender3DSnapshot(): boolean {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isMobile = window.innerWidth < 768;
  const lowCores =
    typeof navigator.hardwareConcurrency === "number" &&
    navigator.hardwareConcurrency <= 2;
  return !reduced && !isMobile && !lowCores && hasWebGLSupport();
}

function getServerSnapshot(): boolean {
  return false;
}

export function useCanRender3D(): boolean {
  return useSyncExternalStore(
    subscribeCapability,
    getCanRender3DSnapshot,
    getServerSnapshot
  );
}
