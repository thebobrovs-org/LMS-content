---
id: claim/adk-output-schema-with-tools
type: claim
status: proposed
title: "ADK Python allows output_schema and tools on one agent, natively or through set_model_response"
scope: "ADK Python LlmAgent as documented on 2026-12-06 and implemented in google-adk 2.16.0; Java, Kotlin and older Python versions differ"
sources:
  - "ADK documentation, \"LLM agents\", note \"Using output_schema with tools\", github.com/google/adk-docs/blob/main/docs/agents/llm-agents.md (retrieved 2026-12-06: tools stay available and the schema applies to the final response; models that accept both get them directly; otherwise ADK adds a set_model_response tool, which may be less reliable; output_key stores the parsed value)"
  - "google-adk 2.16.0, src/google/adk/models/_capabilities.py, gemini_output_schema_and_tools (read 2026-12-06: true only for Gemini models on the Vertex AI (Google Cloud) backend)"
  - "google-adk 2.16.0, src/google/adk/models/lite_llm.py, LiteLlm capability resolution (read 2026-12-06: output_schema_and_tools is true for providers that support response schemas, such as OpenAI; Claude routes are excluded)"
touches:
  - adk/models-and-instructions
  - objective:adk/models-and-instructions#structured-output
  - item:adk/models-and-instructions#schema-with-tools
  - item:adk/models-and-instructions#output-schema-and-output-key
tags: [adk, structured-output, tools]
terms: [output_schema, set_model_response, output_key]
provenance:
  origin: authoring
  by: agent:claude
  model: claude-opus-5-5
  from: "planning/adk-development/topics/1.3-models-and-instructions.md"
reviewed: 2026-12-06
review-by: 2027-03-06
---

**Claim.** In ADK Python, an `LlmAgent` may set both `output_schema` and `tools`: the tools stay available during the turn and the schema applies to the final response. Gemini models on Google Cloud, and `LiteLlm` models whose provider supports response schemas (OpenAI, for example), receive the tools and the response schema in one request. Other models, including Gemini through the Gemini API with an API key and Claude, get an added `set_model_response` tool, and ADK instructs the model to return its final answer through it. With `output_key` set, ADK stores the parsed value (a dict for a Pydantic model), not the response text.

**Limits.** The docs warn the `set_model_response` route may not work reliably and suggest a separate formatting agent where it matters. Older ADK versions disabled tools when `output_schema` was set, so tutorials that say the two cannot be combined describe that older behaviour.
