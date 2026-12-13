import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ROOT = process.cwd();
const UPLOADS = path.join(ROOT, "public", "uploads");
const PROFILE_FILE = path.join(ROOT, "src", "content", "profile.json");

const MB = 1024 * 1024;
const IMAGE: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};
const RULES: { test: RegExp; types: Record<string, string>; max: number }[] = [
  { test: /^(photo|ogImage)$/, types: IMAGE, max: 10 * MB },
  { test: /^logo$/, types: { ...IMAGE, "image/svg+xml": "svg" }, max: 5 * MB },
  {
    test: /^favicon$/,
    types: { ...IMAGE, "image/svg+xml": "svg", "image/x-icon": "ico", "image/vnd.microsoft.icon": "ico" },
    max: 2 * MB,
  },
  { test: /^resume$/, types: { "application/pdf": "pdf" }, max: 10 * MB },
  { test: /^project:\d{1,2}:cover$/, types: IMAGE, max: 10 * MB },
  { test: /^project:\d{1,2}:video$/, types: { "video/mp4": "mp4", "video/webm": "webm" }, max: 100 * MB },
];

const obj = (v: unknown): Record<string, unknown> =>
  v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {};
const arr = (v: unknown, max: number) => (Array.isArray(v) ? v.slice(0, max).map(obj) : []);
const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const list = (v: unknown) =>
  str(v)
    .split(/[,،\n]/)
    .map((x) => x.trim())
    .filter(Boolean);
const pair = (en: unknown, fa: unknown) => ({ en: str(en), fa: str(fa) });
const slug = (v: string, fallback: string) =>
  v.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || fallback;

/** Only the local dev machine may write to the project. */
function isLocalRequest(req: Request) {
  if (process.env.NODE_ENV === "production") return false;
  const host = req.headers.get("host") ?? "";
  try {
    const { hostname } = new URL(`http://${host}`);
    if (!["localhost", "127.0.0.1", "[::1]"].includes(hostname)) return false;
    const origin = req.headers.get("origin");
    return !origin || new URL(origin).host === host;
  } catch {
    return false;
  }
}

async function readPrevious(): Promise<{ assets?: Record<string, string>; projects?: { cover?: string; video?: string }[] }> {
  try {
    return JSON.parse(await readFile(PROFILE_FILE, "utf8"));
  } catch {
    return {};
  }
}

async function removeIfStale(previous: string | undefined, next: string | undefined) {
  if (!previous || previous === next || !previous.startsWith("/uploads/")) return;
  try {
    await unlink(path.join(ROOT, "public", previous));
  } catch {}
}

export async function POST(req: Request) {
  if (!isLocalRequest(req)) {
    return Response.json({ ok: false, error: "Not available" }, { status: 404 });
  }

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return Response.json({ ok: false, error: "Invalid form data" }, { status: 400 });
  }

  let input: Record<string, unknown>;
  try {
    input = obj(JSON.parse(String(form.get("data") ?? "{}")));
  } catch {
    return Response.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }

  const previous = await readPrevious();
  const projectsIn = arr(input.projects, 30);

  const assets: Record<string, string> = { ...(previous.assets ?? {}) };
  const projectAssets: { cover?: string; video?: string }[] = projectsIn.map((_, i) => ({
    cover: previous.projects?.[i]?.cover,
    video: previous.projects?.[i]?.video,
  }));
  const saved: string[] = [];

  await mkdir(path.join(UPLOADS, "projects"), { recursive: true });

  for (const [field, value] of form.entries()) {
    if (!field.startsWith("file:") || typeof value === "string") continue;
    const key = field.slice(5);
    const rule = RULES.find((r) => r.test.test(key));
    if (!rule) return Response.json({ ok: false, error: `Unknown file field: ${key}` }, { status: 400 });

    const ext = rule.types[value.type];
    if (!ext) return Response.json({ ok: false, error: `${key}: unsupported type ${value.type || "unknown"}` }, { status: 400 });
    if (value.size > rule.max) {
      return Response.json({ ok: false, error: `${key}: file is larger than ${rule.max / MB} MB` }, { status: 400 });
    }

    const project = key.match(/^project:(\d+):(cover|video)$/);
    let publicPath: string;
    if (project) {
      const index = Number(project[1]);
      if (index >= projectsIn.length) continue;
      const name = slug(str(projectsIn[index].titleEn), `project-${index + 1}`);
      publicPath = `/uploads/projects/${name}-${project[2]}.${ext}`;
      await removeIfStale(projectAssets[index][project[2] as "cover" | "video"], publicPath);
      projectAssets[index][project[2] as "cover" | "video"] = publicPath;
    } else {
      publicPath = `/uploads/${key}.${ext}`;
      await removeIfStale(assets[key], publicPath);
      assets[key] = publicPath;
    }

    await writeFile(path.join(ROOT, "public", publicPath), Buffer.from(await value.arrayBuffer()));
    saved.push(`public${publicPath}`);
  }

  const identity = obj(input.identity);
  const about = obj(input.about);
  const notes = obj(input.notes);

  const profile = {
    updatedAt: new Date().toISOString(),
    identity: {
      name: pair(identity.nameEn, identity.nameFa),
      email: str(identity.email),
      phone: str(identity.phone),
      location: pair(identity.locationEn, identity.locationFa),
      roles: { en: list(identity.rolesEn), fa: list(identity.rolesFa) },
      tagline: pair(identity.taglineEn, identity.taglineFa),
      status: pair(identity.statusEn, identity.statusFa),
    },
    about: { bio: pair(about.bioEn, about.bioFa) },
    certifications: list(input.certifications),
    socials: Object.fromEntries(
      Object.entries(obj(input.socials))
        .map(([k, v]) => [k, str(v)] as const)
        .filter(([, v]) => v !== ""),
    ),
    services: arr(input.services, 12).map((s) => ({
      title: pair(s.titleEn, s.titleFa),
      description: pair(s.descEn, s.descFa),
      tags: list(s.tags),
    })),
    projects: projectsIn.map((p, i) => ({
      title: pair(p.titleEn, p.titleFa),
      category: pair(p.categoryEn, p.categoryFa),
      description: pair(p.descEn, p.descFa),
      year: str(p.year),
      role: str(p.role),
      tags: list(p.tags),
      url: str(p.url),
      links: arr(p.links, 20)
        .map((link) => ({ label: str(link.label), href: str(link.href) }))
        .filter((link) => link.label && /^https?:\/\//i.test(link.href)),
      repo: str(p.repo),
      hue: /^#[0-9a-f]{6}$/i.test(str(p.hue)) ? str(p.hue) : "#ff5a1f",
      ...projectAssets[i],
    })),
    toolbox: arr(input.toolbox, 12).map((g) => ({
      title: pair(g.titleEn, g.titleFa),
      items: list(g.items),
    })),
    experience: arr(input.experience, 20)
      .map((x) => ({
        company: str(x.company),
        role: pair(x.roleEn, x.roleFa),
        from: str(x.from),
        to: str(x.to),
        description: pair(x.descEn, x.descFa),
      }))
      .filter((x) => x.company || x.role.en || x.role.fa),
    testimonials: arr(input.testimonials, 12)
      .map((t) => ({ quote: str(t.quote), name: str(t.name), role: str(t.role) }))
      .filter((t) => t.quote),
    notes: {
      domain: str(notes.domain),
      colorPreference: str(notes.colorPreference),
      extra: str(notes.extra),
    },
    assets,
  };

  await writeFile(PROFILE_FILE, JSON.stringify(profile, null, 2) + "\n", "utf8");
  saved.unshift("src/content/profile.json");

  return Response.json({ ok: true, saved });
}
