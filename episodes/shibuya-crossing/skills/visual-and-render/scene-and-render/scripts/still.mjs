// Still-frame helper derived from the same simcraft render path.
// MIT License, Copyright (c) 2026 Simran Sachdeva. See ../../perspective-illusion/LICENSE.
// Portrait 1080×1920. Set CHROME if you need a specific Chromium binary.
//
// node still.mjs scene.html name [--scale=.5] [--t=0,3000] [--ui=0] [--lang=en]
// --ui=0: picture only, no locale file needed. Otherwise locales/<lang>.json must exist.
import { chromium } from "playwright"; import http from "node:http"; import fs from "node:fs"; import path from "node:path";
const [page, name, ...rest] = process.argv.slice(2), dir = path.dirname(path.resolve(page));
const opt = (k, d) => { const a = rest.find((x) => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
const ctype = (f) => f.endsWith(".html") ? "text/html" : /\.m?js$/.test(f) ? "text/javascript" : f.endsWith(".png") ? "image/png" : f.endsWith(".svg") ? "image/svg+xml" : /\.(ttf|otf)$/.test(f) ? "font/ttf" : f.endsWith(".jpg") ? "image/jpeg" : f.endsWith(".json") ? "application/json" : "application/octet-stream";
const srv = http.createServer((q, r) => { const f = path.join(dir, decodeURIComponent(q.url.split("?")[0])); fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { "content-type": ctype(f) }); r.end(b); } }); }).listen(0);
// --ui=0 (picture only) needs no locale. With lettering on, fail fast instead of timing out.
if (opt("ui", "1") !== "0" && !fs.existsSync(path.join(dir, "locales", `${opt("lang", "en")}.json`))) { console.error(`no locales/${opt("lang", "en")}.json next to ${path.basename(page)}: pass --ui=0 for picture-only stills, or copy a locale after the venue-cards interview`); srv.close(); process.exit(1); }
const launch = { args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] };
if (process.env.CHROME) launch.executablePath = process.env.CHROME;
const b = await chromium.launch(launch);
const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
p.on("pageerror", (e) => { console.error("[page]", e.message); process.exitCode = 1; });
const T0 = Date.now(); await p.goto(`http://localhost:${srv.address().port}/${path.basename(page)}?scale=${opt("scale", ".5")}&ui=${opt("ui", "1")}&lang=${opt("lang", "en")}&sm=${opt("sm", "4096")}`);
try { await p.waitForFunction(() => window.READY === true, null, { timeout: 60000 }); } catch (e) { console.error("not ready:", e.message.slice(0, 200)); await b.close(); srv.close(); process.exit(1); }
console.log("load", Date.now() - T0, "ms");
const fr = await p.$("#frame"), q = +opt("q", "82"), aa = +opt("aa", "1");
const JIT = [[-.375, -.125], [.125, -.375], [.375, .125], [-.125, .375]];
const stills = path.join(dir, "stills"); fs.mkdirSync(stills, { recursive: true });
const snap = async (t, tag) => {
  if (aa > 1) await p.evaluate(([t, J]) => window.renderMany(J.map((j) => [t, j[0], j[1]])), [t, JIT.slice(0, aa)]);
  else await p.evaluate((ms) => window.render(ms), t);
  await fr.screenshot({ path: path.join(stills, `${name}_${tag}.jpg`), type: "jpeg", quality: q });
  console.log("wrote", `${name}_${tag}.jpg`);
};
for (const t of opt("t", "0").split(",").map(Number)) await snap(t, String(t));
await b.close(); srv.close();
