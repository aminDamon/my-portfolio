"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUp, ArrowUpRight, Copy, Github, Linkedin, Send, Instagram, Link as LinkIcon } from "lucide-react";
import type { Dictionary } from "@/content/types";
import ContactForm from "@/components/sections/ContactForm";
import { scrollToTarget } from "@/lib/lenis";
import Magnetic from "@/components/ui/Magnetic";
import Marquee from "@/components/ui/Marquee";
import Reveal from "@/components/ui/Reveal";
import SectionLabel from "@/components/ui/SectionLabel";
import SplitReveal from "@/components/ui/SplitReveal";

const SOCIAL_ICONS: Record<string, typeof Github> = {
  GitHub: Github,
  LinkedIn: Linkedin,
  Telegram: Send,
  Instagram: Instagram,
};

function Clock({ label }: { label: string }) {
  const [time, setTime] = useState<string | null>(null);

  useEffect(() => {
    const format = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Asia/Tehran",
    });
    const tick = () => setTime(format.format(new Date()));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-mute">
      {label} · IRST
      <div className="mt-1 text-2xl normal-case tracking-normal text-bone" dir="ltr">
        {time ?? "--:--"}
      </div>
    </div>
  );
}

export default function Contact({ dict }: { dict: Dictionary }) {
  const { contact } = dict;
  const [copied, setCopied] = useState(false);
  const timer = useRef<number>(0);
  const socials = contact.socials.filter((s) => s.href);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(contact.email);
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${contact.email}`;
    }
  };

  return (
    <section id="contact" className="relative overflow-hidden pt-[clamp(6rem,14vw,12rem)]">
      <div className="gutter">
        <SectionLabel index="08" label={contact.label} />

        <SplitReveal
          as="h2"
          text={contact.title}
          mode="words"
          className="mt-10 max-w-6xl font-display text-[clamp(3rem,9vw,9rem)] leading-[1.08]"
        />

        <Reveal className="mt-10 max-w-xl text-lg leading-relaxed text-bone/70 md:text-xl" as="p">
          {contact.subtitle}
        </Reveal>

        <div className="mt-14 flex flex-wrap items-center gap-4">
          <Magnetic strength={0.2}>
            <a
              href={`mailto:${contact.email}`}
              data-cursor="hover"
              className="group flex items-center gap-4 rounded-full bg-accent px-8 py-5 text-lg font-medium text-ink transition-colors hover:bg-bone md:text-xl"
              dir="ltr"
            >
              {contact.email}
              <ArrowUpRight className="size-5 transition-transform duration-500 group-hover:rotate-45" />
            </a>
          </Magnetic>
          <button
            type="button"
            onClick={copy}
            data-cursor="hover"
            className="flex items-center gap-2 rounded-full border border-line px-6 py-5 font-mono text-[12px] uppercase tracking-[0.18em] transition-colors hover:border-bone/60"
            aria-live="polite"
          >
            <Copy className="size-4" />
            {copied ? contact.copied : contact.copy}
          </button>
        </div>

        {(contact.phone || contact.resume) && (
          <div className="mt-8 flex flex-wrap items-center gap-x-10 gap-y-4">
            {contact.phone && (
              <a
                href={`tel:${contact.phone.replace(/\s/g, "")}`}
                data-cursor="hover"
                className="link-line font-mono text-[13px] tracking-[0.12em] text-bone/85 hover:text-bone"
                dir="ltr"
              >
                {contact.phone}
              </a>
            )}
            {contact.resume && (
              <a
                href={contact.resume}
                download
                data-cursor="hover"
                className="link-line inline-flex items-center gap-2 font-mono text-[12px] uppercase tracking-[0.2em] text-bone/85 hover:text-bone"
              >
                {contact.resumeLabel}
                <ArrowUpRight className="size-3.5" />
              </a>
            )}
          </div>
        )}

        <ContactForm copy={contact.form} />

        {socials.length > 0 && (
          <ul className="mt-12 flex flex-wrap gap-4">
            {socials.map((social) => {
              const Icon = SOCIAL_ICONS[social.label] ?? LinkIcon;
              return (
                <li key={social.label}>
                  <Magnetic strength={0.15}>
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-cursor="hover"
                      className="group flex items-center gap-3 rounded-full border border-line px-6 py-3.5 font-mono text-[13px] font-semibold uppercase tracking-[0.18em] text-bone transition-colors hover:border-accent hover:bg-accent hover:text-ink"
                    >
                      <Icon className="size-5" />
                      {social.label}
                      <ArrowUpRight className="size-4 transition-transform duration-500 group-hover:rotate-45 rtl:-scale-x-100" />
                    </a>
                  </Magnetic>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <Marquee
        items={["Amin Hadi", "Portfolio"]}
        outline
        className="mt-[clamp(5rem,10vw,9rem)] border-y border-line py-4"
      />

      <footer className="gutter flex flex-col gap-8 py-10 md:flex-row md:items-end md:justify-between">
        <Clock label={contact.localTime} />

        <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-mute md:text-center">
          <p>© {new Date().getFullYear()} {dict.preloader.name}. {contact.rights}</p>
          <p className="mt-1">{contact.built}</p>
        </div>

        <button
          type="button"
          onClick={() => scrollToTarget(0)}
          data-cursor="hover"
          className="group flex items-center gap-3 self-start font-mono text-[11px] uppercase tracking-[0.2em] text-bone/80 hover:text-bone md:self-auto"
        >
          {contact.backToTop}
          <span className="flex size-11 items-center justify-center rounded-full border border-line transition-colors group-hover:border-accent group-hover:bg-accent group-hover:text-ink">
            <ArrowUp className="size-4" />
          </span>
        </button>
      </footer>
    </section>
  );
}
