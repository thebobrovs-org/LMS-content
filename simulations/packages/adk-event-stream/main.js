// One question, one event stream (adk/runner-and-events). One helpdesk turn, "What's the status of
// T-1042?", followed event by event: the agent yields, the Runner appends each complete event to the
// session and commits its state_delta, then yields it to your code. With streaming on, the reply's
// partial chunks reach your code but never the session. Matches google-adk 2.16.0 (runners.py appends a
// non-partial event before yielding it; BaseSessionService.append_event ignores partial events;
// Event.is_final_response). The model's wording and the three-chunk split are illustrative.
// Classic script: `createSim` is a global from sim-sdk.js.

const app = document.getElementById("app");

const W = 700;
const H = 372;
const USER = "What's the status of T-1042?";
const FINAL = "Ticket T-1042 is open: the VPN drops every hour.";
const CHUNKS = ["Ticket T-1042 ", "is open: the VPN ", "drops every hour."];

// Boxes (viewBox units).
const AG = { x: 8, y: 8, w: 190, h: 118 };
const CTX = { x: 8, y: 136, w: 190, h: 84 };
const INS = { x: 8, y: 230, w: 190, h: 134 };
const RUN = { x: 238, y: 8, w: 88, h: 356 };
const SES = { x: 366, y: 8, w: 326, h: 172 };
const OUT = { x: 366, y: 192, w: 326, h: 172 };

function stepsFor(streaming) {
  const s = [{ kind: "user" }, { kind: "call" }, { kind: "tool" }, { kind: "resp" }];
  if (streaming) CHUNKS.forEach((c, i) => s.push({ kind: "partial", i }));
  s.push({ kind: "final" });
  return s;
}

const PREDICT = [
  { id: "4", label: "4 events" },
  { id: "6", label: "6 events" },
  { id: "7", label: "7 events" },
];

let streaming = true;
let step = 0; // 0: nothing sent yet; n: the first n steps have happened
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

function clip(s, n) {
  return s.length > n ? s.slice(0, n - 1) + "…" : s;
}

/** Everything the drawing shows after the first `step` steps. */
function derive() {
  const steps = stepsFor(streaming);
  const done = steps.slice(0, step);
  const cur = done[done.length - 1] || null;
  const history = [];
  const yielded = [];
  let written = false;
  let committed = false;
  for (const s of done) {
    if (s.kind === "user") history.push({ author: "user", text: USER, kind: "user" });
    if (s.kind === "call") {
      history.push({ author: "helpdesk", text: "function_call lookup_ticket", kind: "call" });
      yielded.push({ tag: "CALL", hue: "model", text: "lookup_ticket(T-1042)", final: false });
    }
    if (s.kind === "tool") written = true;
    if (s.kind === "resp") {
      committed = true;
      history.push({ author: "helpdesk", text: "function_response  Δ last_ticket", kind: "resp" });
      yielded.push({ tag: "RESULT", hue: "tool", text: "open · Δ last_ticket", final: false });
    }
    if (s.kind === "partial") yielded.push({ tag: "PARTIAL", hue: "partial", text: `"${CHUNKS[s.i]}"`, final: false });
    if (s.kind === "final") {
      history.push({ author: "helpdesk", text: "text (the final response)", kind: "final" });
      yielded.push({ tag: "TEXT", hue: "model", text: `"${FINAL}"`, final: true });
    }
  }
  return { steps, cur, history, yielded, written, committed, end: step === steps.length };
}

function arrow(x1, y, x2, cls, label) {
  const dir = x2 > x1 ? 1 : -1;
  return `<g class="arr ${cls}"><line x1="${x1}" y1="${y}" x2="${x2 - dir * 6}" y2="${y}" marker-end="url(#m-${cls.split(" ")[0]})"/>
    <text class="arr-t" x="${(x1 + x2) / 2}" y="${y - 6}" text-anchor="middle">${esc(label)}</text></g>`;
}

function box(b, cls, title, sub) {
  return `<rect class="box ${cls}" x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="14"/>
    <text class="k-title" x="${b.x + 12}" y="${b.y + 20}">${esc(title)}</text>${sub ? `<text class="k-small k-code" x="${b.x + 12}" y="${b.y + 34}">${esc(sub)}</text>` : ""}`;
}

function pill(x, y, w, cls, text) {
  return `<rect class="pill-b ${cls}" x="${x}" y="${y}" width="${w}" height="18" rx="9"/><text class="pill-t ${cls}" x="${x + w / 2}" y="${y + 13}" text-anchor="middle">${esc(text)}</text>`;
}

function inspectorLines(cur) {
  if (!cur) return [["", "nothing yet"]];
  if (cur.kind === "user") return [["", "none: the Runner appends"], ["", "your message itself and"], ["", "does not yield it"]];
  if (cur.kind === "tool") return [["", "none yet: lookup_ticket"], ["", "is running"]];
  const content = { call: "function_call", resp: "function_response", partial: "text (chunk)", final: "text" }[cur.kind];
  return [
    ["author", "helpdesk"],
    ["content", content],
    ["partial", cur.kind === "partial" ? "True" : "False"],
    ["state_delta", cur.kind === "resp" ? "{last_ticket}" : "{}"],
    ["is_final_response()", cur.kind === "final" ? "True" : "False"],
  ];
}

function runnerLines(d) {
  const k = d.cur ? d.cur.kind : null;
  if (!k) return { cls: "idle", lines: ["idle"] };
  if (k === "user") return { cls: "commit", lines: ["append", "your", "message", "", "no yield"] };
  if (k === "tool") return { cls: "idle", lines: ["waiting", "for the", "next event"] };
  if (k === "resp") return { cls: "commit", lines: ["append", "commit Δ", "", "then", "yield"] };
  if (k === "partial") return { cls: "skip", lines: ["partial:", "no append", "no commit", "", "yield", "only"] };
  return { cls: "commit", lines: ["append", "", "then", "yield"] };
}

function drawing(d) {
  const k = d.cur ? d.cur.kind : null;
  const evt = k && k !== "user" && k !== "tool";
  const p = [];
  p.push(`<defs>${["now", "past", "ok", "bad"].map((c) => `<marker id="m-${c}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" markerUnits="userSpaceOnUse" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="mk-${c}"/></marker>`).join("")}</defs>`);

  // The agent: its model and its tool, and whether it is running or paused.
  p.push(box(AG, "agent", "helpdesk"));
  const status = !k ? ["idle", "idle"] : d.end ? ["done", "turn over"] : evt ? ["paused", "paused"] : k === "tool" ? ["running", "running"] : ["idle", "starting"];
  p.push(pill(AG.x + AG.w - 76, AG.y + 7, 66, status[0], status[1]));
  const modelNow = k === "call" || k === "partial" || k === "final";
  p.push(`<rect class="chipbox model${modelNow ? " k-now" : ""}" x="${AG.x + 12}" y="${AG.y + 40}" width="${AG.w - 24}" height="30" rx="8"/><text class="k-label" x="${AG.x + 24}" y="${AG.y + 59}">model</text><text class="k-small" x="${AG.x + AG.w - 22}" y="${AG.y + 59}" text-anchor="end">${modelNow ? "replying" : ""}</text>`);
  p.push(`<rect class="chipbox tool${k === "tool" ? " k-now" : ""}" x="${AG.x + 12}" y="${AG.y + 78}" width="${AG.w - 24}" height="30" rx="8"/><text class="k-label k-code" x="${AG.x + 24}" y="${AG.y + 97}">lookup_ticket</text><text class="k-small" x="${AG.x + AG.w - 22}" y="${AG.y + 97}" text-anchor="end">${k === "tool" ? "running" : ""}</text>`);

  // The invocation context: where the tool's write waits until an event carries it.
  p.push(box(CTX, "ctx" + (d.written && !d.committed ? " pending" : ""), "invocation context", "tool_context.state"));
  if (!d.written) p.push(`<text class="k-small k-code" x="${CTX.x + 12}" y="${CTX.y + 58}">{}  (no change yet)</text>`);
  else {
    p.push(`<text class="k-label k-code" x="${CTX.x + 12}" y="${CTX.y + 56}">last_ticket = 'T-1042'</text>`);
    p.push(d.committed ? pill(CTX.x + 12, CTX.y + 62, 150, "ok", "✓ committed: event 3") : pill(CTX.x + 12, CTX.y + 62, 166, "warn", "pending: not in session"));
  }

  // The event just yielded.
  p.push(box(INS, "ins" + (evt ? " now" : ""), "event just yielded"));
  inspectorLines(d.cur).forEach(([key, val], i) => {
    const y = INS.y + 44 + i * 18;
    if (key) p.push(`<text class="k-small k-code" x="${INS.x + 12}" y="${y}">${esc(key)}</text><text class="ins-v k-code${(key === "is_final_response()" && val === "True") || (key === "state_delta" && val !== "{}") ? " hi" : ""}" x="${INS.x + INS.w - 12}" y="${y}" text-anchor="end">${esc(val)}</text>`);
    else p.push(`<text class="k-small" x="${INS.x + 12}" y="${y}">${esc(val)}</text>`);
  });

  // The Runner, and what it does with the current event.
  p.push(box(RUN, "runner", "Runner"));
  const r = runnerLines(d);
  r.lines.forEach((t, i) => p.push(`<text class="run-t ${r.cls}" x="${RUN.x + RUN.w / 2}" y="${RUN.y + 150 + i * 16}" text-anchor="middle">${esc(t)}</text>`));

  // The session: its history and its state.
  p.push(box(SES, "session", "session", "InMemorySessionService"));
  d.history.forEach((h, i) => {
    const y = SES.y + 44 + i * 23;
    const now = i === d.history.length - 1 && (k === "user" || k === "call" || k === "resp" || k === "final");
    p.push(`<rect class="row ${h.kind}${now ? " k-now" : ""}" x="${SES.x + 10}" y="${y}" width="${SES.w - 20}" height="20" rx="4"/>
      <text class="k-small" x="${SES.x + 18}" y="${y + 14}">${i + 1}</text><text class="row-a" x="${SES.x + 32}" y="${y + 14}">${h.author}</text><text class="row-t k-code" x="${SES.x + 96}" y="${y + 14}">${esc(clip(h.text, 33))}</text>`);
  });
  for (let i = d.history.length; i < 4; i++) p.push(`<rect class="row empty" x="${SES.x + 10}" y="${SES.y + 44 + i * 23}" width="${SES.w - 20}" height="20" rx="4"/>`);
  const sy = SES.y + SES.h - 34;
  p.push(`<text class="k-label" x="${SES.x + 12}" y="${sy + 17}">state</text><rect class="statebox${d.committed ? " set" : ""}${k === "resp" ? " k-now" : ""}" x="${SES.x + 56}" y="${sy}" width="${SES.w - 66}" height="24" rx="8"/>
    <text class="k-code state-t${d.committed ? " set" : ""}" x="${SES.x + 66}" y="${sy + 16}">${d.committed ? "{'last_ticket': 'T-1042'}  ✓ committed" : "{}"}</text>`);

  // Your code: every event run_async yields.
  p.push(box(OUT, "out", "your code", "async for event in runner.run_async(…)"));
  d.yielded.forEach((e, i) => {
    const y = OUT.y + 44 + i * 21;
    const now = i === d.yielded.length - 1 && evt;
    p.push(`<rect class="row y ${e.hue}${now ? " k-now" : ""}" x="${OUT.x + 10}" y="${y}" width="${OUT.w - 20}" height="18" rx="4"/>
      <text class="tag ${e.hue}" x="${OUT.x + 16}" y="${y + 13}">${e.tag}</text><text class="row-t k-code" x="${OUT.x + 76}" y="${y + 13}">${esc(clip(e.text, 24))}</text>
      <text class="fin k-code${e.final ? " yes" : ""}" x="${OUT.x + OUT.w - 16}" y="${y + 13}" text-anchor="end">${e.final ? "final ✓" : "final: no"}</text>`);
  });
  if (!d.yielded.length) p.push(`<text class="k-small" x="${OUT.x + 12}" y="${OUT.y + 58}">nothing yielded yet</text>`);

  // Arrows: agent → Runner (yield), Runner → session (append), Runner → your code (yield), your code → Runner (message).
  p.push(arrow(AG.x + AG.w, 70, RUN.x, evt ? "now" : "past", "yield"));
  const toSes = k === "partial" ? "bad" : k === "user" || k === "call" || k === "resp" || k === "final" ? "ok" : "past";
  p.push(arrow(RUN.x + RUN.w, 70, SES.x, toSes + (toSes === "bad" ? " off" : ""), toSes === "bad" ? "✕ skip" : "append"));
  p.push(arrow(RUN.x + RUN.w, 300, OUT.x, evt ? "now" : "past", "yield"));
  p.push(arrow(OUT.x, 236, RUN.x + RUN.w, k === "user" ? "now" : "past", "send"));
  return p.join("");
}

function caption(d) {
  const k = d.cur ? d.cur.kind : null;
  const mode = streaming ? "Streaming is on (StreamingMode.SSE)." : "Streaming is off, as in the lesson's printout.";
  if (!k) return `${mode} Press Next event to send "${USER}" and follow each event from the agent through the Runner.`;
  if (k === "user") return "run_async starts the invocation. The Runner appends your message to the session first, as its first event, but does not yield it back to your code.";
  if (k === "call") return "The model replies with a function call. The agent yields it and pauses; the Runner appends it, then yields it to your code. Not final: it holds a function call.";
  if (k === "tool") return "ADK runs lookup_ticket. Its line tool_context.state[\"last_ticket\"] = \"T-1042\" changes only the invocation context: the session's state is still empty. Code later in this invocation could already read it (a dirty read).";
  if (k === "resp") return "The tool's result is yielded as a function response event carrying actions.state_delta. The Runner appends it and commits the delta, and only then does your code see the event. Not final: it holds a function response.";
  if (k === "partial") return `Chunk ${d.cur.i + 1} of the reply, an event with partial=True. The Runner yields it to your code at once, so the user sees text appear, but does not append it or commit its actions.`;
  return streaming
    ? `The complete reply arrives as one non-partial event. The Runner appends it, and it is the only event is_final_response() marks. Your code got ${d.yielded.length} events; the session holds ${d.history.length}.`
    : `The model's answer: no function call, no function response, not partial, so is_final_response() is True. Your code got ${d.yielded.length} events; the session holds ${d.history.length}.`;
}

function verdict(d) {
  if (!prediction || !d.end) return "";
  if (!streaming) return "Streaming is off, so there are no chunks: turn it on to check your prediction.";
  const pick = `You picked ${prediction}.`;
  if (prediction === "4") return `${pick} Right: your message and the three complete events. The partial chunks never reached the session.`;
  return `${pick} Not quite: the session holds 4. The Runner never appended the three partial chunks.`;
}

function readout(d) {
  return `Yielded ${d.yielded.length} · stored ${d.history.length} · state ${d.committed ? "{last_ticket}" : "{}"}`;
}

function build() {
  app.innerHTML = `
    <details class="panel predict" open>
      <summary class="q"><strong>Predict first.</strong> With streaming on, your code receives six events for this turn. How many will the session hold at the end?</summary>
      <div class="chips" role="group" aria-label="Your prediction">${PREDICT.map((p) => `<button type="button" class="chip" data-predict="${p.id}" aria-pressed="false">${esc(p.label)}</button>`).join("")}</div>
      <p class="verdict" id="verdict" role="status"></p>
    </details>
    <div class="panel stage">
      <div class="scroll" tabindex="0" role="region" aria-label="One helpdesk turn as an event stream"><svg id="svg" viewBox="0 0 ${W} ${H}" role="img"></svg></div>
      <div class="side">
        <p class="caption" id="caption" role="status"></p>
        <div class="controls">
          <div class="seg" role="group" aria-label="Streaming"><span class="seglabel">Streaming</span><button type="button" class="chip" data-streaming="on" aria-pressed="false">On (SSE)</button><button type="button" class="chip" data-streaming="off" aria-pressed="false">Off</button></div>
          <div class="buttons"><button type="button" class="primary" id="step">Next event</button><button type="button" id="back">Back</button><button type="button" id="end">End</button><button type="button" id="reset">Reset</button></div>
        </div>
        <p class="readout" id="readout"></p>
      </div>
    </div>
    <p class="legend">Violet: model. Teal: tool and Runner. Green: appended and committed. Red dashed: a partial chunk, not stored. Amber: not yet committed. Wording and chunks are illustrative.</p>`;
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
  app.querySelectorAll("[data-streaming]").forEach((b) => b.addEventListener("click", () => {
    const on = b.dataset.streaming === "on";
    if (on === streaming) return;
    streaming = on;
    step = 0;
    sim.event("streaming", { streaming });
    render();
  }));
  els.step.addEventListener("click", () => go(step + 1));
  app.querySelector("#end").addEventListener("click", () => go(stepsFor(streaming).length));
  app.querySelector("#back").addEventListener("click", () => {
    if (step === 0) return;
    step -= 1;
    render();
  });
  app.querySelector("#reset").addEventListener("click", () => {
    streaming = true;
    step = 0;
    prediction = null;
    render();
  });
}

function go(n) {
  const total = stepsFor(streaming).length;
  const next = Math.min(n, total);
  if (next === step) return;
  step = next;
  sim.event("step", { streaming, step });
  if (streaming && step === total && !checkpointFired) {
    checkpointFired = true;
    sim.checkpoint("observe-event-stream");
  }
  render();
}

function render() {
  const d = derive();
  els.svg.innerHTML = drawing(d);
  els.svg.setAttribute("aria-label", `Event stream, streaming ${streaming ? "on" : "off"}, step ${step} of ${d.steps.length}: your code has received ${d.yielded.length} events and the session holds ${d.history.length}. ${caption(d)}`);
  els.caption.textContent = caption(d);
  els.verdict.textContent = verdict(d);
  els.readout.textContent = readout(d);
  els.step.textContent = d.end ? "Turn over" : "Next event";
  app.querySelectorAll("[data-predict]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.predict === prediction)));
  app.querySelectorAll("[data-streaming]").forEach((b) => b.setAttribute("aria-pressed", String((b.dataset.streaming === "on") === streaming)));
  reportSize();
}

const sim = createSim({
  onInit({ props, theme, reducedMotion }) {
    applyTheme(theme);
    document.documentElement.classList.toggle("reduced", Boolean(reducedMotion));
    streaming = !(props && props.streaming === false);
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
