// Copyright (c) 2026 indiehack in
// SPDX-License-Identifier: MIT

// The all-walk phase: a cast of walkers crossing on the five zebra crossings and along the pavements, plus people standing
// around Hachiko, at the corners and on the MAG8 roof deck. Everything is a pure function of time and loops in LOOP ms.
import { CROSS } from "./paint.js";

export function makeCrowd({ THREE, scene, toon, TICK, LOOP, onWalk, anchors, rnd, rr, pick }) {
  // where people go after stepping off each end of a crossing (pavement lines traced beside the PLATEAU footprints; doors end inside a building)
  const HK = [[[6, 34], [14, 52], [22, 66]], [[-4, 32], [-14, 42], [-24, 54]], [[12, 31], [26, 41], [40, 51]], [[0, 30], [8, 46], [20, 64]]];
  const QF = [[[9, -18], [12.6, -25.6]], [[0, -22], [-3, -46], [-5, -70], [-7, -94]], [[21, -17.5], [37, -31], [52, -44], [66, -56]], [[10, -19], [13.4, -26]]];
  const EK = [[[-31, -15], [-41, -20.5], [-53, -30.5], [-70, -46], [-84, -60]], [[-30, -4], [-40, -1.5], [-52, 10], [-64, 21]], [[-33, -11], [-42.8, -12]]];
  const NW = [[[-13.5, -30], [-10.6, -41.4]], [[-7, -30], [-4.2, -46], [-6, -70], [-8, -94]], [[-13, -27], [-17, -36], [-38, -50], [-52, -62]]];
  const MG = [[[30, 10], [35, 8]], [[27, 17], [36, 26], [50, 37], [62, 47]], [[29, 6], [31.5, .2], [45, -12], [62, -26]]];
  const ENDS = { diag: [HK, QF], W: [EK, NW], S: [EK, HK], E: [HK, MG], N: [QF, MG] };
  const WEIGHT = [["diag", 30], ["S", 20], ["W", 18], ["E", 16], ["N", 16]];
  const pickCross = () => { let r = rnd() * 100; for (const [k, w] of WEIGHT) { if ((r -= w) < 0) return k; } return "diag"; };
  const plen = (p) => { let L = 0; for (let i = 1; i < p.length; i++) L += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return L; };
  const at = (p, s) => { for (let i = 1; i < p.length; i++) { const dx = p[i][0] - p[i - 1][0], dz = p[i][1] - p[i - 1][1], l = Math.hypot(dx, dz); if (s <= l || i === p.length - 1) { const t = l ? s / l : 0; return [p[i - 1][0] + dx * t, p[i - 1][1] + dz * t, dx / (l || 1), dz / (l || 1)]; } s -= l; } };
  const offset = (p, lats) => p.map((q, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1; return [q[0] - dz / l * lats[i], q[1] + dx / l * lats[i]]; });

  const people = [];
  const COATS = ["#1b2440", "#22232c", "#3a3f55", "#6b7086", "#c9b89a", "#8a6f4d", "#f4f1ea", "#5a6b4a", "#7a2f3a", "#2f5d8a", "#d9d6cf", "#e8432a", "#ffc531", "#3a7bd5", "#e77fa3", "#19b5a5"], COATW = [9, 9, 7, 6, 6, 4, 6, 3, 3, 4, 4, 2, 1.5, 2, 1.5, 1];
  const PANTS = ["#22232c", "#1b2440", "#3d4a6b", "#55607a", "#c9b89a", "#6b5a4a", "#e9e4d6"], HAIR = ["#16161c", "#16161c", "#2a1e18", "#4a3526", "#8a6a3a", "#d9d6cf"], SKIN = ["#f1c9a5", "#e6b58e", "#f6d7ba", "#c9905f"];
  const wpick = (a, w) => { let s = 0; for (const x of w) s += x; let r = rnd() * s; for (let i = 0; i < a.length; i++) { if ((r -= w[i]) < 0) return a[i]; } return a[0]; };
  const cast = () => ({ h: rr(.9, 1.1), coat: wpick(COATS, COATW), pants: pick(PANTS), hair: pick(HAIR), skin: pick(SKIN), long: rnd() < .3, bag: rnd() < .35, bagC: pick(["#22232c", "#8a6f4d", "#e8432a", "#ffc531", "#3a7bd5", "#f4f1ea"]) });
  // walkers on the crossings
  const NWALK = 330;
  for (let i = 0; i < NWALK; i++) { const k = pickCross(), c = CROSS[k], fwd = rnd() < .5, A = fwd ? c.a : c.b, B = fwd ? c.b : c.a, [ea, eb] = fwd ? ENDS[k] : [ENDS[k][1], ENDS[k][0]];
    const pre = pick(ea), post = pick(eb), lat = rr(-1, 1) * (c.w / 2 - .5), pts = [...pre.slice().reverse(), A, B, ...post], lats = pts.map((_, j) => (j === pre.length || j === pre.length + 1) ? lat : lat * .32 + rr(-.5, .5));
    const path = offset(pts, lats), Lpre = plen(path.slice(0, pre.length + 1)), Lc = plen(path.slice(pre.length, pre.length + 2)), Lpost = plen(path.slice(pre.length + 1));
    const speed = rr(1.15, 1.62); let L = speed * LOOP / 1000, rest = L - Lc, a0 = Math.min(Lpre, rest * rr(.3, .7)), b0 = Math.min(Lpost, rest - a0); a0 = Math.min(Lpre, rest - b0); L = a0 + Lc + b0;
    people.push({ ...cast(), path, s0: Lpre - a0, L, phase: rnd(), cycles: Math.max(8, Math.round(L / 1.42)), y: 0, walk: true }); }
  // pavement strollers along the avenues
  const LINES = [[[-31, -15], [-41, -20.5], [-53, -30.5], [-70, -46], [-86, -62]], [[-13, -27], [-17, -36], [-38, -50], [-54, -64]], [[21, -17.5], [37, -31], [52, -44], [68, -58]], [[29, 6], [31.5, .2], [45, -12], [64, -28]], [[27, 17], [36, 26], [50, 37], [64, 48]], [[-30, -4], [-40, -1.5], [-52, 10], [-66, 23]], [[-2, -24], [-3.6, -46], [-5.5, -70], [-7.5, -96]], [[-8, 28], [2, 40], [12, 54], [20, 66]], [[14, 30], [26, 40], [40, 50]]];
  for (let i = 0; i < 120; i++) { let line = pick(LINES); if (rnd() < .5) line = line.slice().reverse(); const lat = rr(-1.3, 1.3), path = offset(line, line.map(() => lat + rr(-.3, .3))), Lmax = plen(path), speed = rr(1.0, 1.5), L = Math.min(Lmax, speed * LOOP / 1000);
    people.push({ ...cast(), path, s0: rr(0, Lmax - L), L, phase: rnd(), cycles: Math.max(6, Math.round(L / 1.4)), y: 0, walk: true }); }
  // people standing: round Hachiko, on the plaza, at the corners, on the MAG8 deck
  const stand = (x, z, y = 0, face = null) => people.push({ ...cast(), x, z, y, yaw: face ?? rr(0, 6.28), walk: false });
  for (let i = 0; i < 26; i++) { const a = rr(0, 6.28), r = rr(2.2, 5.5); const x = anchors.hachiko.x + Math.cos(a) * r, z = anchors.hachiko.z + Math.sin(a) * r; if (onWalk(x, z)) stand(x, z, 0, Math.atan2(anchors.hachiko.x - x, anchors.hachiko.z - z)); }
  for (let i = 0; i < 150; i++) { const x = rr(-24, 40), z = rr(27, 62); if (onWalk(x, z) && people.length < NWALK + 120 + 26 + 60) stand(x, z); }
  for (const [cx, cz, r, n] of [[-27, -6, 5, 10], [-13, -27, 5, 10], [9, -16, 5, 12], [28, 10, 4.5, 9], [0, -30, 4, 6]]) for (let i = 0; i < n * 3; i++) { const x = cx + rr(-r, r), z = cz + rr(-r, r); if (onWalk(x, z) && i < n * 2) stand(x, z); }
  for (const [x, z] of anchors.mag8deck.pts) stand(x, z, anchors.mag8deck.y, Math.atan2(5 - x, 8 - z) + rr(-.4, .4));

  // ---------- instanced figure parts ----------
  const N = people.length, white = toon("#ffffff");
  const G = {   /* kept lean: on a software renderer the crowd's triangles are most of the per-frame cost */
    leg: new THREE.CylinderGeometry(.082, .058, .86, 6, 1, true).translate(0, -.43, 0), arm: new THREE.CylinderGeometry(.05, .036, .6, 5, 1, true).translate(0, -.3, 0),
    torso: new THREE.CapsuleGeometry(.165, .36, 2, 7).scale(1, 1, .72).translate(0, 1.13, 0), coat: new THREE.CylinderGeometry(.15, .225, .52, 7, 1, true).scale(1, 1, .74).translate(0, .68, 0),
    head: new THREE.SphereGeometry(.108, 8, 6).scale(.94, 1.08, 1).translate(0, 1.6, 0), hair: new THREE.SphereGeometry(.119, 8, 4, 0, Math.PI * 2, 0, Math.PI * .5).rotateX(-.55).translate(0, 1.615, -.012), bag: new THREE.BoxGeometry(.3, .36, .14).translate(0, 1.16, -.19),
  };
  { let t = 0; for (const k in G) t += (G[k].index ? G[k].index.count : G[k].attributes.position.count) / 3 * (k === "leg" || k === "arm" ? 2 : 1); console.log("city: tris per figure", t); }
  const mk = (g) => { const m = new THREE.InstancedMesh(g, white, N); m.castShadow = true; m.receiveShadow = false; m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(m); return m; };
  const M = { legL: mk(G.leg), legR: mk(G.leg), armL: mk(G.arm), armR: mk(G.arm), torso: mk(G.torso), coat: mk(G.coat), head: mk(G.head), hair: mk(G.hair), bag: mk(G.bag) };
  const col = new THREE.Color();
  people.forEach((p, i) => { const set = (m, c) => m.setColorAt(i, col.set(c)); set(M.legL, p.pants); set(M.legR, p.pants); set(M.armL, p.coat); set(M.armR, p.coat); set(M.torso, p.coat); set(M.coat, p.coat); set(M.head, p.skin); set(M.hair, p.hair); set(M.bag, p.bagC); });
  Object.values(M).forEach((m) => { m.instanceColor.needsUpdate = true; });
  const base = new THREE.Matrix4(), loc = new THREE.Matrix4(), out = new THREE.Matrix4(), rot = new THREE.Matrix4(), ZERO = new THREE.Matrix4().makeScale(0, 0, 0), P3 = new THREE.Vector3(), S3 = new THREE.Vector3(), Qt = new THREE.Quaternion(), E = new THREE.Euler();
  const part = (m, i, x, y, z, rx) => { loc.makeRotationX(rx); loc.setPosition(x, y, z); out.multiplyMatrices(base, loc); m.setMatrixAt(i, out); };
  const sm = (t) => t * t * (3 - 2 * t);
  TICK.push((ms) => { const T = ms / LOOP;
    for (let i = 0; i < N; i++) { const p = people[i]; let x, z, yaw, sc = p.h, sw = 0, bob = 0;
      if (p.walk) { const u = (T + p.phase) % 1, s = u * p.L, [px, pz, dx, dz] = at(p.path, p.s0 + s); x = px; z = pz; yaw = Math.atan2(dx, dz); const edge = Math.min(s, p.L - s); sc *= sm(Math.min(1, edge / 1.3)); const ph = (T + p.phase) * p.cycles * Math.PI * 2; sw = Math.sin(ph) * .52; bob = Math.abs(Math.cos(ph)) * .035; }
      else { x = p.x; z = p.z; yaw = p.yaw; }
      if (sc < .02) { for (const k in M) M[k].setMatrixAt(i, ZERO); continue; }
      base.compose(P3.set(x, p.y + bob * sc, z), Qt.setFromEuler(E.set(p.walk ? .05 : 0, yaw, 0, "YXZ")), S3.set(sc, sc, sc));
      part(M.legL, i, .09, .86, 0, sw); part(M.legR, i, -.09, .86, 0, -sw); part(M.armL, i, .2, 1.43, 0, -sw * .8); part(M.armR, i, -.2, 1.43, 0, sw * .8);
      M.torso.setMatrixAt(i, base); M.head.setMatrixAt(i, base); M.hair.setMatrixAt(i, base); M.coat.setMatrixAt(i, p.long ? base : ZERO); M.bag.setMatrixAt(i, p.bag ? base : ZERO); }
    for (const k in M) M[k].instanceMatrix.needsUpdate = true; });
  return { count: N };
}
