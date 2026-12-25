# Audit, 25 December 2026

13 page types in English at 360, 390, 768, 1024, 1440 and 1920 px, scrolled fully in Chrome. 56 internal links requested: none broken. Automated accessibility scan (axe, WCAG 2.2 AA) at 390 and 1440 px. Before screenshots are in `docs/before`.

P1 blocks or confuses the client. P2 looks weak. P3 is polish.

## Problems

| # | P | Problem | Page | Size | Why it hurts the client | Fix |
|---|---|---|---|---|---|---|
| 1 | P1 | Headline "Great brands look effortless" does not say what we do | Home | All | Fails the 5-second test | State both halves of the business in the headline |
| 2 | P1 | Hero text runs into the silver ribbon | Home | 360, 768 | The one explaining sentence is unreadable | Place ribbons below the measured text |
| 3 | P1 | Five empty "Client video coming soon" frames fill two screens | Home, Testimonials | All | Tells a buyer we have no clients | Hide on the live site until a testimonial exists |
| 4 | P1 | Social, ad and work images are blank when scrolling quickly | Home | 360 to 1920 | Looks broken; the work is the proof | Load all media once the page is idle |
| 5 | P1 | Service pages lack who it is for and an example | 13 services | All | Client cannot tell if it fits them | Add audience, example and next step |
| 6 | P1 | No single Services menu; software has no route from Work, About or Contact without opening a hub first | All | All | Finding a service takes guessing | Services menu with both groups |
| 7 | P1 | Leads are not stored, and without an email key the live form always fails | Contact | All | Real enquiries are lost | Save to the CMS first, then email |
| 8 | P1 | No CMS: every change needs a developer | All | All | Work and reviews never get added | Payload + PostgreSQL |
| 9 | P2 | Inner pages are a black block, a grey block and a list, with no imagery | Services, Pricing, About, Contact | 1024 and up | Looks like a template | Give inner pages a ribbon composition and real layouts |
| 10 | P2 | Tablets get the stretched phone bar, and the editing scene squeezes its headline to one word a line | Home | 768, 1024 | Looks unfinished on an iPad | A tablet layout and header |
| 11 | P2 | Content is centred at 1560 px but the header sits at the screen edge | All | 1920 | Nothing lines up | One shared container |
| 12 | P2 | Ribbons look airbrushed; the reel's have crisp edges | Home | All | Weaker than the brand film | Light them by direction |
| 13 | P2 | Buttons vary: "Start a project" and "Start with this service" | Services | All | Same action, two names | One wording everywhere |
| 14 | P2 | Closing line repeated as a huge headline on every page says nothing useful | Inner pages | All | Wastes the last chance to convert | Say what happens next |
| 15 | P2 | Project pages end without other work | Work | All | Dead end | Next project and service |
| 16 | P2 | Footer has no services, contact details or social links | All | All | No fallback route | Full footer |
| 17 | P2 | Timeline thumbnails are dim and small; labels fail contrast | Home | All | The strongest scene looks muddy | Brighter, taller, readable labels |
| 18 | P2 | Form choices are small text boxes with no explanation | Contact | All | Hesitation at step one | Large choices with descriptions |
| 19 | P3 | Text at 12.8 to 13.6 px (languages, timeline, hero notes) | All | All | Hard to read | 14 px minimum, 16 px body |
| 20 | P3 | Language links and "All" filter narrower than 44 px | All | All | Missed taps | Enlarge |
| 21 | P3 | Menu does not close with the phone's back button | All | Mobile | Back leaves the site | Tie menu to history |
| 22 | P3 | No page transitions; "Services" pages show default triangle on questions | All | All | Feels unfinished | Short transition, own marker |

## Master prompt checklist

| Item | Status |
|---|---|
| Logo loader, 1.6 s, once per session, reduced motion | Done |
| Ribbon hero, forward and backward | Partly: text overlap, soft look |
| Choose a path | Partly: weak wording |
| Editing, social, ads, software scenes | Partly: tablet layout, blank images |
| Ribbons join as logo | Done |
| Services hubs and pages | Partly: no audience or example |
| Portfolio and project pages | Partly: no industry or format filter, before/after or software case study fields |
| Video testimonials | Partly: player exists, no content, no CMS |
| About | Partly: no team |
| Pricing | Partly: sample prices |
| Blog | Missing |
| Terms | Missing |
| Lead form, validation, spam protection, UTM | Partly: not stored, no client confirmation |
| CMS, roles, lead inbox, CSV, drafts, scheduling | Missing |
| tawk.to with office hours and consent | Missing |
| WhatsApp with page name | Built, waiting for the number |
| Analytics | Missing |
| Booking link | Missing |
| English, Urdu, Arabic | Done, needs native review |
| PWA icon and manifest | Done; offline page missing |
| Sitemap, robots, canonical, social image, Organization and Service schema | Done; Article and Video schema missing |
| Forbidden design list | Clean |

## Status, 25 December 2026

Built since the audit: reel story on the home page, CMS with roles and lead inbox, lead saving, testimonials, blog, terms, live chat, statistics with cookie question, offline page. Screenshots are in `docs/before` and `docs/after`. What still needs an account or content is in `NEEDS_FROM_TAHA.md`.

Measured with a simulated slow phone: LCP 1.7 to 2.2 s (target 2.5), CLS under 0.001 (target 0.1), menu tap 184 to 264 ms (target 200, partly missed). No accessibility violations found by axe on 8 pages at 2 sizes. Real phones, Safari and Firefox were not tested.
