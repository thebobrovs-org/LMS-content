#!/usr/bin/env node
/**
 * Build an explainer video from its source folder, explainers/<media name>/ (script.json and scenes.html).
 *
 *   node skills/lms-authoring-explainer-videos/scripts/build.mjs <media name> preview   # narrate, check the layout, screenshot each scene
 *   node skills/lms-authoring-explainer-videos/scripts/build.mjs <media name> full      # … then render, master, caption and publish to media/
 *
 * Needs python3 with kokoro-onnx and soundfile (model files in $KOKORO_DIR, default /tmp/kokoro), ffmpeg, and the
 * repo's Playwright Chromium. `full` writes media/<name>.mp4, .vtt and .jpg and explainers/<name>/build.json, which
 * the content gate checks (pipeline/explainers.mjs). It refuses to publish when the layout check finds a problem.
 */
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { parseFrontmatter as matter } from "../../../pipeline/frontmatter.mjs";
import { BAR, buildVtt, lessonCodeHash, sha256, DISCLOSURE } from "../../../pipeline/explainers.mjs";
import { embedCaptions } from "./embed-captions.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../../..");
const [name, mode = "preview"] = process.argv.slice(2);
if (!name || !["preview", "full"].includes(mode)) { console.error("usage: build.mjs <media name> preview|full"); process.exit(2); }
const SRC = path.join(ROOT, "explainers", name);
const OUT = process.env.EXPLAINER_BUILD_DIR ? path.join(process.env.EXPLAINER_BUILD_DIR, name) : path.join(os.tmpdir(), "explainer-build", name);
fs.mkdirSync(OUT, { recursive: true });
const FPS = 30, W = 1920, H = 1080, CAPTION_SAFE = H - 140;

const run = (cmd, args, opts = {}) => {
  const r = spawnSync(cmd, args, { encoding: "utf8", maxBuffer: 1 << 26, ...opts });
  if (r.status !== 0) { console.error(r.stderr || r.stdout); throw new Error(`${cmd} failed`); }
  return r;
};

// 1. Narrate, unless the narration is newer than the script and the pronunciations.
const script = JSON.parse(fs.readFileSync(path.join(SRC, "script.json"), "utf8"));
const mtime = (f) => (fs.existsSync(f) ? fs.statSync(f).mtimeMs : 0);
if (mtime(path.join(OUT, "timeline.json")) < Math.max(mtime(path.join(SRC, "script.json")), mtime(path.join(HERE, "pronunciations.json")), mtime(path.join(HERE, "narrate.py")))) {
  run("python3", [path.join(HERE, "narrate.py"), SRC, OUT], { stdio: "inherit" });
}
const timeline = JSON.parse(fs.readFileSync(path.join(OUT, "timeline.json"), "utf8"));

// 2. The page: the template with this video's header and scenes.
const page = fs.readFileSync(path.join(HERE, "template.html"), "utf8")
  .replace("{{HEADER_PATH}}", () => script.header.path)
  .replace("{{HEADER}}", () => script.header.text)
  .replace("{{SCENES}}", () => fs.readFileSync(path.join(SRC, "scenes.html"), "utf8"));
fs.writeFileSync(path.join(OUT, "page.html"), page);

// 3. The layout check, at the end of every beat: text size, contrast, the caption-safe area, overflow.
function audit(safe) {
  const parse = (c) => { const m = c.match(/[\d.]+/g).map(Number); return { r: m[0], g: m[1], b: m[2], a: m[3] ?? 1 }; };
  const lum = ({ r, g, b }) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const over = (top, bot) => ({ r: top.r * top.a + bot.r * (1 - top.a), g: top.g * top.a + bot.g * (1 - top.a), b: top.b * top.a + bot.b * (1 - top.a), a: 1 });
  const shown = (el) => { let o = 1; for (let e = el; e && e !== document.body; e = e.parentElement) { const cs = getComputedStyle(e); if (cs.visibility === "hidden" || cs.display === "none") return 0; o *= +cs.opacity; } return o; };
  const background = (el) => { const layers = []; for (let e = el; e; e = e.parentElement) { const c = parse(getComputedStyle(e).backgroundColor); if (c.a > 0) layers.push(c); if (c.a >= 1) break; } let bg = { r: 11, g: 18, b: 34, a: 1 }; for (const l of layers.reverse()) bg = over(l, bg); return bg; };
  const out = { minPx: Infinity, minContrast: Infinity, problems: [] };
  const walker = document.createTreeWalker(document.querySelector("body"), NodeFilter.SHOW_TEXT);
  for (let n; (n = walker.nextNode());) {
    const el = n.parentElement; if (!n.textContent.trim() || !el.closest(".scene") || el.closest("script,style")) continue;
    if (el.closest("[data-dim]") || shown(el) < 0.98) continue;
    const cs = getComputedStyle(el); const px = Math.round(parseFloat(cs.fontSize) * (el.currentCSSZoom ?? 1) * 10) / 10;
    const fg = parse(cs.color), bg = background(el); const L1 = lum(over(fg, bg)), L2 = lum(bg);
    const ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
    const label = `${el.closest(".scene").id}: "${n.textContent.trim().slice(0, 40)}"`;
    out.minPx = Math.min(out.minPx, px); out.minContrast = Math.min(out.minContrast, ratio);
    if (px < 24) out.problems.push(`${label} is ${px} px`);
    if (ratio < 4.5) out.problems.push(`${label} has contrast ${ratio.toFixed(2)}:1`);
    const range = document.createRange(); range.selectNodeContents(n); const r = range.getBoundingClientRect();
    if (r.width && (r.bottom > safe || r.right > 1920 - 30 || r.left < 30 || r.top < 30)) out.problems.push(`${label} is outside the frame or in the caption area (bottom ${Math.round(r.bottom)})`);
  }
  for (const el of document.querySelectorAll(".scene .card, .scene .code, .scene .term, .scene .chip, .scene td")) {
    if (shown(el) < 0.98) continue;
    if (el.scrollWidth > el.clientWidth + 2 || el.scrollHeight > el.clientHeight + 2) out.problems.push(`${el.closest(".scene").id}: text overflows its box ("${el.textContent.trim().slice(0, 40)}")`);
  }
  return out;
}

const browser = await chromium.launch();
const tab = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
await tab.addInitScript((tl) => { window.__TL = tl; }, timeline);
const errors = [];
tab.on("pageerror", (e) => errors.push(e.message));
await tab.goto("file://" + path.join(OUT, "page.html"));
await tab.evaluate(() => document.fonts.ready);
if (errors.length) { console.error(errors.join("\n")); process.exit(1); }
const layout = { minTextPx: Infinity, minContrast: Infinity, problems: [] };
const aiBadge = await tab.evaluate(() => { const b = document.querySelector("[data-ai-badge]"); if (!b) return false; const r = b.getBoundingClientRect(); return r.width > 0 && r.bottom <= 1080 && r.right <= 1920 && getComputedStyle(b).visibility !== "hidden"; });
if (!aiBadge) layout.problems.push("the AI-generated badge is missing from the frame (scripts/template.html)");
for (const s of timeline.scenes) {
  const times = [...s.beats.map((b) => b.t + b.d), s.end - 0.25];
  for (const t of times) {
    await tab.evaluate((t) => setTime(t), t);
    const a = await tab.evaluate(audit, CAPTION_SAFE);
    layout.minTextPx = Math.min(layout.minTextPx, a.minPx);
    layout.minContrast = Math.min(layout.minContrast, a.minContrast);
    for (const p of a.problems) if (!layout.problems.includes(p)) layout.problems.push(p);
  }
  await tab.evaluate((t) => setTime(t), s.end - 0.25);
  await tab.screenshot({ path: path.join(OUT, `scene_${s.id}.png`) });
}
layout.minContrast = Math.round(layout.minContrast * 100) / 100;
// How much each slide was scaled to fill the frame, and which still leave much of it empty.
const fit = await tab.evaluate(() => [...document.querySelectorAll(".scene:not(.open)")].map((s) => [s.id, +s.dataset.fit, +s.dataset.fill]));
layout.fit = Object.fromEntries(fit.map(([id, z]) => [id, z]));
const sparse = fit.filter(([, , fill]) => fill < 0.6).map(([id, , fill]) => `${id} (${Math.round(fill * 100)}%)`);
// A contact sheet of every scene's last frame, to look over in one image.
const sheet = await browser.newPage({ viewport: { width: 1600, height: 450 * Math.ceil(timeline.scenes.length / 2) } });
await sheet.setContent(`<body style="margin:0;display:grid;grid-template-columns:800px 800px;background:#000">${timeline.scenes.map((s) => `<img src="data:image/png;base64,${fs.readFileSync(path.join(OUT, `scene_${s.id}.png`)).toString("base64")}" style="width:800px;height:450px">`).join("")}</body>`);
await sheet.waitForLoadState("load");
await sheet.screenshot({ path: path.join(OUT, "sheet.png") });
console.log(`layout: smallest text ${layout.minTextPx} px, lowest contrast ${layout.minContrast}:1, ${layout.problems.length} problem(s)`);
for (const p of layout.problems) console.log("  ✗ " + p);
console.log(`fit: ${fit.map(([id, z]) => `${id} ×${z}`).join(" · ")}`);
if (sparse.length) console.log(`  ! sparse slides, under 60% of the frame even scaled up: ${sparse.join(", ")}; add a visual or merge the scene`);
console.log(`narration ${timeline.total.toFixed(1)} s · contact sheet ${path.join(OUT, "sheet.png")}`);
if (!Number.isFinite(layout.minTextPx)) layout.problems.push("the layout check found no text on any slide");
if (mode === "preview") { await browser.close(); process.exit(0); }
if (layout.problems.length) { await browser.close(); console.error("Not publishing: fix the layout problems first."); process.exit(1); }

// 4. Render: a frame is re-shot only when the page's animation state changes.
const raw = path.join(OUT, "raw.mp4");
const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "mjpeg", "-i", "-", "-i", path.join(OUT, "voice.wav"),
  "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p", "-c:a", "pcm_s16le", "-shortest", raw.replace(".mp4", ".mov")], { stdio: ["pipe", "inherit", "inherit"] });
const N = Math.ceil(timeline.total * FPS);
let last = null, lastSig = null;
for (let i = 0; i < N; i++) {
  const sig = await tab.evaluate((t) => setTime(t), i / FPS);
  if (sig !== lastSig) { last = await tab.screenshot({ type: "jpeg", quality: 92 }); lastSig = sig; }
  if (!ff.stdin.write(last)) await new Promise((r) => ff.stdin.once("drain", r));
  if (i % 1800 === 0) console.log(`frame ${i} / ${N}`);
}
ff.stdin.end();
await new Promise((r) => ff.on("close", r));
await browser.close();

// 5. Master: two-pass loudness normalisation to the bar, then the delivery encode.
const L = BAR.loudness;
const filter = `loudnorm=I=${L.integrated}:TP=${L.maxTruePeak - 0.5}:LRA=7`;
const measure = (file, af) => {
  const r = run("ffmpeg", ["-hide_banner", "-nostats", "-i", file, "-af", `${af}:print_format=json`, "-f", "null", "-"]);
  return JSON.parse(r.stderr.slice(r.stderr.lastIndexOf("{"), r.stderr.lastIndexOf("}") + 1));
};
const m = measure(raw.replace(".mp4", ".mov"), filter);
const media = path.join(ROOT, "media");
const mp4 = path.join(media, `${name}.mp4`), vtt = path.join(media, `${name}.vtt`), jpg = path.join(media, `${name}.jpg`);
run("ffmpeg", ["-y", "-loglevel", "error", "-i", raw.replace(".mp4", ".mov"),
  "-af", `${filter}:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true,alimiter=limit=${(10 ** ((L.maxTruePeak - 1) / 20)).toFixed(3)}:level=disabled`, // the limiter keeps AAC overshoot under the true-peak bar
  "-c:v", "libx264", "-preset", "slow", "-crf", "26", "-tune", "animation", "-pix_fmt", "yuv420p",
  "-c:a", "aac", "-b:a", "128k", "-ar", "48000", "-ac", "1", "-movflags", "+faststart", mp4]);
const final = measure(mp4, filter);
const duration = Number(run("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", mp4]).stdout.trim());

// 6. Captions (the script word for word) and the poster (the cold open's last frame).
fs.writeFileSync(vtt, buildVtt(script, timeline));
embedCaptions(mp4, vtt);
const open = timeline.scenes[0];
run("ffmpeg", ["-y", "-loglevel", "error", "-ss", String(open.end - 0.3), "-i", mp4, "-frames:v", "1", "-vf", "scale=1280:-1", "-q:v", "4", jpg]);

const lesson = matter(fs.readFileSync(path.join(ROOT, "topics", `${script.topic}.mdx`), "utf8"));
const build = {
  topic: script.topic,
  duration: Math.round(duration * 100) / 100,
  files: Object.fromEntries([["mp4", mp4], ["vtt", vtt], ["poster", jpg]].map(([k, f]) => [k, { sha256: sha256(fs.readFileSync(f)), bytes: fs.statSync(f).size }])),
  loudness: { integrated: Number(final.input_i), truePeak: Number(final.input_tp) },
  layout,
  captions: { embedded: true },
  aiBadge,
  disclosure: DISCLOSURE,
  lessonCodeHash: lessonCodeHash(lesson.content),
  tools: Object.fromEntries(["narrate.py", "pronunciations.json", "template.html", "build.mjs"].map((f) => [f, sha256(fs.readFileSync(path.join(HERE, f))).slice(0, 12)])),
};
fs.writeFileSync(path.join(SRC, "build.json"), JSON.stringify(build, null, 2) + "\n");
const mmss = `${Math.floor(duration / 60)}:${String(Math.round(duration % 60)).padStart(2, "0")}`;
console.log(`published ${path.relative(ROOT, mp4)} (${(build.files.mp4.bytes / 1e6).toFixed(1)} MB, ${mmss}, ${build.loudness.integrated} LUFS, peak ${build.loudness.truePeak} dBTP)`);
console.log(`\nexplainer:\n  src: /media/${name}.mp4\n  captions: /media/${name}.vtt\n  poster: /media/${name}.jpg\n  duration: "${mmss}"`);
