// Finds your chat id and saves it to .env.local. Send /start to the bot first.
// Run: node --env-file=.env.local scripts/telegram-chat-id.mjs
import { readFileSync, writeFileSync } from "node:fs";

const token = process.env.TELEGRAM_BOT_TOKEN;
if (!token) throw new Error("TELEGRAM_BOT_TOKEN is empty in .env.local");

const res = await fetch(`https://api.telegram.org/bot${token}/getUpdates`);
const data = await res.json();
if (!data.ok) throw new Error(`Telegram refused: ${data.description}`);

const chat = data.result.map((u) => u.message?.chat).findLast((c) => c?.type === "private");
if (!chat) throw new Error("No message found. Send /start to your bot, then run this again.");

const env = readFileSync(".env.local", "utf8").replace(/^TELEGRAM_CHAT_ID=.*\r?\n?/m, "").trimEnd();
writeFileSync(".env.local", `${env}\nTELEGRAM_CHAT_ID=${chat.id}\n`);
console.log(`Saved TELEGRAM_CHAT_ID=${chat.id} for ${chat.first_name ?? "your chat"}`);
