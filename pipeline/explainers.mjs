/**
 * Explainer videos (a topic's frontmatter `explainer`): the checks the content gate runs on each one, and the helpers
 * the video build (skills/lms-authoring-explainer-videos/scripts/build.mjs) shares with them, so the build writes what
 * the gate accepts.
 *
 * A video is built from a source folder, explainers/<media name>/: script.json (the narration, one scene per slide,
 * each with a role), scenes.html (the slides) and build.json (what the build measured: the files' hashes, the
 * duration, the loudness, the text sizes and contrast). The gate checks that the shipped files are the ones the build
 * measured, that the measurements meet the bar, that the captions are the script word for word (the app shows them as
 * the transcript), and that the video follows the template and agrees with its lesson.
 */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

export const BAR = {
  loudness: { integrated: -16, tolerance: 1, maxTruePeak: -1.5 },
  minTextPx: 24,
  minContrast: 4.5,
  concepts: { min: 3, max: 5 },
  cueChars: 90,
};
// Said in every video file's metadata, and by the app under every explainer.
export const DISCLOSURE = "Narrated with a synthetic voice (Kokoro).";
export const ROLES = ["open", "objectives", "concept", "pitfall", "recap", "practice"];
// Model ids that age: a dated or versioned Claude, Gemini or GPT id. Aliases such as gemini-flash-latest don't age.
export const AGING_MODEL_ID = /\b(?:claude-(?:opus|sonnet|haiku|fable|instant)-\d[\w.-]*|claude-\d[\w.-]*|gemini-\d[\w.-]*|gpt-\d[\w.-]*|o[134]-(?:mini|pro)[\w.-]*)\b/i;

export const sha256 = (buf) => crypto.createHash("sha256").update(buf).digest("hex");

/** The lesson's fenced code blocks, in order. */
export function lessonCode(content) {
  return [...content.matchAll(/^```[^\n]*\n([\s\S]*?)^```/gm)].map((m) => m[1]);
}
/** A short hash of the lesson's code: the build records it, and the gate warns when the lesson's code has moved on. */
export const lessonCodeHash = (content) => sha256(lessonCode(content).join("\n\u0000\n")).slice(0, 16);

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", hellip: "…", rarr: "→", middot: "·" };
/** Visible text of an HTML fragment: tags removed, entities decoded, <br> as a line break. */
export function htmlText(html) {
  return html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) =>
      e[0] === "#" ? String.fromCodePoint(e[1] === "x" ? parseInt(e.slice(2), 16) : +e.slice(1)) : (ENTITIES[e] ?? m));
}

/** The <section class="scene" id="…"> blocks of scenes.html, by id. */
export function scenesOf(html) {
  const out = new Map();
  for (const m of html.matchAll(/<section\b[^>]*\bid="([^"]+)"[^>]*>([\s\S]*?)<\/section>/g)) out.set(m[1], m[2]);
  return out;
}

/** The inner HTML of every element whose opening tag matches `attr` (balanced on its own tag name). */
export function elementsWith(html, attrRe) {
  const out = [];
  const open = new RegExp(`<([a-z][a-z0-9]*)\\b([^>]*${attrRe.source}[^>]*)>`, "gi");
  for (const m of html.matchAll(open)) {
    const tag = m[1].toLowerCase();
    let depth = 1, i = m.index + m[0].length;
    const re = new RegExp(`<(/?)${tag}\\b[^>]*>`, "gi");
    re.lastIndex = i;
    let n;
    while (depth > 0 && (n = re.exec(html))) depth += n[1] ? -1 : 1;
    out.push({ attrs: m[2], inner: html.slice(i, n ? n.index : html.length) });
  }
  return out;
}

/** A beat split into caption cues of at most BAR.cueChars characters, on sentence, then clause, then word breaks. */
export function splitBeat(text, max = BAR.cueChars) {
  const words = (s) => s.split(/\s+/).filter(Boolean);
  const pieces = text.split(/(?<=[.!?])\s+/).map((s) => s.trim()).filter(Boolean);
  const cues = [];
  for (const p of pieces) {
    if (p.length <= max) { cues.push(p); continue; }
    let cur = "";
    for (const clause of p.split(/(?<=[,;:])\s+/)) {
      for (const w of clause.length > max ? words(clause) : [clause]) {
        if (cur && (cur + " " + w).length > max) { cues.push(cur); cur = w; } else cur = cur ? cur + " " + w : w;
      }
    }
    if (cur) cues.push(cur);
  }
  // Join short neighbours back up, so a cue isn't a single short clause when it could share a line.
  const joined = [];
  for (const c of cues) {
    if (joined.length && (joined.at(-1) + " " + c).length <= max) joined[joined.length - 1] += " " + c;
    else joined.push(c);
  }
  return joined;
}

const stamp = (t) => {
  const ms = Math.round(t * 1000);
  return `${String(Math.floor(ms / 3600000)).padStart(2, "0")}:${String(Math.floor(ms / 60000) % 60).padStart(2, "0")}:${String(Math.floor(ms / 1000) % 60).padStart(2, "0")}.${String(ms % 1000).padStart(3, "0")}`;
};
/** WebVTT from the script and the narration's timeline: each beat's cues share its time in proportion to their length. */
export function buildVtt(script, timeline) {
  const lines = ["WEBVTT", ""];
  script.scenes.forEach((scene, si) => {
    scene.beats.forEach((text, bi) => {
      const { t, d } = timeline.scenes[si].beats[bi];
      const cues = splitBeat(text);
      const total = cues.reduce((n, c) => n + c.length, 0);
      let at = t;
      for (const c of cues) {
        const len = (d * c.length) / total;
        lines.push(`${stamp(at)} --> ${stamp(at + len)}`, c, "");
        at += len;
      }
    });
  });
  return lines.join("\n");
}

/** Parse WebVTT into cues ({ start, end, text }), or an error message. */
export function parseVtt(text) {
  const t = text.replace(/\r\n/g, "\n");
  if (!t.startsWith("WEBVTT")) return { error: "does not start with WEBVTT" };
  const sec = (s) => { const p = s.split(":").map(Number); return p.length === 3 ? p[0] * 3600 + p[1] * 60 + p[2] : p[0] * 60 + p[1]; };
  const cues = [];
  for (const block of t.split(/\n{2,}/).slice(1)) {
    const lines = block.split("\n").filter(Boolean);
    const i = lines.findIndex((l) => l.includes("-->"));
    if (i < 0) continue;
    const m = lines[i].match(/^([\d:.]+)\s+-->\s+([\d:.]+)/);
    if (!m) return { error: `bad cue timing "${lines[i]}"` };
    cues.push({ start: sec(m[1]), end: sec(m[2]), text: lines.slice(i + 1).join("\n") });
  }
  if (!cues.length) return { error: "has no cues" };
  return { cues };
}

const norm = (s) => s.replace(/\s+/g, " ").trim();
const durationSeconds = (d) => d.split(":").reduce((n, p) => n * 60 + Number(p), 0);

/**
 * Check one topic's explainer. `ctx`: { root, id, data, content, sims (the lesson's simulation ids), titles (topic id →
 * title), paths ([{ id, levels: [{ level, title, topics }] }]) }. Returns { errors, warnings }.
 */
export function explainerProblems(ctx) {
  const { root, id, data, content } = ctx;
  const ex = data.explainer;
  const errors = [], warnings = [];
  if (!ex) return { errors, warnings };
  if (!ex.poster) errors.push("explainer: a poster image is required (poster)");
  const name = path.basename(ex.src, ".mp4");
  for (const [k, ext] of [["captions", ".vtt"], ["poster", ".jpg"]]) {
    if (ex[k] && path.basename(ex[k]).replace(/\.(png|webp)$/, ".jpg") !== name + ext) errors.push(`explainer: ${k} must be /media/${name}${ext}, beside the video`);
  }
  const dir = path.join(root, "explainers", name);
  const rel = `explainers/${name}`;
  const read = (f) => (fs.existsSync(path.join(dir, f)) ? fs.readFileSync(path.join(dir, f), "utf8") : null);
  const scriptRaw = read("script.json"), scenesHtml = read("scenes.html"), buildRaw = read("build.json");
  for (const [f, v] of [["script.json", scriptRaw], ["scenes.html", scenesHtml], ["build.json", buildRaw]]) {
    if (v === null) errors.push(`explainer: ${rel}/${f} is missing; every video is built from its source with skills/lms-authoring-explainer-videos`);
  }
  if (scriptRaw === null || scenesHtml === null || buildRaw === null) return { errors, warnings };
  let script, build;
  try { script = JSON.parse(scriptRaw); build = JSON.parse(buildRaw); } catch (e) { errors.push(`explainer: ${rel}: ${e.message}`); return { errors, warnings }; }

  // ── the template ──
  if (script.topic !== id) errors.push(`explainer: ${rel}/script.json is for "${script.topic}", not this lesson`);
  const scenes = script.scenes ?? [];
  const roles = scenes.map((s) => s.role);
  for (const [i, s] of scenes.entries()) {
    if (!ROLES.includes(s.role)) errors.push(`explainer: scene ${s.id} has role "${s.role}"; use one of ${ROLES.join(", ")}`);
    if (!Array.isArray(s.beats) || !s.beats.length) errors.push(`explainer: scene ${s.id} has no beats`);
    if (s.id !== `s${i}`) errors.push(`explainer: scene ${i} must have id "s${i}", not "${s.id}"`);
  }
  const order = roles.map((r) => ROLES.indexOf(r));
  if (order.some((v, i) => i > 0 && v < order[i - 1])) errors.push(`explainer: scenes must run open, objectives, concepts, pitfall, recap, practice (got ${roles.join(", ")})`);
  for (const r of ROLES) {
    const n = roles.filter((x) => x === r).length;
    if (r === "concept" ? n === 0 : r === "pitfall" ? n === 0 : n !== 1) errors.push(`explainer: needs ${r === "concept" || r === "pitfall" ? "at least one" : "exactly one"} "${r}" scene (has ${n})`);
  }
  const concepts = new Set(scenes.filter((s) => s.role === "concept").map((s) => s.concept));
  if (concepts.has(undefined)) errors.push(`explainer: every concept scene names its concept number ("concept": 1)`);
  if (concepts.size < BAR.concepts.min || concepts.size > BAR.concepts.max) errors.push(`explainer: teaches ${concepts.size} concepts; keep it to ${BAR.concepts.min} to ${BAR.concepts.max}`);
  const objectives = scenes.find((s) => s.role === "objectives")?.objectives ?? [];
  const lessonObjectives = (data.objectives ?? []).map((o) => o.id);
  for (const o of lessonObjectives) if (!objectives.includes(o)) errors.push(`explainer: the objectives scene leaves out the lesson's objective "${o}"`);
  for (const o of objectives) if (!lessonObjectives.includes(o)) errors.push(`explainer: the objectives scene names "${o}", which is not one of the lesson's objectives`);
  const practice = scenes.find((s) => s.role === "practice")?.practice ?? {};
  const offers = [];
  if (practice.notebook) {
    if (!/colab\.research\.google\.com\/github\/thebobrovs-org\/LMS-content\/blob\/main\/notebooks\//.test(content)) errors.push("explainer: the practice scene points to a notebook, but the lesson links none");
    else offers.push("notebook");
  }
  for (const sim of practice.sims ?? []) {
    if (!(ctx.sims ?? []).includes(sim)) errors.push(`explainer: the practice scene points to the simulation "${sim}", which the lesson does not embed`);
    else offers.push(sim);
  }
  if (practice.quiz) {
    if (!(data.quiz?.length || /<Quiz\b/.test(content))) errors.push("explainer: the practice scene points to the quiz, but the lesson has none");
    else offers.push("quiz");
  }
  if (!offers.length) errors.push('explainer: the practice scene must send the learner somewhere to practise ("practice": { "notebook", "sims", "quiz" })');

  // ── the slides ──
  const slides = scenesOf(scenesHtml);
  for (const s of scenes) if (!slides.has(s.id)) errors.push(`explainer: scenes.html has no <section id="${s.id}">`);
  for (const sid of slides.keys()) if (!scenes.some((s) => s.id === sid)) errors.push(`explainer: scenes.html has <section id="${sid}">, which script.json doesn't narrate`);
  const lessonCodeNorm = lessonCode(content).flatMap((b) => b.split("\n")).map(norm).join("\n");
  for (const { attrs, inner } of elementsWith(scenesHtml, /class="[^"]*\b(?:code|term)\b[^"]*"/)) {
    const kind = attrs.match(/data-code="([^"]*)"/)?.[1];
    const first = norm(htmlText(inner)).slice(0, 50);
    if (kind !== "runnable" && kind !== "excerpt") { errors.push(`explainer: code on a slide must say data-code="runnable" or data-code="excerpt" ("${first}…")`); continue; }
    if (kind === "excerpt") continue;
    for (const line of htmlText(inner).split("\n").map((l) => norm(l).replace(/^\$ /, "")).filter(Boolean)) {
      if (line.includes("…")) errors.push(`explainer: runnable code on a slide has an elision ("${line}"); mark it data-code="excerpt"`);
      else if (!lessonCodeNorm.includes(line)) errors.push(`explainer: runnable code on a slide is not in the lesson's code: "${line}"; use the lesson's code or mark it data-code="excerpt"`);
    }
  }
  const spoken = scenes.flatMap((s) => s.beats ?? []).join(" ");
  const aging = htmlText(scenesHtml.replace(/<[^>]+>/g, (t) => t + " ")).match(AGING_MODEL_ID) ?? spoken.match(AGING_MODEL_ID);
  if (aging) errors.push(`explainer: names the model id "${aging[0]}", which will age; show an environment variable or "a current model" instead, and keep the id in the lesson`);

  // ── where it points next ──
  const nexts = [...elementsWith(scenesHtml, /data-next-(?:topic|chapter)="[^"]*"/)];
  const where = (ctx.paths ?? []).map((p) => {
    const li = p.levels.findIndex((l) => l.topics.includes(id));
    return li < 0 ? null : { p, li, ti: p.levels[li].topics.indexOf(id) };
  }).find(Boolean);
  if (where) {
    const { p, li, ti } = where;
    const level = p.levels[li];
    let expected = null;
    if (ti + 1 < level.topics.length) expected = { kind: "topic", value: level.topics[ti + 1], text: ctx.titles.get(level.topics[ti + 1]) };
    else if (li + 1 < p.levels.length) expected = { kind: "chapter", value: `${p.id}:${p.levels[li + 1].level}`, text: p.levels[li + 1].title };
    if (expected) {
      const got = nexts.find((n) => n.attrs.includes(`data-next-${expected.kind}="${expected.value}"`));
      if (!got) errors.push(`explainer: the practice scene must point to what comes next with data-next-${expected.kind}="${expected.value}" ("${expected.text}")`);
      else if (!norm(htmlText(got.inner)).includes(expected.text)) errors.push(`explainer: the pointer to ${expected.value} must name it "${expected.text}" (it says "${norm(htmlText(got.inner))}")`);
    }
    for (const n of nexts) {
      if (expected && n.attrs.includes(`data-next-${expected.kind}="${expected.value}"`)) continue;
      errors.push(`explainer: a pointer (${n.attrs.trim()}) names something other than what comes next in ${p.id}`);
    }
  }

  // ── the files the build measured ──
  const media = (ref) => path.join(root, ref.replace(/^\//, ""));
  for (const [k, ref] of [["mp4", ex.src], ["vtt", ex.captions], ["poster", ex.poster]]) {
    if (!ref || !fs.existsSync(media(ref))) continue;
    if (build.files?.[k]?.sha256 !== sha256(fs.readFileSync(media(ref)))) errors.push(`explainer: ${ref} is not the file ${rel}/build.json measured; rebuild with build.mjs`);
  }
  // The file itself carries the captions (a subtitle track) and the synthetic-voice disclosure.
  if (ex.src && fs.existsSync(media(ex.src))) {
    const mp4 = fs.readFileSync(media(ex.src));
    if (!mp4.includes("tx3g")) errors.push(`explainer: ${ex.src} has no subtitle track; rebuild, or run embed-captions.mjs`);
    if (!mp4.includes(DISCLOSURE)) errors.push(`explainer: ${ex.src} does not say in its metadata that the voice is synthetic; rebuild, or run embed-captions.mjs`);
  }
  if (build.aiBadge !== true) errors.push(`explainer: ${rel}/build.json doesn't record the on-screen AI-generated badge; rebuild with build.mjs`);
  if (typeof build.duration !== "number") errors.push(`explainer: ${rel}/build.json has no duration`);
  else if (Math.abs(build.duration - durationSeconds(ex.duration)) > 1) errors.push(`explainer: duration "${ex.duration}" is not the video's ${Math.floor(build.duration / 60)}:${String(Math.round(build.duration % 60)).padStart(2, "0")}`);
  const L = build.loudness ?? {};
  if (!(Math.abs(L.integrated - BAR.loudness.integrated) <= BAR.loudness.tolerance)) errors.push(`explainer: loudness ${L.integrated} LUFS; master to ${BAR.loudness.integrated} ± ${BAR.loudness.tolerance}`);
  if (!(L.truePeak <= BAR.loudness.maxTruePeak + 0.2)) errors.push(`explainer: true peak ${L.truePeak} dBTP is above ${BAR.loudness.maxTruePeak}`);
  const layout = build.layout ?? {};
  if (!(layout.minTextPx >= BAR.minTextPx)) errors.push(`explainer: the smallest text on a slide is ${layout.minTextPx} px; keep it at ${BAR.minTextPx} px or more`);
  if (!(layout.minContrast >= BAR.minContrast)) errors.push(`explainer: the lowest text contrast is ${layout.minContrast}:1; keep it at ${BAR.minContrast}:1 or more`);
  for (const p of layout.problems ?? ["build.json has no layout check"]) errors.push(`explainer: layout: ${p}`);
  if (build.lessonCodeHash && build.lessonCodeHash !== lessonCodeHash(content)) warnings.push(`explainer: the lesson's code changed since the video was built; check the slides still match, then rebuild`);

  // ── the captions are the transcript ──
  if (ex.captions && fs.existsSync(media(ex.captions))) {
    const vtt = parseVtt(fs.readFileSync(media(ex.captions), "utf8"));
    if (vtt.error) errors.push(`explainer: ${ex.captions} ${vtt.error}`);
    else {
      vtt.cues.forEach((c, i) => {
        if (!(c.end > c.start)) errors.push(`explainer: caption ${i + 1} ends before it starts`);
        if (i && c.start < vtt.cues[i - 1].end - 0.001) errors.push(`explainer: caption ${i + 1} overlaps the one before`);
        if (c.text.length > BAR.cueChars) errors.push(`explainer: caption ${i + 1} is ${c.text.length} characters; keep cues to ${BAR.cueChars}`);
      });
      if (typeof build.duration === "number" && vtt.cues.at(-1).end > build.duration + 0.05) errors.push(`explainer: the captions run past the end of the video`);
      if (norm(vtt.cues.map((c) => c.text).join(" ")) !== norm(spoken)) errors.push(`explainer: ${ex.captions} is not the script word for word; rebuild the captions from ${rel}/script.json`);
    }
  }
  return { errors, warnings };
}
