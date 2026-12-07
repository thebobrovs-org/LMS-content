---
id: claim/adk-callback-short-circuit
type: claim
status: proposed
title: "An ADK before-callback that returns a value skips its step and stands in for it"
scope: "ADK Python agent, model and tool callbacks as documented on 2026-12-06, observed in google-adk 2.16.0 with a scripted model"
sources:
  - "ADK documentation, \"Callbacks\", github.com/google/adk-docs/blob/main/docs/callbacks/index.md (retrieved 2026-12-06: section \"The Callback Mechanism: Interception and Control\", return None versus a specific object for each of the six callbacks; after_agent_callback appends)"
  - "ADK documentation, \"Types of callbacks\", github.com/google/adk-docs/blob/main/docs/callbacks/types-of-callbacks.md (retrieved 2026-12-06: required parameter names; agent callbacks on BaseAgent, model and tool callbacks on LlmAgent; before_agent_callback content skips after_agent_callback; Python: only None lets the tool run; non-dict tool results are wrapped after the callback)"
  - "google-adk 2.16.0 source, src/google/adk/flows/llm_flows/tools/_caller.py (_execute_single_prepared_call: plugin then agent before_tool callbacks with _stop_on_non_none) and flows/llm_flows/core/_finalizer.py and agents/base_agent.py (model and agent callbacks with _stop_on_truthy), read 2026-12-06"
touches:
  - adk/callbacks
  - objective:adk/callbacks#short-circuit
  - objective:adk/callbacks#pick-callback
  - item:adk/callbacks#return-none-or-value
  - item:adk/callbacks#empty-dict-skips-tool
  - item:adk/callbacks#maintenance-skip
  - item:adk/callbacks#predict-callback-order
  - step:adk/callbacks:before-tool-guard
  - step:adk/callbacks:before-agent-skip
  - step:adk/callbacks:order-check
tags: [adk, callbacks, guardrails]
terms: [before_tool_callback, before_model_callback, before_agent_callback, after_agent_callback, short-circuit, callback]
related: [concept/adk-llmagent]
provenance:
  origin: authoring
  by: agent:claude
  model: claude-opus-5-5
  from: "planning/adk-development/topics/4.1-callbacks.md"
reviewed: 2026-12-06
review-by: 2027-03-06
---

**Claim.** Returning `None` from an ADK callback lets the step proceed. Returning a value from a before-callback skips the step it guards: `Content` from `before_agent_callback` becomes the agent's answer and ends the invocation, an `LlmResponse` from `before_model_callback` stands in for the model's reply, and a `dict` from `before_tool_callback` becomes the tool's result. After-callbacks replace the model reply or tool result, except `after_agent_callback`, whose `Content` is added as an extra event.

**Observed.** In google-adk 2.16.0, a one-tool turn fires the callbacks in this order: before_agent, before_model, after_model, (function call event), before_tool, after_tool, (function response event), before_model, after_model, (final text event), after_agent. A `before_tool_callback` returning `{}` skipped the tool and the model received `{}`. A `before_agent_callback` returning `Content` left two events in the session and `after_agent_callback` did not run. Editing `llm_request.contents` in a `before_model_callback` changed what the model received but not the session's stored events.

**Limits.** Tool callback lists stop at the first non-`None` value; agent and model callback lists stop at the first truthy value (the docs, read 2026-12-06, describe all six as truthy, which the 2.16.0 source contradicts for tool callbacks). Plugins run before these callbacks ([claim/adk-plugin-precedence](adk-plugin-precedence.md)).
