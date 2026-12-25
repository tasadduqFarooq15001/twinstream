# TwinStream website

Next.js site in English, Urdu and Arabic, with a Payload CMS at `/admin`.

```
npm install
npm run dev                   # http://localhost:3000 and /admin
npm run build                 # production build
npm run start                 # run the production build
```

The first run writes `.env` with random secrets, creates a private Postgres database in `.data/pg` and copies in the starting content. Nothing else has to be installed. Git ignores `.env` and `.data`.

The first person to register at `/admin` becomes Admin.

## Who can do what

| Role | Can do |
|---|---|
| Admin | Everything, including users and "Contact and tools" |
| Editor | Services, work, testimonials, blog, media and page texts |
| Sales | Leads only: status, notes and CSV export |

## Editing

- Published changes show on the site straight away. Drafts show only through the preview button.
- Switch language at the top right of the CMS. Empty Urdu or Arabic fields fall back to English.
- A testimonial cannot be published until "permission received" is ticked.
- Texts on buttons and forms are in `content/en.ts`, `ur.ts` and `ar.ts`, not in the CMS.

## Changing the CMS fields

Edit `cms/`, then run:

```
npm run payload -- migrate:create name-of-change
npm run payload -- generate:types
```

## Publishing on Vercel

Add the values listed in `.env.example`. The build updates the tables by itself. Run the seed once to copy the starting content: `npm run seed` with `DATABASE_URL` and the `S3_...` values set to the live ones.

Without `DATABASE_URL` the site still works from `content/`, with no CMS. The form then needs the email values, otherwise it tells the visitor the message was not sent.

Vercel runs scheduled publishing once a day (`vercel.json`). Running it more often needs a paid Vercel plan or an outside scheduler.

## Backups

- Live database: turn on backups at the database provider, and turn on versioning for the file storage.
- This computer: stop the site, then copy the `.data` folder.

## Other files

| What | File |
|---|---|
| Colors, spacing, opening animation | `app/globals.css` |
| Opening film on the home page | `components/Story.tsx` |
| Ribbon shapes and lighting | `lib/ribbons.ts` |
| Logo | `lib/logo-paths.ts`, `lib/logo-art.ts` |

`NEEDS_FROM_TAHA.md` lists the accounts and content still missing.
