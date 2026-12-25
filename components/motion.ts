"use client";
import { useEffect, type RefObject } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
  // the mobile address bar must not re-measure pinned scenes
  ScrollTrigger.config({ ignoreMobileResize: true });
}

export const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Runs a scroll scene, skips it for reduced motion, and cleans up. */
export function useScene<T extends HTMLElement>(ref: RefObject<T | null>, build: (el: T) => void | (() => void)) {
  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion()) return;
    let done: void | (() => void);
    const ctx = gsap.context(() => {
      done = build(el);
    }, el);
    return () => {
      done?.();
      ctx.revert();
    };
    // scenes are built once per mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

export { gsap, ScrollTrigger };
