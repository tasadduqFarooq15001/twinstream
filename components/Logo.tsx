import { art } from "@/lib/logo-art";
import { stream, strokes, twin } from "@/lib/logo-paths";

const order = ["silver", "navy", "gold"] as const;

/** The supplied logo: its own colours, cut by vector edges so it stays sharp at any size. Rendered once in the layout. */
export function LogoDefs() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true" focusable="false">
      <defs>
        {order.map((k) => (
          <clipPath key={k} id={`ts-c-${k}`}>
            <path d={strokes[k].shape} />
          </clipPath>
        ))}
        <clipPath id="ts-c-stream"><path clipRule="evenodd" d={stream} /></clipPath>
        {order.map((k) => <g key={k} id={`ts-${k}`} clipPath={`url(#ts-c-${k})`}><image href={art[k]} x="280" y="282" width="460" height="196" /></g>)}
        <g id="ts-twin"><path fill="#fff" fillRule="evenodd" d={twin} /></g>
        <g id="ts-stream" clipPath="url(#ts-c-stream)"><image href={art.stream} x="436" y="506" width="414" height="106" /></g>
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
          <use href={`#ts-${k}`} />
        </g>
      ))}
    </svg>
  );
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="168 506 682 106" aria-hidden="true" focusable="false">
      <use href="#ts-twin" />
      <use href="#ts-stream" />
    </svg>
  );
}

/** The line under the name in the supplied logo. Part of the logo, so never translated. */
export const Tagline = () => <p className="tagline" lang="en" dir="ltr"><span>Creativity Meets Performance</span></p>;

/** Opening animation. CSS only, so it always ends even if scripts fail. */
export function Loader() {
  return (
    <div className="loader" aria-hidden="true">
      <div className="loader-bg" />
      <Mark className="loader-mark" drawn />
      <div className="loader-name">
        <Wordmark />
      </div>
      <Tagline />
    </div>
  );
}
