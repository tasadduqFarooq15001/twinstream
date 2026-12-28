# Needed from Taha

Everything below is already built. Each item starts working once the missing piece is added.
"CMS" means `/admin` on the site.

## Before going live

| Needed | Why | Where it goes |
|---|---|---|
| Vercel Pro plan | The free Hobby plan is only for non-commercial sites | Vercel: Settings > Billing |
| Email for leads, a Resend account and a domain | Leads are saved in the CMS without this, but nobody gets an email | Vercel: `RESEND_API_KEY`, `LEADS_TO`, `LEADS_FROM` |
| Real starting prices | All 13 are samples between $20 and $30, including CRM/ERP | CMS > Services |
| Public contact email | Shown in the menu and footer | CMS > Contact and tools |

The site, database (Neon, free plan) and file storage (Vercel Blob) are live since 25 December 2026.

## Content

| Needed | Where it goes |
|---|---|
| Goal and "What we did" for each project, and results with proof if you have them | CMS > Work |
| Testimonial videos, exact quotes, captions (.vtt), and written permission from each client | CMS > Testimonials. They cannot be published until "permission received" is ticked |
| Team names, roles and photos | CMS > Page texts > About |
| Terms text, checked by a lawyer | CMS > Page texts > Terms. The page appears once there is text |
| Your check of the 4 article drafts, and a real example where it says `[TAHA: add real example]` | CMS > Blog. The page appears with the first published article |
| A native reader for the Urdu and Arabic text | Any text can be corrected in the CMS or in `content/` |

## Accounts and links

| Needed | Where it goes |
|---|---|
| WhatsApp number | CMS > Contact and tools |
| tawk.to ID | CMS > Contact and tools |
| Google Analytics ID (`G-...`) or Plausible domain | CMS > Contact and tools |
| Booking link and social profiles | CMS > Contact and tools |

Set these inside tawk.to itself: office hours 9:00 to 18:00 PKT, the offline form, visitor alerts on your phones, and a greeting for each page.

## Search and trust (added 28 December 2026)

| Needed | Where it goes |
|---|---|
| Check the answers to the service questions, above all ad accounts, delivery time and hosting | CMS > Services > Questions |
| Your rules on revisions, refunds, file ownership and cancelled projects. Nothing about these is on the site yet | Send them, or add them in CMS > Services > Questions |
| Link to the Upwork profile, and your OK that "Top Rated, 96%" is still right | CMS > Contact and tools > Find us on. Switch it on there |
| Founder names, roles, photos and experience | CMS > Page texts > About |
| Google Search Console and Bing Webmaster Tools accounts | CMS > Contact and tools takes the two codes |
| Decision: may GPTBot and Google-Extended use the site for AI training? They are allowed now, like every other bot | Tell us, `app/robots.ts` |
| Urdu and Arabic versions of the service questions and articles | CMS. Those pages show only the general questions until then |
| The three sample testimonials replaced with real clients | CMS > Testimonials. Samples cannot be published |
