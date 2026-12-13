import saved from "@/content/profile.json";
import type { Project } from "@/content/types";

export const draftKey = `portfolio-setup-draft-${saved.updatedAt}`;

export interface ProjectInput {
  titleEn: string;
  categoryEn: string;
  year: string;
  descEn: string;
  tags: string;
  url: string;
  links: NonNullable<Project["links"]>;
  repo: string;
  role: string;
  hue: string;
}

export interface ServiceInput {
  titleEn: string;
  descEn: string;
  tags: string;
}

export interface ToolboxInput {
  titleEn: string;
  items: string;
}

export interface ExperienceInput {
  company: string;
  roleEn: string;
  from: string;
  to: string;
  descEn: string;
}

export interface TestimonialInput {
  quote: string;
  name: string;
  role: string;
}

export interface ProfileInput {
  identity: {
    nameEn: string;
    email: string;
    phone: string;
    locationEn: string;
    rolesEn: string;
    taglineEn: string;
    statusEn: string;
  };
  about: { bioEn: string };
  socials: Record<SocialKey, string>;
  services: ServiceInput[];
  projects: ProjectInput[];
  toolbox: ToolboxInput[];
  experience: ExperienceInput[];
  certifications: string;
  testimonials: TestimonialInput[];
  notes: { domain: string; colorPreference: string; extra: string };
}

export const SOCIAL_KEYS = [
  "github",
  "linkedin",
  "telegram",
  "instagram",
  "x",
  "youtube",
  "whatsapp",
  "website",
] as const;
export type SocialKey = (typeof SOCIAL_KEYS)[number];

export const SOCIAL_LABELS: Record<SocialKey, string> = {
  github: "GitHub",
  linkedin: "LinkedIn",
  telegram: "Telegram",
  instagram: "Instagram",
  x: "X (Twitter)",
  youtube: "YouTube",
  whatsapp: "WhatsApp",
  website: "وب‌سایت دیگر",
};

/** Keys of the files the form can upload. Project files use `project:<index>:cover|video`. */
export const FILE_KEYS = {
  photo: "photo",
  ogImage: "ogImage",
  logo: "logo",
  favicon: "favicon",
  resume: "resume",
} as const;

export const emptyProject = (): ProjectInput => ({
  titleEn: "",
  categoryEn: "",
  year: "",
  descEn: "",
  tags: "",
  url: "",
  links: [],
  repo: "",
  role: "",
  hue: "#ff5a1f",
});

export const emptyService = (): ServiceInput => ({
  titleEn: "",
  descEn: "",
  tags: "",
});

export const emptyToolbox = (): ToolboxInput => ({ titleEn: "", items: "" });

export const emptyExperience = (): ExperienceInput => ({
  company: "",
  roleEn: "",
  from: "",
  to: "",
  descEn: "",
});

export const emptyTestimonial = (): TestimonialInput => ({ quote: "", name: "", role: "" });

/** Starts from the current site copy so you only verify and correct instead of retyping. */
export function defaultProfile(): ProfileInput {
  return {
    identity: {
      nameEn: saved.identity.name.en,
      email: saved.identity.email,
      phone: saved.identity.phone,
      locationEn: saved.identity.location.en,
      rolesEn: saved.identity.roles.en.join("\n"),
      taglineEn: saved.identity.tagline.en,
      statusEn: saved.identity.status.en,
    },
    about: { bioEn: saved.about.bio.en },
    socials: {
      github: "",
      linkedin: "",
      telegram: "",
      instagram: "",
      x: "",
      youtube: "",
      whatsapp: "",
      website: "",
      ...(saved.socials as Partial<Record<SocialKey, string>>),
    },
    services: saved.services.map((item) => ({
      titleEn: item.title.en,
      descEn: item.description.en,
      tags: item.tags.join(", "),
    })),
    projects: saved.projects.map((p) => ({
      titleEn: p.title.en,
      categoryEn: p.category.en,
      year: p.year,
      descEn: p.description.en,
      tags: p.tags.join(", "),
      url: p.url,
      links: p.links ?? [],
      repo: p.repo,
      role: p.role,
      hue: p.hue,
    })),
    toolbox: saved.toolbox.map((g) => ({
      titleEn: g.title.en,
      items: g.items.join(", "),
    })),
    experience: saved.experience.map((item) => ({
      company: item.company,
      roleEn: item.role.en,
      from: item.from,
      to: item.to,
      descEn: item.description.en,
    })),
    certifications: saved.certifications.join("\n"),
    testimonials: saved.testimonials,
    notes: saved.notes,
  };
}
