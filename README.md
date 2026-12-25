# TwinStream website

Next.js site in English, Urdu and Arabic.

```
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
```

## Where to change things

| What | File |
|---|---|
| Prices, WhatsApp number, projects, testimonials | `content/site.ts` |
| Text in each language | `content/en.ts`, `content/ur.ts`, `content/ar.ts` |
| Colors, spacing, opening animation | `app/globals.css` |
| Ribbon shapes and lighting | `lib/ribbons.ts` |
| Logo paths (traced from the PNG) | `lib/logo-paths.ts`, `public/brand/logo.svg` |

## Adding a testimonial

Put the video, poster and `.vtt` captions in `public/media`, then add an entry to `testimonials` in `content/site.ts`.
Only add it once the client has given permission, and use their exact words. The reserved frames disappear by themselves.

## Leads

Copy `.env.example` to `.env.local` (or set the same names in Vercel). Without them:
- in development, leads are saved to `.data/leads.jsonl`
- in production, the form tells the visitor the message was not sent

## Before launch

- Replace the sample prices in `content/site.ts`
- Set the lead email variables and send a test lead
- Have a native reader check the Urdu and Arabic text