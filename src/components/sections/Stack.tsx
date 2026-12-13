import type { Dictionary } from "@/content/types";
import Reveal from "@/components/ui/Reveal";
import SectionLabel from "@/components/ui/SectionLabel";
import SplitReveal from "@/components/ui/SplitReveal";

export default function Stack({ dict }: { dict: Dictionary }) {
  const { stack } = dict;

  return (
    <section id="stack" className="gutter relative py-[clamp(5rem,12vw,10rem)]">
      <SectionLabel index="06" label={stack.label} />
      <SplitReveal
        as="h2"
        text={stack.title}
        mode="words"
        className="mt-10 max-w-3xl font-display text-[clamp(2.4rem,6vw,5.5rem)] leading-[1.1]"
      />

      <div className="mt-16 grid gap-14 md:grid-cols-2 md:gap-20">
        {stack.groups.map((group, g) => (
          <div key={group.title}>
            <Reveal y={20}>
              <h3 className="border-b border-line pb-4 font-mono text-[11px] uppercase tracking-[0.25em] text-mute">
                {group.title}
              </h3>
            </Reveal>
            <ul className="mt-8 flex flex-wrap gap-3">
              {group.items.map((item, i) => (
                <Reveal as="li" key={item} y={24} delay={g * 0.1 + i * 0.05}>
                  <span
                    data-cursor="hover"
                    className="block rounded-full border border-line px-6 py-3 font-display text-2xl leading-none transition-colors duration-500 hover:border-bone hover:bg-bone hover:text-ink md:text-3xl"
                  >
                    {item}
                  </span>
                </Reveal>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
