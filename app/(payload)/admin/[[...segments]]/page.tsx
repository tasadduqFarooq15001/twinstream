import config from "@payload-config";
import { generatePageMetadata, RootPage } from "@payloadcms/next/views";
import type { Metadata } from "next";
import { hasDb } from "@/lib/db";
import { importMap } from "../importMap.js";

type Args = { params: Promise<{ segments: string[] }>; searchParams: Promise<{ [key: string]: string | string[] }> };

export const dynamic = "force-dynamic";
export const generateMetadata = async ({ params, searchParams }: Args): Promise<Metadata> => (hasDb ? generatePageMetadata({ config, params, searchParams }) : { title: "TwinStream CMS" });

export default function Page({ params, searchParams }: Args) {
  return hasDb ? RootPage({ config, params, searchParams, importMap }) : null;
}
