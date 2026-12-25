import config from "@payload-config";
import "@payloadcms/next/css";
import { handleServerFunctions, RootLayout } from "@payloadcms/next/layouts";
import type { ServerFunctionClient } from "payload";
import { hasDb } from "@/lib/db";
import { importMap } from "./admin/importMap.js";

const serverFunction: ServerFunctionClient = async (args) => {
  "use server";
  return handleServerFunctions({ ...args, config, importMap });
};

export default function Layout({ children }: { children: React.ReactNode }) {
  if (!hasDb) return <html lang="en"><body style={{ font: "18px/1.6 sans-serif", padding: 40 }}><h1>The CMS has no database yet</h1><p>Set DATABASE_URL and PAYLOAD_SECRET, then publish the site again. The website itself keeps working without them.</p></body></html>;
  return <RootLayout config={config} importMap={importMap} serverFunction={serverFunction}>{children}</RootLayout>;
}
