"use client";

import { useEffect, useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import {
  AddButton,
  Area,
  Field,
  FileField,
  EnText,
  RepeaterCard,
  Section,
  Text,
} from "./fields";
import {
  defaultProfile,
  draftKey,
  emptyExperience,
  emptyProject,
  emptyService,
  emptyTestimonial,
  emptyToolbox,
  FILE_KEYS,
  SOCIAL_KEYS,
  SOCIAL_LABELS,
  type ProfileInput,
} from "./schema";

const IMAGE = "image/jpeg,image/png,image/webp,image/avif";

type Status =
  | { kind: "idle" }
  | { kind: "saving" }
  | { kind: "done"; saved: string[] }
  | { kind: "error"; message: string };

function loadDraft(): ProfileInput {
  const base = defaultProfile();
  try {
    const raw = localStorage.getItem(draftKey);
    if (!raw) return base;
    const saved = JSON.parse(raw) as Partial<ProfileInput>;
    return { ...base, ...saved };
  } catch {
    return base;
  }
}

const SECTIONS = [
  ["identity", "هویت"],
  ["photos", "عکس و فایل"],
  ["about", "درباره"],
  ["socials", "لینک‌ها"],
  ["services", "خدمات"],
  ["projects", "پروژه‌ها"],
  ["toolbox", "مهارت‌ها"],
  ["experience", "سوابق"],
  ["testimonials", "نظرات"],
  ["notes", "ترجیحات"],
] as const;

export default function SetupForm() {
  const [profile, setProfile] = useState<ProfileInput>(loadDraft);
  const [files, setFiles] = useState<Record<string, File>>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  // Autosave the text answers so closing the tab never loses work (files can't be stored).
  useEffect(() => {
    const id = window.setTimeout(() => {
      try {
        localStorage.setItem(draftKey, JSON.stringify(profile));
      } catch {}
    }, 400);
    return () => window.clearTimeout(id);
  }, [profile]);

  const identity = (patch: Partial<ProfileInput["identity"]>) =>
    setProfile((p) => ({ ...p, identity: { ...p.identity, ...patch } }));

  const patchItem = <K extends "services" | "projects" | "toolbox" | "experience" | "testimonials">(
    key: K,
    index: number,
    patch: Partial<ProfileInput[K][number]>,
  ) =>
    setProfile((p) => ({
      ...p,
      [key]: p[key].map((item, i) => (i === index ? { ...item, ...patch } : item)),
    }));

  const removeItem = (key: "services" | "projects" | "toolbox" | "experience" | "testimonials", index: number) =>
    setProfile((p) => ({ ...p, [key]: p[key].filter((_, i) => i !== index) }));

  const setFile = (key: string, file: File | undefined) =>
    setFiles((prev) => {
      const next = { ...prev };
      if (file) next[key] = file;
      else delete next[key];
      return next;
    });

  // Removing a project shifts later indexes, so its uploaded files must move with it.
  const removeProject = (index: number) => {
    removeItem("projects", index);
    setFiles((prev) => {
      const next: Record<string, File> = {};
      for (const [key, file] of Object.entries(prev)) {
        const m = key.match(/^project:(\d+):(.+)$/);
        if (!m) next[key] = file;
        else {
          const i = Number(m[1]);
          if (i < index) next[key] = file;
          else if (i > index) next[`project:${i - 1}:${m[2]}`] = file;
        }
      }
      return next;
    });
  };

  const checklist = useMemo(
    () => [
      { label: "نام (انگلیسی)", done: profile.identity.nameEn.trim() !== "" },
      { label: "ایمیل", done: /\S+@\S+\.\S+/.test(profile.identity.email) },
      { label: "عکس پرتره", done: Boolean(files[FILE_KEYS.photo]) },
      { label: "متن درباره‌ی من", done: profile.about.bioEn.trim() !== "" },
      { label: "حداقل یک پروژه", done: profile.projects.some((p) => p.titleEn.trim() !== "") },
      { label: "حداقل یک لینک شبکه‌ی اجتماعی", done: SOCIAL_KEYS.some((k) => profile.socials[k].trim() !== "") },
    ],
    [profile, files],
  );
  const doneCount = checklist.filter((c) => c.done).length;

  const save = async () => {
    setStatus({ kind: "saving" });
    try {
      const body = new FormData();
      body.append("data", JSON.stringify(profile));
      for (const [key, file] of Object.entries(files)) body.append(`file:${key}`, file);

      const res = await fetch("/api/setup", { method: "POST", body });
      const json = (await res.json()) as { ok?: boolean; saved?: string[]; error?: string };
      if (!res.ok || !json.ok) throw new Error(json.error ?? `HTTP ${res.status}`);
      setStatus({ kind: "done", saved: json.saved ?? [] });
    } catch (error) {
      setStatus({ kind: "error", message: error instanceof Error ? error.message : "خطای نامشخص" });
    }
  };

  const download = () => {
    const blob = new Blob([JSON.stringify(profile, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "profile-draft.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const resetDraft = () => {
    if (!window.confirm("همه‌ی پاسخ‌های ذخیره‌شده پاک و فرم به حالت اولیه برگردانده شود؟")) return;
    try {
      localStorage.removeItem(draftKey);
    } catch {}
    setProfile(defaultProfile());
    setFiles({});
    setStatus({ kind: "idle" });
  };

  return (
    <div className="mx-auto max-w-4xl px-5 pb-40 pt-12 md:px-8">
      <header className="mb-10">
        <p className="mb-3 font-mono text-xs uppercase tracking-[0.25em] text-accent" dir="ltr">
          Setup · Local only
        </p>
        <h1 className="text-4xl font-black md:text-5xl">اطلاعات وب‌سایت شخصی</h1>
        <p className="mt-5 max-w-2xl leading-8 text-bone/70">
          هر چیزی که این‌جا می‌نویسید و هر فایلی که انتخاب می‌کنید فقط روی کامپیوتر خودتان، داخل پوشه‌ی
          پروژه، ذخیره می‌شود و جایی ارسال نمی‌شود. فیلدهای ستاره‌دار مهم‌ترند و بقیه اختیاری‌اند؛ هر چه خالی
          بماند از سایت حذف می‌شود. متن‌های پیش‌پر از پیش‌نویس قبلی آمده‌اند و حتماً باید بررسی شوند.
        </p>
        <nav className="mt-8 flex flex-wrap gap-2" aria-label="بخش‌ها">
          {SECTIONS.map(([id, label], i) => (
            <a
              key={id}
              href={`#${id}`}
              className="rounded-full border border-line px-4 py-1.5 text-xs text-bone/80 transition-colors hover:border-accent hover:text-accent"
            >
              {String(i + 1).padStart(2, "0")} · {label}
            </a>
          ))}
        </nav>
      </header>

      {/* 01 */}
      <Section id="identity" index="01" title="هویت و اطلاعات تماس" hint="متن‌ها را به انگلیسی بنویسید؛ سایت فقط انگلیسی است.">
        <EnText
          label="نام کامل"
          required
          en={profile.identity.nameEn}
          onEn={(v) => identity({ nameEn: v })}
        />
        <div className="grid gap-5 md:grid-cols-2">
          <Field label="ایمیل" required hint="روی دکمه‌ی اصلی بخش تماس نمایش داده می‌شود.">
            <Text ltr type="email" value={profile.identity.email} onChange={(v) => identity({ email: v })} />
          </Field>
          <Field label="تلفن / واتس‌اپ" hint="اختیاری. خالی بماند نمایش داده نمی‌شود.">
            <Text ltr value={profile.identity.phone} onChange={(v) => identity({ phone: v })} placeholder="+98 ..." />
          </Field>
        </div>
        <EnText
          label="محل زندگی / کار"
          en={profile.identity.locationEn}
          onEn={(v) => identity({ locationEn: v })}
          hint="مثلاً «تهران، ایران». فقط همان‌قدر که می‌خواهید عمومی باشد."
        />
        <EnText
          label="عنوان‌های شغلی (هر خط یک عنوان)"
          multiline
          rows={4}
          en={profile.identity.rolesEn}
          onEn={(v) => identity({ rolesEn: v })}
          hint="در Hero به‌صورت چرخشی نمایش داده می‌شوند."
        />
        <EnText
          label="جمله‌ی معرفی کوتاه (زیر نام)"
          multiline
          rows={3}
          en={profile.identity.taglineEn}
          onEn={(v) => identity({ taglineEn: v })}
        />
        <EnText
          label="وضعیت همکاری"
          en={profile.identity.statusEn}
          onEn={(v) => identity({ statusEn: v })}
          hint="مثلاً «آماده‌ی پذیرش پروژه‌ی جدید». اگر الان پروژه نمی‌پذیرید این‌جا را عوض کنید."
        />
      </Section>

      {/* 02 */}
      <Section
        id="photos"
        index="02"
        title="عکس‌ها و فایل‌ها"
        hint="فایل‌ها در public/uploads ذخیره می‌شوند. اگر عکسی ندارید فعلاً خالی بگذارید؛ سایت با طرح جایگزین کار می‌کند."
      >
        <FileField
          label="عکس پرتره"
          required
          accept={IMAGE}
          file={files[FILE_KEYS.photo]}
          onChange={(f) => setFile(FILE_KEYS.photo, f)}
          hint="عمودی با نسبت تقریبی ۴ به ۵، حداقل ۱۲۰۰ پیکسل عرض، نور خوب و پس‌زمینه‌ی ساده. JPG/PNG/WebP، تا ۱۰ مگابایت."
        />
        <FileField
          label="تصویر اشتراک‌گذاری (Open Graph)"
          accept={IMAGE}
          file={files[FILE_KEYS.ogImage]}
          onChange={(f) => setFile(FILE_KEYS.ogImage, f)}
          hint="تصویری که هنگام ارسال لینک در تلگرام و لینکدین دیده می‌شود. اندازه‌ی ایده‌آل ۱۲۰۰×۶۳۰. اگر ندارید خودم می‌سازم."
        />
        <div className="grid gap-6 md:grid-cols-2">
          <FileField
            label="لوگو / مونوگرام"
            accept={`${IMAGE},image/svg+xml`}
            file={files[FILE_KEYS.logo]}
            onChange={(f) => setFile(FILE_KEYS.logo, f)}
            hint="ترجیحاً SVG یا PNG شفاف. اختیاری."
          />
          <FileField
            label="فاوآیکون"
            accept={`${IMAGE},image/svg+xml,image/x-icon`}
            file={files[FILE_KEYS.favicon]}
            onChange={(f) => setFile(FILE_KEYS.favicon, f)}
            hint="مربع، حداقل ۵۱۲×۵۱۲. اختیاری."
          />
        </div>
        <FileField
          label="رزومه (PDF)"
          accept="application/pdf"
          file={files[FILE_KEYS.resume]}
          onChange={(f) => setFile(FILE_KEYS.resume, f)}
          hint="برای دکمه‌ی «دانلود رزومه». اختیاری؛ تا ۱۰ مگابایت."
        />
      </Section>

      {/* 03 */}
      <Section id="about" index="03" title="درباره‌ی شما" hint="چند جمله، به زبان خودتان. مشتری با خواندن این بخش تصمیم می‌گیرد پیام بدهد یا نه.">
        <EnText
          label="متن درباره‌ی من"
          required
          multiline
          rows={6}
          en={profile.about.bioEn}
          onEn={(v) => setProfile((p) => ({ ...p, about: { ...p.about, bioEn: v } }))}
        />
        <Field label="گواهینامه‌ها و مدارک (هر خط یکی)" hint="مثلاً CCNA، Security+ ... فقط مواردی که واقعاً دارید.">
          <Area
            ltr
            rows={3}
            value={profile.certifications}
            onChange={(v) => setProfile((p) => ({ ...p, certifications: v }))}
          />
        </Field>
      </Section>

      {/* 04 */}
      <Section id="socials" index="04" title="لینک‌ها" hint="آدرس کامل پروفایل را بگذارید. موارد خالی در سایت نمایش داده نمی‌شوند.">
        <div className="grid gap-5 md:grid-cols-2">
          {SOCIAL_KEYS.map((key) => (
            <Field key={key} label={SOCIAL_LABELS[key]}>
              <Text
                ltr
                value={profile.socials[key]}
                onChange={(v) => setProfile((p) => ({ ...p, socials: { ...p.socials, [key]: v } }))}
                placeholder={key === "telegram" ? "https://t.me/username" : "https://..."}
              />
            </Field>
          ))}
        </div>
      </Section>

      {/* 05 */}
      <Section id="services" index="05" title="خدمات" hint="۳ تا ۵ خدمتی که می‌خواهید برایتان پروژه بیاورد.">
        {profile.services.map((s, i) => (
          <RepeaterCard key={i} title={`خدمت ${i + 1}`} onRemove={() => removeItem("services", i)}>
            <EnText
              label="عنوان"
              en={s.titleEn}
              onEn={(v) => patchItem("services", i, { titleEn: v })}
            />
            <EnText
              label="توضیح"
              multiline
              rows={3}
              en={s.descEn}
              onEn={(v) => patchItem("services", i, { descEn: v })}
            />
            <Field label="فناوری‌ها (با ویرگول جدا کنید)">
              <Text ltr value={s.tags} onChange={(v) => patchItem("services", i, { tags: v })} />
            </Field>
          </RepeaterCard>
        ))}
        <AddButton onClick={() => setProfile((p) => ({ ...p, services: [...p.services, emptyService()] }))}>
          افزودن خدمت
        </AddButton>
      </Section>

      {/* 06 */}
      <Section
        id="projects"
        index="06"
        title="پروژه‌ها"
        hint="مهم‌ترین بخش برای جذب پروژه. برای هر پروژه یک تصویر کاور (نسبت ۱۶ به ۱۰، حداقل ۱۶۰۰ پیکسل) و در صورت امکان یک ویدیوی کوتاه بدهید. پیش‌پر بودن به معنی تأییدشده بودن نیست؛ همه را بررسی کنید."
      >
        {profile.projects.map((p, i) => (
          <RepeaterCard key={i} title={`پروژه ${i + 1}`} onRemove={() => removeProject(i)}>
            <EnText
              label="نام پروژه"
              required
              en={p.titleEn}
              onEn={(v) => patchItem("projects", i, { titleEn: v })}
            />
            <EnText
              label="دسته / نوع"
              en={p.categoryEn}
              onEn={(v) => patchItem("projects", i, { categoryEn: v })}
            />
            <EnText
              label="توضیح (۱ تا ۳ جمله: مسئله، کار شما، نتیجه)"
              multiline
              rows={4}
              en={p.descEn}
              onEn={(v) => patchItem("projects", i, { descEn: v })}
            />
            <div className="grid gap-5 md:grid-cols-3">
              <Field label="سال">
                <Text ltr value={p.year} onChange={(v) => patchItem("projects", i, { year: v })} placeholder="2024" />
              </Field>
              <Field label="نقش شما" className="md:col-span-2">
                <Text ltr value={p.role} onChange={(v) => patchItem("projects", i, { role: v })} placeholder="Full-stack developer" />
              </Field>
            </div>
            <Field label="فناوری‌ها (با ویرگول جدا کنید)">
              <Text ltr value={p.tags} onChange={(v) => patchItem("projects", i, { tags: v })} placeholder="Next.js, React, Node.js" />
            </Field>
            <div className="grid gap-5 md:grid-cols-2">
              <Field label="لینک پروژه (زنده)" hint="خالی بماند، دکمه‌ی بازدید نمایش داده نمی‌شود.">
                <Text ltr value={p.url} onChange={(v) => patchItem("projects", i, { url: v })} placeholder="https://" />
              </Field>
              <Field label="لینک کد (GitHub)">
                <Text ltr value={p.repo} onChange={(v) => patchItem("projects", i, { repo: v })} placeholder="https://github.com/..." />
              </Field>
            </div>
            {(p.links ?? []).map((link, j) => (
              <div key={j} className="grid items-end gap-3 md:grid-cols-[1fr_2fr_auto]">
                <Field label="عنوان لینک">
                  <Text ltr value={link.label} onChange={(label) => patchItem("projects", i, {
                    links: p.links.map((item, k) => k === j ? { ...item, label } : item),
                  })} />
                </Field>
                <Field label="آدرس لینک">
                  <Text ltr value={link.href} onChange={(href) => patchItem("projects", i, {
                    links: p.links.map((item, k) => k === j ? { ...item, href } : item),
                  })} placeholder="https://" />
                </Field>
                <button type="button" className="p-3 text-sm text-mute" onClick={() => patchItem("projects", i, {
                  links: p.links.filter((_, k) => k !== j),
                })}>حذف لینک</button>
              </div>
            ))}
            <AddButton onClick={() => patchItem("projects", i, {
              links: [...(p.links ?? []), { label: "", href: "" }],
            })}>افزودن لینک اپ یا سامانه</AddButton>
            <div className="grid gap-6 md:grid-cols-2">
              <FileField
                label="تصویر کاور"
                accept={IMAGE}
                file={files[`project:${i}:cover`]}
                onChange={(f) => setFile(`project:${i}:cover`, f)}
                hint="اسکرین‌شات یا طرح اصلی پروژه."
              />
              <FileField
                label="ویدیوی نمایشی (اختیاری)"
                accept="video/mp4,video/webm"
                file={files[`project:${i}:video`]}
                onChange={(f) => setFile(`project:${i}:video`, f)}
                hint="mp4 یا webm، ۱۰ تا ۲۰ ثانیه، ترجیحاً زیر ۲۰ مگابایت."
              />
            </div>
            <Field label="رنگ تأکید پروژه" hint="اگر تصویر ندارید، طرح جایگزین با این رنگ ساخته می‌شود.">
              <input
                type="color"
                value={p.hue}
                onChange={(e) => patchItem("projects", i, { hue: e.target.value })}
                className="h-11 w-24 cursor-pointer rounded-lg border border-line bg-ink-2 p-1"
              />
            </Field>
          </RepeaterCard>
        ))}
        <AddButton onClick={() => setProfile((p) => ({ ...p, projects: [...p.projects, emptyProject()] }))}>
          افزودن پروژه
        </AddButton>
      </Section>

      {/* 07 */}
      <Section id="toolbox" index="07" title="مهارت‌ها و ابزارها" hint="گروه‌بندی دلخواه؛ ابزارها را با ویرگول جدا کنید.">
        {profile.toolbox.map((g, i) => (
          <RepeaterCard key={i} title={`گروه ${i + 1}`} onRemove={() => removeItem("toolbox", i)}>
            <EnText
              label="نام گروه"
              en={g.titleEn}
              onEn={(v) => patchItem("toolbox", i, { titleEn: v })}
            />
            <Field label="ابزارها">
              <Area ltr rows={2} value={g.items} onChange={(v) => patchItem("toolbox", i, { items: v })} />
            </Field>
          </RepeaterCard>
        ))}
        <AddButton onClick={() => setProfile((p) => ({ ...p, toolbox: [...p.toolbox, emptyToolbox()] }))}>
          افزودن گروه
        </AddButton>
      </Section>

      {/* 08 */}
      <Section
        id="experience"
        index="08"
        title="سوابق کاری"
        hint="در بخش Experience سایت به‌صورت تایم‌لاین نمایش داده می‌شود. اگر «شرح کار» را خالی بگذارید یک متن آزمایشی جایگزین آن می‌شود."
      >
        {profile.experience.map((x, i) => (
          <RepeaterCard key={i} title={`سابقه ${i + 1}`} onRemove={() => removeItem("experience", i)}>
            <div className="grid gap-5 md:grid-cols-3">
              <Field label="شرکت / کارفرما" className="md:col-span-1">
                <Text ltr value={x.company} onChange={(v) => patchItem("experience", i, { company: v })} />
              </Field>
              <Field label="از (سال/ماه)">
                <Text ltr value={x.from} onChange={(v) => patchItem("experience", i, { from: v })} placeholder="2021" />
              </Field>
              <Field label="تا" hint="برای سابقه‌ی جاری بنویسید Present">
                <Text ltr value={x.to} onChange={(v) => patchItem("experience", i, { to: v })} placeholder="Present" />
              </Field>
            </div>
            <EnText
              label="سمت"
              en={x.roleEn}
              onEn={(v) => patchItem("experience", i, { roleEn: v })}
            />
            <EnText
              label="شرح کار"
              multiline
              rows={3}
              en={x.descEn}
              onEn={(v) => patchItem("experience", i, { descEn: v })}
            />
          </RepeaterCard>
        ))}
        <AddButton onClick={() => setProfile((p) => ({ ...p, experience: [...p.experience, emptyExperience()] }))}>
          افزودن سابقه
        </AddButton>
      </Section>

      {/* 09 */}
      <Section
        id="testimonials"
        index="09"
        title="نظر مشتریان"
        hint="اختیاری ولی اثرگذار. فقط نظری را بنویسید که مشتری اجازه‌ی انتشارش را داده است."
      >
        {profile.testimonials.map((t, i) => (
          <RepeaterCard key={i} title={`نظر ${i + 1}`} onRemove={() => removeItem("testimonials", i)}>
            <Field label="متن نظر">
              <Area rows={3} value={t.quote} onChange={(v) => patchItem("testimonials", i, { quote: v })} />
            </Field>
            <div className="grid gap-5 md:grid-cols-2">
              <Field label="نام">
                <Text value={t.name} onChange={(v) => patchItem("testimonials", i, { name: v })} />
              </Field>
              <Field label="سمت / شرکت">
                <Text value={t.role} onChange={(v) => patchItem("testimonials", i, { role: v })} />
              </Field>
            </div>
          </RepeaterCard>
        ))}
        <AddButton onClick={() => setProfile((p) => ({ ...p, testimonials: [...p.testimonials, emptyTestimonial()] }))}>
          افزودن نظر
        </AddButton>
      </Section>

      {/* 10 */}
      <Section id="notes" index="10" title="ترجیحات و توضیحات" hint="هر چیزی که می‌خواهید در طراحی لحاظ کنم.">
        <div className="grid gap-5 md:grid-cols-2">
          <Field label="دامنه‌ی سایت" hint="اگر دامنه دارید (برای متای سئو و sitemap).">
            <Text ltr value={profile.notes.domain} onChange={(v) => setProfile((p) => ({ ...p, notes: { ...p.notes, domain: v } }))} placeholder="https://aminhadi.com" />
          </Field>
          <Field label="ترجیح رنگ" hint="مثلاً «همین نارنجی»، «سبز»، «سفید و مینیمال».">
            <Text value={profile.notes.colorPreference} onChange={(v) => setProfile((p) => ({ ...p, notes: { ...p.notes, colorPreference: v } }))} />
          </Field>
        </div>
        <Field label="توضیحات اضافه">
          <Area rows={4} value={profile.notes.extra} onChange={(v) => setProfile((p) => ({ ...p, notes: { ...p.notes, extra: v } }))} />
        </Field>
      </Section>

      {/* Sticky action bar */}
      <div className="fixed inset-x-0 bottom-0 z-50 border-t border-line bg-ink/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center gap-x-6 gap-y-3 px-5 py-4 md:px-8">
          <div className="min-w-[14rem] flex-1">
            <div className="flex items-center justify-between text-xs text-mute">
              <span>موارد ضروری</span>
              <span dir="ltr">
                {doneCount} / {checklist.length}
              </span>
            </div>
            <div className="mt-2 h-1 overflow-hidden rounded-full bg-line">
              <div
                className="h-full bg-accent transition-[width] duration-500"
                style={{ width: `${(doneCount / checklist.length) * 100}%` }}
              />
            </div>
            {doneCount < checklist.length && (
              <p className="mt-2 text-[11px] text-mute">
                مانده: {checklist.filter((c) => !c.done).map((c) => c.label).join("، ")}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={resetDraft}
              className="rounded-full px-3 py-2 text-xs text-mute transition-colors hover:text-red-400"
            >
              پاک‌سازی
            </button>
            <button
              type="button"
              onClick={download}
              className="rounded-full border border-line px-4 py-2 text-xs transition-colors hover:border-bone/50"
            >
              دانلود JSON
            </button>
            <button
              type="button"
              onClick={save}
              disabled={status.kind === "saving"}
              className={cn(
                "rounded-full bg-accent px-6 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-bone disabled:opacity-60",
              )}
            >
              {status.kind === "saving" ? "در حال ذخیره…" : "ذخیره در پروژه"}
            </button>
          </div>
        </div>

        {status.kind === "done" && (
          <div className="border-t border-line bg-ink-2 px-5 py-3 text-sm md:px-8">
            <div className="mx-auto max-w-4xl">
              <p className="font-medium text-accent">ذخیره شد. حالا در چت به من بگویید «فرم پر شد».</p>
              <ul className="mt-1 text-xs leading-6 text-mute" dir="ltr">
                {status.saved.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </div>
          </div>
        )}
        {status.kind === "error" && (
          <div className="border-t border-red-500/40 bg-red-500/10 px-5 py-3 text-sm text-red-300 md:px-8">
            <div className="mx-auto max-w-4xl">ذخیره نشد: {status.message}</div>
          </div>
        )}
      </div>
    </div>
  );
}
