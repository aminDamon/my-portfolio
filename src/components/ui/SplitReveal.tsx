"use client";

import { useRef } from "react";
import { gsap, SplitText, useGSAP } from "@/lib/gsap";
import { whenReady } from "@/lib/ready";

interface SplitRevealProps {
  text: string;
  as?: "h1" | "h2" | "h3" | "p" | "span" | "div";
  mode?: "chars" | "words" | "lines";
  /** "ready" waits for the preloader; "scroll" plays when scrolled into view. */
  wait?: "ready" | "scroll";
  stagger?: number;
  delay?: number;
  className?: string;
}

/** Masked, staggered text reveal built on GSAP SplitText. */
export default function SplitReveal({
  text,
  as = "div",
  mode = "lines",
  wait = "scroll",
  stagger,
  delay = 0,
  className,
}: SplitRevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    (_, contextSafe) => {
      const el = ref.current;
      if (!el || !contextSafe) return;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      let cancelled = false;

      const build = contextSafe(() => {
        if (cancelled) return;
        if (reduce) {
          gsap.set(el, { visibility: "visible" });
          return;
        }
        const unit = mode;
        const type = unit === "chars" ? "chars,lines" : unit === "words" ? "words,lines" : "lines";
        const gap = stagger ?? (unit === "chars" ? 0.035 : unit === "words" ? 0.07 : 0.12);

        SplitText.create(el, {
          type,
          mask: "lines",
          autoSplit: true,
          aria: "auto",
          onSplit(self) {
            gsap.set(el, { visibility: "visible" });
            const targets =
              unit === "chars" ? self.chars : unit === "words" ? self.words : self.lines;
            return gsap.from(targets, {
              yPercent: 115,
              duration: 1.3,
              ease: "expo.out",
              stagger: gap,
              delay,
              scrollTrigger:
                wait === "scroll" ? { trigger: el, start: "top 88%", once: true } : undefined,
            });
          },
        });
      });

      (async () => {
        await document.fonts.ready;
        if (wait === "ready") await whenReady();
        build();
      })();

      return () => {
        cancelled = true;
      };
    },
    { scope: ref, dependencies: [text, mode, wait] },
  );

  // Typed as "div" only to satisfy the ref type; the real tag is chosen by `as`.
  const Tag = as as "div";

  return <Tag ref={ref} className={className} data-split="">{text}</Tag>;
}
