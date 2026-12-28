import type { CollectionConfig } from "payload";
import { canSell, hideFrom, isAdmin } from "./shared";

const locked = { access: { update: () => false }, admin: { readOnly: true } } as const;

// A cell that starts with one of these runs as a formula in Excel.
const cell = (v: unknown) => { const s = String(v ?? ""); return `"${(/^[=+\-@\t\r]/.test(s) ? "'" + s : s).replaceAll('"', '""')}"`; };
const columns = ["createdAt", "status", "name", "email", "path", "service", "budget", "timeline", "details", "link", "lang", "channel", "source", "landing", "campaign", "notes"] as const;

export const Leads: CollectionConfig = {
  slug: "leads",
  admin: { useAsTitle: "name", defaultColumns: ["name", "service", "budget", "status", "createdAt"], group: "Sales", hidden: hideFrom("editor"), components: { beforeListTable: ["/cms/ExportLeads#ExportLeads"] } },
  // Only the website form creates leads, on the server.
  access: { create: () => false, read: canSell, update: canSell, delete: isAdmin },
  defaultSort: "-createdAt",
  endpoints: [{
    path: "/export", method: "get",
    handler: async (req) => {
      if (!req.user || !["admin", "sales"].includes(req.user.role)) return Response.json({ error: "Not allowed" }, { status: 403 });
      const { docs } = await req.payload.find({ collection: "leads", pagination: false, sort: "-createdAt", overrideAccess: false, user: req.user, req });
      const csv = [columns.join(","), ...docs.map((d) => columns.map((c) => cell(d[c])).join(","))].join("\r\n");
      return new Response("\ufeff" + csv, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="leads.csv"', "Cache-Control": "no-store" } });
    },
  }],
  fields: [
    { name: "status", type: "select", required: true, defaultValue: "new", index: true, admin: { position: "sidebar" }, options: ["New", "Contacted", "Proposal", "Won", "Lost"].map((l) => ({ label: l, value: l.toLowerCase() })) },
    { name: "notes", type: "textarea", admin: { position: "sidebar", description: "Only your team sees this." } },
    { name: "emailed", label: "Team was emailed", type: "checkbox", defaultValue: false, ...locked, admin: { readOnly: true, position: "sidebar" } },
    { type: "row", fields: [{ name: "name", type: "text", required: true, ...locked }, { name: "email", type: "email", required: true, index: true, ...locked }] },
    { type: "row", fields: [{ name: "path", label: "Side", type: "text", ...locked }, { name: "service", type: "text", ...locked }] },
    { type: "row", fields: [{ name: "budget", type: "text", ...locked }, { name: "timeline", type: "text", ...locked }] },
    { name: "details", type: "textarea", required: true, ...locked },
    { name: "link", type: "text", ...locked },
    { type: "row", fields: [{ name: "lang", label: "Language", type: "text", ...locked }, { name: "landing", label: "First page they saw", type: "text", ...locked }] },
    { name: "channel", label: "Channel", type: "text", ...locked },
    { name: "source", label: "Came from", type: "text", ...locked },
    { name: "campaign", label: "Campaign tags", type: "text", ...locked },
  ],
};
