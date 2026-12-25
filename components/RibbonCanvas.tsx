"use client";
import { useEffect, useRef, useState } from "react";
import { createRibbons } from "@/lib/ribbons";
import { gsap, reducedMotion } from "./motion";

/** Ribbons for the hero (arch, flow, apart) and the closing section (flow, logo). */
export function RibbonCanvas({ scene }: { scene: "hero" | "closing" }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const canvas = ref.current!;
    const section = canvas.closest<HTMLElement>("[data-scene]")!;
    const ribbons = createRibbons(canvas);
    if (!ribbons) {
      setFailed(true);
      return;
    }
    const still = reducedMotion();
    const state = { p: still && scene === "closing" ? 1 : 0, show: still || scene === "closing" ? 1 : 0 };
    const mark = section.querySelector<SVGElement>("[data-logo-target]");

    const measure = () => {
      ribbons.resize();
      if (mark) {
        const c = canvas.getBoundingClientRect(), m = mark.getBoundingClientRect(), scale = m.width / 460;
        ribbons.logoBox({ x: m.left - c.left - 280 * scale, y: m.top - c.top - 282 * scale, scale });
      }
    };
    const render = (time: number) => {
      const p = state.p;
      if (scene === "closing") ribbons.pose("flow", "logo", p);
      else if (p < 0.6) ribbons.pose("arch", "flow", p / 0.6);
      else ribbons.pose("flow", "apart", (p - 0.6) / 0.4);
      ribbons.draw(time, state.show);
    };
    measure();

    let raf = 0;
    const loop = (ms: number) => {
      render(ms / 1000);
      raf = requestAnimationFrame(loop);
    };
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e.isIntersecting && !still) raf = requestAnimationFrame(loop);
    });
    const ro = new ResizeObserver(() => {
      measure();
      render(performance.now() / 1000);
    });
    io.observe(canvas);
    ro.observe(canvas);

    const ctx = gsap.context(() => {
      if (still) return;
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger:
          scene === "hero"
            ? { trigger: section, start: "top top", end: "bottom bottom", scrub: 0.4 }
            : { trigger: section, start: "top 80%", end: "top 4%", scrub: 0.4 },
      });
      tl.to(state, { p: 1, duration: 1 }, 0);
      if (scene === "hero") {
        tl.fromTo(".h-one .line > span", { yPercent: 0 }, { yPercent: -130, duration: 0.14, stagger: 0.04, ease: "power2.in" }, 0.22);
        tl.fromTo(".h-two .line > span", { y: 0, yPercent: 130 }, { y: 0, yPercent: 0, duration: 0.16, stagger: 0.05, ease: "power2.out" }, 0.38);
        const waiting = !document.documentElement.classList.contains("seen");
        gsap.to(state, { show: 1, duration: 1.5, delay: waiting ? 1.05 : 0.1, ease: "power2.inOut" });
      } else {
        tl.fromTo("[data-logo-target]", { opacity: 0 }, { opacity: 1, duration: 0.05 }, 0.95);
        tl.fromTo(canvas, { opacity: 1 }, { opacity: 0, duration: 0.03 }, 0.99);
        tl.fromTo(".closing-name > *", { yPercent: 115 }, { yPercent: 0, duration: 0.3, ease: "power2.out" }, 0.7);
      }
    }, section);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      ctx.revert();
      ribbons.destroy();
    };
  }, [scene]);

  // eslint-disable-next-line @next/next/no-img-element
  if (failed) return scene === "hero" ? <img className="ribbon-canvas ribbon-fallback" src="/media/ribbons.webp" alt="" /> : null;
  return <canvas ref={ref} className="ribbon-canvas" aria-hidden="true" />;
}
