"use client";

import { useEffect, useRef, useState } from "react";
import type { Dictionary } from "@/content/types";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { getLenis, scrollToTarget } from "@/lib/lenis";
import { whenReady } from "@/lib/ready";
import { cn } from "@/lib/utils";
import Magnetic from "./Magnetic";

interface NavProps {
  brand: string;
  nav: Dictionary["nav"];
}

export default function Nav({ brand, nav }: NavProps) {
  const bar = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);
  const initials = brand
    .split(/\s+/)
    .map((word) => word[0])
    .join(".")
    .toUpperCase();

  // Slide in after the preloader, then hide while scrolling down.
  useGSAP(() => {
    gsap.set(bar.current, { yPercent: -120 });
    let cancelled = false;
    whenReady().then(() => {
      if (cancelled) return;
      gsap.to(bar.current, { yPercent: 0, duration: 1.1, ease: "expo.out", delay: 0.4 });
    });

    const trigger = ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: (self) => {
        const hide = self.direction === 1 && self.scroll() > 240;
        gsap.to(bar.current, {
          yPercent: hide ? -120 : 0,
          duration: 0.6,
          ease: "expo.out",
          overwrite: "auto",
        });
      },
    });
    return () => {
      cancelled = true;
      trigger.kill();
    };
  });

  useEffect(() => {
    const lenis = getLenis();
    if (open) lenis?.stop();
    else lenis?.start();
    return () => lenis?.start();
  }, [open]);

  const go = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    setOpen(false);
    window.setTimeout(() => scrollToTarget(`#${id}`), open ? 350 : 0);
  };

  return (
    <>
      <header
        ref={bar}
        className="fixed inset-x-0 top-0 z-[60] text-bone"
      >
        <div className="gutter flex items-center justify-between py-5">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              scrollToTarget(0);
            }}
            data-cursor="hover"
            className="font-display text-2xl leading-none"
            aria-label={brand}
          >
            {initials}
            <span className="text-accent">.</span>
          </a>

          <nav className="hidden items-center gap-4 md:flex lg:gap-9" aria-label="Primary">
            {nav.links.map((link) => (
              <a
                key={link.id}
                href={`#${link.id}`}
                onClick={go(link.id)}
                data-cursor="hover"
                className="link-line font-mono text-[12px] uppercase tracking-[0.18em] text-bone/80 transition-colors hover:text-bone"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <Magnetic className="hidden md:block" strength={0.3}>
              <a
                href="#contact"
                onClick={go("contact")}
                data-cursor="hover"
                className="block rounded-full bg-bone px-5 py-2 text-[13px] font-medium text-ink transition-colors hover:bg-accent"
              >
                {nav.cta}
              </a>
            </Magnetic>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              className="flex h-9 items-center rounded-full border border-line px-4 font-mono text-[11px] uppercase tracking-[0.18em] md:hidden"
            >
              {open ? nav.close : nav.menu}
            </button>
          </div>
        </div>
      </header>

      <div
        id="mobile-menu"
        className={cn(
          "fixed inset-0 z-[55] bg-ink transition-[clip-path] duration-700 ease-[var(--ease-expo)] md:hidden",
          open ? "[clip-path:inset(0_0_0_0)]" : "[clip-path:inset(0_0_100%_0)]",
        )}
        aria-hidden={!open}
        inert={!open}
      >
        <nav className="gutter flex h-full flex-col justify-center gap-5">
          {nav.links.map((link, i) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              onClick={go(link.id)}
              className="flex items-baseline gap-4 font-display text-[clamp(2.5rem,12vw,4.5rem)] leading-tight"
            >
              <span className="font-mono text-xs text-accent">0{i + 1}</span>
              {link.label}
            </a>
          ))}
        </nav>
      </div>
    </>
  );
}
