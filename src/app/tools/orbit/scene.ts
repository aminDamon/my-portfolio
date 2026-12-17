import { initial, paint, view } from "./loom";

export const themes = [
  ["Ember", "#200e19", "#ff5315", "#ffcea1"],
  ["Cobalt", "#080e32", "#244cff", "#96eeff"],
  ["Orchid", "#230a35", "#ae36fb", "#ffb9cf"],
  ["Graphite", "#090a0d", "#515460", "#e7e4dc"],
];

export const formats = [
  ["Wide", 1920, 1080],
  ["Square", 1600, 1600],
  ["Story", 1080, 1920],
] as const;

export type Region = { x: number; y: number; w: number; h: number };
export const defaults = { tilt: -26, lift: 75, zoom: 94, theme: 0, format: 0, frame: true, headline: "" };
export type Settings = typeof defaults;
export type Source = HTMLCanvasElement | ImageBitmap;

function surface(w: number, h: number) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  return canvas.getContext("2d")!;
}

type Context = CanvasRenderingContext2D;

function box(ctx: Context, x: number, y: number, w: number, h: number, r: number, fill: string) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

// An editable example made entirely from local vector artwork.
export function demo() {
  const ctx = surface(1440, 860);
  const art = surface(800, 800);
  paint(art, initial, view());
  box(ctx, 0, 0, 1440, 860, 0, "#111115");
  function text(value: string, x: number, y: number, font: string, color = "#f9f4e9") {
    ctx.fillStyle = color;
    ctx.font = font;
    ctx.fillText(value, x, y);
  }
  for (let i = 0; i < 7; i++) {
    const h = 16 + 34 * Math.abs(Math.sin(i * 1.2));
    box(ctx, 58 + i * 8, 63 - h / 2, 5, h, 3, "#ff6029");
  }
  text("Frequency", 136, 78, "bold 42px Arial");
  text("Discover      Library      Radio", 580, 72, "26px Arial", "#c2bfc1");
  box(ctx, 1196, 32, 190, 62, 31, "#29292e");
  text("My studio  ↗", 1228, 72, "23px Arial");
  ctx.save();
  box(ctx, 56, 134, 530, 530, 30, "#000");
  ctx.clip();
  ctx.drawImage(art.canvas, 56, 134, 530, 530);
  ctx.restore();
  text("O R B I T   E N S E M B L E    /    2 0 2 6", 648, 166, "bold 20px Arial", "#ff7342");
  text("Afterglow", 638, 268, "italic 110px Georgia");
  box(ctx, 640, 438, 740, 222, 26, "#f5eee2");
  box(ctx, 682, 488, 116, 116, 58, "#ff5820");
  ctx.fillStyle = "#141318";
  ctx.beginPath();
  ctx.moveTo(728, 522); ctx.lineTo(766, 546); ctx.lineTo(728, 570); ctx.fill();
  text("01    Soft Signal", 842, 504, "bold 32px Arial", "#181719");
  text("03:42", 1260, 504, "23px monospace", "#555");
  for (let i = 0; i < 98; i++) {
    const h = 9 + Math.abs(68 * Math.sin(i * 3.74) * Math.cos(i * 0.18));
    box(ctx, 844 + i * 5, 572 - h / 2, 3.5, h, 2, i < 42 ? "#fb5115" : "#aaa59c");
  }
  box(ctx, 56, 712, 1324, 1, 0, "#44444b");
  text("Up next", 60, 794, "32px Georgia");
  text("02       Midnight Lines", 350, 792, "26px Arial", "#c6c2c0");
  text("03       Slow Motion", 830, 792, "26px Arial", "#c6c2c0");
  text("•••", 1330, 792, "28px Arial");
  return ctx.canvas;
}

export const sampleRegion = { x: 640, y: 438, w: 740, h: 222 };

export function backdrop(width: number, height: number, theme: number) {
  const ctx = surface(width, height);
  const [, dark, mid, light] = themes[theme];
  ctx.scale(width, height);
  ctx.fillStyle = dark;
  ctx.fillRect(0, 0, 1, 1);
  for (let i = 0; i < 4; i++) {
    ctx.save();
    ctx.translate([0.3, 0.82, 0.84, 0.22][i], [0.2, 0.26, 0.87, 0.86][i]);
    ctx.rotate(-0.65 + i * 0.06);
    ctx.scale(1, i % 2 ? 0.28 : 0.74);
    const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 0.84);
    glow.addColorStop(0, i % 2 ? light : mid);
    glow.addColorStop(0.5, mid + "aa");
    glow.addColorStop(1, dark + "00");
    ctx.fillStyle = glow;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }
  const pixels = ctx.getImageData(0, 0, width, height);
  const data = pixels.data;
  for (let i = 0; i < data.length; i += 4) {
    const grain = Math.random() * 15 - 7;
    for (let j = 0; j < 3; j++) data[i+j] += grain;
  }
  ctx.putImageData(pixels, 0, 0);
  return ctx.canvas;
}

export function draw(ctx: Context, source: Source, bg: HTMLCanvasElement, config: Settings,
  area: Region | null, phase: number, selecting: boolean) {
  const { width, height } = ctx.canvas;
  const w = source.width, h = source.height;
  const unit = Math.min(w, h) / 860;
  const bar = config.frame ? 58 * unit : 0;
  ctx.drawImage(bg, 0, 0, width, height);

  // Orthographic projection of the screen and its raised parallel detail plane.
  const angle = selecting ? 0 : config.tilt * Math.PI / 180;
  const reveal = (1 + Math.cos(phase)) / 2;
  const yaw = -angle * (0.85 + 0.45 * Math.sin(phase));
  const pitch = -angle * 0.63;
  const roll = -angle * 0.53;
  const cx = Math.cos(pitch), sx = Math.sin(pitch);
  const cy = Math.cos(yaw), sy = Math.sin(yaw);
  const title = selecting ? "" : config.headline.trim();
  const header = title ? height * (height > width ? 0.25 : 0.17) : 0;
  if (title) {
    ctx.save();
    ctx.font = "bold " + Math.min(width * 0.082, height * 0.082) + "px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#fffaf2";
    ctx.shadowColor = "#12091288";
    ctx.shadowBlur = 32;
    ctx.fillText(title, width / 2, header * 0.66, width * 0.9);
    ctx.restore();
  }
  const scale = Math.min(width * 0.84 / w, (height - header) * 0.81 / (h + bar)) *
    (selecting ? 1 : config.zoom / 100 * (0.95 + 0.05 * reveal)) / (1 + Math.abs(angle) * 0.32);
  ctx.save();
  ctx.translate(width / 2, (height + header) / 2);
  ctx.scale(scale, scale);
  ctx.rotate(-roll);
  const base = ctx.getTransform();
  ctx.transform(cy, 0, sx * sy, cx, 0, 0);
  ctx.translate(-w / 2, (bar - h) / 2);
  const inverse = ctx.getTransform().inverse();
  const r = 28 * unit;
  ctx.shadowColor = "#090310b0";
  ctx.shadowBlur = 100 * scale * unit;
  ctx.shadowOffsetY = 70 * scale * unit;
  box(ctx, -5 * unit, -bar, w + 10 * unit, h + bar + 12 * unit, r, "#141216");
  ctx.shadowColor = "transparent";
  box(ctx, -4 * unit, -bar - 4 * unit, w + 8 * unit, h + bar + 8 * unit, r, "#ffffff88");
  box(ctx, 0, -bar, w, h + bar, r, "#25252b");
  ctx.clip();
  if (bar) {
    for (let i = 0; i < 3; i++) box(ctx, (25 + i * 26) * unit, -36 * unit, 14 * unit, 14 * unit, 7 * unit, ["#ff675c","#ffc052","#50cb68"][i]);
    box(ctx, w * 0.32, -43 * unit, w * 0.36, 27 * unit, 14 * unit, "#ffffff18");
  }
  ctx.drawImage(source, 0, 0);
  if (area && !selecting && config.lift > 0) {
    box(ctx, area.x, area.y, area.w, area.h, 12 * unit, "#08080abb");
  }
  if (area && selecting) {
    ctx.strokeStyle = "#ff5a1f";
    ctx.lineWidth = 3 / scale;
    ctx.strokeRect(area.x, area.y, area.w, area.h);
  }
  ctx.restore();

  if (area && !selecting && config.lift > 0) {
    const { x, y, w: aw, h: ah } = area;
    const z = config.lift * unit * (0.3 + 3.65 * reveal);
    ctx.save();
    ctx.setTransform(base);
    ctx.transform(cy, 0, sx * sy, cx, sy * cx * z, -sx * z);
    ctx.translate(x + (aw - w) / 2, y + (ah + bar - h) / 2);
    const zoom = 1 + z / (1500 * unit);
    ctx.scale(zoom, zoom);
    ctx.shadowColor = "#080310ae";
    ctx.shadowBlur = 0.36 * z * scale;
    ctx.shadowOffsetY = 0.22 * z * scale;
    box(ctx, -aw/2 - unit*3, -ah/2 - unit*3, aw + unit*6, ah + unit*6, r, "#ffffffbb");
    ctx.shadowColor = "transparent";
    box(ctx, -aw/2, -ah/2, aw, ah, r, "#141419");
    ctx.clip();
    ctx.drawImage(source, x, y, aw, ah, -aw/2, -ah/2, aw, ah);
    ctx.restore();
  }
  return inverse;
}
