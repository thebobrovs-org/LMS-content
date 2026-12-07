// adk-event-stream (adk/runner-and-events), run against the real main.js in the small DOM of sim-dom.mjs:
// - the user's message is appended to the session but never yielded;
// - the tool's state write waits in the invocation context until the function response event carries it, and the
//   Runner commits it with that event;
// - with streaming on, partial chunks reach your code but not the session; only the complete reply is final, and the
//   checkpoint fires once, at the end of a streamed turn;
// - with streaming off, the stream is the lesson's three events, and the checkpoint does not fire.
// Matches google-adk 2.16.0 (runners.py, BaseSessionService.append_event, Event.is_final_response). Run by `npm run gate`.
import assert from "node:assert/strict";
import { test } from "node:test";
import { loadSim } from "./sim-dom.mjs";

const text = (sim, sel) => sim.find(sel).textContent.replace(/\s+/g, " ").trim();
const steps = async (sim, n) => {
  for (let i = 0; i < n; i++) await sim.press("#step");
};
const fired = (sim) => sim.events.filter((e) => e === "checkpoint:observe-event-stream").length;

test("adk-event-stream: the message is stored, not yielded; the delta waits in the context, then commits with the function response", async () => {
  const sim = await loadSim("adk-event-stream");
  await steps(sim, 1);
  assert.match(text(sim, "#caption"), /does not yield it/);
  assert.match(text(sim, "#readout"), /Yielded 0 · stored 1/);
  await steps(sim, 1);
  assert.match(text(sim, "#svg"), /function_call lookup_ticket/);
  assert.match(text(sim, "#readout"), /Yielded 1 · stored 2 · state \{\}/);
  await steps(sim, 1);
  assert.match(text(sim, "#svg"), /pending: not in session/);
  assert.match(text(sim, "#readout"), /state \{\}/, "the tool's write is not in the session yet");
  await steps(sim, 1);
  assert.match(text(sim, "#svg"), /\{'last_ticket': 'T-1042'\} ✓ committed/);
  assert.match(text(sim, "#readout"), /Yielded 2 · stored 3 · state \{last_ticket\}/);
  assert.match(text(sim, "#caption"), /commits the delta/);
});

test("adk-event-stream: streamed partial chunks reach your code, not the session; only the full reply is final", async () => {
  const sim = await loadSim("adk-event-stream");
  await sim.press('[data-predict="6"]');
  await steps(sim, 5);
  assert.match(text(sim, "#svg"), /✕ skip/);
  assert.match(text(sim, "#readout"), /Yielded 3 · stored 3/);
  assert.equal(text(sim, "#verdict"), "", "no verdict before the end");
  await steps(sim, 2);
  assert.equal(fired(sim), 0);
  await steps(sim, 1);
  assert.match(text(sim, "#readout"), /Yielded 6 · stored 4/);
  assert.equal((text(sim, "#svg").match(/final ✓/g) || []).length, 1, "one final response");
  assert.match(text(sim, "#verdict"), /You picked 6\. Not quite: the session holds 4/);
  assert.equal(fired(sim), 1);
  await sim.press("#back");
  await sim.press("#step");
  await sim.press("#step");
  assert.equal(fired(sim), 1, "fires once");
});

test("adk-event-stream: with streaming off the stream is the lesson's three events, and no checkpoint", async () => {
  const sim = await loadSim("adk-event-stream");
  await sim.press('[data-streaming="off"]');
  await sim.press('[data-predict="4"]');
  await sim.press("#end");
  assert.match(text(sim, "#readout"), /Yielded 3 · stored 4 · state \{last_ticket\}/);
  assert.doesNotMatch(text(sim, "#svg"), /PARTIAL/);
  assert.match(text(sim, "#verdict"), /turn it on/);
  assert.equal(fired(sim), 0);
  await sim.press('[data-streaming="on"]');
  await sim.press("#end");
  assert.match(text(sim, "#verdict"), /You picked 4\. Right/);
  assert.equal(fired(sim), 1);
  await sim.press("#reset");
  assert.equal(sim.find('[data-streaming="on"]').getAttribute("aria-pressed"), "true");
  assert.match(text(sim, "#readout"), /Yielded 0 · stored 0/);
});
