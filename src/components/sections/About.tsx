import type { Dictionary } from "@/content/types";
import Portrait from "@/components/ui/Portrait";
import ScrubText from "@/components/ui/ScrubText";
import SectionLabel from "@/components/ui/SectionLabel";

export default function About({ dict }: { dict: Dictionary }) {
  const { about } = dict;

  return (
    <section id="about" className="gutter relative py-[clamp(6rem,14vw,12rem)]">
      <SectionLabel index="01" label={about.label} />

      <div className="mt-14 grid gap-14 lg:grid-cols-12 lg:gap-20">
        <div className="lg:col-span-4">
          <Portrait photo={about.photo} alt={dict.preloader.name} />
        </div>

        <div className="lg:col-span-8">
          <ScrubText
            text={about.statement}
            className="font-display text-[clamp(1.9rem,3.8vw,3.4rem)] leading-[1.22] max-lg:leading-[1.35]"
          />
        </div>
      </div>
    </section>
  );
}
