// `createSim` is a global from sim-sdk.js (a classic script loaded first). No imports:
// this bundle runs in an opaque-origin sandbox.
//
// Workflow run: how ADK 2.0's workflow runtime (google-adk 2.16.0) moves a ticket through a graph,
// and how it retries a failing node. Two scenarios, picked by the `scenario` prop.
//
// route (graph-workflows): the lesson's triage graph. A node's output goes along its edges. After a
// node emits a route, Graph.get_next_pending_nodes (workflow/_graph.py) runs every unlabelled edge,
// every edge whose label matches the route, and the DEFAULT_ROUTE edges only when no label matched;
// when the node has routed edges and nothing at all runs next, it logs "Node '...' has
// conditional/DEFAULT edges but none were matched by the emitted route(s): ... The branch will end."
// and the branch ends with no error. A JoinNode (workflow/_join_node.py) waits for every
// predecessor and emits their outputs keyed by name. audit_log, on an unlabelled edge, is
// illustrative and not in the lesson's code. The tickets' categories are scripted, as the notebook's
// model is; the finish order of the two lookups is illustrative.
//
// retry (dynamic-workflows): the lesson's file_ticket node with timeout=2.0 under its own policy or
// RetryConfig() defaults (workflow/utils/_retry_utils.py: 5 attempts, initial_delay 1.0, backoff_factor
// 2.0, max_delay 60, jitter 1.0, and with no exceptions list every exception but
// WorkflowConfigurationError and WorkflowInvariantError is retried). Every timeline below was run on
// 2.16.0; the jittered waits are the draws of one real run. Deterministic; motion only while a run plays.

const app = document.getElementById("app");

let scenario = "route";
let reduced = false;
let els = {};
let timer = null;
let pendingFinish = null; // lands a playing run on its end state
let reportedRoute = false;
let reportedRetry = false;

function applyTheme(theme) {
  if (theme === "light" || theme === "dark") document.documentElement.dataset.theme = theme;
  else delete document.documentElement.dataset.theme;
}
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const code = (s) => `<code>${esc(s)}</code>`;
function reportSize() {
  requestAnimationFrame(() => sim.resize(document.body.scrollHeight + 8));
}
function stopTimer() {
  if (timer !== null) clearTimeout(timer);
  timer = null;
}
// A run plays one step at a time while the learner watches; hidden or reduced, it lands at once.
function play(advance, done) {
  stopTimer();
  const tick = () => {
    timer = null;
    if (!advance()) { done(); return; }
    if (reduced || document.visibilityState === "hidden") tick();
    else timer = setTimeout(tick, 650);
  };
  tick();
}
// Hidden mid-run: land on the end state at once instead of ticking in the background.
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState !== "hidden" || timer === null) return;
  stopTimer();
  if (pendingFinish) pendingFinish();
});

// ============================================================================================
// Scenario "route": the triage graph
// ============================================================================================

const TICKETS = {
  access: { pill: "Locked out", text: "I'm locked out of my laptop and have a client call in 10 minutes", category: "access", urgency: "high" },
  hardware: { pill: "Screen flickers", text: "My laptop screen flickers", category: "hardware", urgency: "normal" },
  software: { pill: "Excel crashes", text: "Excel crashes as soon as I open it", category: "software", urgency: "normal" },
  network: { pill: "T-1042: VPN drops", text: "VPN drops every hour", category: "network", urgency: "normal" },
};

const BOX_H = 42;
const NODES = {
  START: { x: 14, y: 8, w: 116, h: 30, label: "START", kind: "start" },
  classify: { x: 14, y: 64, w: 116, label: "classify", kind: "agent", sub: "agent" },
  route_ticket: { x: 14, y: 132, w: 116, label: "route_ticket", kind: "fn", sub: "function" },
  access_reply: { x: 262, y: 8, w: 120, label: "access_reply", kind: "agent", sub: "agent" },
  lookup_asset: { x: 262, y: 78, w: 120, label: "lookup_asset", kind: "fn", sub: "function" },
  check_warranty: { x: 262, y: 132, w: 120, label: "check_warranty", kind: "fn", sub: "function" },
  general_reply: { x: 262, y: 204, w: 120, label: "general_reply", kind: "agent", sub: "agent" },
  audit_log: { x: 262, y: 266, w: 120, label: "audit_log", kind: "fn", sub: "function (illustrative)" },
  gather: { x: 404, y: 105, w: 90, label: "gather", kind: "join", sub: "JoinNode" },
  summarize_hardware: { x: 512, y: 105, w: 144, label: "summarize_hardware", kind: "fn", sub: "function" },
  hardware_reply: { x: 512, y: 190, w: 144, label: "hardware_reply", kind: "agent", sub: "agent" },
};
const mid = (n) => ({ cx: n.x + n.w / 2, cy: n.y + (n.h || BOX_H) / 2, r: n.x + n.w, b: n.y + (n.h || BOX_H) });
// Routed edges leave route_ticket's right side; each carries a label tag near its target.
const EDGES = {
  start: { from: "START", to: "classify" },
  cls: { from: "classify", to: "route_ticket" },
  access: { from: "route_ticket", to: "access_reply", label: "access" },
  hw1: { from: "route_ticket", to: "lookup_asset", label: "hardware" },
  hw2: { from: "route_ticket", to: "check_warranty", label: "hardware" },
  def: { from: "route_ticket", to: "general_reply", label: "DEFAULT_ROUTE" },
  audit: { from: "route_ticket", to: "audit_log", label: "no label" },
  j1: { from: "lookup_asset", to: "gather" },
  j2: { from: "check_warranty", to: "gather" },
  sum: { from: "gather", to: "summarize_hardware" },
  hwr: { from: "summarize_hardware", to: "hardware_reply" },
};
const ROUTED = ["access", "hw1", "hw2", "def", "audit"];

let ticket = "hardware";
let edgeOn = { def: true, audit: false };
let routePredict = null;
let steps = [];
let at = 0;

function edgePath(e) {
  const a = NODES[e.from];
  const b = NODES[e.to];
  const A = mid(a);
  const B = mid(b);
  if (e.from === "START" || e.from === "classify") return `M${A.cx},${A.b} L${B.cx},${b.y - 2}`;
  if (e.from === "summarize_hardware") return `M${A.cx},${A.b} L${B.cx},${b.y - 2}`;
  if (e.to === "gather") return `M${A.r},${A.cy} C${A.r + 16},${A.cy} ${b.x - 16},${B.cy + (e.from === "lookup_asset" ? -6 : 6)} ${b.x - 2},${B.cy + (e.from === "lookup_asset" ? -6 : 6)}`;
  if (e.from === "gather") return `M${A.r},${A.cy} L${b.x - 2},${B.cy}`;
  const sx = A.r;
  const sy = A.cy;
  return `M${sx},${sy} C${sx + 70},${sy} ${b.x - 70},${B.cy} ${b.x - 2},${B.cy}`;
}

/** Every step of the run, as snapshots: node states, edge states, the route, the caption. */
function buildSteps() {
  const t = TICKETS[ticket];
  const cat = t.category;
  const S = { nodes: {}, edges: {}, now: [], route: null, warn: false, end: false, models: 0, ran: 0, join: 0 };
  for (const id of Object.keys(NODES)) S.nodes[id] = "idle";
  for (const id of Object.keys(EDGES)) S.edges[id] = "idle";
  if (!edgeOn.def) { S.nodes.general_reply = "absent"; S.edges.def = "absent"; }
  if (!edgeOn.audit) { S.nodes.audit_log = "absent"; S.edges.audit = "absent"; }
  const out = [];
  const snap = (text) => { out.push({ ...JSON.parse(JSON.stringify(S)), text }); S.now = []; };
  const run = (id, state = "done") => { S.nodes[id] = state; S.now.push(id); if (state === "done") S.ran += 1; if (state === "done" && NODES[id].kind === "agent") S.models += 1; };
  const fire = (id) => { S.edges[id] = "on"; S.now.push("e:" + id); };
  const skipRest = () => { for (const id of Object.keys(NODES)) if (S.nodes[id] === "idle") S.nodes[id] = "skip"; };

  snap(`Pick a ticket and press <strong>Run ticket</strong> or <strong>Step</strong>. Each node gets one input: the output of the node before it.`);
  S.nodes.START = "done";
  fire("start");
  run("classify");
  snap(`${code("classify")} (an agent: model call 1) receives the message "${esc(t.text)}" and emits ${code(`output={'category': '${cat}', 'urgency': '${t.urgency}', ...}`)}. Its edge has no label, so the output always goes on.`);
  fire("cls");
  run("route_ticket");
  S.route = cat;
  snap(`${code("route_ticket")} (a function, no model) receives that dict, validated into ${code("Triage")}, and returns ${code(`Event(route='${cat}', output=node_input)`)}.`);

  // The runtime matches the route against route_ticket's outgoing edges.
  const labelHit = cat === "access" || cat === "hardware";
  S.edges.access = cat === "access" ? "on" : "no";
  S.edges.hw1 = S.edges.hw2 = cat === "hardware" ? "on" : "no";
  if (edgeOn.def) S.edges.def = labelHit ? "skip" : "on";
  if (edgeOn.audit) S.edges.audit = "on";
  if (cat !== "access") S.nodes.access_reply = "skip";
  if (cat !== "hardware") for (const id of ["lookup_asset", "check_warranty", "gather", "summarize_hardware", "hardware_reply"]) S.nodes[id] = "skip";
  if (edgeOn.def && labelHit) S.nodes.general_reply = "skip";
  for (const id of ROUTED) if (S.edges[id] === "on") S.now.push("e:" + id);
  const parts = [];
  parts.push(labelHit ? `the edge${cat === "hardware" ? "s" : ""} labelled '${cat}' match${cat === "hardware" ? "" : "es"}` : `no label matches`);
  if (edgeOn.def) parts.push(labelHit ? "DEFAULT_ROUTE is skipped, because a label matched" : "so DEFAULT_ROUTE runs");
  if (edgeOn.audit) parts.push("the unlabelled edge to audit_log runs whatever the route");
  const nothing = !labelHit && !edgeOn.def && !edgeOn.audit;
  if (nothing) {
    S.warn = true;
    S.end = true;
    skipRest();
    snap(`'${cat}' matches no edge's label and there is no DEFAULT_ROUTE edge, so nothing runs next. ADK only logs: <span class="logline">WARNING Node 'route_ticket' has conditional/DEFAULT edges but none were matched by the emitted route(s): ${cat}. The branch will end.</span>`);
    return out;
  }
  snap(`The runtime compares '${cat}' with each edge's label: ${parts.join("; ")}.`);

  const auditNote = edgeOn.audit ? ` ${code("audit_log")} runs at the same time, on its unlabelled edge.` : "";
  if (edgeOn.audit) run("audit_log");
  if (cat === "access") {
    run("access_reply");
    S.end = true;
    skipRest();
    snap(`${code("access_reply")} (model call 2) receives the ${code("Triage")} and writes the reply.${auditNote} The run ends.`);
    return out;
  }
  if (cat === "hardware") {
    run("lookup_asset", "run");
    run("check_warranty", "run");
    snap(`Both edges labelled 'hardware' matched, so ${code("lookup_asset")} and ${code("check_warranty")} start at once, each with the ${code("Triage")}.${auditNote}`);
    S.nodes.lookup_asset = "done";
    S.ran += 1;
    S.now.push("lookup_asset");
    fire("j1");
    S.join = 1;
    S.nodes.gather = "wait";
    snap(`${code("lookup_asset")} finishes first (an illustrative order) and its dict reaches ${code("gather")}. A JoinNode waits for every predecessor: 1 of 2 inputs, so it does not run yet.`);
    S.nodes.check_warranty = "done";
    S.ran += 1;
    S.now.push("check_warranty");
    fire("j2");
    S.join = 2;
    run("gather");
    snap(`${code("check_warranty")} finishes: 2 of 2. ${code("gather")} runs and emits one dict keyed by node name: ${code("{'lookup_asset': {...}, 'check_warranty': {...}}")}.`);
    fire("sum");
    run("summarize_hardware");
    snap(`${code("summarize_hardware")} receives the joined dict and returns one sentence: "Asset LT-0042 (ThinkPad X1 Carbon (2023)), warranty active until 2027-03-31."`);
    fire("hwr");
    run("hardware_reply");
    S.end = true;
    skipRest();
    snap(`${code("hardware_reply")} (model call 2) receives only that sentence, as its one message, and writes the reply. The run ends.`);
    return out;
  }
  if (edgeOn.def) {
    run("general_reply");
    S.end = true;
    skipRest();
    snap(`${code("general_reply")} (model call 2) receives the ${code("Triage")} and writes the usual fix.${auditNote} The run ends.`);
    return out;
  }
  // No label, no DEFAULT_ROUTE, but the unlabelled edge ran: the branch ends silently.
  S.end = true;
  skipRest();
  snap(`${code("audit_log")} runs and returns ${code("None")}, and the run ends with no reply. No warning either: ADK logs one only when nothing at all runs next, and the unlabelled edge did run.`);
  return out;
}

function nodeSvg(id, s) {
  const n = NODES[id];
  const st = s.nodes[id];
  const now = s.now.includes(id);
  const h = n.h || BOX_H;
  const cls = ["node", `kind-${n.kind}`, `st-${st}`, now ? "now" : ""].join(" ");
  if (n.kind === "start") {
    return `<g class="${cls}"><rect x="${n.x}" y="${n.y}" width="${n.w}" height="${h}" rx="15"/><text x="${n.x + n.w / 2}" y="${n.y + 19}" class="k-label k-code" text-anchor="middle">START</text></g>`;
  }
  let sub = n.sub;
  if (st === "run") sub = "running";
  else if (st === "done") sub = `${n.kind === "join" ? "join" : n.sub.split(" ")[0]} · ran ✓`;
  else if (st === "skip") sub = "not run";
  else if (st === "absent") sub = "no edge to it";
  else if (st === "wait") sub = `waiting: ${s.join} of 2`;
  return `<g class="${cls}"><rect x="${n.x}" y="${n.y}" width="${n.w}" height="${h}" rx="8"/>${n.kind === "join" ? `<rect class="inner" x="${n.x + 3}" y="${n.y + 3}" width="${n.w - 6}" height="${h - 6}" rx="6"/>` : ""}<text x="${n.x + n.w / 2}" y="${n.y + 18}" class="k-label k-code" text-anchor="middle">${n.label}</text><text x="${n.x + n.w / 2}" y="${n.y + 33}" class="k-small" text-anchor="middle">${sub}</text></g>`;
}

function edgeSvg(id, s) {
  const e = EDGES[id];
  const st = s.edges[id];
  const now = s.now.includes("e:" + id);
  const path = `<path class="edge st-${st}${now ? " now" : ""}" d="${edgePath(e)}" marker-end="url(#arrow-${now ? "now" : st === "on" ? "on" : "idle"})"/>`;
  if (!e.label) return path;
  const B = mid(NODES[e.to]);
  const mark = st === "on" ? "✓ " : st === "no" ? "✗ " : st === "skip" ? "– " : "";
  const text = mark + e.label;
  const w = text.length * 6.4 + 12;
  const x = NODES[e.to].x - 8 - w;
  const y = B.cy - 9;
  return `${path}<g class="tag st-${st}${now ? " now" : ""}"><rect x="${x}" y="${y}" width="${w}" height="18" rx="4"/><text x="${x + w / 2}" y="${y + 12.5}" class="k-small k-code" text-anchor="middle">${esc(text)}</text></g>`;
}

function routeSvg(s) {
  const marker = (name) => `<marker id="arrow-${name}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="ah-${name}"/></marker>`;
  const order = ["start", "cls", "j1", "j2", "sum", "hwr", "def", "audit", "access", "hw1", "hw2"];
  let extra = "";
  if (s.route) extra += `<g class="emit"><rect x="14" y="182" width="116" height="22" rx="4"/><text x="72" y="197" class="k-small k-code" text-anchor="middle">route='${esc(s.route)}'</text></g>`;
  if (s.warn) extra += `<g class="warn"><rect x="14" y="244" width="166" height="46" rx="8"/><text x="24" y="263" class="k-label">⚠ WARNING logged</text><text x="24" y="280" class="k-small">branch ends, no error</text></g>`;
  return `<defs>${["idle", "on", "now"].map(marker).join("")}</defs>
    ${order.map((id) => edgeSvg(id, s)).join("")}
    ${Object.keys(NODES).map((id) => nodeSvg(id, s)).join("")}
    ${extra}`;
}

function routeAria(s) {
  const ran = Object.keys(NODES).filter((id) => id !== "START" && s.nodes[id] === "done");
  const t = TICKETS[ticket];
  let txt = `The triage workflow graph, ticket "${t.text}".`;
  txt += ran.length ? ` Nodes that ran: ${ran.join(", ")}.` : " Nothing has run yet.";
  if (s.route) txt += ` route_ticket emitted route '${s.route}'.`;
  if (s.nodes.gather === "wait") txt += " gather is waiting for 1 of 2 inputs.";
  if (s.warn) txt += " No edge matched; a warning was logged and the branch ended.";
  return txt;
}

function routeVerdict(s) {
  if (!s.end || TICKETS[ticket].category !== "network" || edgeOn.def) return "";
  const why = edgeOn.audit
    ? "The audit_log edge ran, so not even a warning appears. Turn it off to see one."
    : "No label matched and there is no DEFAULT_ROUTE edge: nothing runs, and ADK logs a warning.";
  if (!routePredict) return `The branch ends with no error. ${why}`;
  const right = routePredict === "ends";
  const picked = { reply: "general_reply runs anyway", error: "the run raises an error", ends: "the branch ends with a warning" }[routePredict];
  return `You picked: ${picked}. ${right ? "Right." : "Not so."} ${why}`;
}

function renderRoute() {
  const s = steps[at];
  els.svg.innerHTML = routeSvg(s);
  els.svg.setAttribute("aria-label", routeAria(s));
  els.caption.innerHTML = s.text;
  els.verdict.textContent = routeVerdict(s);
  els.readout.innerHTML = at === 0
    ? `Step 0 of ${steps.length - 1} · the route is picked by your code, not a model`
    : `Step ${at} of ${steps.length - 1} · model calls <strong>${s.models}</strong> · nodes run <strong>${s.ran}</strong>${s.route ? " · route chosen by code" : ""}`;
  for (const b of app.querySelectorAll("[data-ticket]")) b.setAttribute("aria-pressed", String(b.dataset.ticket === ticket));
  for (const b of app.querySelectorAll("[data-edge]")) b.setAttribute("aria-pressed", String(edgeOn[b.dataset.edge]));
  for (const b of app.querySelectorAll("[data-predict]")) b.setAttribute("aria-pressed", String(b.dataset.predict === routePredict));
  reportSize();
}

function routeArrive() {
  const s = steps[at];
  if (s.end) {
    sim.event("run-finished", { ticket, def: edgeOn.def, audit: edgeOn.audit, warned: s.warn });
    if (s.warn && !reportedRoute) {
      reportedRoute = true;
      sim.checkpoint("observe-unmatched-route");
    }
  }
}

function routeReset() {
  stopTimer();
  steps = buildSteps();
  at = 0;
  renderRoute();
}

function routeStep() {
  stopTimer();
  if (at >= steps.length - 1) return false;
  at += 1;
  renderRoute();
  routeArrive();
  return true;
}

function routeRun() {
  if (timer !== null) return;
  if (at >= steps.length - 1) { at = 0; renderRoute(); }
  sim.event("run-started", { ticket });
  pendingFinish = () => { while (at < steps.length - 1) { at += 1; routeArrive(); } renderRoute(); pendingFinish = null; };
  play(() => {
    if (at >= steps.length - 1) return false;
    at += 1;
    renderRoute();
    routeArrive();
    return true;
  }, () => { pendingFinish = null; });
}

function buildRoute() {
  app.innerHTML = `
    <details class="panel predict" open>
      <summary class="q">Predict first: T-1042 is classified <code>network</code> and there is <strong>no DEFAULT_ROUTE edge</strong>. What happens after <code>route_ticket</code>?</summary>
      <div class="chips" role="group" aria-label="Your prediction">
        <button type="button" class="chip" data-predict="reply" aria-pressed="false">general_reply runs anyway</button>
        <button type="button" class="chip" data-predict="error" aria-pressed="false">The run raises an error</button>
        <button type="button" class="chip" data-predict="ends" aria-pressed="false">The branch ends with a warning</button>
      </div>
      <p class="verdict" id="verdict" role="status"></p>
    </details>
    <div class="panel stage">
      <div class="scroll" tabindex="0" role="region" aria-label="The triage workflow graph">
        <svg id="svg" viewBox="0 0 664 316" role="img" aria-label="The triage workflow graph."></svg>
      </div>
      <p class="caption" id="caption" role="status"></p>
      <div class="controls">
        <div class="seg" role="group" aria-label="Ticket">
          <span class="seglabel">Ticket</span>
          ${Object.entries(TICKETS).map(([k, v]) => `<button type="button" class="pill" data-ticket="${k}" aria-pressed="false">${v.pill}</button>`).join("")}
        </div>
        <div class="seg" role="group" aria-label="Edges in the graph">
          <span class="seglabel">Edges</span>
          <button type="button" class="pill" data-edge="def" aria-pressed="true">DEFAULT_ROUTE</button>
          <button type="button" class="pill" data-edge="audit" aria-pressed="false">No label → audit_log</button>
        </div>
        <div class="buttons">
          <button type="button" id="run" class="primary">Run ticket</button>
          <button type="button" id="step">Step</button>
          <button type="button" id="reset">Reset</button>
        </div>
      </div>
      <p class="readout" id="readout"></p>
    </div>
    <p class="legend">Violet: agent node (a model call). Teal: function node (code). Blue: now; green ✓: ran; dashed: not run. audit_log is illustrative; ticket categories are scripted.</p>`;
  grab(["verdict", "svg", "caption", "readout", "run", "step", "reset"]);
  for (const b of app.querySelectorAll("[data-ticket]")) b.addEventListener("click", () => { ticket = b.dataset.ticket; routeReset(); });
  for (const b of app.querySelectorAll("[data-edge]")) b.addEventListener("click", () => { edgeOn[b.dataset.edge] = !edgeOn[b.dataset.edge]; routeReset(); });
  for (const b of app.querySelectorAll("[data-predict]")) b.addEventListener("click", () => { routePredict = b.dataset.predict; sim.event("predicted", { pick: routePredict }); renderRoute(); });
  els.run.addEventListener("click", routeRun);
  els.step.addEventListener("click", routeStep);
  els.reset.addEventListener("click", () => { ticket = "hardware"; edgeOn = { def: true, audit: false }; routeReset(); });
  routeReset();
}

// ============================================================================================
// Scenario "retry": file_ticket's attempts on a timeline
// ============================================================================================

const POLICIES = {
  lesson: {
    pill: "The lesson's policy",
    max: 3, init: 0.5, factor: 2, maxDelay: 60, jitter: 0,
    exceptions: ["TicketApiUnavailable", "NodeTimeoutError"],
    code: "@node(retry_config=RetryConfig(\n         max_attempts=3, initial_delay=0.5, jitter=0.0,\n         exceptions=[TicketApiUnavailable, NodeTimeoutError]),\n      timeout=2.0)",
  },
  defaults: {
    pill: "RetryConfig() defaults",
    max: 5, init: 1, factor: 2, maxDelay: 60, jitter: 1,
    exceptions: null,
    // The waits one real run on google-adk 2.16.0 drew with jitter 1.0; every run draws new ones.
    draws: [0.42, 2.93, 4.49, 13.22],
    code: "@node(retry_config=RetryConfig(), timeout=2.0)\n# RetryConfig() means: max_attempts 5, initial_delay 1.0,\n# backoff_factor 2.0, max_delay 60.0, jitter 1.0,\n# exceptions None (retry almost any exception)",
  },
};
const FAILURES = {
  flaky: { pill: "503, hang, then OK", script: ["503", "hang", "ok"] },
  down: { pill: "503 every time", script: ["503"] },
  bug: { pill: "A bug (TypeError)", script: ["bug"] },
};
const ERR = { 503: "TicketApiUnavailable", hang: "NodeTimeoutError", bug: "TypeError", ok: null };
const TIMEOUT = 2.0;

let policy = "lesson";
let failure = "flaky";
let retryPredict = null;
let shown = 0;

const fmt = (x) => `${(Math.round(x * 100) / 100).toFixed(2)} s`;

/** The attempts ADK makes, as _should_retry_node and _get_retry_delay decide them. */
function simulate() {
  const P = POLICIES[policy];
  const script = FAILURES[failure].script;
  const attempts = [];
  let t = 0;
  let outcome = null;
  for (let a = 1; ; a++) {
    const kind = script[Math.min(a, script.length) - 1];
    const start = t;
    const end = start + (kind === "hang" ? TIMEOUT : 0);
    const err = ERR[kind];
    const att = { a, start, end, kind, err, wait: null };
    attempts.push(att);
    if (!err) { outcome = { ok: true }; break; }
    if (P.exceptions && !P.exceptions.includes(err)) { outcome = { ok: false, why: "unlisted", err }; break; }
    if (a >= P.max) { outcome = { ok: false, why: "used", err }; break; }
    let base = Math.min(P.init * Math.pow(P.factor, a - 1), P.maxDelay);
    let lo = base;
    let hi = base;
    let delay = base;
    if (P.jitter > 0) {
      base = Math.min(base, P.maxDelay / (1 + P.jitter));
      lo = Math.max(0, base * (1 - P.jitter));
      hi = base * (1 + P.jitter);
      delay = P.draws[a - 1];
    }
    att.wait = { base, lo, hi, delay };
    t = end + delay;
  }
  return { attempts, outcome, P };
}

function niceStep(T) {
  for (const s of [0.5, 1, 2, 5, 10]) if (T / s <= 8) return s;
  return 20;
}

function retrySvg(r, k) {
  const rows = r.P.max;
  const X0 = 96;
  const X1 = 650;
  let T = 0;
  r.attempts.forEach((a) => { T = Math.max(T, a.end, a.wait ? a.end + a.wait.hi : 0); });
  const step = niceStep(Math.max(T, 1));
  T = Math.max(step * Math.ceil((T + 0.01) / step), step * 2);
  const x = (t) => X0 + (t / T) * (X1 - X0);
  const rowY = (i) => 10 + i * 50;
  const H = rowY(rows) + 24;
  let g = "";
  for (let v = 0; v <= T + 1e-9; v += step) {
    g += `<line class="grid" x1="${x(v)}" y1="8" x2="${x(v)}" y2="${H - 22}"/><text x="${x(v)}" y="${H - 8}" class="k-small" text-anchor="middle">${+v.toFixed(1)} s</text>`;
  }
  for (let i = 0; i < rows; i++) {
    const y = rowY(i);
    const a = r.attempts[i];
    const visible = a && i < k;
    g += `<text x="10" y="${y + 29}" class="k-label ${visible ? "" : "dim"}">attempt ${i + 1}</text>`;
    if (!visible) {
      g += `<rect class="slot" x="${X0}" y="${y + 15}" width="${X1 - X0}" height="20" rx="4"/>`;
      continue;
    }
    const prev = r.attempts[i - 1];
    if (prev && prev.wait) {
      const w = prev.wait;
      if (w.hi > w.lo) {
        g += `<rect class="band" x="${x(prev.end + w.lo)}" y="${y + 15}" width="${x(prev.end + w.hi) - x(prev.end + w.lo)}" height="20" rx="4"/>`;
        g += `<line class="basetick" x1="${x(prev.end + w.base)}" y1="${y + 12}" x2="${x(prev.end + w.base)}" y2="${y + 38}"/>`;
      }
      g += `<line class="wait" x1="${x(prev.end)}" y1="${y + 25}" x2="${x(a.start)}" y2="${y + 25}"/>`;
      const label = w.hi > w.lo ? `wait ${fmt(w.delay)} (base ${+w.base.toFixed(2)} s; jitter: 0 to ${+w.hi.toFixed(2)} s)` : `wait ${fmt(w.delay)}`;
      g += `<text x="${Math.max(X0, Math.min(x(prev.end), X1 - label.length * 5.8))}" y="${y + 9}" class="k-small">${label}</text>`;
    }
    const bx = x(a.start);
    const bw = Math.max(8, x(a.end) - x(a.start));
    const cls = a.err ? "fail" : "ok";
    const note = a.kind === "503" ? "503" : a.kind === "hang" ? "hung: timed out at 2.0 s" : a.kind === "bug" ? "TypeError" : "T-2002 filed";
    g += `<rect class="bar ${cls}${i === k - 1 ? " now" : ""}" x="${bx}" y="${y + 15}" width="${bw}" height="20" rx="4"/>`;
    const label = `${a.err ? "✗" : "✓"} ${note}, starts at ${fmt(a.start)}`;
    g += `<text x="${Math.max(X0, Math.min(bx, X1 - label.length * 6.3))}" y="${y + 47}" class="k-small bartext ${cls}">${label}</text>`;
  }
  return { svg: g, H };
}

function retryCaption(r, k) {
  if (k === 0) return `Pick a policy and a failure, then press <strong>Run file_ticket</strong>. ${code("timeout=2.0")} applies to each attempt.`;
  const a = r.attempts[k - 1];
  const P = r.P;
  const head = k === 1 ? `Attempt 1 starts at 0 s.` : `Attempt ${a.a} starts at ${fmt(a.start)}.`;
  if (!a.err) return `${head} The API answers: ${code("{'ticket_id': 'T-2002', ...}")} is the node's output, and the workflow goes on.`;
  const what = a.kind === "hang" ? `The API hangs; the timeout cancels it at ${fmt(a.end)} and raises ${code("NodeTimeoutError")}.` : a.kind === "bug" ? `The node's own bug raises ${code("TypeError")}.` : `The API answers 503: ${code("TicketApiUnavailable")}.`;
  if (k < r.attempts.length) {
    const w = a.wait;
    const listed = P.exceptions ? "it is in exceptions" : "exceptions is None, so almost anything is retried";
    const wait = P.jitter > 0 ? `waits ${fmt(w.delay)}: jitter drew it between 0 and ${+w.hi.toFixed(2)} s around the base ${+w.base.toFixed(2)} s` : `waits ${fmt(w.delay)} (${a.a === 1 ? "initial_delay" : `doubled by backoff_factor`})`;
    return `${head} ${what} Retried, because ${listed}; the runtime ${wait}.`;
  }
  const o = r.outcome;
  const why = o.why === "unlisted" ? `${o.err} is not in exceptions, so ADK does not retry it` : `that was attempt ${a.a} of max_attempts=${P.max}`;
  return `${head} ${what} Not retried: ${why}. ${code("run_async")} raises ${code(o.err)} to your code at ${fmt(a.start + (a.end - a.start))}.`;
}

function retryVerdict(r, k) {
  if (k < r.attempts.length || policy !== "defaults" || failure !== "bug") return "";
  const why = "With no exceptions list, RetryConfig() retries a bug too: the TypeError runs all five attempts. List the transient errors.";
  if (!retryPredict) return why;
  return `You picked ${retryPredict}. ${retryPredict === "5" ? "Right." : "Not so."} ${why}`;
}

function renderRetry() {
  const r = simulate();
  const { svg, H } = retrySvg(r, shown);
  els.svg.setAttribute("viewBox", `0 0 664 ${H}`);
  els.svg.innerHTML = svg;
  const done = r.attempts.slice(0, shown);
  els.svg.setAttribute("aria-label", shown === 0
    ? `A timeline of file_ticket's attempts under ${POLICIES[policy].pill}, not run yet.`
    : `Timeline: ${done.map((a) => `attempt ${a.a} at ${fmt(a.start)} ${a.err ? `failed with ${a.err}` : "succeeded"}`).join("; ")}.`);
  els.caption.innerHTML = retryCaption(r, shown);
  els.verdict.textContent = retryVerdict(r, shown);
  els.policy.textContent = POLICIES[policy].code;
  const last = r.attempts[r.attempts.length - 1];
  els.readout.innerHTML = shown < r.attempts.length
    ? `Attempts so far <strong>${shown}</strong> of max ${r.P.max}`
    : `Attempts <strong>${r.attempts.length}</strong> of max ${r.P.max} · last starts at <strong>${fmt(last.start)}</strong> · ${r.outcome.ok ? "<strong>T-2002 filed</strong>" : `<strong>raised ${r.outcome.err}</strong>`}`;
  for (const b of app.querySelectorAll("[data-policy]")) b.setAttribute("aria-pressed", String(b.dataset.policy === policy));
  for (const b of app.querySelectorAll("[data-failure]")) b.setAttribute("aria-pressed", String(b.dataset.failure === failure));
  for (const b of app.querySelectorAll("[data-predict]")) b.setAttribute("aria-pressed", String(b.dataset.predict === retryPredict));
  reportSize();
}

function retryArrive(r) {
  if (shown < r.attempts.length) return;
  sim.event("run-finished", { policy, failure, attempts: r.attempts.length, ok: r.outcome.ok });
  if (policy === "defaults" && failure === "bug" && !reportedRetry) {
    reportedRetry = true;
    sim.checkpoint("observe-retry-policy");
  }
}

function retryReset() {
  stopTimer();
  pendingFinish = null;
  shown = 0;
  renderRetry();
}

function retryRun() {
  if (timer !== null) return;
  const r = simulate();
  shown = 0;
  sim.event("run-started", { policy, failure });
  pendingFinish = () => { shown = r.attempts.length; renderRetry(); retryArrive(r); pendingFinish = null; };
  play(() => {
    if (shown >= r.attempts.length) return false;
    shown += 1;
    renderRetry();
    retryArrive(r);
    return true;
  }, () => { pendingFinish = null; });
}

function buildRetry() {
  app.innerHTML = `
    <details class="panel predict" open>
      <summary class="q">Predict first: <code>file_ticket</code> has a <strong>bug</strong> (TypeError) and <code>RetryConfig()</code> with every default. How many attempts run?</summary>
      <div class="chips" role="group" aria-label="Your prediction">
        <button type="button" class="chip" data-predict="1" aria-pressed="false">1: a bug is not transient</button>
        <button type="button" class="chip" data-predict="3" aria-pressed="false">3</button>
        <button type="button" class="chip" data-predict="5" aria-pressed="false">5</button>
      </div>
      <p class="verdict" id="verdict" role="status"></p>
    </details>
    <div class="panel stage">
      <div class="view">
        <div class="scroll" tabindex="0" role="region" aria-label="Attempts timeline">
          <svg id="svg" viewBox="0 0 664 200" role="img" aria-label="A timeline of file_ticket's attempts."></svg>
        </div>
        <pre class="policy mono" id="policy" aria-label="The node's retry policy"></pre>
      </div>
      <p class="caption" id="caption" role="status"></p>
      <div class="controls">
        <div class="seg" role="group" aria-label="Retry policy">
          <span class="seglabel">Policy</span>
          ${Object.entries(POLICIES).map(([k, v]) => `<button type="button" class="pill" data-policy="${k}" aria-pressed="false">${v.pill}</button>`).join("")}
        </div>
        <div class="seg" role="group" aria-label="What the ticket API does">
          <span class="seglabel">Failure</span>
          ${Object.entries(FAILURES).map(([k, v]) => `<button type="button" class="pill" data-failure="${k}" aria-pressed="false">${v.pill}</button>`).join("")}
        </div>
        <div class="buttons">
          <button type="button" id="run" class="primary">Run file_ticket</button>
          <button type="button" id="reset">Reset</button>
        </div>
      </div>
      <p class="readout" id="readout"></p>
    </div>
    <p class="legend">Red ✗: failed; green ✓: succeeded; amber: the wait, its jitter range and base delay (tick). Timings run on google-adk 2.16.0; jittered waits are one real run's draws.</p>`;
  grab(["verdict", "svg", "caption", "readout", "run", "reset", "policy"]);
  for (const b of app.querySelectorAll("[data-policy]")) b.addEventListener("click", () => { policy = b.dataset.policy; retryReset(); });
  for (const b of app.querySelectorAll("[data-failure]")) b.addEventListener("click", () => { failure = b.dataset.failure; retryReset(); });
  for (const b of app.querySelectorAll("[data-predict]")) b.addEventListener("click", () => { retryPredict = b.dataset.predict; sim.event("predicted", { pick: retryPredict }); renderRetry(); });
  els.run.addEventListener("click", retryRun);
  els.reset.addEventListener("click", () => { policy = "lesson"; failure = "flaky"; retryReset(); });
  retryReset();
}

// ============================================================================================

function grab(ids) {
  els = {};
  for (const id of ids) els[id] = app.querySelector(`#${id}`);
}

let built = false;
function build() {
  built = true;
  app.classList.toggle("reduced", reduced);
  app.dataset.scenario = scenario;
  if (scenario === "retry") buildRetry();
  else buildRoute();
}

const sim = createSim({
  onInit({ props, theme, reducedMotion }) {
    applyTheme(theme);
    reduced = !!reducedMotion;
    scenario = props && props.scenario === "retry" ? "retry" : "route";
    build();
  },
});

// Render without the host's init too (opened directly).
setTimeout(() => { if (!built) build(); }, 300);
