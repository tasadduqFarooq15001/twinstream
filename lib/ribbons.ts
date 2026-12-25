// The three brand ribbons, drawn as lit strips in WebGL2.
// Each "pose" is nine points per ribbon: [x, y, halfWidth]. x is a share of the
// width, y and halfWidth are shares of the height. Scroll blends between poses.
type P = readonly [number, number, number];
type Pose = readonly [P[], P[], P[]];
export type PoseName = "arch" | "flow" | "off" | "rows" | "rowsIn" | "logo" | "gather" | "wave" | "rise" | "braid" | "sweep";
type Shape = Exclude<PoseName, "logo" | "rows" | "rowsIn">;

const zip = (x: number[], y: number[], w: number[]): P[] => x.map((v, i) => [v, y[i], w[i]]);
const move = (p: P[], dx: number, dy: number, k = 1): P[] => p.map(([x, y, w]) => [x + dx, y + dy, w * k]);
const curve = (x0: number, x1: number, f: (u: number) => number, w: (u: number) => number): P[] =>
  Array.from({ length: 9 }, (_, i) => [x0 + ((x1 - x0) * i) / 8, f(i / 8), w(i / 8)]);
const three = (f: (r: number) => P[]): Pose => [f(0), f(1), f(2)];

const archL = zip([0.42, 0.47, 0.52, 0.575, 0.645, 0.73, 0.83, 0.95, 1.1], [1.32, 1.04, 0.78, 0.55, 0.4, 0.32, 0.29, 0.3, 0.33], [0.06, 0.07, 0.085, 0.1, 0.112, 0.118, 0.115, 0.105, 0.09]);
const flowL = zip([0.38, 0.47, 0.545, 0.615, 0.69, 0.77, 0.86, 0.96, 1.1], [1.5, 1.08, 0.8, 0.6, 0.44, 0.34, 0.29, 0.23, 0.1], [0.05, 0.058, 0.064, 0.066, 0.064, 0.06, 0.056, 0.05, 0.036]);
// phones and portrait tablets: a wide, shallow band
const archB = zip([-0.14, -0.05, 0.05, 0.16, 0.3, 0.46, 0.64, 0.84, 1.12], [1.5, 1.05, 0.7, 0.44, 0.29, 0.23, 0.22, 0.25, 0.3], [0.09, 0.1, 0.115, 0.125, 0.13, 0.13, 0.126, 0.12, 0.11]);
const flowB = zip([-0.12, 0.02, 0.15, 0.29, 0.44, 0.6, 0.76, 0.92, 1.12], [0.6, 0.44, 0.32, 0.26, 0.25, 0.27, 0.26, 0.2, 0.1], [0.07, 0.078, 0.082, 0.08, 0.076, 0.072, 0.068, 0.06, 0.05]);
const gather = curve(0.1, 0.92, (u) => 0.62 - 0.3 * u + 0.05 * Math.sin(u * 5), (u) => 0.012 + 0.03 * Math.sin(u * Math.PI));

// slipped away past the right edge
const off = three((r) => curve(1.2, 2.3, (u) => 0.12 + r * 0.24 - u * 0.5, (u) => 0.002 + 0.07 * u));

// page headers; k widens the ribbons for the shallow phone band
const art = (k: number) => ({
  wave: three((r) => curve(-0.1, 1.12, (u) => 0.24 + r * 0.26 + 0.11 * Math.sin(u * 5.2 + r * 0.5), (u) => k * (0.075 + 0.045 * Math.sin(u * 3 + r)))),
  rise: three((r) => curve(-0.04 + r * 0.2, 0.64 + r * 0.24, (u) => 1.25 - 1.55 * (u * u * (3 - 2 * u)), (u) => k * (0.09 + 0.05 * Math.sin(u * 3.1)))),
  braid: three((r) => curve(-0.1, 1.12, (u) => 0.5 + 0.27 * Math.sin(u * 4.4 + r * 2.1), (u) => k * (0.06 + 0.035 * Math.sin(u * 6 + r * 2)))),
  sweep: three((r) => curve(0.02 + r * 0.05, 1.12, (u) => 1.2 - (1.0 - r * 0.24) * Math.sin(u * 1.75), (u) => k * (0.1 + 0.05 * Math.sin(u * 2.6)))),
});

const shapes: Record<"wide" | "band", Record<Shape, Pose>> = {
  wide: {
    arch: [archL, move(archL, 0.055, 0.25, 0.95), move(archL, 0.105, 0.5, 1.15)],
    flow: [flowL, move(flowL, 0.075, 0.2), move(flowL, 0.16, 0.42, 1.1)],
    off,
    gather: [move(gather, 0, -0.12), gather, move(gather, 0, 0.13, 1.2)],
    ...art(1),
  },
  band: {
    arch: [archB, move(archB, 0.07, 0.24), move(archB, 0.14, 0.5, 1.2)],
    flow: [flowB, move(flowB, 0.03, 0.25), move(flowB, 0.02, 0.52, 1.15)],
    off,
    gather: [move(gather, 0, -0.06, 0.6), move(gather, 0, 0, 0.6), move(gather, 0, 0.07, 0.7)],
    ...art(1.25),
  },
};

// Read off the logo itself, in logo pixels.
const logo: Pose = [
  zip([288, 317.5, 355, 397.5, 430, 465, 500, 537.5, 602], [391, 408, 414, 402, 377, 342, 316, 301, 292], [1, 12, 21, 24, 24, 21, 16, 10, 1]),
  zip([395, 417.5, 447.5, 475, 500, 525, 552.5, 580, 625], [458, 454, 436, 411, 382, 350, 326, 312, 302], [1, 3, 8, 12, 13, 12, 9, 6, 1]),
  zip([413, 457, 497.5, 535, 570, 620, 662, 700, 732], [467.5, 462, 447, 422, 392, 356, 344, 350, 376], [1, 7, 14, 20, 23, 22, 17, 13, 1]),
];

const VS = `#version 300 es
in vec2 p; in vec3 uv; uniform vec2 res; out vec3 q;
void main(){ q=uv; vec2 c=p/res*2.-1.; gl_Position=vec4(c.x,-c.y,0,1); }`;
// q.x along the ribbon, q.y across it, q.z how level it lies. Light comes from the
// front left: level parts fall dark at the top edge, upright parts keep a bright one.
const FS = `#version 300 es
precision highp float; in vec3 q; out vec4 o;
uniform vec3 base, lite, flatA, flatB; uniform float seed, time, flatK, show;
void main(){
  float t=q.y, u=q.x, level=smoothstep(.35,.98,q.z);
  float fold=.7+.1*sin(u*4.2+seed+time*.2)+.05*sin(u*9.+seed*2.);
  float top=mix(smoothstep(-.42,.16,t), smoothstep(-.06,.34,t), level);
  float under=1.-smoothstep(fold-.1,fold+.2,t);
  float l=mix(.13,1.,top)*mix(.15,1.,under);
  float s=sin(u*6.+seed+time*.28);
  float sheen=exp(-pow((t-fold+.13)/.07,2.))*(.3+.7*s*s);
  float body=.9+.1*sin(t*7.+u*3.+seed);
  float rim=smoothstep(.93,.99,t)*(.22+.5*smoothstep(.5,1.,u));
  vec3 c=base*l*body+lite*sheen*.16+base*rim*.7;
  float facet=smoothstep(.5-fwidth(t),.5+fwidth(t),t);
  c=mix(c,mix(flatA,flatB,facet),flatK);
  float e=fwidth(t)*1.3; float a=smoothstep(0.,e,t)*(1.-smoothstep(1.-e,1.,t));
  a*=1.-smoothstep(show-.04,show,u);
  o=vec4(c*a,a);
}`;
const paint = [
  { base: [0.88, 0.88, 0.89], lite: [1, 1, 1], a: [1, 1, 1], b: [0.84, 0.845, 0.865], seed: 0.4 },
  { base: [0.36, 0.39, 0.54], lite: [0.55, 0.58, 0.75], a: [0.27, 0.285, 0.35], b: [0.125, 0.14, 0.2], seed: 1.9 },
  { base: [0.78, 0.735, 0.3], lite: [1, 0.95, 0.5], a: [0.69, 0.663, 0.18], b: [0.52, 0.49, 0.1], seed: 3.1 },
];

const SEG = 140, ACROSS = 6, STRIDE = 5;
const cr = (a: number, b: number, c: number, d: number, t: number) =>
  0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);

export type Ribbons = {
  pose(from: PoseName, to: PoseName, k: number): void;
  /** One ribbon sweeps across the whole frame, as between shots of the reel. */
  wipe(ribbon: number, k: number): void;
  /** The part of the canvas, in pixels from the top, that shapes are fitted to. */
  region(top: number, height: number): void;
  logoBox(box: { x: number; y: number; scale: number }): void;
  rowsAt(y: number[], startX: number): void;
  draw(time: number, show?: number): void;
  resize(band: boolean): void;
  destroy(): void;
};

export function createRibbons(canvas: HTMLCanvasElement): Ribbons | null {
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: true, premultipliedAlpha: true, powerPreference: "low-power" });
  if (!gl) return null;
  const prog = gl.createProgram()!;
  for (const [type, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]] as const) {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    gl.attachShader(prog, s);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  const U = (n: string) => gl.getUniformLocation(prog, n);
  const u = { res: U("res"), base: U("base"), lite: U("lite"), flatA: U("flatA"), flatB: U("flatB"), seed: U("seed"), time: U("time"), flatK: U("flatK"), show: U("show") };

  const verts = new Float32Array((SEG + 1) * (ACROSS + 1) * STRIDE);
  const idx = new Uint16Array(SEG * ACROSS * 6);
  for (let i = 0, n = 0; i < SEG; i++)
    for (let j = 0; j < ACROSS; j++) {
      const a = i * (ACROSS + 1) + j, b = a + ACROSS + 1;
      idx.set([a, b, a + 1, a + 1, b, b + 1], n);
      n += 6;
    }
  const vb = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vb);
  gl.bufferData(gl.ARRAY_BUFFER, verts.byteLength, gl.DYNAMIC_DRAW);
  const ib = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
  const lp = gl.getAttribLocation(prog, "p"), luv = gl.getAttribLocation(prog, "uv");
  gl.enableVertexAttribArray(lp);
  gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, STRIDE * 4, 0);
  gl.enableVertexAttribArray(luv);
  gl.vertexAttribPointer(luv, 3, gl.FLOAT, false, STRIDE * 4, 8);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  let W = 1, H = 1, isBand = false, from: PoseName = "arch", to: PoseName = "arch", k = 0;
  let box = { x: 0, y: 0, scale: 1 };
  let rows = [0.3, 0.55, 0.8], rowX = 0.5, top = 0, tall = 0, solo = -1;

  const point = (name: PoseName, r: number, i: number): [number, number, number] => {
    if (name === "logo") {
      const [x, y, w] = logo[r][i];
      return [box.x + x * box.scale, box.y + y * box.scale, w * box.scale];
    }
    if (solo === r) {
      const v = i / 8, x = -1.5 + 2.75 * k + v * 1.4;
      return [x * W, H * (0.53 + 0.17 * Math.sin(x * 3.3 - 0.7 + r * 0.9)), Math.min(H * 0.15, W * 0.3) * Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, v))), 0.75)];
    }
    if (name === "rows" || name === "rowsIn") {
      // one ribbon enters from the side for each line of text
      const v = i / 8, w = Math.min(H * 0.06, (rows[1] - rows[0]) * 0.36);
      return [W * (rowX + (1.12 - rowX) * v + (name === "rowsIn" ? 0.75 : 0)), rows[r] + Math.sin(v * 3.2 + r * 1.3) * w * 0.55, w * (0.05 + 0.95 * Math.min(1, v * 2.2))];
    }
    const [x, y, w] = shapes[isBand ? "band" : "wide"][name][r][i];
    const h = tall || H;
    return [x * W, top + y * h, w * h];
  };

  return {
    pose(a, b, t) { from = a; to = b; k = t; solo = -1; },
    wipe(r, t) { solo = r; k = t; from = to = "off"; },
    region(y, h) { top = y; tall = h; },
    logoBox(b) { box = b; },
    rowsAt(y, startX) { rows = y; rowX = startX; },
    resize(band) {
      isBand = band;
      W = canvas.clientWidth || 1;
      H = canvas.clientHeight || 1;
      const d = Math.min(window.devicePixelRatio || 1, W < 700 ? 2 : 1.75);
      canvas.width = Math.round(W * d);
      canvas.height = Math.round(H * d);
      gl.viewport(0, 0, canvas.width, canvas.height);
    },
    draw(time, show = 1) {
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(u.res, W, H);
      gl.uniform1f(u.time, time);
      const flat = (from === "logo" ? 1 - k : 0) + (to === "logo" ? k : 0);
      gl.uniform1f(u.flatK, Math.max(0, flat * 2.5 - 1.5));
      for (let r = 0; r < 3; r++) {
        if (solo >= 0 && r !== solo) continue;
        // ribbons follow each other slightly instead of moving as one block
        const e = Math.min(1, Math.max(0, k * 1.24 - r * 0.12));
        const s = e * e * (3 - 2 * e);
        const pts: [number, number, number][] = [];
        for (let i = 0; i < 9; i++) {
          const a = point(from, r, i), b = point(to, r, i);
          const drift = Math.sin(time * 0.45 + i * 0.7 + r) * H * 0.008 * (1 - flat);
          // leaving ribbons thin out to a point at the tail
          const tail = to === "off" && solo < 0 ? 1 + (Math.min(1, i / 3) - 1) * Math.min(1, s * 5) : 1;
          pts.push([a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s + drift, (a[2] + (b[2] - a[2]) * s) * tail]);
        }
        const at = (f: number, c: number) => {
          const i = Math.min(7, Math.floor(f)), t = f - i;
          return cr(pts[Math.max(0, i - 1)][c], pts[i][c], pts[i + 1][c], pts[Math.min(8, i + 2)][c], t);
        };
        let n = 0;
        for (let i = 0; i <= SEG; i++) {
          const f = (i / SEG) * 8, f0 = Math.max(0, f - 0.05), f1 = Math.min(8, f + 0.05);
          const x = at(f, 0), y = at(f, 1), w = Math.max(0.4, at(f, 2));
          let tx = at(f1, 0) - at(f0, 0), ty = at(f1, 1) - at(f0, 1);
          const len = Math.hypot(tx, ty) || 1;
          tx /= len; ty /= len;
          for (let j = 0; j <= ACROSS; j++) {
            const v = j / ACROSS, d = (1 - 2 * v) * w;
            verts[n++] = x + ty * d;
            verts[n++] = y - tx * d;
            verts[n++] = i / SEG;
            verts[n++] = v;
            verts[n++] = Math.abs(tx);
          }
        }
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, verts);
        const c = paint[r];
        gl.uniform3fv(u.base, c.base);
        gl.uniform3fv(u.lite, c.lite);
        gl.uniform3fv(u.flatA, c.a);
        gl.uniform3fv(u.flatB, c.b);
        gl.uniform1f(u.seed, c.seed);
        gl.uniform1f(u.show, Math.max(0, show * 1.3 - r * 0.12) * 1.05);
        gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0);
      }
    },
    destroy() {
      gl.deleteBuffer(vb);
      gl.deleteBuffer(ib);
      gl.deleteProgram(prog);
    },
  };
}
