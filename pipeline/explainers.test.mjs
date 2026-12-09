// Unit tests for pipeline/explainers.mjs: the explainer video checks the gate runs. Run by `npm run gate`.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { AGING_MODEL_ID, DISCLOSURE, buildVtt, elementsWith, explainerProblems, htmlText, lessonCodeHash, parseVtt, sha256, splitBeat } from "./explainers.mjs";

test("splitBeat keeps cues within 90 characters and loses no words", () => {
  const beat = "Generate content config passes model settings through to the call: temperature, output length, and safety settings. A low temperature suits a classifier, and a very long clause that keeps going without any punctuation at all until it must be broken somewhere sensible.";
  const cues = splitBeat(beat);
  assert.ok(cues.every((c) => c.length <= 90), cues.join("|"));
  assert.equal(cues.join(" "), beat);
  assert.deepEqual(splitBeat("Short one."), ["Short one."]);
  const dotted = "agent.py defines root_agent. __init__.py imports the agent module, and .env holds the credentials for the model backend you picked.";
  assert.equal(splitBeat(dotted).join(" "), dotted);
});

test("buildVtt writes cues parseVtt reads back, in order, covering each beat", () => {
  const script = { scenes: [{ beats: ["One. Two.", "Three."] }] };
  const timeline = { scenes: [{ beats: [{ t: 1, d: 2 }, { t: 3.5, d: 1 }] }] };
  const { cues } = parseVtt(buildVtt(script, timeline));
  assert.deepEqual(cues.map((c) => c.text), ["One. Two.", "Three."]);
  assert.equal(cues[0].start, 1);
  assert.equal(cues[1].end, 4.5);
  assert.match(parseVtt("nope").error, /WEBVTT/);
});

test("htmlText and elementsWith read slide text and nested elements", () => {
  assert.equal(htmlText('a <span class="c-s">&quot;b&quot;</span> &rarr; c<br>d'), 'a "b" → c\nd');
  const els = elementsWith('<div class="card code" data-code="runnable">x<div>y</div>z</div><p>after</p>', /class="[^"]*\bcode\b[^"]*"/);
  assert.equal(els.length, 1);
  assert.equal(els[0].inner, "x<div>y</div>z");
});

test("AGING_MODEL_ID catches versioned ids and lets aliases through", () => {
  for (const id of ["claude-sonnet-4-6", "gemini-2.5-flash", "gpt-5", "claude-3-opus"]) assert.match(id, AGING_MODEL_ID);
  for (const ok of ["gemini-flash-latest", "CLAUDE_MODEL", "claude_helpdesk"]) assert.doesNotMatch(ok, AGING_MODEL_ID);
});

// A one-topic fixture with a valid explainer, then one break per test.
function fixture(change = {}) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "explainer-"));
  const name = "x-lesson-explainer";
  fs.mkdirSync(path.join(root, "explainers", name), { recursive: true });
  fs.mkdirSync(path.join(root, "media"));
  const content = "Intro\n\n```python\nx = 1\nprint(x)\n```\n\n[notebook](https://colab.research.google.com/github/thebobrovs-org/LMS-content/blob/main/notebooks/n.ipynb)\n";
  const script = {
    topic: "x/lesson",
    scenes: [
      { id: "s0", role: "open", beats: ["Open."] },
      { id: "s1", role: "objectives", objectives: ["o1"], beats: ["Goals."] },
      { id: "s2", role: "concept", concept: 1, beats: ["One."] },
      { id: "s3", role: "concept", concept: 2, beats: ["Two."] },
      { id: "s4", role: "concept", concept: 3, beats: ["Three."] },
      { id: "s5", role: "pitfall", beats: ["Oops."] },
      { id: "s6", role: "recap", beats: ["Recap."] },
      { id: "s7", role: "practice", practice: { notebook: true, quiz: true }, beats: ["Practise."] },
    ],
    ...change.script,
  };
  let scenes = script.scenes.map((s) => `<section class="scene" id="${s.id}">${s.id === "s2" ? '<div class="card code" data-code="runnable">x = 1</div>' : ""}${s.id === "s7" ? '<span data-next-topic="x/next">Next lesson</span>' : ""}</section>`).join("\n");
  if (change.scenes) scenes = change.scenes(scenes);
  const timeline = { scenes: script.scenes.map((s, i) => ({ beats: s.beats.map(() => ({ t: i * 2 + 0.5, d: 1 })) })) };
  const files = { mp4: Buffer.from(change.mp4 ?? `video tx3g ${DISCLOSURE}`), vtt: Buffer.from(change.vtt ?? buildVtt(script, timeline)), poster: Buffer.from("jpg") };
  fs.writeFileSync(path.join(root, "media", `${name}.mp4`), files.mp4);
  fs.writeFileSync(path.join(root, "media", `${name}.vtt`), files.vtt);
  fs.writeFileSync(path.join(root, "media", `${name}.jpg`), files.poster);
  const build = {
    duration: 16.4,
    files: Object.fromEntries(Object.entries(files).map(([k, v]) => [k, { sha256: sha256(v) }])),
    loudness: { integrated: -16.1, truePeak: -1.8 },
    layout: { minTextPx: 24, minContrast: 5.2, problems: [] },
    lessonCodeHash: lessonCodeHash(content),
    aiBadge: true,
    ...change.build,
  };
  fs.writeFileSync(path.join(root, "explainers", name, "script.json"), JSON.stringify(script));
  fs.writeFileSync(path.join(root, "explainers", name, "scenes.html"), scenes);
  fs.writeFileSync(path.join(root, "explainers", name, "build.json"), JSON.stringify(build));
  return explainerProblems({
    root, id: "x/lesson", content: change.content ?? content, sims: [],
    data: { objectives: [{ id: "o1" }], quiz: [{}], explainer: { src: `/media/${name}.mp4`, captions: `/media/${name}.vtt`, poster: `/media/${name}.jpg`, duration: "0:16" } },
    titles: new Map([["x/next", "Next lesson"]]),
    paths: [{ id: "x", levels: [{ level: 1, title: "One", topics: ["x/lesson", "x/next"] }] }],
  });
}

test("a video that follows the template and matches its build passes", () => {
  assert.deepEqual(fixture(), { errors: [], warnings: [] });
});

test("the template: scene order, concept count, objectives and practice", () => {
  const swapped = fixture({ script: { scenes: [{ id: "s0", role: "objectives", objectives: ["o1"], beats: ["a"] }, { id: "s1", role: "open", beats: ["b"] }] } });
  assert.ok(swapped.errors.some((e) => /must run open, objectives/.test(e)));
  assert.ok(swapped.errors.some((e) => /teaches 0 concepts/.test(e)));
  assert.ok(swapped.errors.some((e) => /practice/.test(e)));
});

test("slide code: unmarked, runnable but not in the lesson, and an aging model id", () => {
  const r = fixture({ scenes: (s) => s.replace('data-code="runnable">x = 1', 'data-code="runnable">y = 2').replace("</section>", '<div class="term">$ run</div><p>claude-sonnet-4-6</p></section>') });
  assert.ok(r.errors.some((e) => /not in the lesson's code: "y = 2"/.test(e)));
  assert.ok(r.errors.some((e) => /must say data-code/.test(e)));
  assert.ok(r.errors.some((e) => /model id "claude-sonnet-4-6"/.test(e)), r.errors.join("\n"));
});

test("the pointer to what comes next must name it exactly", () => {
  const r = fixture({ scenes: (s) => s.replace(">Next lesson<", ">Some other lesson<") });
  assert.ok(r.errors.some((e) => /must name it "Next lesson"/.test(e)));
});

test("files, measurements and captions must match the build", () => {
  const r = fixture({ build: { duration: 30, loudness: { integrated: -22.3, truePeak: -0.3 }, layout: { minTextPx: 14, minContrast: 3.1, problems: ["s2: text overflows its box"] } } });
  for (const re of [/duration "0:16"/, /loudness -22.3/, /true peak -0.3/, /14 px/, /3.1:1/, /overflows/]) assert.ok(r.errors.some((e) => re.test(e)), re);
  const vtt = fixture({ vtt: "WEBVTT\n\n00:00:00.500 --> 00:00:01.500\nSomething else.\n" });
  assert.ok(vtt.errors.some((e) => /not the file/.test(e)) || vtt.errors.some((e) => /word for word/.test(e)));
  const stale = fixture({ content: "```python\nx = 1\nprint(x)\nprint(2)\n```\n[n](https://colab.research.google.com/github/thebobrovs-org/LMS-content/blob/main/notebooks/n.ipynb)" });
  assert.ok(stale.warnings.some((w) => /code changed/.test(w)));
});

test("the video file carries its captions and the synthetic-voice disclosure", () => {
  const r = fixture({ mp4: "video", build: { aiBadge: false } });
  assert.ok(r.errors.some((e) => /AI-generated badge/.test(e)));
  assert.ok(r.errors.some((e) => /no subtitle track/.test(e)));
  assert.ok(r.errors.some((e) => /voice is synthetic/.test(e)));
});
