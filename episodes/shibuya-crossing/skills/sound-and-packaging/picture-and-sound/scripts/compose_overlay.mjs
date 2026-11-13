// compose_overlay.mjs — lettering overlay + mux, adapted in part from
// simcraft templates/render_fast.mjs (local HTTP server, content types,
// image2pipe). MIT License, Copyright (c) 2026 Simran Sachdeva.
// See skills/visual-and-render/perspective-illusion/LICENSE.
//
// Copy this file into the work directory (see the pipeline skill) and run:
//   node ./compose_overlay.mjs <lang> [--base=base.mp4] [--audio=audio/track.wav]
//        [--out=../out/shibuya-scramble_<lang>.mp4] [--force] [--overlay-only]
//        [--duration=36] [--crf=16] [--tail=ending.mp4] [--t=<seconds>]
//        [--from=<seconds>] [--base-start=<seconds>] [--no-audio] [--loop=<seconds>]
// Default output is ../out/shibuya-scramble_<lang>.mp4. Set FFMPEG, FFPROBE
// (falls back to FFMPEG's directory or "ffprobe") and CHROME as needed.
// Run from the episode work directory (scene.html, locales/, base.mp4).
// Film length: read from LOOP in ./show.js (this film: 36000 ms = 36 s), so a
// custom loop set in show.js needs no flag here; --loop=<seconds> overrides it,
// and 36 s is the fallback if show.js cannot be read.
//
// Trial a segment instead of the whole film:
//   --from=S         film second where the segment starts (default 0); --duration
//                    then defaults to the rest of the loop. The lettering is
//                    drawn at film time S onward, and the score is read from S.
//   --base-start=B   film second at which --base starts (default 0 = the full
//                    base.mp4). For a plate segment made with
//                    START=17 END=21 render_chunks.sh, pass --base-start=17.
//   --no-audio       picture + lettering only, no audio track; no score file
//                    needed (for trials before synth_score.py / STOP 5b).
//                    A finished edition should keep the score.
// A segment writes overlays/<lang>_<S>-<E>s.mov and, unless --out is given,
// ../out/shibuya-scramble_<lang>_<S>-<E>s.mp4, so it never replaces the edition.
//   node ./compose_overlay.mjs zh-TW --from=17 --duration=4 --base=base_17-21.mp4 --base-start=17 --no-audio
import { chromium } from "playwright"; import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import { spawn } from "node:child_process";
const [lang, ...rest] = process.argv.slice(2), dir = path.resolve(".");
const opt = (k, d) => { const a = rest.find((x) => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
if (!lang || !fs.existsSync(`locales/${lang}.json`)) { console.error("usage: node compose_overlay.mjs <lang>   (run from the work dir; needs locales/<lang>.json)"); process.exit(1); }
const loopFromShow = () => { try { const m = fs.readFileSync("show.js", "utf8").match(/export const LOOP\s*=\s*(\d+)/); return m ? +m[1] / 1000 : null; } catch { return null; } };
const LOOP_S = +opt("loop", String(loopFromShow() ?? 36)), FROM = +opt("from", "0"), BASE_START = +opt("base-start", "0"), NO_AUDIO = rest.includes("--no-audio");
const FPS = 30, DUR = +opt("duration", String(LOOP_S - FROM)), N = Math.round(FPS * DUR), FF = process.env.FFMPEG || "ffmpeg";
if (!(LOOP_S > 0)) { console.error(`bad loop length ${LOOP_S} (LOOP in show.js, or --loop)`); process.exit(1); }
if (!(FROM >= 0 && DUR > 0 && FROM + DUR <= LOOP_S + 1e-9)) { console.error(`--from and --duration must lie inside the ${LOOP_S} s loop (LOOP in show.js, or --loop; got from=${FROM}, duration=${DUR})`); process.exit(1); }
if (!(BASE_START >= 0 && BASE_START <= FROM)) { console.error(`--base-start (${BASE_START}) must be between 0 and --from (${FROM})`); process.exit(1); }
const SEG = FROM !== 0 || DUR !== LOOP_S, segTag = `${+FROM.toFixed(3)}-${+(FROM + DUR).toFixed(3)}s`;
const FFPROBE = process.env.FFPROBE || (FF !== "ffmpeg" && FF.endsWith("ffmpeg") ? FF.slice(0, -6) + "ffprobe" : "ffprobe");
const base = opt("base", "base.mp4"), audio = opt("audio", "audio/track.wav"), out = opt("out", SEG ? `../out/shibuya-scramble_${lang}_${segTag}.mp4` : `../out/shibuya-scramble_${lang}.mp4`), ov = SEG ? `overlays/${lang}_${segTag}.mov` : `overlays/${lang}.mov`;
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
  const T = Date.now(), tmp = `overlays/tmp_${lang}${SEG ? "_" + segTag : ""}.mov`, [ff, done] = run(["-f", "image2pipe", "-framerate", String(FPS), "-c:v", "png", "-i", "-", "-c:v", "png", "-pix_fmt", "rgba", "-frames:v", String(N), tmp], "pipe");
  for (let i = 0; i < N; i++) { await p.evaluate((ms) => window.render(ms), FROM * 1000 + i * 1000 / FPS); const buf = await p.screenshot({ type: "png", omitBackground: true, clip: { x: 0, y: 0, width: 1080, height: 1920 }, timeout: 0 }); if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once("drain", r)); if (i % 180 === 0) console.log(`[${lang}] lettering ${i}/${N}  ${((Date.now() - T) / 1000).toFixed(0)}s`); }
  ff.stdin.end(); const code = await done; await b.close(); srv.close(); if (code !== 0) { console.error("overlay encode failed"); process.exit(1); } fs.renameSync(tmp, ov); console.log("lettering layer", ov, ((Date.now() - T) / 60000).toFixed(1), "min");
}
if (rest.includes("--overlay-only")) process.exit(0);
if (!fs.existsSync(base)) { console.error("no picture yet:", base); process.exit(1); }
if (!NO_AUDIO && !fs.existsSync(audio)) { console.error(`no score yet: ${audio} (make it with synth_score.py after STOP 5b, or pass --no-audio for a picture + lettering trial)`); process.exit(1); }
const seek = (s) => (s > 0 ? ["-ss", String(s)] : []);
const tail = opt("tail", ""), tailDur = tail ? +(await new Promise((r) => { let o = ""; const pr = spawn(FFPROBE, ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", tail]); pr.stdout.on("data", (d) => { o += d; }); pr.on("close", () => r(o.trim())); })) : 0;
const tailIdx = NO_AUDIO ? 2 : 3;
const [, done] = run([...seek(FROM - BASE_START), "-i", base, "-i", ov, ...(NO_AUDIO ? [] : [...seek(FROM), "-i", audio]), ...(tail ? ["-i", tail] : []),
  "-filter_complex", "[0:v]scale=in_color_matrix=bt709:in_range=tv,format=gbrp[b];[1:v]format=gbrap[t];[b][t]overlay=format=gbrp[o];[o]scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" + (tail ? `,trim=duration=${DUR},setpts=PTS-STARTPTS[v0];[${tailIdx}:v]fps=30,format=yuv420p,setpts=PTS-STARTPTS[v1];[v0][v1]concat=n=2:v=1:a=0[v]` : "[v]") + (NO_AUDIO ? "" : ";[2:a]loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]"),
  "-map", "[v]", ...(NO_AUDIO ? ["-an"] : ["-map", "[a]"]), "-r", String(FPS), "-c:v", "libx264", "-preset", "slow", "-crf", opt("crf", "16"), "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv", ...(NO_AUDIO ? [] : ["-c:a", "aac", "-b:a", "256k"]), "-movflags", "+faststart", "-t", opt("t", String(DUR + tailDur)), out]);
const code = await done; console.log(code === 0 ? "done" : "ffmpeg failed", out); process.exit(code || 0);
