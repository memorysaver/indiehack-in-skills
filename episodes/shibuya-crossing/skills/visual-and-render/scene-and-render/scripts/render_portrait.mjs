// Portrait renderer derived from simcraft skills/video/perspective-illusion/templates/render_fast.mjs
// https://github.com/dotslashsimran/simcraft
// MIT License, Copyright (c) 2026 Simran Sachdeva. See ../../perspective-illusion/LICENSE.
//
// Adapted for this film: 1080×1920, default 36 s at 30 fps, optional ?ui=0 plate,
// SwiftShader-friendly flags, no machine-specific browser path (set CHROME if needed).
//
// node render_portrait.mjs scene.html out.mp4 [--preview] [--fps=30] [--from=0 --to=<LOOP from show.js>] [--mink=4] [--maxk=12] [--step=2.5] [--scale=1] [--ui=0]
import { chromium } from "playwright"; import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import { spawn } from "node:child_process";
const [page, out, ...rest] = process.argv.slice(2), dir = path.dirname(path.resolve(page)), PREVIEW = rest.includes("--preview");
const opt = (k, d) => { const a = rest.find((x) => x.startsWith(`--${k}=`)); return a ? +a.split("=")[1] : d; };
// Default --to is the loop length from LOOP in show.js next to the page (36 s on this film; 36 if unreadable).
const loopFromShow = () => { try { const m = fs.readFileSync(path.join(dir, "show.js"), "utf8").match(/export const LOOP\s*=\s*(\d+)/); return m ? +m[1] / 1000 : null; } catch { return null; } };
const FPS = opt("fps", 30), FROM = opt("from", 0), TO = opt("to", loopFromShow() ?? 36), STEP = opt("step", PREVIEW ? 8 : 2.5), MINK = opt("mink", PREVIEW ? 1 : 4), MAXK = opt("maxk", PREVIEW ? 4 : 12), SHUT = opt("shutter", .6), SCALE = opt("scale", PREVIEW ? .45 : 1);
const JIT = [[-.375, -.125], [.125, -.375], [.375, .125], [-.125, .375]], FF = process.env.FFMPEG || "ffmpeg";
const ctype = (f) => f.endsWith(".html") ? "text/html" : /\.m?js$/.test(f) ? "text/javascript" : f.endsWith(".png") ? "image/png" : f.endsWith(".svg") ? "image/svg+xml" : /\.(ttf|otf)$/.test(f) ? "font/ttf" : f.endsWith(".jpg") ? "image/jpeg" : f.endsWith(".json") ? "application/json" : "application/octet-stream";
const srv = http.createServer((q, r) => { const f = path.join(dir, decodeURIComponent(q.url.split("?")[0])); fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { "content-type": ctype(f) }); r.end(b); } }); }).listen(0);
const launch = { args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] };
if (process.env.CHROME) launch.executablePath = process.env.CHROME;
const b = await chromium.launch(launch), p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
p.on("pageerror", (e) => { console.error("[page]", e.message); process.exitCode = 1; });
const lang = (rest.find((x) => x.startsWith("--lang=")) || "--lang=en").slice(7);
if (opt("ui", 1) !== 0 && !fs.existsSync(path.join(dir, "locales", `${lang}.json`))) { console.error(`no locales/${lang}.json: pass --ui=0 for the picture plate (no locale needed), or copy a locale after the venue-cards interview`); await b.close(); srv.close(); process.exit(1); }
await p.goto(`http://localhost:${srv.address().port}/${path.basename(page)}?scale=${SCALE}&ui=${opt("ui", 1)}&sm=${opt("sm", 4096)}&lang=${lang}`); await p.waitForFunction(() => window.renderMany && window.READY === true && window.probe, null, { timeout: 120000 });
const n = Math.round((TO - FROM) * FPS), dt = 1000 / FPS, t0 = FROM * 1000;
const move = async (a, c) => { const [P, Q] = await p.evaluate(([a, c]) => [window.probe(a), window.probe(c)], [a, c]);
  let m = 0; P.forEach((u, i) => { const v = Q[i]; if (Math.abs(u[2]) < 1 && Math.abs(v[2]) < 1 && Math.abs(u[0]) < 900 && Math.abs(v[0]) < 900 && Math.abs(u[1]) < 1500 && Math.abs(v[1]) < 1500) m = Math.max(m, Math.hypot(u[0] - v[0], u[1] - v[1])); }); return m; };
const size = PREVIEW ? "540:960" : "1080:1920";
const ff = spawn(FF, ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(FPS), "-i", "-", "-vf", `scale=${size}:flags=lanczos:out_color_matrix=bt709:out_range=tv`, "-r", String(FPS),
  "-c:v", "libx264", "-preset", PREVIEW ? "veryfast" : "medium", "-crf", PREVIEW ? "23" : "11", "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv", "-movflags", "+faststart", "-frames:v", String(n), out], { stdio: ["pipe", "inherit", "inherit"] });
const done = new Promise((r) => ff.on("close", r)); let renders = 0; const T = Date.now();
for (let i = 0; i < n; i++) {
  const mid = t0 + i * dt, a = mid - dt * SHUT / 2, c = mid + dt * SHUT / 2, px = await move(a, c); let k = MINK; while (k < MAXK && px / k > STEP) k *= 2; k = Math.min(k, MAXK);
  const list = []; for (let j = 0; j < k; j++) { const jj = JIT[j % 4]; list.push([k === 1 ? mid : a + (j + .5) / k * (c - a), MINK > 1 || k > 1 ? jj[0] : 0, MINK > 1 || k > 1 ? jj[1] : 0]); }
  await p.evaluate((l) => window.renderMany(l), list); renders += k;
  const buf = await p.screenshot({ ...(PREVIEW ? { type: "jpeg", quality: 90 } : { type: "png" }), clip: { x: 0, y: 0, width: 1080, height: 1920 }, timeout: 0 });
  if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once("drain", r));
  if (i % 30 === 0) console.log(`[${FROM}-${TO}] frame ${i}/${n}  ${((Date.now() - T) / 1000).toFixed(0)}s  k=${k} px=${px.toFixed(1)}`); }
ff.stdin.end(); await done; console.log("done", out, "renders", renders, "in", ((Date.now() - T) / 60000).toFixed(1), "min"); await b.close(); srv.close();
