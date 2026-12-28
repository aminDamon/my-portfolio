import type { Dictionary } from "./types";

// Default copy and section labels. Personal data from the setup form
// (src/content/profile.json) is layered on top of this in ./site.ts.
const en: Dictionary = {
  meta: {
    title: "Amin Hadi — Software Engineer & Network Security Specialist",
    description:
      "Portfolio of Amin Hadi: full-stack software, network infrastructure and security. Open to remote work, contracts and full-time roles.",
  },
  nav: {
    links: [
      { id: "about", label: "About" },
      { id: "services", label: "Expertise" },
      { id: "work", label: "Work" },
      { id: "tools", label: "Tools" },
      { id: "experience", label: "Experience" },
      { id: "process", label: "Process" },
      { id: "contact", label: "Contact" },
    ],
    cta: "Let's talk",
    menu: "Menu",
    close: "Close",
  },
  preloader: { name: "Amin Hadi" },
  hero: {
    status: "Open to remote work, contracts and full-time roles",
    eyebrow: "Portfolio",
    location: "Based in Iran · Working worldwide",
    nameLines: ["Amin", "Hadi"],
    roles: ["Software Engineer", "Network & Security Specialist", "Full-Stack Developer"],
    intro:
      "I build fast, secure digital products — from the interface all the way down to the network.",
    ctaPrimary: "Get in touch",
    ctaSecondary: "See selected work",
    scroll: "Scroll",
  },
  marquee: [
    "Next.js",
    "React",
    "TypeScript",
    "Go",
    "Python",
    "Electron",
    "Cisco",
    "Fortinet",
    "Juniper",
    "Firewalls",
  ],
  about: {
    label: "About",
    statement:
      "I'm a software engineer who also speaks fluent network. I design and ship web platforms, desktop tools and hardened infrastructure — so what looks great on the surface is just as solid underneath.",
    certifications: [],
  },
  services: {
    label: "Expertise",
    title: "What I work on",
    items: [
      {
        title: "Web Platforms",
        description:
          "Product-grade web apps with Next.js, React and Node — fast, accessible and built to scale from day one.",
        tags: ["Next.js", "React", "Node.js", "TypeScript"],
      },
      {
        title: "Desktop & Dev Tools",
        description:
          "Cross-platform desktop software and developer tooling, shipped with Electron and Go.",
        tags: ["Electron", "Go", "Python"],
      },
      {
        title: "Network & Security",
        description:
          "Design, hardening and monitoring of enterprise networks — routing, switching and firewall architecture.",
        tags: ["Cisco", "Fortinet", "Juniper"],
      },
      {
        title: "AIOps & Automation",
        description:
          "Intelligent monitoring and self-healing infrastructure: predictive alerts and automated response.",
        tags: ["Python", "Prometheus", "ML"],
      },
    ],
  },
  work: {
    label: "Selected work",
    title: "Selected projects",
    visit: "Open website",
    code: "View code",
    items: [],
  },
  experience: {
    label: "Experience",
    title: "Where I've worked",
    present: "Present",
    items: [],
  },
  process: {
    label: "Process",
    title: "How I work",
    steps: [
      {
        title: "Discover",
        description:
          "We start with your goals, users and constraints. I turn them into a clear scope, timeline and success criteria.",
      },
      {
        title: "Architect",
        description:
          "System design, data model and security posture are decided up front — so speed doesn't cost you stability later.",
      },
      {
        title: "Build",
        description:
          "Short iterations with working previews you can click. Clean, typed, tested code you can hand to any team.",
      },
      {
        title: "Harden & ship",
        description:
          "Performance budgets, security review and monitoring before launch — then support once you're live.",
      },
    ],
  },
  stack: {
    label: "Toolbox",
    title: "Tools I reach for",
    groups: [
      {
        title: "Software",
        items: ["JavaScript", "TypeScript", "Python", "Go", "React", "Next.js", "Node.js", "Electron"],
      },
      {
        title: "Infrastructure",
        items: ["Cisco", "Fortinet", "Juniper", "Firewalls", "Routing & Switching"],
      },
    ],
  },
  contact: {
    label: "Contact",
    title: "Get in touch",
    subtitle:
      "For a role or a project, email me about the team, the work and the timeline.",
    email: "amin.liver82@gmail.com",
    resumeLabel: "Download résumé",
    copy: "Copy email",
    copied: "Copied!",
    // TODO(amin): add real profile URLs — empty entries stay hidden.
    socials: [
      { label: "GitHub", href: "" },
      { label: "LinkedIn", href: "" },
    ],
    localTime: "Local time",
    backToTop: "Back to top",
    rights: "All rights reserved.",
    built: "Designed & built by Amin Hadi",
    form: {
      title: "Or send a message here",
      name: "Your name",
      reach: "Email or Telegram ID",
      message: "Your message",
      send: "Send message",
      sending: "Sending…",
      sent: "Message sent. Thank you.",
      limited: "Too many messages. Please try again in a few minutes.",
      failed: "The message was not sent. Please email me instead.",
    },
  },
};

export default en;
