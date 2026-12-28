import type { CollectionConfig, Field } from "payload";
import { adminField, canEdit, contentAccess, drafts, hideFrom, isAdmin, lines, order, preview, seo, siteHooks, slug, videoLink, web } from "./shared";

const noSales = hideFrom("sales");
const paths = [{ label: "Video & Content", value: "video" }, { label: "Software & AI", value: "software" }];

export const Users: CollectionConfig = {
  slug: "users",
  auth: { maxLoginAttempts: 5, lockTime: 10 * 60_000, tokenExpiration: 60 * 60 * 12 },
  admin: { useAsTitle: "email", defaultColumns: ["name", "email", "role"], group: "Admin", hidden: hideFrom("editor", "sales") },
  access: {
    read: ({ req }) => (req.user?.role === "admin" ? true : req.user ? { id: { equals: req.user.id } } : false),
    update: ({ req }) => (req.user?.role === "admin" ? true : req.user ? { id: { equals: req.user.id } } : false),
    create: isAdmin, delete: isAdmin, unlock: isAdmin,
  },
  hooks: {
    beforeChange: [async ({ operation, data, req }) => {
      // the very first account owns the site
      if (operation === "create" && !(await req.payload.count({ collection: "users", req })).totalDocs) data.role = "admin";
      return data;
    }],
  },
  fields: [
    { name: "name", type: "text" },
    {
      name: "role", type: "select", required: true, defaultValue: "editor", saveToJWT: true, access: { create: adminField, update: adminField },
      options: [{ label: "Admin: everything", value: "admin" }, { label: "Editor: content only", value: "editor" }, { label: "Sales: leads only", value: "sales" }],
    },
  ],
};

export const Media: CollectionConfig = {
  slug: "media",
  labels: { singular: "File", plural: "Media" },
  admin: { group: "Content", hidden: noSales, defaultColumns: ["filename", "alt", "updatedAt"] },
  access: { read: () => true, create: canEdit, update: canEdit, delete: canEdit },
  hooks: siteHooks,
  upload: {
    staticDir: ".data/media",
    mimeTypes: ["image/jpeg", "image/png", "image/webp", "image/avif", "video/mp4", "video/webm", "text/vtt"],
    formatOptions: { format: "webp", options: { quality: 82 } },
    resizeOptions: { width: 2400, height: 2400, fit: "inside", withoutEnlargement: true },
    adminThumbnail: "thumb",
    imageSizes: [{ name: "thumb", width: 400, height: 400, fit: "inside", formatOptions: { format: "webp", options: { quality: 70 } } }],
  },
  fields: [{ name: "alt", label: "Description", type: "text", required: true, localized: true, admin: { description: "Say what is in the picture or video. Read aloud to blind visitors and used by search engines." } }],
};

export const Services: CollectionConfig = {
  slug: "services",
  admin: { useAsTitle: "name", defaultColumns: ["name", "path", "from", "_status"], group: "Content", hidden: noSales, preview: preview("/services/") },
  access: contentAccess, versions: drafts, hooks: siteHooks, defaultSort: "order",
  fields: [
    slug, order,
    { name: "path", label: "Side", type: "select", required: true, options: paths, admin: { position: "sidebar" } },
    { name: "from", label: "Starting price in US dollars", type: "number", required: true, min: 0, admin: { position: "sidebar" } },
    { name: "name", type: "text", required: true, localized: true, admin: { description: "The words clients search for, e.g. Shopify Development." } },
    { name: "short", label: "What it is, in one line", type: "text", required: true, localized: true },
    { name: "who", label: "Who it is for", type: "textarea", required: true, localized: true },
    { name: "problem", label: "The problem it solves", type: "textarea", required: true, localized: true },
    { name: "answer", label: "Direct answer, 2 or 3 sentences", type: "textarea", localized: true, admin: { description: "What the service is, for whom, and what they get. Shown at the top of the page and used by search and AI tools." } },
    lines("gets", "What the client receives"),
    { name: "faqs", label: "Questions about this service", type: "array", localized: true, admin: { description: "Shown above the general questions." }, fields: [{ name: "q", label: "Question", type: "text", required: true }, { name: "a", label: "Answer", type: "textarea", required: true }] },
    { name: "example", label: "A real example", type: "group", fields: [
      { name: "start", label: "It starts with", type: "text", localized: true },
      { name: "work", label: "We take care of", type: "text", localized: true },
      { name: "end", label: "They end up with", type: "text", localized: true },
    ] },
    seo,
  ],
};

/** A client's work goes live only after both boxes are ticked. */
const confirm = (name: string, label: string, needed: string): Field => ({
  name, label, type: "checkbox", defaultValue: false,
  admin: { position: "sidebar", description: "Needed before client work can be published.", condition: (d) => d.label === "client" },
  validate: (v: unknown, { data }: { data: unknown }) => { const d = data as { _status?: string; label?: string }; return d?._status !== "published" || d?.label !== "client" || v === true || needed; },
});

export const Projects: CollectionConfig = {
  slug: "projects",
  labels: { singular: "Project", plural: "Work" },
  admin: { useAsTitle: "title", defaultColumns: ["title", "kind", "label", "_status"], group: "Content", hidden: noSales, preview: preview("/work/") },
  access: contentAccess, versions: drafts, hooks: siteHooks, defaultSort: "order",
  fields: [
    slug, order,
    { name: "kind", label: "Side", type: "select", required: true, defaultValue: "video", options: paths, admin: { position: "sidebar" } },
    { name: "service", type: "relationship", relationTo: "services", required: true, admin: { position: "sidebar" } },
    { name: "label", label: "Whose work is it?", type: "select", required: true, defaultValue: "client", admin: { position: "sidebar" }, options: [{ label: "Client project", value: "client" }, { label: "Our own brand", value: "own" }, { label: "Concept (shown with a Concept label)", value: "concept" }] },
    confirm("madeByUs", "We made it", "Tick this only if our team made the video."),
    confirm("permission", "Client allows us to show it", "Tick this once the client has agreed."),
    { name: "shownSince", label: "First shown here on", type: "date", defaultValue: () => new Date().toISOString(), admin: { position: "sidebar", description: "Search engines ask for this date." } },
    { name: "client", label: "Client name", type: "text", admin: { position: "sidebar", condition: (d) => d.label === "client" } },
    { name: "confidential", label: "Show as \"Confidential client\"", type: "checkbox", admin: { position: "sidebar", condition: (d) => d.label === "client" } },
    { type: "tabs", tabs: [
      { label: "Overview", fields: [
        { name: "title", type: "text", required: true, localized: true },
        { name: "text", label: "Short description", type: "textarea", required: true, localized: true },
        { name: "industry", type: "text", localized: true },
        { name: "ratio", label: "Shape of the video or picture", type: "select", required: true, defaultValue: "9 / 16", options: ["9 / 16", "1 / 1", "4 / 5", "16 / 9", "4 / 3"].map((v) => ({ label: v.replaceAll(" ", "").replace("/", ":"), value: v })) },
        { name: "poster", label: "Cover picture", type: "upload", relationTo: "media", required: true, filterOptions: { mimeType: { contains: "image" } } },
        { name: "video", type: "upload", relationTo: "media", filterOptions: { mimeType: { contains: "video" } } },
        videoLink(),
        { name: "teaser", label: "Short silent clip for the cards (about 6 seconds)", type: "upload", relationTo: "media", filterOptions: { mimeType: { contains: "video" } }, admin: { description: "Plays on the Work page. Without it the card shows the cover picture, so visitors never download the full video there." } },
        { name: "sound", label: "The video has sound", type: "checkbox" },
        { name: "seconds", label: "Length in seconds", type: "number", min: 1 },
        { name: "clips", label: "More videos in this series", type: "array", admin: { description: "Other versions, such as a second hook." }, fields: [
          { name: "title", type: "text", required: true, localized: true },
          { name: "video", type: "upload", relationTo: "media", required: true, filterOptions: { mimeType: { contains: "video" } } },
          { name: "poster", label: "Cover picture", type: "upload", relationTo: "media", required: true, filterOptions: { mimeType: { contains: "image" } } },
        ] },
        { name: "captions", label: "Captions (.vtt file)", type: "upload", relationTo: "media", filterOptions: { mimeType: { equals: "text/vtt" } } },
        { name: "before", label: "Before version, for the comparison slider", type: "upload", relationTo: "media" },
      ] },
      { label: "Case study", fields: [
        { name: "problem", label: "Goal or problem", type: "textarea", localized: true },
        { name: "role", label: "What we did", type: "textarea", localized: true },
        lines("decisions", "Editing decisions: hook, pacing, captions, sound, color"),
        { name: "transcript", label: "Transcript, or what happens in the video", type: "textarea", localized: true, admin: { description: "Leave an empty line between paragraphs." } },
        { name: "solution", type: "textarea", localized: true },
        lines("features", "Main features"),
        { name: "stack", label: "Built with", type: "text" },
        web("live", "Live link"),
        { name: "shots", label: "Screenshots", type: "upload", relationTo: "media", hasMany: true, filterOptions: { mimeType: { contains: "image" } } },
        { name: "metrics", label: "Results", type: "array", admin: { description: "Only real numbers the client has confirmed." }, fields: [{ name: "value", type: "text", required: true }, { name: "label", type: "text", required: true, localized: true }] },
      ] },
      { label: "Search result", fields: [seo] },
    ] },
  ],
};

export const Testimonials: CollectionConfig = {
  slug: "testimonials",
  admin: { useAsTitle: "client", defaultColumns: ["client", "company", "permission", "_status"], group: "Content", hidden: noSales, preview: preview("/testimonials") },
  access: contentAccess, versions: drafts, defaultSort: "order",
  hooks: siteHooks,
  fields: [
    order,
    {
      name: "permission", label: "Client permission received", type: "checkbox", defaultValue: false,
      admin: { position: "sidebar", description: "Needed before this can be published." },
      validate: (v: unknown, { data }: { data: unknown }) => (data as { _status?: string })?._status !== "published" || v === true || "Tick this once the client has agreed. It cannot be published without it.",
    },
    { name: "featured", label: "Show as the large one", type: "checkbox", admin: { position: "sidebar" } },
    { name: "client", label: "Client name", type: "text", required: true },
    { type: "row", fields: [{ name: "role", type: "text", localized: true }, { name: "company", type: "text" }, { name: "country", type: "text", localized: true }] },
    { name: "quote", label: "Their exact words", type: "textarea", required: true, localized: true },
    { name: "video", type: "upload", relationTo: "media", filterOptions: { mimeType: { contains: "video" } } },
    videoLink(),
    { name: "poster", label: "Cover picture", type: "upload", relationTo: "media", filterOptions: { mimeType: { contains: "image" } } },
    { name: "captions", label: "Captions (.vtt file)", type: "upload", relationTo: "media", filterOptions: { mimeType: { equals: "text/vtt" } } },
    { name: "transcript", type: "textarea", localized: true },
    { type: "row", fields: [{ name: "service", type: "relationship", relationTo: "services" }, { name: "project", type: "relationship", relationTo: "projects" }] },
  ],
};

export const Posts: CollectionConfig = {
  slug: "posts",
  labels: { singular: "Article", plural: "Blog" },
  admin: { useAsTitle: "title", defaultColumns: ["title", "publishedAt", "_status"], group: "Content", hidden: noSales, preview: preview("/blog/") },
  access: contentAccess, versions: drafts, defaultSort: "-publishedAt", hooks: siteHooks,
  fields: [
    slug,
    { name: "publishedAt", label: "Date", type: "date", required: true, defaultValue: () => new Date().toISOString(), admin: { position: "sidebar" } },
    { name: "author", label: "Author", type: "text", admin: { position: "sidebar", description: "The real person who wrote or checked it." } },
    { name: "service", label: "Related service", type: "relationship", relationTo: "services", admin: { position: "sidebar" } },
    { name: "project", label: "Example from our work", type: "relationship", relationTo: "projects", admin: { position: "sidebar" } },
    { name: "title", type: "text", required: true, localized: true },
    { name: "excerpt", label: "Short summary", type: "textarea", required: true, localized: true },
    { name: "cover", type: "upload", relationTo: "media", filterOptions: { mimeType: { contains: "image" } } },
    { name: "body", type: "richText", required: true, localized: true },
    seo,
  ],
};
