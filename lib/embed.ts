/** Player address for a YouTube or Vimeo link, or null if it is neither. */
export function embedOf(link: string): string | null {
  let u: URL;
  try { u = new URL(link.trim()); } catch { return null; }
  const host = u.hostname.replace(/^(www|m)\./, "");
  if (host === "youtu.be" || host === "youtube.com" || host === "youtube-nocookie.com") {
    const id = host === "youtu.be" ? u.pathname.slice(1) : u.searchParams.get("v") ?? u.pathname.match(/^\/(?:shorts|embed|live)\/([^/]+)/)?.[1];
    return id && /^[\w-]{11}$/.test(id) ? `https://www.youtube-nocookie.com/embed/${id}` : null;
  }
  if (host === "vimeo.com" || host === "player.vimeo.com") {
    const m = u.pathname.match(/^\/(?:video\/)?(\d+)(?:\/(\w+))?/), hash = m?.[2] ?? u.searchParams.get("h");
    return m ? `https://player.vimeo.com/video/${m[1]}${hash ? `?h=${hash}` : ""}` : null;
  }
  return null;
}
