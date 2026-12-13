"use client";

import { useEffect, useMemo, useRef } from "react";
import { cn } from "@/lib/utils";

export const inputClass =
  "w-full rounded-xl border border-line bg-ink-2 px-4 py-3 text-[15px] text-bone outline-none transition-colors placeholder:text-mute/50 focus:border-accent";

export function Section({
  id,
  index,
  title,
  hint,
  children,
}: {
  id: string;
  index: string;
  title: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-28 border-t border-line py-12">
      <div className="mb-8 flex items-baseline gap-4">
        <span className="font-mono text-xs text-accent" dir="ltr">
          {index}
        </span>
        <div>
          <h2 className="text-2xl font-bold">{title}</h2>
          {hint && <p className="mt-2 max-w-2xl text-sm leading-7 text-mute">{hint}</p>}
        </div>
      </div>
      <div className="space-y-6">{children}</div>
    </section>
  );
}

export function Field({
  label,
  hint,
  required,
  children,
  className,
}: {
  label: string;
  hint?: string;
  required?: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={cn("block", className)}>
      <span className="mb-2 flex items-center gap-2 text-sm font-medium">
        {label}
        {required && <span className="text-accent">*</span>}
      </span>
      {children}
      {hint && <span className="mt-1.5 block text-xs leading-6 text-mute">{hint}</span>}
    </label>
  );
}

interface TextProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  ltr?: boolean;
  type?: string;
}

export function Text({ value, onChange, placeholder, ltr, type = "text" }: TextProps) {
  return (
    <input
      type={type}
      value={value}
      placeholder={placeholder}
      dir={ltr ? "ltr" : undefined}
      onChange={(e) => onChange(e.target.value)}
      className={cn(inputClass, ltr && "text-left")}
    />
  );
}

export function Area({
  value,
  onChange,
  placeholder,
  rows = 4,
  ltr,
}: Omit<TextProps, "type"> & { rows?: number }) {
  return (
    <textarea
      value={value}
      rows={rows}
      placeholder={placeholder}
      dir={ltr ? "ltr" : undefined}
      onChange={(e) => onChange(e.target.value)}
      className={cn(inputClass, "resize-y leading-7", ltr && "text-left")}
    />
  );
}

/** A text answer that appears on the (English-only) site. */
export function EnText({
  label,
  hint,
  required,
  en,
  onEn,
  multiline,
  rows,
  placeholderEn,
}: {
  label: string;
  hint?: string;
  required?: boolean;
  en: string;
  onEn: (v: string) => void;
  multiline?: boolean;
  rows?: number;
  placeholderEn?: string;
}) {
  return (
    <div>
      <div className="mb-2 flex items-center gap-2 text-sm font-medium">
        {label}
        {required && <span className="text-accent">*</span>}
        <span className="font-mono text-[10px] uppercase tracking-widest text-mute" dir="ltr">
          English
        </span>
      </div>
      {multiline ? (
        <Area ltr value={en} onChange={onEn} rows={rows} placeholder={placeholderEn} />
      ) : (
        <Text ltr value={en} onChange={onEn} placeholder={placeholderEn} />
      )}
      {hint && <p className="mt-1.5 text-xs leading-6 text-mute">{hint}</p>}
    </div>
  );
}

export function FileField({
  label,
  hint,
  accept,
  file,
  onChange,
  required,
}: {
  label: string;
  hint?: string;
  accept: string;
  file: File | undefined;
  onChange: (file: File | undefined) => void;
  required?: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  const isImage = file?.type.startsWith("image/");
  const isVideo = file?.type.startsWith("video/");
  const preview = useMemo(() => (file && (isImage || isVideo) ? URL.createObjectURL(file) : null), [file, isImage, isVideo]);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  return (
    <div>
      <div className="mb-2 flex items-center gap-2 text-sm font-medium">
        {label}
        {required && <span className="text-accent">*</span>}
      </div>
      <div className="flex items-center gap-4 rounded-xl border border-dashed border-line bg-ink-2 p-4">
        <div className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-line bg-ink text-mute">
          {preview && isImage && (
            // eslint-disable-next-line @next/next/no-img-element -- local blob preview, not an optimisable asset
            <img src={preview} alt="" className="size-full object-cover" />
          )}
          {preview && isVideo && <video src={preview} className="size-full object-cover" muted />}
          {!preview && <span className="text-2xl">{file ? "📄" : "＋"}</span>}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm" dir="ltr">
            {file ? file.name : "فایلی انتخاب نشده"}
          </p>
          {file && (
            <p className="mt-0.5 text-xs text-mute" dir="ltr">
              {(file.size / 1024 / 1024).toFixed(2)} MB
            </p>
          )}
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={() => input.current?.click()}
              className="rounded-full bg-bone px-4 py-1.5 text-xs font-medium text-ink transition-colors hover:bg-accent"
            >
              {file ? "تغییر فایل" : "انتخاب فایل"}
            </button>
            {file && (
              <button
                type="button"
                onClick={() => {
                  onChange(undefined);
                  if (input.current) input.current.value = "";
                }}
                className="rounded-full border border-line px-4 py-1.5 text-xs transition-colors hover:border-bone/50"
              >
                حذف
              </button>
            )}
          </div>
        </div>
        <input
          ref={input}
          type="file"
          accept={accept}
          className="hidden"
          onChange={(e) => onChange(e.target.files?.[0])}
        />
      </div>
      {hint && <p className="mt-1.5 text-xs leading-6 text-mute">{hint}</p>}
    </div>
  );
}

export function RepeaterCard({
  title,
  onRemove,
  children,
}: {
  title: string;
  onRemove?: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-line bg-ink-2/60 p-5 md:p-6">
      <div className="mb-5 flex items-center justify-between">
        <h3 className="font-mono text-xs uppercase tracking-widest text-accent">{title}</h3>
        {onRemove && (
          <button
            type="button"
            onClick={onRemove}
            className="rounded-full border border-line px-3 py-1 text-xs text-mute transition-colors hover:border-red-400 hover:text-red-400"
          >
            حذف
          </button>
        )}
      </div>
      <div className="space-y-5">{children}</div>
    </div>
  );
}

export function AddButton({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full rounded-2xl border border-dashed border-line py-4 text-sm text-mute transition-colors hover:border-accent hover:text-accent"
    >
      ＋ {children}
    </button>
  );
}
