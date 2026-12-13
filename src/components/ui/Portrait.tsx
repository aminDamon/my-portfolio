"use client";

import { useRef } from "react";
import Image from "next/image";
import { gsap, useGSAP } from "@/lib/gsap";

interface PortraitProps {
  /** Path under /public. Without it a monogram placeholder is shown. */
  photo?: string;
  alt: string;
}

/** Portrait frame: clip-path reveal on entry, inner parallax while scrolling. */
export default function Portrait({ photo, alt }: PortraitProps) {
  const frame = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.from(frame.current, {
        clipPath: "inset(100% 0% 0% 0%)",
        duration: 1.6,
        ease: "expo.inOut",
        scrollTrigger: { trigger: frame.current, start: "top 85%", once: true },
      });
      gsap.fromTo(
        inner.current,
        { yPercent: -8, scale: 1.18 },
        {
          yPercent: 8,
          scale: 1.18,
          ease: "none",
          scrollTrigger: { trigger: frame.current, start: "top bottom", end: "bottom top", scrub: true },
        },
      );
    },
    { scope: frame },
  );

  return (
    <div
      ref={frame}
      className="relative aspect-[4/5] w-full overflow-hidden rounded-[1.75rem] border border-line bg-ink-2"
      style={{ clipPath: "inset(0% 0% 0% 0%)" }}
    >
      <div ref={inner} className="absolute inset-0">
        {photo ? (
          <Image src={photo} alt={alt} fill sizes="(min-width: 1024px) 33vw, 100vw" className="object-cover" priority={false} />
        ) : (
          <div
            aria-hidden
            className="flex size-full items-center justify-center bg-[radial-gradient(circle_at_30%_20%,rgb(255_90_31/0.28),transparent_60%),radial-gradient(circle_at_80%_90%,rgb(239_236_230/0.08),transparent_55%)]"
          >
            <span className="text-outline select-none font-display text-[clamp(8rem,22vw,16rem)] leading-none">
              AH
            </span>
          </div>
        )}
      </div>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,transparent_60%,rgb(8_8_10/0.55))]"
      />
    </div>
  );
}
