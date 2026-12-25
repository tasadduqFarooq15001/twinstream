// Settings a non-developer may need to change. This moves into the CMS later.
export const site = {
  name: "TwinStream",
  // Digits only with country code, e.g. "923001234567". The WhatsApp button stays hidden while empty.
  whatsapp: "",
  email: "",
};

export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

export type Path = "video" | "software";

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
] as const satisfies readonly { slug: string; path: Path; from: number }[];

export type ServiceSlug = (typeof services)[number]["slug"];

export const projects = [
  { slug: "brand-reel", service: "short-form", kind: "video", ratio: "9 / 16", video: "/media/reel.mp4", poster: "/media/reel.webp", sound: true, concept: false },
  { slug: "nine-posts", service: "social-media", kind: "video", ratio: "1 / 1", video: "/media/social.mp4", poster: "/media/social.webp", sound: false, concept: true },
  { slug: "cut-and-grade", service: "ad-editing", kind: "video", ratio: "1 / 1", video: "/media/editing.mp4", poster: "/media/editing.webp", sound: false, concept: true },
  { slug: "ad-reach", service: "paid-ads", kind: "video", ratio: "1 / 1", video: "/media/ads.mp4", poster: "/media/ads.webp", sound: false, concept: true },
] as const;

export type Project = (typeof projects)[number];

export type Testimonial = {
  video: string;
  poster: string;
  captions: string;
  transcript: string;
  quote: string; // the client's exact words
  client: string;
  role: string;
  company: string;
  country: string;
  service: ServiceSlug;
  permission: true; // cannot be added without permission
};

// Add real client videos here. While this is empty the site shows reserved frames.
export const testimonials: Testimonial[] = [];
