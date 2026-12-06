---
id: claim/adk-state-delta-commit
type: claim
status: proposed
title: "ADK commits a state change when the Runner processes the event that carries it"
scope: "The ADK runtime event loop as documented on 2026-12-06 (all languages), observed in google-adk 2.16.0 Python with an in-memory session service"
sources:
  - "ADK documentation, \"Runtime event loop\", github.com/google/adk-docs/blob/main/docs/runtime/event-loop.md (retrieved 2026-12-06: sections \"Runner's role\", \"Execution logic's role\", \"State updates and commitment timing\", \"Dirty reads of session state\", \"Streaming vs. non-streaming output\")"
  - "ADK documentation, \"Events\", github.com/google/adk-docs/blob/main/docs/events/index.md (retrieved 2026-12-06: actions.state_delta; the conditions under which is_final_response() is true)"
touches:
  - adk/runner-and-events
  - objective:adk/runner-and-events#explain-state-delta
  - item:adk/runner-and-events#who-commits-state
  - item:adk/runner-and-events#delta-on-which-event
  - item:adk/runner-and-events#lost-state-change
  - item:adk/runner-and-events#partial-events-delta
tags: [adk, runtime, state]
terms: [state_delta, Runner, event loop, dirty read, partial event]
provenance:
  origin: authoring
  by: agent:claude
  model: claude-opus-5-5
  from: "planning/adk-development/topics/1.2-runner-and-events.md"
reviewed: 2026-12-06
review-by: 2027-03-06
---

**Claim.** When a tool, callback or agent changes session state, the change is recorded in the invocation's context and carried by the next event the logic yields, as `actions.state_delta`. The logic pauses at the yield; the Runner appends the event through the session service, which applies the delta, and only then does the logic resume. A change is guaranteed persisted only after that event is processed.

**Observed.** In google-adk 2.16.0, a function tool that sets `tool_context.state["last_ticket"]` produces the delta on the function response event of that tool call; the session afterwards holds the value, and its history holds four events for a one-tool turn (the user message, the function call, the function response, the final text).

**Limits.** Code later in the same invocation can read an uncommitted value (a dirty read), but the value is lost if the invocation fails before the event is processed. For streamed model output, the Runner forwards partial events immediately but commits actions only from the final non-partial event.
