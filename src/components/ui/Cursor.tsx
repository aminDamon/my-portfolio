"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";

/**
 * Custom cursor (fine pointers only). Elements opt in with:
 *   data-cursor="hover"  → grows the dot
 *   data-cursor="text:View" → grows and shows a label
 */
export default function Cursor() {
  const tracker = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = tracker.current;
    const circle = dot.current;
    if (!el || !circle || !window.matchMedia("(pointer: fine)").matches) return;

    document.documentElement.classList.add("has-cursor");
    const x = gsap.quickTo(el, "x", { duration: 0.35, ease: "power3" });
    const y = gsap.quickTo(el, "y", { duration: 0.35, ease: "power3" });
    gsap.set(el, { xPercent: -50, yPercent: -50, opacity: 0 });

    const onMove = (e: PointerEvent) => {
      x(e.clientX);
      y(e.clientY);
      gsap.to(el, { opacity: 1, duration: 0.3, overwrite: "auto" });
    };

    const onOver = (e: Event) => {
      const target = (e.target as HTMLElement | null)?.closest<HTMLElement>("[data-cursor]");
      const spec = target?.dataset.cursor;
      if (label.current) label.current.textContent = spec?.startsWith("text:") ? spec.slice(5) : "";
      gsap.to(circle, { scale: spec ? 3 : 1, duration: 0.45, ease: "expo.out", overwrite: "auto" });
    };

    const onLeave = () => gsap.to(el, { opacity: 0, duration: 0.3 });

    window.addEventListener("pointermove", onMove);
    document.addEventListener("pointerover", onOver);
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      document.documentElement.classList.remove("has-cursor");
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerover", onOver);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div
      ref={tracker}
      aria-hidden
      className="pointer-events-none fixed left-0 top-0 z-[95] grid size-3 place-items-center opacity-0 mix-blend-difference"
    >
      <div ref={dot} className="absolute inset-0 rounded-full bg-bone" />
      <span
        ref={label}
        className="absolute w-max whitespace-nowrap rounded-full bg-bone px-4 py-3 font-mono text-[11px] font-medium uppercase leading-4 tracking-wider text-ink empty:hidden"
      />
    </div>
  );
}
