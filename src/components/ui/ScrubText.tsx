"use client";

import { useRef } from "react";
import { gsap, SplitText, useGSAP } from "@/lib/gsap";

interface ScrubTextProps {
  text: string;
  as?: "p" | "h2" | "div";
  className?: string;
}

/** Words light up one by one, scrubbed to scroll progress. */
export default function ScrubText({ text, as = "p", className }: ScrubTextProps) {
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
        SplitText.create(el, {
          type: "words",
          autoSplit: true,
          aria: "auto",
          onSplit(self) {
            gsap.set(el, { visibility: "visible" });
            return gsap.fromTo(
              self.words,
              { opacity: 0.12 },
              {
                opacity: 1,
                ease: "none",
                stagger: 0.12,
                scrollTrigger: { trigger: el, start: "top 78%", end: "bottom 45%", scrub: true },
              },
            );
          },
        });
      });

      document.fonts.ready.then(build);
      return () => {
        cancelled = true;
      };
    },
    { scope: ref, dependencies: [text] },
  );

  // Typed as "div" only to satisfy the ref type; the real tag is chosen by `as`.
  const Tag = as as "div";

  return <Tag ref={ref} className={className} data-split="">{text}</Tag>;
}
