// The three brand ribbons, drawn as lit strips in WebGL2.
// Each "pose" is nine points per ribbon: [x, y, halfWidth]. x is a share of the
// width, y and halfWidth are shares of the height. Scroll blends between poses.
type P = readonly [number, number, number];
type Pose = readonly [P[], P[], P[]];
export type PoseName = "arch" | "flow" | "apart" | "logo";

const zip = (x: number[], y: number[], w: number[]): P[] => x.map((v, i) => [v, y[i], w[i]]);
const move = (p: P[], dx: number, dy: number, k = 1): P[] => p.map(([x, y, w]) => [x + dx, y + dy, w * k]);

const archL = zip([0.38, 0.43, 0.49, 0.56, 0.635, 0.72, 0.82, 0.94, 1.1], [1.3, 1.04, 0.78, 0.55, 0.4, 0.32, 0.29, 0.3, 0.33], [0.06, 0.07, 0.085, 0.1, 0.112, 0.118, 0.115, 0.105, 0.09]);
const flowL = zip([0.34, 0.44, 0.52, 0.59, 0.67, 0.75, 0.85, 0.95, 1.1], [1.5, 1.08, 0.8, 0.6, 0.44, 0.34, 0.29, 0.23, 0.1], [0.05, 0.058, 0.064, 0.066, 0.064, 0.06, 0.056, 0.05, 0.036]);
const archP = zip([-0.16, -0.06, 0.05, 0.15, 0.27, 0.43, 0.62, 0.84, 1.14], [1.12, 0.9, 0.7, 0.57, 0.485, 0.445, 0.435, 0.445, 0.47], [0.04, 0.05, 0.058, 0.063, 0.066, 0.067, 0.066, 0.063, 0.056]);
const flowP = zip([-0.14, 0, 0.12, 0.26, 0.42, 0.58, 0.75, 0.92, 1.14], [0.74, 0.62, 0.54, 0.485, 0.465, 0.46, 0.452, 0.43, 0.38], [0.036, 0.042, 0.045, 0.045, 0.043, 0.04, 0.037, 0.032, 0.024]);

// Read off the logo itself, in logo pixels.
const logo: Pose = [
  zip([288, 317.5, 355, 397.5, 430, 465, 500, 537.5, 602], [391, 408, 414, 402, 377, 342, 316, 301, 292], [1, 12, 21, 24, 24, 21, 16, 10, 1]),
  zip([395, 417.5, 447.5, 475, 500, 525, 552.5, 580, 625], [458, 454, 436, 411, 382, 350, 326, 312, 302], [1, 3, 8, 12, 13, 12, 9, 6, 1]),
  zip([413, 457, 497.5, 535, 570, 620, 662, 700, 732], [467.5, 462, 447, 422, 392, 356, 344, 350, 376], [1, 7, 14, 20, 23, 22, 17, 13, 1]),
];

const poses: Record<"land" | "port", Record<Exclude<PoseName, "logo">, Pose>> = {
  land: {
    arch: [archL, move(archL, 0.06, 0.25, 0.95), move(archL, 0.115, 0.5, 1.15)],
    flow: [flowL, move(flowL, 0.08, 0.2), move(flowL, 0.17, 0.42, 1.1)],
    apart: [move(flowL, 0.05, -0.2, 0.55), move(flowL, 0.12, 0.16, 0.6), move(flowL, 0.24, 0.52, 0.7)],
  },
  port: {
    arch: [archP, move(archP, 0.07, 0.15), move(archP, 0.14, 0.3, 1.2)],
    flow: [flowP, move(flowP, 0.03, 0.13), move(flowP, 0.02, 0.27, 1.1)],
    apart: [move(flowP, 0, 0.02, 0.6), move(flowP, 0, 0.14, 0.6), move(flowP, 0, 0.34, 0.7)],
  },
};

const VS = `#version 300 es
in vec2 p; in vec2 uv; uniform vec2 res; out vec2 q;
void main(){ q=uv; vec2 c=p/res*2.-1.; gl_Position=vec4(c.x,-c.y,0,1); }`;
const FS = `#version 300 es
precision highp float; in vec2 q; out vec4 o;
uniform vec3 base, lite, flatA, flatB; uniform float seed, time, flatK, show;
void main(){
  float t=q.y, u=q.x;
  float fold=.68+.13*sin(u*4.2+seed+time*.22)+.05*sin(u*9.+seed*2.);
  float top=smoothstep(-.02,.32,t);
  float under=1.-smoothstep(fold-.1,fold+.26,t);
  float l=mix(.05,1.,top)*mix(.13,1.,under);
  float sheen=exp(-pow((t-fold+.12)/.075,2.))*(.35+.65*sin(u*6.+seed+time*.3)*sin(u*6.+seed+time*.3));
  float rim=smoothstep(.9,.985,t)*(.16+.5*smoothstep(.55,1.,u));
  vec3 c=base*l*.93+lite*sheen*.2+base*rim*.7;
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

const SEG = 150, ACROSS = 8;
const cr = (a: number, b: number, c: number, d: number, t: number) =>
  0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);

export type Ribbons = {
  pose(from: PoseName, to: PoseName, k: number): void;
  logoBox(box: { x: number; y: number; scale: number }): void;
  draw(time: number, show?: number): void;
  resize(): void;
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

  const verts = new Float32Array((SEG + 1) * (ACROSS + 1) * 4);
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
  gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 16, 0);
  gl.enableVertexAttribArray(luv);
  gl.vertexAttribPointer(luv, 2, gl.FLOAT, false, 16, 8);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  let W = 1, H = 1, from: PoseName = "arch", to: PoseName = "arch", k = 0;
  let box = { x: 0, y: 0, scale: 1 };

  const point = (name: PoseName, r: number, i: number): [number, number, number] => {
    if (name === "logo") {
      const [x, y, w] = logo[r][i];
      return [box.x + x * box.scale, box.y + y * box.scale, w * box.scale];
    }
    const [x, y, w] = poses[W > H ? "land" : "port"][name][r][i];
    return [x * W, y * H, w * H];
  };

  return {
    pose(a, b, t) { from = a; to = b; k = t; },
    logoBox(b) { box = b; },
    resize() {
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
        // ribbons follow each other slightly instead of moving as one block
        const e = Math.min(1, Math.max(0, k * 1.24 - r * 0.12));
        const s = e * e * (3 - 2 * e);
        const pts: [number, number, number][] = [];
        for (let i = 0; i < 9; i++) {
          const a = point(from, r, i), b = point(to, r, i);
          const drift = Math.sin(time * 0.45 + i * 0.7 + r) * H * 0.008 * (1 - flat);
          pts.push([a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s + drift, a[2] + (b[2] - a[2]) * s]);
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
