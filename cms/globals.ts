import type { GlobalConfig } from "payload";
import { homeSections } from "@/lib/types";
import { canEdit, globalHook, hideFrom, isAdmin, lines, preview, seo, web } from "./shared";

const base = { access: { read: () => true, update: canEdit }, hooks: { afterChange: [globalHook] } };
const admin = { group: "Website", hidden: hideFrom("sales") };
const names: Record<(typeof homeSections)[number], string> = { streams: "Services and prices", software: "Software example", work: "Selected work", testimonials: "Testimonials", process: "How a project runs" };

const code = (v: unknown) => !v || /^[\w-]{10,100}$/.test(String(v)) || "Paste only the code, without the rest of the tag.";

export const Home: GlobalConfig = {
  slug: "home", label: "Home page", ...base, admin: { ...admin, preview: preview("") },
  fields: [
    { ...lines("headline", "Headline"), admin: { description: "Two short lines." } } as ReturnType<typeof lines>,
    { ...lines("headline2", "Second headline, after scrolling"), admin: { description: "Two short lines." } } as ReturnType<typeof lines>,
    { name: "sub", label: "Text under the headline", type: "textarea", localized: true },
    {
      name: "sections", label: "Sections under the opening film", type: "array", admin: { description: "Drag to reorder. Untick to hide." },
      fields: [{ name: "section", type: "select", required: true, options: homeSections.map((value) => ({ value, label: names[value] })) }, { name: "show", type: "checkbox", defaultValue: true }],
    },
    seo,
  ],
};

export const Pages: GlobalConfig = {
  slug: "pages", label: "Page texts", ...base, admin,
  fields: [{ type: "tabs", tabs: [
    { label: "About", fields: [
      { name: "aboutTitle", label: "Title", type: "text", localized: true },
      { name: "aboutBody", label: "Text", type: "textarea", localized: true, admin: { description: "Leave an empty line between paragraphs." } },
      { name: "team", type: "array", fields: [{ name: "name", type: "text", required: true }, { name: "role", type: "text", required: true, localized: true }, { name: "bio", label: "Experience, in two or three sentences", type: "textarea", localized: true }, web("link", "Public profile, e.g. LinkedIn"), { name: "photo", type: "upload", relationTo: "media" }] },
    ] },
    { label: "Questions", fields: [{ name: "faqs", label: "Questions on service pages", type: "array", fields: [{ name: "q", label: "Question", type: "text", required: true, localized: true }, { name: "a", label: "Answer", type: "textarea", required: true, localized: true }] }] },
    { label: "Privacy", fields: [{ name: "privacy", type: "textarea", localized: true, admin: { description: "Leave an empty line between paragraphs." } }] },
    { label: "Terms", fields: [{ name: "terms", type: "textarea", localized: true, admin: { description: "The Terms page and its links appear once there is text here. Have it checked by a lawyer." } }] },
  ] }],
};

export const Settings: GlobalConfig = {
  slug: "settings", label: "Contact and tools", ...base, access: { read: () => true, update: isAdmin }, admin: { ...admin, hidden: hideFrom("sales", "editor") },
  fields: [
    { name: "email", label: "Public email", type: "email" },
    { name: "whatsapp", label: "WhatsApp number", type: "text", admin: { description: "With country code, e.g. +92 300 1234567. The WhatsApp button appears once this is filled in." }, validate: (v: unknown) => !v || /^\+?[\d\s()-]{8,22}$/.test(String(v)) || "Enter the number with its country code." },
    web("calendar", "Booking link", "Calendly, Cal.com or similar."),
    { name: "footerLine", label: "Line in the footer", type: "text", localized: true },
    { name: "social", label: "Social links", type: "array", fields: [{ name: "name", type: "text", required: true }, web("url", "Link")] },
    {
      name: "profiles", label: "Find us on", type: "array", admin: { description: "Marketplace profiles. Each one appears only while it is switched on and has a link." },
      fields: [
        { type: "row", fields: [{ name: "name", label: "Website, e.g. Upwork", type: "text", required: true }, { name: "show", label: "Show on the site", type: "checkbox", defaultValue: false }] },
        web("url", "Link to the profile"),
        { name: "line", label: "What it says", type: "text", localized: true, admin: { description: "Only what the profile shows today, and whose profile it is." } },
        { name: "checked", label: "Last checked", type: "date" },
      ],
    },
    { name: "google", label: "Google Search Console code", type: "text", admin: { description: "Only the content value of the HTML tag Google gives you." }, validate: code },
    { name: "bing", label: "Bing Webmaster Tools code", type: "text", admin: { description: "Only the content value of the msvalidate.01 tag." }, validate: code },
    { name: "tawk", label: "tawk.to ID", type: "text", admin: { description: "The part after embed.tawk.to/ in the code tawk.to gives you, e.g. 65a1b2c3/1hk2m3n4" }, validate: (v: unknown) => !v || /^[a-z0-9]+\/[a-z0-9]+$/i.test(String(v)) || "It should look like 65a1b2c3/1hk2m3n4" },
    { name: "ga", label: "Google Analytics ID", type: "text", validate: (v: unknown) => !v || /^G-[A-Z0-9]+$/.test(String(v)) || "It starts with G-" },
    { name: "plausible", label: "Plausible domain", type: "text", validate: (v: unknown) => !v || /^[a-z0-9.-]+$/i.test(String(v)) || "Only the domain, e.g. twinstream.com" },
  ],
};
