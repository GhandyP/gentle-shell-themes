// GDG Caracas: "Guacamayas sobre el Ávila".
// A scarlet macaw (the hero, left) and a blue-and-yellow macaw (right) glide
// over the Ávila (Waraira Repano) at dusk. Their feathers are Google's four
// colors. The Humboldt hotel crowns the ridge with its beacon, the cable car
// climbs to it, and Caracas glows below in Gentle gold, with the Parque
// Central towers on the right. GDG `< >` brackets rise like lanterns at the
// sides; a large bracket pair with a shell cursor signs the top right corner.
// Ghandyit's purple sets the dusk and its editorial corner marks frame it all.
// A pixel scene: it draws with g.* in draw(g, t).

// ---- brand palettes --------------------------------------------------------
const G_BLUE = '#4285F4', G_RED = '#EA4335', G_YELLOW = '#FBBC04', G_GREEN = '#34A853'; // Google
const GOLD = '#E0C15A', GENTLE_BLUE = '#7FB4CA', GENTLE_PURPLE = '#B99BF2'; // Gentle.json
const GH_PURPLE = '#8B5CF6', GH_DEEP = '#2B1653', GH_GRAY = '#9A98A6'; // Ghandyit: purple, black, gray
const CREAM = '#F5EFE6', INK = '#06080f';
const GOOGLE = [G_BLUE, G_RED, G_YELLOW, G_GREEN];

// ---- macaw, built once in unit size: body 1 long, facing +x, y down ---------
const BODY = path()
  .moveTo(.40, -.04).curveTo(.26, -.145, .00, -.13, -.28, -.045).lineTo(-.30, .035)
  .curveTo(-.02, .12, .27, .115, .41, .04).close();
const HEAD = path().ellipse(.43, -.005, .105, .09);
const FACE = path().moveTo(.45, -.055).curveTo(.525, -.055, .54, -.01, .52, .035)
  .curveTo(.48, .045, .445, .025, .44, -.01).close();
const FOREHEAD = path().ellipse(.44, -.072, .055, .026);
const BEAK_UP = path().moveTo(.515, -.05).curveTo(.645, -.07, .705, .015, .625, .092)
  .curveTo(.62, .03, .575, .018, .515, .025).close();
const BEAK_LO = path().moveTo(.52, .025).curveTo(.57, .025, .59, .055, .565, .082)
  .curveTo(.54, .078, .52, .055, .52, .025).close();
const TAIL_A = path().moveTo(-.25, -.045).curveTo(-.55, -.06, -.9, -.01, -1.32, .08)
  .curveTo(-.9, .05, -.55, .065, -.25, .05).close();
const TAIL_B = path().moveTo(-.27, -.01).curveTo(-.55, .0, -.84, .06, -1.14, .17)
  .curveTo(-.82, .10, -.55, .085, -.27, .06).close();
// Wing rooted at the shoulder, spanning up (-y) and swept back.
const WING = path().moveTo(.13, 0).curveTo(.17, -.36, .07, -.72, -.27, -.98)
  .curveTo(-.31, -.72, -.34, -.36, -.22, 0).close();
const COVERT = path().moveTo(.13, 0).curveTo(.15, -.24, .10, -.42, -.02, -.52)
  .curveTo(-.12, -.40, -.21, -.21, -.21, 0).close();
const SHOULDER = path().moveTo(.13, 0).curveTo(.14, -.10, .08, -.17, .0, -.2)
  .curveTo(-.08, -.15, -.15, -.07, -.16, 0).close();
const QUILLS = [[-.02, -.52, -.24, -.93], [.04, -.47, -.12, -.88], [-.08, -.48, -.29, -.80], [.08, -.38, .0, -.74]];

const MACAWS = {
  scarlet: { body: [G_RED, '#a8231a'], tail: [G_RED, '#b8261d'], tail2: [G_BLUE, '#2556b8'], wing: [G_BLUE, '#163f98'],
    covert: [G_YELLOW, G_GREEN], shoulder: G_RED, beak: '#efe5d3', jaw: '#24201f', forehead: null },
  ararauna: { body: [G_BLUE, G_YELLOW], tail: [G_BLUE, '#1f4aa6'], tail2: ['#2f6fe0', '#17388a'], wing: [G_BLUE, '#163f98'],
    covert: ['#6ea4fb', G_BLUE], shoulder: '#3a78ea', beak: '#1d1c20', jaw: '#1d1c20', forehead: G_GREEN },
};

// flap: wing height factor, 1 = up, negative = below the body.
function macaw(g, x, y, s, rot, flap, kind, alpha, flip, simple) {
  const k = MACAWS[kind];
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.scale(flip ? -s : s, s);
  if (simple) {
    const c = simple;
    g.save(); g.translate(.03, -.04); g.scale(.85, flap * .8); WING.fill(c, alpha * .7); g.restore();
    TAIL_A.fill(c, alpha); BODY.fill(c, alpha); HEAD.fill(c, alpha);
    g.save(); g.translate(.08, -.04); g.scale(1, flap); WING.fill(c, alpha); g.restore();
    g.restore();
    return;
  }
  // Far wing: a step darker, a little smaller and lagging.
  g.save(); g.translate(.02, -.05); g.scale(.86, flap * .82);
  WING.fillGradient(180, shade(k.wing[0], -.35), shade(k.wing[1], -.4), alpha);
  g.restore();
  TAIL_B.fillGradient(90, k.tail2[1], k.tail2[0], alpha);
  TAIL_A.fillGradient(90, k.tail[1], k.tail[0], alpha);
  BODY.fillGradient(180, k.body[0], k.body[1], alpha);
  HEAD.fill(k.body[0], alpha);
  if (k.forehead) FOREHEAD.fill(k.forehead, alpha);
  FACE.fill(CREAM, alpha);
  BEAK_UP.fill(k.beak, alpha);
  BEAK_LO.fill(k.jaw, alpha);
  g.circle(.485, -.016, .011, '#111111', alpha);
  g.circle(.488, -.019, .0035, '#ffffff', alpha * .85);
  // Near wing over the body.
  g.save(); g.translate(.08, -.045); g.scale(1, flap);
  WING.fillGradient(180, k.wing[0], k.wing[1], alpha);
  for (let i = 0; i < QUILLS.length; i++) {
    const q = QUILLS[i];
    g.line(q[0], q[1], q[2], q[3], shade(k.wing[1], -.35), alpha * .55, .012);
  }
  COVERT.fillGradient(180, k.covert[0], k.covert[1], alpha);
  SHOULDER.fill(k.shoulder, alpha);
  g.restore();
  // Rim light on the back from the city glow.
  BODY.stroke(shade(k.body[0], .45), alpha * .25, .012);
  g.restore();
}

// Flapping with glides: bursts of beats, then the wings held open.
const flapAt = (t, ph, rate) => {
  const beat = smoothstep(-.2, .35, Math.sin(t * .32 + ph));
  return lerp(.42, Math.cos(t * TAU * rate + ph), beat);
};

// ---- GDG bracket: one chevron, arms in Google colors (round, thick strokes) -
function chevron(g, x, y, s, dir, top, bottom, alpha, w) {
  const tip = x - dir * s * .24, end = x + dir * s * .24;
  g.line(end, y - s * .42, tip, y, top, alpha, w);
  g.line(tip, y, end, y + s * .42, bottom, alpha, w);
}
// `< >` centred on (x, y); gap is the distance from the centre to each chevron.
function brackets(g, x, y, s, gap, alpha, w) {
  chevron(g, x - gap, y, s, 1, G_RED, G_BLUE, alpha, w);
  chevron(g, x + gap, y, s, -1, G_GREEN, G_YELLOW, alpha, w);
}

// ---- elements placed once ---------------------------------------------------
const STARS = Array.from({ length: 90 }, (_, i) => ({ u: hash(i, 1), v: Math.pow(hash(i, 2), 1.4) * .62,
  r: .5 + 1.3 * Math.pow(hash(i, 3), 3), ph: hash(i, 4) * TAU, tw: .4 + 1.2 * hash(i, 5) }));
const LANTERNS = Array.from({ length: 16 }, (_, i) => {
  const d = Math.pow(hash(i, 21), 1.6), right = hash(i, 22) > .5;
  return { u: right ? .76 + .22 * hash(i, 23) : .02 + .22 * hash(i, 23), d, o: hash(i, 24), ph: hash(i, 25) * TAU,
    size: 9 + 30 * d, v: 6 + 16 * d, alpha: .16 + .5 * d };
});
const DUST = Array.from({ length: 34 }, (_, i) => ({ u: hash(i, 31), o: hash(i, 32), v: 4 + 10 * hash(i, 33),
  r: .6 + 1.4 * hash(i, 34), ph: hash(i, 35) * TAU }));
const FLOCK = Array.from({ length: 5 }, (_, i) => ({ o: hash(i, 41), v: 0.65 + .5 * hash(i, 42), y: .1 + .2 * hash(i, 43),
  s: .022 + .02 * hash(i, 44), ph: hash(i, 45) * TAU, kind: i % 2 ? 'ararauna' : 'scarlet' }));

// The Ávila seen from Caracas (west on the left): a long ridge, Pico Ávila with
// the Humboldt hotel, the twin Pico Oriental/Occidental, then Naiguatá, highest.
const RIDGE_KEYS = [[0, .64], [.08, .6], [.15, .572], [.2, .552], [.25, .575], [.34, .6], [.45, .59], [.55, .578],
  [.62, .56], [.655, .548], [.685, .562], [.71, .552], [.79, .535], [.835, .515], [.9, .56], [1, .61]];
const ridgeAt = u => {
  for (let i = 1; i < RIDGE_KEYS.length; i++) {
    const a = RIDGE_KEYS[i - 1], b = RIDGE_KEYS[i];
    if (u <= b[0]) return lerp(a[1], b[1], smoothstep(0, 1, (u - a[0]) / (b[0] - a[0])));
  }
  return RIDGE_KEYS[RIDGE_KEYS.length - 1][1];
};

let LAY = null;
function layoutOf(W, H) {
  if (LAY && LAY.W === W && LAY.H === H) return LAY;
  const N = 110, far = path(), back = path(), front = path(), rim = [];
  far.moveTo(0, H);
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    far.lineTo(u * W, H * (ridgeAt(clamp(u * .8 + .12, 0, 1)) - .045 + .02 * fbm(u * 5, 4.2)));
  }
  far.lineTo(W, H).close();
  back.moveTo(0, H);
  for (let i = 0; i <= N; i++) {
    const u = i / N, y = H * (ridgeAt(u) + .012 * fbm(u * 9, 1.3) + .004 * noise(u * 40, 2));
    back.lineTo(u * W, y); rim.push(u * W, y);
  }
  back.lineTo(W, H).close();
  front.moveTo(0, H);
  for (let i = 0; i <= N; i++) {
    const u = i / N, y = H * (.775 + .03 * Math.sin(u * 7.5 + .8) + .022 * fbm(u * 6, 7.1));
    front.lineTo(u * W, y);
  }
  front.lineTo(W, H).close();
  // Caracas skyline: low in the middle (the conversation), taller at the sides.
  const bld = [], win = [];
  let x = -4;
  while (x < W) {
    const u = x / W, side = Math.abs(u - .5) * 2, id = Math.round(x);
    const w = (14 + 26 * hash(id, 51)) * (W / 1280 * .6 + .4);
    const h = H * (.022 + (.03 + .05 * side) * hash(id, 52));
    bld.push(x, H * .985 - h, w - 2, h + H * .02);
    for (let wy = H * .985 - h + 4; wy < H * .985 - 3; wy += 6) for (let wx = x + 3; wx < x + w - 5; wx += 5) {
      const s = hash(Math.round(wx), Math.round(wy), 53);
      if (s < .23) win.push(wx, wy, s < .012 ? GOOGLE[Math.floor(hash(Math.round(wx), 54) * 4)] : (s < .07 ? CREAM : GOLD), hash(Math.round(wx), Math.round(wy), 55));
    }
    x += w;
  }
  // Parque Central: the two tallest towers, right third.
  const towers = [];
  for (let k = 0; k < 2; k++) {
    const tw = Math.max(16, W * .016), tx = W * (.735 + k * .03), th = H * (.2 - k * .008), ty = H * .985 - th;
    towers.push(tx, ty, tw, th);
    for (let wy = ty + 6; wy < H * .97; wy += 7) for (let wx = tx + 3; wx < tx + tw - 3; wx += 4) {
      const s = hash(Math.round(wx), Math.round(wy), 56 + k);
      if (s < .33) win.push(wx, wy, s < .05 ? CREAM : GOLD, hash(Math.round(wx), Math.round(wy), 58));
    }
  }
  // Humboldt hotel and the cable car.
  const hu = .2, hx = W * hu, hy = H * ridgeAt(hu) + 2;
  const sx = W * .085, sy = H * .9;
  return LAY = { W, H, far, back, front, rim, bld, win, towers, hx, hy, sx, sy };
}

// Editorial corner marks (Ghandyit): thin L shapes inset from each corner.
function corners(g, W, H, c, a) {
  const m = Math.min(W, H) * .03, L = Math.min(W, H) * .05;
  g.polyline([m, m + L, m, m, m + L, m], c, a, 1);
  g.polyline([W - m - L, m, W - m, m, W - m, m + L], c, a, 1);
  g.polyline([m, H - m - L, m, H - m, m + L, H - m], c, a, 1);
  g.polyline([W - m - L, H - m, W - m, H - m, W - m, H - m - L], c, a, 1);
}

let level = 0, seen = 0, flash = 0;

SCENES['gdg-caracas'] = {
  draw(g, t) {
    const W = g.width, H = g.height, Y = layoutOf(W, H), f = clamp(H / 800, .6, 1.5);
    const app = g.app || {};
    level = lerp(level, app.context ?? 0, .05);
    if ((app.compactions ?? 0) !== seen) { seen = app.compactions; flash = 1; }
    flash *= .93;

    // FAR: dusk light behind the mountain (Ghandyit purple), Google auras, stars.
    g.glow(W * .5, H * .62, Math.max(W, H) * .62, GH_PURPLE, .16 + .1 * level + .03 * Math.sin(t * TAU / 30));
    g.glow(W * .3, H * .56, H * .5, GENTLE_PURPLE, .07);
    g.glow(W * .82, H * .52, H * .45, '#ff8a5c', .05 + .015 * Math.sin(t * TAU / 24));
    for (let i = 0; i < 4; i++) {
      const ang = t * TAU / (48 + 9 * i) + i * 1.7, cx = i % 2 ? W * .9 : W * .1, cy = i < 2 ? H * .18 : H * .42;
      g.glow(cx + W * .05 * Math.cos(ang), cy + H * .05 * Math.sin(ang), H * .34, GOOGLE[i], .045);
    }
    for (let i = 0; i < STARS.length; i++) {
      const s = STARS[i], x = s.u * W, y = s.v * H;
      const side = .35 + .65 * Math.min(1, Math.abs(s.u - .5) * 3);
      const a = (.35 + .45 * (.5 + .5 * Math.sin(t * s.tw + s.ph))) * side;
      g.circle(x, y, s.r * f, s.r > 1.4 ? '#fff6dc' : '#dfe6ff', a);
      if (s.r > 1.55) g.glow(x, y, 7 * s.r * f, GENTLE_BLUE, a * .25);
    }
    // Venezuela's eight stars, a soft arc in the top left.
    const ax = W * .115, ay = H * .195, ar = H * .078;
    for (let i = 0; i < 8; i++) {
      const an = Math.PI * (1.14 + .72 * i / 7), sx = ax + ar * Math.cos(an), sy = ay + ar * Math.sin(an);
      const a = .42 + .24 * Math.sin(t * .6 + i * .8);
      g.glow(sx, sy, 6 * f, GOLD, a * .22);
      g.text(sx, sy, '★', '#fdfbf5', a, 10.5 * f);
    }

    // A far flock of macaws crossing the sky above the ridge.
    for (let i = 0; i < FLOCK.length; i++) {
      const b = FLOCK[i], span = W + 200, x = (b.o * span + t * b.v * 14) % span - 100;
      const y = H * b.y + 10 * Math.sin(t * .4 + b.ph);
      const tint = hex(mix(rgb(b.kind === 'scarlet' ? G_RED : G_BLUE), rgb('#1c1338'), .35));
      macaw(g, x, y, H * b.s, -.05, Math.cos(t * TAU * .9 + b.ph), b.kind, .7, false, tint);
    }

    // MID: the Ávila. Google's colors glow along the horizon at dusk, then a
    // hazy far ridge, the main ridge with rim light, valley mist, foothills.
    for (let i = 0; i < 4; i++) {
      g.glow(W * (.12 + .253 * i), H * (.555 + .01 * Math.sin(t * .2 + i)), W * .2, GOOGLE[i], .07 + .02 * Math.sin(t * TAU / 20 + i * 1.6));
    }
    Y.far.fillGradient(180, '#271e4c', '#100d24', .72);
    Y.back.fillGradient(180, '#241d46', '#0b0a1a', 1);
    g.polyline(Y.rim, GENTLE_PURPLE, .16, 1.1);
    g.polyline(Y.rim, GOLD, .04 + .03 * Math.sin(t * .3), 3);
    for (let i = 0; i < 5; i++) {
      const u = (hash(i, 61) + t * (.003 + .002 * hash(i, 62))) % 1.3 - .15;
      g.glow(W * u, H * (.7 + .025 * hash(i, 63)), W * .16, '#6f6a92', .09 + .03 * fbm(i, t * .05));
    }

    // Hotel Humboldt: a slim cylindrical tower on the peak, windows and beacon.
    const hw = 12 * f, hh = 62 * f, hx = Y.hx, hy = Y.hy;
    g.glow(hx, hy - hh * .5, hh * 1.4, GOLD, .08);
    g.rect(hx - hw * .9, hy - 5 * f, hw * 1.8, 6 * f, '#1a1730', 1, 2);
    g.rect(hx - hw / 2, hy - hh, hw, hh, '#262143', 1, 2);
    g.rect(hx - hw / 2, hy - hh, hw * .35, hh, '#3a3363', .9, 2);
    for (let k = 0; k < 12; k++) g.rect(hx - hw / 2 + 2, hy - hh + 5 * f + k * 4.6 * f, hw - 4, 1.4 * f, GOLD, .35 + .4 * hash(k, Math.floor(t / 7)));
    g.rect(hx - hw * .7, hy - hh - 3 * f, hw * 1.4, 3 * f, '#302a52', 1, 1);
    const beat = Math.pow(.5 + .5 * Math.sin(t * TAU / 2.6), 6);
    const beacon = app.compacting ? GENTLE_BLUE : G_RED;
    g.glow(hx, hy - hh - 6 * f, 26 * f, beacon, .18 + .35 * beat + .3 * flash);
    g.circle(hx, hy - hh - 6 * f, 1.8 * f, beacon, .6 + .4 * beat);

    // Teleférico: a sagging cable from the city up to the Humboldt station.
    const cx0 = Y.sx, cy0 = Y.sy, cx1 = hx + 2, cy1 = hy - 2, mx = (cx0 + cx1) / 2, my = (cy0 + cy1) / 2 + H * .03;
    const cable = [];
    for (let k = 0; k <= 16; k++) {
      const u = k / 16, a = (1 - u) * (1 - u), b = 2 * u * (1 - u), c = u * u;
      cable.push(a * cx0 + b * mx + c * cx1, a * cy0 + b * my + c * cy1);
    }
    g.polyline(cable, '#8a86a8', .45, 1);
    for (let k = 0; k < 3; k++) {
      const u = ((t / 70 + k / 3) % 1), back = k % 2 === 1, uu = back ? 1 - u : u;
      const a = (1 - uu) * (1 - uu), b = 2 * uu * (1 - uu), c = uu * uu;
      const px = a * cx0 + b * mx + c * cx1, py = a * cy0 + b * my + c * cy1;
      g.line(px, py, px, py + 5 * f, '#8a86a8', .6, 1);
      g.rect(px - 4 * f, py + 5 * f, 8 * f, 6 * f, k === 0 ? G_RED : '#d9d4e8', .85, 1.5);
      g.rect(px - 2.6 * f, py + 6.4 * f, 5.2 * f, 2 * f, GOLD, .8, .5);
    }

    Y.front.fillGradient(180, '#10211f', '#070a10', 1);

    // City: Caracas glowing in Gentle gold, Parque Central on the right.
    g.glow(W * .5, H * 1.02, W * .55, GOLD, .12);
    g.glow(W * .75, H * .95, H * .3, '#ffb36b', .08);
    for (let i = 0; i < Y.bld.length; i += 4) g.rect(Y.bld[i], Y.bld[i + 1], Y.bld[i + 2], Y.bld[i + 3], '#0b0d18', 1, 1);
    for (let i = 0; i < Y.towers.length; i += 4) {
      const x = Y.towers[i], y = Y.towers[i + 1], w = Y.towers[i + 2], h = Y.towers[i + 3];
      g.rect(x, y, w, h, '#10121f', 1, 1);
      g.rect(x, y, w * .3, h, '#1a1d30', 1, 1);
      g.circle(x + w / 2, y - 3, 1.5, G_RED, .5 + .5 * Math.pow(.5 + .5 * Math.sin(t * TAU / 3 + i), 4));
    }
    for (let i = 0; i < Y.win.length; i += 4) {
      const h = Y.win[i + 3], live = h < .1 ? .5 + .5 * Math.sin(t * (1 + 2 * h) + h * 50) : 1;
      g.rect(Y.win[i], Y.win[i + 1], 2, 2, Y.win[i + 2], (.45 + .45 * h) * live);
    }
    // Golden dust rising from the city.
    for (let i = 0; i < DUST.length; i++) {
      const d = DUST[i], span = H * .35, y = H - (d.o * span + t * d.v) % span;
      const x = d.u * W + 12 * noise(i, t * .1);
      const a = smoothstep(H * .62, H * .8, y) * (.25 + .35 * (.5 + .5 * Math.sin(t * 1.3 + d.ph)));
      g.circle(x, y, d.r * f, GOLD, a);
    }

    // NEAR: GDG brackets rising like lanterns at the sides.
    for (let i = 0; i < LANTERNS.length; i++) {
      const l = LANTERNS[i], span = H * 1.15, y = H * 1.05 - (l.o * span + t * l.v) % span;
      const x = l.u * W + 22 * noise(i * 3.1, t * .07);
      const fade = smoothstep(0, H * .2, y) * smoothstep(H * 1.05, H * .8, y);
      const s = l.size * f, a = l.alpha * fade * (.8 + .2 * Math.sin(t * .8 + l.ph));
      if (l.d > .62) g.glow(x, y, s * 2.2, GOOGLE[i % 4], a * .35);
      brackets(g, x, y, s, s * .5, a, Math.max(1.4, s * .15));
    }

    // The hero: a scarlet macaw gliding on the left third.
    const s1 = H * .22, ph1 = .7;
    const x1 = W * .16 + W * .028 * Math.sin(t * .19) + 14 * noise(1, t * .07);
    const y1 = H * .38 + H * .045 * Math.sin(t * .27 + 1);
    const fl1 = flapAt(t, ph1, .85);
    g.glow(x1, y1, s1 * 1.1, G_RED, .07);
    macaw(g, x1, y1 - s1 * .05 * fl1, s1, -.12 + .2 * Math.cos(t * .27 + 1) * .5, fl1, 'scarlet', 1, false, null);

    // Its companion: a blue-and-yellow macaw on the right, flying the other way.
    const s2 = H * .145, ph2 = 2.4;
    const x2 = W * .855 + W * .022 * Math.sin(t * .23 + 2) + 10 * noise(2, t * .08);
    const y2 = H * .46 + H * .04 * Math.sin(t * .31 + 3);
    const fl2 = flapAt(t, ph2, .95);
    g.glow(x2, y2, s2 * 1.0, G_BLUE, .06);
    macaw(g, x2, y2 - s2 * .05 * fl2, s2, .1 - .1 * Math.cos(t * .31 + 3), fl2, 'ararauna', .95, true, null);

    // Signature: a large GDG bracket pair with a blinking shell cursor, top right.
    const bx = W * .86, by = H * .145, bs = 46 * f, br = .9 + .1 * Math.sin(t * TAU / 8);
    g.glow(bx - bs * .55, by, bs * 2, G_BLUE, .12 * br + .2 * flash);
    g.glow(bx + bs * .55, by, bs * 2, G_YELLOW, .1 * br + .2 * flash);
    brackets(g, bx, by, bs, bs * .62, .95, bs * .16);
    const cur = smoothstep(.2, .45, Math.sin(t * TAU / 1.2) + .5);
    g.rect(bx - bs * .15, by + bs * .2, bs * .3, bs * .08, GOLD, .25 + .75 * cur, 1);
    g.text(bx, by + bs * .88, 'GDG CARACAS', CREAM, .72, 10.5 * f, true);
    g.text(bx, by + bs * 1.18, 'gentle · ghandyit', GENTLE_PURPLE, .55, 9 * f);

    // Ghandyit editorial frame.
    corners(g, W, H, GOLD, .32);
  },
};
