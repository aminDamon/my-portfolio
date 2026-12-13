"use client";

import { useRef } from "react";
import type { Dictionary } from "@/content/types";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import SectionLabel from "@/components/ui/SectionLabel";
import SplitReveal from "@/components/ui/SplitReveal";

/** Résumé timeline: a rule draws down the page and each role lights up as it's reached. */
export default function Experience({ dict }: { dict: Dictionary }) {
  const { experience } = dict;
  const list = useRef<HTMLOListElement>(null);
  const line = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      gsap.fromTo(
        line.current,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          scrollTrigger: { trigger: list.current, start: "top 65%", end: "bottom 65%", scrub: true },
        },
      );

      gsap.utils.toArray<HTMLElement>("[data-exp-item]").forEach((item) => {
        gsap.from(item.querySelectorAll("[data-exp-fade]"), {
          opacity: 0,
          y: 36,
          stagger: 0.1,
          duration: 1.2,
          ease: "expo.out",
          scrollTrigger: { trigger: item, start: "top 82%", once: true },
        });
        ScrollTrigger.create({
          trigger: item,
          start: "top 65%",
          toggleClass: { targets: item.querySelector("[data-dot]"), className: "is-on" },
        });
      });
    },
    { scope: list },
  );

  if (experience.items.length === 0) return null;

  return (
    <section id="experience" className="gutter relative py-[clamp(6rem,14vw,12rem)]">
      <SectionLabel index="04" label={experience.label} />
      <SplitReveal
        as="h2"
        text={experience.title}
        mode="words"
        className="mt-10 max-w-4xl font-display text-[clamp(2.6rem,7vw,6.5rem)] leading-[1.1]"
      />

      <ol ref={list} className="relative mt-16 md:mt-24">
        {/* Rule: faint track with an accent fill that follows scroll */}
        <span aria-hidden className="absolute inset-y-0 start-[7px] w-px bg-line md:start-[calc(25%-1px)]" />
        <span
          aria-hidden
          ref={line}
          className="absolute inset-y-0 start-[7px] w-px origin-top bg-accent md:start-[calc(25%-1px)]"
          style={{ transform: "scaleY(0)" }}
        />

        {experience.items.map((item) => (
          <li
            key={`${item.company}-${item.period}`}
            data-exp-item
            className="relative grid gap-3 pb-16 ps-9 last:pb-0 md:grid-cols-[25%_1fr] md:gap-0 md:pb-24 md:ps-0"
          >
            <span
              data-dot
              aria-hidden
              className="absolute start-0 top-2 size-[15px] rounded-full border border-line bg-ink transition-[background-color,border-color,box-shadow] duration-500 md:start-[calc(25%-8px)] [&.is-on]:border-accent [&.is-on]:bg-accent [&.is-on]:shadow-[0_0_0_6px_rgb(255_90_31/0.18)]"
            />

            <div data-exp-fade className="md:pe-10 md:pt-1.5 md:text-end">
              <p className="font-mono text-[12px] uppercase tracking-[0.2em] text-mute" dir="ltr">
                {item.period}
              </p>
              {item.current && (
                <span className="mt-2 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-accent">
                  <span className="size-1.5 rounded-full bg-accent" />
                  {experience.present}
                </span>
              )}
            </div>

            <div className="md:ps-14">
              <h3 data-exp-fade className="font-display text-[clamp(2rem,4.4vw,3.8rem)] leading-[1.1]">
                {item.company}
              </h3>
              <p data-exp-fade className="mt-3 font-mono text-[12px] uppercase tracking-[0.18em] text-accent">
                {item.role}
              </p>
              <p data-exp-fade className="mt-5 max-w-xl text-lg leading-relaxed text-bone/70">
                {item.description}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
