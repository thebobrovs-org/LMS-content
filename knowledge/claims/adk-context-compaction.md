---
id: claim/adk-context-compaction
type: claim
status: proposed
title: "ADK context compaction replaces old events in the model request with a summary and keeps them in the session"
scope: "google-adk 2.16.0 Python, EventsCompactionConfig on an App, observed with a scripted model and estimated token counts"
sources:
  - "ADK documentation, \"Compress agent context for performance\", github.com/google/adk-docs/blob/main/docs/context/compaction.md (retrieved 2026-12-06: EventsCompactionConfig on the App, sliding window and token threshold, token threshold priority, LlmEventSummarizer)"
  - "adk-python 2.16.0, src/google/adk/apps/_configs.py (compaction_interval with overlap_size and token_threshold with event_retention_size must be set in pairs)"
touches:
  - adk/context-compaction-and-caching
  - objective:adk/context-compaction-and-caching#measure-context
  - objective:adk/context-compaction-and-caching#configure-compaction
  - item:adk/context-compaction-and-caching#compaction-triggers
  - item:adk/context-compaction-and-caching#compaction-vs-caching
  - item:adk/context-compaction-and-caching#two-hundred-turns
tags: [adk, context, compaction]
terms: [context compaction]
provenance:
  origin: authoring
  by: agent:claude
  model: claude-opus-5-5
  from: "planning/adk-development/topics/3.4-context-compaction-and-caching.md"
reviewed: 2026-12-06
review-by: 2027-03-06
---

**Claim.** With `EventsCompactionConfig` on the App, ADK summarises older events with a model (by default the agent's own) either every N invocations (`compaction_interval`, `overlap_size`) or when the prompt passes a token count (`token_threshold`, `event_retention_size`). The summary replaces those events in later model requests; the original events and session state stay in the session.

**Observed.** In google-adk 2.16.0 over a 30-turn session with a scripted model: without compaction the estimated prompt grew from 555 to 2,946 tokens; a sliding window of 5 with overlap 1 dropped it after turns 5, 10, 15, 20 and 25 and kept it at or below 1,120; a 1,500-token threshold with 4 retained events dropped it after turns 12 and 22 (the drop shows in turns 13 and 23). The session grew from 120 to 126 events (the compaction events are appended), and state was unchanged.

**Limits.** The token threshold is checked against the latest reported prompt count, so compaction takes effect on the turn after the one that crossed it. Token counts here were estimates from a scripted model, not Gemini counts.
