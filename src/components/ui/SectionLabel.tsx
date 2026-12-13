"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

interface SectionLabelProps {
  index: string;
  label: string;
}

/** Numbered section eyebrow with a rule that draws in on scroll. */
export default function SectionLabel({ index, label }: SectionLabelProps) {
  const root = useRef<HTMLDivElement>(null);
  const rule = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const tl = gsap.timeline({
        scrollTrigger: { trigger: root.current, start: "top 90%", once: true },
      });
      tl.from(root.current, { opacity: 0, y: 14, duration: 0.8, ease: "expo.out" }).from(
        rule.current,
        { scaleX: 0, duration: 1.4, ease: "expo.out" },
        0,
      );
    },
    { scope: root },
  );

  return (
    <div
      ref={root}
      className="flex items-center gap-4 font-mono text-[11px] uppercase tracking-[0.25em] text-mute"
    >
      <span className="text-accent" dir="ltr">
        {index}
      </span>
      <span>{label}</span>
      <span ref={rule} className="h-px w-24 origin-[inline-start] bg-line md:w-40" />
    </div>
  );
}
