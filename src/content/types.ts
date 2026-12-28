export interface Project {
  id: string;
  title: string;
  category: string;
  year: string;
  description: string;
  tags: string[];
  /** Live URL. Undefined hides the link. */
  href?: string;
  links?: { label: string; href: string }[];
  repo?: string;
  role?: string;
  /** Path under /public. Falls back to a generated visual. */
  image?: string;
  /** True for small square art (app icons), which is shown as an icon instead of a cover. */
  imageIsIcon?: boolean;
  /** Path under /public to a short muted loop shown instead of the still image. */
  video?: string;
  /** Accent colour of the generated visual. */
  hue: string;
}

export interface Social {
  label: string;
  href: string;
}

export interface ExperienceItem {
  company: string;
  role: string;
  period: string;
  current: boolean;
  description: string;
}

export interface Dictionary {
  meta: {
    title: string;
    description: string;
    /** Public site URL, used for absolute social-preview links. */
    domain?: string;
    ogImage?: string;
    favicon?: string;
  };
  nav: {
    links: { id: string; label: string }[];
    cta: string;
    menu: string;
    close: string;
  };
  preloader: { name: string };
  hero: {
    status: string;
    eyebrow: string;
    location: string;
    nameLines: string[];
    roles: string[];
    intro: string;
    ctaPrimary: string;
    ctaSecondary: string;
    scroll: string;
  };
  marquee: string[];
  about: {
    label: string;
    statement: string;
    /** Path under /public. Falls back to a generated portrait placeholder. */
    photo?: string;
    certifications: string[];
  };
  services: {
    label: string;
    title: string;
    items: { title: string; description: string; tags: string[] }[];
  };
  work: {
    label: string;
    title: string;
    visit: string;
    code: string;
    items: Project[];
  };
  experience: {
    label: string;
    title: string;
    present: string;
    items: ExperienceItem[];
  };
  process: {
    label: string;
    title: string;
    steps: { title: string; description: string }[];
  };
  stack: {
    label: string;
    title: string;
    groups: { title: string; items: string[] }[];
  };
  contact: {
    label: string;
    title: string;
    subtitle: string;
    email: string;
    phone?: string;
    resume?: string;
    resumeLabel: string;
    copy: string;
    copied: string;
    socials: Social[];
    localTime: string;
    backToTop: string;
    rights: string;
    built: string;
    form: Record<"title" | "name" | "reach" | "message" | "send" | "sending" | "sent" | "limited" | "failed", string>;
  };
}
