"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Pause, Play, RotateCcw } from "lucide-react";
import { advance, size, start, steer, toggle, type Direction, type Game } from "./game";

const keys = new Map<string, Direction>([
  ["arrowup", "up"], ["w", "up"], ["arrowdown", "down"], ["s", "down"],
  ["arrowleft", "left"], ["a", "left"], ["arrowright", "right"], ["d", "right"],
]);
const arrows = { left: ArrowLeft, up: ArrowUp, down: ArrowDown, right: ArrowRight };
const actions = { ready: "Start game", running: "Pause", paused: "Resume", lost: "Play again", won: "Play again" };
const labels = { paused: "Paused", lost: "Game over", won: "Grid cleared" };
const storage = "grid-bite.best";
const caption = "font-mono text-[11px] uppercase tracking-[0.18em] text-bone/65";

function position(cell: number) {
  return [cell % size * 32 + 16, Math.floor(cell / size) * 32 + 16];
}

function Board({ game }: { game: Game }) {
  const [x, y] = position(game.body[0]);
  const [fx, fy] = position(game.food);
  const rotation = { right: 0, down: 90, left: 180, up: 270 }[game.direction];
  const points = game.body.map(cell => position(cell).join(",")).join(" ");
  return (
    <svg viewBox={`0 0 ${size * 32} ${size * 32}`} role="img" aria-label="Snake board" className="block w-full bg-ink-2">
      <defs>
        <pattern id="tiles" width="64" height="64" patternUnits="userSpaceOnUse">
          <rect width="64" height="64" fill="#17171b"/>
          <path fill="#202024" d="M0 0h32v32H0zM32 32h32v32H32z"/>
          <path d="M0 0H64M0 32H64M0 0V64M32 0V64" stroke="#08080a" strokeOpacity=".36"/>
        </pattern>
        <radialGradient id="light">
          <stop stopColor="#ffc970" stopOpacity=".4"/>
          <stop offset="1" stopColor="#ff7042" stopOpacity="0"/>
        </radialGradient>
      </defs>
      <rect width="100%" height="100%" fill="url(#tiles)"/>
      {game.food >= 0 && <g transform={`translate(${fx} ${fy})`}>
        <circle r="42" fill="url(#light)" className={game.status === "running" ? "motion-safe:animate-pulse" : ""}/>
        <path d="M0 -7Q1 -17 10 -14Q9 -6 0 -7" fill="#b0e486"/>
        <path d="M0 -7C-18 -14 -12 16 0 12C12 16 18 -14 0 -7" fill="#fff0bc"/>
        <circle cx="-5" cy="-2" r="2" fill="white"/>
      </g>}
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <polyline points={points} stroke="#762509" strokeWidth="26" transform="translate(0 3)"/>
        <polyline points={points} stroke="var(--color-accent)" strokeWidth="26"/>
        <polyline points={points} stroke="#ffac5c" strokeWidth="16" strokeDasharray="1 31" opacity=".62"/>
      </g>
      <g transform={`translate(${x} ${y}) rotate(${rotation})`}>
        <rect x="-15" y="-15" width="30" height="30" rx="11" fill="#ff7836"/>
        {[-7, 7].map(cy => <g key={cy}>
          <circle cx="4" cy={cy} r="5" fill="#fff6dc"/>
          <circle cx="6" cy={cy} r="2.8" fill="#08080a"/>
        </g>)}
      </g>
    </svg>
  );
}

export default function Snake() {
  const [game, setGame] = useState(start);
  const [best, setBest] = useState(0);
  const touch = useRef<{ x: number; y: number; id: number } | null>(null);
  const level = Math.min(10, 1 + Math.floor(game.score / 50));
  const { status, score } = game;
  const running = status === "running";
  const ended = status === "lost" || status === "won";

  useEffect(() => {
    const load = window.setTimeout(() => {
      try {
        const saved = Number(localStorage.getItem(storage));
        if (Number.isSafeInteger(saved) && saved > 0) setBest(saved);
      } catch { /* Storage is optional. */ }
    }, 0);
    const keydown = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const direction = keys.get(event.key.toLowerCase());
      if (direction) {
        event.preventDefault();
        if (!event.repeat) setGame(current => steer(current, direction));
      } else if (event.code === "Space" || event.key.toLowerCase() === "p") {
        event.preventDefault();
        if (!event.repeat) setGame(toggle);
      }
    };
    const pause = () => setGame(current => current.status === "running" ? toggle(current) : current);
    window.addEventListener("keydown", keydown);
    window.addEventListener("blur", pause);
    document.addEventListener("visibilitychange", pause);
    return () => {
      clearTimeout(load);
      window.removeEventListener("keydown", keydown);
      window.removeEventListener("blur", pause);
      document.removeEventListener("visibilitychange", pause);
    };
  }, []);

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      const random = Math.random();
      setGame(current => advance(current, random));
    }, 205 - level * 13);
    return () => clearInterval(timer);
  }, [running, level]);

  useEffect(() => {
    if (!score) return;
    try {
      if (score > Number(localStorage.getItem(storage))) localStorage.setItem(storage, String(score));
    } catch { /* The in-memory record still works. */ }
  }, [score]);

  return (
    <main className="gutter mx-auto grid max-w-6xl items-center gap-5 py-5 md:grid-cols-[0.8fr_1.2fr] md:gap-12 md:py-12">
      <div className="contents md:block">
        <div className="flex items-center justify-between md:block">
          <span className={caption + " hidden md:block"}><span className="text-accent">05</span> / Arcade</span>
          <h1 className="font-display text-[clamp(2.6rem,8vw,7.5rem)] leading-none md:mt-6">Grid <em>Bite</em><span className="text-accent">.</span></h1>
          <span className={caption + " md:hidden"}>Level {level}</span>
        </div>
        <p className="hidden max-w-xs text-lg leading-relaxed text-bone/70 md:mt-5 md:block">Eat the fruit. Avoid the walls and your tail. Every five bites, the pace picks up.</p>
        <dl className="flex justify-between gap-5 border-y border-line py-3 md:my-8 md:py-5">
          {([["Score", score], ["Best", Math.max(best, game.record)], ["Level", level]] as const).map(([name, value]) => (
            <div key={name} className={name === "Level" ? "hidden md:block" : "flex items-center gap-3 md:block"}>
              <dt className={caption}>{name}</dt>
              <dd className={"font-mono text-xl tabular-nums md:mt-2 md:text-3xl " + (name === "Score" ? "text-accent" : "")}>{String(value).padStart(2, "0")}</dd>
            </div>
          ))}
        </dl>
        <button onClick={() => setGame(toggle)} className="order-3 flex min-h-12 cursor-pointer items-center justify-center gap-3 rounded-full bg-accent px-8 font-medium text-ink transition-colors hover:bg-bone md:w-full">
          {running ? <Pause size={18}/> : ended ? <RotateCcw size={18}/> : <Play size={18}/>}
          {actions[status]}
        </button>
        <p className="mt-5 hidden text-sm text-mute md:block">Arrows or WASD to steer · Space to pause</p>
      </div>
      <div className="order-2 mx-auto w-full max-w-[min(74svh,620px)]">
        <div className="relative touch-none overflow-hidden rounded-2xl border border-line select-none"
          onPointerDown={event => {
            if (touch.current) return;
            event.currentTarget.setPointerCapture(event.pointerId);
            touch.current = { x: event.clientX, y: event.clientY, id: event.pointerId };
          }}
          onPointerMove={event => {
            const start = touch.current;
            if (!start || start.id !== event.pointerId) return;
            const dx = event.clientX - start.x, dy = event.clientY - start.y;
            if (Math.max(Math.abs(dx), Math.abs(dy)) < 14) return;
            const direction = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up");
            setGame(current => steer(current, direction));
            start.x = event.clientX;
            start.y = event.clientY;
          }}
          onLostPointerCapture={() => { touch.current = null; }}>
          <Board game={game}/>
          {status !== "ready" && status !== "running" && (
            <div role="status" className="absolute inset-0 grid place-content-center bg-ink/75 text-center">
              <p className="font-display text-6xl">{labels[status]}<span className="text-accent">.</span></p>
              <p className={caption + " mt-3"}>Score {score}</p>
            </div>
          )}
        </div>
      </div>
      <div className="order-4 text-center md:col-span-2 md:hidden [@media(pointer:coarse)]:block">
        <div className="flex justify-center gap-3">
          {(Object.keys(arrows) as Direction[]).map(direction => {
            const Icon = arrows[direction];
            return <button key={direction} aria-label={direction} disabled={ended || status === "paused"}
              className="grid size-14 touch-manipulation place-items-center rounded-xl border border-line bg-ink-3 active:bg-accent disabled:opacity-40"
              onClick={() => setGame(current => steer(current, direction))}><Icon size={22}/></button>;
          })}
        </div>
        <p className="mt-3 text-sm text-mute">Swipe or tap to steer. Avoid walls and your tail.</p>
      </div>
    </main>
  );
}
