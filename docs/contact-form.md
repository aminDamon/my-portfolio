# Contact form (website to Telegram)

A visitor fills the form in the Contact section; the message arrives in a private Telegram chat through a bot.

`ContactForm.tsx` → `POST /api/contact` → Telegram Bot API `sendMessage`

## Files

| File | Role |
|---|---|
| `src/components/sections/ContactForm.tsx` | Form and status messages |
| `src/app/api/contact/route.ts` | Validation, spam protection, delivery |
| `src/content/en.ts` (`contact.form`) | Form copy |
| `scripts/telegram-chat-id.mjs` | Finds the chat id and saves it to `.env.local` |

## Configuration

| Variable | Value |
|---|---|
| `TELEGRAM_BOT_TOKEN` | Token from @BotFather. Secret. |
| `TELEGRAM_CHAT_ID` | The chat that receives the messages |

Locally, both live in `.env.local` (ignored by git). In production, set them in Vercel under Settings → Environment Variables. Never commit them.

### First-time setup

1. Create a bot with @BotFather and put its token in `.env.local`.
2. Send `/start` to the bot.
3. Run `node --env-file=.env.local scripts/telegram-chat-id.mjs`.
4. Add both variables in Vercel and redeploy.

### Replacing the token

Use `/revoke` in @BotFather, update the value in `.env.local` and in Vercel, then redeploy.

## Behaviour

| Response | Meaning |
|---|---|
| 200 | Delivered, or silently dropped because the hidden honeypot field was filled |
| 400 | Invalid JSON, or a field is missing or too long |
| 403 | Request came from another origin |
| 413 | Body too large |
| 429 | More than 3 messages in 10 minutes from one address |
| 502 | Telegram rejected the request or timed out |
| 503 | The variables are not set |

The rate limit is kept in memory per server instance, so it is best effort. Messages are sent as plain text and are not stored by the site.

## Checks

- 2026-12-28, local production build: the 200 (honeypot), 400, 403 and 503 responses were checked, and a message sent from the form arrived in Telegram.
- 2026-12-28, production: deployed (commit `4b2a4e2`), the form is on the page and the route answers 400 to an empty body. Delivery from the live site has not been tested yet.
