// workflow-run, run against the real main.js in the small DOM of sim-dom.mjs. The behaviour it checks was run on
// google-adk 2.16.0 (workflow/_graph.py get_next_pending_nodes, workflow/_join_node.py, workflow/utils/_retry_utils.py):
// - route: labelled edges run on a matching route, DEFAULT_ROUTE only when no label matched, an unlabelled edge always;
//   the JoinNode waits for both lookups; a route nothing matches ends the branch with a logged warning, and the
//   checkpoint fires once, then;
// - retry: the lesson's policy gives attempts at 0, 0.5 and 3.5 s, does not retry an unlisted TypeError, and stops after
//   max_attempts; RetryConfig() retries the bug five times, at the waits one jittered 2.16.0 run drew.
// Run by `npm run gate`.
import assert from "node:assert/strict";
import { test } from "node:test";
import { loadSim } from "./sim-dom.mjs";

const text = (sim, sel) => sim.find(sel).textContent.replace(/\s+/g, " ").trim();
const stepTo = async (sim, n) => { for (let i = 0; i < n; i++) await sim.press("#step"); };
const count = (sim, id) => sim.events.filter((e) => e === `checkpoint:${id}`).length;

test("workflow-run route: a hardware ticket fans out, the join waits for both lookups, and DEFAULT_ROUTE is skipped", async () => {
  const sim = await loadSim("workflow-run");
  await stepTo(sim, 2);
  assert.match(text(sim, "#caption"), /Event\(route='hardware', output=node_input\)/);
  assert.match(text(sim, "#svg"), /route='hardware'/);
  await stepTo(sim, 1);
  assert.match(text(sim, "#caption"), /DEFAULT_ROUTE is skipped, because a label matched/);
  assert.match(text(sim, "#svg"), /✗ access/);
  assert.match(text(sim, "#svg"), /– DEFAULT_ROUTE/);
  await stepTo(sim, 2);
  assert.match(text(sim, "#svg"), /waiting: 1 of 2/);
  assert.match(text(sim, "#caption"), /1 of 2 inputs, so it does not run yet/);
  await stepTo(sim, 3);
  assert.match(text(sim, "#caption"), /receives only that sentence/);
  assert.match(text(sim, "#readout"), /model calls 2 · nodes run 7/);
  assert.equal(count(sim, "observe-unmatched-route"), 0);
});

test("workflow-run route: a software ticket takes DEFAULT_ROUTE; an unlabelled edge runs alongside", async () => {
  const sim = await loadSim("workflow-run");
  await sim.press('[data-ticket="software"]');
  await sim.press('[data-edge="audit"]');
  await stepTo(sim, 3);
  assert.match(text(sim, "#caption"), /no label matches; so DEFAULT_ROUTE runs; the unlabelled edge to audit_log runs whatever the route/);
  await stepTo(sim, 1);
  assert.match(text(sim, "#caption"), /general_reply/);
  assert.match(text(sim, "#caption"), /audit_log runs at the same time/);
  assert.equal(count(sim, "observe-unmatched-route"), 0);
});

test("workflow-run route: T-1042 with no DEFAULT_ROUTE ends the branch with a warning, and the checkpoint fires once", async () => {
  const sim = await loadSim("workflow-run");
  await sim.press('[data-predict="error"]');
  await sim.press('[data-ticket="network"]');
  await sim.press('[data-edge="def"]');
  assert.equal(text(sim, "#verdict"), "", "no verdict before the run");
  await sim.press("#run");
  await sim.advance(3000);
  assert.match(text(sim, "#caption"), /WARNING Node 'route_ticket' has conditional\/DEFAULT edges but none were matched by the emitted route\(s\): network\. The branch will end\./);
  assert.match(text(sim, "#svg"), /WARNING logged/);
  assert.match(text(sim, "#verdict"), /You picked: the run raises an error\. Not so\./);
  assert.equal(count(sim, "observe-unmatched-route"), 1);
  await sim.press("#run");
  await sim.advance(3000);
  assert.equal(count(sim, "observe-unmatched-route"), 1, "fires once");
});

test("workflow-run route: with the unlabelled edge, an unmatched route ends silently (no warning)", async () => {
  const sim = await loadSim("workflow-run");
  await sim.press('[data-ticket="network"]');
  await sim.press('[data-edge="def"]');
  await sim.press('[data-edge="audit"]');
  await stepTo(sim, 4);
  assert.match(text(sim, "#caption"), /No warning either/);
  assert.doesNotMatch(text(sim, "#svg"), /WARNING logged/);
  assert.equal(count(sim, "observe-unmatched-route"), 0);
  await sim.press("#reset");
  assert.equal(sim.find('[data-ticket="hardware"]').getAttribute("aria-pressed"), "true");
  assert.equal(sim.find('[data-edge="def"]').getAttribute("aria-pressed"), "true");
});

test("workflow-run retry: the lesson's policy gives the lesson's timeline, 0, 0.5 and 3.5 s", async () => {
  const sim = await loadSim("workflow-run", { scenario: "retry" });
  await sim.press("#run");
  await sim.advance(3000);
  const svg = text(sim, "#svg");
  assert.match(svg, /✗ 503, starts at 0\.00 s/);
  assert.match(svg, /✗ hung: timed out at 2\.0 s, starts at 0\.50 s/);
  assert.match(svg, /✓ T-2002 filed, starts at 3\.50 s/);
  assert.match(svg, /wait 1\.00 s/);
  assert.match(text(sim, "#readout"), /Attempts 3 of max 3 · last starts at 3\.50 s · T-2002 filed/);
});

test("workflow-run retry: an unlisted TypeError is not retried; 503 every time stops at max_attempts", async () => {
  const sim = await loadSim("workflow-run", { scenario: "retry" });
  await sim.press('[data-failure="bug"]');
  await sim.press("#run");
  await sim.advance(3000);
  assert.match(text(sim, "#caption"), /TypeError is not in exceptions, so ADK does not retry it/);
  assert.match(text(sim, "#readout"), /Attempts 1 of max 3/);
  await sim.press('[data-failure="down"]');
  await sim.press("#run");
  await sim.advance(3000);
  assert.match(text(sim, "#caption"), /attempt 3 of max_attempts=3\. run_async raises TicketApiUnavailable to your code at 1\.50 s/);
  assert.equal(count(sim, "observe-retry-policy"), 0);
});

test("workflow-run retry: RetryConfig() retries the bug five times on jittered waits, and the checkpoint fires once", async () => {
  const sim = await loadSim("workflow-run", { scenario: "retry" });
  await sim.press('[data-predict="5"]');
  await sim.press('[data-policy="defaults"]');
  await sim.press('[data-failure="bug"]');
  await sim.press("#run");
  await sim.advance(5000);
  const svg = text(sim, "#svg");
  for (const t of ["0.00", "0.42", "3.35", "7.84", "21.06"]) assert.match(svg, new RegExp(`TypeError, starts at ${t.replace(".", "\\.")} s`));
  assert.match(svg, /wait 13\.22 s \(base 8 s; jitter: 0 to 16 s\)/);
  assert.match(text(sim, "#readout"), /Attempts 5 of max 5 · last starts at 21\.06 s · raised TypeError/);
  assert.match(text(sim, "#verdict"), /You picked 5\. Right\./);
  assert.match(text(sim, "#policy"), /exceptions None/);
  assert.equal(count(sim, "observe-retry-policy"), 1);
  await sim.press("#run");
  await sim.advance(5000);
  assert.equal(count(sim, "observe-retry-policy"), 1, "fires once");
});
