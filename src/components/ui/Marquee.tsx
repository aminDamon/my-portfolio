"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/utils";

interface MarqueeProps {
  items: string[];
  reverse?: boolean;
  outline?: boolean;
  className?: string;
}

/** Endless ticker that leans into the scroll direction based on velocity. */
export default function Marquee({ items, reverse, outline, className }: MarqueeProps) {
  const lean = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const skew = gsap.quickTo(lean.current, "skewX", { duration: 0.6, ease: "power3" });
      ScrollTrigger.create({
        onUpdate: (self) => skew(gsap.utils.clamp(-9, 9, self.getVelocity() / -260)),
      });
    },
    { scope: lean },
  );

  return (
    <div className={cn("overflow-hidden", className)} aria-hidden>
      <div ref={lean}>
        <div className="marquee-track" data-reverse={reverse}>
          {/* Two identical halves so translateX(-50%) loops seamlessly. */}
          {[0, 1].map((half) => (
            <div key={half} className="flex shrink-0 items-center">
              {items.map((item, i) => (
                <span
                  key={`${half}-${i}`}
                  className={cn(
                    "flex items-center gap-[clamp(1.5rem,4vw,4rem)] pe-[clamp(1.5rem,4vw,4rem)] font-display text-[clamp(3rem,9vw,8rem)] leading-[1.15] whitespace-nowrap",
                    outline && "text-outline",
                  )}
                >
                  {item}
                  <span className="text-[0.4em] text-accent not-italic">✦</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
