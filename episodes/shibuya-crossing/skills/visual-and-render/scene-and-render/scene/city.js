// Copyright (c) 2026 indiehack in
// SPDX-License-Identifier: MIT

// Shibuya scramble crossing, built to scale from PLATEAU (渋谷区 FY2025) footprints, heights and kerb lines.
// Scene frame: -z looks along bearing 322 deg (from Hachiko square towards Center-gai), x to the right, metres.
import { paintAds, paintGround, heroPainters, SIGN_WORDS, slot } from "./paint.js";
import { makeCrowd } from "./crowd.js";

export async function buildCity({ THREE, scene, data, TICK, GLOW, NOINK, LOOP }) {
  // ---------- kit ----------
  const ramp = new THREE.DataTexture(new Uint8Array([168, 172, 196, 255, 255, 255, 255, 255]), 2, 1, THREE.RGBAFormat); ramp.minFilter = ramp.magFilter = THREE.NearestFilter; ramp.needsUpdate = true;
  const mcache = {};
  const toon = (color, map = null, extra = {}) => { const k = color + (map ? map.uuid : "") + JSON.stringify(extra); return mcache[k] ||= new THREE.MeshToonMaterial({ color, gradientMap: ramp, map, ...extra }); };
  const basic = (map) => new THREE.MeshBasicMaterial({ map });
  let seed = 20261110; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, pick = (a) => a[Math.floor(rnd() * a.length)], rr = (a, b) => a + (b - a) * rnd();
  const canvasTex = (w, h, paint, o = {}) => { const c = document.createElement("canvas"); c.width = w; c.height = h; paint(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (o.repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; } t.generateMipmaps = true; return t; };
  // registry: every static thing is written straight into one buffer per material (no per-object draw calls)
  const reg = new Map();
  const bucket = (mat, o = {}) => { let b = reg.get(mat.uuid); if (!b) { b = { mat, pos: [], nrm: [], uv: [], cast: o.cast !== false, receive: o.receive !== false, glow: !!o.glow, noink: !!o.noink, text: !!o.text }; reg.set(mat.uuid, b); } return b; };
  const V = (x, y, z) => new THREE.Vector3(x, y, z), tmpA = V(), tmpB = V(), tmpN = V();
  function quad(mat, a, b, c, d, uv = [0, 0, 1, 1], o) {   // a,b bottom left/right, c,d top right/left as seen from the front
    const B = bucket(mat, o); tmpA.subVectors(b, a); tmpB.subVectors(d, a); tmpN.crossVectors(tmpA, tmpB).normalize();
    const [u0, v0, u1, v1] = uv;
    for (const [p, u, v] of [[a, u0, v0], [b, u1, v0], [c, u1, v1], [a, u0, v0], [c, u1, v1], [d, u0, v1]]) { B.pos.push(p.x, p.y, p.z); B.nrm.push(tmpN.x, tmpN.y, tmpN.z); B.uv.push(u, v); }
  }
  const M4 = new THREE.Matrix4(), QT = new THREE.Quaternion(), EU = new THREE.Euler();
  function geo(mat, g, x = 0, y = 0, z = 0, ry = 0, s = [1, 1, 1], o, rx = 0, rz = 0) {
    const B = bucket(mat, o); let q = g.index ? g.toNonIndexed() : g.clone(); M4.compose(V(x, y, z), QT.setFromEuler(EU.set(rx, ry, rz, "YXZ")), V(...s)); q.applyMatrix4(M4);
    const P = q.attributes.position.array, N = q.attributes.normal.array, U = q.attributes.uv ? q.attributes.uv.array : null;
    for (let i = 0; i < P.length; i++) { B.pos.push(P[i]); B.nrm.push(N[i]); } for (let i = 0; i < P.length / 3; i++) { B.uv.push(U ? U[i * 2] : 0, U ? U[i * 2 + 1] : 0); } q.dispose();
  }
  const GB = new THREE.BoxGeometry(1, 1, 1), GC = new THREE.CylinderGeometry(1, 1, 1, 10), GC6 = new THREE.CylinderGeometry(1, 1, 1, 6), GS = new THREE.IcosahedronGeometry(1, 1), GSP = new THREE.SphereGeometry(1, 10, 7);
  const box = (mat, w, h, d, x, y, z, ry = 0, o) => geo(mat, GB, x, y, z, ry, [w, h, d], o);
  const cyl = (mat, r, h, x, y, z, o, r2) => geo(mat, r2 ? new THREE.CylinderGeometry(r2, r, 1, 10) : GC, x, y, z, 0, r2 ? [1, h, 1] : [r, h, r], o);
  // a wall between two plan points, facing normal (nx, nz); u runs left to right as seen from outside
  function wall(mat, ax, az, bx, bz, y0, y1, nx, nz, uv, o) {
    const rx = nz, rz = -nx; if ((bx - ax) * rx + (bz - az) * rz < 0) { [ax, az, bx, bz] = [bx, bz, ax, az]; }
    quad(mat, V(ax, y0, az), V(bx, y0, bz), V(bx, y1, bz), V(ax, y1, az), uv, o);
  }
  const C = { road: "#4a505f", walk: "#c9c6bd", kerb: "#e6e2d8", glass: "#22304d", glass2: "#35507a", red: "#e8432a", yellow: "#ffc531", cream: "#f6efe2", navy: "#1b2440", green: "#2f7d55", white: "#f4f1ea", steel: "#b9bdc9", dark: "#2a2f42", pole: "#8d93a6" };
  const anchors = { rect: {} };

  // ---------- ground: ONE painted plane (asphalt, zebra crossings, lane lines, stop lines) ----------
  const GS_M = 153.6, GPX = 4096;
  { const t = canvasTex(GPX, GPX, (g, w) => paintGround(g, w, GS_M)); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; const rep = 1400 / GS_M; t.repeat.set(rep, rep); t.offset.set(-(rep - 1) / 2, -(rep - 1) / 2); t.anisotropy = 16;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400), toon("#ffffff", t)); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; scene.add(m); }

  // ---------- pavements: PLATEAU sidewalk polygons extruded to a kerb ----------
  const tileT = canvasTex(256, 256, (g, w, h) => { g.fillStyle = C.walk; g.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = `rgba(${rnd() > .5 ? "255,255,255" : "40,40,60"},${rnd() * .07})`; g.fillRect(i * 64, j * 64, 64, 64); } g.strokeStyle = "#a9a69d"; g.lineWidth = 5; g.strokeRect(0, 0, w, h); g.lineWidth = 2; for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); } }, { repeat: true });
  tileT.repeat.set(1 / 4.8, 1 / 4.8);
  const walkTop = toon("#ffffff", tileT), kerbM = toon(C.kerb);
  const shapeOf = (o, holes = []) => { const s = new THREE.Shape(o.map(([x, z]) => new THREE.Vector2(x, -z))); for (const h of holes) s.holes.push(new THREE.Path(h.map(([x, z]) => new THREE.Vector2(x, -z)))); return s; };
  for (const w of data.walk) { const g = new THREE.ExtrudeGeometry(shapeOf(w.o, w.h), { depth: .16, bevelEnabled: false }); g.rotateX(-Math.PI / 2); const m = new THREE.Mesh(g, [walkTop, kerbM]); m.castShadow = false; m.receiveShadow = true; scene.add(m); }
  const inPoly = (x, z, p) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { if ((p[i][1] > z) !== (p[j][1] > z) && x < (p[j][0] - p[i][0]) * (z - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; } return c; };
  const onWalk = (x, z) => data.walk.some((w) => inPoly(x, z, w.o) && !w.h.some((h) => inPoly(x, z, h)));
  // planted island by Hachiko (PLATEAU 島): a low planter with shrubs
  for (const w of data.island) { const g = new THREE.ExtrudeGeometry(shapeOf(w.o), { depth: .55, bevelEnabled: false }); g.rotateX(-Math.PI / 2); const m = new THREE.Mesh(g, [toon("#3f8a5c"), toon("#d9d4c8")]); m.castShadow = true; m.receiveShadow = true; scene.add(m); }

  // ---------- buildings ----------
  const WALLS = ["#d9d6cf", "#c4c7d2", "#b3b8c8", "#e6dfd0", "#a9aebf", "#cfc3b4", "#bcc6cc", "#d6cfd8"];
  const tileOf = (kind, wallC) => canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = wallC; g.fillRect(0, 0, w, h); const gl = C.glass, gl2 = C.glass2, dk = "rgba(20,25,50,.28)";
    if (kind === 0) { g.fillStyle = gl; g.fillRect(0, 70, w, 120); g.fillStyle = gl2; g.fillRect(0, 70, w, 34); g.fillStyle = wallC; g.fillRect(118, 70, 20, 120); g.fillStyle = dk; g.fillRect(0, 196, w, 10); }                 // ribbon windows
    if (kind === 1) { g.fillStyle = gl; g.fillRect(52, 56, 152, 132); g.fillStyle = gl2; g.fillRect(52, 56, 152, 40); g.fillStyle = dk; g.fillRect(40, 190, 176, 14); g.fillStyle = "#f4f1ea"; g.fillRect(122, 56, 12, 132); }      // punched window + sill
    if (kind === 2) { g.fillStyle = gl; g.fillRect(8, 8, 240, 240); g.fillStyle = gl2; g.fillRect(8, 8, 240, 70); g.fillStyle = wallC; g.fillRect(122, 0, 12, h); g.fillRect(0, 176, w, 12); }                                       // curtain wall
    if (kind === 3) { g.fillStyle = gl; g.fillRect(30, 40, 196, 110); g.fillStyle = gl2; g.fillRect(30, 40, 196, 30); g.fillStyle = "#eef0f3"; g.fillRect(150, 170, 70, 52); g.fillStyle = dk; g.fillRect(150, 214, 70, 8); g.fillRect(20, 150, 216, 10); } // window + AC unit
    if (kind === 4) { g.fillStyle = dk; g.fillRect(0, 120, w, 8); g.fillStyle = gl; g.fillRect(170, 60, 50, 90); }                                                                                                                 // nearly blank side wall
  }, { repeat: true });
  const SHOPC = ["#e8432a", "#ffc531", "#2f7d55", "#1b2440", "#f4f1ea", "#3a7bd5", "#e77fa3", "#7b4bd6"];
  const shopT = [0, 1, 2].map((k) => canvasTex(1024, 256, (g, w, h) => { g.fillStyle = "#3a3f55"; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 4; i++) { const x = i * 256, c = SHOPC[(i * 3 + k * 2 + Math.floor(rnd() * 8)) % 8], lightSign = c === "#ffc531" || c === "#f4f1ea";
      g.fillStyle = c; g.fillRect(x + 6, 10, 244, 78);                                           // fascia sign
      g.fillStyle = lightSign ? "#1b2440" : "#f4f1ea"; g.font = `900 52px "Noto Sans CJK JP"`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(SIGN_WORDS[(i * 5 + k * 7 + Math.floor(rnd() * 30)) % SIGN_WORDS.length], x + 128, 52);
      g.fillStyle = "#f7e9c2"; g.fillRect(x + 14, 100, 228, 146); g.fillStyle = "#22304d"; g.fillRect(x + 22, 108, 100, 138); g.fillStyle = "rgba(34,48,77,.55)"; g.fillRect(x + 134, 108, 100, 90);
      g.fillStyle = c; g.fillRect(x + 134, 204, 100, 42); } }, { repeat: true }));
  const wallMats = {}; const wallMat = (kind, ci) => wallMats[kind + "_" + ci] ||= toon("#ffffff", tileOf(kind, WALLS[ci]));
  const shopM = shopT.map((t) => toon("#ffffff", t)), roofM = ["#aeb2bf", "#bdb8ae", "#9fa5b5"].map((c) => toon(c)), roofBoxM = toon("#d7d9df"), tankM = toon("#8fa3b8");
  const area2 = (p) => { let a = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) a += p[j][0] * p[i][1] - p[i][0] * p[j][1]; return a / 2; };
  const edgesOf = (b) => { const s = Math.sign(area2(b.fp)) || 1; return b.fp.map((p, i) => { const q = b.fp[(i + 1) % b.fp.length], dx = q[0] - p[0], dz = q[1] - p[1], L = Math.hypot(dx, dz) || 1; return { a: p, b: q, L, nx: s * dz / L, nz: -s * dx / L }; }); };
  const roofOf = (b, y, mat) => { const g = new THREE.ShapeGeometry(shapeOf(b.fp)); g.rotateX(-Math.PI / 2); geo(mat, g, 0, y, 0); };
  const HERO = {}, others = [];
  for (const b of data.buildings) { if (b.h < 0 || b.h > 400) b.h = b.top; if (b.c[1] > 96 || b.h > 120) continue; if (b.tag) HERO[b.tag] = b; else if (b.id === "aba50b67") HERO.s109 = b; else if (b.id === "84560e8a") HERO.bridge = b; else others.push(b); }
  function genericWalls(b, o = {}) {
    const h = o.h ?? b.h, kind = o.kind ?? (h < 9 ? pick([1, 3]) : pick([0, 0, 1, 2, 3])), ci = o.ci ?? Math.floor(rnd() * WALLS.length), gf = h > 7 ? 4.2 : 0, sh = rr(3.3, 3.9), bw = kind === 2 ? rr(2.6, 3.4) : rr(3.2, 4.4), skip = o.skip || [];
    edgesOf(b).forEach((e, i) => { if (skip.includes(i) || e.L < .4) return; const side = e.L < 5 && kind !== 2 ? wallMat(4, ci) : wallMat(kind, ci), nb = Math.max(1, Math.round(e.L / bw)), ns = Math.max(1, Math.round((h - gf) / sh));
      if (gf) wall(shopM[(i + ci) % 3], e.a[0], e.a[1], e.b[0], e.b[1], 0, gf, e.nx, e.nz, [0, 0, e.L / 16, 1]);
      wall(side, e.a[0], e.a[1], e.b[0], e.b[1], gf, h, e.nx, e.nz, [0, 0, nb, ns]); });
    roofOf(b, h, roofM[ci % 3]);
    return { h, ci };
  }
  function roofClutter(b, h, n = 2) { const xs = b.fp.map((p) => p[0]), zs = b.fp.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
    for (let k = 0; k < n * 6 && n > 0; k++) { const x = rr(x0, x1), z = rr(z0, z1), w = rr(1.6, 4.5), d = rr(1.6, 4), hh = rr(1.2, 3.2); if (![[-w, -d], [w, -d], [w, d], [-w, d]].every(([ox, oz]) => inPoly(x + ox * .7, z + oz * .7, b.fp))) continue;
      if (rnd() < .3) { cyl(tankM, rr(.9, 1.4), 2.2, x, h + 1.9, z); box(roofBoxM, 2.2, .8, 2.2, x, h + .4, z); } else box(roofBoxM, w, hh, d, x, h + hh / 2, z, rr(0, 3)); n--; } }
  for (const b of others) { const { h } = genericWalls(b); const dist = Math.hypot(b.c[0], b.c[1]); if (dist < 190 && area2(b.fp) ** 2 > 120 ** 2) roofClutter(b, h, Math.abs(area2(b.fp)) > 600 ? 4 : 2); }

  // sleeve signs (袖看板) sticking out of the generic facades: generic words, drawn in code
  { const N = 24, CW = 96, CH = 384, atlas = canvasTex(N * CW, CH, (g) => { for (let i = 0; i < N; i++) { const bgc = pick(SHOPC), lt = bgc === "#ffc531" || bgc === "#f4f1ea"; g.fillStyle = bgc; g.fillRect(i * CW, 0, CW, CH); g.fillStyle = lt ? "#1b2440" : "#f4f1ea"; g.fillRect(i * CW + 6, 6, CW - 12, 5); g.fillRect(i * CW + 6, CH - 11, CW - 12, 5);
      const t = [...SIGN_WORDS[i % SIGN_WORDS.length]], fs = Math.min(72, (CH - 50) / t.length); g.font = `900 ${fs}px "Noto Sans CJK JP"`; g.textAlign = "center"; g.textBaseline = "middle"; t.forEach((ch, k) => g.fillText(ch, i * CW + CW / 2, CH / 2 + (k - (t.length - 1) / 2) * fs * 1.04)); } });
    const sm = basic(atlas), edgeM = toon("#3a3f55"); let count = 0;
    for (const b of others) { if (Math.hypot(b.c[0] + 5, b.c[1] + 30) > 135 || b.h < 9) continue;
      for (const e of edgesOf(b)) { if (e.L < 5 || rnd() < .45) continue; const n = Math.min(3, Math.floor(e.L / 6));
        for (let k = 0; k < n; k++) { const t = (k + rr(.25, .75)) / n, x = e.a[0] + (e.b[0] - e.a[0]) * t, z = e.a[1] + (e.b[1] - e.a[1]) * t, out = rr(.75, 1.2), hh = Math.min(b.h - 5, rr(4, 8)), y = rr(4.6, Math.max(4.7, b.h - hh - 1)) + hh / 2, w = out * 1.1;
          const px = x + e.nx * (out + .35), pz = z + e.nz * (out + .35); if (others.some((o) => o !== b && Math.abs(o.c[0] - px) < 60 && inPoly(px, pz, o.fp)) || Object.values(HERO).some((o) => inPoly(px, pz, o.fp))) continue;
          const cx = x + e.nx * (w / 2 + .25), cz = z + e.nz * (w / 2 + .25), tx = -e.nz, tz = e.nx, i = Math.floor(rnd() * N), uv = [i / N, 0, (i + 1) / N, 1];
          for (const s of [1, -1]) { const ox = tx * .16 * s, oz = tz * .16 * s; wall(sm, cx - e.nx * w / 2 + ox, cz - e.nz * w / 2 + oz, cx + e.nx * w / 2 + ox, cz + e.nz * w / 2 + oz, y - hh / 2, y + hh / 2, tx * s, tz * s, uv, { glow: true, cast: false }); }
          box(edgeM, w + .1, hh + .1, .3, cx, y, cz, Math.atan2(-e.nz, e.nx)); count++; } } }
  }

  // ---------- hero buildings: facades painted in code from the photo survey (real venue names only for the five featured places) ----------
  const P = heroPainters({ C, SIGN_WORDS });
  const edgeNear = (b, x, z) => { let best = 0, bd = 1e9; edgesOf(b).forEach((e, i) => { const d = Math.hypot((e.a[0] + e.b[0]) / 2 - x, (e.a[1] + e.b[1]) / 2 - z); if (d < bd) { bd = d; best = i; } }); return best; };
  const faceTex = (wm, hm, ppm, fn) => canvasTex(Math.round(wm * ppm), Math.round(hm * ppm), (g, w, h) => fn(g, wm, hm, ppm));
  function paintedFace(b, i, h, ppm, fn, y0 = 0) { const e = edgesOf(b)[i], wpx = Math.round(e.L * ppm), hpx = Math.round((h - y0) * ppm), c2 = document.createElement("canvas"); c2.width = wpx; c2.height = hpx; const gt = c2.getContext("2d");
    wall(toon("#ffffff", canvasTex(wpx, hpx, (g) => fn(g, e.L, h - y0, ppm, gt))), e.a[0], e.a[1], e.b[0], e.b[1], y0, h, e.nx, e.nz);
    const tt = new THREE.CanvasTexture(c2); tt.colorSpace = THREE.SRGBColorSpace; tt.anisotropy = 8; tt.premultiplyAlpha = true;   /* lettering: its own unlit layer just off the wall, kept out of the line pass so glyphs are not inked */
    const tm = new THREE.MeshBasicMaterial({ map: tt, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor });
    wall(tm, e.a[0] + e.nx * .07, e.a[1] + e.nz * .07, e.b[0] + e.nx * .07, e.b[1] + e.nz * .07, y0, h, e.nx, e.nz, [0, 0, 1, 1], { glow: true, text: true, cast: false }); return e; }
  const along = (e, t, out = 0) => { const rx = e.nz, rz = -e.nx, flip = (e.b[0] - e.a[0]) * rx + (e.b[1] - e.a[1]) * rz < 0, A = flip ? e.b : e.a, Bp = flip ? e.a : e.b; return [A[0] + (Bp[0] - A[0]) * t / e.L + e.nx * out, A[1] + (Bp[1] - A[1]) * t / e.L + e.nz * out]; };   // t metres from the left end as seen from outside
  const rectOn = (e, t0, t1, y0, y1, out = .3) => { const a = along(e, t0, out), b = along(e, t1, out); return [V(a[0], y0, a[1]), V(b[0], y0, b[1]), V(b[0], y1, b[1]), V(a[0], y1, a[1])]; };
  // animated screens: N slides side by side in one texture, cut on the bar line
  const ads = await paintAds();
  function screen(wm, hm, x, y, z, nx, nz, order, o = {}) { const N = order.length, pw = Math.min(512, Math.round(wm * 40)), ph = Math.round(pw * hm / wm);
    const t = canvasTex(pw * N, ph, (g) => order.forEach((k, i) => { g.save(); g.translate(i * pw, 0); g.beginPath(); g.rect(0, 0, pw, ph); g.clip(); ads[k % ads.length](g, pw, ph); g.restore(); })); t.repeat.set(1 / N, 1); t.wrapS = THREE.ClampToEdgeWrapping; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter;
    let m; if (o.curveR) { const th = wm / o.curveR, g = new THREE.CylinderGeometry(o.curveR, o.curveR, hm, 24, 1, true, -th / 2, th); m = new THREE.Mesh(g, basic(t)); m.position.set(x - nx * o.curveR, y, z - nz * o.curveR); m.rotation.y = Math.atan2(nx, nz); }
    else { m = new THREE.Mesh(new THREE.PlaneGeometry(wm, hm), basic(t)); m.position.set(x + nx * .25, y, z + nz * .25); m.rotation.y = Math.atan2(nx, nz); }
    scene.add(m); GLOW.push(m); const bars = o.bars || 2, ph0 = o.phase || 0; TICK.push((ms) => { t.offset.x = ((Math.floor(ms / (bars * 2000)) + ph0) % N) / N; });
    if (!o.noFrame) box(toon(C.dark), wm + .8, hm + .8, .5, x - nx * .15, y, z - nz * .15, Math.atan2(nx, nz));
    return m; }
  const frameM = toon("#5d6379"), steelM = toon(C.steel), darkM = toon(C.dark), whiteM = toon(C.white), redM = toon(C.red), yellowM = toon(C.yellow), poleM = toon(C.pole), greenM = toon(C.green);
  const signBoard = (tex, wm, hm, x, y, z, nx, nz, glow = true) => { const m = glow ? basic(tex) : toon("#ffffff", tex); wall(m, x - nz * wm / 2 + nx * .22, z + nx * wm / 2 + nz * .22, x + nz * wm / 2 + nx * .22, z - nx * wm / 2 + nz * .22, y - hm / 2, y + hm / 2, nx, nz, [0, 0, 1, 1], { glow, cast: false }); box(darkM, wm + .3, hm + .3, .4, x, y, z, Math.atan2(nx, nz)); };
  const roofBillboard = (tex, wm, hm, x, y, z, nx, nz) => { signBoard(tex, wm, hm, x, y + hm / 2 + 2.2, z, nx, nz); for (const s of [-.4, 0, .4]) { box(frameM, .22, 2.4, .22, x + -nz * wm * s - nx * .3, y + 1.2, z + nx * wm * s - nz * .3); box(frameM, .18, hm + 2, .18, x - nz * wm * s - nx * 1.6, y + (hm + 2) / 2, z + nx * wm * s - nz * 1.6); } box(frameM, wm, .18, .18, x - nx * 1.6, y + hm + 1.8, z - nz * 1.6, Math.atan2(nx, nz)); };

  // QFRONT (宇田川町21-6): 45.9 m, Q's EYE wall facing the crossing, Starbucks window band on 2F
  { const b = HERO.qfront, h = b.h, iS = edgeNear(b, 13.2, -25.5), iE = edgeNear(b, 27.8, -27.3), iW = edgeNear(b, 4.5, -39.8);
    genericWalls(b, { kind: 2, ci: 2, skip: [iS, iE, iW] });
    const eS = paintedFace(b, iS, h, 40, P.qfrontSouth), eE = paintedFace(b, iE, h, 40, P.qfrontEast), eW = paintedFace(b, iW, h, 32, P.qfrontWest);
    const [sx, sz] = along(eS, eS.L / 2); screen(12.95, 7.68, sx, 31.4, sz, eS.nx, eS.nz, [0, 3, 5, 1, 4, 2], { bars: 1 });
    { const [tx, tz] = along(eS, eS.L / 2), wm = eS.L - 1.2, tk = canvasTex(2048, 64, (g, w, hh) => P.ticker(g, w, hh)); tk.wrapS = THREE.RepeatWrapping; tk.repeat.set(.5, 1); const m = new THREE.Mesh(new THREE.PlaneGeometry(wm, 1.3), basic(tk)); m.position.set(tx + eS.nx * .22, 21.6, tz + eS.nz * .22); m.rotation.y = Math.atan2(eS.nx, eS.nz); scene.add(m); GLOW.push(m); TICK.push((ms) => { tk.offset.x = (ms / LOOP) * 6 % 1; }); }
    box(steelM, 9, 4.2, 7, b.c[0], h + 2.1, b.c[1], .55); box(roofBoxM, 4, 2.4, 4, b.c[0] + 5, h + 1.2, b.c[1] - 6, .55); cyl(steelM, .12, 9, b.c[0] - 2, h + 6.5, b.c[1] + 2);
    const [ax, az] = along(eS, eS.L * .46, .3); anchors.sbux = V(ax, 6.9, az); anchors.rect.sbux = rectOn(eS, 0, eS.L, 4.6, 9.4); anchors.qeye = V(sx, 31.4, sz);
    { const [cx, cz] = along(eS, eS.L + .0, .0); cyl(toon("#c9ccd6"), 1.5, 8.8, cx + .2, 4.4, cz + .9); }   /* the round glazed corner by the TSUTAYA sign */
  }
  // W/NW block (宇田川町22-1 / 22-2): Nishimura fruit parlour, bookshop tip with the big screen; PLATEAU models it as one 24.1 m building
  { const b = HERO.nwblock, h = b.h, iS = edgeNear(b, -25.6, -48), iT = edgeNear(b, -10, -41.7), iE = edgeNear(b, -10, -60);
    genericWalls(b, { kind: 1, ci: 0, skip: [iS, iT, iE] });
    const eS = paintedFace(b, iS, h, 40, P.nwSouth), eT = paintedFace(b, iT, h, 40, P.nwTip), eE = paintedFace(b, iE, h, 24, P.nwEast);
    const [vx, vz] = along(eS, eS.L - 5.6); screen(10.24, 5.76, vx, 16.2, vz, eS.nx, eS.nz, [2, 4, 0, 5, 1, 3], { bars: 1, phase: 1 });
    const [dx, dz] = along(eS, eS.L - 6.2); screen(6.4, 3.6, dx, 8.6, dz, eS.nx, eS.nz, [5, 1, 3], { bars: 2, phase: 2 });
    // rooftop boards at different set-backs (made-up products)
    const rb = P.roofBoards(); [[4.5, 7.5, 5, 0, 1.4], [12.5, 8.5, 4.6, 1, 3.6], [20.5, 7, 6.4, 2, .8], [27, 6.5, 4.2, 3, 2.4]].forEach(([t, wm, hm, k, back]) => { const [x, z] = along(eS, t, -back); roofBillboard(canvasTex(512, Math.round(512 * hm / wm), (g, w, hh) => rb[k](g, w, hh)), wm, hm, x, h, z, eS.nx, eS.nz); });
    const [ax, az] = along(eS, 10.2, .3); anchors.nishi = V(ax, 6.2, az); anchors.rect.nishi = rectOn(eS, 5.2, 15.4, 0, h);
    for (const t of [7.4, 13]) { const [x, z] = along(eS, t, .9); box(toon("#2f7d55"), 4.6, .25, 1.8, x, 3.9, z, Math.atan2(eS.nx, eS.nz)); }   /* green shop awnings */
  }
  // 渋谷駅前ビル (道玄坂2-3-1): 35.1 m, 9F; sign stack on the corner, curved roof screen 21.6 x 16.32 m
  { const b = HERO.ekimae, h = b.h, iE = edgeNear(b, -42.4, -11.8), iN = edgeNear(b, -48.6, -23.4), iS = edgeNear(b, -55.2, 6);
    genericWalls(b, { kind: 0, ci: 4, skip: [iE, iN, iS] });
    const eE = paintedFace(b, iE, h, 40, P.ekimaeEast), eN = paintedFace(b, iN, h, 40, P.ekimaeNorth), eS = paintedFace(b, iS, h, 32, P.ekimaeSouth);
    const nx = .86, nz = .51; screen(21.6, 16.32, -47.5, h + 9.6, -3.5, nx, nz, [1, 5, 2, 0, 3, 4], { curveR: 17, bars: 1, phase: 3, noFrame: true });
    for (const [x, z] of [[-52, 2], [-49, -9], [-56, -4]]) box(frameM, .5, 3, .5, x, h + 1.4, z); box(frameM, 12, .5, 9, -53, h + 2.4, -3, .5);
    const [ax, az] = along(eE, eE.L * .5, .3); anchors.loc = V(ax, 7.6, az); anchors.ushi = V(ax, 13.6, az); anchors.rect.loc = rectOn(eE, 0, eE.L, 4.2, 11.7); anchors.rect.ushi = rectOn(eE, 0, eE.L, 11.7, 15.6);
    // vertical banner on the neighbour side (made-up karaoke ad)
    const [bx, bz] = along(eN, eN.L - 1.2, .5); signBoard(canvasTex(160, 1024, (g, w, hh) => P.banner(g, w, hh)), 3.2, 21, bx, 15.5, bz, eN.nx, eN.nz);
  }
  // second roof screen on the block west of Ekimae (シブハチヒットビジョン position; made-up content)
  screen(13, 18, -80, 34, 6, .78, .62, [3, 0, 4], { bars: 2, phase: 1 });
  // MAGNET by SHIBUYA109 (神南1-23-10): 34.2 m, 7F, forum screen on the corner, MAG8 deck on the roof
  { const b = HERO.magnet, h = b.h, iW = edgeNear(b, 33.5, 8.1), iS = edgeNear(b, 39.9, 19.1), iN = edgeNear(b, 50.8, -12.6);
    genericWalls(b, { kind: 2, ci: 3, skip: [iW, iS, iN] });
    const eW = paintedFace(b, iW, h, 40, P.magnetWest), eS = paintedFace(b, iS, h, 36, P.magnetSouth), eN = paintedFace(b, iN, h, 24, P.magnetNorth);
    const [sx, sz] = along(eW, eW.L / 2); screen(8.64, 4.8, sx, 13.2, sz, eW.nx, eW.nz, [4, 2, 0, 3, 1, 5], { bars: 1, phase: 2 });
    const [s2x, s2z] = along(eN, 6); screen(6.35, 3.45, s2x, 9.5, s2z, eN.nx, eN.nz, [0, 2, 4], { bars: 2 });
    // roof deck: timber floor, glass balustrade towards the crossing, parasols, a bar hut, the lounge sign
    const deck = [[33.6, 3.2], [34.9, 13.2], [45.2, 22.9], [56, 10.4], [44.5, -5.5]]; { const g = new THREE.ShapeGeometry(shapeOf(deck)); g.rotateX(-Math.PI / 2); geo(toon("#c79a62"), g, 0, h + .45, 0); }
    for (let i = 0; i < 3; i++) { const a = deck[i], c = deck[i + 1], L = Math.hypot(c[0] - a[0], c[1] - a[1]), mx = (a[0] + c[0]) / 2, mz = (a[1] + c[1]) / 2, ry = Math.atan2(-(c[1] - a[1]), c[0] - a[0]); box(toon("#9ed3e6"), L, 1.25, .12, mx, h + 1.1, mz, ry); box(steelM, L, .1, .2, mx, h + 1.78, mz, ry); for (let k = 0; k <= Math.round(L / 2.2); k++) { const t = k / Math.round(L / 2.2); box(steelM, .1, 1.3, .1, a[0] + (c[0] - a[0]) * t, h + 1.1, a[1] + (c[1] - a[1]) * t); } }
    for (const [x, z, col] of [[40, 8, C.red], [44.5, 13, C.yellow], [46, 4.5, C.white], [50, 10, C.red]]) { cyl(steelM, .06, 2.6, x, h + 1.75, z); geo(toon(col), new THREE.ConeGeometry(1.7, .7, 8), x, h + 3.2, z); cyl(whiteM, .55, .08, x, h + 1.2, z); }
    box(toon("#3a3f55"), 6, 3, 3.4, 49.5, h + 1.95, .5, .7); signBoard(canvasTex(512, 160, (g, w, hh) => P.mag8Sign(g, w, hh)), 5.6, 1.7, 47.6, h + 4.4, 2.2, -.76, .65);
    anchors.mag8 = V(40.5, h + 1.4, 12.5); anchors.rect.mag8 = [[34.9, 13.2], [45.2, 22.9], [56, 10.4], [44.5, -5.5], [33.6, 3.2]].map(([x, z]) => V(x, h + .6, z)); anchors.mag8deck = { y: h + .5, pts: [[37, 7], [38.5, 12.5], [41.5, 16], [43, 10], [47, 15], [45.5, 6.5], [50.5, 12], [39.5, 16.5], [36.5, 10.5], [48, 8.5]] };
    box(roofBoxM, 12, 4, 8, 63, h + 2, -14, .7); cyl(tankM, 1.6, 3, 58, h + 2, -6);
  }
  // SHIBUYA109: the cylinder that closes the Dogenzaka axis
  { const b = HERO.s109; genericWalls(b, { kind: 0, ci: 1 }); const cx = -98.3, cz = -86, r = 7.6, H = 52;
    const t = canvasTex(1024, 1024, (g, w, hh) => P.cyl109(g, w, hh)); geo(toon("#ffffff", t), new THREE.CylinderGeometry(r, r, H, 40, 1, false), cx, H / 2, cz, Math.PI * .85); cyl(steelM, r + .35, .8, cx, H + .1, cz); cyl(toon("#d5d8e0"), r + .2, .5, cx, 30, cz);
    anchors.s109 = V(cx, 44, cz); }
  // former Seibu A (closed 2026-09-30): no logo, empty rooftop sign frame (photo of 2026-10-03)
  { const b = HERO.seibu; genericWalls(b, { kind: 1, ci: 5 }); roofClutter(b, b.h, 5); for (const s of [-1, 1]) box(frameM, .3, 7, .3, 36 + s * 7, b.h + 3.5, -62); box(frameM, 14.6, .3, .3, 36, b.h + 7, -62); box(frameM, 14.6, .3, .3, 36, b.h + 3.4, -62); }
  for (const k of ["kangin", "marudai"]) if (HERO[k]) { genericWalls(HERO[k], { kind: k === "kangin" ? 1 : 0, ci: k === "kangin" ? 6 : 7 }); roofClutter(HERO[k], HERO[k].h, 2); }
  // rooftop tower sign on the bank block behind the NW corner (made-up card brand)
  { const b = HERO.kangin; if (b) { const rb = P.roofBoards(); roofBillboard(canvasTex(512, 512, (g, w, hh) => rb[4](g, w, hh)), 9, 9, b.c[0] + 4, b.h, b.c[1] + 6, -.52, .86); } }
  // Mark City passage over the station apron: a bridge, not a block (the road runs under it)
  { const b = HERO.bridge; if (b) { const m = wallMat(2, 1); edgesOf(b).forEach((e) => wall(m, e.a[0], e.a[1], e.b[0], e.b[1], 7, b.h, e.nx, e.nz, [0, 0, Math.max(1, Math.round(e.L / 3)), 3])); roofOf(b, b.h, roofM[0]); { const g = new THREE.ShapeGeometry(shapeOf(b.fp)); g.rotateX(Math.PI / 2); g.scale(1, 1, -1); geo(toon("#8a8fa3"), g, 0, 7, 0); }
      for (const [x, z] of [[-74, 38], [-52, 51], [-84, 50], [-62, 63]]) cyl(toon("#b8bcc8"), .9, 7, x, 3.5, z); } }

  // ---------- street furniture ----------
  const lensT = canvasTex(192, 64, (g, w, h) => { g.fillStyle = "#20232e"; g.fillRect(0, 0, w, h); [["#3d5a4c", 32], ["#6b5a2d", 96], ["#ff3b2f", 160]].forEach(([c, x]) => { g.fillStyle = c; g.beginPath(); g.arc(x, 32, 22, 0, 7); g.fill(); }); });
  const pedT = canvasTex(64, 128, (g, w, h) => { g.fillStyle = "#20232e"; g.fillRect(0, 0, w, h); g.fillStyle = "#4a2a2a"; g.fillRect(8, 8, 48, 52); g.fillStyle = "#35e08a"; g.fillRect(8, 68, 48, 52); g.fillStyle = "#0b3b25"; g.beginPath(); g.arc(32, 82, 7, 0, 7); g.fill(); g.fillRect(26, 90, 12, 16); g.fillRect(22, 104, 8, 14); g.fillRect(34, 104, 8, 14); });
  const lensM = basic(lensT), pedM = basic(pedT);
  function signal(x, z, ax, az, armL = 6) {   // mast at the kerb, arm reaching over the lanes along (ax, az); vehicle heads show red, pedestrian heads green: the all-walk phase
    const L = Math.hypot(ax, az); ax /= L; az /= L; cyl(poleM, .16, 8.2, x, 4.1, z); cyl(darkM, .24, .5, x, .25, z);
    box(poleM, armL, .16, .16, x + ax * armL / 2, 7.2, z + az * armL / 2, Math.atan2(-az, ax)); box(poleM, .1, .1, armL * .7, x + ax * armL * .35, 7.7, z + az * armL * .35, Math.atan2(ax, az), undefined);
    for (const t of [.55, .95]) { const hx = x + ax * armL * t, hz = z + az * armL * t; box(darkM, 1.35, .5, .3, hx, 6.75, hz, Math.atan2(-az, ax)); for (const s of [1, -1]) wall(lensM, hx - ax * .62 + -az * .16 * s, hz - az * .62 + ax * .16 * s, hx + ax * .62 + -az * .16 * s, hz + az * .62 + ax * .16 * s, 6.53, 6.97, -az * s, ax * s, [0, 0, 1, 1], { glow: true, cast: false }); }
    for (const [dx, dz] of [[ax, az], [-az, ax]]) { const px = x + dx * .34, pz = z + dz * .34; box(darkM, .42, .86, .26, px, 3.1, pz, Math.atan2(dx, dz)); wall(pedM, px - dz * .19 + dx * .14, pz + dx * .19 + dz * .14, px + dz * .19 + dx * .14, pz - dx * .19 + dz * .14, 2.7, 3.5, dx, dz, [0, 0, 1, 1], { glow: true, cast: false }); }
    box(toon("#e9e4d6"), .5, 1.1, .36, x - ax * .4, 1.25, z - az * .4, Math.atan2(ax, az));   /* control box */
  }
  [[-23.8, -15.5, .62, .78], [-12.5, -24.5, -.62, .78], [-25.5, 4.5, .7, -.7], [-7.5, 23.2, -.72, -.69], [9.5, 26.6, .6, -.8], [25.2, 12.2, -.72, .69], [26.2, 2.8, -.75, -.66], [13.5, -9.4, .78, .62], [2.2, -13.6, -.2, 1], [1.2, 23.4, .1, -1]].forEach(([x, z, ax, az], i) => signal(x, z, ax, az, i > 7 ? 3.4 : 6));
  function lamp(x, z) { cyl(poleM, .11, 7.6, x, 3.8, z); cyl(darkM, .18, .4, x, .2, z); geo(whiteM, GSP, x, 7.9, z, 0, [.42, .5, .42]); cyl(darkM, .3, .12, x, 7.45, z); box(toon(C.red), .06, 1.5, .62, x + .36, 5.4, z); box(toon(C.yellow), .06, 1.5, .62, x - .36, 5.4, z); }
  const lampSpots = []; for (let t = 0; t < 9; t++) { lampSpots.push([-33 - t * 7.4, -37.5 - t * 6.9], [-27.5 - t * 7.4, -20 - t * 6.9 - 3], [36 + t * 7.6, -17.5 - t * 6.5], [38.5 + t * 7.6, -1 - t * 6.5]); }
  lampSpots.push([-10, 30], [6, 34], [18, 31], [-2, 44], [14, 46], [28, 38], [-16, -27], [8, -18], [18, -12], [-30, 8], [-36, 20], [30, 18], [40, 28], [52, 39], [-3.5, -52], [-5.5, -66], [-6.5, -80]);
  lampSpots.forEach(([x, z]) => { if (onWalk(x, z)) lamp(x, z); });
  // street trees (zelkova-type crowns; species not asserted) on the Hachiko side and along the avenues
  const leafM = [toon("#2f7d55"), toon("#3c8f5f"), toon("#d19a2e")], trunkM = toon("#5a4a42");
  function tree(x, z, s = 1, k = 0) { cyl(trunkM, .2 * s, 4.2 * s, x, 2.1 * s, z, undefined, .13 * s); for (const [ox, oy, oz, r] of [[0, 5.6, 0, 2.3], [1.2, 4.8, .5, 1.6], [-1.1, 5, -.6, 1.7], [.2, 6.9, -.3, 1.5]]) geo(leafM[k], GS, x + ox * s, oy * s, z + oz * s, rnd() * 6, [r * s, r * s * .86, r * s]); cyl(toon("#6b6f80"), .7 * s, .06, x, .2, z); }
  [[-22, 36, 1.2], [-13, 39, 1.1], [-4, 36, 1], [5, 41, 1.25], [14, 38, 1], [22, 44, 1.2], [-8, 52, 1.1], [8, 54, 1], [24, 55, 1.1], [33, 47, 1], [-26, 49, 1], [40, 40, .9]].forEach(([x, z, s], i) => tree(x, z, s, i % 5 === 2 ? 2 : i % 2));
  for (let t = 1; t < 9; t++) { [[40 + t * 7.6, -21 - t * 6.5], [42 + t * 7.6, 2.5 - t * 6.5], [-37 - t * 7.4, -41 - t * 6.9]].forEach(([x, z], j) => { if (onWalk(x, z)) tree(x, z, .8, (t + j) % 3 === 0 ? 2 : j % 2); }); }
  // Hachiko: bronze dog on a granite plinth, ~50 m south of the centre (OSM node); plus the low fence round it
  { const x = -20.7, z = 46, br = toon("#6a5134"), gr = toon("#b9b4a8"); box(gr, 1.5, 1.6, 2, x, .96, z, .5); box(gr, 1.9, .25, 2.4, x, .28, z, .5);
    geo(br, GSP, x, 2.25, z + .1, .5, [.36, .5, .46]); geo(br, GSP, x + .1, 2.95, z - .22, .5, [.25, .25, .27]); geo(br, GS, x + .2, 2.9, z - .45, .5, [.12, .1, .16]); for (const s of [-1, 1]) { geo(br, new THREE.ConeGeometry(.08, .18, 4), x + .08 + s * .13, 3.22, z - .2); cyl(br, .07, .55, x + s * .16 + .12, 2.0, z - .32); }
    anchors.hachiko = V(x, 2.6, z); }
  // white pipe fence along the kerbs (gaps at the crossings), as on the station side
  const fenceM = toon("#eeeae0"); let fenceN = 0;
  function fenceRun(pts) { for (let i = 0; i < pts.length - 1; i++) { const [x0, z0] = pts[i], [x1, z1] = pts[i + 1], L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 2)), ry = Math.atan2(-(z1 - z0), x1 - x0);
      for (let k = 0; k < n; k++) { const t0 = k / n, t1 = (k + 1) / n, mx = x0 + (x1 - x0) * (t0 + t1) / 2, mz = z0 + (z1 - z0) * (t0 + t1) / 2, sl = L / n - .25; box(fenceM, sl, .09, .09, mx, 1.0, mz, ry); box(fenceM, sl, .09, .09, mx, .62, mz, ry); box(fenceM, .1, .95, .1, x0 + (x1 - x0) * t0 + .12 * Math.cos(ry), .62, z0 + (z1 - z0) * t0 - .12 * Math.sin(ry)); box(fenceM, .1, .95, .1, x0 + (x1 - x0) * t1 - .12 * Math.cos(ry), .62, z0 + (z1 - z0) * t1 + .12 * Math.sin(ry)); fenceN++; } } }
  // kerb-following runs: sample points just inside the pavement edge between the crossings
  [[[-30, -17.5], [-36.5, -24], [-45, -32.5], [-56, -42.5]], [[-17.5, -29.5], [-24, -37.5], [-33, -46.5], [-43, -56]], [[19.5, -15.5], [27, -22], [38, -31.5], [50, -41.5]], [[30.5, -1.5], [38, -8], [49, -17.5], [61, -27.5]], [[28.5, 17], [36, 23.5], [46, 31], [58, 40.5]], [[15.5, 27.6], [24, 34], [34, 41.5]], [[-10, 23.5], [-18, 29.5], [-27, 37]], [[-28.5, 9.5], [-36, 16.5], [-46, 25.5]]].forEach(fenceRun);
  // subway entrances (しぶちか / 渋谷駅): glazed canopies with a sign band
  function subway(x, z, ry, label) { const t = canvasTex(512, 96, (g, w, h) => P.stationSign(g, w, h, label)); box(toon("#9fb7c9"), 5.2, 2.5, 2.6, x, 1.4, z, ry); box(steelM, 5.6, .2, 3, x, 2.75, z, ry); const nx = Math.sin(ry), nz = Math.cos(ry); signBoard(t, 5, .9, x + nx * 1.36, 2.2, z + nz * 1.36, nx, nz, false); }
  subway(-27.5, -4.5, .9, "渋谷駅  Shibuya Sta."); subway(27.5, 22.5, -2.3, "しぶちか"); subway(19, 31, -2.2, "渋谷駅  Shibuya Sta."); subway(-15.5, -33, 2.6, "渋谷駅  Shibuya Sta.");
  // Center-gai gate at the mouth of the street
  { const t = canvasTex(1024, 160, (g, w, h) => P.gateSign(g, w, h)); const x0 = -7.6, z0 = -45.2, x1 = 2.9, z1 = -48.6, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, L = Math.hypot(x1 - x0, z1 - z0), ry = Math.atan2(-(z1 - z0), x1 - x0), nx = Math.sin(ry), nz = Math.cos(ry);
    for (const [x, z] of [[x0, z0], [x1, z1]]) { cyl(redM, .28, 7.4, x, 3.7, z); cyl(whiteM, .34, .5, x, 7.2, z); } box(redM, L, .5, .5, mx, 7.9, mz, ry); signBoard(t, L - 1.2, 1.5, mx, 6.6, mz, nx, nz); }
  // kiosks / small structures from PLATEAU (ventilation, booths)
  // vehicles held at the red lights: buses, taxis, cars, one ad truck (made-up ad)
  const vehT = P.vehicles(canvasTex);
  function vehicle(kind, x, z, hx, hz, tint) { const d = { bus: [11, 3.05, 2.5], taxi: [4.6, 1.52, 1.72], car: [4.3, 1.45, 1.75], van: [5.2, 2.0, 1.9], truck: [7.6, 3.2, 2.3] }[kind], [L, H, Wd] = d, ry = Math.atan2(-hz, hx), side = vehT[kind](tint), mSide = toon("#ffffff", side.side), mSideR = toon("#ffffff", side.sideR), mEnd = toon("#ffffff", side.end), mTop = toon(side.top);
    const g = new THREE.Group(); g.position.set(x, .32 + H / 2, z); g.rotation.y = ry; const body = new THREE.Mesh(new THREE.BoxGeometry(L, H, Wd), [mEnd, mEnd, mTop, mTop, mSide, mSideR]); body.castShadow = body.receiveShadow = true; g.add(body);
    const wm = toon("#22232c"); for (const sx of [-.32, .32]) for (const sz of [-1, 1]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(.42, .42, .3, 12), wm); w.rotation.x = Math.PI / 2; w.position.set(sx * L, -H / 2 + .1, sz * (Wd / 2 - .12)); w.castShadow = true; g.add(w); }
    if (kind === "taxi") { const s = new THREE.Mesh(new THREE.BoxGeometry(.5, .2, .3), toon(C.yellow)); s.position.set(-.1, H / 2 + .1, 0); g.add(s); }
    scene.add(g); return g; }
  // queues at the four stop lines (Japan drives on the left; lane 0 is the kerb lane)
  const LEN = { bus: 11, taxi: 4.6, car: 4.3, van: 5.2, truck: 7.6 };
  [["W", 0, 0, "taxi", "#1f6f4a"], ["W", 1, 0, "bus", "#e8e6df"], ["W", 0, 6, "car", "#c9ccd6"], ["W", 0, 12, "truck", "ad"], ["W", 1, 12.6, "taxi", "#ffc531"], ["W", 1, 18.6, "car", "#1b2440"], ["W", 0, 21.5, "van", "#f4f1ea"],
   ["N", 0, 0, "taxi", "#1b2440"], ["N", 1, 0, "car", "#e8432a"], ["N", 0, 6, "bus", "#e8e6df"], ["N", 1, 5.8, "van", "#f4f1ea"], ["N", 1, 12.4, "taxi", "#ffc531"], ["N", 0, 18.6, "car", "#3a7bd5"],
   ["E", 0, 0, "car", "#f4f1ea"], ["E", 1, 0, "taxi", "#1f6f4a"], ["E", 0, 5.8, "taxi", "#1b2440"], ["E", 1, 6, "bus", "#e8e6df"], ["E", 0, 11.8, "van", "#3a7bd5"],
   ["S", 0, 0, "bus", "#e8e6df"], ["S", 1, 0, "taxi", "#ffc531"], ["S", 2, 0, "taxi", "#1b2440"], ["S", 0, 12.6, "bus", "#e8e6df"], ["S", 1, 6, "taxi", "#1f6f4a"], ["S", 2, 6.2, "car", "#c9ccd6"], ["S", 1, 12, "taxi", "#1b2440"]]
    .forEach(([k, lane, back, kind, tint]) => { const s = slot(k, lane, back, LEN[kind]); vehicle(kind, s.x, s.z, s.hx, s.hz, tint); });
  // construction corner detail seen in the photos: cones and a checker barrel by the kerb
  const coneG = new THREE.ConeGeometry(.2, .72, 10), CONES = [];
  for (let k = 0; k < 5; k++) { const g = new THREE.Group(), c = new THREE.Mesh(coneG, toon(C.red)); c.position.y = .52; const bs = new THREE.Mesh(new THREE.BoxGeometry(.42, .05, .42), toon("#22232c")); bs.position.y = .185; const st = new THREE.Mesh(new THREE.CylinderGeometry(.115, .15, .16, 10), toon(C.white)); st.position.y = .5; g.add(c, bs, st); g.traverse((o) => { o.castShadow = true; }); scene.add(g); CONES.push(g); }
  const setSwap = (lay, cs) => CONES.forEach((c, k) => { c.position.set(13.2 + k * 1.15, 0, 27.3 - lay * (k * 1.5)); c.scale.setScalar(cs); });
  setSwap(0, 1);

  // ---------- flush the static buffers ----------
  for (const b of reg.values()) { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(b.pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(b.nrm, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(b.uv, 2));
    const m = new THREE.Mesh(g, b.mat); m.castShadow = b.cast && !b.glow; m.receiveShadow = b.receive && !b.glow; m.frustumCulled = false; scene.add(m); if (b.glow) GLOW.push(m); if (b.text) { m.userData.noLit = true; m.renderOrder = 5; } if (b.noink) NOINK.push(m); }

  // ---------- the people ----------
  const crowd = makeCrowd({ THREE, scene, toon, TICK, LOOP, onWalk, anchors, rnd, rr, pick });
  let tris = 0; for (const b of reg.values()) tris += b.pos.length / 9;
  console.log("city: static tris", tris, "materials", reg.size, "fence", fenceN, "walkers", crowd.count);
  return { setSwap, anchors, crowd, data };
}
