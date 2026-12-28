export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const LIMITS = { name: 80, reach: 120, message: 2000 };
const MAX_BODY = 16_000;
const WINDOW_MS = 10 * 60 * 1000;
const PER_WINDOW = 3;

// Best effort only: each server instance keeps its own count.
const hits = new Map<string, number[]>();

function limited(ip: string) {
  const now = Date.now();
  if (hits.size > 5000) hits.clear();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= PER_WINDOW) return true;
  hits.set(ip, [...recent, now]);
  return false;
}

const fail = (status: number) => Response.json({ ok: false }, { status });

export async function POST(req: Request) {
  const origin = req.headers.get("origin");
  if (origin && URL.parse(origin)?.host !== req.headers.get("host")) return fail(403);

  const raw = await req.text();
  if (raw.length > MAX_BODY) return fail(413);

  let body: Record<string, unknown>;
  try {
    body = Object(JSON.parse(raw));
  } catch {
    return fail(400);
  }

  // Honeypot: people never see this field, so a value means a bot.
  if (body.website) return Response.json({ ok: true });

  const field = (key: keyof typeof LIMITS) => {
    const value = body[key];
    const text = typeof value === "string" ? value.trim() : "";
    return text.length <= LIMITS[key] ? text : "";
  };
  const name = field("name");
  const reach = field("reach");
  const message = field("message");
  if (!name || !reach || !message) return fail(400);

  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return fail(503);

  if (limited(req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown")) return fail(429);

  // Plain text on purpose: no parse_mode, so visitor input is never read as markup.
  const text = `New message from the website\n\nName: ${name}\nReply to: ${reach}\n\n${message}`;
  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text, link_preview_options: { is_disabled: true } }),
      signal: AbortSignal.timeout(10_000),
    });
    return res.ok ? Response.json({ ok: true }) : fail(502);
  } catch {
    return fail(502);
  }
}
