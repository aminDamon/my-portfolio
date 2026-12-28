"use client";

import { useState, type FormEvent } from "react";
import { Send } from "lucide-react";
import type { Dictionary } from "@/content/types";

const FIELD =
  "w-full rounded-2xl border border-line bg-transparent px-5 py-4 text-bone placeholder:text-mute transition-colors focus:border-accent";

export default function ContactForm({ copy }: { copy: Dictionary["contact"]["form"] }) {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "limited" | "failed">("idle");

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      if (res.ok) form.reset();
      setStatus(res.ok ? "sent" : res.status === 429 ? "limited" : "failed");
    } catch {
      setStatus("failed");
    }
  };

  const notice = status === "sent" || status === "limited" || status === "failed" ? copy[status] : "";

  return (
    <form onSubmit={submit} className="mt-14 grid max-w-2xl gap-4 sm:grid-cols-2">
      <h3 className="font-mono text-[11px] uppercase tracking-[0.2em] text-mute sm:col-span-2">{copy.title}</h3>
      <input name="name" required maxLength={80} autoComplete="name" dir="auto" aria-label={copy.name} placeholder={copy.name} className={FIELD} />
      <input name="reach" required maxLength={120} dir="auto" aria-label={copy.reach} placeholder={copy.reach} className={FIELD} />
      <textarea name="message" required maxLength={2000} rows={5} dir="auto" data-lenis-prevent aria-label={copy.message} placeholder={copy.message} className={`${FIELD} resize-y sm:col-span-2`} />
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      <div className="flex flex-wrap items-center gap-5 sm:col-span-2">
        <button
          type="submit"
          disabled={status === "sending"}
          data-cursor="hover"
          className="flex items-center gap-3 rounded-full border border-line px-7 py-4 font-mono text-[12px] uppercase tracking-[0.18em] transition-colors hover:border-accent hover:bg-accent hover:text-ink disabled:opacity-50"
        >
          <Send className="size-4" />
          {status === "sending" ? copy.sending : copy.send}
        </button>
        <p role="status" className="text-sm text-bone/80">{notice}</p>
      </div>
    </form>
  );
}
