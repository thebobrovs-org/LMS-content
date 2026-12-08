---
id: claim/adk-include-contents-output-key
type: claim
status: proposed
title: "ADK include_contents='none' sends an LlmAgent no prior history, and output_key saves its final response to session state"
scope: "ADK LlmAgent configuration, as documented on 2026-12-08"
sources:
  - "ADK documentation, \"LLM agents\", https://adk.dev/agents/llm-agents/ (retrieved 2026-12-08: include_contents default sends relevant history, none sends no prior contents; output_key saves the final response to the session state under that key)"
touches:
  - agentic-ai/adk-agents-and-tools
  - item:agentic-ai/adk-agents-and-tools#include-contents-none
  - item:agentic-ai/adk-agents-and-tools#context-flood-fix
tags: [adk, multi-agent]
terms: [include_contents, output_key]
provenance:
  origin: authoring
  by: agent:claude
  model: claude-opus-5-5
  from: "exam coverage review of the GCP Agentic Architect path"
reviewed: 2026-12-08
review-by: 2027-03-08
---

**Claim.** `include_contents='none'` makes an `LlmAgent` work from its instruction and the current turn's input only. `output_key` writes its final response (or the parsed `output_schema` value in Python) into session state under that key.

**Limits.** Graph workflow nodes have their own defaults (see the ADK path's graph-workflows lesson).
