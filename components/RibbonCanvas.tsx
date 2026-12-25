"use client";
import { useEffect, useRef, useState } from "react";
import { createRibbons, type PoseName } from "@/lib/ribbons";
import { gsap, reducedMotion } from "./motion";

type Props = { scene: "closing" } | { scene: "page"; pose: PoseName };

/** Ribbons for the closing logo and for calm page headers. The home story has its own. */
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

    const measure = () => {
      ribbons.resize(scene === "closing" ? window.innerWidth < 700 : canvas.clientWidth < 1.1 * canvas.clientHeight || window.innerWidth < 900);
      const c = canvas.getBoundingClientRect();
      if (mark) {
        const m = mark.getBoundingClientRect(), scale = m.width / 460;
        ribbons.logoBox({ x: m.left - c.left - 280 * scale, y: m.top - c.top - 282 * scale, scale });
      }
    };
    const render = (time: number) => {
      if (scene === "page") ribbons.pose(pose, pose, 0);
      else ribbons.pose("gather", "logo", state.p);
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
        gsap.to(state, { show: 1, duration: 1.2, delay: waiting ? 1.05 : 0.05, ease: "power2.inOut" });
      }
      if (scene === "page") return;
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: section, start: "top 80%", end: "top 6%", scrub: 0.4 },
      });
      tl.to(state, { p: 1, duration: 1 }, 0);
      tl.fromTo("[data-logo-target]", { opacity: 0 }, { opacity: 1, duration: 0.05 }, 0.95)
        .fromTo(canvas, { opacity: 1 }, { opacity: 0, duration: 0.03 }, 0.99)
        .fromTo(".closing-name > *", { yPercent: 115 }, { yPercent: 0, duration: 0.3, ease: "power2.out" }, 0.62)
        .fromTo(".closing .tagline", { opacity: 0 }, { opacity: 1, duration: 0.15 }, 0.85);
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
