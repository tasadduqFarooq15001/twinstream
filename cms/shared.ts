import { revalidatePath } from "next/cache";
import type { Access, CollectionAfterChangeHook, CollectionAfterDeleteHook, CollectionConfig, Field, FieldAccess, GlobalAfterChangeHook } from "payload";
import { embedOf } from "@/lib/embed";

export type Role = "admin" | "editor" | "sales";
const role = (u: unknown) => (u as { role?: Role } | null)?.role;

export const isAdmin: Access = ({ req }) => role(req.user) === "admin";
export const adminField: FieldAccess = ({ req }) => role(req.user) === "admin";
/** Admins and editors change content. Sales only works with leads. */
export const canEdit: Access = ({ req }) => ["admin", "editor"].includes(role(req.user) ?? "");
export const canSell: Access = ({ req }) => ["admin", "sales"].includes(role(req.user) ?? "");
/** Visitors only ever receive published entries. */
export const published: Access = ({ req }) => (req.user ? true : { _status: { equals: "published" } });
export const hideFrom = (...roles: Role[]) => ({ user }: { user: unknown }) => roles.includes(role(user) as Role);

const refresh = () => { try { revalidatePath("/", "layout"); } catch { /* scripts run outside the website */ } };
const changed: CollectionAfterChangeHook = ({ doc, previousDoc }) => {
  if (!("_status" in doc) || doc._status === "published" || previousDoc?._status === "published") refresh();
  return doc;
};
const removed: CollectionAfterDeleteHook = ({ doc }) => { refresh(); return doc; };
export const siteHooks: CollectionConfig["hooks"] = { afterChange: [changed], afterDelete: [removed] };
export const globalHook: GlobalAfterChangeHook = ({ doc }) => { refresh(); return doc; };

export const drafts: CollectionConfig["versions"] = { drafts: { schedulePublish: true }, maxPerDoc: 30 };
export const contentAccess: CollectionConfig["access"] = { read: published, create: canEdit, update: canEdit, delete: canEdit, readVersions: canEdit };

export const preview = (base: string) => (doc: Record<string, unknown>, { locale }: { locale: string }) =>
  `/api/preview?to=${encodeURIComponent(`/${locale || "en"}${base}${base.endsWith("/") ? doc.slug ?? "" : ""}`)}`;

export const slug: Field = {
  name: "slug", type: "text", required: true, unique: true, index: true,
  admin: { position: "sidebar", description: "The last part of the web address, e.g. summer-launch. Changing it breaks old links." },
  validate: (v: unknown) => (typeof v === "string" && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(v)) || "Use small letters, numbers and single dashes.",
};
export const order: Field = { name: "order", type: "number", defaultValue: 100, index: true, admin: { position: "sidebar", description: "Smaller numbers come first." } };
export const lines = (name: string, label: string): Field => ({ name, label, type: "textarea", localized: true, admin: { description: "One per line." } });
export const videoLink = (name = "videoLink"): Field => ({
  name, label: "Or a YouTube or Vimeo link", type: "text",
  validate: (v: unknown) => !v || !!embedOf(String(v)) || "Paste a YouTube or Vimeo video link.",
});
export const web = (name: string, label: string, description?: string): Field => ({
  name, label, type: "text", admin: { description },
  validate: (v: unknown) => !v || /^https?:\/\/\S+\.\S+$/.test(String(v)) || "Enter a full link starting with https://",
});
export const seo: Field = {
  name: "seo", label: "Search result", type: "group", admin: { description: "Leave empty to use the title and short text above." },
  fields: [{ name: "title", type: "text", localized: true, maxLength: 70 }, { name: "description", type: "textarea", localized: true, maxLength: 170 }],
};
