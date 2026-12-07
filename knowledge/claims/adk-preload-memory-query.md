---
id: claim/adk-preload-memory-query
type: claim
status: proposed
title: "preload_memory searches memory with the text of the current user message, so a run resumed by a function response recalls nothing"
scope: "ADK Python 2.16.0 PreloadMemoryTool inside a workflow agent node, read and run on 2026-12-07"
sources:
  - "Google, adk-python 2.16.0, src/google/adk/tools/preload_memory_tool.py (read 2026-12-07: the query is extract_text_from_content(tool_context.user_content); with no text the tool returns without searching; results are inserted as transient user content)"
  - "ADK documentation, \"Memory\", github.com/google/adk-docs/blob/main/docs/sessions/memory.md (retrieved 2026-12-07: preload_memory and load_memory)"
  - "Run on google-adk 2.16.0 with a scripted model and InMemoryMemoryService (2026-12-07): a reply agent node with preload_memory got no PAST_CONVERSATIONS block on the run resumed by the manager's RequestInput answer; with load_memory the agent's own query found the earlier conversation"
touches:
  - adk/capstone-helpdesk-agent
  - objective:adk/capstone-helpdesk-agent#defend-choices
  - item:adk/capstone-helpdesk-agent#preload-on-resume
tags: [adk, memory, workflows]
terms: [preload_memory, load_memory, user_content, RequestInput]
related: [claim/adk-memory-recall-tools, claim/adk-workflow-human-input]
provenance:
  origin: authoring
  by: agent:claude
  model: claude-opus-5-5
  from: "planning/adk-development/topics/C.1-capstone-helpdesk-agent.md"
reviewed: 2026-12-07
review-by: 2027-03-07
---

**Claim.** In ADK Python 2.16.0 `preload_memory` builds its memory query from the text parts of the invocation's user content and does nothing if there is no text. When a paused workflow resumes, that content is the function response that answered the pause (for example a manager's approval), so an agent with `preload_memory` running after the resume recalls nothing. `load_memory` lets the model choose the query and works on any run.

**Limits.** Observed with `InMemoryMemoryService`; Memory Bank receives the same empty query, so the behaviour follows from the tool, not the backend.
