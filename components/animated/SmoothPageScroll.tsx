// Initializes Lenis smooth scrolling after the page becomes idle.
// Owns the Lenis instance lifecycle for public pages.
// Does not render markup or handle reduced-motion preferences beyond Lenis setup.
"use client";
import { useEffect } from "react";

export default function SmoothPageScroll() {
  useEffect(() => {
    let cancelled = false;
    let destroy: (() => void) | undefined;
    let rafId: number | null = null;
    let idleId: number | undefined;
    let timeoutId: ReturnType<typeof setTimeout> | undefined;

    const initLenis = () => {
      if (cancelled) return;
      void import("lenis").then(({ default: Lenis }) => {
        if (cancelled) return;
        const prefersReduced =
          window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

        const lenis = new Lenis({
          smoothWheel: true,
          lerp: prefersReduced ? 1 : 0.08,
        });
        destroy = () => lenis.destroy();

        const raf = (time: number) => {
          lenis.raf(time);
          rafId = requestAnimationFrame(raf);
        };
        rafId = requestAnimationFrame(raf);
      });
    };

    if ("requestIdleCallback" in window) {
      idleId = window.requestIdleCallback(initLenis, { timeout: 2000 });
    } else {
      timeoutId = setTimeout(initLenis, 200);
    }

    return () => {
      cancelled = true;
      if (idleId !== undefined) window.cancelIdleCallback?.(idleId);
      if (timeoutId !== undefined) clearTimeout(timeoutId);
      if (rafId !== null) cancelAnimationFrame(rafId);
      destroy?.();
    };
  }, []);

  return null;
}
