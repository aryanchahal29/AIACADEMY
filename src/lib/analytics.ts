"use client";

export type TrackEventName =
  | "cta_click"
  | "quiz_complete"
  | "enrollment_start"
  | "enrollment_submit"
  | "intro_video_open"
  | "persona_cta_click"
  | "approach_courses_click"
  | "approach_quiz_click"
  | "approach_whatsapp_click";

export type TrackPayload = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    gtag?: (command: string, eventName: string, params?: TrackPayload) => void;
    plausible?: (eventName: string, options?: { props?: TrackPayload }) => void;
    dataLayer?: Array<Record<string, unknown>>;
  }
}

/**
 * Lightweight analytics hook.
 * Automatically forwards events to GA4 (gtag), Plausible, GTM (dataLayer),
 * and a `youvo:track` CustomEvent on window so you can plug in any provider.
 */
export function trackEvent(name: TrackEventName, props: TrackPayload = {}) {
  if (typeof window === "undefined") return;

  try {
    if (typeof window.gtag === "function") {
      window.gtag("event", name, props);
    }
    if (typeof window.plausible === "function") {
      window.plausible(name, { props });
    }
    if (Array.isArray(window.dataLayer)) {
      window.dataLayer.push({ event: name, ...props });
    }
    window.dispatchEvent(
      new CustomEvent("youvo:track", { detail: { name, props } })
    );
  } catch {
    // Never let telemetry throw in UI interactions
  }
}
