"use client";

import { useEffect, useState } from "react";
import { Copy, Eye, EyeOff, LockKeyhole, RefreshCw } from "lucide-react";
import { groups, randomPassword, randomSecret, type Encoding, type Group } from "@/lib/secrets";

const modes = ["Token", "Secret key", "Password"] as const;
type Mode = typeof modes[number];
const groupNames = Object.keys(groups) as Group[];
const label = "font-mono text-xs uppercase tracking-widest text-mute";
const pill = "cursor-pointer rounded-full border border-line px-4 py-2.5 text-sm hover:border-bone/60 aria-pressed:border-bone aria-pressed:bg-bone aria-pressed:text-ink";

function Choices<T extends string | number>({ title, options, value, change }: {
  title: string;
  options: readonly T[];
  value: T;
  change: (option: T) => void;
}) {
  return (
    <fieldset className="min-w-0">
      <legend className={label + " mb-4"}>{title}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map(option => (
          <button key={option} className={pill} aria-pressed={option === value} onClick={() => change(option)}>
            {option}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export default function Generator() {
  const [mode, setMode] = useState<Mode>("Token");
  const [bits, setBits] = useState(256);
  const [encoding, setEncoding] = useState<Encoding>("Base64URL");
  const [length, setLength] = useState(24);
  const [selected, setSelected] = useState(groupNames);
  const [distinct, setDistinct] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [revision, setRevision] = useState(0);
  const [result, setResult] = useState("");
  const [message, setMessage] = useState("");
  const password = mode === "Password";

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        setResult(mode === "Password" ? randomPassword(length, selected, distinct) : randomSecret(bits / 8, encoding));
        setMessage("New " + mode.toLowerCase() + " generated");
      } catch {
        setResult("");
        setMessage("Secure randomness unavailable. Try another browser.");
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [mode, bits, encoding, length, selected, distinct, revision]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(result);
      setMessage("Copied to clipboard");
    } catch {
      setMessage("Copy blocked. Reveal and select the text to copy manually.");
    }
  }

  return (
    <>
      <div className="mt-8 flex gap-5 border-b border-line sm:gap-10">
        {modes.map(item => (
          <button key={item} aria-pressed={item === mode}
            className="cursor-pointer border-b-2 border-transparent pb-3 text-bone/65 hover:text-bone aria-pressed:border-accent aria-pressed:text-bone sm:text-xl"
            onClick={() => {
              if (item === mode) return;
              setMode(item);
              setEncoding(item === "Secret key" ? "Hex" : "Base64URL");
            }}>
            {item}
          </button>
        ))}
      </div>

      <section aria-label="Generated value" className="mt-7 rounded-2xl border border-line bg-ink-2 p-5 sm:p-8">
        <div className="flex items-center justify-between gap-2">
          <span className={label}><span className="text-accent">{mode}</span> / {result.length} chars</span>
          <button className="cursor-pointer p-2 hover:text-accent" aria-label={hidden ? "Reveal value" : "Hide value"} onClick={() => setHidden(!hidden)}>
            {hidden ? <Eye size={20}/> : <EyeOff size={20}/>}
          </button>
        </div>
        <code className="my-5 block min-h-16 font-mono text-[clamp(1.15rem,2.6vw,2rem)] leading-relaxed break-all select-all">
          {hidden ? "•".repeat(result.length) : result}
        </code>
        <div className="flex flex-wrap items-center gap-3">
          <button onClick={copy} disabled={!result} className="flex cursor-pointer items-center gap-2 rounded-full bg-accent px-6 py-3 font-medium text-ink hover:bg-bone disabled:opacity-50">
            <Copy size={17}/> Copy
          </button>
          <button onClick={() => setRevision(n => n + 1)} className="flex cursor-pointer items-center gap-2 rounded-full border border-line px-4 py-3 hover:border-bone">
            <RefreshCw size={17}/> Generate
          </button>
          <span role="status" className="text-sm text-bone/70 sm:ml-auto">{message}</span>
        </div>
      </section>

      <div className="my-9 grid gap-8 sm:grid-cols-2">
        {password ? (
          <>
            <div>
              <label className={label} htmlFor="length">Length <span className="text-accent">{length}</span></label>
              <input id="length" type="range" min={16} max={128} value={length} onChange={event => setLength(event.target.valueAsNumber)}
                className="mt-4 block h-8 w-full cursor-pointer accent-accent"/>
              {selected.length === 1 && <p className="text-sm text-mute">Use more character types or a longer password.</p>}
            </div>
            <fieldset>
              <legend className={label + " mb-4"}>Include at least one of each</legend>
              <div className="grid grid-cols-2 gap-3">
                {groupNames.map(name => (
                  <label key={name} className="flex items-center gap-2">
                    <input type="checkbox" className="size-4 accent-accent" checked={selected.includes(name)}
                      disabled={selected.length === 1 && selected.includes(name)}
                      onChange={e => setSelected(e.target.checked ? [...selected, name] : selected.filter(item => item !== name))}/>
                    {name}
                  </label>
                ))}
                <label className="col-span-2 flex items-center gap-2">
                  <input type="checkbox" className="size-4 accent-accent" checked={distinct} onChange={e => setDistinct(e.target.checked)}/>
                  Exclude similar characters (0 O 1 I l)
                </label>
              </div>
            </fieldset>
          </>
        ) : (
          <>
            <Choices<number> title={mode === "Token" ? "Random bits" : "Key size (bits)"} options={[128, 192, 256, 512]} value={bits} change={setBits}/>
            <Choices<Encoding> title="Encoding" options={["Base64URL", "Base64", "Hex"]} value={encoding} change={setEncoding}/>
          </>
        )}
      </div>
      <p className="flex items-start gap-3 border-t border-line pt-5 text-sm text-bone/65">
        <LockKeyhole size={16} className="mt-0.5 shrink-0"/>
        Generated on this device using Web Crypto. This page never saves or sends your {mode.toLowerCase()}.
      </p>
    </>
  );
}
