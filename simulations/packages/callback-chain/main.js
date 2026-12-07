// Where the callbacks fire (ADK development 4.1, topics/adk/callbacks.mdx). One helpdesk turn
// ("What's the status of T-1042?", one lookup_ticket call) drawn left to right inside the agent's
// run: before_agent, then model call 1, lookup_ticket and model call 2, each with its before_* gate
// above and its after_* gate below, then after_agent. The learner picks what each of the six
// callbacks returns and steps through the turn; the events the Runner yields drop into the lane
// underneath. The behaviour is google-adk 2.16.0's, checked by running a scripted model through
// every option: a before_agent Content skips the whole run and after_agent with it; a before_model
// LlmResponse skips the model and after_model; a before_tool dict (any dict, {} included) skips the
// tool, and after_tool still runs on it; after_agent's Content is appended, never a replacement.
// The model's wording and the stand-in values are illustrative.
// Classic script: `createSim` is a global from sim-sdk.js.

const app = document.getElementById("app");

const W = 720;
const H = 282;

// The six callbacks and what each can return here. "none" is None; the rest are values.
const HOOKS = ["before_agent", "after_agent", "before_model", "after_model", "before_tool", "after_tool"];
const OPTIONS = {
  before_agent: [["none", "None"], ["value", "Content"]],
  after_agent: [["none", "None"], ["value", "Content"]],
  before_model: [["none", "None"], ["value", "LlmResponse"]],
  after_model: [["none", "None"], ["value", "LlmResponse"]],
  before_tool: [["none", "None"], ["empty", "{}"], ["error", "error dict"]],
  after_tool: [["none", "None"], ["value", "dict"]],
};
const DEFAULTS = { before_agent: "none", after_agent: "none", before_model: "none", after_model: "none", before_tool: "none", after_tool: "none" };

// Slots in firing order. cb: a callback pill; model, tool: a step box. x, y, w: the slot's column.
const ORDER = ["ba", "bm1", "m1", "am1", "bt", "t", "at", "bm2", "m2", "am2", "aa"];
const SLOT = {
  ba: { kind: "cb", hook: "before_agent", x: 6, y: 102, w: 104 },
  bm1: { kind: "cb", hook: "before_model", x: 122, y: 44, w: 152 },
  m1: { kind: "model", label: "Model call 1", x: 122, y: 90, w: 152 },
  am1: { kind: "cb", hook: "after_model", x: 122, y: 158, w: 152 },
  bt: { kind: "cb", hook: "before_tool", x: 284, y: 44, w: 152 },
  t: { kind: "tool", label: "lookup_ticket", x: 284, y: 90, w: 152 },
  at: { kind: "cb", hook: "after_tool", x: 284, y: 158, w: 152 },
  bm2: { kind: "cb", hook: "before_model", x: 446, y: 44, w: 152 },
  m2: { kind: "model", label: "Model call 2", x: 446, y: 90, w: 152 },
  am2: { kind: "cb", hook: "after_model", x: 446, y: 158, w: 152 },
  aa: { kind: "cb", hook: "after_agent", x: 610, y: 102, w: 104 },
};
// The connector from each slot to the next one in ORDER.
const LINKS = [
  "M110,114 H116 V56 H128",
  "M144,68 V88",
  "M144,146 V156",
  "M266,170 H279 V56 H290",
  "M306,68 V88",
  "M306,146 V156",
  "M428,170 H441 V56 H452",
  "M468,68 V88",
  "M468,146 V156",
  "M590,170 H604 V114 H608",
];

const PREDICT = [
  { id: "run", label: "It runs: {} counts as None" },
  { id: "skip", label: "Skipped; after_tool and model call 2 still see {}" },
  { id: "end", label: "Skipped, and the turn ends there" },
];

const RESULTS = {
  ticket: { chip: "{status: success, …}", say: "Ticket T-1042 is open: VPN drops every hour.", chipSay: "T-1042 is open: VPN…" },
  empty: { chip: "{}", say: "I couldn't find anything for T-1042.", chipSay: "couldn't find anything" },
  error: { chip: "{status: error, …}", say: "I can't look that up right now: it is blocked by policy.", chipSay: "can't look that up" },
  trimmed: { chip: "{summary, note}", say: "Ticket T-1042: VPN drops every hour.", chipSay: "T-1042: VPN drops…" },
};

let cfg = { ...DEFAULTS };
let step = 0;
let prediction = null;
let checkpointFired = false;
let els = {};

function esc(s) {
  return String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
}

function applyTheme(theme) {
  if (theme === "light" || theme === "dark") document.documentElement.dataset.theme = theme;
  else delete document.documentElement.dataset.theme;
}

function reportSize() {
  requestAnimationFrame(() => sim.resize(document.body.scrollHeight + 8));
}

const marks = (ids, text) => Object.fromEntries(ids.map((id) => [id, text]));
const AFTER_M1 = ["bt", "t", "at", "bm2", "m2", "am2"];

/** The turn for one choice of return values, as ADK 2.16.0 runs it: one frame per slot it reaches. */
function plan(c) {
  const F = [];
  if (c.before_agent === "value") {
    F.push({
      slot: "ba", st: "value", status: "returned Content",
      event: { kind: "TEXT", text: "down until 14:00", cb: true },
      off: { ...marks(["bm1", "m1", "am1", ...AFTER_M1], "not reached"), aa: "did not run" },
      caption: "before_agent_callback returned Content (\"down for maintenance until 14:00\"). ADK skips the agent's whole run and yields that Content as its answer: no model call, no tool, and no after_agent_callback, because the agent never ran. The session holds two events: the user's message and the notice.",
    });
    return F;
  }
  F.push({ slot: "ba", st: "none", status: "returned None", caption: "before_agent_callback returned None, so the agent's run starts. It fires once per run, not once per call." });

  if (c.before_model === "value") {
    F.push({ slot: "bm1", st: "value", status: "returned LlmResponse", caption: "before_model_callback returned an LlmResponse, so ADK does not call the model. Your response stands in for its reply." });
    F.push({
      slot: "m1", st: "skipped", sub: "skipped: stand-in reply",
      event: { kind: "TEXT", text: "T-1042 is open (cached)", cb: true },
      off: { am1: "did not run", ...marks(AFTER_M1, "not reached") },
      caption: "The stand-in is text, not a function call, so it is the final answer: \"Ticket T-1042 is open (cached).\" after_model_callback does not run on a reply the model never made, and with no function call, lookup_ticket and the second model call are never reached.",
    });
  } else {
    F.push({ slot: "bm1", st: "none", status: "returned None", caption: "before_model_callback returned None, so ADK sends the request to the model." });
    F.push({ slot: "m1", st: "ran", sub: "asks for lookup_ticket", caption: "The model replies with a function call: lookup_ticket(ticket_id=\"T-1042\")." });
    if (c.after_model === "value") {
      F.push({
        slot: "am1", st: "value", status: "returned LlmResponse",
        event: { kind: "TEXT", text: "replaced reply", cb: true },
        off: marks(AFTER_M1, "not reached"),
        caption: "after_model_callback returned an LlmResponse, which replaces the model's reply, function call and all. The replacement is text, so it is the final answer and lookup_ticket is never called. The callback runs on every model call, so it would have replaced the second reply too.",
      });
    } else {
      F.push({ slot: "am1", st: "none", status: "returned None", event: { kind: "CALL", text: "lookup_ticket(T-1042)" }, caption: "after_model_callback returned None, so the reply stands. ADK yields it as the first event: CALL lookup_ticket." });
      let result = "ticket";
      let byCallback = false;
      if (c.before_tool !== "none") {
        const empty = c.before_tool === "empty";
        result = empty ? "empty" : "error";
        byCallback = true;
        F.push({
          slot: "bt", st: "value", status: empty ? "returned {}" : "returned a dict",
          caption: empty
            ? "before_tool_callback returned {}. For tool callbacks ADK checks only whether the value is None, and an empty dict is not None."
            : "before_tool_callback returned {\"status\": \"error\", \"error_message\": \"Blocked by policy.\"}, the shape of the lesson's reset guard.",
        });
        F.push({
          slot: "t", st: "skipped", sub: empty ? "skipped: {} is its result" : "skipped: dict is its result", shortCircuit: true,
          caption: `lookup_ticket never runs. The ${empty ? "{}" : "error dict"} takes its place as the tool's result. That is a short-circuit: the call happened, the tool did not.`,
        });
      } else {
        F.push({ slot: "bt", st: "none", status: "returned None", caption: "before_tool_callback returned None, so ADK runs the tool with the arguments the model chose." });
        F.push({ slot: "t", st: "ran", sub: "ran: T-1042 is open", caption: "lookup_ticket runs and returns {\"status\": \"success\", \"ticket_status\": \"open\", \"summary\": \"VPN drops every hour\"}." });
      }
      if (c.after_tool === "value") {
        const was = byCallback ? "the before-callback's dict" : "the tool's result";
        result = "trimmed";
        byCallback = true;
        F.push({
          slot: "at", st: "value", status: "returned a dict",
          event: { kind: "RESULT", text: RESULTS.trimmed.chip, cb: true },
          caption: `after_tool_callback received ${was} and returned {"summary": ..., "note": "trimmed"}, which replaces it. The RESULT event and the model get the replacement.`,
        });
      } else {
        F.push({
          slot: "at", st: "none", status: "returned None",
          event: { kind: "RESULT", text: RESULTS[result].chip, cb: byCallback },
          caption: byCallback
            ? `after_tool_callback still runs, on the ${result === "empty" ? "{}" : "error dict"} standing in for the tool, and returns None. ADK yields it as the RESULT event: the model will see it as lookup_ticket's answer.`
            : "after_tool_callback returned None, so the result stands. ADK yields it as the RESULT event.",
        });
      }
      F.push({ slot: "bm2", st: "none", status: "returned None", caption: "before_model_callback runs again: every model call gets its own pair of model callbacks. It returns None." });
      F.push({ slot: "m2", st: "ran", sub: "answers from the result", caption: `The model reads the result and answers: "${RESULTS[result].say}"` });
      F.push({ slot: "am2", st: "none", status: "returned None", event: { kind: "TEXT", text: RESULTS[result].chipSay }, caption: "after_model_callback returned None, so the answer stands. ADK yields it as the final TEXT event." });
    }
  }
  if (c.after_agent === "value") {
    F.push({
      slot: "aa", st: "value", status: "returned Content",
      event: { kind: "TEXT", text: "Was this helpful?", cb: true },
      caption: "after_agent_callback returned Content. ADK adds it as one more event after the agent's own answer; the answer is still there. To change what the model said, use after_model_callback.",
    });
  } else {
    F.push({ slot: "aa", st: "none", status: "returned None", caption: "after_agent_callback returned None, and the run ends." });
  }
  return F;
}

/** Each slot's state after the first n frames, the events yielded so far and the live counts. */
function stateAt(F, n) {
  const state = {};
  const events = [];
  let fired = 0;
  let calls = 0;
  let runs = 0;
  F.slice(0, n).forEach((f, i) => {
    state[f.slot] = { st: f.st, status: f.status, sub: f.sub, now: i === n - 1 };
    if (SLOT[f.slot].kind === "cb") state[f.slot].num = ++fired;
    if (f.st === "ran" && SLOT[f.slot].kind === "model") calls += 1;
    if (f.st === "ran" && f.slot === "t") runs += 1;
    if (f.event) events.push({ ...f.event, slot: f.slot === "am1" ? "m1" : f.slot === "am2" ? "m2" : f.slot === "at" ? "t" : f.slot, num: events.length + 1 });
    for (const [id, text] of Object.entries(f.off || {})) state[id] = { st: "off", status: text, sub: text };
  });
  return { state, events, fired, calls, runs };
}

function pill(id, s) {
  const g = SLOT[id];
  const w = g.w === 152 ? 136 : g.w;
  const x = g.x + (g.w - w) / 2;
  const cls = s ? (s.st === "value" ? "val" : s.st === "off" ? "off" : "fired") : "pend";
  const parts = [`<g class="cb ${cls}${s && s.now ? " is-now" : ""}">`];
  parts.push(`<rect class="pill" x="${x}" y="${g.y}" width="${w}" height="24" rx="12"/>`);
  parts.push(`<text class="pill-t k-code" x="${x + w / 2}" y="${g.y + 16}" text-anchor="middle">${g.hook}</text>`);
  if (s && s.num) parts.push(`<circle class="badge" cx="${x + 3}" cy="${g.y + 3}" r="8"/><text class="badge-t" x="${x + 3}" y="${g.y + 6.5}" text-anchor="middle">${s.num}</text>`);
  parts.push(`<text class="status" x="${x + w / 2}" y="${g.y + 37}" text-anchor="middle">${esc(s ? s.status : "")}</text>`);
  parts.push("</g>");
  return parts.join("");
}

function box(id, s) {
  const g = SLOT[id];
  const cls = s ? (s.st === "ran" ? `ran ${g.kind}` : "off") : "pend";
  const sub = s ? s.sub : "waiting";
  return `<g class="stepbox ${cls}${s && s.now ? " is-now" : ""}">
    <rect class="box" x="${g.x}" y="${g.y}" width="${g.w}" height="56" rx="8"/>
    <text class="box-t${g.kind === "tool" ? " k-code" : ""}" x="${g.x + g.w / 2}" y="${g.y + 24}" text-anchor="middle">${g.label}</text>
    <text class="box-s" x="${g.x + g.w / 2}" y="${g.y + 42}" text-anchor="middle">${esc(sub)}</text>
  </g>`;
}

function chip(e) {
  const g = SLOT[e.slot];
  const w = g.w === 152 ? 146 : g.w;
  const x = g.x + (g.w - w) / 2;
  const mono = e.kind !== "TEXT";
  return `<g class="ev${e.cb ? " by-cb" : ""}">
    <rect class="ev-box" x="${x}" y="233" width="${w}" height="42" rx="8"/>
    <text class="ev-k" x="${x + 7}" y="249">${e.num} ${e.kind}${e.cb ? " · callback" : ""}</text>
    <text class="ev-t${mono ? " k-code" : ""}" x="${x + 7}" y="266">${esc(e.text)}</text>
  </g>`;
}

const reached = (s) => s && s.st !== "off";

function drawing(S) {
  const parts = [];
  parts.push(`<defs>${["done", "pend"].map((c) => `<marker id="cc-${c}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" markerUnits="userSpaceOnUse" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="mk-${c}"/></marker>`).join("")}</defs>`);
  parts.push(`<rect class="run" x="2" y="24" width="${W - 4}" height="184" rx="14"/>`);
  parts.push(`<text class="k-title" x="10" y="16">helpdesk: one run of the agent for "What's the status of T-1042?"</text>`);
  LINKS.forEach((d, i) => {
    const done = reached(S.state[ORDER[i]]) && reached(S.state[ORDER[i + 1]]);
    parts.push(`<path class="link ${done ? "done" : "pend"}" d="${d}" marker-end="url(#cc-${done ? "done" : "pend"})"/>`);
  });
  for (const id of ORDER) parts.push(SLOT[id].kind === "cb" ? pill(id, S.state[id]) : box(id, S.state[id]));
  parts.push(`<line class="lane" x1="2" y1="214" x2="${W - 2}" y2="214"/>`);
  parts.push(`<text class="k-small" x="${W - 6}" y="226" text-anchor="end">events the Runner yields, under the step that made them</text>`);
  S.events.forEach((e) => parts.push(chip(e)));
  return parts.join("");
}

function describe(F, S) {
  const fired = F.slice(0, step).filter((f) => SLOT[f.slot].kind === "cb").map((f) => `${SLOT[f.slot].hook} (${f.status})`);
  const skipped = F.slice(0, step).filter((f) => f.st === "skipped").map((f) => `${SLOT[f.slot].label} skipped`);
  return `Diagram of one turn, step ${step} of ${F.length}. ${fired.length ? `Fired in order: ${fired.join(", ")}.` : "Nothing has fired yet."}${skipped.length ? ` ${skipped.join(", ")}.` : ""} ${S.events.length} events yielded.`;
}

function verdictText(F) {
  if (!prediction) return "";
  const at = F.findIndex((f) => f.slot === "at");
  const shown = cfg.before_tool === "empty" && at >= 0 && step > at;
  if (!shown) return cfg.before_tool === "empty" ? "Now press Next step until the run passes after_tool." : "Now set before_tool to {} and run the turn.";
  const pick = PREDICT.find((p) => p.id === prediction).label;
  if (prediction === "skip") return `You picked: ${pick}. Right: ADK checks a tool callback's value only against None, so {} skips lookup_ticket and becomes its result; after_tool_callback still runs on it and the model reads it.`;
  if (prediction === "run") return `You picked: ${pick}. Not so: for tool callbacks ADK checks only for None, so {} skips lookup_ticket and becomes its result. Return None to step aside.`;
  return `You picked: ${pick}. Not so: {} becomes the tool's result, so the turn goes on: after_tool_callback runs on it and the model is called again to answer from it.`;
}

function intro() {
  return "The user asks about T-1042 and the model will call lookup_ticket once. Pick what each callback returns, then press Next step.";
}

function build() {
  app.innerHTML = `
    <details class="panel predict" open>
      <summary class="q"><strong>Predict first.</strong> before_tool_callback returns <code>{}</code> "to mean no objection". What happens to lookup_ticket?</summary>
      <div class="chips" role="group" aria-label="Your prediction">${PREDICT.map((p) => `<button type="button" class="chip" data-predict="${p.id}" aria-pressed="false">${esc(p.label)}</button>`).join("")}</div>
      <p class="verdict" id="verdict" role="status"></p>
    </details>
    <div class="panel stage">
      <div class="view">
        <div class="scroll" tabindex="0" role="region" aria-label="One helpdesk turn"><svg id="svg" viewBox="0 0 ${W} ${H}" role="img"></svg></div>
        <p class="readout" id="readout"></p>
      </div>
      <div class="side">
        <p class="caption" id="caption" role="status"></p>
        <div class="returns" role="group" aria-label="What each callback returns">${HOOKS.map((h) => `
          <div class="ret"><span class="rname mono" id="rl-${h}">${h}</span><div class="chips" role="group" aria-labelledby="rl-${h}">${OPTIONS[h].map(([v, l]) => `<button type="button" class="chip" data-hook="${h}" data-val="${v}" aria-pressed="false">${esc(l)}</button>`).join("")}</div></div>`).join("")}
        </div>
        <div class="controls"><div class="buttons"><button type="button" class="primary" id="step">Next step</button><button type="button" id="run">Run to end</button><button type="button" id="reset">Reset</button></div></div>
      </div>
    </div>
    <p class="legend">Numbers: firing order. Orange: a callback returned a value. Violet: a model call; teal: the tool. Dashed: skipped or did not run. Behaviour of google-adk 2.16.0; the replies and stand-in values are illustrative.</p>`;
  els = {
    svg: app.querySelector("#svg"),
    caption: app.querySelector("#caption"),
    verdict: app.querySelector("#verdict"),
    readout: app.querySelector("#readout"),
    step: app.querySelector("#step"),
  };
  app.querySelectorAll("[data-predict]").forEach((b) => b.addEventListener("click", () => {
    prediction = b.dataset.predict;
    sim.event("predicted", { prediction });
    render();
  }));
  app.querySelectorAll("[data-hook]").forEach((b) => b.addEventListener("click", () => {
    if (cfg[b.dataset.hook] === b.dataset.val) return;
    cfg = { ...cfg, [b.dataset.hook]: b.dataset.val };
    step = 0;
    sim.event("returns", { hook: b.dataset.hook, value: b.dataset.val });
    render();
  }));
  els.step.addEventListener("click", () => advance(1));
  app.querySelector("#run").addEventListener("click", () => advance(Infinity));
  app.querySelector("#reset").addEventListener("click", () => {
    cfg = { ...DEFAULTS };
    step = 0;
    prediction = null;
    render();
  });
}

function advance(n) {
  const F = plan(cfg);
  if (step >= F.length) return;
  const to = Math.min(F.length, step + n);
  for (let i = step; i < to; i++) {
    if (F[i].shortCircuit && !checkpointFired) {
      checkpointFired = true;
      sim.checkpoint("observe-short-circuit");
    }
  }
  step = to;
  sim.event("step", { step });
  render();
}

function render() {
  const F = plan(cfg);
  const S = stateAt(F, step);
  els.svg.innerHTML = drawing(S);
  els.svg.setAttribute("aria-label", describe(F, S));
  els.caption.textContent = step === 0 ? intro() : F[step - 1].caption;
  els.verdict.textContent = verdictText(F);
  els.readout.textContent = `Callbacks fired: ${S.fired} · model calls: ${S.calls} · lookup_ticket runs: ${S.runs} · events: ${S.events.length}, plus the user's message`;
  els.step.textContent = step >= F.length ? "Done" : "Next step";
  app.querySelectorAll("[data-predict]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.predict === prediction)));
  app.querySelectorAll("[data-hook]").forEach((b) => b.setAttribute("aria-pressed", String(cfg[b.dataset.hook] === b.dataset.val)));
  reportSize();
}

const sim = createSim({
  onInit({ theme, reducedMotion }) {
    applyTheme(theme);
    document.documentElement.classList.toggle("reduced", Boolean(reducedMotion));
    cfg = { ...DEFAULTS };
    step = 0;
    prediction = null;
    build();
    render();
  },
});

// Opened without a host: render with the defaults.
setTimeout(() => {
  if (!sim.isInitialized() && app.childElementCount === 0) {
    build();
    render();
  }
}, 300);
