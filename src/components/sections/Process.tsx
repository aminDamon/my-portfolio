"use client";

import { useRef } from "react";
import type { Dictionary } from "@/content/types";
import { gsap, useGSAP } from "@/lib/gsap";
import SectionLabel from "@/components/ui/SectionLabel";
import SplitReveal from "@/components/ui/SplitReveal";

export default function Process({ dict }: { dict: Dictionary }) {
  const { process } = dict;
  const root = useRef<HTMLElement>(null);

  // Each card sinks back as the next one slides over it.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
        const cards = gsap.utils.toArray<HTMLElement>("[data-process-card]");
        cards.forEach((card, i) => {
          const next = cards[i + 1];
          if (!next) return;
          gsap.to(card, {
            scale: 0.92,
            opacity: 0.45,
            ease: "none",
            scrollTrigger: { trigger: next, start: "top 78%", end: "top 18%", scrub: true },
          });
        });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="process" className="gutter relative py-[clamp(6rem,14vw,12rem)]">
      <SectionLabel index="05" label={process.label} />
      <SplitReveal
        as="h2"
        text={process.title}
        mode="words"
        className="mt-10 max-w-4xl font-display text-[clamp(2.6rem,7vw,6.5rem)] leading-[1.1]"
      />

      <div className="mt-16 md:mt-24">
        {process.steps.map((step, i) => (
          <div
            key={step.title}
            data-process-card
            className="mb-6 origin-top rounded-[1.75rem] border border-line bg-ink-2 p-7 md:sticky md:mb-[10vh] md:min-h-[46vh] md:p-14"
            style={{ top: `calc(11vh + ${i * 18}px)` }}
          >
            <div className="grid h-full gap-8 md:grid-cols-12 md:gap-10">
              <span
                dir="ltr"
                className="text-outline font-display text-[clamp(5rem,13vw,11rem)] leading-none md:col-span-4"
              >
                0{i + 1}
              </span>
              <div className="flex flex-col justify-end md:col-span-8">
                <h3 className="font-display text-[clamp(2.2rem,5vw,4.2rem)] leading-[1.1]">{step.title}</h3>
                <p className="mt-5 max-w-xl text-lg leading-relaxed text-bone/70">{step.description}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
