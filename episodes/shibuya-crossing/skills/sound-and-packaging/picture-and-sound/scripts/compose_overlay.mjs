// compose_overlay.mjs — lettering overlay + mux, adapted in part from
// simcraft templates/render_fast.mjs (local HTTP server, content types,
// image2pipe). MIT License, Copyright (c) 2026 Simran Sachdeva.
// See skills/visual-and-render/perspective-illusion/LICENSE.
//
// Copy this file into the work directory (see the pipeline skill) and run:
//   node ./compose_overlay.mjs <lang> [--base=base.mp4] [--audio=audio/track.wav]
//        [--out=../out/shibuya-scramble_<lang>.mp4] [--force] [--overlay-only]
//        [--duration=36] [--crf=16] [--tail=ending.mp4] [--t=<seconds>]
// Default output is ../out/shibuya-scramble_<lang>.mp4. Set FFMPEG, FFPROBE
// (falls back to FFMPEG's directory or "ffprobe") and CHROME as needed.
// Run from the episode work directory (scene.html, locales/, base.mp4).
import { chromium } from "playwright"; import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import { spawn } from "node:child_process";
const [lang, ...rest] = process.argv.slice(2), dir = path.resolve(".");
const opt = (k, d) => { const a = rest.find((x) => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
if (!lang || !fs.existsSync(`locales/${lang}.json`)) { console.error("usage: node compose_overlay.mjs <lang>   (run from the work dir; needs locales/<lang>.json)"); process.exit(1); }
const FPS = 30, DUR = +opt("duration", "36"), N = FPS * DUR, FF = process.env.FFMPEG || "ffmpeg";
const FFPROBE = process.env.FFPROBE || (FF !== "ffmpeg" && FF.endsWith("ffmpeg") ? FF.slice(0, -6) + "ffprobe" : "ffprobe");
const base = opt("base", "base.mp4"), audio = opt("audio", "audio/track.wav"), out = opt("out", `../out/shibuya-scramble_${lang}.mp4`), ov = `overlays/${lang}.mov`;
fs.mkdirSync("overlays", { recursive: true });
fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
const run = (args, stdin = "ignore") => { const ff = spawn(FF, ["-y", "-loglevel", "error", ...args], { stdio: [stdin, "inherit", "inherit"] }); return [ff, new Promise((r) => ff.on("close", r))]; };
const newer = (a, ...bs) => fs.existsSync(a) && bs.every((b) => fs.existsSync(b) && fs.statSync(a).mtimeMs > fs.statSync(b).mtimeMs);
if (rest.includes("--force") || !newer(ov, `locales/${lang}.json`, "show.js")) {
  const ctype = (f) => f.endsWith(".html") ? "text/html" : /\.m?js$/.test(f) ? "text/javascript" : f.endsWith(".png") ? "image/png" : f.endsWith(".svg") ? "image/svg+xml" : /\.(ttf|otf)$/.test(f) ? "font/ttf" : f.endsWith(".json") ? "application/json" : "application/octet-stream";
  const srv = http.createServer((q, r) => { const f = path.join(dir, decodeURIComponent(q.url.split("?")[0])); fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { "content-type": ctype(f) }); r.end(b); } }); }).listen(0);
  const launch = { args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] };
  if (process.env.CHROME) launch.executablePath = process.env.CHROME;
  const b = await chromium.launch(launch), p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on("pageerror", (e) => { console.error("[page]", e.message); process.exitCode = 1; });
  await p.goto(`http://localhost:${srv.address().port}/scene.html?uionly=1&scale=.25&sm=256&lang=${lang}`); await p.waitForFunction(() => window.READY === true, null, { timeout: 120000 });
  const T = Date.now(), tmp = `overlays/tmp_${lang}.mov`, [ff, done] = run(["-f", "image2pipe", "-framerate", String(FPS), "-c:v", "png", "-i", "-", "-c:v", "png", "-pix_fmt", "rgba", "-frames:v", String(N), tmp], "pipe");
  for (let i = 0; i < N; i++) { await p.evaluate((ms) => window.render(ms), i * 1000 / FPS); const buf = await p.screenshot({ type: "png", omitBackground: true, clip: { x: 0, y: 0, width: 1080, height: 1920 }, timeout: 0 }); if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once("drain", r)); if (i % 180 === 0) console.log(`[${lang}] lettering ${i}/${N}  ${((Date.now() - T) / 1000).toFixed(0)}s`); }
  ff.stdin.end(); const code = await done; await b.close(); srv.close(); if (code !== 0) { console.error("overlay encode failed"); process.exit(1); } fs.renameSync(tmp, ov); console.log("lettering layer", ov, ((Date.now() - T) / 60000).toFixed(1), "min");
}
if (rest.includes("--overlay-only")) process.exit(0);
if (!fs.existsSync(base)) { console.error("no picture yet:", base); process.exit(1); }
const tail = opt("tail", ""), tailDur = tail ? +(await new Promise((r) => { let o = ""; const pr = spawn(FFPROBE, ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", tail]); pr.stdout.on("data", (d) => { o += d; }); pr.on("close", () => r(o.trim())); })) : 0;
const [, done] = run(["-i", base, "-i", ov, "-i", audio, ...(tail ? ["-i", tail] : []),
  "-filter_complex", "[0:v]scale=in_color_matrix=bt709:in_range=tv,format=gbrp[b];[1:v]format=gbrap[t];[b][t]overlay=format=gbrp[o];[o]scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" + (tail ? `,trim=duration=${DUR},setpts=PTS-STARTPTS[v0];[3:v]fps=30,format=yuv420p,setpts=PTS-STARTPTS[v1];[v0][v1]concat=n=2:v=1:a=0[v]` : "[v]") + ";[2:a]loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]",
  "-map", "[v]", "-map", "[a]", "-r", String(FPS), "-c:v", "libx264", "-preset", "slow", "-crf", opt("crf", "16"), "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv", "-c:a", "aac", "-b:a", "256k", "-movflags", "+faststart", "-t", opt("t", String(DUR + tailDur)), out]);
const code = await done; console.log(code === 0 ? "done" : "ffmpeg failed", out); process.exit(code || 0);
