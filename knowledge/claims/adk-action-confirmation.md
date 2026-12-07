---
id: claim/adk-action-confirmation
type: claim
status: proposed
title: "ADK action confirmation ends the run on a pending call and resumes when a matching function response arrives"
scope: "ADK Python tool confirmation (FunctionTool require_confirmation, ToolContext.request_confirmation) and LongRunningFunctionTool, as documented on 2026-12-06 and observed in google-adk 2.16.0"
sources:
  - "ADK documentation, \"Get action confirmation for ADK Tools\", github.com/google/adk-docs/blob/main/docs/tools-custom/confirmation.md (retrieved 2026-12-06: boolean and function require_confirmation, request_confirmation with hint and payload, the adk_request_confirmation function response over /run and /run_sse, known limitations)"
  - "ADK documentation, \"Function tools\", github.com/google/adk-docs/blob/main/docs/tools-custom/function-tools.md (retrieved 2026-12-06: section \"Long running function tools\")"
  - "google-adk 2.16.0 source, src/google/adk/tools/_confirmation_utils.py (apply_confirmation_gate), flows/llm_flows/tools/_caller.py (before-tool callbacks run before the gate), tools/long_running_tool.py, read 2026-12-06"
touches:
  - adk/human-confirmation
  - objective:adk/human-confirmation#require-confirmation
  - objective:adk/human-confirmation#long-running-tool
  - objective:adk/human-confirmation#resume-safely
  - item:adk/human-confirmation#how-to-answer-confirmation
  - item:adk/human-confirmation#approval-lost-after-deploy
  - item:adk/human-confirmation#guard-on-resume
  - item:adk/human-confirmation#what-must-persist
  - step:adk/human-confirmation:require-confirmation-on-tool
  - step:adk/human-confirmation:approve-or-deny
  - step:adk/human-confirmation:resume-after-restart
  - sim:approval-gate-explorer
  - adk/securing-adk-agents
  - step:adk/securing-adk-agents:require-confirmation
tags: [adk, tools, human-in-the-loop]
terms: [require_confirmation, adk_request_confirmation, LongRunningFunctionTool, tool confirmation, human in the loop, long_running_tool_ids]
related: [claim/adk-callback-short-circuit, claim/adk-workflow-human-input]
provenance:
  origin: authoring
  by: agent:claude
  model: claude-opus-5-5
  from: "planning/adk-development/topics/4.3-human-confirmation.md"
reviewed: 2026-12-06
review-by: 2027-03-06
---

**Claim.** A tool wrapped as `FunctionTool(fn, require_confirmation=True)` (or a predicate that returns `True`) is not run when the model calls it. ADK yields an `adk_request_confirmation` function call, listed in the event's `long_running_tool_ids`, plus a function response for the original call (`{'error': 'This tool call requires confirmation, please approve or reject.'}`), and the run ends. A later message in the same session with a `FunctionResponse` named `adk_request_confirmation`, carrying that call's id and `{"confirmed": true}`, runs the original call; `false` yields `{'error': 'This tool call is rejected.'}`.

**Observed.** In google-adk 2.16.0: plugin and agent `before_tool_callback`s run before the confirmation gate, on the first call and again on the resumed call, so a guard that fails at approval time still blocks the tool. An answer whose id matched no call in the session raised `ValueError: Function call not found for function response ids`. An answer named `adk_request_confirmation` but carrying the original `reset_password` call's id raised nothing: the tool did not run, the model was called again, and the request stayed pending (a later answer with the request's id still ran the tool), because `Runner._resolve_invocation_id_from_fr` matches the id against any function call in the session. The pause survived a simulated restart with `SqliteSessionService` and with `DatabaseSessionService` on SQLite; with a fresh `InMemorySessionService` the answer raised `SessionNotFoundError`. Re-run on 2026-12-07 with `DatabaseSessionService(db_url="sqlite+aiosqlite:///...")` in two separate processes (request in the first, `confirmed: true` answer in the second): the tool ran and the model answered, so on 2.16.0 the docs' "not supported" does not hold for `DatabaseSessionService` on SQLite. A `LongRunningFunctionTool` that returned a pending dict produced a function response the model answered; one that returned `None` ended the run on the call; a later `FunctionResponse` with the call's id and name continued the run.

**Limits.** The confirmation docs (read 2026-12-06) still list `DatabaseSessionService` and `VertexAiSessionService` as unsupported; `VertexAiSessionService` needs Google Cloud and was not tested. Apps with a `ResumabilityConfig` resume confirmations differently (the docs require the invocation id); not covered here.
