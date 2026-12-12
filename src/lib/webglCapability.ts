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
  const reducedMql = window.matchMedia("(prefers-reduced-motion: reduce)");
  const touchMql = window.matchMedia("(hover: none) and (pointer: coarse)");
  reducedMql.addEventListener("change", cb);
  touchMql.addEventListener("change", cb);
  window.addEventListener("resize", cb);
  return () => {
    reducedMql.removeEventListener("change", cb);
    touchMql.removeEventListener("change", cb);
    window.removeEventListener("resize", cb);
  };
}

function getCanRender3DSnapshot(): boolean {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isMobileViewport = window.innerWidth < 768;
  const isTouchOnly = window.matchMedia(
    "(hover: none) and (pointer: coarse)"
  ).matches;
  const lowCores =
    typeof navigator.hardwareConcurrency === "number" &&
    navigator.hardwareConcurrency <= 2;

  const navWithMemory = navigator as Navigator & { deviceMemory?: number };
  const lowMemory =
    typeof navWithMemory.deviceMemory === "number" &&
    navWithMemory.deviceMemory <= 2;

  return (
    !reduced &&
    !isMobileViewport &&
    !isTouchOnly &&
    !lowCores &&
    !lowMemory &&
    hasWebGLSupport()
  );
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
