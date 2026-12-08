// Tests for schema/content-schema.mjs (LMS-content#73): the one schema every
// consumer reads, with the baseline review's fixtures as negative cases. Run by
// `npm run gate`.
import assert from "node:assert/strict";
import { test } from "node:test";
import { z } from "zod";
import {
  DIFFICULTIES, GlossarySchema, MDX_COMPONENTS, PathFrontmatterSchema, ResourcesSchema, SCHEMA_VERSION, STATUSES, SimConfigSchema,
  TopicFrontmatterSchema, check, isCalendarDate, timestampSeconds,
} from "./content-schema.mjs";

const topic = {
  title: "Arrays",
  summary: "Contiguous memory, O(1) index.",
  tags: ["fundamentals"],
  difficulty: "beginner",
  estimatedMinutes: 8,
  level: 100,
  prerequisites: [],
  relatedTo: ["data-structures/hash-tables"],
  videos: [{ youtubeId: "dQw4w9WgXcQ", start: 30 }],
  flashcards: [{ front: "Index cost", back: "O(1)" }],
  quiz: [{ question: "Cost?", choices: ["O(1)", "O(n)"], answer: 0, explanation: "Arithmetic on the base." }],
  status: "published",
  updated: "2026-09-11",
  authors: ["ok"],
};

test("a well-formed topic parses, with defaults filled in", () => {
  const r = check(TopicFrontmatterSchema, topic, "t.mdx");
  assert.deepEqual(r.problems, []);
  const minimal = check(TopicFrontmatterSchema, { title: "T", summary: "S", tags: ["x"], difficulty: "beginner", estimatedMinutes: 1 });
  assert.equal(minimal.ok, true);
  assert.deepEqual([minimal.value.status, minimal.value.quiz, minimal.value.authors], ["published", [], []]);
  assert.equal(SCHEMA_VERSION, 2);
});

test("an explainer with an MP4, captions and a poster parses", () => {
  const r = check(TopicFrontmatterSchema, { ...topic, explainer: { src: "/media/a-b.mp4", captions: "/media/a-b.vtt", poster: "/media/a-b.jpg", duration: "5:52" } }, "t.mdx");
  assert.deepEqual(r.problems, []);
});

test("the baseline review's fixtures all fail", () => {
  const bad = {
    "a numeric title": { ...topic, title: 42 },
    "a video without youtubeId": { ...topic, videos: [{ title: "Intro" }] },
    "a video id that isn't 11 characters": { ...topic, videos: [{ youtubeId: "abc123" }] },
    "a video chapter with an unquoted (numeric) time": { ...topic, videos: [{ youtubeId: "dQw4w9WgXcQ", chapters: [{ at: 145, label: "x" }] }] },
    "video chapters out of order": { ...topic, videos: [{ youtubeId: "dQw4w9WgXcQ", chapters: [{ at: "2:00", label: "b" }, { at: "1:00", label: "a" }] }] },
    "a video chapter past the video's end": { ...topic, videos: [{ youtubeId: "dQw4w9WgXcQ", duration: "3:00", chapters: [{ at: "3:10", label: "x" }] }] },
    "an unknown key on a video": { ...topic, videos: [{ youtubeId: "dQw4w9WgXcQ", caveat: "x" }] },
    "a flashcard without back": { ...topic, flashcards: [{ front: "only" }] },
    "an explainer without captions": { ...topic, explainer: { src: "/media/x.mp4", duration: "5:00" } },
    "an explainer hosted off-site": { ...topic, explainer: { src: "https://example.com/x.mp4", captions: "/media/x.vtt", duration: "5:00" } },
    "an explainer src that isn't an MP4": { ...topic, explainer: { src: "/media/x.webm", captions: "/media/x.vtt", duration: "5:00" } },
    "an explainer path that climbs out of media/": { ...topic, explainer: { src: "/media/../x.mp4", captions: "/media/x.vtt", duration: "5:00" } },
    "an unquoted date (YAML gives a Date)": { ...topic, updated: new Date("2026-09-11") },
    "a frontmatter id overriding the path-derived id": { ...topic, id: "other/topic" },
    "an unknown key (a typo of an optional field)": { ...topic, estimatedMinute: 5 },
    "a quiz answer out of range": { ...topic, quiz: [{ question: "Q", choices: ["a", "b"], answer: 2 }] },
    "a quiz with one choice": { ...topic, quiz: [{ question: "Q", choices: ["a"], answer: 0 }] },
    "an empty tag list": { ...topic, tags: [] },
    "a difficulty outside the enum": { ...topic, difficulty: "hard" },
    "a status outside the enum": { ...topic, status: "review" },
    "a relatedTo id that isn't kebab-case": { ...topic, relatedTo: ["Data Structures/Hash Tables"] },
    "estimatedMinutes as a string": { ...topic, estimatedMinutes: "8" },
  };
  for (const [name, value] of Object.entries(bad)) {
    const r = check(TopicFrontmatterSchema, value, "t.mdx");
    assert.equal(r.ok, false, name);
    assert.ok(r.problems.every((p) => p.startsWith("t.mdx: ")), name);
  }
  assert.deepEqual(check(TopicFrontmatterSchema, { ...topic, id: "x" }, "t.mdx").problems, ['t.mdx: Unrecognized key: "id"']);
  assert.match(check(TopicFrontmatterSchema, { ...topic, updated: new Date(0) }).problems[0], /updated: .*quoted YYYY-MM-DD/);
});

test("a path names published-shaped levels; a malformed one fails", () => {
  const path = { title: "P", summary: "S", levels: [{ level: 100, title: "Basics", topics: ["fundamentals/arrays"] }] };
  assert.equal(check(PathFrontmatterSchema, path).ok, true);
  assert.equal(check(PathFrontmatterSchema, { ...path, status: "draft" }).value.status, "draft");
  for (const bad of [
    { ...path, levels: [] },
    { ...path, levels: [{ level: 100, title: "B", topics: [] }] },
    { ...path, levels: [{ level: "100", title: "B", topics: ["a/b"] }] },
    { ...path, id: "p" },
    { ...path, levels: [{ level: 100, title: "B", topics: ["a/b"], extra: 1 }] },
  ]) {
    assert.equal(check(PathFrontmatterSchema, bad).ok, false, JSON.stringify(bad));
  }
});

test("a chapters path numbers its sections 1, 2, 3 in order; a levels path is the default", () => {
  const path = { title: "P", summary: "S", levels: [{ level: 100, title: "Basics", topics: ["a/b"] }] };
  assert.equal(check(PathFrontmatterSchema, path).value.layout, "levels");
  const chapters = { ...path, layout: "chapters", levels: [{ level: 1, title: "One", topics: ["a/b"] }, { level: 2, title: "Two", topics: ["a/c"] }] };
  assert.equal(check(PathFrontmatterSchema, chapters).ok, true);
  assert.equal(check(PathFrontmatterSchema, { ...chapters, layout: "tiers" }).ok, false);
  const r = check(PathFrontmatterSchema, { ...chapters, levels: [chapters.levels[1], chapters.levels[0]] }, "p.mdx");
  assert.equal(r.ok, false);
  assert.match(r.problems[0], /levels\.0\.level: is chapter 1/);
});

test("glossary entries, resources and sim configs are checked too", () => {
  assert.equal(check(GlossarySchema, { array: { definition: "A block", href: "https://example.com", linkLabel: "more" } }).ok, true);
  assert.equal(check(GlossarySchema, { array: { definition: "" } }).ok, false);
  assert.equal(check(GlossarySchema, { array: { definition: "x", href: "not a url" } }).ok, false);
  assert.equal(check(GlossarySchema, { array: { definition: "x", see: "y" } }).ok, false);

  const resources = [
    { type: "video", title: "Intro", topic: "fundamentals/arrays", youtubeId: "abc" },
    { type: "prompt", title: "Quiz me", prompt: "Ask me three questions." },
    { type: "notebook", title: "NotebookLM", url: "https://notebooklm.google.com/x" },
    { type: "link", title: "Docs", url: "https://example.com", note: "official" },
  ];
  assert.equal(check(ResourcesSchema, resources).ok, true);
  for (const bad of [
    [{ type: "video", title: "no id" }],
    [{ type: "prompt", title: "no prompt" }],
    [{ type: "link", title: "bad url", url: "example.com" }],
    [{ type: "podcast", title: "unknown type", url: "https://example.com" }],
    [{ type: "prompt", title: "T", prompt: "P", url: "https://example.com" }],
    { type: "prompt", title: "not a list", prompt: "P" },
  ]) {
    assert.equal(check(ResourcesSchema, bad).ok, false, JSON.stringify(bad));
  }

  const sim = { id: "backprop-explorer", title: "Backprop", version: "1.2.0", props: {}, checkpoints: [{ id: "run", hint: "Press run" }] };
  assert.equal(check(SimConfigSchema, sim).ok, true);
  assert.deepEqual(check(SimConfigSchema, { id: "x", title: "X", version: "0.1.0" }).value.checkpoints, []);
  // A checkpoint may carry the ids it had before (LMS#62); they must be former ids, and distinct.
  const renamed = (renamedFrom) => ({ ...sim, checkpoints: [{ id: "observe-x", hint: "h", renamedFrom }] });
  assert.equal(check(SimConfigSchema, renamed(["quest-1", "quest-2"])).ok, true);
  assert.equal(check(SimConfigSchema, renamed([])).ok, true);
  for (const bad of [["observe-x"], ["quest-1", "quest-1"], [""], "quest-1"]) assert.equal(check(SimConfigSchema, renamed(bad)).ok, false, JSON.stringify(bad));
  for (const bad of [
    { ...sim, version: "1.2" },
    { ...sim, id: "Backprop Explorer" },
    { ...sim, checkpoints: [{ hint: "no id" }] },
    { ...sim, title: "" },
    { ...sim, bundle: "index.html" },
    "not an object",
  ]) {
    assert.equal(check(SimConfigSchema, bad).ok, false, JSON.stringify(bad));
  }
});

test("problems name the file, the path and the message, and check never throws", () => {
  const r = check(TopicFrontmatterSchema, { title: 1, summary: "", tags: [] }, "topics/x/y.mdx");
  assert.ok(r.problems.length >= 3);
  for (const p of r.problems) assert.match(p, /^topics\/x\/y\.mdx: [a-zA-Z.0-9]+: /);
  assert.equal(check(TopicFrontmatterSchema, null, "n.mdx").ok, false);
  assert.equal(check(TopicFrontmatterSchema, undefined, "n.mdx").ok, false);
  // A refinement or transform that throws is a problem, not an exception.
  const throwing = TopicFrontmatterSchema.refine(() => {
    throw new Error("refinement failure");
  });
  assert.deepEqual(check(throwing, topic, "t.mdx"), { ok: false, value: null, problems: ["t.mdx: validation threw: refinement failure"] });
  const transforming = z.string().transform(() => {
    throw new Error("transform failure");
  });
  assert.equal(check(transforming, "x").ok, false);
});

test("a date must be a real calendar day, not only shaped like one", () => {
  for (const good of ["2026-09-11", "2024-02-29", "2000-02-29", "1999-12-31", "0099-01-01", "0004-02-29"]) assert.equal(isCalendarDate(good), true, good);
  for (const bad of ["2026-99-99", "2026-02-30", "2023-02-29", "1900-02-29", "2026-13-01", "2026-00-10", "2026-04-31", "0099-02-29", "26-09-11", "2026-9-11"]) {
    assert.equal(isCalendarDate(bad), false, bad);
    assert.equal(check(TopicFrontmatterSchema, { ...topic, updated: bad }).ok, false, bad);
  }
  assert.equal(check(TopicFrontmatterSchema, { ...topic, updated: "2024-02-29" }).ok, true);
});

test("IsoDate rejects non-string types with quoted-date reminder and malformed strings (#137)", () => {
  for (const badType of [new Date(0), 42, true, {}, []]) {
    const r = check(TopicFrontmatterSchema, { ...topic, updated: badType }, "t.mdx");
    assert.equal(r.ok, false);
    assert.deepEqual(r.problems, ["t.mdx: updated: must be a quoted YYYY-MM-DD string (an unquoted date parses as a Date)"]);
  }
  for (const badFormat of ["", "2026", "2026-9-1", "not-a-date"]) {
    const r = check(TopicFrontmatterSchema, { ...topic, updated: badFormat }, "t.mdx");
    assert.equal(r.ok, false);
    assert.ok(r.problems.includes("t.mdx: updated: must be a quoted YYYY-MM-DD string"));
  }
});

test("learning objectives: declared on the topic, referenced by items; ids are slugs and unique (LMS-content#83)", () => {
  const withObjectives = {
    ...topic,
    objectives: [
      { id: "index-cost", statement: "Explain why indexed access is O(1)." },
      { id: "layout", statement: "Predict the memory layout of a 2-D array." },
    ],
    flashcards: [{ front: "Index cost", back: "O(1)", objective: "index-cost" }],
    quiz: [{ question: "Cost?", choices: ["O(1)", "O(n)"], answer: 0, explanation: "Arithmetic on the base.", objective: "index-cost" }],
  };
  const r = check(TopicFrontmatterSchema, withObjectives, "t.mdx");
  assert.deepEqual(r.problems, []);
  assert.equal(r.value.objectives.length, 2);
  assert.equal(r.value.quiz[0].objective, "index-cost");
  assert.deepEqual(check(TopicFrontmatterSchema, topic).value.objectives, []); // optional, defaults to none
  const bad = {
    "an objective id with a capital or a space": { ...topic, objectives: [{ id: "Index Cost", statement: "x" }] },
    "an objective without a statement": { ...topic, objectives: [{ id: "a" }] },
    "duplicate objective ids": { ...topic, objectives: [{ id: "a", statement: "x" }, { id: "a", statement: "y" }] },
    "a quiz objective that isn't a slug": { ...topic, quiz: [{ question: "Q", choices: ["a", "b"], answer: 0, objective: "Not A Slug" }] },
    "an unknown key on an objective": { ...topic, objectives: [{ id: "a", statement: "x", weight: 2 }] },
  };
  for (const [name, value] of Object.entries(bad)) assert.equal(check(TopicFrontmatterSchema, value, "t.mdx").ok, false, name);
  // Whether a reference names a declared objective is the validator's job (pipeline/validate.mjs), not the schema's.
  assert.equal(check(TopicFrontmatterSchema, { ...topic, quiz: [{ question: "Q", choices: ["a", "b"], answer: 0, objective: "nowhere" }] }).ok, true);
});

test("stable ids (ADR 0004): optional id and formerIds on flashcards and quiz items; ids are slugs", () => {
  const withIds = {
    ...topic,
    flashcards: [{ front: "Index cost", back: "O(1)", id: "index-cost", formerIds: ["1a2b3c", "old-slug"] }],
    quiz: [{ question: "Cost?", choices: ["O(1)", "O(n)"], answer: 0, id: "cost-q" }],
  };
  const r = check(TopicFrontmatterSchema, withIds, "t.mdx");
  assert.deepEqual(r.problems, []);
  assert.deepEqual(r.value.flashcards[0].formerIds, ["1a2b3c", "old-slug"]);
  assert.deepEqual(r.value.quiz[0].formerIds, []); // defaults to none
  assert.equal(check(TopicFrontmatterSchema, topic).value.flashcards[0].id, undefined); // optional
  for (const [name, value] of Object.entries({
    "an id with a capital": { ...topic, quiz: [{ question: "Q", choices: ["a", "b"], answer: 0, id: "Cost" }] },
    "an id with a space": { ...topic, flashcards: [{ front: "F", back: "B", id: "index cost" }] },
    "a former id that isn't a slug": { ...topic, flashcards: [{ front: "F", back: "B", formerIds: ["Old Name"] }] },
    "formerIds that isn't a list": { ...topic, flashcards: [{ front: "F", back: "B", formerIds: "abc" }] },
  })) assert.equal(check(TopicFrontmatterSchema, value, "t.mdx").ok, false, name);
  // The frontmatter's items share one namespace, and the schema refuses a collision with the item named (LMS-admin#54:
  // the editor shows it before a PR is opened). The body's items and the prompt hashes are the validator's (pipeline/validate.mjs).
  const q = (question, extra) => ({ question, choices: ["a", "b"], answer: 0, ...extra });
  const dup = check(TopicFrontmatterSchema, { ...topic, quiz: [q("Q", { id: "same" }), q("R", { id: "same" })] }, "t.mdx");
  assert.equal(dup.ok, false);
  assert.match(dup.problems.join("\n"), /t\.mdx: quiz\.1\.id: id "same" is also quiz\[0\]'s/);
  const across = check(TopicFrontmatterSchema, { ...topic, flashcards: [{ front: "F", back: "B", id: "same" }], quiz: [q("Q", { id: "same" })] }, "t.mdx");
  assert.match(across.problems.join("\n"), /quiz\.0\.id: id "same" is also flashcards\[0\]'s/);
  const stolen = check(TopicFrontmatterSchema, { ...topic, flashcards: [{ front: "F", back: "B", id: "keep" }], quiz: [q("Q", { id: "other", formerIds: ["keep"] })] }, "t.mdx");
  assert.match(stolen.problems.join("\n"), /quiz\.0\.formerIds\.0: former id "keep" is flashcards\[0\]'s current id/);
  const own = check(TopicFrontmatterSchema, { ...topic, quiz: [q("Q", { id: "me", formerIds: ["me"] })] }, "t.mdx");
  assert.match(own.problems.join("\n"), /former id "me" is its own id/);
  // Distinct ids, and a former id nobody owns: fine.
  assert.equal(check(TopicFrontmatterSchema, { ...topic, flashcards: [{ front: "F", back: "B", id: "a", formerIds: ["gone"] }], quiz: [q("Q", { id: "b" })] }, "t.mdx").ok, true);
});

test("the enum tuples and the MDX component list are the contract's literals", () => {
  assert.deepEqual(STATUSES, ["draft", "published"]);
  assert.deepEqual(DIFFICULTIES, ["beginner", "intermediate", "advanced"]);
  assert.deepEqual(MDX_COMPONENTS, ["YouTube", "Callout", "Simulation", "Flashcard", "Quiz", "Steps", "Step", "Figure", "Tip", "Term", "ReadAlong"]);
});

test("a suggested video carries its metadata and chapters", () => {
  const video = {
    youtubeId: "NWF5Jo0-ziY",
    title: "Intro to Agents",
    channel: "Google Cloud Tech",
    duration: "7:40",
    published: "2026-02-18",
    why: "Defines an agent by its parts.",
    note: "Overview only.",
    chapters: [{ at: "2:25", label: "Components of an agent" }, { at: "1:04:48", label: "Later" }],
  };
  const long = { ...video, duration: "1:24:50" };
  const r = check(TopicFrontmatterSchema, { ...topic, videos: [long] }, "t.mdx");
  assert.deepEqual(r.problems, []);
  assert.deepEqual(check(TopicFrontmatterSchema, { ...topic, videos: [{ youtubeId: "NWF5Jo0-ziY" }] }).value.videos[0].chapters, []);
  assert.match(check(TopicFrontmatterSchema, { ...topic, videos: [video] }).problems[0], /past the video's end \(7:40\)/);
  assert.equal(timestampSeconds("1:02:03"), 3723);
  assert.equal(timestampSeconds("2:25"), 145);
});
