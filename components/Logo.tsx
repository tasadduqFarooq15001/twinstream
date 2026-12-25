import { stream, strokes, twin } from "@/lib/logo-paths";

const fills = {
  silver: ["#fff", "url(#ts-s)"],
  navy: ["url(#ts-n)", "#1e2233"],
  gold: ["#b0a92e", "#857d1a"],
} as const;
const order = ["silver", "navy", "gold"] as const;

/** Shared gradients and clips. Rendered once in the layout. */
export function LogoDefs() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="ts-s" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#c3c5cd" />
          <stop offset=".8" stopColor="#f1f1f1" />
        </linearGradient>
        <linearGradient id="ts-n" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#3a3d4b" />
          <stop offset="1" stopColor="#50556a" />
        </linearGradient>
        {order.map((k) => (
          <clipPath key={k} id={`ts-c-${k}`}>
            <path d={strokes[k].shape} />
          </clipPath>
        ))}
        {order.map((k) => (
          <mask key={k} id={`ts-m-${k}`} maskUnits="userSpaceOnUse" x="260" y="260" width="500" height="240">
            <path className={`draw draw-${k}`} d={strokes[k].line} pathLength={1} fill="none" stroke="#fff" strokeWidth="76" />
          </mask>
        ))}
      </defs>
    </svg>
  );
}

export function Mark({ className, drawn = false }: { className?: string; drawn?: boolean }) {
  return (
    <svg className={className} viewBox="280 282 460 196" aria-hidden="true" focusable="false">
      {order.map((k) => (
        <g key={k} mask={drawn ? `url(#ts-m-${k})` : undefined}>
          <path fill={fills[k][0]} d={strokes[k].shape} />
          <g clipPath={`url(#ts-c-${k})`}>
            <path fill={fills[k][1]} d={strokes[k].shade} />
          </g>
        </g>
      ))}
    </svg>
  );
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="168 506 682 106" aria-hidden="true" focusable="false">
      <path fill="#fff" fillRule="evenodd" d={twin} />
      <path fill="#a5a22a" fillRule="evenodd" d={stream} />
    </svg>
  );
}

/** Opening animation. CSS only, so it always ends even if scripts fail. */
export function Loader() {
  return (
    <div className="loader" aria-hidden="true">
      <div className="loader-bg" />
      <Mark className="loader-mark" drawn />
      <div className="loader-name">
        <Wordmark />
      </div>
    </div>
  );
}
