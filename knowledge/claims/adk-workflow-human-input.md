---
id: claim/adk-workflow-human-input
type: claim
status: proposed
title: "An ADK workflow pauses on RequestInput and resumes from a matching function response, across processes when sessions are persistent"
scope: "ADK Python 2.16.0 google.adk.events.RequestInput with InMemorySessionService and SqliteSessionService, read and run on 2026-12-06"
sources:
  - "ADK documentation, \"Human input\", github.com/google/adk-docs/blob/main/docs/graphs/human-input.md (retrieved 2026-12-06: yielding RequestInput with a message and response_schema; resuming with a function response)"
  - "ADK documentation, \"Dynamic workflows\", github.com/google/adk-docs/blob/main/docs/graphs/dynamic.md (retrieved 2026-12-06: ctx.run_node, rerun_on_resume)"
  - "Google, adk-python 2.16.0, src/google/adk/sessions/sqlite_session_service.py (read 2026-12-06: needs aiosqlite only)"
  - "Run on google-adk 2.16.0 (2026-12-06): the pause surfaced as an adk_request_input function call listed in long_running_tool_ids; a second Python process with SqliteSessionService answered it with a FunctionResponse of the same id and name and the run finished; completed child nodes were replayed from the session, not run again; a node calling ctx.run_node without rerun_on_resume=True raised ValueError; a fresh InMemorySessionService had no record of the session; missing optional answer fields arrived as None"
touches:
  - adk/dynamic-workflows
  - objective:adk/dynamic-workflows#pause-for-input
  - objective:adk/dynamic-workflows#write-dynamic-workflow
  - item:adk/dynamic-workflows#rerun-on-resume
  - item:adk/dynamic-workflows#in-memory-pause
tags: [adk, workflows, human-in-the-loop]
terms: [RequestInput, adk_request_input, rerun_on_resume, SqliteSessionService]
related: [claim/adk-action-confirmation]
provenance:
  origin: authoring
  by: agent:claude
  model: claude-opus-5-5
  from: "planning/adk-development/topics/5.3-dynamic-workflows.md"
reviewed: 2026-12-06
review-by: 2027-03-06
---

**Claim.** In ADK Python 2.16.0 a workflow node that yields `RequestInput(message=..., response_schema=...)` pauses the run; the client sees an `adk_request_input` function call marked long-running. Sending a `FunctionResponse` with the same id and name resumes it. With a persistent session service (for example `SqliteSessionService`), the answer can come from a different process after a restart, and finished steps are replayed from the session rather than re-run. Dynamic nodes that call `ctx.run_node` must set `rerun_on_resume=True`.

**Limits.** With `InMemorySessionService` a restart loses the paused run. A new plain user message instead of the function response starts a fresh run.
