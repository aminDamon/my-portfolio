"use client";

import { Copy } from "lucide-react";
import { useState } from "react";

export const primary = "flex cursor-pointer items-center gap-2 rounded-full bg-accent px-6 py-3 font-medium text-ink hover:bg-bone disabled:opacity-50";
export const field = "rounded-xl border border-line bg-ink-3 px-4 py-3 text-bone scheme-dark";
export const label = "mb-3 block font-mono text-xs uppercase tracking-widest text-mute";

export default function Output({ value, title }: { value: string; title: string }) {
  const [message, setMessage] = useState("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setMessage("Copied to clipboard");
    } catch {
      setMessage("Copy blocked. Select the output to copy manually.");
    }
  }
  return (
    <section className="mt-7 rounded-2xl border border-line bg-ink-2 p-5 sm:p-8">
      <h2 className={label}>{title}</h2>
      <pre tabIndex={0} className="max-h-72 overflow-auto font-mono text-base break-all whitespace-pre-wrap select-all sm:text-xl">{value}</pre>
      <div className="mt-6 flex flex-wrap items-center gap-4">
        <button className={primary} onClick={copy}><Copy size={17}/> Copy</button>
        <span className="text-sm text-bone/70" role="status">{message}</span>
      </div>
    </section>
  );
}
