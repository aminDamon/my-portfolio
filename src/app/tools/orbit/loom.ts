export const palettes = [
  { name: "Solar flare", colors: ["#ff3414", "#ff802d", "#ffe4af"] },
  { name: "Glacier", colors: ["#234aff", "#17d6ff", "#ccfff8"] },
  { name: "Iris", colors: ["#782aff", "#ff3aab", "#ffe8f0"] },
  { name: "Aurora", colors: ["#007a79", "#38ffad", "#e7ff85"] },
];

export const shapes = ["Trefoil", "Bloom", "Halo"] as const;
export const initial = { shape: 0, palette: 0, twist: 5, threads: 78, spread: 66 };
export type Design = typeof initial;
export const view = () => ({ pitch: 0.32, yaw: -0.22, time: 0 });
const tau = Math.PI * 2;
const { sin, cos } = Math;

function spine(t: number, shape: number, time: number) {
  if (shape === 0) return [
    sin(t) + 1.94 * sin(2 * t),
    cos(t) - 1.94 * cos(2 * t),
    -1.16 * sin(3 * t + 0.24 * sin(time)),
  ];
  const r = shape === 1 ? 2 + 0.73 * cos(5 * t) : 2.26;
  return [r * cos(t), r * sin(t), 1.1 * sin((shape === 1 ? 3 : 2) * t + time * 0.45)];
}

export function paint(ctx: CanvasRenderingContext2D, design: Design, camera: ReturnType<typeof view>) {
  const { width, height } = ctx.canvas;
  const unit = Math.min(width, height) / 8.6;
  const { shape, threads, spread, twist, palette } = design;
  const colors = palettes[palette].colors;
  const { time, pitch } = camera;
  const yaw = camera.yaw + 0.37 * sin(time * 0.48);
  const a = cos(yaw), b = sin(yaw), c = cos(pitch), d = sin(pitch);
  const roll = time * 0.15 + 0.34;
  const e = cos(roll), f = sin(roll);

  ctx.save();
  ctx.translate(width / 2, height / 2);
  ctx.scale(unit, unit);
  const haze = ctx.createRadialGradient(0, 0, 0, 0, 0, 5);
  haze.addColorStop(0, colors[0] + "24");
  haze.addColorStop(1, "#08080a00");
  ctx.fillStyle = "#08080a";
  ctx.fillRect(-width, -height, width * 2, height * 2);
  ctx.fillStyle = haze;
  ctx.fillRect(-width, -height, width * 2, height * 2);
  ctx.globalCompositeOperation = "lighter";
  ctx.fillStyle = "#efece6";
  for (let i = 1; i < 680; i++) {
    ctx.globalAlpha = 0.2 + 0.16 * sin(i + time);
    const size = 0.007 + (i % 5) * 0.003;
    ctx.fillRect(10 * sin(i * 42.713), 10 * cos(i * 73.456), size, size);
  }

  // Build a moving frame perpendicular to the spine at each sample.
  const steps = 384;
  const frames = Array.from({ length: steps + 1 }, (_, i) => {
    const t = tau * i / steps;
    const [x, y, z] = spine(t, shape, time);
    const [x1, y1, z1] = spine(t + 0.001, shape, time);
    const dx = x1 - x, dy = y1 - y, dz = z1 - z;
    const xy = Math.hypot(dx, dy);
    const len = Math.hypot(xy, dz);
    const u = -dy / xy, v = dx / xy;
    const angle = twist * t + time + 0.45 * sin(3 * t - time);
    const radius = spread / 100 * (1 + 0.2 * sin(4 * t + time));
    return { x, y, z, u, v, w: dz / len, h: xy / len, m: radius * cos(angle), n: radius * sin(angle) };
  });

  // Project each filament in perspective. Additive ink brightens crossings.
  ctx.lineCap = "round";
  for (let j = 0; j < threads; j++) {
    const fraction = j / (threads - 1);
    const offset = fraction * 2 - 1;
    const bend = 0.36 * sin(tau * fraction + time);
    const color = colors[fraction < 0.42 ? 0 : fraction < 0.82 ? 1 : 2];
    ctx.strokeStyle = color;
    let px = 0, py = 0;
    for (let i = 0; i <= steps; i++) {
      const frame = frames[i];
      const p = offset * frame.m - bend * frame.n;
      const q = offset * frame.n + bend * frame.m;
      const x = frame.x + frame.u * p - frame.v * frame.w * q;
      const y = frame.y + frame.v * p + frame.u * frame.w * q;
      const z = frame.z + frame.h * q;
      const rx = a * x + b * z;
      const rz = a * z - b * x;
      const ry = c * y - d * rz;
      const depth = d * y + c * rz;
      const scale = 12 / (13 - depth);
      px = (rx * e - ry * f) * scale;
      py = (rx * f + ry * e) * scale;
      if (i === 0) {
        ctx.beginPath();
        ctx.moveTo(px, py);
        continue;
      }
      ctx.lineTo(px, py);
      if (i % 16 === 0) {
        ctx.globalAlpha = Math.min(0.94, (0.50 + 0.12 * depth) * (j % 9 === 0 ? 1.4 : 0.85));
        ctx.lineWidth = (j % 9 === 0 ? 0.022 : 0.011) * scale;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(px, py);
      }
      if (j % 4 === 0 && i === 1 + Math.floor((j * 47 + time * 34) % steps)) {
        ctx.fillStyle = colors[2];
        ctx.globalAlpha = 0.95;
        ctx.fillRect(px, py, 0.038, 0.038);
      }
    }
  }
  ctx.restore();
}
