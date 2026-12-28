# Amin Hadi — portfolio

Source of [amin-hadi.vercel.app](https://amin-hadi.vercel.app), built with Next.js, React, TypeScript and Tailwind CSS.

## Development

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
npm run lint
```

## Structure

| Path | Contents |
|---|---|
| `src/content/profile.json` | Profile, projects, experience and links |
| `src/content/en.ts` | Interface copy and defaults |
| `src/components/sections/` | Home page sections |
| `src/app/tools/` | Small browser tools |
| `src/app/(tools)/setup/` | Content editor; saving works on a local development server only |
| `docs/contact-form.md` | Contact form setup |

## Deployment

A push to `main` deploys to Vercel. The contact form needs `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID`; see [docs/contact-form.md](docs/contact-form.md).

## License

Code is MIT licensed; personal content is excluded. See [LICENSE](LICENSE).
