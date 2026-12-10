// Offline preview harness for Gentle Shell GPUI pixel scenes.
// Mocks the documented scene API (GUIDE.md @ e32af624), runs draw(g, t) at the
// preview moments and writes the recorded commands as JSON for render.py.
// Usage: node harness/scene.js <theme.json> <out.json> [width height]
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const [themeFile, outFile, Warg, Harg] = process.argv.slice(2);
const W = Number(Warg || 1280), H = Number(Harg || 800);
const theme = JSON.parse(fs.readFileSync(themeFile, 'utf8'));
const sceneFile = path.join(path.dirname(themeFile), theme.background.scene);

// ---- helpers --------------------------------------------------------------
const TAU = Math.PI * 2;
function hash(a, b = 0, c = 0) {
  let h = Math.imul((a * 73856093) ^ (b * 19349663) ^ (c * 83492791), 0x27d4eb2d) >>> 0;
  h ^= h >>> 15; h = Math.imul(h, 0x85ebca6b) >>> 0; h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35) >>> 0; h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
const P = new Uint8Array(512);
{ const p = Array.from({ length: 256 }, (_, i) => i);
  for (let i = 255; i > 0; i--) { const j = Math.floor(hash(i, 7) * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
  for (let i = 0; i < 512; i++) P[i] = p[i & 255]; }
const fade = t => t * t * t * (t * (t * 6 - 15) + 10);
const grad = (h, x, y, z) => { const u = (h & 15) < 8 ? x : y, v = (h & 15) < 4 ? y : ((h & 15) === 12 || (h & 15) === 14 ? x : z);
  return ((h & 1) ? -u : u) + ((h & 2) ? -v : v); };
const lerp = (a, b, k) => a + (b - a) * k;
function noise(x, y = 0, z = 0) {
  const X = Math.floor(x) & 255, Y = Math.floor(y) & 255, Z = Math.floor(z) & 255;
  x -= Math.floor(x); y -= Math.floor(y); z -= Math.floor(z);
  const u = fade(x), v = fade(y), w = fade(z);
  const A = P[X] + Y, AA = P[A] + Z, AB = P[A + 1] + Z, B = P[X + 1] + Y, BA = P[B] + Z, BB = P[B + 1] + Z;
  return lerp(lerp(lerp(grad(P[AA], x, y, z), grad(P[BA], x - 1, y, z), u),
    lerp(grad(P[AB], x, y - 1, z), grad(P[BB], x - 1, y - 1, z), u), v),
  lerp(lerp(grad(P[AA + 1], x, y, z - 1), grad(P[BA + 1], x - 1, y, z - 1), u),
    lerp(grad(P[AB + 1], x, y - 1, z - 1), grad(P[BB + 1], x - 1, y - 1, z - 1), u), v), w);
}
function fbm(x, y = 0, z = 0, oct = 4) { let s = 0, a = .5, f = 1; for (let i = 0; i < oct; i++) { s += a * noise(x * f, y * f, z * f); a *= .5; f *= 2; } return s; }
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const smoothstep = (e0, e1, x) => { const t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); };
function rgb(c) {
  if (Array.isArray(c)) return c;
  c = String(c).trim();
  let m = c.match(/^rgba?\(([^)]+)\)$/);
  if (m) { const p = m[1].split(',').map(Number); return [p[0] / 255, p[1] / 255, p[2] / 255, p[3] ?? 1]; }
  c = c.replace('#', '');
  if (c.length === 3 || c.length === 4) c = c.split('').map(ch => ch + ch).join('');
  const n = parseInt(c.slice(0, 6), 16), a = c.length === 8 ? parseInt(c.slice(6), 16) / 255 : 1;
  if (Number.isNaN(n)) throw new Error('bad color: ' + c);
  return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255, a];
}
const hex = c => '#' + c.slice(0, 3).map(v => Math.round(clamp(v, 0, 1) * 255).toString(16).padStart(2, '0')).join('');
const mix = (a, b, k) => [0, 1, 2].map(i => lerp(a[i], b[i], k));
const shade = (c, k) => { const v = rgb(c); return hex(v.map((x, i) => i > 2 ? x : (k > 0 ? lerp(x, 1, k) : lerp(x, 0, -k)))); };

// ---- recorder -------------------------------------------------------------
let cmds = [], points = 0, M = [1, 0, 0, 1, 0, 0], stack = [];
const col = (c, a = 1) => { const v = rgb(c); return [v[0], v[1], v[2], (v[3] ?? 1) * clamp(a, 0, 1)]; };
const push = (o) => { o.m = M.slice(); cmds.push(o); };
const mul = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3],
  m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
function checkNums(name, arr) { for (const v of arr) if (typeof v !== 'number' || !Number.isFinite(v)) throw new Error(`${name}: non-finite argument ${v}`); }

class Path {
  constructor() { this.ops = []; }
  moveTo(x, y) { this.ops.push(['M', x, y]); return this; }
  lineTo(x, y) { this.ops.push(['L', x, y]); return this; }
  quadTo(cx, cy, x, y) { this.ops.push(['Q', cx, cy, x, y]); return this; }
  curveTo(a, b, c, d, x, y) { this.ops.push(['C', a, b, c, d, x, y]); return this; }
  close() { this.ops.push(['Z']); return this; }
  arc(cx, cy, r, f, t) { this.ops.push(['A', cx, cy, r, f, t]); return this; }
  ellipse(cx, cy, rx, ry) { this.ops.push(['E', cx, cy, rx, ry]); return this; }
  rect(x, y, w, h) { this.ops.push(['R', x, y, w, h]); return this; }
  fill(c, a = 1) { points += this.ops.length; push({ k: 'pfill', ops: this.ops, c: col(c, a) }); return this; }
  stroke(c, a = 1, w = 1) { points += this.ops.length; push({ k: 'pstroke', ops: this.ops, c: col(c, a), w }); return this; }
  fillGradient(ang, f, t, a = 1) { points += this.ops.length; push({ k: 'pgrad', ops: this.ops, ang, c0: col(f, a), c1: col(t, a) }); return this; }
}

const sceneTheme = {
  bg: theme.bg, text: theme.text, accent: theme.accent,
  muted: shade(theme.text, -.45), info: '#7FB4CA', success: '#B7CC85', warning: '#DEBA87', danger: '#CB7C94', light: '#ffffff',
};
const g = {
  width: W, height: H, theme: sceneTheme,
  app: { context: null, tokens: null, window: null, compacting: false, compactions: 0 },
  image: null, fromImage: () => [0, 0],
  rect(x, y, w, h, c, a = 1, r = 0) { checkNums('rect', [x, y, w, h]); points += 4; push({ k: 'rect', x, y, w, h, r, c: col(c, a) }); },
  circle(x, y, r, c, a = 1) { checkNums('circle', [x, y, r]); points += 1; push({ k: 'circle', x, y, r, c: col(c, a) }); },
  ellipse(x, y, rx, ry, c, a = 1) { checkNums('ellipse', [x, y, rx, ry]); points += 1; push({ k: 'ellipse', x, y, rx, ry, c: col(c, a) }); },
  line(x1, y1, x2, y2, c, a = 1, w = 1) { checkNums('line', [x1, y1, x2, y2]); points += 2; push({ k: 'line', p: [x1, y1, x2, y2], c: col(c, a), w }); },
  poly(p, c, a = 1) { checkNums('poly', p); points += p.length / 2; push({ k: 'poly', p: p.slice(), c: col(c, a) }); },
  polyline(p, c, a = 1, w = 1) { checkNums('polyline', p); points += p.length / 2; push({ k: 'polyline', p: p.slice(), c: col(c, a), w }); },
  text(x, y, s, c, a = 1, size = 13, bold = false) { points += 1; push({ k: 'text', x, y, s: String(s), c: col(c, a), size, bold }); },
  glow(x, y, r, c, a = 1) { checkNums('glow', [x, y, r]); points += 1; push({ k: 'glow', x, y, r, c: col(c, a) }); },
  gradient(x, y, w, h, ang, f, t, a = 1) { points += 4; push({ k: 'grad', x, y, w, h, ang, c0: col(f, a), c1: col(t, a) }); },
  path: () => new Path(),
  save() { stack.push(M.slice()); }, restore() { M = stack.pop() || [1, 0, 0, 1, 0, 0]; },
  translate(x, y) { M = mul(M, [1, 0, 0, 1, x, y]); },
  rotate(r) { const c = Math.cos(r), s = Math.sin(r); M = mul(M, [c, s, -s, c, 0, 0]); },
  scale(sx, sy = sx) { M = mul(M, [sx, 0, 0, sy, 0, 0]); },
  resetTransform() { M = [1, 0, 0, 1, 0, 0]; },
};

const SCENES = {};
const ctx = vm.createContext({ SCENES, hash, noise, fbm, lerp, clamp, smoothstep, TAU, rgb, hex, mix, shade,
  path: () => new Path(), Math, Array, Object, Number, String, JSON, console });
vm.runInContext(fs.readFileSync(sceneFile, 'utf8'), ctx, { filename: sceneFile });
const scene = Object.values(SCENES)[0];
if (!scene || typeof scene.draw !== 'function') throw new Error('scene did not register a draw(g, t)');

// Run continuous frames (stateful scenes need the run-up), capture the moments.
const moments = (process.env.MOMENTS || '2,8,20,45').split(',').map(Number);
const frames = [], stats = [];
const fps = 12, end = Math.max(...moments);
let next = 0;
for (let f = 0; f <= end * fps + 1; f++) {
  const t = f / fps;
  cmds = []; points = 0; M = [1, 0, 0, 1, 0, 0]; stack = [];
  const t0 = process.hrtime.bigint();
  scene.draw(g, t);
  const ms = Number(process.hrtime.bigint() - t0) / 1e6;
  stats.push({ ms, n: cmds.length, pts: points });
  if (next < moments.length && t >= moments[next] - 1e-9) { frames.push({ t, cmds }); next++; }
}
const avg = k => stats.reduce((s, x) => s + x[k], 0) / stats.length;
const max = k => Math.max(...stats.map(x => x[k]));
const report = { theme: theme.name, size: [W, H], frames: stats.length,
  ms_avg_node: +avg('ms').toFixed(3), ms_max_node: +max('ms').toFixed(3),
  cmds_avg: Math.round(avg('n')), cmds_max: max('n'), pts_avg: Math.round(avg('pts')), pts_max: max('pts') };
fs.writeFileSync(outFile, JSON.stringify({ theme, report, frames }));
console.log(JSON.stringify(report));
