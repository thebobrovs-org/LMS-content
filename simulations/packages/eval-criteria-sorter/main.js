/* sort-kit v1: copied verbatim from simulations/kit/sort-kit.js. Edit it there, never here. */
// Sort cards into bins, one card at a time, and learn why each one lands where it does
// (skills/lms-authoring-simulations/SKILL.md, "Sorting exercises"). A sim's main.js is this block, then its SPEC,
// then `SortKit.mount(SPEC)`. The learner's pick for each card is their prediction: the card then lands in the bin it
// really belongs to, marked right or wrong, and the caption says why. A spec may carry a second `view` (the same cards
// under another condition, such as a scripted case instead of a simulated one): once every card is sorted, one button
// switches the view and the cards that change bins move and are marked. The one checkpoint fires when the learner has
// sorted every card (one view), or when they first switch the view (two). It draws in the sim kit's tokens
// (style.css starts with sim-kit.css, then sort-kit.css), so light and dark come free. Classic script, no imports,
// no network.
var SortKit = (function () {
  "use strict";

  var HUES = ["primary", "violet", "teal", "green", "red", "amber", "orange", "rose", "gold", "neutral"];

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  /** `code` spans in author text: text between backticks shows in the kit's code face. */
  function rich(s) {
    return esc(s).replace(/`([^`]+)`/g, '<code class="mono">$1</code>');
  }
  /** A card label that may break after an underscore, so a long snake_case name wraps at a word. */
  function wrap(s) {
    return rich(s).replace(/_/g, "_<wbr>");
  }
  /** A card's value for a view: a plain value, or an object keyed by view id. */
  function per(v, view) {
    return v && typeof v === "object" && !Array.isArray(v) ? v[view] : v;
  }

  /** The spec's problems, as sentences; an empty list means it mounts. */
  function check(spec) {
    var out = [];
    var bins = spec.bins || [], cards = spec.cards || [], views = spec.views || [{ id: "only" }];
    var binIds = {};
    if (bins.length < 2 || bins.length > 4) out.push("a sort needs two to four bins");
    bins.forEach(function (b) {
      if (!b.id || !b.label) out.push("every bin needs an id and a label");
      if (binIds[b.id]) out.push("bin " + b.id + " appears twice");
      binIds[b.id] = true;
      if (b.hue && HUES.indexOf(b.hue) < 0) out.push("bin " + b.id + ": unknown hue " + b.hue);
    });
    if (views.length < 1 || views.length > 2) out.push("a sort has one view or two");
    if (cards.length < 3 || cards.length > 12) out.push("a sort needs three to twelve cards");
    var cardIds = {};
    cards.forEach(function (c) {
      if (!c.id || !c.label) out.push("every card needs an id and a label");
      if (cardIds[c.id]) out.push("card " + c.id + " appears twice");
      cardIds[c.id] = true;
      views.forEach(function (v) {
        var b = per(c.bin, v.id);
        if (!binIds[b]) out.push("card " + c.id + ": no bin " + b + " in view " + v.id);
        if (!per(c.why, v.id)) out.push("card " + c.id + ": no why for view " + v.id);
      });
    });
    if (views.length === 2 && !cards.some(function (c) { return per(c.bin, views[0].id) !== per(c.bin, views[1].id); }))
      out.push("with two views, at least one card must change bins");
    if (!spec.checkpoint || !/^observe-/.test(spec.checkpoint.id || "")) out.push("the checkpoint needs an observe-* id");
    if (!spec.question) out.push("a sort needs a question: what the learner decides for each card");
    if (!spec.title) out.push("a sort needs a title: the board's accessible name");
    return out;
  }

  function mount(spec) {
    var problems = check(spec);
    var app = document.getElementById("app");
    if (problems.length) {
      app.textContent = "Sort spec problems: " + problems.join("; ");
      return;
    }
    var views = spec.views || [{ id: "only" }];
    var bins = spec.bins, cards = spec.cards;
    var two = views.length === 2;
    var state = { view: 0, placed: {}, picks: {}, order: [], focus: null, fired: false, switched: false, reduced: false };
    var els = {};
    var sim = null;

    function binOf(c) { return per(c.bin, views[state.view].id); }
    function bin(id) { for (var i = 0; i < bins.length; i++) if (bins[i].id === id) return bins[i]; return null; }
    function card(id) { for (var i = 0; i < cards.length; i++) if (cards[i].id === id) return cards[i]; return null; }
    function next() { for (var i = 0; i < cards.length; i++) if (!state.placed[cards[i].id]) return cards[i]; return null; }
    function right() { return state.order.filter(function (id) { return state.picks[id] === per(card(id).bin, views[0].id); }).length; }

    function applyTheme(theme) {
      if (theme === "light" || theme === "dark") document.documentElement.dataset.theme = theme;
      else delete document.documentElement.dataset.theme;
    }
    function resize() {
      if (sim) requestAnimationFrame(function () { sim.resize(document.body.scrollHeight + 8); });
    }

    function caseStrip(v) {
      if (!v.holds) return "";
      return '<div class="sk-case"><span class="sk-case-t">' + esc(v.caseTitle || "The case holds") + "</span>" +
        v.holds.map(function (h) {
          return '<span class="sk-has ' + (h[1] ? "sk-yes" : "sk-no") + '"><span aria-hidden="true">' + (h[1] ? "✓" : "✕") + "</span> " +
            esc(h[0]) + (h[1] ? "" : '<span class="sk-sr"> (missing)</span>') + "</span>";
        }).join("") + "</div>";
    }

    function build() {
      var v = views[0];
      app.innerHTML =
        '<details class="panel predict" open><summary class="q">' + rich(spec.question) + "</summary>" +
        '<div class="sk-deck"><div class="sk-next" id="sk-next" aria-live="polite"></div>' +
        '<div class="chips" role="group" aria-label="Choose a bin" id="sk-chips">' +
        bins.map(function (b, i) {
          return '<button class="chip sk-pickbin" type="button" data-bin="' + esc(b.id) + '" aria-keyshortcuts="' + (i + 1) + '">' +
            '<span class="sk-key" aria-hidden="true">' + (i + 1) + "</span> " + esc(b.label) + "</button>";
        }).join("") + "</div></div>" +
        '<p class="verdict" id="sk-verdict"></p></details>' +
        '<section class="panel stage" aria-label="' + esc(spec.title) + '">' +
        '<div class="view"><div class="scroll" tabindex="0" role="region" aria-label="The bins">' +
        '<div class="sk-board sk-n' + bins.length + '" role="group" id="sk-board">' +
        bins.map(function (b) {
          return '<div class="sk-bin sk-h-' + esc(b.hue || "neutral") + (b.dashed ? " sk-dashed" : "") + '" data-binbox="' + esc(b.id) + '">' +
            '<div class="sk-bin-h"><span class="sk-bin-t">' + esc(b.label) + '</span><span class="sk-count" data-count="' + esc(b.id) + '"></span>' +
            (b.sub ? '<span class="sk-bin-s">' + esc(b.sub) + "</span>" : "") + "</div>" +
            '<ul class="sk-list" data-list="' + esc(b.id) + '" aria-label="' + esc(b.label) + '"></ul></div>';
        }).join("") + "</div></div></div>" +
        '<div class="side"><div id="sk-case">' + caseStrip(v) + "</div>" +
        '<p class="caption" role="status" id="sk-caption"></p>' +
        '<p class="sk-readout" id="sk-readout"></p>' +
        '<div class="controls">' +
        (two ? '<button type="button" class="primary" id="sk-switch" hidden></button>' : "") +
        '<button type="button" id="sk-reset">Reset</button></div></div></section>' +
        (spec.legend ? '<p class="legend">' + rich(spec.legend) + "</p>" : "");

      ["next", "chips", "verdict", "case", "board", "caption", "readout", "switch", "reset"].forEach(function (k) {
        els[k] = document.getElementById("sk-" + k);
      });
      els.picks = Array.prototype.slice.call(app.querySelectorAll("[data-bin]"));
      els.picks.forEach(function (b) {
        b.addEventListener("click", function () { place(b.getAttribute("data-bin")); });
      });
      els.board.addEventListener("click", function (e) {
        var t = e.target && e.target.closest ? e.target.closest("[data-card]") : null;
        if (t) show(t.getAttribute("data-card"));
      });
      app.addEventListener("keydown", function (e) {
        var n = parseInt(e.key, 10);
        if (n >= 1 && n <= bins.length && next() && !(e.target && /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName || ""))) {
          if (e.preventDefault) e.preventDefault();
          place(bins[n - 1].id);
        }
      });
      if (els["switch"]) els["switch"].addEventListener("click", flip);
      els.reset.addEventListener("click", reset);
      els.caption.textContent = spec.intro || "";
      renderBoard(null, {});
      renderDeck();
    }

    /** Writes each bin's cards. `fresh` marks the card just placed; `moved` marks the cards a switch moved. */
    function renderBoard(fresh, moved) {
      bins.forEach(function (b) {
        var list = app.querySelector('[data-list="' + b.id + '"]');
        var ids = state.order.filter(function (id) { return binOf(card(id)) === b.id; });
        list.innerHTML = ids.map(function (id) {
          var c = card(id), pick = state.picks[id], ok = pick === per(c.bin, views[0].id);
          var mark = state.view === 0
            ? (ok ? '<span class="sk-mark sk-ok" aria-hidden="true">✓</span>' : '<span class="sk-mark sk-bad" aria-hidden="true">✕</span>')
            : (moved[id] ? '<span class="sk-mark sk-mv" aria-hidden="true">⇄</span>' : "");
          var note = state.view === 0
            ? (ok ? "" : "you said " + bin(pick).label)
            : "";
          var needs = per(c.needs, views[state.view].id);
          var small = (needs ? rich(needs) : "") + (needs && note ? " \u00b7 " : "") + (note ? '<span class="sk-note">' + esc(note) + "</span>" : "");
          return '<li><button type="button" class="sk-card' + (id === fresh ? " sk-fresh" : "") + (moved[id] ? " sk-moved" : "") +
            (state.view === 0 && !ok ? " sk-wrong" : "") + '" data-card="' + esc(id) + '" aria-pressed="' + String(state.focus === id) + '">' +
            (mark || '<span class="sk-mark" aria-hidden="true"></span>') + '<span class="sk-body"><span class="sk-card-t">' + wrap(c.label) + "</span>" +
            (small ? '<span class="sk-needs">' + small + "</span>" : "") + "</span>"+ "</button></li>";
        }).join("");
        var count = app.querySelector('[data-count="' + b.id + '"]');
        count.textContent = ids.length ? String(ids.length) : "";
      });
      var done = !next();
      els.board.setAttribute("aria-label", spec.title + ". " + bins.map(function (b) {
        var names = state.order.filter(function (id) { return binOf(card(id)) === b.id; }).map(function (id) { return card(id).label.replace(/`/g, ""); });
        return b.label + ": " + (names.length ? names.join(", ") : "none yet");
      }).join(". ") + (done ? "." : ". " + (cards.length - state.order.length) + " cards still to sort."));
      els.readout.textContent = readout();
      resize();
    }

    function readout() {
      var n = state.order.length;
      if (state.view === 1) return spec.switchReadout || "";
      if (!n) return "0 of " + cards.length + " sorted";
      return "Right first time: " + right() + " of " + n + (n < cards.length ? " · " + (cards.length - n) + " left" : "");
    }

    function renderDeck() {
      var c = next();
      els.chips.hidden = !c;
      if (c) {
        els.next.innerHTML = '<span class="sk-of">Card ' + (state.order.length + 1) + " of " + cards.length + '</span><span class="sk-card sk-up">' +
          '<span class="sk-body"><span class="sk-card-t">' + wrap(c.label) + "</span>" + (c.hint ? '<span class="sk-needs">' + rich(c.hint) + "</span>" : "") + "</span></span>";
      } else {
        els.next.innerHTML = '<span class="sk-of">' + esc(spec.doneText || "All sorted.") + "</span>";
      }
      if (els["switch"]) {
        els["switch"].hidden = !!c;
        els["switch"].textContent = state.view === 0 ? views[1].button : views[0].button;
      }
    }

    function place(binId) {
      var c = next();
      if (!c) return;
      var truth = per(c.bin, views[0].id), ok = binId === truth;
      state.placed[c.id] = true;
      state.picks[c.id] = binId;
      state.order.push(c.id);
      state.focus = c.id;
      els.verdict.textContent = (ok ? "Right: " : "Not quite: ") + c.label.replace(/`/g, "") + " goes in " + bin(truth).label + (ok ? "." : ", not " + bin(binId).label + ".");
      els.caption.innerHTML = rich(per(c.why, views[0].id));
      renderBoard(c.id, {});
      renderDeck();
      if (sim) sim.event("sorted", { card: c.id, pick: binId, right: ok });
      if (!next()) {
        if (spec.sortedText) els.verdict.textContent += " " + spec.sortedText;
        if (!two) { fire(); els.reset.focus(); } else els["switch"].focus();
        // The deck is done: fold the question card so the board and the next control share the screen.
        var card0 = app.querySelector("details.predict");
        if (card0) card0.open = false;
      }
    }

    function show(id) {
      state.focus = id;
      var c = card(id);
      els.caption.innerHTML = rich(per(c.why, views[state.view].id));
      Array.prototype.forEach.call(els.board.querySelectorAll("[data-card]"), function (b) {
        b.setAttribute("aria-pressed", String(b.getAttribute("data-card") === id));
      });
    }

    function flip() {
      var from = views[state.view].id;
      state.view = 1 - state.view;
      var to = views[state.view].id, moved = {};
      cards.forEach(function (c) { if (per(c.bin, from) !== per(c.bin, to)) moved[c.id] = true; });
      els["case"].innerHTML = caseStrip(views[state.view]);
      els.caption.innerHTML = rich(views[state.view].text || "");
      els.verdict.textContent = "";
      state.focus = null;
      renderBoard(null, moved);
      renderDeck();
      if (sim) sim.event("switched", { view: to });
      if (state.view === 1) fire();
    }

    function fire() {
      if (state.fired) return;
      state.fired = true;
      if (sim) sim.checkpoint(spec.checkpoint.id);
    }

    function reset() {
      state.view = 0; state.placed = {}; state.picks = {}; state.order = []; state.focus = null;
      var card0 = app.querySelector("details.predict");
      if (card0) card0.open = true;
      els["case"].innerHTML = caseStrip(views[0]);
      els.verdict.textContent = "";
      els.caption.textContent = spec.intro || "";
      renderBoard(null, {});
      renderDeck();
    }

    sim = createSim({
      onInit: function (init) {
        applyTheme(init && init.theme);
        state.reduced = !!(init && init.reducedMotion);
        document.documentElement.classList.toggle("reduced", state.reduced);
        if (!els.board) build();
      },
    });
    setTimeout(function () { if (!els.board) build(); }, 300);
  }

  return { mount: mount, check: check };
})();
/* end sort-kit v1 */

// Which ADK criteria can judge a simulated-user case, sorted card by card, then the same cards for a scripted case.
// The facts follow the lesson (topics/adk/user-simulation-and-rubrics.mdx) and ADK's evaluation criteria page
// (adk.dev/evaluate/criteria/, read 2026-12-08): a criterion that compares against expected turns is not evaluated on a
// scenario, per_turn_user_simulator_quality_v1 needs one, and the efficiency metrics are reported, never pass or fail.
var SPEC = {
  title: "Criteria sorted by what they can do with this case",
  question: "A simulated user has no expected turns. Where does each criterion land?",
  intro: "Pick a bin for the card above, with a click or the keys 1 to 3. The case strip shows what a simulated-user case holds.",
  bins: [
    { id: "judge", label: "Judges it", sub: "runs, and can pass or fail the case", hue: "green" },
    { id: "skip", label: "Not evaluated", sub: "has no input here: skipped, not failed", hue: "neutral", dashed: true },
    { id: "report", label: "Reported only", sub: "a number, never pass or fail", hue: "gold" }
  ],
  views: [
    { id: "sim", caseTitle: "A simulated-user case holds",
      holds: [["starting prompt", true], ["conversation plan", true], ["persona", true], ["expected tool calls", false], ["reference answer", false]],
      button: "Back to the simulated user",
      text: "Back to the simulated user: the three reference criteria lose their input again, and the simulator-quality criterion has a simulated user to judge." },
    { id: "script", caseTitle: "A scripted case holds",
      holds: [["user turns", true], ["expected tool calls", true], ["reference answers", true], ["scenario", false]],
      button: "Switch to a scripted case",
      text: "A scripted case has expected turns, so the three criteria that compare against them come back. The simulator-quality criterion has no simulated user to judge and drops out. Everything that reads only the actual turns stays where it was." }
  ],
  switchReadout: "4 cards moved: the 3 that need a reference, and the 1 that needs a scenario.",
  doneText: "All 9 sorted. Now switch the case.",
  cards: [
    { id: "halluc", label: "`hallucinations_v1`", hint: "is every claim in the answer grounded?",
      needs: "needs: a judge model", bin: "judge",
      why: { sim: "`hallucinations_v1` asks a judge whether the agent's claims are supported by its context and tool results. It reads only the actual turns, so it judges either kind of case.",
             script: "`hallucinations_v1` reads only the actual turns, so it judges a scripted case just as well." } },
    { id: "traj", label: "`tool_trajectory_avg_score`", hint: "do the tool calls match?",
      needs: { sim: "needs: expected tool calls (missing)", script: "needs: expected tool calls" }, bin: { sim: "skip", script: "judge" },
      why: { sim: "`tool_trajectory_avg_score` compares the actual tool calls with the expected ones. A scenario has no expected calls, so ADK skips it: not evaluated, not failed.",
             script: "With expected tool calls in the case, `tool_trajectory_avg_score` has something to compare against, so it judges again." } },
    { id: "rubric", label: "`rubric_based_final_response_quality_v1`", hint: "does the answer meet your rubrics?",
      needs: "needs: rubrics + a judge model", bin: "judge",
      why: { sim: "A rubric is a statement about a good conversation, checked by a judge against the actual turns. No reference needed, which is why rubrics are how you judge a simulated user.",
             script: "Rubrics in the config judge the actual turns, so they work on a scripted case too." } },
    { id: "count", label: "`tool_call_count_v1`", hint: "how many tool calls did it take?",
      needs: "needs: nothing to set", bin: "report",
      why: { sim: "The efficiency metrics count tool calls, model calls and tokens. They're always reported and never pass or fail a case.",
             script: "Efficiency counts are reported for every case, scripted or simulated, and never pass or fail it." } },
    { id: "rouge", label: "`response_match_score`", hint: "how many words does the answer share with the reference?",
      needs: { sim: "needs: a reference answer (missing)", script: "needs: a reference answer" }, bin: { sim: "skip", script: "judge" },
      why: { sim: "`response_match_score` is word overlap (ROUGE-1) with a reference answer. A simulated conversation is new every run and has no reference, so it is not evaluated.",
             script: "A scripted case carries a reference answer, so `response_match_score` can compare against it again." } },
    { id: "code", label: "A custom code metric", hint: "your Python function over the turns",
      needs: "needs: your function", bin: "judge",
      why: { sim: "A custom metric gets the actual turns (and the scenario) and returns a score. A rule you can state exactly, like “reset only after an open ticket”, judges any case.",
             script: "Your function reads the actual turns, so it judges a scripted case just as well." } },
    { id: "simq", label: "`per_turn_user_simulator_quality_v1`", hint: "did the simulated user stay in character?",
      needs: { sim: "needs: a scenario + a judge model", script: "needs: a scenario (missing)" }, bin: { sim: "judge", script: "skip" },
      why: { sim: "This one judges the simulated user, not the agent: did it follow its plan and persona? It needs a scenario, so it runs here.",
             script: "A scripted case has no simulated user, so the simulator-quality criterion has nothing to judge." } },
    { id: "v2", label: "`final_response_match_v2`", hint: "does a judge say the answer means the same as the reference?",
      needs: { sim: "needs: a reference + a judge model (missing reference)", script: "needs: a reference + a judge model" }, bin: { sim: "skip", script: "judge" },
      why: { sim: "Easy to miss: `final_response_match_v2` uses a judge model, but the judge compares the answer with a reference. No reference, no comparison, so it is not evaluated.",
             script: "With a reference answer in the case, the judge behind `final_response_match_v2` has something to compare with." } },
    { id: "multi", label: "`multi_turn_task_success_v1`", hint: "did the whole conversation reach the goal?",
      needs: "needs: Vertex AI evaluation", bin: "judge",
      why: { sim: "The multi-turn criteria judge the whole conversation as it happened, so they work on a simulated user. They run through Vertex AI's evaluation service.",
             script: "Multi-turn criteria judge the actual conversation, so a scripted case works too." } }
  ],
  legend: "Green: judges the case. Dashed: not evaluated, skipped without failing. Gold: reported, never pass or fail. ✓ and ✕ mark your first pick; ⇄ marks a card that moved.",
  checkpoint: { id: "observe-reference-needs-script" }
};
SortKit.mount(SPEC);
