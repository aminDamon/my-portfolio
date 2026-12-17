"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Download, Film, Pause, Play, RotateCcw, Scan, Upload } from "lucide-react";
import { useMediaQuery } from "@/lib/use-media-query";
import { backdrop, defaults, demo, draw, formats, sampleRegion, themes, type Region } from "./scene";

const pill = "flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full border border-line px-4 text-sm hover:border-bone/60 disabled:cursor-default disabled:opacity-50";
const label = "font-mono text-[11px] uppercase tracking-[0.16em] text-bone/65";

function save(blob: Blob, extension: string) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "orbit-studio." + extension;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}

function videoType() {
  if (typeof MediaRecorder === "undefined" || !HTMLCanvasElement.prototype.captureStream) return "";
  return ["video/webm;codecs=vp9", "video/webm", "video/mp4"].find(type => MediaRecorder.isTypeSupported(type)) || "";
}

export default function Studio() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const sample = useRef<HTMLCanvasElement | null>(null);
  const phase = useRef(0);
  const inverse = useRef<DOMMatrix | null>(null);
  const drag = useRef<{ x: number; y: number; tilt: number; id: number } | null>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const [image, setImage] = useState<ImageBitmap | null>(null);
  const [config, setConfig] = useState(defaults);
  const [area, setArea] = useState<Region | null>(sampleRegion);
  const [selecting, setSelecting] = useState(false);
  const [motion, setMotion] = useState<boolean>();
  const [recording, setRecording] = useState(false);
  const [error, setError] = useState("");
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)", true);
  const playing = !selecting && (motion ?? !reduced);
  const [, width, height] = formats[config.format];
  const background = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    background.current = backdrop(width, height, config.theme);
  }, [width, height, config.theme]);

  useEffect(() => {
    const node = canvas.current!;
    const ctx = node.getContext("2d")!;
    sample.current ??= demo();
    const source = image ?? sample.current;
    const bg = background.current!;
    let frame = 0;
    let last = 0;
    const tick = (now: number) => {
      if (playing && !recording) frame = requestAnimationFrame(tick);
      if (last && now - last < 32) return;
      if (last) phase.current += Math.min(80, now - last) * Math.PI / 3000;
      last = now;
      inverse.current = draw(ctx, source, bg, config, area, phase.current, selecting);
    };
    tick(performance.now());
    return () => cancelAnimationFrame(frame);
  }, [config, image, playing, recording, area, selecting]);

  useEffect(() => () => image?.close(), [image]);

  useEffect(() => {
    async function load(file: File) {
      if (!["image/png", "image/jpeg", "image/webp"].includes(file.type) || file.size > 25 * 1024 * 1024) {
        setError("Choose a PNG, JPEG or WebP under 25 MB.");
        return;
      }
      try {
        const bitmap = await createImageBitmap(file);
        if (bitmap.width * bitmap.height > 32000000) {
          bitmap.close();
          setError("Choose an image under 32 megapixels.");
          return;
        }
        setImage(bitmap);
        setError("");
        setArea(null);
        setSelecting(false);
      } catch {
        setError("Could not read this image.");
      }
    }
    const picker = input.current!;
    const change = () => {
      if (picker.files?.[0]) load(picker.files[0]);
      picker.value = "";
    };
    const paste = (event: ClipboardEvent) => {
      if (!recorder.current && event.clipboardData?.files[0]) load(event.clipboardData.files[0]);
    };
    const drop = (event: DragEvent) => {
      event.preventDefault();
      if (!recorder.current && event.dataTransfer?.files[0]) load(event.dataTransfer.files[0]);
    };
    const over = (event: DragEvent) => event.preventDefault();
    picker.addEventListener("change", change);
    window.addEventListener("paste", paste);
    window.addEventListener("drop", drop);
    window.addEventListener("dragover", over);
    return () => {
      picker.removeEventListener("change", change);
      window.removeEventListener("paste", paste);
      window.removeEventListener("drop", drop);
      window.removeEventListener("dragover", over);
    };
  }, []);

  useEffect(() => () => {
    const active = recorder.current;
    if (active) {
      active.onstop = null;
      active.stream.getTracks().forEach(track => track.stop());
      recorder.current = null;
    }
  }, []);

  function record() {
    const mimeType = videoType();
    if (!mimeType) return setError("Video export is unavailable in this browser. Try PNG.");
    const node = canvas.current!;
    const ctx = node.getContext("2d")!;
    const source = image ?? sample.current!;
    const bg = background.current!;
    const chunks: Blob[] = [];
    let stream: MediaStream | undefined;
    function cleanup() {
      stream?.getTracks().forEach(track => track.stop());
      recorder.current = null;
      setRecording(false);
    }
    try {
      stream = node.captureStream(30);
      const active = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 10000000 });
      active.ondataavailable = event => { if (event.data.size) chunks.push(event.data); };
      active.onerror = () => {
        active.onstop = null;
        cleanup();
        setError("Recording failed. Try PNG.");
      };
      active.onstop = () => {
        cleanup();
        if (chunks.length) save(new Blob(chunks, { type: mimeType }), mimeType.includes("mp4") ? "mp4" : "webm");
        else setError("No frames recorded. Keep the tab visible and retry.");
      };
      active.start();
      recorder.current = active;
      setError("");
      setRecording(true);
      const start = performance.now();
      const tick = (now: number) => {
        if (recorder.current !== active) return;
        const t = Math.min(1, (now - start) / 6000);
        draw(ctx, source, bg, config, area, phase.current + t * 2 * Math.PI, false);
        if (t < 1) requestAnimationFrame(tick);
        else if (active.state === "recording") active.stop();
      };
      requestAnimationFrame(tick);
    } catch {
      cleanup();
      setError("Video encoder unavailable. Try PNG.");
    }
  }

  function point(event: React.PointerEvent<HTMLCanvasElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const source = image ?? sample.current!;
    const p = new DOMPoint((event.clientX - rect.left) * width / rect.width,
      (event.clientY - rect.top) * height / rect.height).matrixTransform(inverse.current!);
    return { x: Math.max(0, Math.min(p.x, source.width)), y: Math.max(0, Math.min(p.y, source.height)) };
  }

  return (
    <main className="gutter mx-auto max-w-[1580px] py-8">
      <div className="mb-7 flex flex-wrap items-end justify-between gap-5">
        <div>
          <h1 className="font-display text-[clamp(3.5rem,6vw,6rem)] leading-none">Orbit <em>Studio</em><span className="text-accent">.</span></h1>
          <p className="mt-3 text-bone/70">Turn a screenshot into a layered product shot or a six-second loop.</p>
        </div>
        <input ref={input} hidden type="file" accept="image/png,image/jpeg,image/webp"/>
        <button disabled={recording} onClick={() => input.current?.click()} className={pill + " bg-bone font-medium text-ink hover:bg-accent"}>
          <Upload size={16}/>{image ? "Replace screenshot" : "Add screenshot"}
        </button>
      </div>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0 lg:sticky lg:top-4">
          <div className="flex items-center justify-between gap-3 pb-3">
            <span className={label}>{image ? "Your screenshot" : "Demo / Frequency"}</span>
            <span className={label}>{width} × {height}</span>
          </div>
          <div className="grid place-items-center overflow-hidden rounded-2xl border border-line bg-ink-2">
            <canvas ref={canvas} width={width} height={height} aria-label="Screenshot preview"
              style={{ maxHeight: "66svh", aspectRatio: width / height, touchAction: selecting ? "none" : "pan-y" }}
              className={"block h-auto max-w-full touch-none " + (selecting ? "cursor-crosshair" : "cursor-grab active:cursor-grabbing")}
              onPointerDown={event => {
                if (recording || drag.current || !inverse.current) return;
                event.currentTarget.setPointerCapture(event.pointerId);
                const start = selecting ? point(event) : { x: event.clientX, y: event.clientY };
                drag.current = { ...start, tilt: config.tilt, id: event.pointerId };
              }}
              onPointerMove={event => {
                const start = drag.current;
                if (!start || start.id !== event.pointerId) return;
                if (selecting) {
                  const end = point(event);
                  setArea({ x: Math.min(start.x, end.x), y: Math.min(start.y, end.y),
                    w: Math.abs(start.x - end.x), h: Math.abs(start.y - end.y) });
                } else {
                  setConfig({ ...config, tilt: Math.max(-40, Math.min(40, Math.round(start.tilt + (event.clientX - start.x) / 4))) });
                }
              }}
              onLostPointerCapture={() => {
                drag.current = null;
                if (selecting && area && area.w > 4 && area.h > 4) setSelecting(false);
                else if (selecting) setArea(null);
              }}/>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button disabled={recording || selecting} className={pill} aria-label={playing ? "Pause" : "Play"} onClick={() => setMotion(!playing)}>
              {playing ? <Pause size={16}/> : <Play size={16}/>}
            </button>
            <button disabled={recording} className={pill + " aria-pressed:bg-bone aria-pressed:text-ink"} aria-pressed={selecting}
              onClick={() => { setSelecting(!selecting); setArea(null); }}>
              <Scan size={16}/>{selecting ? "Cancel" : "Lift detail"}
            </button>
            {area && !selecting && <button className="cursor-pointer text-sm text-bone/70 underline" disabled={recording} onClick={() => setArea(null)}>Remove lift</button>}
            <span className="text-sm text-bone/70 sm:ml-auto" role="status">{recording ? "Recording… Keep this tab open." : selecting ? "Drag a box around a feature." : "Drag to tilt"}</span>
          </div>
          <label className="mt-5 block">
            <span className={label}>Headline · optional</span>
            <input disabled={recording} maxLength={54} value={config.headline} dir="auto"
              onChange={event => setConfig({ ...config, headline: event.target.value })}
              placeholder="Add a title to your export"
              className="mt-2 block w-full rounded-xl border border-line bg-ink-2 px-4 py-3"/>
          </label>
          <p className="mt-4 text-sm text-mute">Drop or paste a screenshot anywhere. Your image stays on this device.</p>
        </div>
        <fieldset disabled={recording} className="min-w-0 space-y-6 rounded-2xl border border-line bg-ink-2 p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-3xl">Composition</h2>
            <button className="cursor-pointer p-2 hover:text-accent" aria-label="Reset composition" onClick={() => {
              setConfig(defaults); setArea(image ? null : sampleRegion); setSelecting(false); setError(""); phase.current = 0;
            }}><RotateCcw size={17}/></button>
          </div>
          <div className="flex gap-1 rounded-full border border-line bg-ink p-1">
            {formats.map(([name], format) => <button key={name} aria-pressed={config.format === format}
              className="flex-1 cursor-pointer rounded-full py-2 text-sm aria-pressed:bg-bone aria-pressed:text-ink"
              onClick={() => setConfig({ ...config, format })}>{name}</button>)}
          </div>
          <div>
            <div className="mb-3 flex justify-between"><span className={label}>Backdrop</span><span className="text-sm">{themes[config.theme][0]}</span></div>
            <div className="flex gap-3">
              {themes.map(([name, dark, mid, light], theme) => (
                <button key={name} aria-label={name} aria-pressed={theme === config.theme}
                  className="grid h-11 flex-1 cursor-pointer place-items-center rounded-xl aria-pressed:ring-1 aria-pressed:ring-bone aria-pressed:ring-offset-4 aria-pressed:ring-offset-ink-2"
                  style={{ background: "linear-gradient(145deg," + [dark, mid, light].join(",") + ")" }}
                  onClick={() => setConfig({ ...config, theme })}>
                  {theme === config.theme && <Check size={18}/>}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-3">
            {([["tilt","Tilt",-40,40],["zoom","Scale",50,130],["lift","Detail depth",0,100]] as const).map(([key,title,min,max]) =>
              <label key={key} className="block text-sm">
                <span className="flex justify-between">{title}<span className="font-mono text-accent">{config[key]}{key === "tilt" ? "°" : "%"}</span></span>
                <input aria-label={title} type="range" min={min} max={max} value={config[key]} disabled={key === "lift" && !area}
                  className="block h-6 w-full cursor-pointer accent-accent disabled:opacity-30"
                  onChange={event => setConfig({ ...config, [key]: event.target.valueAsNumber })}/>
              </label>)}
          </div>
          <label className="flex items-center justify-between text-sm">Browser frame<input className="size-5 accent-accent" type="checkbox" checked={config.frame} onChange={() => setConfig({ ...config, frame: !config.frame })}/></label>
          <div className="grid grid-cols-2 gap-2 border-t border-line pt-5">
            <button disabled={selecting} className={pill + " bg-accent font-medium text-ink hover:bg-bone"} onClick={() => canvas.current?.toBlob(blob => blob ? save(blob, "png") : setError("Export failed."))}><Download size={16}/> PNG</button>
            <button disabled={selecting} className={pill} onClick={record}><Film size={16}/> Video</button>
          </div>
          {error && <p role="alert" className="text-sm text-accent">{error}</p>}
        </fieldset>
      </div>
    </main>
  );
}
