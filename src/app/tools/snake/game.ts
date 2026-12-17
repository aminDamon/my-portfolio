export const size = 18;
export const moves = { right: 1, down: size, left: -1, up: -size };
export type Direction = keyof typeof moves;
export type Game = {
  body: number[];
  food: number;
  direction: Direction;
  queue: Direction[];
  status: "ready" | "running" | "paused" | "lost" | "won";
  score: number;
  record: number;
};

export function start(): Game {
  const row = size * 8;
  return {
    body: [10, 9, 8, 7, 6, 6 + size, 6 + size * 2, 6 + size * 3, 5 + size * 3, 4 + size * 3].map(cell => row + cell),
    food: row + 14,
    direction: "right",
    queue: [],
    status: "ready",
    score: 0,
    record: 0,
  };
}

export function toggle(game: Game): Game {
  if (game.status === "running") return { ...game, status: "paused" };
  if (game.status === "paused") return { ...game, status: "running" };
  return { ...start(), record: game.record, status: "running" };
}

export function steer(game: Game, next: Direction): Game {
  if (game.status !== "ready" && game.status !== "running") return game;
  const previous = game.queue.at(-1) ?? game.direction;
  if (game.queue.length >= 2 || moves[previous] === -moves[next]) return game;
  const queue = previous === next ? game.queue : [...game.queue, next];
  return { ...game, status: "running", queue };
}

export function advance(game: Game, random: number): Game {
  if (game.status !== "running") return game;
  const direction = game.queue[0] ?? game.direction;
  const head = game.body[0];
  const next = head + moves[direction];
  const wall = next < 0 || next >= size * size ||
    (direction === "left" && head % size === 0) ||
    (direction === "right" && head % size === size - 1);
  const ate = next === game.food;
  // The tail vacates its cell on the same tick unless the snake grows.
  const trail = ate ? game.body : game.body.slice(0, -1);
  if (wall || trail.includes(next)) return { ...game, status: "lost" };

  const body = [next, ...trail];
  const moved = { ...game, direction, body, queue: game.queue.slice(1) };
  if (!ate) return moved;

  const taken = new Set(body);
  const free = Array.from({ length: size * size }, (_, i) => i).filter(i => !taken.has(i));
  return {
    ...moved,
    score: game.score + 10,
    record: Math.max(game.record, game.score + 10),
    food: free.length ? free[Math.floor(random * free.length)] : -1,
    status: free.length ? "running" : "won",
  };
}
