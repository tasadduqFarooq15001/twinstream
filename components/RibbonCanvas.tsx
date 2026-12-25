"use client";
import { useEffect, useRef, useState } from "react";
import { createRibbons, type PoseName } from "@/lib/ribbons";
import { gsap, reducedMotion } from "./motion";

type Props = { scene: "hero" | "closing" } | { scene: "page"; pose: PoseName };

/** Ribbons for the hero (arch, flow, one per service), the closing logo, and calm page headers. */
export function RibbonCanvas(props: Props) {
  const { scene } = props;
  const pose = props.scene === "page" ? props.pose : "arch";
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
    const lines = [...section.querySelectorAll<HTMLElement>("[data-row]")];

    const measure = () => {
      ribbons.resize(scene === "closing" ? window.innerWidth < 700 : canvas.clientWidth < 1.1 * canvas.clientHeight || window.innerWidth < 900);
      const c = canvas.getBoundingClientRect();
      if (mark) {
        const m = mark.getBoundingClientRect(), scale = m.width / 460;
        ribbons.logoBox({ x: m.left - c.left - 280 * scale, y: m.top - c.top - 282 * scale, scale });
      }
      if (lines.length === 3) {
        const widest = Math.max(...lines.map((l) => { const b = l.getBoundingClientRect(); return document.documentElement.dir === "rtl" ? c.right - b.left : b.right - c.left; }));
        ribbons.rowsAt(lines.map((l) => { const b = l.getBoundingClientRect(); return b.top + b.height / 2 - c.top; }), Math.min(0.72, (widest + (c.width < 700 ? 20 : 56)) / c.width));
      }
    };
    const render = (time: number) => {
      const p = state.p;
      if (scene === "page") ribbons.pose(pose, pose, 0);
      else if (scene === "closing") ribbons.pose("gather", "logo", p);
      else if (p < 0.42) ribbons.pose("arch", "flow", p / 0.42);
      else ribbons.pose("flow", "rows", Math.min(1, (p - 0.42) / 0.43));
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
      if (scene !== "closing") {
        const waiting = getComputedStyle(document.querySelector(".loader")!).display !== "none" && performance.now() < 2500;
        gsap.to(state, { show: 1, duration: scene === "hero" ? 1.5 : 1.2, delay: waiting ? 1.05 : 0.05, ease: "power2.inOut" });
      }
      if (scene === "page" || (scene === "hero" && window.innerHeight < 500)) return; // landscape phones: no pinning
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger:
          scene === "hero"
            ? { trigger: section, start: "top top", end: "bottom bottom", scrub: 0.4 }
            : { trigger: section, start: "top 80%", end: "top 6%", scrub: 0.4 },
      });
      tl.to(state, { p: 1, duration: 1 }, 0);
      if (scene === "hero") {
        tl.fromTo(".h-one .line > span", { yPercent: 0 }, { yPercent: -130, duration: 0.12, stagger: 0.025, ease: "power2.in" }, 0.26)
          .fromTo(".hero-more", { opacity: 1 }, { opacity: 0, duration: 0.1 }, 0.26)
          .set(".hero-more", { visibility: "hidden" }, 0.37)
          .fromTo(".h-two .line > span", { y: 0, yPercent: 130 }, { y: 0, yPercent: 0, duration: 0.13, ease: "power2.out" }, 0.48)
          .fromTo("[data-row] > span", { y: 0, yPercent: 115 }, { y: 0, yPercent: 0, duration: 0.14, stagger: 0.05, ease: "power2.out" }, 0.56);
      } else {
        tl.fromTo("[data-logo-target]", { opacity: 0 }, { opacity: 1, duration: 0.05 }, 0.95)
          .fromTo(canvas, { opacity: 1 }, { opacity: 0, duration: 0.03 }, 0.99)
          .fromTo(".closing-name > *", { yPercent: 115 }, { yPercent: 0, duration: 0.3, ease: "power2.out" }, 0.7);
      }
    }, section);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      ctx.revert();
      ribbons.destroy();
    };
  }, [scene, pose]);

  // eslint-disable-next-line @next/next/no-img-element
  if (failed) return scene === "closing" ? null : <img className="ribbon-canvas ribbon-fallback" src="/media/ribbons.webp" alt="" />;
  return <canvas ref={ref} className="ribbon-canvas" aria-hidden="true" />;
}
