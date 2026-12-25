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
| Client projects with permission to show them | CMS > Work |
| Testimonial videos, exact quotes, captions (.vtt), and written permission from each client | CMS > Testimonials. They cannot be published until "permission received" is ticked |
| Team names, roles and photos | CMS > Page texts > About |
| Terms text, checked by a lawyer | CMS > Page texts > Terms. The page appears once there is text |
| Blog articles | CMS > Blog. The page appears with the first article |
| A native reader for the Urdu and Arabic text | Any text can be corrected in the CMS or in `content/` |

## Accounts and links

| Needed | Where it goes |
|---|---|
| WhatsApp number | CMS > Contact and tools |
| tawk.to ID | CMS > Contact and tools |
| Google Analytics ID (`G-...`) or Plausible domain | CMS > Contact and tools |
| Booking link and social profiles | CMS > Contact and tools |

Set these inside tawk.to itself: office hours 9:00 to 18:00 PKT, the offline form, visitor alerts on your phones, and a greeting for each page.
