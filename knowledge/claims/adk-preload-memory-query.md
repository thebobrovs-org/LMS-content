---
id: claim/adk-preload-memory-query
type: claim
status: proposed
title: "preload_memory searches memory with the text of the invocation's user content, which for an agent run as a workflow node is its node input"
scope: "ADK Python 2.16.0 PreloadMemoryTool inside a workflow agent node, read and run on 2026-12-07"
sources:
  - "Google, adk-python 2.16.0, src/google/adk/tools/preload_memory_tool.py (read 2026-12-07: the query is extract_text_from_content(tool_context.user_content); with no text the tool returns without searching; results are inserted as transient user content)"
  - "Google, adk-python 2.16.0, src/google/adk/workflow/_llm_agent_wrapper.py (read 2026-12-07: for task and single_turn agent nodes given a node input, the invocation's user_content is set to to_user_content(node_input))"
  - "Google, adk-python 2.16.0, src/google/adk/memory/in_memory_memory_service.py (read 2026-12-07: memories are matched on the words they share with the query)"
  - "ADK documentation, \"Memory\", github.com/google/adk-docs/blob/main/docs/sessions/memory.md (retrieved 2026-12-07: preload_memory and load_memory)"
  - "Run on google-adk 2.16.0 with a scripted model and a logging InMemoryMemoryService (2026-12-07): write_reply, run with ctx.run_node(write_reply, facts) and given preload_memory, searched with the facts string on the first run and after a RequestInput resume. The repair facts shared the words it and the with the stored preference and found 2 memories; the replacement facts, after the manager's approval, shared none and found 0. With load_memory the agent's own query found the earlier conversation on both paths"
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

**Claim.** In ADK Python 2.16.0 `preload_memory` builds its memory query from the text parts of the invocation's user content and does nothing if there is no text. When a workflow runs an agent in single-turn or task mode with a node input (for example `ctx.run_node(agent, node_input)`), that user content is the node input, on the first run and on a run resumed after a pause alike. So the query is whatever the node receives (for example a string of outcome facts), not anything about what the agent should recall, and whether a memory comes back depends on how well that input happens to match it. `load_memory` lets the model choose the query.

**Limits.** Observed with `InMemoryMemoryService`, which matches on shared words; a semantic backend such as Memory Bank receives the same query and may rank differently, so the recall results, unlike the query, depend on the backend.
