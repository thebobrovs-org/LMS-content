// eval-bench (topics/adk/adk-eval.mdx, topics/adk/user-simulation-and-rubrics.mdx): the learner changes the agent's
// run and every criterion re-scores. This drives the real main.js in the small DOM of sim-dom.mjs: the word-overlap
// scores (ROUGE-1 F-measure with stemming, as ADK computes response_match_score), the pass and fail against each
// threshold, the criteria a simulated user leaves without input, the prediction and its one checkpoint, and focus
// that stays on the control the learner pressed. Run by `npm run gate`.
import assert from "node:assert/strict";
import { test } from "node:test";
import { loadSim } from "./sim-dom.mjs";

/** Each criterion's row: its name, and its badge text. */
const rows = (doc) => doc.querySelectorAll(".eb-j").map((li) => [li.querySelector("code").textContent, li.querySelector(".eb-badge").textContent]);
const badge = (doc, name) => Object.fromEntries(rows(doc))[name];

test("eval-bench: the reference run passes every criterion it can, on the scripted case", async () => {
  const { doc } = await loadSim("eval-bench");
  assert.equal(badge(doc, "tool_trajectory_avg_score"), "PASS 1.00");
  assert.equal(badge(doc, "response_match_score"), "PASS 1.00");
  assert.equal(badge(doc, "per_turn_user_simulator_quality_v1"), "not evaluated");
  assert.equal(badge(doc, "tool_call_count_v1"), "reported: 2");
  assert.match(doc.querySelector("#eb-readout").textContent, /PASS · all 5 criteria pass · 1 not evaluated/);
});

test("eval-bench: word overlap passes a wrong channel, fails a right paraphrase, and the run's changes reach the right judges", async () => {
  const sim = await loadSim("eval-bench");
  const { doc } = sim;
  const knob = await sim.press('[data-k="wrong"]');
  assert.equal(doc.activeElement, knob, "the knob keeps focus: it is updated in place, not built again");
  assert.equal(knob.getAttribute("aria-pressed"), "true");
  assert.equal(badge(doc, "response_match_score"), "PASS 0.88", "7 of 8 words shared: F = 0.875");
  assert.equal(badge(doc, "hallucinations_v1"), "FAIL 0.00");
  assert.equal(badge(doc, "final_response_match_v2"), "FAIL 0.00");
  await sim.press('[data-k="wrong"]');
  await sim.press('[data-k="para"]');
  assert.equal(badge(doc, "response_match_score"), "FAIL 0.57", "6 shared of 13 and 8 words: F = 0.571");
  assert.equal(badge(doc, "final_response_match_v2"), "PASS 1.00");
  await sim.press('[data-k="para"]');
  await sim.press('[data-k="policy"]');
  assert.equal(badge(doc, "response_match_score"), "FAIL 0.73", "8 shared of 14 and 8 words: F = 0.727");
  assert.equal(badge(doc, "hallucinations_v1"), "FAIL 0.50");
  await sim.press('[data-k="policy"]');
  await sim.press('[data-k="skip"]');
  assert.equal(badge(doc, "tool_trajectory_avg_score"), "FAIL 0.00");
  assert.equal(badge(doc, "rubric_based_tool_use_quality_v1"), "FAIL 0.00");
  assert.equal(badge(doc, "response_match_score"), "PASS 1.00", "the answer is unchanged");
  await sim.press('[data-k="skip"]');
  await sim.press('[data-k="extra"]');
  assert.equal(badge(doc, "tool_trajectory_avg_score"), "FAIL 0.00", "EXACT allows no extra call");
  assert.equal(badge(doc, "tool_call_count_v1"), "reported: 3");
});

test("eval-bench: a simulated user leaves the three reference criteria without input, and the simulator judge gets its scenario", async () => {
  const sim = await loadSim("eval-bench");
  const { doc } = sim;
  const mode = await sim.press('[data-mode="simulated"]');
  assert.equal(doc.activeElement, mode);
  for (const name of ["tool_trajectory_avg_score", "response_match_score", "final_response_match_v2"]) assert.equal(badge(doc, name), "not evaluated", name);
  assert.equal(badge(doc, "per_turn_user_simulator_quality_v1"), "PASS 1.00");
  await sim.press('[data-k="skip"]');
  assert.equal(badge(doc, "rubric_based_tool_use_quality_v1"), "FAIL 0.00", "a rubric reads the actual run, so it still catches the skipped lookup");
  assert.match(doc.querySelector("#eb-readout").textContent, /FAIL · 1 of 3 criteria fail · 3 not evaluated/);
});

test("eval-bench: the prediction is checked on the scripted case's wrong channel, and the checkpoint fires once", async () => {
  const sim = await loadSim("eval-bench");
  const { doc } = sim;
  await sim.press('[data-predict="fail"]');
  assert.match(doc.querySelector("#eb-verdict").textContent, /^Now turn on/);
  await sim.press('[data-mode="simulated"]');
  await sim.press('[data-k="wrong"]');
  assert.deepEqual(sim.events.filter((e) => e.startsWith("checkpoint:")), [], "not on the simulated user, where overlap isn't evaluated");
  await sim.press('[data-mode="scripted"]');
  assert.match(doc.querySelector("#eb-verdict").textContent, /^You said “Fails”\. One wrong word out of eight/);
  await sim.press('[data-predict="pass"]');
  assert.match(doc.querySelector("#eb-verdict").textContent, /^Right: /);
  assert.deepEqual(sim.events.filter((e) => e.startsWith("checkpoint:")), ["checkpoint:observe-judge-blind-spot"]);
  const reset = await sim.press("#eb-reset");
  assert.equal(doc.activeElement, reset);
  assert.equal(badge(doc, "response_match_score"), "PASS 1.00");
  assert.equal(doc.querySelector("#eb-verdict").textContent, "");
});

test("eval-bench: the case prop opens it on the simulated user, with that case's prediction", async () => {
  const sim = await loadSim("eval-bench", { case: "simulated" });
  const { doc } = sim;
  assert.equal(doc.querySelector('[data-mode="simulated"]').getAttribute("aria-pressed"), "true");
  assert.equal(badge(doc, "response_match_score"), "not evaluated");
  assert.match(doc.querySelector(".predict .q").textContent, /simulated user, the agent will skip the ticket lookup/);
  await sim.press('[data-predict="fail"]');
  await sim.press('[data-k="skip"]');
  assert.match(doc.querySelector("#eb-verdict").textContent, /^You said “Fails”\. A scenario has no expected tool calls/);
  assert.deepEqual(sim.events.filter((e) => e.startsWith("checkpoint:")), ["checkpoint:observe-judge-blind-spot"]);
  await sim.press("#eb-reset");
  assert.equal(doc.querySelector('[data-mode="simulated"]').getAttribute("aria-pressed"), "true", "Reset returns to the case it opened on");
});
