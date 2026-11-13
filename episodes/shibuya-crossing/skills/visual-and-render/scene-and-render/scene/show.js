// Copyright (c) 2026 indiehack in
// SPDX-License-Identifier: MIT

// The show: 36 s loop at 120 BPM (18 bars). Camera keys, cue times and the on-screen graphics all sit on the beat grid (500 ms).
export const LOOP = 36000, BEAT = 500;

// shot = { x, y, zf, W, fov, H, el, yaw, nr }  (see scene.html). Horizontal fov; the frame is 9:16.
export const SHOTS = {
  flat: { x: 1, y: 16.7, zf: -14, W: 62, fov: 2, el: 28, yaw: 0, nr: 78 },                   // the whole crossing squashed into one elevation
  deep:   { x: 4.2, y: 3.3, zf: 8, W: 17, fov: 60, H: -.5, el: 0, yaw: 0, nr: 70 },          // just over the heads on the diagonal crossing, QFRONT towering
  nT: { x: -12, y: 29, zf: -44, W: 48, fov: 3, el: 9, yaw: -8, nr: 84 },                  // corner view, long lens: reads flat again
  nishi:  { x: -25, y: 2.5, zf: -49, W: 37, fov: 38, el: 2, yaw: -8, nr: 70 },               // opens: Nishimura fruit parlour
  sbux:   { x: 12.4, y: 3, zf: -25.5, W: 36, fov: 42, el: 0, yaw: -31, nr: 70 },             // square on to QFRONT: the Starbucks window band
  dT: { x: -45, y: 32, zf: -40, W: 50, fov: 3, el: 7, yaw: 49, nr: 58 },                  // Dogenzaka axis on a long lens: sign stack + the cylinder
  loc:    { x: -42.4, y: 2, zf: -11.8, W: 33, fov: 40, el: 0, yaw: 74, nr: 70 },             // opens: Ekimae building, cafe on 2-3F
  ushi:   { x: -42.4, y: 5.5, zf: -11.8, W: 28, fov: 36, el: 0, yaw: 66, nr: 70 },           // push up to 4F
  magT: { x: 40, y: 28, zf: 10, W: 56, fov: 3, el: 20, yaw: -80, nr: 62 },                 // long lens on the MAGNET corner
  mag:    { x: 43, y: 18, zf: 9, W: 50, fov: 40, el: 24, yaw: -80, nr: 70 },                 // opens: the roof deck
};
const drift = (s, o) => ({ ...s, ...Object.fromEntries(Object.entries(o).map(([k, v]) => [k, k === "W" ? s.W * v : (s[k] || 0) + v])) });
Object.assign(SHOTS, {
  flat2: drift(SHOTS.flat, { W: .965 }), deep2: drift(SHOTS.deep, { W: .93, x: -.3 }), nT2: drift(SHOTS.nT, { W: .96, yaw: -2 }),
  nishi2: drift(SHOTS.nishi, { W: .94, yaw: -3 }), sbux2: drift(SHOTS.sbux, { W: .94, yaw: 4 }), dT2: drift(SHOTS.dT, { W: .96, yaw: 2 }),
  loc2: drift(SHOTS.loc, { W: .95, yaw: -3 }), ushi2: drift(SHOTS.ushi, { W: .95, yaw: -3 }), magT2: drift(SHOTS.magT, { W: .97, yaw: 2 }), mag2: drift(SHOTS.mag, { W: .93, yaw: 6 }),
});
export const KEYS = [
  [0, "flat2"], [1500, "flat"], [2000, "flat"], [3000, "deep"], [4000, "deep2"],
  [5000, "nT"], [6000, "nT2"], [7000, "nishi"], [10000, "nishi2"],
  [11000, "sbux"], [14000, "sbux2"],
  [15500, "dT"], [16500, "dT2"], [17500, "loc"], [20500, "loc2"],
  [21500, "ushi"], [24500, "ushi2"],
  [26000, "magT"], [26500, "magT2"], [27500, "mag"], [30500, "mag2"],
  [32500, "flat"], [35500, "flat2"], [36000, "flat2"],
];

// Timing and geometry of the graphics live here; every word on screen comes from a locale file (locales/<lang>.json),
// so another language is a new JSON file, not a code change. Phone numbers are data, not copy.
export const VENUES = [
  { id: "nishi", n: 1, t0: 7000, t1: 10750, img: "gen/food_parfait.png", tel: "03-3476-2002", bld: "nwblock" },
  { id: "sbux", n: 2, t0: 11000, t1: 14900, img: "gen/food_coffee.png", tel: "03-6416-3857", bld: "qfront" },
  { id: "loc", n: 3, t0: 17500, t1: 21250, img: "gen/food_cafe.png", tel: "", bld: "ekimae", pin: "left" },
  { id: "ushi", n: 4, t0: 21500, t1: 25400, img: "gen/food_yakiniku.png", tel: "03-3464-0929", bld: "ekimae", pin: "left" },
  { id: "mag8", n: 5, t0: 27500, t1: 31500, img: "gen/food_rooftop.png", tel: "", bld: "magnet" },
];
export const CAPTIONS = [
  { id: "hook", t0: 150, t1: 1900, pos: "hook" }, { id: "push", t0: 2000, t1: 4300, pos: "top" }, { id: "turn", t0: 4700, t1: 6800, pos: "top" },
  { id: "dogenzaka", t0: 15300, t1: 17300, pos: "low" }, { id: "roof", t0: 25700, t1: 27300, pos: "top" }, { id: "end", t0: 32500, t1: 35750, pos: "top" },
];
const END = { t0: 32500, t1: 35750 };
// Look and placement defaults. A locale file may override any of these under "theme" / "layout", add a "logo" (a watermark drawn on
// every frame), a "hook" (a card that is already fully on screen at frame 0) and "fontFaces" (font files to load), and may start
// from another locale with "extends": a channel version is a small file that states only what differs.
const THEME = { ink: "#161a2e", card: "#f6efe2", accent: "#e8432a", highlight: "#ffc531", rule: "#d9d2c2", tag: "#4a5070", name2: "#e8432a", captionFill: ["#ffffff", "#ffc531"], outline: "#ffc531", noteBg: "#ffc531", noteFg: "#161a2e",
  headerBg: "rgba(22,26,46,.86)", headerFg: "#ffffff", headerSub: "#ffc531", dotOff: "rgba(22,26,46,.7)", cardRadius: 34, cardEdge: 0, cardShadow: true, tileBg: "#f4ebdd", tileTilt: -.035, hookStyle: "sticker", captionTilt: -.02, weightBody: 700 };
const LAYOUT = { headerY: 150, headerX: 40, headerW: 600, dotsX: 690, captionY: 300, hookY: 330, lowCaptionY: 1190, cardY: 1040, endY: 1030, creditsY: 1530 };
const merge = (a, b) => { const o = { ...a }; for (const k in b) o[k] = b[k] && typeof b[k] === "object" && !Array.isArray(b[k]) && a[k] && typeof a[k] === "object" && !Array.isArray(a[k]) ? merge(a[k], b[k]) : b[k]; return o; };
async function loadLocale(lang) { const r = await fetch(`./locales/${lang}.json`); if (!r.ok) throw new Error("no locale file for " + lang); const j = await r.json(); return j.extends ? merge(await loadLocale(j.extends), j) : j; }

export function makeUI({ canvas, cam, THREE, world, LOOP, lang = "en" }) {
  const g = canvas.getContext("2d"), W = 1080, H = 1920, A = world.anchors, v3 = new THREE.Vector3();
  let L = null, F = {}, TH = THEME, LY = LAYOUT, INK, CREAM, RED, YEL, LOGOS = [];
  const imgs = {}, loadImg = (src) => new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
  const ready = Promise.all([
    loadLocale(lang).then(async (j) => { L = j; F = j.fonts; TH = merge(THEME, j.theme || {}); LY = merge(LAYOUT, j.layout || {}); INK = TH.ink; CREAM = TH.card; RED = TH.accent; YEL = TH.highlight;
      for (const ff of j.fontFaces || []) { const face = new FontFace(ff.family, `url(${ff.src})`, { weight: String(ff.weight || 400), style: ff.style || "normal" }); document.fonts.add(await face.load()); }
      await Promise.all(Object.values(F).flatMap((f) => [400, 500, 600, 700, 800, 900].map((w) => document.fonts.load(`${w} 40px ${f}`).catch(() => {}))));
      LOGOS = await Promise.all((j.logos || (j.logo ? [j.logo] : [])).map(async (o) => ({ ...o, img: await loadImg(o.src) }))); }),
    ...VENUES.map(async (v) => { imgs[v.id] = await loadImg(v.img); }),
  ]);
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = (t) => t * t * (3 - 2 * t);
  const backOut = (t) => { t = clamp(t); const c = 1.9; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; };
  const proj = (p) => { v3.copy(p).project(cam); return [(v3.x * .5 + .5) * W, (-v3.y * .5 + .5) * H, v3.z]; };
  const rrect = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
  // text that fits: shrinks the type down to 58% before it squeezes, so longer languages still sit inside the card
  const text = (t, x, y, size, color, o = {}) => { const font = o.font || F.body, wt = o.weight || 900, st = o.italic ? "italic " : ""; let fs = size; g.font = `${st}${wt} ${fs}px ${font}`; try { g.letterSpacing = `${o.track || 0}px`; } catch (e) {}
    if (o.maxW) { const w = g.measureText(t).width; if (w > o.maxW) { fs = Math.max(size * .58, size * o.maxW / w); g.font = `${st}${wt} ${fs}px ${font}`; } }
    g.textAlign = o.align || "left"; g.textBaseline = o.base || "middle"; if (o.stroke) { g.lineJoin = "round"; g.lineWidth = o.sw || fs * .18; g.strokeStyle = o.stroke; o.maxW ? g.strokeText(t, x, y, o.maxW) : g.strokeText(t, x, y); } g.fillStyle = color; o.maxW ? g.fillText(t, x, y, o.maxW) : g.fillText(t, x, y); try { g.letterSpacing = "0px"; } catch (e) {} return fs; };
  const width = (t, size, font, wt = 900, track = 0) => { g.font = `${wt} ${size}px ${font}`; try { g.letterSpacing = `${track}px`; } catch (e) {} const w = g.measureText(t).width; try { g.letterSpacing = "0px"; } catch (e) {} return w; };
  const badge = (n, x, y, r, fill = RED, fg = "#fff") => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = fill; g.fill(); g.lineWidth = Math.max(3, r * .16); g.strokeStyle = INK; g.stroke(); text(String(n), x, y + r * .06, r * 1.25, fg, { font: F.num, align: "center" }); };
  const icon = (kind, x, y, s) => { g.save(); g.translate(x, y); g.fillStyle = INK; g.strokeStyle = INK; g.lineWidth = s * .14; g.lineCap = "round"; g.lineJoin = "round";
    if (kind === "pin") { g.beginPath(); g.arc(0, -s * .18, s * .36, Math.PI * .85, Math.PI * .15); g.lineTo(0, s * .52); g.closePath(); g.fill(); g.fillStyle = CREAM; g.beginPath(); g.arc(0, -s * .18, s * .14, 0, 7); g.fill(); }
    if (kind === "tel") { g.beginPath(); g.roundRect(-s * .26, -s * .46, s * .52, s * .92, s * .1); g.fill(); g.fillStyle = CREAM; g.fillRect(-s * .17, -s * .32, s * .34, s * .5); g.beginPath(); g.arc(0, s * .31, s * .05, 0, 7); g.fill(); }
    if (kind === "clock") { g.beginPath(); g.arc(0, 0, s * .4, 0, 7); g.stroke(); g.beginPath(); g.moveTo(0, -s * .22); g.lineTo(0, 0); g.lineTo(s * .17, s * .1); g.stroke(); }
    g.restore(); };
  // a panel in the theme's card style: offset "print" shadow or flat, optional accent edge on the left
  const panel = (x, y, w, h) => { const r = TH.cardRadius; if (TH.cardShadow) { g.fillStyle = INK; rrect(x + 10, y + 12, w, h, r); g.fill(); } else { g.save(); g.shadowColor = "rgba(0,0,0,.35)"; g.shadowBlur = 26; g.shadowOffsetY = 8; g.fillStyle = CREAM; rrect(x, y, w, h, r); g.fill(); g.restore(); }
    g.fillStyle = CREAM; rrect(x, y, w, h, r); g.fill(); if (TH.cardShadow) { g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); }
    if (TH.cardEdge) { g.save(); rrect(x, y, w, h, r); g.clip(); g.fillStyle = RED; g.fillRect(x, y, TH.cardEdge, h); g.restore(); } };
  // mini map: PLATEAU footprints and pavements in plan, the venue's building in the accent colour
  const D = world.data, HEROES = Object.fromEntries(D.buildings.filter((b) => b.tag).map((b) => [b.tag, b]));
  function miniMap(x, y, w, h, tag) { const rr = Math.min(18, TH.cardRadius); g.save(); rrect(x, y, w, h, rr); g.clip(); g.fillStyle = "#59607a"; g.fillRect(x, y, w, h); const s = 1.42, cx = x + w / 2 + 6, cy = y + h / 2 + 10, P = (px, pz) => [cx + px * s, cy + (pz + 6) * s];
    const poly = (pts) => { g.beginPath(); pts.forEach(([px, pz], i) => { const [a, b] = P(px, pz); i ? g.lineTo(a, b) : g.moveTo(a, b); }); g.closePath(); };
    g.fillStyle = "#c9c6bd"; for (const wk of D.walk) { poly(wk.o); g.fill(); }
    for (const b of D.buildings) { if (Math.abs(b.c[0]) > 110 || Math.abs(b.c[1]) > 75) continue; poly(b.fp); g.fillStyle = b.tag === tag ? RED : "#e9e4d6"; g.fill(); g.lineWidth = 1.2; g.strokeStyle = b.tag === tag ? INK : "#8d93a6"; g.stroke(); }
    g.strokeStyle = "#fff"; g.lineWidth = 6; g.setLineDash([2.5, 2.5]); for (const [a, b] of [[[3, 21], [5, -11]], [[-24, -10], [-10, -21]], [[-21, 3], [-6, 20.5]], [[11, 25], [23, 13.5]], [[15, -7], [24, 5]]]) { g.beginPath(); g.moveTo(...P(...a)); g.lineTo(...P(...b)); g.stroke(); } g.setLineDash([]);
    const b = HEROES[tag]; if (b) { const [px, py] = P(b.c[0], b.c[1]); g.beginPath(); g.arc(px, py, 9, 0, 7); g.fillStyle = YEL; g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); }
    { const ax = x + w - 26, ay = y + 28, nx = .616, ny = -.788; g.strokeStyle = INK; g.fillStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(ax - nx * 13, ay - ny * 13); g.lineTo(ax + nx * 13, ay + ny * 13); g.stroke(); g.beginPath(); g.moveTo(ax + nx * 17, ay + ny * 17); g.lineTo(ax + nx * 5 - ny * 6, ay + ny * 5 + nx * 6); g.lineTo(ax + nx * 5 + ny * 6, ay + ny * 5 - nx * 6); g.fill(); text("N", ax - 15, ay + 16, 17, INK, { font: F.num }); }
    g.restore(); rrect(x, y, w, h, rr); g.lineWidth = 4; g.strokeStyle = INK; g.stroke();
    { const lw = Math.min(150, width(L.mapLabel, 20, F.body) + 30); g.fillStyle = INK; rrect(x + 8, y + 8, lw, 30, Math.min(9, rr)); g.fill(); text(L.mapLabel, x + 8 + lw / 2, y + 24, 20, "#fff", { align: "center", maxW: lw - 12 }); } }

  function card(v, ms) { if (ms < v.t0 || ms > v.t1) return; const tin = clamp((ms - v.t0) / 380), tout = clamp((ms - (v.t1 - 260)) / 260), T = L.venues[v.id];
    const k = backOut(tin) * (1 - sm(tout)), CW = 872, CH = 452, CX = 44, CY = LY.cardY + (1 - k) * 220, alpha = clamp(tin * 2.2) * (1 - sm(tout)), OUT = TH.outline;
    // highlight on the building: outline of the venue's floors + numbered pin + leader to the card
    const rc = A.rect[v.id].map(proj), on = rc.every((p) => p[2] > -1 && p[2] < 1);
    if (on) { const draw = clamp((ms - v.t0) / 300); g.save(); g.globalAlpha = alpha; g.lineJoin = "round"; g.beginPath(); rc.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.globalAlpha = alpha * .16; g.fillStyle = OUT; g.fill(); g.globalAlpha = alpha; g.lineWidth = 13; g.strokeStyle = INK; g.stroke(); g.lineWidth = 7; g.strokeStyle = OUT; g.stroke();
      const px = (rc[2][0] + rc[3][0]) / 2, py = Math.min(rc[2][1], rc[3][1]), cx = (rc[0][0] + rc[1][0] + rc[2][0] + rc[3][0]) / 4, by = Math.max(rc[0][1], rc[1][1]);
      const tx = clamp(cx, CX + 330, CX + CW - 60), ty = CY + 6; g.beginPath(); g.moveTo(cx, by); g.lineTo(cx + (tx - cx) * draw, by + (ty - by) * draw); g.lineWidth = 10; g.strokeStyle = INK; g.stroke(); g.lineWidth = 4; g.strokeStyle = OUT; g.stroke();
      const b = (ms % 500) / 500, side = v.pin === "left" || (LY.pinMinY && py - 46 < LY.pinMinY); let bx = px, bY = py - 46;   /* a pin whose building top is above the centre 4:5 area goes to the side of the outline instead */ g.fillStyle = INK; g.beginPath();
      if (side) { const lx = Math.min(rc[0][0], rc[3][0]), my = (rc[0][1] + rc[3][1]) / 2; bx = lx - 50; bY = my; g.moveTo(lx - 2, my); g.lineTo(lx - 24, my - 15); g.lineTo(lx - 24, my + 15); } else { g.moveTo(px, py + 2); g.lineTo(px - 15, py - 22); g.lineTo(px + 15, py - 22); }
      g.closePath(); g.fill(); g.beginPath(); g.arc(bx, bY, 38 + b * 26, 0, 7); g.lineWidth = 6 * (1 - b); g.globalAlpha = alpha * (1 - b); g.strokeStyle = OUT; g.stroke(); g.globalAlpha = alpha; badge(v.n, bx, bY, 36 * (.7 + .3 * backOut(tin))); g.restore(); }
    g.save(); g.globalAlpha = alpha; g.translate(CX + CW / 2, CY + CH / 2); g.scale(.9 + .1 * k, .9 + .1 * k); g.translate(-CW / 2, -CH / 2);
    panel(0, 0, CW, CH);
    // illustration tile (pops out above the card), mini map under it
    const im = imgs[v.id], tr = Math.min(26, TH.cardRadius); g.save(); g.translate(150 + (TH.cardEdge ? 8 : 0), 104); g.rotate(TH.tileTilt); g.fillStyle = INK; rrect(-121, -121, 250, 250, tr); g.fill(); rrect(-127, -129, 250, 250, tr); g.save(); g.clip(); g.fillStyle = TH.tileBg; g.fillRect(-127, -129, 250, 250); if (im) g.drawImage(im, 40, 40, im.width - 80, im.height - 80, -127, -129, 250, 250); g.restore(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); g.restore();
    miniMap(26 + (TH.cardEdge ? 8 : 0), 248, 252, 180, v.bld);
    const X = 306 + (TH.cardEdge ? 6 : 0), RW = CW - X - 28; badge(v.n, X + 26, 46, 26); text(T.tag, X + 64, 47, 29, TH.tag, { weight: TH.weightBody, maxW: RW - 62 });
    text(T.name, X, 122, TH.nameSize || 70, INK, { font: F.display, maxW: RW, track: TH.nameTrack || 0 }); text(T.name2, X + 2, 180, 31, TH.name2, { font: F.native, weight: 900, maxW: RW });
    g.fillStyle = TH.rule; g.fillRect(X, 208, RW, 3);
    if (T.addr) { icon("pin", X + 16, 246, 40); text(T.addr, X + 44, 246, 28, INK, { font: F.native, weight: TH.weightBody, maxW: RW - 44 }); }
    if (v.tel) { icon("tel", X + 16, 304, 40); text(v.tel, X + 44, 306, TH.telSize || 50, INK, { font: F.num, weight: TH.telWeight || 900, maxW: RW - 44 }); }
    if (T.hours) { icon("clock", X + 16, 362, 40); text(T.hours, X + 44, 362, 28, INK, { weight: TH.weightBody, maxW: RW - 44 }); }
    if (T.note) { const nw = Math.min(RW, width(T.note, 25, F.body, TH.weightBody) + 28); g.fillStyle = TH.noteBg; rrect(X, 392, nw, 40, Math.min(12, TH.cardRadius)); g.fill(); text(T.note, X + 14, 413, 25, TH.noteFg, { weight: TH.weightBody, maxW: nw - 26 }); }
    g.restore(); }

  const capY = (c) => c.pos === "low" ? LY.lowCaptionY : c.pos === "hook" ? LY.hookY : LY.captionY;
  function caption(c, ms) { if (ms < c.t0 || ms > c.t1) return; if (c.id === "hook" && L.hook) return; const lines = L.captions[c.id]; if (!lines) return; const tin = clamp((ms - c.t0) / 320), tout = clamp((ms - (c.t1 - 220)) / 220), k = backOut(tin), a = clamp(tin * 2.5) * (1 - sm(tout));
    g.save(); g.globalAlpha = a; const S = L.captionSize || [76, 116]; lines.forEach((ln, i) => { let size = i === 0 ? S[0] : S[1]; const tk = TH.captionTrack || 0, w = width(ln, size, F.caption, 900, tk); if (w > 940) size *= 940 / w; const y = capY(c) + (i === 0 ? 0 : S[0] * .5 + S[1] * .62) + (1 - k) * 46; g.save(); g.translate(W / 2, y); g.rotate(TH.captionTilt); g.scale(.86 + .14 * k, .86 + .14 * k);
      text(ln, 5, 7, size, INK, { font: F.caption, align: "center", stroke: INK, sw: size * .24, track: tk }); text(ln, 0, 0, size, TH.captionFill[i ? 1 : 0], { font: F.caption, align: "center", stroke: INK, sw: size * .2, track: tk }); g.restore(); }); g.restore(); }

  // the hook: already complete on frame 0 (no entrance), so the first frame anyone sees carries the promise of this version
  function hook(ms) { const h = L.hook; if (!h) return; const until = h.until || 1900; if (ms > until) return; const a = 1 - sm(clamp((ms - (until - 240)) / 240)), cy = h.y || LY.hookY; g.save(); g.globalAlpha = a; g.translate(0, -(1 - a) * 30);
    if (TH.hookStyle === "card") {   /* white title card with an accent edge: kicker in mono, two display lines (ink, then accent), a sentence under them */
      const pw = h.w || 940, x0 = (W - pw) / 2, pad = 54, S = h.size || [86, 86], tk = TH.captionTrack || 0, fit = (t, s) => { const w = width(t, s, F.caption, 800, tk); return w > pw - pad * 2 ? s * (pw - pad * 2) / w : s; };
      const s1 = fit(h.lines[0], S[0]), s2 = fit(h.lines[1], S[1]), ph = 78 + 46 + s1 * 1.08 + s2 * 1.08 + (h.sub ? 86 : 30), y0 = cy - ph / 2;
      g.save(); g.shadowColor = "rgba(0,0,0,.4)"; g.shadowBlur = 34; g.shadowOffsetY = 10; g.fillStyle = "rgba(255,255,255,.97)"; g.fillRect(x0, y0, pw, ph); g.restore(); g.fillStyle = RED; g.fillRect(x0, y0, 16, ph);
      let y = y0 + 70; text(h.kicker, x0 + pad, y, 30, RED, { font: F.num, weight: 500, track: 3, maxW: pw - pad * 2 }); y += 46 + s1 * .5; text(h.lines[0], x0 + pad, y, s1, INK, { font: F.caption, weight: 800, track: tk }); y += s1 * .54 + s2 * .54; text(h.lines[1], x0 + pad, y, s2, RED, { font: F.caption, weight: 800, track: tk });
      if (h.sub) { y += s2 * .54 + 44; text(h.sub, x0 + pad, y, 34, INK, { font: F.body, weight: 400, italic: true, maxW: pw - pad * 2 }); }
    } else {   /* sticker: accent chip, two huge stroked lines, a dark strip with the proof */
      const S = h.size || [104, 132], fit = (t, s) => { const w = width(t, s, F.caption); return w > 880 ? s * 880 / w : s; }, s1 = fit(h.lines[0], S[0]), s2 = fit(h.lines[1], S[1]);
      let y = cy - (s1 + s2) * .6 - 46; { const kw = width(h.kicker, 40, F.body) + 64; g.save(); g.translate(W / 2, y); g.rotate(-.025); g.fillStyle = INK; rrect(-kw / 2 + 6, -34 + 8, kw, 68, 34); g.fill(); g.fillStyle = RED; rrect(-kw / 2, -34, kw, 68, 34); g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); text(h.kicker, 0, 2, 40, "#fff", { align: "center" }); g.restore(); }
      y += 46 + s1 * .62; [[h.lines[0], s1, TH.captionFill[0]], [h.lines[1], s2, TH.captionFill[1]]].forEach(([ln, sz, col], i) => { if (i) y += s1 * .5 + s2 * .62; g.save(); g.translate(W / 2, y); g.rotate(-.02); text(ln, 6, 8, sz, INK, { font: F.caption, align: "center", stroke: INK, sw: sz * .24 }); text(ln, 0, 0, sz, col, { font: F.caption, align: "center", stroke: INK, sw: sz * .2 }); g.restore(); });
      if (h.sub) { y += s2 * .62 + 52; const sw = Math.min(960, width(h.sub, 38, F.body, 700) + 60); g.fillStyle = "rgba(22,26,30,.88)"; rrect(W / 2 - sw / 2, y - 36, sw, 72, 36); g.fill(); text(h.sub, W / 2, y + 1, 38, "#fff", { weight: 700, align: "center", maxW: sw - 44 }); }
    }
    g.restore(); }

  function header(ms) { // progress strip: which of the five has been revealed
    const y = LY.headerY, hx = LY.headerX, hw = LY.headerW; g.save();
    if (hw > 0) { g.fillStyle = TH.headerBg; rrect(hx, y - 40, hw, 80, Math.min(40, TH.cardRadius + 6)); g.fill(); const tx = LY.headerTextX ?? hx + 26, tr = LY.headerTextR ?? hx + hw - 26, tw = L.header.title ? Math.min((tr - tx) * .62, width(L.header.title, 30, F.header || F.body, 900, TH.headerTrack || 0)) : 0; if (tw) text(L.header.title, tx, y - 1, 30, TH.headerFg, { font: F.header || F.body, weight: 900, maxW: (tr - tx) * .62, track: TH.headerTrack || 0 }); if (L.header.sub) text(L.header.sub, tx + tw + (tw ? 14 : 0), y, 25, TH.headerSub, { font: F.header || F.body, weight: 700, maxW: tr - tx - tw - 14, track: TH.headerTrack || 0 }); }
    VENUES.forEach((v, i) => { const on = ms >= v.t0, x = LY.dotsX + i * 70, pop = on ? backOut((ms - v.t0) / 300) : 0; g.beginPath(); g.arc(x, y, 26 + pop * 4, 0, 7); g.fillStyle = on ? RED : TH.dotOff; g.fill(); g.lineWidth = 4; g.strokeStyle = on ? INK : "rgba(255,255,255,.7)"; g.stroke(); text(String(v.n), x, y + 2, 30, on ? "#fff" : "rgba(255,255,255,.75)", { font: F.num, align: "center" }); }); g.restore(); }

  // channel marks: drawn on every frame they are switched on for ("from" = ms at which a mark fades in; default from the first frame)
  function logo(ms) { for (const o of LOGOS) { if (!o.img) continue; const fade = o.from ? sm(clamp((ms - o.from) / (o.fade || 300))) : 1; if (fade <= 0) continue; const h = o.h, w = h * (o.img.width / o.img.height || 1); g.save(); g.globalAlpha = (o.opacity ?? 1) * fade;
    if (o.shadow) { g.shadowColor = o.shadow; g.shadowBlur = o.shadowBlur ?? 6; g.shadowOffsetY = o.shadowY ?? 2; }
    g.drawImage(o.img, o.x, o.y, w, h); g.shadowColor = "transparent";
    if (o.label) { const b = o.label; text(b.text, o.x + w + (b.gap ?? 14), o.y + h / 2 + (b.dy || 0), b.size, b.color || "#fff", { font: b.font || F.body, weight: b.weight || 900, track: b.track || 0, stroke: b.stroke, sw: b.sw }); }
    g.restore(); } }

  function endCard(ms) { if (ms < END.t0 || ms > END.t1) return; const tout = clamp((ms - (END.t1 - 260)) / 260);
    VENUES.forEach((v, i) => { const t = (ms - END.t0 - 150 - i * 250) / 300; if (t <= 0) return; const rc = A.rect[v.id].map(proj), px = clamp((rc[2][0] + rc[3][0]) / 2, 60, W - 60), py = Math.max(Math.min(rc[2][1], rc[3][1]), (LY.pinMinY || 0) + 42); g.save(); g.globalAlpha = 1 - sm(tout); g.beginPath(); g.moveTo(px, py + 2); g.lineTo(px - 13, py - 20); g.lineTo(px + 13, py - 20); g.closePath(); g.fillStyle = INK; g.fill(); badge(v.n, px, py - 42, 32 * backOut(t)); g.restore(); });
    const tin = clamp((ms - END.t0 - 300) / 400), k = backOut(tin), CX = 44, CW = 872, CH = 470, CY = LY.endY + (1 - k) * 200; g.save(); g.globalAlpha = clamp(tin * 2) * (1 - sm(tout));
    panel(CX, CY, CW, CH); const ex = TH.cardEdge ? 10 : 0;
    VENUES.forEach((v, i) => { const y = CY + 56 + i * 74; badge(v.n, CX + 54 + ex, y, 26); const tw = width(v.tel, 31, F.num, TH.telWeight || 900); text(L.venues[v.id].short, CX + 96 + ex, y - 1, 33, INK, { font: F.native, maxW: CW - 96 - ex - 34 - tw - 22 }); text(v.tel, CX + CW - 34, y, 31, RED, { font: F.num, weight: TH.telWeight || 900, align: "right" }); if (i < 4) { g.fillStyle = TH.rule; g.fillRect(CX + 30 + ex, y + 36, CW - 60 - ex, 2); } });
    text(L.end.cta, CX + CW / 2, CY + CH - 34, 34, INK, { align: "center", maxW: CW - 80, italic: !!TH.ctaItalic, weight: TH.ctaItalic ? 400 : 900 });
    g.restore();
    g.save(); g.globalAlpha = clamp((ms - END.t0 - 600) / 400) * (1 - sm(tout)); L.end.credits.forEach((ln, i) => text(ln, W / 2, LY.creditsY + i * 32, 22, "#fff", { font: F.native, weight: 700, align: "center", stroke: "#161a2e", sw: 6, maxW: 900 })); g.restore(); }

  function draw(ms) { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); if (!L) return; header(ms); for (const v of VENUES) card(v, ms); endCard(ms); for (const c of CAPTIONS) caption(c, ms); hook(ms); logo(ms); }
  return { draw, ready };
}
