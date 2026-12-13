import type { Dictionary } from "@/content/types";
import Reveal from "@/components/ui/Reveal";
import SectionLabel from "@/components/ui/SectionLabel";
import SplitReveal from "@/components/ui/SplitReveal";

export default function Services({ dict }: { dict: Dictionary }) {
  const { services } = dict;

  return (
    <section id="services" className="gutter relative py-[clamp(6rem,14vw,12rem)]">
      <SectionLabel index="02" label={services.label} />

      <SplitReveal
        as="h2"
        text={services.title}
        mode="words"
        className="mt-10 max-w-4xl font-display text-[clamp(2.6rem,7vw,6.5rem)] leading-[1.1]"
      />

      <ul className="mt-16 md:mt-24">
        {services.items.map((item, i) => (
          <Reveal as="li" key={item.title} y={30} delay={i * 0.05}>
            <div
              data-cursor="hover"
              className="group relative border-t border-line py-8 last:border-b md:py-11"
            >
              <div className="flex items-start gap-5 md:gap-14">
                <span className="pt-3 font-mono text-xs text-accent md:pt-5" dir="ltr">
                  0{i + 1}
                </span>

                <div className="min-w-0 flex-1">
                  <h3 className="font-display text-[clamp(2rem,5vw,4.5rem)] leading-[1.1] transition-transform duration-700 ease-[var(--ease-expo)] group-hover:ltr:translate-x-5 group-hover:rtl:-translate-x-5">
                    {item.title}
                  </h3>

                  <div className="grid grid-rows-[0fr] transition-[grid-template-rows] duration-700 ease-[var(--ease-expo)] group-hover:grid-rows-[1fr] [@media(hover:none)]:grid-rows-[1fr]">
                    <div className="overflow-hidden">
                      <p className="mt-5 max-w-2xl text-lg leading-relaxed text-bone/70">
                        {item.description}
                      </p>
                      <div className="mt-6 flex flex-wrap gap-2">
                        {item.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-full border border-line px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-wider text-bone/70"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <span
                  aria-hidden
                  className="hidden size-14 shrink-0 items-center justify-center rounded-full border border-line text-xl transition-all duration-500 group-hover:rotate-45 group-hover:border-accent group-hover:bg-accent group-hover:text-ink md:flex"
                >
                  ↗
                </span>
              </div>
            </div>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}
