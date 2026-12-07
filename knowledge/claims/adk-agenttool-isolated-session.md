---
id: claim/adk-agenttool-isolated-session
type: claim
status: proposed
title: "An ADK AgentTool runs its agent in a separate in-memory session that sees only the request text and a copy of state"
scope: "ADK Python 2.16.0 google.adk.tools.agent_tool.AgentTool, read and run on 2026-12-06"
sources:
  - "Google, adk-python 2.16.0, src/google/adk/tools/agent_tool.py (read 2026-12-06: run_async builds a nested Runner over a new InMemorySessionService, creates a session with a copy of the caller's state, sends only the request argument as the user message, copies state deltas back to the caller and returns the last text, validated against output_schema when set; the class docstring points Python users to a single_turn sub-agent instead)"
  - "ADK documentation, \"Function tools\", section \"Agent-as-a-Tool\", github.com/google/adk-docs/blob/main/docs/tools-custom/function-tools.md (retrieved 2026-12-06: the answer returns to the caller, which keeps control)"
  - "Run on google-adk 2.16.0 with a scripted model (2026-12-06): the wrapped agent's own events did not appear in the parent's event stream; only the tool call and its result did"
touches:
  - adk/sub-agents-and-agent-tools
  - objective:adk/sub-agents-and-agent-tools#scope-child-context
  - item:adk/sub-agents-and-agent-tools#what-children-see
  - item:adk/sub-agents-and-agent-tools#summary-to-post-process
tags: [adk, multi-agent]
terms: [AgentTool, InMemorySessionService, request]
related: [concept/subagent-vs-agenttool, claim/adk-agent-modes]
provenance:
  origin: authoring
  by: agent:claude
  model: claude-opus-5-5
  from: "planning/adk-development/topics/5.1-sub-agents-and-agent-tools.md"
reviewed: 2026-12-06
review-by: 2027-03-06
---

**Claim.** In ADK Python 2.16.0, calling an `AgentTool` runs the wrapped agent in a nested Runner on a fresh `InMemorySessionService`. The child gets a copy of the caller's state and the `request` text as its only message, not the conversation history. State changes it makes are copied back, and its last text (validated against `output_schema` if set) becomes the tool result. Its intermediate events do not appear in the caller's stream.

**Limits.** This is the 2.16.0 implementation, not a documented contract. The source itself suggests a `single_turn` sub-agent instead, whose events do appear in the parent's stream.
