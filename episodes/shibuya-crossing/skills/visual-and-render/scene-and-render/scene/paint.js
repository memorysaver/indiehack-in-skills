// Copyright (c) 2026 indiehack in
// SPDX-License-Identifier: MIT

// Everything drawn on canvas: the ground plan, hero facades, signs, made-up screen ads, vehicle liveries.
// Text is set in code with real fonts. Ads and rooftop boards are made-up brands; only the five featured venues,
// building names and station signs carry real names (plain type, no logos).
export const JP = '"Noto Sans CJK JP", "Noto Sans CJK TC", sans-serif', DISP = '"Dela Gothic One", "Noto Sans CJK JP", sans-serif';
const HAN = /\p{Script=Han}/u; export const fontFor = (t, f) => (f === DISP && HAN.test(t) ? JP : f);
export const SIGN_WORDS = ["カラオケ", "居酒屋", "薬", "ラーメン", "焼肉", "寿司", "カフェ", "古着", "靴", "ゲーム", "メガネ", "喫茶", "BAR", "まんが", "ネイル", "美容室", "整体", "買取", "質", "占い", "たこ焼", "そば", "カレー", "牛丼", "餃子", "楽器", "レコード", "本", "電器", "100円"];

// crossings: walking centre-lines between kerbs (OSM footway=crossing ways, in the scene frame); widths are photo-based estimates
export const CROSS = {
  diag: { a: [3, 21], b: [5, -11], w: 7.5 },
  W: { a: [-24, -10], b: [-10, -21], w: 7 },
  S: { a: [-21, 3], b: [-6, 20.5], w: 7 },
  E: { a: [11, 25], b: [23, 13.5], w: 7 },
  N: { a: [15, -7], b: [24, 5], w: 7 },
};
// an arm of the junction, derived from its crossing: r points away from the centre, left is the kerb side of traffic heading in (Japan drives on the left)
export function arm(k) { const c = CROSS[k], mx = (c.a[0] + c.b[0]) / 2, mz = (c.a[1] + c.b[1]) / 2, L = Math.hypot(c.b[0] - c.a[0], c.b[1] - c.a[1]), ux = (c.b[0] - c.a[0]) / L, uz = (c.b[1] - c.a[1]) / L;
  let rx = -uz, rz = ux; if (rx * (mx - 2) + rz * (mz - 4) < 0) { rx = -rx; rz = -rz; } const lx = -rz, lz = rx;
  return { mid: [mx, mz], half: L / 2, r: [rx, rz], left: [lx, lz], stop: c.w / 2 + 2.4, w: c.w }; }
// where a queued vehicle sits: lane 0 is the kerb lane; back = metres from the stop line to its nose
export function slot(k, lane, back, len) { const A = arm(k), lanes = k === "S" ? 3 : 2, t = A.half * (1 - (lane + .5) / lanes) * .96 + .2, d = A.stop + .8 + back + len / 2;
  return { x: A.mid[0] + A.r[0] * d + A.left[0] * t, z: A.mid[1] + A.r[1] * d + A.left[1] * t, hx: -A.r[0], hz: -A.r[1] }; }

export function paintGround(g, px, metres) {
  const s = px / metres; let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  g.fillStyle = "#4a505f"; g.fillRect(0, 0, px, px);
  for (let i = 0; i < 26000; i++) { g.fillStyle = rnd() > .5 ? "rgba(255,255,255,.045)" : "rgba(10,12,30,.07)"; const x = 8 + rnd() * (px - 16), y = 8 + rnd() * (px - 16); g.fillRect(x, y, 2 + rnd() * 7, 2 + rnd() * 7); }
  g.setTransform(s, 0, 0, s, px / 2, px / 2);
  const WHITE = "#f1eee6";
  // worn patches and manholes
  for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(${rnd() > .5 ? "20,22,40" : "255,255,255"},.05)`; g.save(); g.translate(-60 + rnd() * 120, -60 + rnd() * 120); g.rotate(rnd() * 3); g.fillRect(0, 0, 3 + rnd() * 9, 2 + rnd() * 5); g.restore(); }
  for (const [x, z] of [[-3, 2], [9, 6], [-12, -4], [14, 16], [-30, -26], [-14, 12], [33, -16], [0, -6], [-22, 22], [38, 30]]) { g.fillStyle = "#3a3f4c"; g.beginPath(); g.arc(x, z, .42, 0, 7); g.fill(); g.strokeStyle = "#5d6373"; g.lineWidth = .08; g.stroke(); }
  // arms: centre line, lane dashes, stop line on the incoming half
  for (const k of ["W", "S", "E", "N"]) { const A = arm(k), ang = Math.atan2(A.r[1], A.r[0]), lanes = k === "S" ? 3 : 2;
    g.save(); g.translate(A.mid[0], A.mid[1]); g.rotate(ang);   /* +x = away from the centre, +y = (r rotated 90) */
    const ly = A.left[0] * -A.r[1] + A.left[1] * A.r[0] > 0 ? 1 : -1;   /* which canvas side the incoming half is on */
    g.fillStyle = WHITE; g.fillRect(A.stop, ly > 0 ? .2 : -(A.half - .5), .45, A.half - .7);                                  // stop line
    g.fillStyle = k === "S" ? WHITE : "#e9b93a"; g.fillRect(A.stop - .2, -.08, 86, .16);                                        // centre line
    g.fillStyle = WHITE; for (const sgn of [1, -1]) for (let l = 1; l < lanes; l++) for (let d = A.stop + 1.5; d < 84; d += 9) g.fillRect(d, sgn * (A.half * l / lanes) - .07, 4.5, .14);
    for (const sgn of [1, -1]) { g.fillStyle = "rgba(241,238,230,.9)"; g.fillRect(A.w / 2 + .8, sgn * (A.half - .55) - .07, 86, .14); }   // edge lines
    // straight-ahead arrows on the incoming lanes
    for (let l = 0; l < lanes; l++) { const y = ly * A.half * (l + .5) / lanes, x = A.stop + 9; g.fillStyle = "rgba(241,238,230,.92)"; g.fillRect(x, y - .09, 3.2, .18); g.beginPath(); g.moveTo(x - 1.5, y); g.lineTo(x + .2, y - .5); g.lineTo(x + .2, y + .5); g.fill(); }
    g.restore(); }
  // bus-bay box and hatching on the station apron (orange), as in the March 2026 photos
  { const A = arm("S"), ang = Math.atan2(A.r[1], A.r[0]); g.save(); g.translate(A.mid[0], A.mid[1]); g.rotate(ang); g.strokeStyle = "#e9a13a"; g.lineWidth = .16; g.strokeRect(20, -9.5, 13, 3.4); g.strokeRect(35, -9.5, 13, 3.4); g.beginPath(); for (let d = 0; d < 13; d += 2.2) { g.moveTo(20 + d, -9.5); g.lineTo(20 + d + 2, -6.1); } g.stroke(); g.restore(); }
  // zebra crossings: bars lie along the traffic direction, stacked along the walking line; painted on this one plane
  for (const k in CROSS) { const c = CROSS[k], L = Math.hypot(c.b[0] - c.a[0], c.b[1] - c.a[1]); g.save(); g.translate(c.a[0], c.a[1]); g.rotate(Math.atan2(c.b[1] - c.a[1], c.b[0] - c.a[0])); g.fillStyle = WHITE;
    for (let d = -1.8; d < L + 1.6; d += .9) g.fillRect(d, -c.w / 2, .45, c.w);
    g.restore(); }
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = "#4a505f"; g.fillRect(0, 0, px, 6); g.fillRect(0, px - 6, px, 6); g.fillRect(0, 0, 6, px); g.fillRect(px - 6, 0, 6, px);   // plain rim: the texture clamps outside
}

// ---------- made-up ads for the screens (typography in code; optional cut-outs) ----------
// On this film the six boards used simcraft's sample cut-outs
// (templates/cutouts/{cat,onigiri,sneaker,can,nigiri,mecha}.png;
// MIT Licence, Copyright (c) 2026 Simran Sachdeva). Those files are
// not in this repo. Place your own PNGs at the same paths; missing
// files are skipped (typography still draws).

const loadImg = (src) => new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
export async function paintAds() {
  const names = ["cat", "onigiri", "sneaker", "can", "nigiri", "mecha"], img = {}; await Promise.all(names.map(async (n) => { img[n] = await loadImg(`./cutouts/${n}.png`); }));
  const fit = (g, im, x, y, w, h) => { if (!im) return; const k = Math.min(w / im.width, h / im.height); g.drawImage(im, x + (w - im.width * k) / 2, y + (h - im.height * k) / 2, im.width * k, im.height * k); };
  const T = (g, t, x, y, size, c, font = DISP, align = "left", stroke) => { g.font = `900 ${size}px ${fontFor(t, font)}`; g.textAlign = align; g.textBaseline = "middle"; if (stroke) { g.lineWidth = size * .16; g.strokeStyle = stroke; g.lineJoin = "round"; g.strokeText(t, x, y); } g.fillStyle = c; g.fillText(t, x, y); };
  const mk = (bg, c2, im, big, small, ink = "#1b2440", fg = "#fff") => (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = c2; g.beginPath(); g.arc(w * .74, h * .52, h * .46, 0, 7); g.fill(); g.fillRect(0, h * .84, w, h * .16);
    fit(g, img[im], w * .5, h * .06, w * .5, h * .88); const fs = Math.min(h * .3, w * .46 / Math.max(2.6, big.length * .98)); T(g, big, w * .05, h * .38, fs, fg, DISP, "left", ink); T(g, small, w * .05, h * .38 + fs * .95, fs * .36, ink, JP); };
  return [
    mk("#ffc531", "#fff3c4", "cat", "ねこペイ", "NEKO PAY  にゃんと還元", "#1b2440", "#fff"),
    mk("#e8432a", "#ff8a6b", "onigiri", "塩むすび", "SHIO MUSUBI  新発売", "#5a1408", "#fff"),
    mk("#1f3a93", "#4f7de0", "sneaker", "KUMO RUN", "雲の上を走れ。", "#0b1640", "#ffe36b"),
    mk("#19b5a5", "#b8f1e6", "can", "メロン炭酸", "SHUWA!  新登場", "#0b4d45", "#fff"),
    mk("#f6efe2", "#ffc9b0", "nigiri", "寿司ロボ", "SUSHI BOT  渋谷に上陸", "#1b2440", "#e8432a"),
    mk("#7b4bd6", "#b89bf0", "mecha", "月面旅行", "TOKYO ⇄ MOON  就航", "#2a1260", "#fff"),
  ];
}

// ---------- hero facades ----------
export function heroPainters({ C }) {
  // drawing in metres from the bottom-left of the wall
  const kit = (g0, wm, hm, ppm, gt) => { const X = (x) => x * ppm, Y = (y) => (hm - y) * ppm; let g = g0; const tg = gt || g0;
    const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(X(x), Y(y + h), w * ppm, h * ppm); };
    const T = (t, x, y, size, c, o = {}) => { const g = tg; g.font = `${o.weight || 900} ${size * ppm}px ${fontFor(t, o.font || JP)}`; g.textAlign = o.align || "center"; g.textBaseline = "middle"; if (o.spacing) { try { g.letterSpacing = `${o.spacing * ppm}px`; } catch (e) {} } g.fillStyle = c; if (o.maxW) g.fillText(t, X(x), Y(y), o.maxW * ppm); else g.fillText(t, X(x), Y(y)); try { g.letterSpacing = "0px"; } catch (e) {} };
    const VT = (t, x, y, size, c, o = {}) => [...t].forEach((ch, i) => T(ch, x, y - i * size * 1.06, size, c, o));   /* tategaki, y = centre of the first glyph */
    const grid = (x, y, w, h, dx, dy, c, lw = .12) => { for (let i = x; i <= x + w + .01; i += dx) R(i - lw / 2, y, lw, h, c); for (let j = y; j <= y + h + .01; j += dy) R(x, j - lw / 2, w, lw, c); };
    const shop = (x, w, c, word, light) => { R(x, 0, w, 4.1, "#3a3f55"); R(x + .15, 2.95, w - .3, 1.0, c); T(word, x + w / 2, 3.45, .62, light ? "#1b2440" : "#f4f1ea", { maxW: w - .5 }); R(x + .3, .15, w - .6, 2.6, "#f3e3b8"); R(x + .45, .15, (w - .9) * .45, 2.45, "#22304d"); R(x + .45 + (w - .9) * .55, .9, (w - .9) * .45, 1.7, "rgba(34,48,77,.6)"); };
    const C_ = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(X(x), Y(y), r * ppm, 0, 7); g.fill(); };
    return { R, T, VT, grid, shop, C_, X, Y }; };
  const GL = "#22304d", GL2 = "#35507a", WARM = "#f3d99a";
  const people = (k, x0, x1, y, n, seed = 1) => { let s = seed * 97 + 3; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < n; i++) { const x = x0 + (x1 - x0) * (i + .2 + rnd() * .6) / n; k.C_(x, y + 1.02, .2, "#2a2230"); k.R(x - .26, y, .52, .86, "#2a2230"); } };
  return {
    qfrontSouth(g, wm, hm, ppm, gt) { const k = kit(g, wm, hm, ppm, gt);
      k.R(0, 0, wm, hm, "#8ea6c4"); k.grid(0, 17.6, wm, 24, 1.62, 3.9, "#6f86a6", .1);
      k.R(.7, 17.6, wm - 1.4, 23.8, "#31446b"); for (let y = 18.2; y < 41.2; y += .9) k.R(.7, y, wm - 1.4, .12, "#465d8a");           // LED strips behind the glass
      k.R(0, 41.5, wm, 4.4, "#c9ccd6"); k.R(0, 41.4, wm, .22, "#6f7890"); k.T("QFRONT", wm / 2, 43.6, 1.9, "#1b2440", { font: DISP, spacing: .5 });
      k.R(0, 13.6, wm, 4, GL); k.R(0, 16.6, wm, 1, GL2); k.T("SHARE LOUNGE", wm / 2, 15, 1.05, "#f4f1ea", { spacing: .22 });
      k.R(0, 9.4, wm, 4.2, "#2b3b5e"); g.strokeStyle = "#dfe3ea"; g.lineWidth = .16 * ppm; for (let x = 0; x < wm; x += 4.25) { g.beginPath(); g.moveTo(k.X(x), k.Y(9.4)); g.lineTo(k.X(x + 4.25), k.Y(13.6)); g.moveTo(k.X(x + 4.25), k.Y(9.4)); g.lineTo(k.X(x), k.Y(13.6)); g.stroke(); }
      // 2F: the Starbucks window band (100 seats over the crossing): lettering on the fascia, seats behind the glass
      k.R(0, 4.6, wm, 4.8, "#5b4636"); k.R(.4, 6.1, wm - .8, 3, WARM); for (let x = 1.2; x < wm - .6; x += 1.9) { k.R(x - .05, 8, .1, 1.1, "#3d2f26"); k.C_(x, 7.95, .24, "#ffb23f"); }
      people(k, .8, wm - 4, 6.1, 13, 3); k.R(.4, 6.1, wm - .8, .4, "#3d2f26");
      k.R(0, 4.6, wm, 1.5, "#1f3b33"); k.R(0, 9.2, wm, .3, "#e9e4d6"); k.T("STARBUCKS", wm / 2 - 1.9, 5.36, .98, "#ffffff", { spacing: .42, weight: 900 }); k.T("2F", wm - 5.2, 5.36, .7, "#ffd23f", { weight: 900 });
      // 1F: SHIBUYA TSUTAYA entrance
      k.R(0, 0, wm, 4.6, "#2a2f42"); k.R(.5, .15, wm - 5, 3.2, "#ef5a8a"); k.R(.8, .4, wm - 5.6, 2.7, "#ffd3e0"); people(k, 1.2, wm - 5.4, .2, 5, 9); k.R(0, 3.55, wm, 1.05, "#1b2440"); k.T("SHIBUYA TSUTAYA", wm / 2 - 1.6, 4.07, .62, "#f4f1ea", { spacing: .12 });
      k.R(wm - 3.6, 0, 3.6, 9.4, "#1f3a93"); k.R(wm - 3.3, .2, 3, 3.1, GL); k.VT("TSUTAYA", wm - 1.8, 8.6, .78, "#ffd23f", { font: DISP });
    },
    qfrontEast(g, wm, hm, ppm, gt) { const k = kit(g, wm, hm, ppm, gt);
      k.R(0, 0, wm, hm, "#7f98b8"); k.grid(0, 9.4, wm, 32, 1.62, 3.9, "#637a9c", .1); k.R(0, 41.5, wm, 4.4, "#c9ccd6"); k.R(0, 41.4, wm, .22, "#6f7890");
      k.R(wm - 4.4, 13.5, 3, 26, "#e8432a"); k.VT("毎日がフェス", wm - 2.9, 37.4, 1.9, "#fff", { font: DISP }); k.R(wm - 4.4, 13.5, 3, 3.2, "#ffc531"); k.T("SHIBU FES", wm - 2.9, 15.1, .5, "#1b2440");
      k.R(0, 4.6, wm, 4.8, "#5b4636"); k.R(.4, 5, wm - .8, 4, WARM); for (let x = 1.2; x < wm - .6; x += 1.9) { k.R(x - .05, 7.6, .1, 1.4, "#3d2f26"); k.C_(x, 7.5, .26, "#ffb23f"); } people(k, .8, wm - .8, 5, 14, 5); k.R(0, 4.6, wm, .34, "#e9e4d6"); k.R(0, 9.2, wm, .3, "#e9e4d6");
      k.R(0, 0, wm, 4.6, "#2a2f42"); for (let x = .6; x < wm - 3; x += 4.6) { k.R(x, .15, 4, 3.2, GL); k.R(x, 2.4, 4, .95, GL2); } k.R(0, 3.55, wm, 1.05, "#1b2440"); k.T("BOOKS · CAFE · LOUNGE", wm / 2, 4.07, .56, "#f4f1ea", { spacing: .1 });
    },
    qfrontWest(g, wm, hm, ppm, gt) { const k = kit(g, wm, hm, ppm, gt); k.R(0, 0, wm, hm, "#8b9db8"); k.grid(0, 4.6, wm, 37, 2.1, 3.9, "#6a7f9f", .12); k.R(0, 41.5, wm, 4.4, "#c9ccd6");
      for (let y = 6; y < 40; y += 3.9) for (let x = .5; x < wm - 1; x += 4.2) k.R(x, y, 3.2, 2, GL);
      ["カフェ", "ゲーム", "古着", "靴", "まんが"].forEach((w, i) => k.shop(i * wm / 5, wm / 5, ["#e8432a", "#ffc531", "#2f7d55", "#3a7bd5", "#e77fa3"][i], w, i === 1)); },
    // NW block, Dogenzaka side: [pharmacy][Nishimura fruit parlour][narrow][red][bookshop + screens]
    nwSouth(g, wm, hm, ppm, gt) { const k = kit(g, wm, hm, ppm, gt), xs = [0, 5.2, 15.4, 18, 20.8, wm];
      // a) yellow drugstore
      k.R(0, 0, 5.2, hm, "#f2c230"); for (let y = 5.2; y < 20; y += 3.6) { k.R(.5, y, 4.2, 2.1, GL); k.R(.5, y + 1.5, 4.2, .6, GL2); } k.R(0, 20.4, 5.2, 3.7, "#e8432a"); k.T("くすり", 2.6, 22.2, 1.5, "#fff", { font: DISP }); k.shop(0, 5.2, "#e8432a", "薬", false);
      // b) 渋谷西村: cream with green bands, the parlour on 2F, fruit shop on 1F
      const x0 = 5.2, w = 10.2; k.R(x0, 0, w, hm, "#f1ead6");
      for (const y of [4.1, 8.3, 12.3, 16.3]) k.R(x0, y, w, .75, "#2f7d55");
      for (const y of [9.4, 13.4]) { k.R(x0 + .5, y, w - 1, 2.4, GL); k.R(x0 + .5, y + 1.7, w - 1, .7, GL2); for (let x = x0 + 2.5; x < x0 + w - 1; x += 2.3) k.R(x, y, .14, 2.4, "#f1ead6"); }
      k.R(x0 + .5, 5.2, w - 1, 2.8, WARM); people(k, x0 + .9, x0 + w - .9, 5.2, 8, 11); for (let x = x0 + 2.5; x < x0 + w - 1; x += 2.3) k.R(x, 5.2, .14, 2.8, "#f1ead6"); k.T("FRUITS PARLOUR  2F", x0 + w / 2, 4.47, .46, "#f1ead6", { spacing: .08 });
      k.R(x0, 17.05, w, 7.05, "#2f7d55"); k.R(x0 + .35, 17.4, w - .7, 6.35, "#f6efe2"); k.T("渋谷西村", x0 + w / 2 + .7, 21.6, 1.95, "#1f5c3d", { font: DISP }); k.T("フルーツパーラー", x0 + w / 2, 18.75, 1.02, "#e8432a", { maxW: w - 1.4 });
      k.C_(x0 + 1.55, 21.6, .82, "#8fca5c"); k.C_(x0 + 1.55, 21.6, .56, "#c9e88f"); k.R(x0 + 1.47, 22.3, .16, .5, "#1f5c3d");
      k.R(x0, 0, w, 4.1, "#f6efe2"); k.R(x0 + .3, .15, w - .6, 3.0, "#35523f"); for (let r = 0; r < 3; r++) for (let i = 0; i < 13; i++) k.C_(x0 + .9 + i * .72, .55 + r * .82, .27, ["#ff9a2e", "#e8432a", "#8fca5c", "#ffd23f", "#f06a8a"][(i + r * 2) % 5]); k.R(x0 + w - 2.2, .15, 1.6, 2.9, GL);
      k.R(x0, 3.25, w, .85, "#2f7d55"); k.T("渋谷西村 フルーツ", x0 + w / 2, 3.67, .52, "#f6efe2");
      // c) narrow white building with a vertical monja sign
      k.R(15.4, 0, 2.6, hm, "#e9e6df"); k.R(15.75, 6, 1.9, 13.5, "#ffffff"); k.R(15.75, 6, 1.9, .2, "#1b2440"); k.R(15.75, 19.3, 1.9, .2, "#1b2440"); k.VT("もんじゃ", 16.7, 17.2, 1.5, "#1b2440", { font: DISP }); k.shop(15.4, 2.6, "#1b2440", "酒", false); for (let y = 20.6; y < 23.5; y += 1.6) k.R(15.8, y, 1.8, .9, GL);
      // d) red building
      k.R(18, 0, 2.8, hm, "#d93a2b"); k.VT("クスリ", 19.4, 17.5, 1.9, "#fff", { font: DISP }); for (const y of [20.2, 6]) k.R(18.4, y, 2, 1.6, "#ffd23f"); k.shop(18, 2.8, "#ffc531", "薬", true);
      // e) bookshop block with the big screen (the screens themselves are separate self-lit panels)
      k.R(20.8, 0, wm - 20.8, hm, "#3a3f55"); k.grid(20.8, 4.4, wm - 20.8, 19.7, 2.6, 3.3, "#4a5070", .1); k.R(20.8, 20.6, wm - 20.8, 3.5, "#e8432a"); k.T("SHIBUYA VISION", (20.8 + wm) / 2, 22.3, 1.1, "#fff", { font: DISP, maxW: wm - 22 });
      k.R(20.8, 0, wm - 20.8, 4.4, "#2a2f42"); k.R(21.2, .15, wm - 21.6, 2.5, WARM); for (let x = 21.5; x < wm - .8; x += .55) k.R(x, .3, .4, 1.9 - ((x * 7) % 1) * .6, ["#e8432a", "#3a7bd5", "#2f7d55", "#ffc531", "#f4f1ea"][Math.floor(x * 3) % 5]);
      k.R(20.8, 2.85, wm - 20.8, 1.5, "#f4f1ea"); k.T("大盛堂書店", (20.8 + wm) / 2, 3.6, 1.05, "#1f3a93", { font: DISP });
      for (const x of xs.slice(1, -1)) k.R(x - .09, 0, .18, hm, "#2a2f42");
    },
    nwTip(g, wm, hm, ppm, gt) { const k = kit(g, wm, hm, ppm, gt); k.R(0, 0, wm, hm, "#3a3f55"); k.grid(0, 4.4, wm, 19.7, 1.9, 3.3, "#4a5070", .1); for (let y = 5; y < 20; y += 3.3) k.R(.5, y, wm - 1, 2, GL);
      k.R(wm / 2 - 1, 5.2, 2, 14, "#f4f1ea"); k.VT("本BOOKS", wm / 2, 17.6, 1.4, "#1f3a93", { font: DISP }); k.R(0, 20.6, wm, 3.5, "#e8432a"); k.R(0, 0, wm, 4.4, "#2a2f42"); k.R(.4, .15, wm - .8, 2.6, GL); k.R(0, 2.85, wm, 1.5, "#f4f1ea"); k.T("大盛堂書店", wm / 2, 3.6, .95, "#1f3a93", { font: DISP, maxW: wm - .6 }); },
    nwEast(g, wm, hm, ppm, gt) { const k = kit(g, wm, hm, ppm, gt), cols = ["#3a3f55", "#d9d6cf", "#e77fa3", "#c4c7d2", "#f2c230", "#bcc6cc"], n = 6, w = wm / n;
      for (let i = 0; i < n; i++) { k.R(i * w, 0, w, hm, cols[i]); for (let y = 5.2; y < hm - 2.5; y += 3.5) { k.R(i * w + .5, y, w - 1, 2.1, GL); k.R(i * w + .5, y + 1.5, w - 1, .6, GL2); } k.shop(i * w, w, ["#e8432a", "#2f7d55", "#1b2440", "#ffc531", "#3a7bd5", "#e8432a"][i], ["カラオケ", "ラーメン", "靴", "たこ焼", "古着", "寿司"][i], i === 3); k.R(i * w - .08, 0, .16, hm, "#2a2f42"); }
      k.R(w * 2 + .6, 6, 1.6, 12, "#fff"); k.VT("カラオケ", w * 2 + 1.4, 16.4, 1.3, "#e8432a", { font: DISP }); },
    // 渋谷駅前ビル, the faces at the crossing: stacked floor signs (9F..1F)
    ekimaeEast(g, wm, hm, ppm, gt) { ekimae(g, wm, hm, ppm, 0, gt); }, ekimaeNorth(g, wm, hm, ppm, gt) { ekimae(g, wm, hm, ppm, 1, gt); },
    ekimaeSouth(g, wm, hm, ppm, gt) { const k = kit(g, wm, hm, ppm, gt); k.R(0, 0, wm, hm, "#b9bfce"); for (let y = 5; y < hm - 2; y += 3.9) { k.R(0, y, wm, 2.3, GL); k.R(0, y + 1.6, wm, .7, GL2); for (let x = 0; x < wm; x += 3.4) k.R(x, y, .2, 2.3, "#b9bfce"); }
      k.R(0, hm - 1.4, wm, 1.4, "#8d93a6"); k.R(2, 9, 4.4, 22, "#1f3a93"); k.VT("毎日ポイント5倍", 4.2, 29.2, 2.1, "#ffd23f", { font: DISP }); k.R(wm - 7.5, 5, 6, 8, "#ffc531"); k.T("薬", wm - 4.5, 9.2, 4.2, "#e8432a", { font: DISP });
      ["薬", "カフェ", "靴", "たこ焼", "100円", "メガネ", "寿司"].forEach((w, i) => k.shop(i * wm / 7, wm / 7, ["#ffc531", "#2f7d55", "#1b2440", "#e8432a", "#3a7bd5", "#e77fa3", "#1b2440"][i], w, i === 0)); },
    magnetWest(g, wm, hm, ppm, gt) { const k = kit(g, wm, hm, ppm, gt); k.R(0, 0, wm, hm, "#eceae4"); k.grid(0, 0, wm, hm, 2.8, 4.88, "#c9c6bd", .1);
      k.R(.6, 17.2, wm - 1.2, 13.4, "#ff7fa8"); k.C_(wm * .32, 24, 3.4, "#ffd23f"); k.C_(wm * .32, 24, 2.2, "#fff3c4"); k.T("SALE", wm * .66, 26.2, 2.3, "#fff", { font: DISP }); k.T("70", wm * .66, 22.4, 3.6, "#1b2440", { font: DISP }); k.T("%OFF", wm * .66, 19.2, 1.2, "#1b2440", { font: DISP });
      k.R(0, 31.2, wm, 3, "#1b2440"); k.T("MAGNET", wm / 2, 33.05, 1.25, "#fff", { font: DISP, spacing: .3 }); k.T("by SHIBUYA109", wm / 2, 31.85, .62, "#ffd23f");
      k.R(0, 4.9, wm, 4.4, GL); k.R(0, 8.2, wm, 1.1, GL2); for (let x = 0; x < wm; x += 2.8) k.R(x - .08, 4.9, .16, 4.4, "#eceae4");
      k.R(0, 0, wm, 4.9, "#2a2f42"); k.R(.5, .15, wm - 1, 3.3, WARM); people(k, 1, wm - 1, .2, 6, 21); k.R(0, 3.7, wm, 1.2, "#e8432a"); k.T("MAGNET by SHIBUYA109", wm / 2, 4.3, .6, "#fff", { maxW: wm - .8 }); },
    magnetSouth(g, wm, hm, ppm, gt) { const k = kit(g, wm, hm, ppm, gt); k.R(0, 0, wm, hm, "#e4e2dc"); k.grid(0, 0, wm, hm, 2.6, 4.88, "#c4c1b8", .1);
      for (let y = 10; y < 30; y += 4.88) for (let x = 1; x < wm - 6; x += 2.6) k.R(x, y, 1.4, 3.2, GL); k.R(wm - 5.6, 9.8, 4.6, 20, "#19b5a5"); k.VT("渋谷で会おう", wm - 3.3, 28, 2.3, "#fff", { font: DISP });
      k.R(0, 31.2, wm, 3, "#1b2440"); k.R(0, 4.9, wm, 4.4, GL); k.R(0, 8.2, wm, 1.1, GL2); ["カフェ", "靴", "古着"].forEach((w, i) => k.shop(i * wm / 3, wm / 3, ["#2f7d55", "#1b2440", "#e77fa3"][i], w, false)); },
    magnetNorth(g, wm, hm, ppm, gt) { const k = kit(g, wm, hm, ppm, gt); k.R(0, 0, wm, hm, "#e4e2dc"); k.grid(0, 0, wm, hm, 3.9, 4.88, "#c4c1b8", .12);
      for (let y = 10; y < 30; y += 4.88) for (let x = 1.2; x < wm - 2; x += 3.9) k.R(x, y, 1.5, 3.3, GL); k.R(0, 31.2, wm, 3, "#1b2440"); k.R(0, 4.9, wm, 4.4, GL); k.R(0, 8.2, wm, 1.1, GL2); for (let x = 0; x < wm; x += 3.9) k.R(x - .08, 4.9, .16, 4.4, "#e4e2dc");
      k.R(12, 12, 9, 15, "#ffc531"); k.T("NEW", 16.5, 23.5, 2.6, "#e8432a", { font: DISP }); k.T("OPEN", 16.5, 19.6, 2.4, "#1b2440", { font: DISP }); k.T("7F", 16.5, 15, 2.2, "#1b2440", { font: DISP });
      const ws = ["カフェ", "メガネ", "靴", "古着", "カレー", "楽器", "本", "ゲーム", "寿司", "買取"]; ws.forEach((w, i) => k.shop(i * wm / ws.length, wm / ws.length, ["#2f7d55", "#1b2440", "#e8432a", "#e77fa3", "#ffc531", "#3a7bd5", "#f4f1ea", "#7b4bd6", "#1b2440", "#e8432a"][i], w, i === 4 || i === 6)); },
    cyl109(g, w, h) { g.fillStyle = "#c9ccd6"; g.fillRect(0, 0, w, h); g.strokeStyle = "#9da3b5"; g.lineWidth = 3; for (let x = 0; x <= w; x += w / 24) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y <= h; y += h / 16) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
      for (let i = 0; i < 3; i++) { const x = (i + .5) * w / 3; g.fillStyle = "#e8432a"; g.font = `900 ${h * .1}px ${DISP}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("109", x, h * .1); g.fillStyle = "#1b2440"; g.font = `900 ${h * .03}px ${JP}`; g.fillText("SHIBUYA", x, h * .175);
        g.fillStyle = "#1b2440"; g.fillRect(x - w * .1, h * .3, w * .2, h * .3); g.fillStyle = ["#ffc531", "#19b5a5", "#e77fa3"][i]; g.fillRect(x - w * .09, h * .31, w * .18, h * .28); g.fillStyle = "#fff"; g.font = `900 ${h * .06}px ${JP}`; g.fillText(["冬", "新", "祭"][i], x, h * .45); } },
    roofBoards() { const mk = (bg, fg, a, b, acc) => (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = acc; g.fillRect(0, h * .72, w, h * .28); g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `900 ${Math.min(h * .4, w / (a.length * 1.05))}px ${fontFor(a, DISP)}`; g.fillText(a, w / 2, h * .38); g.fillStyle = bg; g.font = `900 ${Math.min(h * .17, w / (b.length * .7))}px ${JP}`; g.fillText(b, w / 2, h * .86); };
      return [mk("#19b5a5", "#fff", "のど飴", "スースー 100年", "#fff"), mk("#e77fa3", "#fff", "湿布", "肩こりに、ぺたっ。", "#fff"), mk("#2f7d55", "#fff", "ペタリン", "はるだけ温感", "#ffd23f"), mk("#1f3a93", "#ffd23f", "KUMO", "CLOUD CARD", "#fff"),
        (g, w, h) => { g.fillStyle = "#f4f1ea"; g.fillRect(0, 0, w, h); g.fillStyle = "#1f3a93"; g.beginPath(); g.arc(w / 2, h * .42, h * .3, 0, 7); g.fill(); g.fillStyle = "#e8432a"; g.beginPath(); g.arc(w / 2 + h * .12, h * .36, h * .1, 0, 7); g.fill(); g.fillStyle = "#fff"; g.font = `900 ${h * .22}px ${DISP}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("MC", w / 2 - h * .03, h * .45); g.fillStyle = "#1b2440"; g.font = `900 ${h * .12}px ${JP}`; g.fillText("MARU CARD", w / 2, h * .86); }]; },
    banner(g, w, h) { g.fillStyle = "#e8432a"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `900 ${w * .52}px ${JP}`; [..."歌うなら、ねこカラ"].forEach((ch, i) => g.fillText(ch, w / 2, h * .08 + i * w * .6)); g.fillStyle = "#ffd23f"; g.fillRect(0, h * .9, w, h * .1); g.fillStyle = "#1b2440"; g.font = `900 ${w * .17}px ${JP}`; g.fillText("NEKO KARA", w / 2, h * .95); },
    mag8Sign(g, w, h) { g.fillStyle = "#1b2440"; g.fillRect(0, 0, w, h); g.fillStyle = "#ffd23f"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `900 ${h * .56}px ${DISP}`; g.fillText("MAG8", w * .3, h * .5); g.fillStyle = "#fff"; g.font = `700 ${h * .2}px ${JP}`; g.fillText("ROOFTOP", w * .76, h * .34); g.fillText("LOUNGE", w * .76, h * .66); },
    stationSign(g, w, h, label) { g.fillStyle = "#f4f1ea"; g.fillRect(0, 0, w, h); g.fillStyle = "#1b2440"; g.fillRect(0, 0, w, 8); g.textAlign = "center"; g.textBaseline = "middle"; g.font = `900 ${h * .5}px ${JP}`; g.fillText(label, w / 2 + 30, h * .56); [["#f29b2c", 26], ["#8f76d6", 62], ["#2f7d55", 98]].forEach(([c, x]) => { g.fillStyle = c; g.beginPath(); g.arc(x, h * .55, 15, 0, 7); g.fill(); }); },
    gateSign(g, w, h) { g.fillStyle = "#e8432a"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.fillRect(0, 0, w, 10); g.fillRect(0, h - 10, w, 10); g.textAlign = "center"; g.textBaseline = "middle"; g.font = `900 ${h * .6}px ${JP}`; g.fillText("渋谷センター街", w / 2, h * .52); },
    ticker(g, w, h) { g.fillStyle = "#11131c"; g.fillRect(0, 0, w, h); g.fillStyle = "#ffb23f"; g.textAlign = "left"; g.textBaseline = "middle"; g.font = `400 ${h * .74}px "DotGothic16", ${JP}`; g.fillText("本日の渋谷 晴れ 17℃ ◆ スクランブル交差点は歩行者青信号 ◆ ハチ公前で待ち合わせ ◆ 足もとに気をつけて ◆", 12, h * .54, w - 24); },
    vehicles(canvasTex) { const cache = {};
      const side = (kind, tint, mirror) => canvasTex(512, 160, (g, w, h) => { if (mirror) { g.translate(w, 0); g.scale(-1, 1); }
        g.fillStyle = tint; g.fillRect(0, 0, w, h); const dark = "#1e2434";
        if (kind === "bus") { g.fillStyle = "#e8e6df"; g.fillRect(0, 0, w, h); g.fillStyle = dark; g.fillRect(14, 22, w - 28, 62); g.fillStyle = "#e8e6df"; for (let x = 14; x < w - 20; x += 62) g.fillRect(x - 3, 22, 6, 62); g.fillStyle = "#e8432a"; g.fillRect(0, 96, w, 14); g.fillStyle = "#3a7bd5"; g.fillRect(0, 112, w, 6); g.fillStyle = dark; g.fillRect(70, 24, 34, 112); g.fillRect(300, 24, 44, 112); }
        else if (kind === "truck") { g.fillStyle = "#ffc531"; g.fillRect(0, 0, w, h); g.fillStyle = "#e8432a"; g.beginPath(); g.arc(mirror ? w * .8 : w * .8, h * .5, h * .34, 0, 7); g.fill(); g.fillStyle = "#1b2440"; g.font = `900 ${h * .5}px ${DISP}`; g.textAlign = "left"; g.textBaseline = "middle"; g.fillText("ねこペイ", 40, h * .45); g.font = `900 ${h * .16}px ${JP}`; g.fillText("NEKO PAY  今だけ 20% 還元", 44, h * .8); g.fillStyle = "#f4f1ea"; g.fillRect(w - 86, 0, 86, h); g.fillStyle = dark; g.fillRect(w - 70, 24, 54, 54); }
        else { g.fillStyle = dark; g.beginPath(); g.moveTo(w * .2, h * .48); g.lineTo(w * .3, h * .1); g.lineTo(w * .72, h * .1); g.lineTo(w * .86, h * .48); g.fill(); g.fillStyle = tint; g.fillRect(w * .5 - 5, 0, 10, h * .5); g.fillStyle = "rgba(0,0,0,.18)"; g.fillRect(0, h * .78, w, h * .22); if (kind === "van") { g.fillStyle = dark; g.fillRect(w * .1, h * .12, w * .78, h * .34); } }
        g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = "#16181f"; for (const x of [.18, .82]) { g.beginPath(); g.arc(w * x, h * .98, h * .2, 0, 7); g.fill(); } });
      const end = (kind, tint) => canvasTex(160, 160, (g, w, h) => { g.fillStyle = kind === "bus" ? "#e8e6df" : kind === "truck" ? "#f4f1ea" : tint; g.fillRect(0, 0, w, h); g.fillStyle = "#1e2434"; g.fillRect(12, kind === "bus" ? 16 : 14, w - 24, kind === "bus" ? 70 : 52); g.fillStyle = "#ffe9a8"; g.fillRect(12, h * .72, 28, 14); g.fillRect(w - 40, h * .72, 28, 14); g.fillStyle = "#f4f1ea"; g.fillRect(w / 2 - 22, h * .8, 44, 16); if (kind === "bus") { g.fillStyle = "#ffb23f"; g.fillRect(30, 4, w - 60, 12); g.fillStyle = "#e8432a"; g.fillRect(0, 96, w, 12); } });
      const get = (kind) => (tint) => cache[kind + tint] ||= { side: side(kind, tint, false), sideR: side(kind, tint, true), end: end(kind, tint), top: kind === "bus" ? "#dedcd4" : kind === "truck" ? "#e9b93a" : tint };
      return { bus: get("bus"), taxi: get("taxi"), car: get("car"), van: get("van"), truck: get("truck") }; },
  };
  function ekimae(g, wm, hm, ppm, face, gt) { const k = kit(g, wm, hm, ppm, gt), F = 3.9;
    k.R(0, 0, wm, hm, "#b9bfce");
    // 9F / 8F / 7F sign bands (generic wording: these floors are chain restaurants and a lens shop)
    k.R(0, 31.2, wm, 3.9, "#f4f1ea"); k.T("しゃぶしゃぶ 食べ放題", wm / 2, 33.2, 1.25, "#e8432a", { font: DISP, maxW: wm - 1 }); k.R(0, 31.2, wm, .3, "#2f7d55");
    k.R(0, 27.3, wm, 3.9, "#d93a2b"); k.T("コンタクトレンズ", wm / 2, 29.25, 1.5, "#ffd23f", { font: DISP, maxW: wm - 1 });
    k.R(0, 23.4, wm, 3.9, "#c62f24"); k.T("Café レストラン", wm / 2, 25.35, 1.5, "#fff", { font: DISP, maxW: wm - 1 });
    for (const y of [15.6, 19.5]) { k.R(0, y, wm, F, "#c4c9d6"); k.R(.4, y + .9, wm - .8, 2.2, GL); k.R(.4, y + 2.4, wm - .8, .7, GL2); for (let x = 2.2; x < wm - 1; x += 2.2) k.R(x, y + .9, .16, 2.2, "#c4c9d6"); }
    // 4F: wagyu yakiniku
    k.R(0, 11.7, wm, F, "#2a2530"); k.R(.4, 12.1, wm - .8, 3.1, "#3d2a2a"); for (let x = 1.4; x < wm - 1; x += 2.1) k.C_(x, 14.5, .22, "#ffb23f");
    k.T("渋谷 USHIHACHI 極", wm / 2, 13.75, 1.12, "#f6efe2", { font: DISP, maxW: wm - 1.2 }); k.T("和牛焼肉  4F", wm / 2, 12.55, .56, "#ffd23f", { spacing: .1 });
    // 2-3F: the café (two glazed storeys)
    k.R(0, 4.2, wm, 7.5, "#e9c64a"); k.R(.4, 4.6, wm - .8, 6.7, "#f7e7b4"); for (let x = 2.4; x < wm - 1; x += 2.4) k.R(x, 4.6, .16, 6.7, "#e9c64a"); k.R(.4, 7.75, wm - .8, .3, "#e9c64a");
    people(k, .9, wm - .9, 4.6, Math.round(wm * .7), 31 + face); people(k, .9, wm - .9, 8.05, Math.round(wm * .6), 37 + face); for (let x = 1.6; x < wm - 1; x += 2.4) { k.C_(x, 10.6, .3, "#d9a441"); k.C_(x, 7.2, .3, "#d9a441"); }
    k.R(wm / 2 - Math.min(5.4, wm / 2 - .5), 9.05, Math.min(10.8, wm - 1), 1.3, "#fffaf0"); k.T("CAFÉ L'OCCITANE", wm / 2, 9.7, .86, "#3b2f18", { spacing: .1, maxW: wm - 1.6 });
    // 1F
    k.R(0, 0, wm, 4.2, "#ffc531"); k.R(.5, .15, wm - 1, 2.7, "#fff3c4"); k.R(.8, .15, 2.4, 2.6, GL); k.R(wm - 3.2, .15, 2.4, 2.6, GL); k.T("L'OCCITANE", wm / 2, 3.5, .84, "#3b2f18", { spacing: .16, maxW: wm - 1 });
    for (const y of [4.2, 11.7, 15.6, 23.4, 27.3, 31.2]) k.R(0, y - .09, wm, .18, "#2a2f42");
  }
}
