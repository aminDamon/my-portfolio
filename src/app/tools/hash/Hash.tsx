"use client";

import { useState } from "react";
import { Fingerprint } from "lucide-react";
import Output, { field, label, primary } from "../Output";

export default function Hash() {
  const [fileMode, setFileMode] = useState(false);
  const [algorithm, setAlgorithm] = useState("SHA-256");
  const [text, setText] = useState("");
  const [file, setFile] = useState<File>();
  const [expected, setExpected] = useState("");
  const [digest, setDigest] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const compare = expected.trim().toLowerCase();

  function reset() {
    setDigest("");
    setError("");
  }

  async function calculate() {
    reset();
    if (fileMode && (!file || file.size > 64 * 1024 * 1024)) {
      setError("Choose a file up to 64 MiB.");
      return;
    }
    setBusy(true);
    try {
      const input = fileMode && file ? await file.arrayBuffer() : new TextEncoder().encode(text);
      const bytes = new Uint8Array(await crypto.subtle.digest(algorithm, input));
      setDigest(Array.from(bytes, byte => byte.toString(16).padStart(2, "0")).join(""));
    } catch {
      setError("Could not calculate the hash. Check file access and use HTTPS or localhost.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <p className="mt-5 text-bone/70">Calculate a checksum locally. Text and files stay on this device.</p>
      <fieldset disabled={busy} className="mt-8 min-w-0 space-y-6">
        <div className="flex flex-wrap gap-4">
          <select aria-label="Source" className={field} value={fileMode ? "File" : "Text"} onChange={e => {
            reset();
            setFile(undefined);
            setFileMode(e.target.value === "File");
          }}>
            <option>Text</option><option>File</option>
          </select>
          <select aria-label="Algorithm" className={field} value={algorithm} onChange={e => { reset(); setAlgorithm(e.target.value); }}>
            <option>SHA-256</option><option>SHA-384</option><option>SHA-512</option>
          </select>
        </div>
        {fileMode ? (
          <label className="block"><span className={label}>File (up to 64 MiB)</span>
            <input type="file" className={field + " w-full file:mr-3 file:cursor-pointer file:text-accent"} onChange={e => { reset(); setFile(e.target.files?.[0]); }}/>
          </label>
        ) : (
          <textarea aria-label="UTF-8 text" placeholder="Enter text to hash (UTF-8)" spellCheck={false} rows={4} className={field + " block w-full"} value={text} onChange={e => { reset(); setText(e.target.value); }}/>
        )}
        <label className="block"><span className={label}>Expected checksum (optional)</span>
          <input className={field + " w-full font-mono"} placeholder="Paste a hex digest" spellCheck={false} value={expected} onChange={e => setExpected(e.target.value)}/>
        </label>
        <button className={primary} onClick={calculate}><Fingerprint size={18}/>{busy ? "Calculating…" : "Calculate hash"}</button>
      </fieldset>
      {error && <p className="mt-5 text-accent" role="alert">{error}</p>}
      {digest && <Output key={digest} value={digest} title={algorithm}/>}
      {digest && compare && <p role="status" className="mt-4 text-accent">{compare === digest ? "Checksums match" : "Checksums do not match"}</p>}
    </>
  );
}
