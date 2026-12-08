# Simulation briefs

The backlog of sims for the agentic architect path, one brief each. Codex, agy and Claude
pick from it in parallel; the workflow (claiming, branches, previews, cross-review) is in
[`skills/lms-authoring-simulations/SKILL.md`](../skills/lms-authoring-simulations/SKILL.md#three-agents-one-backlog).

A brief says **what** the learner must get, not how to draw it. The picture is yours:
propose it in the concept note. The facts in each brief come from its lesson; check every
product claim against the lesson's sources (and the live Google docs, with the date) before
you build, and mark scripted numbers as illustrative.

The picture is yours; the look is not. Every sim starts its `style.css` with the shared kit
and follows ["One visual style"](../skills/lms-authoring-simulations/SKILL.md#one-visual-style),
so the path reads as one set of sims, not fourteen styles.

## Status

Update your row in your own PR. Statuses: `open` → `concept` → `building` → `preview` → `review` → `merged`.

| Id | Sim | Lesson | Status | Owner | PR |
|---|---|---|---|---|---|
| B01 | Point of no return (redesign of `approval-gate-explorer`) | guardrails-model-armor-hitl | merged | claude | #193 |
| B02 | The agent's building (redesign of `state-scope-explorer`) | sessions-state-memory | merged | claude | #198 |
| B03 | Pack the backpack, keep the gems (redesign of `context-budget-explorer`) | context-engineering | merged | claude | #199 |
| B04 | Rails or a driver (redesign of `workflow-vs-agent-stepper`) | what-is-an-agent | merged | claude | #200 |
| B05 | Media by reference | context-engineering | merged | codex | #195 |
| B06 | Grounded but wrong: retrieval precision and recall (upgrade of `rag-retrieval-tuner`) | rag-pipelines | merged | claude | #204 |
| B07 | Least privilege and the access boundary | agent-identity-and-access | merged | codex | #197 |
| B08 | Whose authority: the 3-legged OAuth pause | agent-auth-oauth | merged | claude | #213 |
| B09 | Hook pipeline | customizing-coding-agents | open | | |
| B10 | What each guardrail can see | guardrails-model-armor-hitl | review | codex | #206 |
| B11 | Scaling and cost | deploying-agents | open | | |
| B12 | Trace detective | agent-observability-troubleshooting | open | | |
| B13 | Requirements to a model | choosing-a-model | open | | |
| B14 | Low-code or code pressure test | low-code-or-code | open | | |
| B15 | What autonomy costs (radar) | what-is-an-agent | preview | claude | |
| ADK-ES | One question, one event stream | adk/runner-and-events | review | claude | |
| ADK-4.1 | Where the callbacks fire (`callback-chain`) | adk/callbacks | review | claude | |
| ADK-WR | Workflow run (`workflow-run`) | adk/graph-workflows, adk/dynamic-workflows | review | claude | |
| ADK-A1 | Where ADK sits (`adk-stack-layers-flow`) | adk/what-adk-is-and-isnt | review | claude | |
| ADK-A2 | What adk run loads (`adk-cli-load-flow`) | adk/adk-project-anatomy | review | claude | |
| ADK-A3 | What ADK sends the model (`model-request-flow`) | adk/models-and-instructions | review | claude | |
| ADK-A4 | A tool call that times out (`tool-call-retry-flow`) | adk/function-tools | review | claude | |
| ADK-A5 | How an McpToolset connects (`mcp-toolset-connect-flow`) | adk/mcp-toolsets | review | claude | |
| ADK-A6 | adk eval as a CI gate (`eval-gate-flow`) | adk/adk-eval | review | claude | |

| ADK-FB7 | Pause, consent, resume (`credential-resume-flow`) | adk/authenticated-tools | review | claude | |
| ADK-FB8 | Where a loaded skill goes (`skill-loading-flow`) | adk/skills-for-adk-agents | review | claude | |
| ADK-FB10 | Two ways to recall memory (`memory-recall-flow`) | adk/memory-services | review | claude | |
| ADK-FB11 | What happens to an uploaded file (`artifact-upload-flow`) | adk/artifacts | review | claude | |
| ADK-FB12 | When compaction runs, and what it keeps (`compaction-trigger-flow`) | adk/context-compaction-and-caching | review | claude | |

| ADK-F13 | Which hook runs first (`plugin-precedence-flow`) | adk/plugins-and-apps | review | claude | |
| ADK-F14 | A confirmation that survives a restart (`confirmation-resume-flow`) | adk/human-confirmation | review | claude | |
| ADK-F15 | Transfer or call (`transfer-vs-call-flow`) | adk/sub-agents-and-agent-tools | review | claude | |
| ADK-F16 | A paused workflow resumes in a new process (`request-input-resume-flow`) | adk/dynamic-workflows | review | claude | |
| ADK-F17 | What crosses the A2A boundary (`a2a-remote-call-flow`) | adk/a2a-with-adk | review | claude | |
| ADK-F18 | Record, replay, catch a change (`conformance-replay-flow`) | adk/testing-agents | review | claude | |

| ADK-F19 | Three ways to add Google Search (`builtin-search-wrap-flow`) | adk/built-in-and-openapi-tools | review | claude | |
| ADK-F20 | A simulated user, then the judges (`user-sim-loop-flow`) | adk/user-simulation-and-rubrics | review | claude | |
| ADK-F21 | What adk deploy builds (`adk-deploy-pipeline-flow`) | adk/deploying-adk-agents | review | claude | |
| ADK-F22 | One turn as a span tree (`adk-span-tree-flow`) | adk/tracing-adk-agents | review | claude | |
| ADK-F23 | An injection meets the controls (`injection-controls-flow`) | adk/securing-adk-agents | review | claude | |
| ADK-S1 | The eval bench: change the run, watch the judges (`eval-bench`) | adk/adk-eval, adk/user-simulation-and-rubrics | preview | claude | |
| ADK-F24 | The capstone's replacement flow (`capstone-replacement-flow`) | adk/capstone-helpdesk-agent | review | claude | |

B02 to B04 have approved concepts (Claude's concept note, 17 Nov 2026). B05 to B14 come from
the interactive-opportunities audit of 17 Nov 2026 (its top 10) and still need a concept note.

---

## B01. Point of no return

Done: see `approval-gate-explorer` and #193. Kept here as the worked example of a brief.

- **Lesson:** `topics/agentic-ai/guardrails-model-armor-hitl.mdx`, "Try it: can a denial stop a refund that already ran?"
- **Objective:** Given an irreversible tool, the learner can say where the approval has to sit and why.
- **Aha:** A denial only helps before the side effect; after it, the money has already moved.
- **Misconception:** "A review step anywhere in the flow protects me."
- **Checkpoint:** `observe-approval-before-side-effect` (kept).

## B02. The agent's building

- **Lesson:** `topics/agentic-ai/sessions-state-memory.mdx`, "Try it: which values survive a new session?"
- **Objective:** Given a value, the learner can choose `temp:`, no prefix, `user:` or `app:`, and say that surviving a restart depends on the session service.
- **Focus:** who reads a key (scope) versus whether it survives a restart (service), shown as two separate questions.
- **Aha:** A `user:` key follows the user into a new session; a key with no prefix stays behind in the old one.
- **Misconception:** "The prefix decides whether a value survives a restart."
- **Checkpoint:** `observe-user-scope` (kept).
- **Sources:** the lesson's ADK state documentation references.

## B03. Pack the backpack, keep the gems

- **Lesson:** `topics/agentic-ai/context-engineering.mdx`, the sim section (line ~486).
- **Objective:** Given a 47,000-token late turn, the learner can cut it to about 20,000 with `tool_filter`, compaction, `load_memory` and reranking, without losing the evidence the evalset needs.
- **Focus:** each cut can drop a "gem" (the order id in history, the `check_warranty` declaration, the return-policy fact in chunk 7); caching makes tokens cheaper, not fewer.
- **Aha:** A lean context that drops the evidence fails the evalset; pinning the order id in state and reranking keep it.
- **Misconception:** "Fewer tokens is always better" and "caching shrinks the context."
- **Checkpoint:** `observe-evidence-survives` (kept).
- **Sources:** the lesson's numbers (illustrative) and its Gemini pricing source with date.
- **Note:** the lesson also shows `context-budget.svg`, which tells the same story; retire one in this PR.

## B04. Rails or a driver

- **Lesson:** `topics/agentic-ai/what-is-an-agent.mdx`, the sim section (line ~172).
- **Objective:** Given a scenario, the learner can pick the least autonomy that solves it and name what autonomy costs.
- **Focus:** the same order-support request on a fixed workflow and on an agent, with an expected and an unexpected (partly shipped) tool result; count model calls.
- **Aha:** On the expected path both reach the same outcome and the workflow is cheaper; on the surprise the workflow falls to its "anything else" branch while the agent picks a step nobody wired.
- **Misconception:** "An agent is always better" or "a workflow can't use a model."
- **Checkpoint:** `observe-who-decides` (kept).
- **Sources:** the lesson. The agent's choices are a scripted fixture; say so in the sim.

## B05. Media by reference

- **Lesson:** `topics/agentic-ai/context-engineering.mdx`, the media section (line ~290). Could become a panel of B03 instead of its own sim: say which in the concept note.
- **Objective:** Given large or reused images, the learner can choose a Cloud Storage URI over inline bytes and cap tokens with `media_resolution`.
- **Focus:** two separate fixes: a URI keeps bytes out of each request; `media_resolution` caps tokens per image (Gemini 3 images: low 280, medium 560, high 1,120, ultra_high 2,240).
- **Aha:** A URI shrinks the request but not the tokens; only the resolution setting shrinks the tokens.
- **Misconception:** "Passing a URI makes the image cost fewer tokens."
- **Checkpoint:** new, e.g. `observe-reference-vs-resolution`.
- **Sources:** the lesson's "Media resolution" source (Gemini API docs); check the inline request limit there too.

## B06. Grounded but wrong: precision and recall

- **Lesson:** `topics/agentic-ai/rag-pipelines.mdx`, the sim section (line ~219). Upgrade of `rag-retrieval-tuner`.
- **Objective:** Given a grounded-but-wrong answer, the learner can diagnose it with context precision and recall and fix it with a metadata filter.
- **Focus:** label the relevant chunks; show the share of top-k that is relevant (precision) and the share of relevant chunks retrieved (recall); add a predict step before Retrieve.
- **Aha:** High recall with low precision lets a superseded policy ground a faithful but wrong answer; the filter, not more chunks, fixes it.
- **Misconception:** "If the answer is grounded in retrieved text, it's right."
- **Checkpoint:** `observe-stale-grounding` (kept).
- **Note:** the lesson does not name the metrics yet; add them to the text in this PR, with a source.

## B07. Least privilege and the access boundary

- **Lesson:** `topics/agentic-ai/agent-identity-and-access.mdx`.
- **Objective:** Given an agent's tools, the learner can grant the narrowest roles on the narrowest resources and use a Principal Access Boundary to cap reach.
- **Focus:** a prompt injection tries a set of resources; the learner watches the reachable set shrink with each change. A PAB caps but never grants; a broad "debug" grant stays capped.
- **Aha:** A boundary limits what any grant can reach; it doesn't give access by itself.
- **Misconception:** "A Principal Access Boundary grants access" or "a shared service account is fine if the prompt is safe."
- **Checkpoint:** new, e.g. `observe-boundary-caps`.
- **Sources:** the lesson's IAM and PAB references; check how several PAB policies combine before showing it.

## B08. Whose authority: the 3-legged OAuth pause

- **Lesson:** `topics/agentic-ai/agent-auth-oauth.mdx`.
- **Objective:** Given a tool that acts for a user, the learner can choose user authority (3LO) over agent authority (2LO) and walk through ADK's consent pause.
- **Focus:** the run pauses with `adk_request_credential`; the client app sends the user to consent and returns the auth response; ADK exchanges the code and retries the tool call.
- **Aha:** The agent never sees the password; it waits, and the client app does the redirect.
- **Misconception:** "The agent asks the user for their credentials" or "2LO is fine for user data."
- **Checkpoint:** new, e.g. `observe-consent-pause`.
- **Sources:** the lesson's ADK authentication references.

## B09. Hook pipeline

- **Lesson:** `topics/agentic-ai/customizing-coding-agents.mdx`.
- **Objective:** Given a requirement, the learner can pick the mechanism that guarantees it, and knows what PreToolUse and PostToolUse hooks can and can't do.
- **Focus:** a tool event flows through PreToolUse (can block before it runs), the tool, PostToolUse (runs after; can't undo). A rule in an instructions file only guides.
- **Aha:** Only a hook runs on every matching event whatever the model decides, and only a PreToolUse hook can stop the call.
- **Misconception:** "A rule in the instructions file guarantees it" or "a PostToolUse hook can prevent the change."
- **Checkpoint:** new, e.g. `observe-hook-guarantee`.
- **Sources:** the lesson's references; verify what a failing or crashing hook does in each agent before you show it.

## B10. What each guardrail can see

- **Lesson:** `topics/agentic-ai/guardrails-model-armor-hitl.mdx`, the Model Armor and semantic governance sections.
- **Objective:** Given a threat, the learner can say which layer catches it: a Model Armor template (with floor settings and enforcement) or a semantic governance policy.
- **Focus:** scripted inputs (direct injection, injection in a tool result, a card number, a normal-looking `send_email` the user never asked for) through inspect-only, then inspect-and-block.
- **Aha:** A normal-looking tool call passes content filters; only checking it against the user's request catches it.
- **Misconception:** "Model Armor catches every unsafe action."
- **Checkpoint:** new, e.g. `observe-guardrail-blind-spot`.
- **Sources:** the lesson's Model Armor and semantic governance references. Results are illustrative; say so.

## B11. Scaling and cost

- **Lesson:** `topics/agentic-ai/deploying-agents.mdx`.
- **Objective:** Given a load pattern, the learner can set minimum and maximum instances and concurrency, and choose request-based or instance-based billing.
- **Focus:** spiky versus steady traffic; cold starts at min 0; idle cost at min 1; very high concurrency risks memory; steady load favours instance-based billing.
- **Aha:** Each setting trades one cost for another; there is no free setting.
- **Misconception:** "Min instances 0 is always cheapest."
- **Checkpoint:** new, e.g. `observe-scaling-trade`.
- **Sources:** the lesson's Cloud Run and Agent Runtime references. Use relative units unless the lesson gives real prices with a date.

## B12. Trace detective

- **Lesson:** `topics/agentic-ai/agent-observability-troubleshooting.mdx`.
- **Objective:** Given a slow turn, the learner can read a trace, tell a reasoning loop from a slow tool, and pick the fix for each.
- **Focus:** the lesson's trace: 13.6 s against a 4 s target; `search_flights` runs four times with the same arguments (A, a loop); `get_fare_rules` takes 6.6 s (B, a slow tool).
- **Aha:** Raising the timeout fixes neither; the loop needs a better empty-result message, the slow tool needs caching or a faster call.
- **Misconception:** "A slow turn means a slow model" or "raise the timeout."
- **Checkpoint:** new, e.g. `observe-loop-vs-slow-tool`.
- **Sources:** the lesson's figure and its tracing references.

## B13. Requirements to a model

- **Lesson:** `topics/agentic-ai/choosing-a-model.mdx`.
- **Objective:** Given requirements (latency, reasoning, holding the weights, own infrastructure, region, spiky or steady volume), the learner can choose model size, openness and serving.
- **Focus:** toggling a requirement moves the three axes and names conflicts (e.g. own infrastructure with nothing to operate).
- **Aha:** Each requirement pushes one axis; conflicts are trade-offs you must name.
- **Misconception:** "Pick the biggest model" or "open weights means self-hosted."
- **Checkpoint:** new, e.g. `observe-requirement-axes`.
- **Sources:** the lesson's table and references.

## B14. Low-code or code pressure test

- **Lesson:** `topics/agentic-ai/low-code-or-code.mdx`.
- **Objective:** Given a scenario, the learner can decide low-code, code or hybrid and name the requirement that forces it.
- **Focus:** the lesson's three scenarios (IT helpdesk stays low-code, insurance claims triage needs code, sales quotes go hybrid) and its five pressure rows.
- **Aha:** One requirement, not the whole list, usually decides; hybrid keeps the low-code front end and calls code where it must.
- **Misconception:** "Code is always more capable, so always use it."
- **Checkpoint:** new, e.g. `observe-pressure-row`.
- **Sources:** the lesson.

## B15. What autonomy costs (radar)

- **Lesson:** `topics/agentic-ai/what-is-an-agent.mdx`, "Try it: what does each step right buy, and what does it cost?"
- **Objective:** Given a task, the learner can pick the least autonomy that solves it and name the four costs a step to the right adds.
- **Picture:** a radar with one axis for what autonomy gives (flexibility) and four for what it costs (unpredictability, testing effort, latency and cost, risk); a chat or single call, a workflow and an agent as nested shapes; an amber mark for the flexibility the chosen task needs.
- **Aha:** On the invoice pipeline an agent grows all four costs and buys flexibility nobody needs; on the IT troubleshooter only the agent clears the mark.
- **Misconception:** "An agent is a free upgrade: it is just smarter."
- **Checkpoint:** `observe-autonomy-cost` (new): an agent on a task a lighter design already solves.
- **Sources:** the lesson's "What autonomy costs" list and Anthropic, "Building effective agents" (agentic systems trade latency and cost for task performance). Levels are ordinal and illustrative.

## ADK-ES. One question, one event stream

- **Lesson:** `topics/adk/runner-and-events.mdx` (ADK development path, 2.2), "Why state changes ride on events".
- **Objective:** Given the helpdesk turn "What's the status of T-1042?", the learner can say which events `run_async` yields, which one `is_final_response()` marks, when the tool's state change reaches the session, and which yielded events never do.
- **Picture:** the agent, the Runner, the session (history and state) and your code's `async for`; one event per step, appended and committed (green) or, for a partial chunk, forwarded only (red dashed).
- **Aha:** with streaming on, your code gets six events and the session keeps four: the user's message is stored but not yielded, the partial chunks are yielded but not stored, and the delta lands with the function response.
- **Misconception:** "Every event my code receives is saved, and a tool's state write is saved when the line runs."
- **Checkpoint:** `observe-event-stream` (new).
- **Sources:** the lesson's ADK runtime and events references; google-adk 2.16.0 (`runners.py`, `BaseSessionService.append_event`, `Event.is_final_response`). Wording and chunking are illustrative.

## ADK-4.1. Where the callbacks fire

- **Lesson:** `topics/adk/callbacks.mdx` (ADK development path), "Try it: what does a returned value skip?"
- **Objective:** Given one helpdesk turn with one `lookup_ticket` call and a return value for each of the six callbacks, the learner can predict which callbacks fire, in what order, and which steps are skipped.
- **Picture:** the turn left to right inside the agent's run: `before_agent`, then model call 1, the tool and model call 2, each between its before- and after-callback, then `after_agent`; the events the Runner yields drop into a lane underneath.
- **Aha:** a `before_tool_callback` that returns `{}` skips the tool, and `after_tool_callback` and the second model call still see `{}`.
- **Misconception:** "An empty dict means no objection" (and "after_agent_callback can rewrite the answer").
- **Checkpoint:** `observe-short-circuit` (new): a before_tool_callback's value stood in for the tool.
- **Sources:** the lesson's ADK callbacks sources; google-adk 2.16.0 run with a scripted model through every option (2026-12-07). Replies and stand-in values are illustrative.

## ADK-WR. Workflow run

- **Lessons:** `topics/adk/graph-workflows.mdx` (ADK development path, 6.2), "Run a ticket through the graph" (`scenario: "route"`, the default); `topics/adk/dynamic-workflows.mdx` (6.3), the timeout step (`scenario: "retry"`).
- **Objective (route):** Given a ticket and the triage graph's edges, the learner can predict which nodes run, which edges fire, what the JoinNode waits for, and where the run ends.
- **Objective (retry):** Given a `RetryConfig` and a failure, the learner can predict how many attempts run, when each starts, and what reaches `run_async`.
- **Picture:** the lesson's triage graph, agents violet and functions teal, stepped node by node: the route `route_ticket` emitted, each routed edge stamped match, no match, DEFAULT skipped or no label, the JoinNode "waiting: 1 of 2"; toggles for the `DEFAULT_ROUTE` edge and an illustrative unlabelled edge to `audit_log`. For retries, a timeline with one row per attempt, the wait before each, and the jitter range and base delay under the defaults.
- **Aha:** an unmatched route raises nothing: the branch ends with one logged warning (and with an unlabelled edge beside it, not even that). `RetryConfig()` with no `exceptions` retries a bug five times.
- **Misconception:** "An unmatched route raises an error or falls back to a branch"; "retries only happen for transient errors".
- **Checkpoints:** `observe-unmatched-route` and `observe-retry-policy` (new), one per scenario.
- **Sources:** the lessons' ADK graph and retry sources; google-adk 2.16.0 (`workflow/_graph.py` `get_next_pending_nodes`, `workflow/_join_node.py`, `workflow/utils/_retry_utils.py`), every route and timeline run on 2026-12-07. Ticket categories and the lookups' finish order are illustrative; the jittered waits are one real run's draws.

## ADK-A1. Where ADK sits

- **Lesson:** `topics/adk/what-adk-is-and-isnt.mdx`, "Where it sits" (replaces the figure `adk-stack-layers.svg`, which stays in `media/` because the planning notes cite it).
- **Objective:** `place-in-stack`: given one helpdesk turn, the learner can say which layer each box belongs to and what a change of model or of session service touches.
- **Picture:** flow kit: managed services (gold), the runtime (orange) with ADK nested inside it (teal: Runner, LlmAgent, lookup_ticket), models (violet: Gemini, Claude). Seven steps: ask, session, model, tool, append (each event as it is produced), Claude, no session service (a dashed in-memory store in the runtime).
- **Aha:** switching to Claude changes one constructor argument; with no session service on Cloud Run, conversations live in memory and die with the instance.
- **Misconception:** "ADK is tied to Gemini" and "ADK keeps our sessions."
- **Checkpoint:** `observe-model-is-a-parameter` (new), at step 6.
- **Sources:** the lesson; google-adk 2.16.0 `models/anthropic_llm.py`, `tools/google_search_tool.py`, `cli/cli_deploy.py` (cloud_run defaults to `memory://`).

## ADK-A2. What adk run loads

- **Lesson:** `topics/adk/adk-project-anatomy.mdx`, "What ADK loads" (replaces and deletes `adk-project-anatomy.svg`).
- **Objective:** `scaffold-project`, `choose-credentials`: the learner can name what the CLI loads, in what order, and when the model credentials are first read.
- **Picture:** flow kit: the helpdesk package (teal), the ADK CLI (orange), the model backend (violet), an HTTP client. Nine steps: command, `.env`, package, `agent.py`, Runner, Gemini API, Google Cloud, `/run`, bad key.
- **Aha:** a misspelled key survives loading; "No API key was provided" appears at the first model call.
- **Misconception:** "A bad `.env` fails when the agent loads."
- **Checkpoint:** `observe-error-at-first-call` (new), at step 9.
- **Sources:** the lesson; google-adk 2.16.0 `cli/utils/agent_loader.py` (`.env` first, then `app`/`root_agent` in the package, `<agent>.agent`, `root_agent.yaml`); a scripted check on 2026-12-07 (loads, builds the Runner, fails at the first call).

## ADK-A3. What ADK sends the model

- **Lesson:** `topics/adk/models-and-instructions.mdx`, "Most of an agent's behaviour is a few fields" (replaces and deletes `adk-model-request.svg`).
- **Objective:** `template-instruction`, `write-instruction`, `structured-output`: the learner can say where the instruction, the description, state and `output_schema` end up in the request.
- **Picture:** flow kit: the agent's fields (teal), the LlmRequest (orange), the model (violet), session state (gold). Eight steps: template, identity (the system instruction sent), contents, tool declarations, missing key, schema, schema with tools, `output_key`.
- **Aha:** `{language}` with no key stops the turn before the model is called.
- **Misconception:** "A missing template key becomes an empty string" (only `{key?}` does).
- **Checkpoint:** `observe-missing-key-stops` (new), at step 5.
- **Sources:** the lesson; google-adk 2.16.0 `prompt/_instructions_utils.py`, `prompt/_identity.py`, `basic.py`, `prompt/_schema.py`, `models/_capabilities.py`; a scripted model on 2026-12-07 (0 model calls on the missing key; `set_model_response` only with tools on a non-Vertex model).

## ADK-A4. A tool call that times out

- **Lesson:** `topics/adk/function-tools.mdx`, after the step "Raise a transient error and let ADK retry" (no figure retired).
- **Objective:** `handle-tool-errors`: the learner can say what a not-found result, a raised timeout and a `RetryConfig` each do to the turn.
- **Picture:** flow kit: the model, the agent node, ToolContext and lookup_ticket (teal), the ticket service (gold), an error event (red), the state delta. Nine steps: ask, call, not found, found, timeout, no retry, retry, third try, twice.
- **Aha:** the retry arrow goes back to the agent node, not the tool: the model is called again on every attempt.
- **Misconception:** "A retry repeats only the tool call."
- **Checkpoint:** `observe-retry-reruns-turn` (new), at step 7.
- **Sources:** the lesson; google-adk 2.16.0 `workflow/_retry_config.py`; a scripted model on 2026-12-07 (no policy: 1 model call, error event, exception; `max_attempts=3` with two outages: 4 model calls, 3 tool runs, failed calls dropped from the history).

## ADK-A5. How an McpToolset connects

- **Lesson:** `topics/adk/mcp-toolsets.mdx`, "A toolset, not a tool" (replaces and deletes `adk-mcp-toolset.svg`).
- **Objective:** `connect-mcp`, `filter-mcp-tools`: the learner can follow a toolset over stdio and HTTP, say what `tool_filter` guarantees, and what happens when the server is slow.
- **Picture:** flow kit: the helpdesk process (teal: agent, filter, toolset, MCP session), the stdio child (orange), a streamable HTTP server (gold), the model, the error log (amber). Six steps: connect, filter, declare, call, HTTP, slow.
- **Aha:** stdio or HTTP is only a connection parameter: the filter, the tools and the agent stay the same. Then a server slower than the 5 s timeout is dropped with a log line and no exception. (The predict is the transport, not the timeout, because the lesson's quiz `timeout-or-missing` asks the timeout question.)
- **Misconception:** "Moving the server to HTTP means rewriting the tools, or the model calls the server itself."
- **Checkpoint:** `observe-transport-is-a-parameter` (new), at step 5.
- **Sources:** the lesson; google-adk 2.16.0 `tools/mcp_tool/mcp_session_manager.py` (timeout 5.0), `agents/llm_agent.py` (the log line); a scripted check with mcp 2 on 2026-12-07 (filtered to 2 tools; an 8 s server dropped after 5.1 s, no tools offered, no exception).

## ADK-A6. adk eval as a CI gate

- **Lesson:** `topics/adk/adk-eval.mdx`, inside the step "Run adk eval, then break the agent" (keeps `adk-eval-case.svg`).
- **Objective:** `run-eval-ci`: the learner can say how an evalset run becomes an exit status that blocks a deploy, and why cases need their own `user_id`.
- **Picture:** flow kit: `tests/eval/` (gold), `adk eval` (teal: inference, the agent, trajectory and response checks), the CI job (orange: exit status, deploy step), shared sessions (amber), eval history. Seven steps: run, trajectory, response (and the run saved to eval history, before the exit status), deploy, break, blocked, shared user.
- **Aha:** three failed cases make `adk eval` exit 1 and the deploy step never runs, while every unit test passes.
- **Misconception:** "adk eval only reports; CI goes on."
- **Checkpoint:** `observe-gate-blocks-deploy` (new), at step 6.
- **Sources:** the lesson; google-adk 2.16.0 `cli/cli_tools_click.py` (exit status), `evaluation/local_eval_service.py` (one shared session service); the lesson's scripted-model project rerun on 2026-12-07 (5/5, exit 0; 2/5, trajectory 0.0, response 0.625, exit 1; both runs in `.adk/eval_history`).

## ADK-FB7. Pause, consent, resume

- **Lesson:** `topics/adk/authenticated-tools.mdx`, step "Watch the run pause" (replaces the figure `adk-oauth-consent-sequence.svg`). `oauth-consent-pause` stays at the top for whose password goes where.
- **Objective:** Given the helpdesk's `find_free_slots` tool with a user OAuth scheme, the learner can say where the run stops, what the client sends to resume it, who exchanges the code, and why a second session of the same user needs no consent.
- **Picture (flow kit):** the employee, the client app, ADK (the agent, the tool, ADK's auth with the client secret, the credential service) and the OAuth provider (consent page, token URL, calendar); paths "first time", "next day" and "plain message".
- **Aha:** the token is saved in the Runner's credential service, keyed by app and user, so the next day's session runs the tool at once; a plain message instead of the function response gets "pending" again.
- **Misconception:** "The token lives in the session" (or "the user consents in every session").
- **Checkpoint:** `observe-token-reused` (new), at the "Next day" step.
- **Sources:** the lesson; google-adk 2.16.0 (`auth/credential_manager.py`, `auth/_auth_resume.py`, `auth/auth_preprocessor.py`, `tools/authenticated_function_tool.py`), run with a scripted model and a test OAuth provider on 2026-12-07: load (none), request, pending; on resume, the tool rerun before any model call, the exchange, the save; the next session loading the token; a plain message requesting again.

## ADK-FB8. Where a loaded skill goes

- **Lesson:** `topics/adk/skills-for-adk-agents.mdx`, after step "Measure again, on both kinds of question" (the size chart stays).
- **Objective:** Given the VPN runbook as a skill, the learner can say what each request carries before and after `load_skill`, where the body and the reference file go, and what state records.
- **Picture (flow kit):** the request (instruction with the three skill tools, history), the model, `load_skill` and `load_skill_resource`, `SKILL.md` and `known-issues.md`, and state; a printer question, then the VPN question, then the next turn.
- **Aha:** the body arrives as `load_skill`'s function response, so it stays in the history and rides along on every later call; state holds only the skill's name.
- **Misconception:** "A loaded skill is used for one answer and dropped" (or "moved into state").
- **Checkpoint:** `observe-body-stays-in-history` (new), at the next turn.
- **Sources:** the lesson; google-adk 2.16.0 (`tools/skill_toolset.py`: LAZY default, `_adk_activated_skill_<agent>`, PERSISTENT lifecycle), run with a scripted model on 2026-12-07 (history still carries the body on the next turn). Request sizes are the lesson's notebook run.

## ADK-FB10. Two ways to recall memory

- **Lesson:** `topics/adk/memory-services.mdx`, after step "Recall every turn with preload_memory" (the comparison table stays; `memory-timeline-flow` stays at the top).
- **Objective:** Given Monday's saved session and two Thursday questions, the learner can count the model calls and memory searches each recall tool makes and say who writes the query.
- **Picture (flow kit):** the request built for each model call, the model, `lookup_ticket`, `load_memory`, `preload_memory`, and the memory service (memories, `search_memory`); Monday's session saved once.
- **Aha:** `preload_memory` searches with the user's message before every model call, so a ticket question with two model calls pays two searches; its results go into that request only, never an event.
- **Misconception:** "preload_memory searches once per turn, and only when memory can help."
- **Checkpoint:** `observe-preload-searches-every-call` (new), at the second call of the ticket question.
- **Sources:** the lesson; google-adk 2.16.0 (`tools/preload_memory_tool.py`, `tools/load_memory_tool.py`, `memory/in_memory_memory_service.py`), run with the chapter's scripted model and a counting memory service on 2026-12-07: the queries, the counts, no PAST_CONVERSATIONS in any stored event. Counts as in the lesson's notebook.

## ADK-FB11. What happens to an uploaded file

- **Lesson:** `topics/adk/artifacts.mdx`, after step "Send a file and watch it become an artifact" (the comparison figure stays).
- **Objective:** Given a 1.8 MB upload, the learner can say what the artifact service, the session and the model each get, and what changes without an artifact service.
- **Picture (flow kit):** the employee, the upload plugin, `scan_log` and the report tool (Runner and App), the stored message (session), the model, and `vpn.log` v0 and the report's versions (artifact service).
- **Aha:** the session stores `[Uploaded Artifact: "vpn.log"]`, not the bytes; only a tool that loads the artifact touches them.
- **Misconception:** "The upload is kept in the conversation" (or "it is dropped").
- **Checkpoint:** `observe-placeholder-not-bytes` (new), at the stored message.
- **Sources:** the lesson; google-adk 2.16.0 (`plugins/save_files_as_artifacts_plugin.py`, `agents/context.py`), run with a scripted model on 2026-12-07: `artifact_delta` on a content-less event, no inline bytes in any request, versions 0 and 1, and without a service the warning, 1.8 MB in the request and `ValueError: Artifact service is not initialized.`

## ADK-FB12. When compaction runs, and what it keeps

- **Lesson:** `topics/adk/context-compaction-and-caching.mdx`, step "Turn on compaction", after the token chart (the chart stays).
- **Objective:** Given `EventsCompactionConfig` with a sliding window or a token threshold, the learner can say when a summary is written, by whom, what the next request carries, and what the session still holds.
- **Picture (flow kit):** an invocation ending, the App's config (sliding window, token threshold), the summarizer (the agent's model), the session (state, events), the next request and the model.
- **Aha:** compaction appends a summary event; the 30-turn session holds 126 events, not fewer than 120; only requests shrink.
- **Misconception:** "Compaction deletes old events from the session."
- **Checkpoint:** `observe-events-kept` (new), at "Kept".
- **Sources:** the lesson; google-adk 2.16.0 (`apps/compaction.py`, `runners.py` `_run_post_invocation_compaction`, `flows/llm_flows/context/_compaction.py`), run with the chapter's scripted model on 2026-12-07: sliding-window summaries after each fifth invocation (six in 30 turns), the token threshold checked after invocations and before model calls, state untouched. Token counts are the lesson's notebook run (stand-in estimates).

## ADK-F13. Which hook runs first

- **Lesson:** `topics/adk/plugins-and-apps.mdx`, "One policy, many agents" (replaces the figure `adk-plugin-layers.svg`, deleted).
- **Objective:** Given an App with two plugins and an agent callback, the learner can predict which hooks run for a tool call, in what order, and what a returned value skips.
- **Picture:** flow kit, 10 boxes: the Runner-level hooks (on_user_message, the session, before_run) and the before_tool hook point (plugin 1, plugin 2, the agent's guard, the tool); the freeze's value going back to the model as the tool result.
- **Aha:** ResetFreeze's value ends the chain: the agent's guard and reset_password never run. For a lookup the whole chain runs.
- **Misconception:** "The agent's own callback runs first" or "each layer gets its turn".
- **Checkpoint:** `observe-plugin-veto-first` (new).
- **Sources:** the lesson; google-adk 2.16.0 run with a scripted model on 2026-12-07 (on_user_message before the message is stored, before_run, plugin order, the veto skipping the agent callback). The user's address is illustrative.

## ADK-F14. A confirmation that survives a restart

- **Lesson:** `topics/adk/human-confirmation.mdx`, "Resume after a restart" (replaces `adk-confirmation-resume.svg`, deleted). `approval-gate-explorer` stays.
- **Objective:** Given a `require_confirmation` tool and a restart between request and answer, the learner can say what survives, how the answer is matched, and what runs again on resume.
- **Picture:** flow kit: process 1 (model, guard, gate), the SQLite store with the pending call, process 2 (new Runner, guard again, gate, the tool), and an in-memory store, red and dashed.
- **Aha:** the guard runs again on the resumed call, so a ticket closed in between stops an approved reset.
- **Misconception:** "Once a person approves, the action runs."
- **Checkpoint:** `observe-guard-rechecks` (new).
- **Sources:** the lesson; google-adk 2.16.0 run on 2026-12-07 with a scripted model and two Runners on one SqliteSessionService file (approve, ticket closed, deny, InMemorySessionService and SessionNotFoundError).

## ADK-F15. Transfer or call

- **Lesson:** `topics/adk/sub-agents-and-agent-tools.mdx`, "One agent is starting to strain" (replaces `adk-transfer-vs-call.svg`, deleted).
- **Objective:** Given a coordinator with a chat-mode sub-agent and an AgentTool, the learner can predict who answers and who receives the next message.
- **Picture:** flow kit: the employee, the coordinator and accounts in the helpdesk session; the AgentTool and kb_summariser with search_kb in a throwaway session.
- **Aha:** a transfer is sticky: the printer question goes to accounts. The AgentTool's child sees only its request and hands back its last text.
- **Misconception:** "Every message starts at the root agent."
- **Checkpoint:** `observe-transfer-sticky` (new).
- **Sources:** the lesson; the chapter 6 notebook executed on google-adk 2.16.0 (transfer, sticky second message, AgentTool, `disallow_transfer_to_parent`); `tools/agent_tool.py`.

## ADK-F16. A paused workflow resumes in a new process

- **Lesson:** `topics/adk/dynamic-workflows.mdx`, "Resume in a new process". `adk-redraft-loop.svg` and `workflow-run` stay.
- **Objective:** Given a dynamic workflow paused on `RequestInput`, the learner can predict which nodes run again when the answer arrives in a new process, and what a new message does instead.
- **Picture:** flow kit: a run from START (licence_flow, price_licence, ask_manager), the SQLite session, the resumed run (licence_flow again, price_licence replayed, ask_manager with the answer as output).
- **Aha:** licence_flow reruns from the top, but price_licence's recorded output is returned, not recomputed.
- **Misconception:** "The whole workflow reruns" or "it resumes inside ask_manager".
- **Checkpoint:** `observe-recorded-output-replayed` (new).
- **Sources:** the lesson; its `licence_app.py` run on google-adk 2.16.0 on 2026-12-07 in separate processes (approve, decline, a new message instead of an answer).

## ADK-F17. What crosses the A2A boundary

- **Lesson:** `topics/adk/a2a-with-adk.mdx`, after `a2a-vs-mcp-flow` (replaces `adk-a2a-boundary.svg`, deleted).
- **Objective:** Given a RemoteA2aAgent sub-agent, the learner can say what crosses the boundary, where the remote tool runs, and why a card from another origin is refused.
- **Picture:** flow kit: helpdesk :8000 (coordinator, session state, RemoteA2aAgent, events) and procurement :8001 (agent card, its agent, order_hardware).
- **Aha:** only the request text crosses: `{user:department?}` renders empty on procurement's side.
- **Misconception:** "A remote sub-agent shares the session like a local one."
- **Checkpoint:** `observe-state-stays-home` (new).
- **Sources:** the lesson; both processes run on google-adk 2.16.0 with a2a-sdk 1.x and the notebook's scripted model on 2026-12-07 (round trip, quantity 1.0, empty remote state, the same-origin refusal); `a2a/agent/_remote_a2a_agent.py`.

## ADK-F18. Record, replay, catch a change

- **Lesson:** `topics/adk/testing-agents.mdx`, "Record a baseline and replay it". `adk-test-pyramid.svg` stays.
- **Objective:** Given a conformance case, the learner can say what recording writes, what replay compares, and where a reworded instruction fails.
- **Picture:** flow kit: the test case folder (spec, session YAML, recordings), the CLI and the result, and adk web with the agent, the real model (record only), the RecordingsPlugin and the replay (plugin + replay model).
- **Aha:** replay checks every model request against the recording, so rewording the instruction fails at turn 0 with no model and no key.
- **Misconception:** "A wording change passes as long as the behaviour is the same."
- **Checkpoint:** `observe-request-mismatch` (new).
- **Sources:** the lesson (its record, replay and failure runs); google-adk 2.16.0 source read on 2026-12-07 (`cli/conformance/cli_record.py`, `cli_test.py`, `_conformance_test_google_llm.py`, `cli/plugins/recordings_plugin.py`, `replay_plugin.py`, `flows/llm_flows/core/_model_call.py`).

## ADK-F19. Three ways to add Google Search

- **Lesson:** `topics/adk/built-in-and-openapi-tools.mdx`, step "Hit the built-in tool limit, and work around it", after the printed request tools (replaces `adk-builtin-tool-arrangements.svg`).
- **Objective:** Given the helpdesk with function tools, the learner can say what ADK sends to Gemini when `google_search` sits beside them, behind an `AgentTool`, or behind `GoogleSearchTool(bypass_multi_tools_limit=True)`, and where the sources end up.
- **Picture (flow kit, steps):** the helpdesk's request, the wrapper function tool, the inner search agent and Gemini; scenarios Mixed, AgentTool, Bypass flag.
- **Aha:** behind a plain `AgentTool` the grounding metadata stays with the inner agent; the bypass flag copies it onto the final answer.
- **Misconception:** "Wrapping search in an agent keeps everything the search returned."
- **Checkpoint:** `observe-sources-stay-inside` (new).
- **Sources:** the lesson; google-adk 2.16.0 (`tools/google_search_tool.py`, `tools/google_search_agent_tool.py`, `tools/agent_tool.py`, `agents/llm_agent.py`), request tools and metadata checked with a recording stand-in model on 2026-12-07.

## ADK-F20. A simulated user, then the judges

- **Lesson:** `topics/adk/user-simulation-and-rubrics.mdx`, step "Run the simulation".
- **Objective:** Given the impatient-user scenario, the learner can follow the simulated conversation (guard, ticket, stop signal, turn cap) and say which criteria can judge the recorded turns.
- **Picture (flow kit, steps):** scenario, simulated user, helpdesk, guard and tools, then the actual turns fanning out to a custom metric, a rubric judge, efficiency and the trajectory score.
- **Aha:** `tool_trajectory_avg_score` has no expected turns and is NOT_EVALUATED; the case passes on the others.
- **Misconception:** "Every criterion works on a simulated case."
- **Checkpoint:** `observe-reference-criteria-drop` (new).
- **Sources:** the lesson; google-adk 2.16.0 (`evaluation/simulation/llm_backed_user_simulator.py`, `trajectory_evaluator.py`, `local_eval_service.py`, `_efficiency_evaluators.py`), the lesson's offline setup re-run with the trajectory criterion added on 2026-12-07. The conversation's wording is the scripted run's.

## ADK-F21. What adk deploy builds

- **Lesson:** `topics/adk/deploying-adk-agents.mdx`, step "See what adk deploy builds".
- **Objective:** Given a release job, the learner can say what `adk eval` gates, what `adk deploy cloud_run` packages, where sessions live with no session flag, and what `agent_engine` wires instead.
- **Picture (flow kit, steps):** CI job, the packager (copy, Dockerfile, gcloud), two Cloud Run instances, Agent Runtime.
- **Aha:** with `memory://` the second message lands on another instance: Session not found.
- **Misconception:** "adk deploy gives me persistent sessions" (and "adk deploy runs my evals").
- **Checkpoint:** `observe-memory-sessions-lost` (new).
- **Sources:** the lesson; google-adk 2.16.0 (`cli/cli_deploy.py`, `cli/deployers/_cloud_run_deployer.py`); two `adk api_server` processes with `memory://` on 2026-12-07 (404 Session not found); eval counts from the lesson notebook's run.

## ADK-F22. One turn as a span tree

- **Lesson:** `topics/adk/tracing-adk-agents.mdx`, step "Map the spans to the events"; the waterfall figure `adk-trace-span-tree.svg` stays in step "Find the slow span" to draw the timing, and `trace-waterfall-explorer` stays for practice.
- **Objective:** Given a helpdesk turn's trace, the learner can map each span to the event it yields and blame the slow span by start offsets.
- **Picture (flow kit, steps):** invoke_workflow, invoke_agent, two generate_content spans and execute_tool, the three events below, export to Cloud Trace.
- **Aha:** on T-1043 the model span stays open while its tool runs; the tool span, starting 1 ms later, did the work.
- **Misconception:** "The longest span is the slow step."
- **Checkpoint:** `observe-tool-span-blame` (new).
- **Sources:** the lesson; google-adk 2.16.0 (`telemetry/tracing.py`, `telemetry/setup.py`, `telemetry/google_cloud.py`), a scripted run with an in-memory exporter on 2026-12-07; timings from the lesson notebook.

## ADK-F23. An injection meets the controls

- **Lesson:** `topics/adk/securing-adk-agents.mdx`, after the threat-model table (replaces `adk-security-entry-points.svg`; `guardrail-layers-flow` stays as the recap of how managed layers combine).
- **Objective:** Given the KB-99 injection, the learner can say where each control in code stops the planted call.
- **Picture (flow kit, steps):** the naive agent and its leak; the guard; the routed workflow with kb_agent and accounts_agent; Model Armor on tool output; confirmation; the narrow service account.
- **Aha:** with routing in code the planted call fails because kb_agent has no such tool: not offered beats refused.
- **Misconception:** "The instruction or a screening service is the main defence."
- **Checkpoint:** `observe-tool-not-offered` (new).
- **Sources:** the lesson; google-adk 2.16.0 (`integrations/model_armor/_plugin.py`, `_config.py`, `flows/llm_flows/tools/_error_handler.py`), the lesson notebook's offline setup re-run on 2026-12-07 (routed, routed with the Model Armor plugin, password route). The scripted model that obeys ACTION: lines is illustrative.

## ADK-F24. The capstone's replacement flow

- **Lesson:** `topics/adk/capstone-helpdesk-agent.mdx`, "Reference solution", just above `replacement.py`, as a check after the learner's own attempt (it would give away the hints if placed before "Build it"); `adk-capstone-architecture.svg` stays in its reveal.
- **Objective:** Given the replacement brief, the learner can trace a request through triage, the code-built policy, the manager's pause and the retried ticket, and say why the policy is code.
- **Picture (flow kit, steps):** the Workflow with classify, route_request and front_desk; the replace_laptop dynamic node with lookups, decide(), user:asset_id, ask_manager, file_ticket and write_reply.
- **Aha:** u_9 asking for u_7's laptop is refused by decide() with the session's user id: no pause, no ticket, nothing remembered.
- **Misconception:** "The policy belongs in the agent's instruction."
- **Checkpoint:** `observe-code-decides-policy` (new).
- **Sources:** the lesson's brief and reference `helpdesk/replacement.py`; google-adk 2.16.0 (`workflow/_retry_config.py`, `events/request_input.py`, `tools/load_memory_tool.py`); the capstone notebook's checks R1 to R5 (run of 2026-12-07).
