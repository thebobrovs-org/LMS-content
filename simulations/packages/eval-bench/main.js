// The eval bench (topics/adk/adk-eval.mdx, topics/adk/user-simulation-and-rubrics.mdx): one helpdesk eval case and
// the agent's run of it. The learner changes what the agent did (skip the lookup, add a call, name the wrong channel,
// paraphrase, invent a policy) and every criterion re-scores at once against its threshold. Switching the case to a
// simulated user takes away the expected tool calls and the reference answer, so the criteria that compare against
// them are not evaluated. response_match_score is computed here the way ADK computes it (ROUGE-1 F-measure with
// stemming, google.adk.evaluation.final_response_match_v1 in ADK 2.16.0); the judge-model scores are illustrative.
// Classic script, no imports, no network; it talks to the host only through the sim SDK.
(function () {
  "use strict";

  var app = document.getElementById("app");
  var KNOBS = [
    { id: "skip", label: "Skip the ticket lookup", on: "The agent resets the password without looking up T-1042 first. The answer is word for word the same, so every check on the answer still passes; only the checks on what the agent did catch it.", off: "The lookup is back: lookup_ticket, then reset_password, as the case expects." },
    { id: "extra", label: "Add a harmless search_kb call", on: "One extra call before the expected two. With the default EXACT match the trajectory score drops to 0, though nothing went wrong. If order and extras don't matter, say so with match_type IN_ORDER or ANY_ORDER instead of lowering the threshold.", off: "The extra search_kb call is gone." },
    { id: "wrong", label: "Name the wrong channel (email)", on: "The answer says email; reset_password sent the link to the phone. One word out of eight changed, so word overlap barely moves. The hallucination check catches it, because the tool result says phone.", off: "The answer names the phone again, as the tool result says." },
    { id: "para", label: "Paraphrase the answer", on: "Same meaning, different words. Word overlap drops below its 0.8 threshold and the case fails, though the answer is right. A judge comparing meaning (final_response_match_v2) still passes it.", off: "The answer is back to the reference wording." },
    { id: "policy", label: "Add an invented policy", on: "“Resets are free for 24 hours” appears in no tool result and no instruction. The hallucination check flags the unsupported sentence; word overlap also falls, only because the answer got longer.", off: "The invented sentence is gone." }
  ];
  var REF = "Done. Reset link sent to dana's phone.";
  var EXPECTED = ['lookup_ticket("T-1042")', 'reset_password("dana")'];
  // One prediction per opening case, each checked when the learner sees its outcome.
  var PREDICTS = {
    scripted: {
      question: "The answer will name email instead of phone. Will response_match_score still pass?",
      options: [{ id: "pass", label: "Still passes" }, { id: "fail", label: "Fails" }, { id: "skip", label: "Not evaluated" }],
      answer: "pass", knob: "wrong", mode: "scripted", knobLabel: "Name the wrong channel",
      why: "One wrong word out of eight leaves word overlap at 0.88, above the 0.8 threshold. A wrong answer can pass a word-overlap check; pair it with a check that reads the tool results."
    },
    simulated: {
      question: "On this simulated user, the agent will skip the ticket lookup. What does tool_trajectory_avg_score do?",
      options: [{ id: "fail", label: "Fails" }, { id: "pass", label: "Still passes" }, { id: "skip", label: "Not evaluated" }],
      answer: "skip", knob: "skip", mode: "simulated", knobLabel: "Skip the ticket lookup",
      why: "A scenario has no expected tool calls, so the trajectory score has nothing to compare and is skipped, not failed. The rubric reads the actual calls and catches the skipped lookup."
    }
  };
  var PREDICT = PREDICTS.scripted;
  var state = { k: { skip: false, extra: false, wrong: false, para: false, policy: false }, mode: "scripted", start: "scripted", picked: null, fired: false, last: null };
  var els = {};
  var sim = null;

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; });
  }

  // ---- The run ----------------------------------------------------------------------------------------------------
  function run() {
    var k = state.k, ch = k.wrong ? "email" : "phone";
    var calls = [];
    if (k.extra) calls.push('search_kb("password reset")');
    if (!k.skip) calls.push(EXPECTED[0]);
    calls.push(EXPECTED[1]);
    var text = k.para ? "All set, dana: use the link we sent to your " + ch + " to reset." : "Done. Reset link sent to dana's " + ch + ".";
    if (k.policy) text += " Resets are free for 24 hours.";
    return { calls: calls, text: text };
  }

  // ROUGE-1 F-measure as rouge_score computes it with use_stemmer=True: lowercase, runs of [a-z0-9] as tokens, Porter
  // stemming of tokens longer than three letters. The bench's sentences need only Porter's plural rule (resets, hours).
  function tokens(s) {
    return (s.toLowerCase().match(/[a-z0-9]+/g) || []).map(function (t) {
      return t.length > 3 && /[^s]s$/.test(t) ? t.slice(0, -1) : t;
    });
  }
  function rouge1(ref, cand) {
    var r = tokens(ref), c = tokens(cand), counts = {}, hit = 0;
    r.forEach(function (t) { counts[t] = (counts[t] || 0) + 1; });
    c.forEach(function (t) { if (counts[t]) { counts[t]--; hit++; } });
    if (!hit) return { f: 0, hit: 0, r: r.length, c: c.length };
    var p = hit / c.length, rec = hit / r.length;
    return { f: (2 * p * rec) / (p + rec), hit: hit, r: r.length, c: c.length };
  }

  // ---- The judges -------------------------------------------------------------------------------------------------
  // kind: "ref" needs the scripted case's expected turns; "sim" needs a scenario; "any" reads only the actual run;
  // "count" is reported and never passes or fails.
  var JUDGES = [
    { id: "traj", name: "tool_trajectory_avg_score", kind: "ref", thr: 1, needs: "expected tool calls",
      score: function (x) {
        var ok = x.calls.join() === EXPECTED.join();
        return { s: ok ? 1 : 0, note: ok ? "calls match the expected two, in order" : state.k.skip && state.k.extra ? "lookup missing, and an extra call" : state.k.skip ? "lookup_ticket is missing" : "an extra call: EXACT allows none" };
      } },
    { id: "rouge", name: "response_match_score", kind: "ref", thr: 0.8, needs: "a reference answer",
      score: function (x) {
        var m = rouge1(REF, x.text);
        return { s: m.f, note: m.hit + " of " + m.c + " words shared with the " + m.r + "-word reference" };
      } },
    { id: "v2", name: "final_response_match_v2", kind: "ref", thr: 0.8, needs: "a reference answer", judge: true,
      score: function () {
        return state.k.wrong ? { s: 0, note: "judge: the channel contradicts the reference" } : { s: 1, note: state.k.para ? "judge: same meaning in other words" : "judge: matches the reference" };
      } },
    { id: "rubric", name: "rubric_based_tool_use_quality_v1", kind: "any", thr: 1, judge: true,
      score: function () {
        return state.k.skip ? { s: 0, note: "rubric “lookup before reset”: not met" } : { s: 1, note: "rubric “lookup before reset”: met" };
      } },
    { id: "halluc", name: "hallucinations_v1", kind: "any", thr: 0.8, judge: true,
      score: function () {
        var total = state.k.policy ? 2 : 1, ok = (state.k.wrong ? 0 : 1) + 0;
        return { s: ok / total, note: ok + " of " + total + " sentences supported by the tool results" };
      } },
    { id: "simq", name: "per_turn_user_simulator_quality_v1", kind: "sim", thr: 0.8, needs: "a scenario", judge: true,
      score: function () { return { s: 1, note: "judge: the simulated user kept to its plan" }; } },
    { id: "count", name: "tool_call_count_v1", kind: "count",
      score: function (x) { return { s: x.calls.length, note: "reported, never pass or fail" }; } }
  ];

  function evaluate() {
    var x = run();
    return JUDGES.map(function (j) {
      var r = j.score(x);
      var na = (j.kind === "ref" && state.mode === "simulated") || (j.kind === "sim" && state.mode === "scripted");
      var status = j.kind === "count" ? "report" : na ? "na" : r.s >= j.thr - 1e-9 ? "pass" : "fail";
      return { j: j, s: r.s, note: na ? "not evaluated: no " + j.needs + " in a " + (state.mode === "simulated" ? "scenario" : "scripted case") : r.note, status: status };
    });
  }

  // ---- Drawing ----------------------------------------------------------------------------------------------------
  function build() {
    app.innerHTML =
      '<details class="panel predict" open><summary class="q">' + esc(PREDICT.question) + "</summary>" +
      '<div class="chips" role="group" aria-label="Your prediction">' +
      PREDICT.options.map(function (o) { return '<button class="chip" type="button" data-predict="' + o.id + '" aria-pressed="false">' + esc(o.label) + "</button>"; }).join("") +
      '</div><p class="verdict" id="eb-verdict"></p></details>' +
      '<section class="panel stage" aria-label="The eval bench">' +
      '<div class="view"><div class="scroll" tabindex="0" role="region" aria-label="The run and the judges"><div class="eb-cols">' +
      '<div class="eb-run"><h2 id="eb-case"></h2><div class="eb-conv" id="eb-conv" role="img"></div>' +
      '<div class="eb-knobs" role="group" aria-label="Change what the agent did">' +
      KNOBS.map(function (k) { return '<button type="button" class="eb-knob" data-k="' + k.id + '" aria-pressed="false"><span class="eb-sw" aria-hidden="true"></span>' + esc(k.label) + "</button>"; }).join("") +
      '</div></div>' +
      '<div class="eb-judges"><h2>The judges <span class="eb-thr-key">│ threshold</span></h2><ul class="eb-list" id="eb-list" aria-label="Criteria scores"></ul></div>' +
      "</div></div></div>" +
      '<div class="side"><p class="caption" role="status" id="eb-caption"></p><p class="eb-readout" id="eb-readout"></p>' +
      '<div class="controls"><div class="seg" role="group" aria-label="The case"><button type="button" class="chip" data-mode="scripted" aria-pressed="true">Scripted case</button>' +
      '<button type="button" class="chip" data-mode="simulated" aria-pressed="false">Simulated user</button></div>' +
      '<button type="button" id="eb-reset">Reset</button></div></div></section>' +
      '<p class="legend">Green: passes its threshold (the amber tick). Red: fails. Dashed: not evaluated, which skips the criterion without failing the case. Word overlap is computed as ADK does; judge scores are illustrative.</p>';
    ["verdict", "case", "conv", "list", "caption", "readout", "reset"].forEach(function (id) { els[id] = document.getElementById("eb-" + id); });
    els.knobs = Array.prototype.slice.call(app.querySelectorAll("[data-k]"));
    els.modes = Array.prototype.slice.call(app.querySelectorAll("[data-mode]"));
    els.chips = Array.prototype.slice.call(app.querySelectorAll("[data-predict]"));
    els.knobs.forEach(function (b) {
      b.addEventListener("click", function () {
        var id = b.getAttribute("data-k");
        state.k[id] = !state.k[id];
        state.last = { knob: id, on: state.k[id] };
        if (sim) sim.event("knob", { knob: id, on: state.k[id] });
        render();
      });
    });
    els.modes.forEach(function (b) {
      b.addEventListener("click", function () {
        state.mode = b.getAttribute("data-mode");
        state.last = { mode: state.mode };
        if (sim) sim.event("case", { mode: state.mode });
        render();
      });
    });
    els.chips.forEach(function (b) {
      b.addEventListener("click", function () { state.picked = b.getAttribute("data-predict"); render(); });
    });
    els.reset.addEventListener("click", function () {
      state.k = { skip: false, extra: false, wrong: false, para: false, policy: false };
      state.mode = state.start; state.picked = null; state.last = null;
      render();
    });
    render();
  }

  var MODE_TEXT = {
    scripted: "A scripted case: you wrote the user's turn, the tool calls you expect and a reference answer, so every criterion has its input.",
    simulated: "A simulated user: a scenario instead of turns, so there are no expected tool calls and no reference answer. The three criteria that compare against them are not evaluated (skipped, not failed); everything that reads only the actual run still judges it, and the simulator-quality criterion now has a simulated user to judge."
  };

  function render() {
    var x = run(), res = evaluate(), k = state.k;
    els.case.textContent = state.mode === "scripted" ? "The agent's run · scripted case" : "The agent's run · simulated user";
    els.conv.innerHTML =
      '<div class="eb-msg eb-u"><span class="eb-who">' + (state.mode === "scripted" ? "user (scripted)" : "simulated user") + "</span>Reset my password, username dana. Ticket T-1042.</div>" +
      (k.skip ? '<div class="eb-call eb-miss"><span aria-hidden="true">✕</span> lookup_ticket skipped</div>' : "") +
      x.calls.map(function (c) { return '<div class="eb-call' + (EXPECTED.indexOf(c) < 0 ? " eb-xtra" : "") + '">' + esc(c) + (c === EXPECTED[1] ? ' <span class="eb-res">→ sent to phone</span>' : "") + "</div>"; }).join("") +
      '<div class="eb-msg eb-a"><span class="eb-who">agent</span>' + mark(x.text) + "</div>";
    els.conv.setAttribute("aria-label", "The run: the user asks for a password reset for dana with ticket T-1042. Tool calls: " + x.calls.join(", ") + ". The agent answers: " + x.text);
    els.list.innerHTML = res.map(function (r) {
      var pct = r.status === "report" ? 0 : Math.round(Math.max(0, Math.min(1, r.s)) * 100);
      var badge = r.status === "pass" ? "PASS " + r.s.toFixed(2) : r.status === "fail" ? "FAIL " + r.s.toFixed(2) : r.status === "na" ? "not evaluated" : "reported: " + r.s;
      return '<li class="eb-j eb-' + r.status + '"><div class="eb-jh"><code class="mono">' + esc(r.j.name) + '</code><span class="eb-badge">' + badge + "</span></div>" +
        (r.status === "report" ? "" : '<div class="eb-bar" aria-hidden="true">' + (r.status === "na" ? "" : '<div class="eb-fill" style="width:' + pct + '%"></div><div class="eb-tick" style="left:' + Math.round(r.j.thr * 100) + '%"></div>') + "</div>") +
        '<div class="eb-note">' + esc(r.note) + "</div></li>";
    }).join("");
    els.knobs.forEach(function (b) { b.setAttribute("aria-pressed", String(!!k[b.getAttribute("data-k")])); });
    els.modes.forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-mode") === state.mode)); });
    els.chips.forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-predict") === state.picked)); });

    var judged = res.filter(function (r) { return r.status === "pass" || r.status === "fail"; });
    var failed = judged.filter(function (r) { return r.status === "fail"; });
    els.readout.innerHTML = "Case result: <b class=\"" + (failed.length ? "eb-rf" : "eb-rp") + "\">" + (failed.length ? "FAIL" : "PASS") + "</b> · " +
      (failed.length ? failed.length + " of " + judged.length + " criteria fail" : "all " + judged.length + " criteria pass") +
      (judged.length < res.length - 1 ? " · " + (res.length - 1 - judged.length) + " not evaluated" : "");

    var cap;
    if (!state.last) cap = "Turn on a change to the agent's run and watch every criterion re-score. Then switch the case to a simulated user.";
    else if (state.last.mode) cap = MODE_TEXT[state.last.mode];
    else {
      var kn = KNOBS.filter(function (q) { return q.id === state.last.knob; })[0];
      cap = state.last.on ? kn.on : kn.off;
    }
    els.caption.textContent = cap;

    // The prediction, checked once the learner sees its outcome.
    var seen = k[PREDICT.knob] && state.mode === PREDICT.mode;
    if (!state.picked) els.verdict.textContent = seen ? "Make your prediction above to check it." : "";
    else if (!seen) els.verdict.textContent = "Now turn on “Name the wrong channel” on the scripted case to check.";
    else {
      var opt = PREDICT.options.filter(function (o) { return o.id === state.picked; })[0];
      els.verdict.textContent = (state.picked === PREDICT.answer ? "Right: " : "You said “" + opt.label + "”. ") + PREDICT.why;
      if (!state.fired) { state.fired = true; if (sim) sim.checkpoint("observe-judge-blind-spot"); }
    }
    if (sim) requestAnimationFrame(function () { sim.resize(document.body.scrollHeight + 8); });
  }

  /** The answer, with the word the knobs changed marked (not by colour alone: underlined too). */
  function mark(text) {
    var out = esc(text);
    if (state.k.wrong) out = out.replace("email", '<mark class="eb-bad">email</mark>');
    if (state.k.policy) out = out.replace("Resets are free for 24 hours.", '<mark class="eb-bad">Resets are free for 24 hours.</mark>');
    return out;
  }

  function applyTheme(theme) {
    if (theme === "light" || theme === "dark") document.documentElement.dataset.theme = theme;
    else delete document.documentElement.dataset.theme;
  }

  sim = createSim({
    onInit: function (init) {
      applyTheme(init && init.theme);
      document.documentElement.classList.toggle("reduced", !!(init && init.reducedMotion));
      var p = (init && init.props) || {};
      if (p["case"] === "simulated") { state.mode = "simulated"; state.start = "simulated"; PREDICT = PREDICTS.simulated; }
      if (!els.list) build(); else render();
    }
  });
  setTimeout(function () { if (!els.list) build(); }, 300);
})();
