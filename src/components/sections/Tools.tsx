import { ArrowUpRight } from "lucide-react";
import { tools } from "@/content/tools";
import SectionLabel from "@/components/ui/SectionLabel";
import Reveal from "@/components/ui/Reveal";

function Artwork({ icon }: { icon: string }) {
  return (
    <svg aria-hidden viewBox="-150 -90 300 180" className="w-full text-accent motion-safe:transition-transform motion-safe:duration-700 group-hover:scale-105">
      {icon === "orbit" && <g transform="rotate(-16) skewX(12)">
        {Array.from({ length: 9 }, (_, i) => (
          <rect key={i} x={-82 + i * 2} y={-28 - i * 3} width="134" height="90" rx="8"
            stroke="currentColor" fill="var(--color-ink-2)" opacity={0.3 + i * 0.085}/>
        ))}
        <path d="M-65 -36H67" stroke="currentColor"/>
        <rect x="-28" y="-25" width="115" height="44" rx="7" fill="currentColor"/>
        <circle cx="-6" cy="-3" r="10" fill="var(--color-ink)"/>
        <path d="M15 -7H69M15 1H46" stroke="var(--color-ink)" strokeWidth="3"/>
      </g>}
      {icon === "secret" && Array.from({ length: 24 }, (_, i) => (
        <path key={i} transform={`rotate(${i * 15})`} d="M-4 -18L-6 -70L5 -70L4 -18Z" fill="currentColor" opacity={0.45 + i / 44}/>
      ))}
      {icon === "hash" && Array.from({ length: 30 }, (_, i) => (
        <ellipse key={i} rx="73" ry="33" transform={`rotate(${i * 6})`} stroke="currentColor" fill="none" strokeWidth="1.25"/>
      ))}
      {icon === "uuid" && Array.from({ length: 9 }, (_, i) => (
        <path key={i} d="M0 -34L71 0L0 34L-71 0Z" transform={`translate(0 ${36 - i * 9})`} stroke="currentColor" strokeWidth="2" fill={i === 8 ? "currentColor" : "var(--color-ink-2)"}/>
      ))}
    </svg>
  );
}

export default function Tools() {
  return (
    <section id="tools" className="gutter py-[clamp(5rem,10vw,9rem)]">
      <SectionLabel index="07" label="Tools" />
      <h2 className="mt-10 font-display text-[clamp(3rem,7vw,6.5rem)] leading-none">
        Built <em>in-house</em><span className="text-accent">.</span>
      </h2>
      <ul className="mt-12 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {tools.map((tool, i) => (
          <Reveal key={tool.href} as="li" delay={i * 0.08}>
            <a href={tool.href} data-cursor="hover" className="group flex h-full flex-col rounded-2xl border border-line bg-ink-2 p-5 transition-colors hover:border-accent/70 lg:p-8">
              <div className="flex items-center justify-between font-mono text-xs tracking-widest text-mute">
                / 0{i + 1}
                <span className="grid size-10 place-items-center rounded-full border border-line text-bone transition-colors group-hover:bg-accent group-hover:text-ink">
                  <ArrowUpRight size={20} aria-hidden />
                </span>
              </div>
              <div className="mx-auto w-full max-w-sm py-5"><Artwork icon={tool.icon}/></div>
              <h3 className="border-t border-line pt-6 font-display text-[clamp(2rem,3.5vw,4rem)] leading-tight xl:text-[min(2.6vw,4rem)]">{tool.title}</h3>
              <p className="mt-3 leading-relaxed text-bone/70">{tool.description}</p>
            </a>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}
