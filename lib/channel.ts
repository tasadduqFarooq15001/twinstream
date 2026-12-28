/** Groups where a visit came from. AI assistants get their own channel. */
const ai = /(^|\.)(chatgpt\.com|chat\.openai\.com|perplexity\.ai|gemini\.google\.com|copilot\.microsoft\.com|claude\.ai)$/;
const search = /(^|\.)(google\.[a-z.]+|bing\.com|duckduckgo\.com|yahoo\.com|ecosia\.org)$/;
const social = /(^|\.)(instagram\.com|facebook\.com|tiktok\.com|youtube\.com|linkedin\.com|x\.com|t\.co|pinterest\.com)$/;

export function channelOf(referrer: string, campaign = "", own = "") {
  const q = new URLSearchParams(campaign), tag = (q.get("utm_source") ?? "").toLowerCase();
  let host = "";
  try { host = new URL(referrer).hostname.toLowerCase(); } catch { /* opened directly */ }
  if (host === own) host = "";
  // ChatGPT adds utm_source=chatgpt.com and may send no referrer
  if (ai.test(host) || ai.test(tag)) return "AI";
  if (/cpc|paid|ads?$/.test((q.get("utm_medium") ?? "").toLowerCase())) return "Ads";
  if (tag) return "Campaign";
  return search.test(host) ? "Search" : social.test(host) ? "Social" : host ? "Other site" : "Direct";
}
