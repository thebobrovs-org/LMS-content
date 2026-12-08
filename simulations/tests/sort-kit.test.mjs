// The sort kit (simulations/kit/sort-kit.js + sort-kit.css; skills/lms-authoring-simulations/SKILL.md, "Sorting
// exercises"): a sorting sim's main.js starts with the kit's script byte for byte, and its style.css carries the kit's
// CSS right after the sim kit, so every sorting sim looks and behaves the same way. For each sorting sim this runs the
// kit's own spec check, then drives the real main.js in the small DOM of sim-dom.mjs: every card sorted (some wrong on
// purpose), the verdict and the marks, focus that stays on a control, the one checkpoint, the view switch that moves
// the cards whose bin changes, the number keys, and Reset. Run by `npm run gate`.
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import { loadSim } from "./sim-dom.mjs";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const KIT_JS = fs.readFileSync(path.join(ROOT, "kit/sort-kit.js"), "utf8");
const KIT_CSS = fs.readFileSync(path.join(ROOT, "kit/sort-kit.css"), "utf8");
const SIM_KIT = fs.readFileSync(path.join(ROOT, "kit/sim-kit.css"), "utf8");
/** The sorting sims. A package whose main.js starts with the kit's marker must be listed here too. */
export const ON_SORT = ["eval-criteria-sorter"];

const kit = () => {
  const ctx = vm.createContext({});
  vm.runInContext(`${KIT_JS}\nthis.SortKit = SortKit;`, ctx);
  return ctx.SortKit;
};

/** The SPEC a sorting sim hands to SortKit.mount, read by running its main.js after the kit with mount caught. */
function specOf(id) {
  const main = fs.readFileSync(path.join(ROOT, "packages", id, "main.js"), "utf8");
  let spec = null;
  vm.runInContext(main.slice(KIT_JS.length), vm.createContext({ SortKit: { mount: (s) => { spec = s; } } }));
  assert.ok(spec, `${id}: main.js never calls SortKit.mount(SPEC)`);
  return spec;
}
const per = (v, view) => (v && typeof v === "object" && !Array.isArray(v) ? v[view] : v);

test("the sort kit opens with its marker line, closes with its end marker, and talks to the host only through the SDK", () => {
  assert.match(KIT_JS, /^\/\* sort-kit v\d+:/);
  assert.match(KIT_JS.trimEnd(), /\/\* end sort-kit v\d+ \*\/$/);
  assert.match(KIT_CSS, /^\/\* sort-kit v\d+:/);
  assert.match(KIT_CSS.trimEnd(), /\/\* end sort-kit v\d+ \*\/$/);
  assert.doesNotMatch(KIT_JS, /\bfetch\(|XMLHttpRequest|postMessage|import\(|\beval\(|new Function/);
});

test("the kit's check refuses a card with no bin, a missing why and two views where nothing moves", () => {
  const SortKit = kit();
  const run = (spec) => [...vm.runInContext("SortKit.check(spec)", vm.createContext({ SortKit, spec }))].join("\n");
  const bins = [{ id: "a", label: "A" }, { id: "b", label: "B" }];
  const cards = [1, 2, 3].map((n) => ({ id: `c${n}`, label: `C${n}`, bin: "a", why: "w" }));
  const base = { title: "T", question: "Q", bins, cards, checkpoint: { id: "observe-x" } };
  assert.equal(run(base), "");
  assert.match(run({ ...base, cards: [...cards, { id: "c4", label: "C4", bin: "z", why: "w" }] }), /card c4: no bin z/);
  assert.match(run({ ...base, cards: [...cards, { id: "c4", label: "C4", bin: "a" }] }), /card c4: no why/);
  assert.match(run({ ...base, views: [{ id: "x" }, { id: "y" }] }), /at least one card must change bins/);
  assert.match(run({ ...base, checkpoint: { id: "quest-1" } }), /observe-\* id/);
});

for (const id of fs.readdirSync(path.join(ROOT, "packages"))) {
  const main = path.join(ROOT, "packages", id, "main.js");
  if (!fs.existsSync(main)) continue;
  if (fs.readFileSync(main, "utf8").startsWith("/* sort-kit v") && !ON_SORT.includes(id)) {
    test(`${id}: a package on the sort kit is listed in ON_SORT`, () => assert.fail(`add ${id} to ON_SORT in simulations/tests/sort-kit.test.mjs`));
  }
}

for (const id of ON_SORT) {
  test(`${id}: main.js and style.css carry the sort kit verbatim, and its spec passes the kit's check`, () => {
    const dir = path.join(ROOT, "packages", id);
    assert.ok(fs.readFileSync(path.join(dir, "main.js"), "utf8").startsWith(KIT_JS), "main.js must start with simulations/kit/sort-kit.js, byte for byte");
    assert.ok(fs.readFileSync(path.join(dir, "style.css"), "utf8").startsWith(SIM_KIT + KIT_CSS), "style.css must be sim-kit.css, then sort-kit.css");
    const problems = vm.runInContext("SortKit.check(spec)", vm.createContext({ SortKit: kit(), spec: specOf(id) }));
    assert.deepEqual([...problems], []);
    const config = JSON.parse(fs.readFileSync(path.join(dir, "sim.config.json"), "utf8"));
    assert.deepEqual(config.checkpoints.map((c) => c.id), [specOf(id).checkpoint.id], "sim.config.json names the spec's one checkpoint");
  });

  test(`${id}: sorting every card marks each pick, keeps focus on a control, and fires the one checkpoint once`, async () => {
    const spec = specOf(id);
    const views = spec.views ?? [{ id: "only" }];
    const sim = await loadSim(id);
    const { doc } = sim;
    const wrongBin = (c) => spec.bins.find((b) => b.id !== per(c.bin, views[0].id)).id;
    for (const [i, c] of spec.cards.entries()) {
      // Every other card goes in a wrong bin on purpose; the first card by its number key.
      const pick = i % 2 ? wrongBin(c) : per(c.bin, views[0].id);
      assert.match(doc.querySelector("#sk-next").textContent, new RegExp(`Card ${i + 1} of ${spec.cards.length}`));
      if (i === 0) {
        doc.querySelector("#app").dispatch("keydown", { key: String(spec.bins.findIndex((b) => b.id === pick) + 1) });
      } else {
        await sim.press(`[data-bin="${pick}"]`);
      }
      const truth = per(c.bin, views[0].id);
      const placed = doc.querySelector(`[data-list="${truth}"] [data-card="${c.id}"]`);
      assert.ok(placed, `${c.id} lands in its true bin, ${truth}, whatever the pick`);
      assert.equal(placed.querySelector(".sk-bad") !== null, pick !== truth, `${c.id}: a wrong pick is marked with a cross`);
      assert.match(doc.querySelector("#sk-verdict").textContent, pick === truth ? /^Right/ : /^Not quite/);
      if (i > 0 && i < spec.cards.length - 1) assert.equal(doc.activeElement.getAttribute("data-bin"), pick, "focus stays on the bin pill");
    }
    const right = spec.cards.filter((_, i) => i % 2 === 0).length;
    assert.match(doc.querySelector("#sk-readout").textContent, new RegExp(`Right first time: ${right} of ${spec.cards.length}`));
    assert.ok(doc.querySelector("#sk-chips").hidden, "the bin pills go once every card is sorted");
    if (views.length === 1) {
      assert.deepEqual(sim.events.filter((e) => e.startsWith("checkpoint:")), [`checkpoint:${spec.checkpoint.id}`]);
      assert.equal(doc.activeElement.id, "sk-reset");
      return;
    }
    assert.deepEqual(sim.events.filter((e) => e.startsWith("checkpoint:")), [], "with two views the checkpoint waits for the switch");
    assert.equal(doc.activeElement.id, "sk-switch", "focus moves on purpose to the switch");

    await sim.press("#sk-switch");
    const moved = spec.cards.filter((c) => per(c.bin, views[0].id) !== per(c.bin, views[1].id));
    for (const c of spec.cards) {
      assert.ok(doc.querySelector(`[data-list="${per(c.bin, views[1].id)}"] [data-card="${c.id}"]`), `${c.id} sits in its ${views[1].id} bin`);
      assert.equal(doc.querySelector(`[data-card="${c.id}"]`).getAttribute("class").includes("sk-moved"), moved.includes(c), `${c.id}: marked moved only if its bin changed`);
    }
    assert.equal(doc.activeElement.id, "sk-switch", "the switch keeps focus");
    assert.equal(doc.querySelector("#sk-switch").textContent, views[0].button);
    await sim.press("#sk-switch");
    assert.equal(doc.querySelector("#sk-switch").textContent, views[1].button);
    assert.deepEqual(sim.events.filter((e) => e.startsWith("checkpoint:")), [`checkpoint:${spec.checkpoint.id}`], "the checkpoint fires once");

    await sim.press("#sk-reset");
    assert.equal(doc.querySelectorAll("[data-card]").length, 0, "Reset empties the bins");
    assert.ok(!doc.querySelector("#sk-chips").hidden, "and brings the deck back");
    assert.match(doc.querySelector("#sk-next").textContent, /Card 1 of/);
    assert.equal(doc.activeElement.id, "sk-reset");
  });

  test(`${id}: clicking a sorted card shows its why without building a control again`, async () => {
    const spec = specOf(id);
    const views = spec.views ?? [{ id: "only" }];
    const sim = await loadSim(id);
    const c = spec.cards[0];
    await sim.press(`[data-bin="${per(c.bin, views[0].id)}"]`);
    await sim.press(`[data-bin="${per(spec.cards[1].bin, views[0].id)}"]`);
    const button = sim.find(`[data-card="${c.id}"]`);
    await sim.press(`[data-card="${c.id}"]`);
    assert.equal(sim.doc.activeElement, button, "the card keeps focus");
    assert.equal(button.getAttribute("aria-pressed"), "true");
    const text = sim.find("#sk-caption").textContent.replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
    assert.equal(text, per(c.why, views[0].id).replace(/`/g, ""));
  });
}
