---
id: claim/adk-memory-recall-tools
type: claim
status: proposed
title: "ADK load_memory searches when the model asks; preload_memory searches before every model request"
scope: "google-adk 2.16.0 Python with InMemoryMemoryService and a scripted model; VertexAiMemoryBankService from source and documentation, retrieved 2026-12-06"
sources:
  - "ADK documentation, \"Memory\", github.com/google/adk-docs/blob/main/docs/sessions/memory.md (retrieved 2026-12-06: add_session_to_memory, search_memory, InMemoryMemoryService keyword matching, the preload_memory and load_memory tools, Memory Bank prerequisites)"
  - "adk-python 2.16.0, src/google/adk/tools/preload_memory_tool.py (searches with the user message on every model request, inserts a PAST_CONVERSATIONS block as transient content)"
  - "adk-python 2.16.0, src/google/adk/memory/base_memory_service.py and vertex_ai_memory_bank_service.py (delete_memory raises NotImplementedError unless overridden; Memory Bank requires agent_engine_id and the gcp extra)"
touches:
  - adk/memory-services
  - objective:adk/memory-services#add-to-memory
  - objective:adk/memory-services#choose-recall-mode
  - objective:adk/memory-services#scope-memory
  - item:adk/memory-services#preload-vs-load
  - item:adk/memory-services#memory-is-user-data
  - item:adk/memory-services#every-turn-fact
  - item:adk/memory-services#occasional-fact
  - item:adk/memory-services#reset-code-in-memory
tags: [adk, memory]
terms: [memory service, memory bank]
provenance:
  origin: authoring
  by: agent:claude
  model: claude-opus-5-5
  from: "planning/adk-development/topics/3.2-memory-services.md"
reviewed: 2026-12-06
review-by: 2027-03-06
---

**Claim.** A memory service holds text from past sessions per app and user. Nothing reaches it until code calls `add_session_to_memory` (or `add_events_to_memory`). The `load_memory` tool searches only when the model decides to call it, at the cost of an extra model call; `preload_memory` searches with the user's message before every model request and puts the results in that request only, not in the session.

**Observed.** In google-adk 2.16.0 with `InMemoryMemoryService` (word matching, scoped to app and user) and a scripted model: for a question answered from memory, `load_memory` took two model calls and one search; `preload_memory` took one model call and one search. For a question unrelated to memory, `load_memory` made no search while `preload_memory` searched on each of its two model requests. `InMemoryMemoryService.delete_memory` removed a stored secret from later searches.

**Limits.** `VertexAiMemoryBankService` (Google Cloud, an Agent Runtime instance) was checked in source and documentation only; it extracts memories with a model rather than storing raw text, and in 2.16.0 it does not implement `delete_memory`.
