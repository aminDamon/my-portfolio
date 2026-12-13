"use client";

import { useRef } from "react";
import dynamic from "next/dynamic";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import type { Dictionary } from "@/content/types";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { scrollToTarget } from "@/lib/lenis";
import { whenReady } from "@/lib/ready";
import { sceneState } from "@/lib/scene-state";
import { cn } from "@/lib/utils";
import CanvasBoundary from "@/components/three/CanvasBoundary";
import Magnetic from "@/components/ui/Magnetic";
import SplitReveal from "@/components/ui/SplitReveal";

const HeroScene = dynamic(() => import("@/components/three/HeroScene"), { ssr: false });

function RoleTicker({ roles }: { roles: string[] }) {
  const column = useRef<HTMLDivElement>(null);
  const loop = [...roles, roles[0]];

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const step = 100 / loop.length;
      const tl = gsap.timeline({ repeat: -1, delay: 2.4 });
      roles.forEach((_, i) => {
        tl.to(column.current, { yPercent: -step * (i + 1), duration: 0.9, ease: "expo.inOut" }, "+=1.8");
      });
      tl.set(column.current, { yPercent: 0 });
    },
    { scope: column, dependencies: [roles] },
  );

  return (
    <div className="h-[1.6em] overflow-hidden">
      <div ref={column}>
        {loop.map((role, i) => (
          <div key={i} className="flex h-[1.6em] items-center">
            {role}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Hero({ dict }: { dict: Dictionary }) {
  const { hero } = dict;
  const root = useRef<HTMLElement>(null);
  const content = useRef<HTMLDivElement>(null);

  useGSAP(
    (_, contextSafe) => {
      if (!contextSafe) return;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      // Scrub: content drifts up and fades as the hero scrolls away; the 3D scene dollies back.
      if (!reduce) {
        gsap.to(content.current, {
          yPercent: -14,
          opacity: 0,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: "bottom 20%", scrub: true },
        });
      }
      ScrollTrigger.create({
        trigger: root.current,
        start: "top top",
        end: "bottom top",
        onUpdate: (self) => {
          sceneState.progress = self.progress;
        },
      });

      if (reduce) return;
      gsap.set("[data-hero-fade]", { opacity: 0, y: 28 });
      const intro = contextSafe(() =>
        gsap.to("[data-hero-fade]", {
          opacity: 1,
          y: 0,
          duration: 1.4,
          stagger: 0.14,
          ease: "expo.out",
          delay: 0.45,
        }),
      );
      whenReady().then(intro);
    },
    { scope: root },
  );

  return (
    <section ref={root} id="top" className="relative isolate min-h-[100svh] overflow-hidden">
      <CanvasBoundary>
        <HeroScene />
      </CanvasBoundary>

      {/* Cinematic vignette + floor fade */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_45%,transparent_30%,var(--color-ink)_95%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-ink to-transparent"
      />

      <div
        ref={content}
        className="gutter relative z-10 flex min-h-[100svh] flex-col justify-between pb-10 pt-28 md:pt-32"
      >
        <div
          data-hero-fade
          className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3 font-mono text-[11px] uppercase tracking-[0.22em] text-bone/70"
        >
          <span className="flex items-center gap-3">
            <span className="relative flex size-2">
              <span className="absolute inset-0 animate-[pulse-ring_2s_ease-out_infinite] rounded-full bg-accent" />
              <span className="relative size-2 rounded-full bg-accent" />
            </span>
            {hero.status}
          </span>
          <span className="hidden sm:block">{hero.location}</span>
        </div>

        <div>
          <div
            data-hero-fade
            className="mb-5 font-mono text-[12px] uppercase tracking-[0.22em] text-accent md:text-sm"
          >
            <RoleTicker roles={hero.roles} />
          </div>
          <h1
            className="font-display text-[clamp(4.5rem,min(21vw,30svh),22rem)] leading-[0.92] tracking-[-0.03em]"
          >
            {hero.nameLines.map((line, i) => (
              <SplitReveal
                key={line}
                text={line}
                as="span"
                mode="chars"
                wait="ready"
                delay={i * 0.18}
                className={cn("block", i === 1 && "italic text-bone/90")}
              />
            ))}
          </h1>
        </div>

        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <p data-hero-fade className="max-w-md text-lg leading-relaxed text-bone/75 md:text-xl">
            {hero.intro}
          </p>

          <div data-hero-fade className="flex flex-wrap items-center gap-3">
            <Magnetic strength={0.25}>
              <a
                href="#contact"
                data-cursor="hover"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToTarget("#contact");
                }}
                className="group flex items-center gap-3 rounded-full bg-accent px-7 py-4 text-[15px] font-medium text-ink transition-colors hover:bg-bone"
              >
                {hero.ctaPrimary}
                <ArrowUpRight className="size-4 transition-transform duration-500 group-hover:rotate-45 rtl:-scale-x-100" />
              </a>
            </Magnetic>
            <Magnetic strength={0.25}>
              <a
                href="#work"
                data-cursor="hover"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToTarget("#work");
                }}
                className="flex items-center gap-3 rounded-full border border-line px-7 py-4 text-[15px] transition-colors hover:border-bone/60"
              >
                {hero.ctaSecondary}
                <ArrowDownRight className="size-4 rtl:-scale-x-100" />
              </a>
            </Magnetic>
          </div>
        </div>
      </div>

      <div
        aria-hidden
        data-hero-fade
        className="absolute bottom-10 hidden items-center gap-3 font-mono text-[10px] uppercase tracking-[0.3em] text-mute [inset-inline-start:50%] lg:flex"
      >
        <span className="relative block h-12 w-px overflow-hidden bg-line">
          <span className="absolute inset-x-0 top-0 h-1/2 animate-[scrolly_2.2s_var(--ease-expo)_infinite] bg-accent" />
        </span>
        {hero.scroll}
      </div>
    </section>
  );
}
