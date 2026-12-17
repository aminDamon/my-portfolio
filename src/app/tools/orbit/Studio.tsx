"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Download, Pause, Play, RotateCcw, Shuffle, Move } from "lucide-react";
import { useMediaQuery } from "@/lib/use-media-query";
import { initial, paint, palettes, shapes, view } from "./loom";

const caption = "font-mono text-[11px] uppercase tracking-[0.18em] text-bone/65";
const circle = "grid size-11 cursor-pointer place-items-center rounded-full border border-line bg-ink/80 hover:border-accent hover:text-accent";
const sliders = [
  ["twist", "Twist", 0, 12],
  ["threads", "Threads", 12, 120],
  ["spread", "Width", 10, 95],
] as const;

export default function Studio() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const camera = useRef(view());
  const drag = useRef<{ x: number; y: number; id: number } | null>(null);
  const redraw = useRef(() => {});
  const [design, setDesign] = useState(initial);
  const [motion, setMotion] = useState<boolean>();
  const [error, setError] = useState("");
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)", true);
  const playing = motion ?? !reduced;

  useEffect(() => {
    const node = canvas.current!;
    const ctx = node.getContext("2d");
    if (!ctx) return;
    let last = 0;
    let frame = 0;
    function tick(now: number) {
      if (playing) frame = requestAnimationFrame(tick);
      if (last && now - last < 32) return;
      if (last && playing && !drag.current) camera.current.time += Math.min(60, now - last) * 0.00052;
      last = now;
      paint(ctx!, design, camera.current);
    }
    redraw.current = () => {
      if (!playing) paint(ctx, design, camera.current);
    };
    const observer = new ResizeObserver(() => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      node.width = Math.round(node.clientWidth * ratio);
      node.height = Math.round(node.clientHeight * ratio);
      redraw.current();
    });
    observer.observe(node);
    if (playing) frame = requestAnimationFrame(tick);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [design, playing]);

  function download() {
    setError("");
    const image = document.createElement("canvas");
    image.width = image.height = 2400;
    const context = image.getContext("2d");
    if (!context) return setError("Image export unavailable.");
    paint(context, design, camera.current);
    image.toBlob(blob => {
      if (!blob) return setError("Unable to export image.");
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = "orbit-" + shapes[design.shape].toLowerCase() + ".png";
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 30000);
    });
  }

  function shuffle() {
    const pick = (n: number) => Math.floor(Math.random() * n);
    setDesign({
      shape: (design.shape + 1 + pick(2)) % shapes.length,
      palette: pick(palettes.length),
      twist: 1 + pick(12),
      spread: 40 + pick(56),
      threads: 28 + pick(93),
    });
  }

  return (
    <div className="grid overflow-hidden rounded-3xl border border-line bg-ink-2 lg:grid-cols-[1fr_320px]">
      <div className="relative min-w-0 bg-ink">
        <canvas ref={canvas} tabIndex={0} aria-label="Rotate the sculpture by dragging or using the arrow keys"
          className="block h-[clamp(360px,85vw,600px)] w-full touch-none cursor-grab active:cursor-grabbing focus-visible:-outline-offset-4 lg:absolute lg:inset-0 lg:h-full"
          onPointerDown={event => {
            if (drag.current) return;
            event.currentTarget.setPointerCapture(event.pointerId);
            drag.current = { x: event.clientX, y: event.clientY, id: event.pointerId };
          }}
          onPointerMove={event => {
            const prev = drag.current;
            if (!prev || prev.id !== event.pointerId) return;
            camera.current.yaw += (event.clientX - prev.x) * 0.009;
            camera.current.pitch += (event.clientY - prev.y) * 0.009;
            prev.x = event.clientX;
            prev.y = event.clientY;
            redraw.current();
          }}
          onLostPointerCapture={() => { drag.current = null; }}
          onKeyDown={event => {
            if (!event.key.startsWith("Arrow")) return;
            event.preventDefault();
            camera.current.yaw += event.key === "ArrowLeft" ? -0.12 : event.key === "ArrowRight" ? 0.12 : 0;
            camera.current.pitch += event.key === "ArrowUp" ? -0.12 : event.key === "ArrowDown" ? 0.12 : 0;
            redraw.current();
          }}
        />
        <div className="pointer-events-none absolute inset-x-5 top-5 flex items-center justify-between">
          <span className={caption}><span className="text-accent">●</span> {playing ? "Live" : "Still"}</span>
          <span className={caption}>Fig. 0{design.shape + 1} / {shapes[design.shape]}</span>
        </div>
        <div className="pointer-events-none absolute inset-x-4 bottom-4 flex items-center justify-between">
          <span className="flex items-center gap-2 text-sm text-bone/65"><Move size={15}/>Drag to rotate</span>
          <div className="pointer-events-auto flex gap-2">
            <button className={circle} aria-label={playing ? "Pause" : "Play"} onClick={() => setMotion(!playing)}>
              {playing ? <Pause size={17}/> : <Play size={17}/>}
            </button>
            <button className={circle} aria-label="Reset design and view" title="Reset design and view" onClick={() => {
              camera.current = view();
              setDesign(initial);
              redraw.current();
            }}><RotateCcw size={17}/></button>
          </div>
        </div>
      </div>
      <aside className="space-y-7 border-t border-line p-6 lg:border-t-0 lg:border-l lg:p-7">
        <fieldset>
          <legend className={caption}>Form</legend>
          <div className="mt-3 flex gap-1 rounded-full border border-line bg-ink p-1">
            {shapes.map((name, shape) => (
              <button key={name} aria-pressed={design.shape === shape} onClick={() => setDesign({ ...design, shape })}
                className="flex-1 cursor-pointer rounded-full py-2 text-sm hover:bg-ink-3 aria-pressed:bg-bone aria-pressed:text-ink">{name}</button>
            ))}
          </div>
        </fieldset>
        <div className="space-y-4">
          {sliders.map(([key, title, min, max]) => (
            <label key={key} className="block text-sm">
              <span className="flex justify-between">{title}<span className="font-mono text-accent">{design[key]}</span></span>
              <input aria-label={title} className="mt-1 block h-6 w-full cursor-pointer accent-accent" type="range"
                min={min} max={max} value={design[key]} onChange={event => setDesign({ ...design, [key]: event.target.valueAsNumber })}/>
            </label>
          ))}
        </div>
        <fieldset className="border-t border-line pt-5">
          <div className="flex items-center justify-between"><span className={caption}>Palette</span><span className="text-sm">{palettes[design.palette].name}</span></div>
          <div className="mt-4 flex gap-3">
            {palettes.map(({ name, colors }, palette) => (
              <button key={name} title={name} aria-label={name} aria-pressed={palette === design.palette}
                className="grid h-10 flex-1 cursor-pointer place-items-center rounded-full text-ink aria-pressed:ring-1 aria-pressed:ring-bone aria-pressed:ring-offset-4 aria-pressed:ring-offset-ink-2"
                style={{ background: "linear-gradient(125deg," + colors.join(",") + ")" }}
                onClick={() => setDesign({ ...design, palette })}>
                {palette === design.palette && <Check size={18}/>}
              </button>
            ))}
          </div>
        </fieldset>
        <div className="flex gap-3">
          <button className={circle} onClick={shuffle} title="Randomize" aria-label="Randomize"><Shuffle size={17}/></button>
          <button className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-accent px-3 font-medium text-ink hover:bg-bone"
            onClick={download}><Download size={18}/>Save PNG</button>
        </div>
        {error && <p role="alert">{error}</p>}
      </aside>
    </div>
  );
}
