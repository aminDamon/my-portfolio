"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { getLenis } from "@/lib/lenis";
import { markReady } from "@/lib/ready";

const SEEN_KEY = "intro-seen";

/** Cinematic intro: counter, name reveal, then a split-screen curtain opens. */
export default function Preloader({ name }: { name: string }) {
  const root = useRef<HTMLDivElement>(null);
  const counter = useRef<HTMLSpanElement>(null);
  const title = useRef<HTMLSpanElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const top = useRef<HTMLDivElement>(null);
  const bottom = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const finish = () => {
      try {
        sessionStorage.setItem(SEEN_KEY, "1");
      } catch {}
      gsap.set(root.current, { display: "none" });
      markReady();
      getLenis()?.start();
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      finish();
      return;
    }

    let seen = false;
    try {
      seen = sessionStorage.getItem(SEEN_KEY) === "1";
    } catch {}

    getLenis()?.stop();
    window.scrollTo(0, 0);

    const duration = seen ? 0.8 : 2.2;
    const progress = { value: 0 };
    const tl = gsap.timeline({ onComplete: finish });

    tl.to(
      progress,
      {
        value: 100,
        duration,
        ease: "power2.inOut",
        onUpdate: () => {
          if (counter.current) {
            counter.current.textContent = String(Math.round(progress.value)).padStart(3, "0");
          }
        },
      },
      0,
    )
      .fromTo(
        title.current,
        { yPercent: 115 },
        { yPercent: 0, duration: 1.1, ease: "expo.out" },
        0.15,
      )
      .to(content.current, { autoAlpha: 0, duration: 0.45, ease: "power2.in" }, duration + 0.1)
      .add(markReady, duration + 0.45)
      .to(top.current, { yPercent: -100, duration: 1.15, ease: "expo.inOut" }, duration + 0.45)
      .to(bottom.current, { yPercent: 100, duration: 1.15, ease: "expo.inOut" }, "<");

    // Safety net: never trap the visitor behind the intro.
    const timeout = window.setTimeout(() => {
      tl.progress(1);
    }, 7000);
    return () => window.clearTimeout(timeout);
  });

  return (
    <div ref={root} className="fixed inset-0 z-[100]" aria-hidden>
      <div ref={top} className="absolute inset-x-0 top-0 h-1/2 bg-ink" />
      <div ref={bottom} className="absolute inset-x-0 bottom-0 h-1/2 bg-ink" />
      <div ref={content} className="gutter absolute inset-0 flex flex-col justify-between py-8">
        <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.25em] text-mute">
          <span>Portfolio</span>
          <span className="flex items-center gap-2">
            <span className="size-1.5 rounded-full bg-accent" />
            Loading
          </span>
        </div>
        <div className="overflow-hidden text-center">
          <span
            ref={title}
            className="inline-block font-display text-[clamp(3rem,10vw,8rem)] leading-[1.1] text-bone"
          >
            {name}
          </span>
        </div>
        <div className="flex items-end justify-between">
          <span
            ref={counter}
            className="font-mono text-[clamp(2.5rem,8vw,6rem)] leading-none text-bone tabular-nums"
            dir="ltr"
          >
            000
          </span>
          <span className="font-mono text-[11px] uppercase tracking-[0.25em] text-mute">
            ©
          </span>
        </div>
      </div>
    </div>
  );
}
