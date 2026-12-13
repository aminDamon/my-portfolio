import { closeSync, openSync, readSync } from "node:fs";
import path from "node:path";
import profileJson from "./profile.json";
import base from "./en";
import type { Dictionary, ExperienceItem, Project } from "./types";

// Server-only: reads image headers from /public at build/render time.

interface Pair {
  en?: string;
  fa?: string;
}

interface Profile {
  identity?: {
    name?: Pair;
    email?: string;
    phone?: string;
    location?: Pair;
    roles?: { en?: string[] };
    tagline?: Pair;
    status?: Pair;
  };
  about?: { bio?: Pair };
  certifications?: string[];
  socials?: Record<string, string>;
  services?: { title?: Pair; description?: Pair; tags?: string[] }[];
  projects?: {
    title?: Pair;
    category?: Pair;
    description?: Pair;
    year?: string;
    role?: string;
    tags?: string[];
    url?: string;
    links?: Project["links"];
    repo?: string;
    hue?: string;
    cover?: string;
    video?: string;
  }[];
  toolbox?: { title?: Pair; items?: string[] }[];
  experience?: { company?: string; role?: Pair; from?: string; to?: string; description?: Pair }[];
  notes?: { domain?: string };
  assets?: Record<string, string>;
}

const profile = profileJson as unknown as Profile;

const en = (pair?: Pair) => pair?.en?.trim() ?? "";
const nonEmpty = <T>(list: T[] | undefined): list is T[] => Array.isArray(list) && list.length > 0;

const SOCIAL_LABELS: Record<string, string> = {
  github: "GitHub",
  linkedin: "LinkedIn",
  telegram: "Telegram",
  instagram: "Instagram",
  x: "X",
  youtube: "YouTube",
  whatsapp: "WhatsApp",
  website: "Website",
};

const slug = (value: string, fallback: string) =>
  value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || fallback;

/** Pixel width of a PNG/JPEG under /public, or undefined when it can't be read. */
function imageWidth(publicPath: string | undefined): number | undefined {
  if (!publicPath) return undefined;
  try {
    const fd = openSync(path.join(process.cwd(), "public", publicPath), "r");
    const buf = Buffer.alloc(65536);
    const read = readSync(fd, buf, 0, buf.length, 0);
    closeSync(fd);

    if (buf.readUInt32BE(0) === 0x89504e47) return buf.readUInt32BE(16);
    if (buf[0] === 0xff && buf[1] === 0xd8) {
      let i = 2;
      while (i + 9 < read) {
        if (buf[i] !== 0xff) {
          i++;
          continue;
        }
        const marker = buf[i + 1];
        if (marker >= 0xc0 && marker <= 0xc2) return buf.readUInt16BE(i + 7);
        i += 2 + buf.readUInt16BE(i + 2);
      }
    }
  } catch {}
  return undefined;
}

function formatPhone(raw: string) {
  const m = raw.replace(/[\s-]/g, "").match(/^(\+98)(\d{3})(\d{3})(\d{4})$/);
  return m ? `${m[1]} ${m[2]} ${m[3]} ${m[4]}` : raw;
}

export function getSite(): Dictionary {
  const { identity, about, assets, notes } = profile;

  const name = en(identity?.name) || base.preloader.name;
  const roles = nonEmpty(identity?.roles?.en) ? identity!.roles!.en! : base.hero.roles;
  const tagline = en(identity?.tagline) || base.hero.intro;
  const [first, ...rest] = name.split(/\s+/);
  const location = en(identity?.location);

  const projects: Project[] = nonEmpty(profile.projects)
    ? profile.projects.map((p, i) => {
        const title = en(p.title) || `Project ${i + 1}`;
        const width = imageWidth(p.cover);
        return {
          id: slug(title, `project-${i + 1}`),
          title,
          category: en(p.category),
          year: p.year ?? "",
          description: en(p.description),
          tags: p.tags ?? [],
          href: p.url || undefined,
          links: p.links,
          repo: p.repo || undefined,
          role: p.role || undefined,
          image: p.cover || undefined,
          imageIsIcon: width !== undefined && width < 700,
          video: p.video || undefined,
          hue: p.hue || "#ff5a1f",
        };
      })
    : base.work.items;

  const experience: ExperienceItem[] = (profile.experience ?? []).map((x) => {
    const to = x.to?.trim() ?? "";
    return {
      company: x.company ?? "",
      role: en(x.role),
      period: [x.from?.trim(), to].filter(Boolean).join(" — "),
      current: /^(present|now|current)$/i.test(to),
      description: en(x.description),
    };
  });

  const socials = Object.entries(profile.socials ?? {})
    .filter(([, href]) => href)
    .map(([key, href]) => ({ label: SOCIAL_LABELS[key] ?? key, href }));

  let domain = notes?.domain?.trim();
  try {
    if (domain) domain = new URL(domain).origin;
  } catch {
    domain = undefined;
  }

  return {
    ...base,
    meta: {
      title: `${name} — ${roles.slice(0, 2).join(" & ")}`,
      description: `${name}: ${tagline}`,
      domain: domain || undefined,
      ogImage: assets?.ogImage,
      favicon: assets?.favicon,
    },
    preloader: { name },
    hero: {
      ...base.hero,
      status: en(identity?.status) || base.hero.status,
      location: location ? `Based in ${location}` : base.hero.location,
      nameLines: rest.length ? [first, rest.join(" ")] : [first],
      roles,
      intro: tagline,
    },
    about: {
      ...base.about,
      statement: en(about?.bio) || base.about.statement,
      photo: assets?.photo,
      certifications: profile.certifications ?? [],
    },
    services: {
      ...base.services,
      items: nonEmpty(profile.services)
        ? profile.services.map((s) => ({
            title: en(s.title),
            description: en(s.description),
            tags: s.tags ?? [],
          }))
        : base.services.items,
    },
    work: {
      ...base.work,
      title: projects.length === 1 ? "Featured project" : base.work.title,
      items: projects,
    },
    experience: { ...base.experience, items: experience },
    stack: {
      ...base.stack,
      groups: nonEmpty(profile.toolbox)
        ? profile.toolbox.map((g) => ({ title: en(g.title), items: g.items ?? [] }))
        : base.stack.groups,
    },
    contact: {
      ...base.contact,
      email: identity?.email || base.contact.email,
      phone: identity?.phone ? formatPhone(identity.phone) : undefined,
      resume: assets?.resume,
      socials,
    },
  };
}
