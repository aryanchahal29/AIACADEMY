"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import type * as THREE from "three";
import { useCanRender3D } from "@/lib/webglCapability";
import type { CreatedWebGLAssets } from "./SharedCanvasPortal";

const SharedCanvasPortal = dynamic(() => import("./SharedCanvasPortal"), {
  ssr: false,
});

const SharedOrbitView = dynamic(
  () => import("./SharedCanvasPortal").then((mod) => mod.SharedOrbitView),
  { ssr: false }
);

export interface SharedAssets {
  envMap: THREE.Texture | null;
  marbleColorMap: THREE.DataTexture | null;
  marbleBumpMap: THREE.DataTexture | null;
  shadowTex: THREE.DataTexture | null;
}

const EMPTY_ASSETS: SharedAssets = {
  envMap: null,
  marbleColorMap: null,
  marbleBumpMap: null,
  shadowTex: null,
};

interface SharedWebGLContextValue {
  canRender3D: boolean;
  canvasReady: boolean;
  assets: SharedAssets;
  setViewActive: (id: string, active: boolean) => void;
  invalidateNow: () => void;
}

const SharedWebGLContext = createContext<SharedWebGLContextValue | null>(null);

export function useSharedWebGL() {
  const ctx = useContext(SharedWebGLContext);
  if (!ctx) {
    throw new Error("useSharedWebGL must be used inside SharedWebGLRoot");
  }
  return ctx;
}

function subscribeVisibility(cb: () => void) {
  document.addEventListener("visibilitychange", cb);
  return () => document.removeEventListener("visibilitychange", cb);
}

function getDocumentHidden() {
  return typeof document !== "undefined" ? document.hidden : false;
}

function getServerHidden() {
  return false;
}

export function SharedWebGLRoot({ children }: { children: React.ReactNode }) {
  const canRender3D = useCanRender3D();
  const [afterFirstPaint, setAfterFirstPaint] = useState(false);
  const tabHidden = useSyncExternalStore(
    subscribeVisibility,
    getDocumentHidden,
    getServerHidden
  );
  const [activeViewCount, setActiveViewCount] = useState(0);

  const isMountedRef = useRef(true);
  const activeViewsRef = useRef<Set<string>>(new Set());
  const invalidateFnRef = useRef<(() => void) | null>(null);
  const envMapDisposeRef = useRef<(() => void) | null>(null);
  const assetsRef = useRef<SharedAssets>(EMPTY_ASSETS);
  const [assetsState, setAssetsState] = useState<SharedAssets>(EMPTY_ASSETS);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const disposeSharedAssets = useCallback((clearState: boolean) => {
    const a = assetsRef.current;
    const hasResources = Boolean(
      envMapDisposeRef.current ||
        a.envMap ||
        a.marbleColorMap ||
        a.marbleBumpMap ||
        a.shadowTex
    );
    if (hasResources) {
      envMapDisposeRef.current?.();
      envMapDisposeRef.current = null;
      a.envMap?.dispose();
      a.marbleColorMap?.dispose();
      a.marbleBumpMap?.dispose();
      a.shadowTex?.dispose();
      assetsRef.current = EMPTY_ASSETS;
    }
    if (clearState && isMountedRef.current) {
      setAssetsState(EMPTY_ASSETS);
    }
  }, []);

  // Lazy-load shared WebGL canvas strictly after actual first paint
  useEffect(() => {
    if (!canRender3D) return;
    let cancelled = false;
    let raf1 = 0;
    let raf2 = 0;
    let idleId: number | null = null;
    let timerId: number | null = null;

    const win = window as Window & {
      requestIdleCallback?: (
        cb: () => void,
        opts?: { timeout: number }
      ) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    const mount = () => {
      if (!cancelled) setAfterFirstPaint(true);
    };

    raf1 = window.requestAnimationFrame(() => {
      if (cancelled) return;
      if (typeof win.requestIdleCallback === "function") {
        idleId = win.requestIdleCallback(mount, { timeout: 160 });
      } else {
        raf2 = window.requestAnimationFrame(() => {
          if (cancelled) return;
          timerId = window.setTimeout(mount, 50);
        });
      }
    });

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
      if (idleId !== null) {
        win.cancelIdleCallback?.(idleId);
      }
      if (timerId !== null) {
        window.clearTimeout(timerId);
      }
      if (isMountedRef.current) {
        setAfterFirstPaint(false);
      }
    };
  }, [canRender3D]);

  const canvasReady = canRender3D && afterFirstPaint;

  // Dispose & clear assets whenever canvasReady becomes false or on unmount
  useEffect(() => {
    if (!canvasReady) return;
    return () => {
      disposeSharedAssets(true);
    };
  }, [canvasReady, disposeSharedAssets]);

  useEffect(() => {
    return () => {
      disposeSharedAssets(false);
    };
  }, [disposeSharedAssets]);

  const setViewActive = useCallback((id: string, active: boolean) => {
    const set = activeViewsRef.current;
    const had = set.has(id);
    if (active && !had) {
      set.add(id);
      setActiveViewCount(set.size);
    } else if (!active && had) {
      set.delete(id);
      setActiveViewCount(set.size);
    }
  }, []);

  const invalidateNow = useCallback(() => {
    invalidateFnRef.current?.();
  }, []);

  const handleRegisterInvalidate = useCallback((fn: () => void) => {
    invalidateFnRef.current = fn;
  }, []);

  const handleAssetsCreated = useCallback(
    (created: CreatedWebGLAssets) => {
      disposeSharedAssets(false);

      envMapDisposeRef.current = created.envMapDispose;
      const nextAssets: SharedAssets = {
        envMap: created.envMap,
        marbleColorMap: created.marbleColorMap,
        marbleBumpMap: created.marbleBumpMap,
        shadowTex: created.shadowTex,
      };
      assetsRef.current = nextAssets;
      if (isMountedRef.current) {
        setAssetsState(nextAssets);
      }
    },
    [disposeSharedAssets]
  );

  const handlePortalDispose = useCallback(() => {
    invalidateFnRef.current = null;
    disposeSharedAssets(true);
  }, [disposeSharedAssets]);

  const hasVisibleView = activeViewCount > 0;
  const exposedAssets = canvasReady ? assetsState : EMPTY_ASSETS;

  const value = useMemo<SharedWebGLContextValue>(
    () => ({
      canRender3D,
      canvasReady,
      assets: exposedAssets,
      setViewActive,
      invalidateNow,
    }),
    [canRender3D, canvasReady, exposedAssets, setViewActive, invalidateNow]
  );

  return (
    <SharedWebGLContext.Provider value={value}>
      {children}

      {canvasReady && (
        <SharedCanvasPortal
          active={hasVisibleView && !tabHidden}
          onRegisterInvalidate={handleRegisterInvalidate}
          onAssetsCreated={handleAssetsCreated}
          onPortalDispose={handlePortalDispose}
        />
      )}
    </SharedWebGLContext.Provider>
  );
}

interface OrbitViewSlotProps {
  id: string;
  className?: string;
  baseCameraZ?: number;
  cameraType?: "perspective" | "orthographic";
  ariaLabel: string;
  fallbackSrc: string;
  fallbackWidth?: number;
  fallbackHeight?: number;
  fallbackClassName?: string;
  fallbackSizes?: string;
  priorityFallback?: boolean;
  forceFallback?: boolean;
  children: (ctx: { isOnScreen: boolean }) => React.ReactNode;
}

/**
 * Reusable DOM slot that renders a drei <View> inside the single shared WebGL <Canvas>
 * when capable, or a clean static PNG fallback on mobile, low-power, or reduced-motion.
 */
export function OrbitViewSlot({
  id,
  className = "relative h-full w-full",
  baseCameraZ = 6.2,
  cameraType = "perspective",
  ariaLabel,
  fallbackSrc,
  fallbackWidth = 840,
  fallbackHeight = 840,
  fallbackClassName = "h-auto max-h-full w-full object-contain",
  fallbackSizes = "(max-width: 767px) 320px, 440px",
  priorityFallback = false,
  forceFallback = false,
  children,
}: OrbitViewSlotProps) {
  const { canRender3D, canvasReady, assets, setViewActive, invalidateNow } =
    useSharedWebGL();
  const slotRef = useRef<HTMLDivElement | null>(null);
  const [isOnScreen, setIsOnScreen] = useState(false);

  const assetsReady = Boolean(
    assets.envMap &&
      assets.marbleColorMap &&
      assets.marbleBumpMap &&
      assets.shadowTex
  );
  const showLiveView = !forceFallback && canRender3D && canvasReady && assetsReady;

  useEffect(() => {
    if (!showLiveView) {
      setViewActive(id, false);
      return;
    }

    const el = slotRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      const raf = window.requestAnimationFrame(() => {
        setIsOnScreen(true);
        setViewActive(id, true);
        invalidateNow();
      });
      return () => {
        window.cancelAnimationFrame(raf);
        setViewActive(id, false);
      };
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        const visible = entry.isIntersecting;
        setIsOnScreen(visible);
        setViewActive(id, visible);
        invalidateNow();
      },
      { rootMargin: "140px" }
    );
    io.observe(el);

    return () => {
      io.disconnect();
      setViewActive(id, false);
    };
  }, [showLiveView, id, invalidateNow, setViewActive]);

  const viewVisible = showLiveView && isOnScreen;

  return (
    <div ref={slotRef} className={className}>
      <span className="sr-only">{ariaLabel}</span>

      {showLiveView ? (
        <SharedOrbitView
          isOnScreen={viewVisible}
          baseCameraZ={baseCameraZ}
          cameraType={cameraType}
        >
          {children({ isOnScreen: viewVisible })}
        </SharedOrbitView>
      ) : (
        <div
          aria-hidden="true"
          className="flex h-full w-full items-center justify-center"
        >
          <Image
            src={fallbackSrc}
            alt=""
            width={fallbackWidth}
            height={fallbackHeight}
            priority={priorityFallback}
            sizes={fallbackSizes}
            className={fallbackClassName}
          />
        </div>
      )}
    </div>
  );
}
