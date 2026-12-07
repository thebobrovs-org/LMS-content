// callback-chain (ADK development 4.1), run against the real main.js in the small DOM of sim-dom.mjs. The turns
// are the ones google-adk 2.16.0 runs with a scripted model and all six callbacks set:
// - all None: before_agent, before_model, after_model, before_tool, after_tool, before_model, after_model,
//   after_agent, with CALL, RESULT and TEXT events, two model calls and one tool run;
// - before_tool returning {} (or an error dict) skips lookup_ticket, after_tool still runs on the stand-in, the
//   model reads it, and the one checkpoint fires once;
// - before_agent returning Content skips the run and after_agent with it; before_model returning an LlmResponse
//   skips the model and after_model; after_model returning an LlmResponse replaces the function call;
// - after_agent's Content is appended after the agent's answer, not a replacement.
// Run by `npm run gate`.
import assert from "node:assert/strict";
import { test } from "node:test";
import { loadSim } from "./sim-dom.mjs";

const text = (sim, sel) => sim.find(sel).textContent.replace(/\s+/g, " ").trim();
const set = (sim, hook, val) => sim.press(`[data-hook="${hook}"][data-val="${val}"]`);
const fired = (sim) => sim.events.filter((e) => e === "checkpoint:observe-short-circuit").length;
/** The callback pills that fired, in their firing order, read from the numbered badges. */
const order = (sim) => {
  const label = sim.find("#svg").getAttribute("aria-label");
  const m = label.match(/Fired in order: ([^.]*)\./);
  return m ? m[1].split(", ").map((s) => s.replace(/ \(.*\)$/, "")) : [];
};

test("callback-chain: with every callback returning None the turn fires all eight slots in ADK's order", async () => {
  const sim = await loadSim("callback-chain");
  await sim.press("#run");
  assert.deepEqual(order(sim), ["before_agent", "before_model", "after_model", "before_tool", "after_tool", "before_model", "after_model", "after_agent"]);
  assert.equal(text(sim, "#readout"), "Callbacks fired: 8 · model calls: 2 · lookup_ticket runs: 1 · events: 3, plus the user's message");
  assert.match(text(sim, "#svg"), /1 CALL/);
  assert.match(text(sim, "#svg"), /2 RESULT/);
  assert.match(text(sim, "#svg"), /3 TEXT/);
  assert.doesNotMatch(text(sim, "#svg"), /callback/, "no event comes from a callback");
  assert.equal(fired(sim), 0);
  assert.equal(text(sim, "#step"), "Done");
});

test("callback-chain: Next step walks the turn one slot at a time", async () => {
  const sim = await loadSim("callback-chain");
  await sim.press("#step");
  assert.match(text(sim, "#caption"), /^before_agent_callback returned None/);
  await sim.press("#step");
  await sim.press("#step");
  assert.match(text(sim, "#caption"), /function call: lookup_ticket/);
  assert.equal(text(sim, "#readout"), "Callbacks fired: 2 · model calls: 1 · lookup_ticket runs: 0 · events: 0, plus the user's message");
});

test("callback-chain: before_tool returning {} skips the tool; after_tool and the model still see {}; the checkpoint fires once", async () => {
  const sim = await loadSim("callback-chain");
  await sim.press('[data-predict="run"]');
  assert.match(text(sim, "#verdict"), /set before_tool to \{\}/);
  await set(sim, "before_tool", "empty");
  for (let i = 0; i < 5; i++) await sim.press("#step");
  assert.match(text(sim, "#caption"), /only whether the value is None/);
  assert.equal(fired(sim), 0);
  await sim.press("#step");
  assert.match(text(sim, "#svg"), /skipped: \{\} is its result/);
  assert.equal(fired(sim), 1);
  await sim.press("#step");
  assert.match(text(sim, "#caption"), /after_tool_callback still runs/);
  assert.match(text(sim, "#verdict"), /You picked: It runs: \{\} counts as None\. Not so/);
  await sim.press("#run");
  assert.deepEqual(order(sim), ["before_agent", "before_model", "after_model", "before_tool", "after_tool", "before_model", "after_model", "after_agent"]);
  assert.equal(text(sim, "#readout"), "Callbacks fired: 8 · model calls: 2 · lookup_ticket runs: 0 · events: 3, plus the user's message");
  assert.match(text(sim, "#svg"), /2 RESULT · callback \{\}/);
  assert.match(text(sim, "#svg"), /3 TEXT couldn't find anything/);
  await set(sim, "before_tool", "error");
  await sim.press("#run");
  assert.match(text(sim, "#svg"), /skipped: dict is its result/);
  assert.equal(fired(sim), 1, "fires once");
});

test("callback-chain: the right prediction is confirmed once the run passes after_tool", async () => {
  const sim = await loadSim("callback-chain");
  await sim.press('[data-predict="skip"]');
  await set(sim, "before_tool", "empty");
  await sim.press("#run");
  assert.match(text(sim, "#verdict"), /Right: ADK checks a tool callback's value only against None/);
});

test("callback-chain: before_agent Content skips the whole run, after_agent included", async () => {
  const sim = await loadSim("callback-chain");
  await set(sim, "before_agent", "value");
  await set(sim, "after_agent", "value");
  await sim.press("#run");
  assert.deepEqual(order(sim), ["before_agent"]);
  assert.equal(text(sim, "#readout"), "Callbacks fired: 1 · model calls: 0 · lookup_ticket runs: 0 · events: 1, plus the user's message");
  assert.match(text(sim, "#svg"), /did not run/);
  assert.match(text(sim, "#caption"), /two events: the user's message and the notice/);
  assert.equal(fired(sim), 0);
});

test("callback-chain: before_model LlmResponse skips the model and after_model; the turn ends without the tool", async () => {
  const sim = await loadSim("callback-chain");
  await set(sim, "before_model", "value");
  await sim.press("#run");
  assert.deepEqual(order(sim), ["before_agent", "before_model", "after_agent"]);
  assert.equal(text(sim, "#readout"), "Callbacks fired: 3 · model calls: 0 · lookup_ticket runs: 0 · events: 1, plus the user's message");
  assert.match(text(sim, "#svg"), /skipped: stand-in reply/);
});

test("callback-chain: after_model LlmResponse replaces the function call, so the tool is never reached", async () => {
  const sim = await loadSim("callback-chain");
  await set(sim, "after_model", "value");
  await sim.press("#run");
  assert.deepEqual(order(sim), ["before_agent", "before_model", "after_model", "after_agent"]);
  assert.equal(text(sim, "#readout"), "Callbacks fired: 4 · model calls: 1 · lookup_ticket runs: 0 · events: 1, plus the user's message");
});

test("callback-chain: after_tool's dict replaces the result; after_agent's Content is appended as a fourth event", async () => {
  const sim = await loadSim("callback-chain");
  await set(sim, "after_tool", "value");
  await set(sim, "after_agent", "value");
  await sim.press("#run");
  assert.match(text(sim, "#svg"), /2 RESULT · callback \{summary, note\}/);
  assert.match(text(sim, "#svg"), /3 TEXT T-1042: VPN drops/);
  assert.match(text(sim, "#svg"), /4 TEXT · callback Was this helpful\?/);
  assert.match(text(sim, "#caption"), /one more event after the agent's own answer/);
  assert.equal(text(sim, "#readout"), "Callbacks fired: 8 · model calls: 2 · lookup_ticket runs: 1 · events: 4, plus the user's message");
});

test("callback-chain: changing a return value restarts the turn; Reset restores all None", async () => {
  const sim = await loadSim("callback-chain");
  await sim.press("#run");
  await set(sim, "before_model", "value");
  assert.match(text(sim, "#caption"), /Pick what each callback returns/);
  await sim.press("#reset");
  assert.equal(sim.find('[data-hook="before_model"][data-val="none"]').getAttribute("aria-pressed"), "true");
});
