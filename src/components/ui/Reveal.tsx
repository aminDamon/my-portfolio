"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

interface RevealProps {
  children: React.ReactNode;
  as?: "div" | "p" | "li" | "span" | "section";
  y?: number;
  delay?: number;
  className?: string;
}

/** Fades and lifts its content in when scrolled into view. */
export default function Reveal({ children, as = "div", y = 40, delay = 0, className }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.from(ref.current, {
        opacity: 0,
        y,
        duration: 1.2,
        delay,
        ease: "expo.out",
        scrollTrigger: { trigger: ref.current, start: "top 90%", once: true },
      });
    },
    { scope: ref },
  );

  // Typed as "div" only to satisfy the ref type; the real tag is chosen by `as`.
  const Tag = as as "div";

  return <Tag ref={ref} className={className}>{children}</Tag>;
}
