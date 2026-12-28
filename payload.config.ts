import path from "node:path";
import { fileURLToPath } from "node:url";
import { postgresAdapter } from "@payloadcms/db-postgres";
import { resendAdapter } from "@payloadcms/email-resend";
import { EXPERIMENTAL_TableFeature, lexicalEditor } from "@payloadcms/richtext-lexical";
import { s3Storage } from "@payloadcms/storage-s3";
import { vercelBlobStorage } from "@payloadcms/storage-vercel-blob";
import { buildConfig } from "payload";
import sharp from "sharp";
import { Leads } from "./cms/leads";
import { Media, Posts, Projects, Services, Testimonials, Users } from "./cms/collections";
import { Home, Pages, Settings } from "./cms/globals";

const dir = path.dirname(fileURLToPath(import.meta.url));
const env = process.env;

export default buildConfig({
  admin: { user: Users.slug, importMap: { baseDir: dir }, meta: { titleSuffix: " | TwinStream" } },
  collections: [Leads, Projects, Testimonials, Services, Posts, Media, Users],
  globals: [Home, Pages, Settings],
  localization: {
    locales: [{ code: "en", label: "English" }, { code: "ur", label: "Urdu", rtl: true }, { code: "ar", label: "Arabic", rtl: true }],
    defaultLocale: "en",
    fallback: true,
  },
  secret: env.PAYLOAD_SECRET || "",
  // Tables change only through the files in cms/migrations, on every machine.
  db: postgresAdapter({ pool: { connectionString: env.DATABASE_URL || "", max: env.VERCEL ? 3 : 10 }, push: false, migrationDir: path.resolve(dir, "cms/migrations") }),
  editor: lexicalEditor({ features: ({ defaultFeatures }) => [...defaultFeatures, EXPERIMENTAL_TableFeature()] }),
  sharp,
  graphQL: { disable: true },
  upload: { limits: { fileSize: 200_000_000 } },
  typescript: { outputFile: path.resolve(dir, "payload-types.ts") },
  ...(env.RESEND_API_KEY && env.LEADS_FROM && { email: resendAdapter({ apiKey: env.RESEND_API_KEY, defaultFromAddress: env.LEADS_FROM, defaultFromName: "TwinStream" }) }),
  plugins: [
    // Files go to Vercel's own storage when it is connected, or to any S3 storage, or stay on this computer.
    vercelBlobStorage({
      enabled: !!env.BLOB_READ_WRITE_TOKEN && !env.S3_BUCKET,
      alwaysInsertFields: true, // the same tables with and without it
      token: env.BLOB_READ_WRITE_TOKEN || "",
      clientUploads: true, // straight from the browser: Vercel refuses larger requests
      addRandomSuffix: true,
      collections: { media: { disablePayloadAccessControl: true } }, // public files, sent by the storage itself
    }),
    s3Storage({
      enabled: !!env.S3_BUCKET,
      bucket: env.S3_BUCKET || "",
      clientUploads: true,
      collections: { media: true },
      config: { endpoint: env.S3_ENDPOINT || undefined, region: env.S3_REGION || "auto", forcePathStyle: true, credentials: { accessKeyId: env.S3_ACCESS_KEY_ID || "", secretAccessKey: env.S3_SECRET_ACCESS_KEY || "" } },
    }),
  ],
  // Scheduled publishing. Vercel calls the queue through vercel.json; a normal server runs it itself.
  jobs: {
    access: { run: ({ req }) => !!req.user || (!!env.CRON_SECRET && req.headers.get("authorization") === `Bearer ${env.CRON_SECRET}`) },
    ...(!env.VERCEL && { autoRun: [{ cron: "* * * * *", limit: 20 }], shouldAutoRun: () => env.NEXT_PHASE !== "phase-production-build" }),
  },
});
