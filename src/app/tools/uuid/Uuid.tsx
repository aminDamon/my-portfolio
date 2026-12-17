"use client";

import { useState } from "react";
import { RefreshCw } from "lucide-react";
import Output, { field, label, primary } from "../Output";

export default function Uuid() {
  const [ids, setIds] = useState<string[]>([]);
  const [count, setCount] = useState("10");
  const [json, setJson] = useState(false);
  const [upper, setUpper] = useState(false);
  const [error, setError] = useState(false);
  const values = upper ? ids.map(id => id.toUpperCase()) : ids;
  const output = json ? JSON.stringify(values, null, 2) : values.join("\n");

  return (
    <>
      <p className="mt-5 text-bone/70">Generate random version 4 identifiers in your browser.</p>
      <form className="mt-9 flex flex-wrap items-end gap-6" onSubmit={event => {
        event.preventDefault();
        try {
          setIds(Array.from({ length: Number(count) }, () => crypto.randomUUID()));
          setError(false);
        } catch {
          setError(true);
        }
      }}>
        <label><span className={label}>Count (1–100)</span>
          <input required type="number" min="1" max="100" className={field} value={count} onChange={e => { setCount(e.target.value); setIds([]); }}/>
        </label>
        <label><span className={label}>Format</span>
          <select className={field} value={json ? "JSON" : "Lines"} onChange={e => setJson(e.target.value === "JSON")}>
            <option>Lines</option><option>JSON</option>
          </select>
        </label>
        <label className="flex items-center gap-2 py-3"><input type="checkbox" className="size-4 accent-accent" checked={upper} onChange={e => setUpper(e.target.checked)}/> Uppercase</label>
        <button className={primary}><RefreshCw size={17}/> Generate</button>
      </form>
      {error ? <p role="alert" className="mt-6">UUID generation requires a supported browser and HTTPS or localhost.</p> :
        ids.length > 0 && <Output key={output} title={ids.length + " × UUID v4"} value={output}/>}
    </>
  );
}
