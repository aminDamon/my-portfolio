import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { orbit, snake, tools } from "@/content/tools";
import SectionLabel from "@/components/ui/SectionLabel";
import Reveal from "@/components/ui/Reveal";

function ArcadePreview() {
  return (
    <svg viewBox="0 0 576 324" className="h-full w-full" aria-hidden>
      <defs>
        <pattern id="arcade-tiles" width="72" height="72" patternUnits="userSpaceOnUse">
          <rect width="72" height="72" fill="#17171b"/>
          <path fill="#202024" d="M0 0h36v36H0zM36 36h36v36H36z"/>
        </pattern>
        <radialGradient id="fruit-halo">
          <stop stopColor="#ffc970" stopOpacity=".5"/>
          <stop offset="1" stopColor="#ff7042" stopOpacity="0"/>
        </radialGradient>
      </defs>
      <rect width="576" height="324" fill="url(#arcade-tiles)"/>
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path id="trail" d="M378 126H270V234H162V90H90"/>
        <use href="#trail" stroke="#812b0e" strokeWidth="30" y="5"/>
        <use href="#trail" stroke="var(--color-accent)" strokeWidth="30"/>
        <use href="#trail" stroke="#ff924a" strokeWidth="18" strokeDasharray="1 35"/>
      </g>
      <rect x="361" y="109" width="34" height="34" rx="12" fill="#ff7836"/>
      {[118,134].map(y => <g key={y}>
        <circle cx="383" cy={y} r="6" fill="white"/>
        <circle cx="385" cy={y} r="3"/>
      </g>)}
      <g transform="translate(486 126)">
        <circle r="49" fill="url(#fruit-halo)" className="motion-safe:animate-pulse"/>
        <path d="M0 -9Q1 -22 14 -18Q10 -8 0 -9" fill="#b0e486"/>
        <path d="M0 -9C-21 -15 -15 19 0 14C15 19 21 -15 0 -9" fill="#fff0bc"/>
      </g>
    </svg>
  );
}

const samples: Record<string, string> = {
  secret: "•••• •••• •••• ••••",
  hash: "SHA-256  /  ba7816bf…",
  uuid: "a7fd7e12-415c-4c62…",
};

function Artwork({ icon }: { icon: string }) {
  if (icon === "orbit") return (
    <Image src="/orbit-preview.jpg" alt="" fill sizes="(min-width: 768px) 46vw, 92vw" className="object-cover"/>
  );
  if (icon === "snake") return <ArcadePreview/>;
  return (
    <svg aria-hidden viewBox="-180 -105 360 210" className="h-full w-full text-accent">
      <g transform="translate(0 -17) scale(.86)">
        {icon === "secret" && Array.from({ length: 24 }, (_, i) => (
          <path key={i} transform={`rotate(${i * 15})`} d="M-4 -18L-6 -70L5 -70L4 -18Z" fill="currentColor" opacity={0.45 + i / 44}/>
        ))}
        {icon === "hash" && Array.from({ length: 30 }, (_, i) => (
          <ellipse key={i} rx="73" ry="33" transform={`rotate(${i * 6})`} stroke="currentColor" fill="none" strokeWidth="1.25"/>
        ))}
        {icon === "uuid" && Array.from({ length: 9 }, (_, i) => (
          <path key={i} d="M0 -34L71 0L0 34L-71 0Z" transform={`translate(0 ${36 - i * 9})`} stroke="currentColor" strokeWidth="2" fill={i === 8 ? "currentColor" : "var(--color-ink-2)"}/>
        ))}
      </g>
      <text y="78" textAnchor="middle" className="fill-bone/65 font-mono text-xs tracking-widest">{samples[icon]}</text>
    </svg>
  );
}

const featured = [orbit, snake];
const projects = [...featured, ...tools.filter(tool => !featured.includes(tool))];

export default function Tools() {
  return (
    <section id="tools" className="gutter pt-12 pb-[clamp(4rem,8vw,8rem)]">
      <SectionLabel index="04" label="Tools & games"/>
      <h2 className="mt-8 font-display text-[clamp(3.2rem,7vw,6.5rem)] leading-none">
        Built <em>in-house</em><span className="text-accent">.</span>
      </h2>
      <ul className="mt-12 grid gap-x-5 gap-y-10 md:grid-cols-6 lg:gap-x-8 lg:gap-y-16">
        {projects.map((tool, i) => (
          <Reveal key={tool.href} as="li" className={featured.includes(tool) ? "md:col-span-3" : "md:col-span-2"} delay={i % 2 * 0.06}>
            <a href={tool.href} data-cursor="hover" className="group block h-full">
              <div className="relative aspect-video overflow-hidden rounded-2xl border border-line bg-ink-2 transition-colors group-hover:border-accent/70">
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,#ff5a1f12,transparent_72%)] motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:scale-105">
                  <Artwork icon={tool.icon}/>
                </div>
              </div>
              <div className="mt-5 flex items-center justify-between gap-2">
                <h3 className="font-display text-[clamp(2rem,3.55vw,4rem)] leading-tight">{tool.title}</h3>
                <span className="grid size-10 shrink-0 place-items-center rounded-full border border-line transition-colors group-hover:bg-accent group-hover:text-ink group-focus-visible:bg-accent group-focus-visible:text-ink lg:size-12">
                  <ArrowUpRight size={20} aria-hidden />
                </span>
              </div>
              <p className="mt-2 max-w-md leading-relaxed text-bone/65">{tool.description}</p>
            </a>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}
