---
id: claim/adk-toolset-context-filter
type: claim
status: proposed
title: "An ADK toolset chooses the tools it exposes from the current context, once per invocation"
scope: "ADK Python 2.16.0 BaseToolset, read on 2026-12-08"
sources:
  - "Google, adk-python 2.16.0, src/google/adk/tools/base_toolset.py, https://github.com/google/adk-python/blob/main/src/google/adk/tools/base_toolset.py (read 2026-12-08: get_tools(readonly_context) returns tools based on the provided context; tool_filter accepts a ToolPredicate of the tool and context, or a list of names; tools listed once per invocation and reused unless disable_invocation_cache)"
touches:
  - agentic-ai/context-engineering
  - item:agentic-ai/context-engineering#tool-retrieval
tags: [adk, tools, context]
terms: [tool_filter, get_tools]
provenance:
  origin: authoring
  by: agent:claude
  model: claude-opus-5-5
  from: "exam coverage review of the GCP Agentic Architect path"
reviewed: 2026-12-08
review-by: 2027-03-08
---

**Claim.** `BaseToolset.get_tools(readonly_context)` decides which tools to expose from the current context, and `tool_filter` can be a predicate over each tool and that context. Tools are listed once per invocation, so a retrieval-based toolset can pick a different subset per request.

**Limits.** Per-request tool retrieval is a design built on this hook, not a named ADK feature.
