"use client";

import { useRef } from "react";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import type { Dictionary, Project } from "@/content/types";
import { gsap, useGSAP } from "@/lib/gsap";
import SectionLabel from "@/components/ui/SectionLabel";
import SplitReveal from "@/components/ui/SplitReveal";

/** The horizontal pinned strip only pays off with several projects. */
const PIN_MIN_PROJECTS = 3;

/** Cover art: a real image/video when provided, otherwise a generated visual. */
function ProjectVisual({
  project,
  index,
  fixedHeight,
}: {
  project: Project;
  index: number;
  fixedHeight?: boolean;
}) {
  const number = String(index + 1).padStart(2, "0");
  const hasCover = project.image && !project.imageIsIcon;

  return (
    <div
      className={`relative aspect-[16/10] overflow-hidden rounded-[1.5rem] border border-line bg-ink-2 ${
        fixedHeight ? "md:aspect-auto md:h-[min(42svh,500px)]" : ""
      }`}
    >
      <div data-parallax className="absolute -inset-[12%] will-change-transform">
        {hasCover ? (
          <>
            <Image
              src={project.image!}
              alt={project.title}
              fill
              sizes="(min-width: 768px) 68vw, 100vw"
              className="object-cover"
            />
            {project.video && (
              <video
                src={project.video}
                autoPlay
                loop
                muted
                playsInline
                className="absolute inset-0 size-full object-cover"
              />
            )}
          </>
        ) : (
          <div
            aria-hidden
            className="relative size-full"
            style={{
              background: `radial-gradient(circle at 28% 22%, ${project.hue}66, transparent 55%), radial-gradient(circle at 82% 88%, ${project.hue}26, transparent 50%)`,
            }}
          >
            <div
              className="absolute inset-0 opacity-[0.07]"
              style={{
                backgroundImage:
                  "linear-gradient(var(--color-bone) 1px, transparent 1px), linear-gradient(90deg, var(--color-bone) 1px, transparent 1px)",
                backgroundSize: "56px 56px",
              }}
            />
            <span
              dir="ltr"
              className="text-outline absolute bottom-[-6%] start-[14%] select-none font-display text-[clamp(9rem,22vw,20rem)] leading-none"
            >
              {number}
            </span>
            {project.image && project.imageIsIcon && (
              <div className="absolute inset-0 flex items-center justify-center">
                <Image
                  src={project.image}
                  alt={project.title}
                  width={132}
                  height={132}
                  className="size-[clamp(5.5rem,11vw,8.25rem)] animate-[float_6s_ease-in-out_infinite] rounded-[1.75rem] bg-white object-contain p-2 shadow-[0_40px_80px_-20px_rgb(0_0_0/0.85)]"
                />
              </div>
            )}
          </div>
        )}
      </div>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-[1.5rem] ring-1 ring-inset ring-white/5"
      />
    </div>
  );
}

function VisualLink({
  project,
  visit,
  children,
}: {
  project: Project;
  visit: string;
  children: React.ReactNode;
}) {
  if (!project.href) return <div>{children}</div>;
  return (
    <a
      href={project.href}
      target="_blank"
      rel="noopener noreferrer"
      data-cursor={`text:${visit}`}
      className="block transition-transform duration-700 ease-[var(--ease-expo)] group-hover:scale-[0.985]"
      aria-label={`${project.title} — ${visit}`}
    >
      {children}
    </a>
  );
}

function TagList({ tags }: { tags: string[] }) {
  return (
    <div className="flex flex-wrap gap-2">
      {tags.map((tag) => (
        <span
          key={tag}
          className="rounded-full border border-line px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-bone/65"
        >
          {tag}
        </span>
      ))}
    </div>
  );
}

function PlatformLinks({ project }: { project: Project }) {
  if (!project.links?.length) return null;
  return (
    <ul data-fade aria-label={`${project.title} platform links`} className="mt-4 flex flex-wrap gap-x-5 gap-y-1">
      {project.links.map(({ label, href }) => (
        <li key={href}>
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            data-cursor="hover"
            className="inline-flex items-center gap-1.5 py-2 text-sm text-bone/80 underline decoration-bone/35 underline-offset-4 hover:text-accent"
          >
            {label}<ArrowUpRight aria-hidden className="size-3.5" />
          </a>
        </li>
      ))}
    </ul>
  );
}

/** Card used inside the horizontal pinned strip. */
function StripCard({ project, index, visit }: { project: Project; index: number; visit: string }) {
  return (
    <article data-card className="group w-full shrink-0 md:w-[min(66vw,860px)]">
      <VisualLink project={project} visit={visit}>
        <ProjectVisual project={project} index={index} fixedHeight />
      </VisualLink>

      <div className="mt-6 grid gap-4 md:grid-cols-[1fr_auto] md:items-start md:gap-10">
        <div>
          <div className="flex items-baseline gap-4">
            <span className="font-mono text-xs text-accent">{String(index + 1).padStart(2, "0")}</span>
            <h3 className="font-display text-[clamp(2rem,3.6vw,3.1rem)] leading-[1.15]">{project.title}</h3>
          </div>
          <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-bone/65 md:line-clamp-2">
            {project.description}
          </p>
          <PlatformLinks project={project} />
        </div>
        <div className="flex flex-col gap-3 md:items-end">
          <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-mute">
            {[project.category, project.year].filter(Boolean).join(" · ")}
          </span>
          <TagList tags={project.tags} />
        </div>
      </div>
    </article>
  );
}

/** Larger two-column layout used when there are only a few projects. */
function FeaturedCard({
  project,
  index,
  visit,
  code,
}: {
  project: Project;
  index: number;
  visit: string;
  code: string;
}) {
  return (
    <article data-featured className="group grid gap-10 md:grid-cols-12 md:items-center md:gap-14">
      <div className="md:col-span-7">
        <VisualLink project={project} visit={visit}>
          <ProjectVisual project={project} index={index} />
        </VisualLink>
      </div>

      <div className="md:col-span-5">
        <div data-fade className="flex items-center gap-4 font-mono text-[11px] uppercase tracking-[0.2em] text-mute">
          <span className="text-accent">{String(index + 1).padStart(2, "0")}</span>
          {[project.category, project.year].filter(Boolean).join(" · ")}
        </div>
        <h3 data-fade className="mt-5 font-display text-[clamp(2.8rem,6vw,5.5rem)] leading-[1.05]">
          {project.title}
        </h3>
        <p data-fade className="mt-6 max-w-md text-lg leading-relaxed text-bone/70">
          {project.description}
        </p>
        {project.role && (
          <p data-fade className="mt-5 font-mono text-[12px] uppercase tracking-[0.18em] text-bone/60">
            Role · <span className="text-bone">{project.role}</span>
          </p>
        )}
        <div data-fade className="mt-6">
          <TagList tags={project.tags} />
        </div>
        {(project.href || project.repo) && (
          <div data-fade className="mt-9 flex flex-wrap gap-3">
            {project.href && (
              <a
                href={project.href}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="hover"
                className="group/btn flex items-center gap-3 rounded-full bg-bone px-7 py-4 text-[15px] font-medium text-ink transition-colors hover:bg-accent"
              >
                {visit}
                <ArrowUpRight className="size-4 transition-transform duration-500 group-hover/btn:rotate-45" />
              </a>
            )}
            {project.repo && (
              <a
                href={project.repo}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="hover"
                className="flex items-center gap-3 rounded-full border border-line px-7 py-4 text-[15px] transition-colors hover:border-bone/60"
              >
                {code}
              </a>
            )}
          </div>
        )}
        <PlatformLinks project={project} />
      </div>
    </article>
  );
}

export default function Work({ dict }: { dict: Dictionary }) {
  const { work } = dict;
  const total = work.items.length;
  const pinned = total >= PIN_MIN_PROJECTS;
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const counter = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      if (pinned) {
        // Desktop: pin the section and scroll the project strip sideways.
        mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
          const el = track.current;
          if (!el) return;
          const distance = () => Math.max(0, el.scrollWidth - window.innerWidth);

          const strip = gsap.to(el, {
            x: () => -distance(),
            ease: "none",
            scrollTrigger: {
              trigger: section.current,
              pin: true,
              scrub: 1,
              start: "top top",
              end: () => `+=${distance()}`,
              invalidateOnRefresh: true,
              anticipatePin: 1,
              onUpdate: (self) => {
                if (bar.current) bar.current.style.transform = `scaleX(${self.progress})`;
                if (counter.current) {
                  const current = Math.min(total, Math.round(self.progress * (total - 1)) + 1);
                  counter.current.textContent = String(current).padStart(2, "0");
                }
              },
            },
          });

          gsap.utils.toArray<HTMLElement>("[data-card]", el).forEach((card) => {
            const art = card.querySelector("[data-parallax]");
            if (!art) return;
            gsap.fromTo(
              art,
              { xPercent: -5 },
              {
                xPercent: 5,
                ease: "none",
                scrollTrigger: {
                  trigger: card,
                  containerAnimation: strip,
                  start: "left right",
                  end: "right left",
                  scrub: true,
                },
              },
            );
          });
        });

        // Mobile: cards simply rise into view in a normal column.
        mm.add("(max-width: 767px) and (prefers-reduced-motion: no-preference)", () => {
          gsap.utils.toArray<HTMLElement>("[data-card]").forEach((card) => {
            gsap.from(card, {
              opacity: 0,
              y: 50,
              duration: 1.2,
              ease: "expo.out",
              scrollTrigger: { trigger: card, start: "top 88%", once: true },
            });
          });
        });
      } else {
        // Few projects: vertical parallax on the cover and staggered text.
        mm.add("(prefers-reduced-motion: no-preference)", () => {
          gsap.utils.toArray<HTMLElement>("[data-featured]").forEach((card) => {
            const art = card.querySelector("[data-parallax]");
            if (art) {
              gsap.fromTo(
                art,
                { yPercent: -5 },
                {
                  yPercent: 5,
                  ease: "none",
                  scrollTrigger: { trigger: card, start: "top bottom", end: "bottom top", scrub: true },
                },
              );
            }
            gsap.from(card.querySelectorAll("[data-fade]"), {
              opacity: 0,
              y: 40,
              stagger: 0.1,
              duration: 1.2,
              ease: "expo.out",
              scrollTrigger: { trigger: card, start: "top 75%", once: true },
            });
          });
        });
      }
    },
    { scope: section, dependencies: [pinned, total] },
  );

  return (
    <section
      ref={section}
      id="work"
      className={
        pinned
          ? "relative flex flex-col py-[clamp(6rem,12vw,10rem)] md:h-screen md:justify-between md:pb-[4.5rem] md:pt-[clamp(6.5rem,13vh,8.5rem)]"
          : "relative py-[clamp(6rem,14vw,12rem)]"
      }
    >
      <div className="gutter">
        <div className="flex items-end justify-between gap-6">
          <div>
            <SectionLabel index="03" label={work.label} />
            <SplitReveal
              as="h2"
              text={work.title}
              mode="words"
              className={
                pinned
                  ? "mt-5 max-w-3xl font-display text-[clamp(2.2rem,4.2vw,3.8rem)] leading-[1.12]"
                  : "mt-10 max-w-4xl font-display text-[clamp(2.6rem,7vw,6.5rem)] leading-[1.1]"
              }
            />
          </div>
          {pinned && (
            <div dir="ltr" className="hidden font-mono text-sm tabular-nums text-bone md:block">
              <span ref={counter}>01</span>
              <span className="text-mute"> / {String(total).padStart(2, "0")}</span>
            </div>
          )}
        </div>
      </div>

      {pinned ? (
        <>
          <div
            ref={track}
            className="gutter mt-14 flex flex-col gap-16 md:my-auto md:flex-row md:items-start md:gap-[5vw] md:pe-[8vw]"
          >
            {work.items.map((project, i) => (
              <StripCard key={project.id} project={project} index={i} visit={work.visit} />
            ))}
          </div>
          <div aria-hidden className="gutter absolute inset-x-0 bottom-8 hidden md:block">
            <div className="relative h-px bg-line">
              <div ref={bar} className="absolute inset-0 origin-left bg-accent" style={{ transform: "scaleX(0)" }} />
            </div>
          </div>
        </>
      ) : (
        <div className="gutter mt-16 space-y-24 md:mt-24 md:space-y-32">
          {work.items.map((project, i) => (
            <FeaturedCard key={project.id} project={project} index={i} visit={work.visit} code={work.code} />
          ))}
        </div>
      )}
    </section>
  );
}
