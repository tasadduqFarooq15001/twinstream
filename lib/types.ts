export type Path = "video" | "software";

type Seo = { title?: string; description?: string };

export type Service = {
  seo?: Seo;
  slug: string;
  path: Path;
  from: number;
  name: string;
  short: string;
  who: string;
  problem: string;
  gets: string[];
  /** two or three sentences that answer "what is this?" */
  answer?: string;
  faqs?: { q: string; a: string }[];
  example: string[];
};

export type Project = {
  seo?: Seo;
  slug: string;
  service: string;
  kind: Path;
  title: string;
  text: string;
  /** width / height, e.g. "9 / 16" */
  ratio: string;
  label: "own" | "concept" | "client";
  poster: string;
  posterAlt?: string;
  video?: string;
  /** YouTube or Vimeo player address */
  embed?: string;
  captions?: string;
  sound?: boolean;
  before?: string;
  industry?: string;
  client?: string;
  confidential?: boolean;
  problem?: string;
  solution?: string;
  role?: string;
  decisions?: string[];
  transcript?: string[];
  seconds?: number;
  shownSince?: string;
  /** short silent clip for cards */
  teaser?: string;
  clips?: { title: string; video: string; poster: string }[];
  features?: string[];
  stack?: string;
  live?: string;
  metrics?: { value: string; label: string }[];
  shots?: { url: string; alt: string; width: number; height: number }[];
};

export type Testimonial = {
  id: string;
  video?: string;
  embed?: string;
  poster?: string;
  captions?: string;
  transcript?: string;
  quote: string;
  client: string;
  role?: string;
  company?: string;
  country?: string;
  service?: string;
  project?: string;
  featured?: boolean;
};

export type Settings = {
  email: string;
  whatsapp: string;
  calendar: string;
  social: { name: string; url: string }[];
  tawk: string;
  ga: string;
  plausible: string;
  google: string;
  bing: string;
  profiles: { name: string; url: string; line: string; checked?: string }[];
};

export const homeSections = ["streams", "software", "work", "testimonials", "process"] as const;
export type HomeSection = (typeof homeSections)[number];

export type Site = {
  services: Service[];
  projects: Project[];
  testimonials: Testimonial[];
  faqs: { q: string; a: string }[];
  team: { name: string; role: string; photo?: string; bio?: string; link?: string }[];
  settings: Settings;
  sections: HomeSection[];
  terms: string[];
  hasPosts: boolean;
};
