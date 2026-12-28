import type { Project, Settings } from "@/lib/types";

// Starting content. Once the CMS has a database, its content replaces this file.

export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

export const settings: Settings = { email: "", whatsapp: "", calendar: "", social: [], tawk: "", ga: "", plausible: "", google: "", bing: "", profiles: [], };

// SAMPLE PRICES in USD, requested as stand-ins. Replace before launch.
export const services = [
  { slug: "ad-editing", path: "video", from: 30 },
  { slug: "ugc", path: "video", from: 25 },
  { slug: "ai-video-ads", path: "video", from: 30 },
  { slug: "short-form", path: "video", from: 20 },
  { slug: "youtube", path: "video", from: 30 },
  { slug: "social-media", path: "video", from: 25 },
  { slug: "paid-ads", path: "video", from: 30 },
  { slug: "shopify", path: "software", from: 30 },
  { slug: "wordpress", path: "software", from: 25 },
  { slug: "ai-automation", path: "software", from: 30 },
  { slug: "chatbots", path: "software", from: 25 },
  { slug: "rag-systems", path: "software", from: 30 },
  { slug: "crm-erp", path: "software", from: 30 },
] as const;

export type ServiceSlug = (typeof services)[number]["slug"];

export const projects = [
  { slug: "brand-reel", service: "short-form", kind: "video", ratio: "9 / 16", video: "/media/reel.mp4", poster: "/media/reel.webp", sound: true, label: "own" },
  { slug: "nine-posts", service: "social-media", kind: "video", ratio: "1 / 1", video: "/media/social.mp4", poster: "/media/social.webp", label: "concept" },
  { slug: "cut-and-grade", service: "ad-editing", kind: "video", ratio: "1 / 1", video: "/media/editing.mp4", poster: "/media/editing.webp", label: "concept" },
  { slug: "ad-reach", service: "paid-ads", kind: "video", ratio: "1 / 1", video: "/media/ads.mp4", poster: "/media/ads.webp", label: "concept" },
] as const satisfies readonly Omit<Project, "title" | "text">[];
