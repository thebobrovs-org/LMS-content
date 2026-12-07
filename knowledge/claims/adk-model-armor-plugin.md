---
id: claim/adk-model-armor-plugin
type: claim
status: proposed
title: "ADK 2.16.0's ModelArmorPlugin screens tool output when tool_output_template_name is set, which its documentation page still says it skips"
scope: "google-adk 2.16.0 (Python), google.adk.integrations.model_armor, read and run with a stand-in client on 2026-12-07. The ADK integration page retrieved the same day describes an earlier version"
sources:
  - "Google, Agent Development Kit, integrations/model_armor/_config.py and _plugin.py in google-adk 2.16.0 (read 2026-12-07 in the installed package, github.com/google/adk-python/tree/main/src/google/adk/integrations/model_armor: ModelArmorConfig fields prompt_template_name, response_template_name, tool_output_template_name, input_blocked_message, output_blocked_message, tool_output_blocked_message, block_on_screening_failure (default True), deidentify_sensitive_data (default False); at least one template required, all in one location; tool results screened in after_tool_callback, in overlapping chunks of 65,536 characters (4,096 overlap) when longer, and replaced whole on a match in any chunk by {'error': 'Tool output was blocked by Model Armor.'}; input screening takes the latest non-transient user content)"
  - "Google, Agent Development Kit, tools/preload_memory_tool.py in google-adk 2.16.0 (read 2026-12-07: recalled memories are inserted as transient user content)"
  - "ADK documentation, \"Model Armor plugin\", adk.dev/integrations/model-armor/ (retrieved 2026-12-07: install with google-adk[gcp]; prompt_template_name and response_template_name; block_on_screening_failure blocks by default; \"Tool results reach the request as a function_response part, which the plugin skips\")"
  - "Observed 2026-12-07 with google-adk 2.16.0: with tool_output_template_name set and a stand-in client that reports a match, a search_kb result was replaced by the blocked-tool-output error and the model answered from it"
touches:
  - adk/securing-adk-agents
  - objective:adk/securing-adk-agents#apply-controls
  - step:adk/securing-adk-agents:model-armor-plugin
  - item:adk/securing-adk-agents#armor-scope
tags: [agents, security, adk, model-armor]
terms: [model armor, prompt injection]
related: [claim/model-armor-gateway-integration, concept/layered-agent-guardrails]
provenance:
  origin: authoring
  by: agent:claude
  from: "planning/adk-development/topics/7.3-securing-adk-agents.md"
reviewed: 2026-12-07
review-by: 2027-03-07
---

**Claim.** In ADK 2.16.0, `ModelArmorPlugin` screens the latest user message (`prompt_template_name`), the model's reply (`response_template_name`) and each tool result (`tool_output_template_name`), each only when its template is set. Long tool results are screened in overlapping 65,536-character chunks; a match in any chunk replaces the whole result with `{'error': 'Tool output was blocked by Model Armor.'}` (configurable). If screening itself fails, content is blocked unless `block_on_screening_failure=False`. The plugin needs the `gcp` extra.

**Claim.** The ADK integration page retrieved on 2026-12-07 still says the plugin skips tool results; that describes an earlier version. Recalled memory inserted by `PreloadMemoryTool` is transient content, which input screening skips.

**Limits.** Run only against a stand-in client; the real Model Armor service, its filters and its latency were not exercised. Whether a given injection is caught depends on the template's filters and confidence levels.
