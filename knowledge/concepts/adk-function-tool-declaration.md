---
id: concept/adk-function-tool-declaration
type: concept
status: proposed
title: "An ADK function tool is only its declaration to the model: name, docstring and typed parameters"
scope: "ADK Python FunctionTool as implemented in google-adk 2.16.0 and documented on 2026-12-06; other ADK languages build declarations differently"
sources:
  - "ADK documentation, \"Function tools\", github.com/google/adk-docs/blob/main/docs/tools-custom/function-tools.md (retrieved 2026-12-06: the function name, docstring and parameters form the tool's description; a parameter without a default is required; return a dict, otherwise ADK wraps the value; ToolContext is injected)"
  - "google-adk 2.16.0, src/google/adk/tools/function_tool.py and src/google/adk/tools/_automatic_function_calling_util.py (read 2026-12-06: the declaration uses parameters_json_schema; ToolContext detected by annotation or the name tool_context and left out; a response_json_schema built from the return type is kept only for the Vertex AI variant (GOOGLE_GENAI_USE_ENTERPRISE) and cleared for the Gemini API; missing mandatory arguments are returned to the model as an error result; a non-dict return becomes {\"result\": value})"
  - "google-adk 2.16.0, run with a scripted model in notebooks/adk-02-tools.ipynb part 1 (2026-12-06: the printed declarations of lookup_ticket and create_ticket, the whole docstring as one description, the required list)"
touches:
  - adk/function-tools
  - objective:adk/function-tools#design-tool-schema
  - objective:adk/function-tools#use-tool-context
  - item:adk/function-tools#what-model-sees
  - item:adk/function-tools#fix-wrong-arguments
  - item:adk/function-tools#optional-without-default
  - step:adk/function-tools:print-declaration
tags: [adk, tools, function-calling]
terms: [function tool, tool context, declaration, docstring]
related: [concept/function-calling]
provenance:
  origin: authoring
  by: agent:claude
  model: claude-opus-5-5
  from: "planning/adk-development/topics/2.1-function-tools.md"
reviewed: 2026-12-06
review-by: 2027-03-06
---

**Concept.** The model never reads a function tool's code. On every call ADK sends a declaration built from the function: its name, its whole docstring as one description (ADK 2.16.0 does not split out per-parameter descriptions; the `Args:` section reaches the model as part of that text), and a JSON schema of its parameters from the type hints, with a parameter marked required when it has no default. A `ToolContext` parameter is always left out. The return type is left out with the Gemini API; on Vertex AI (`GOOGLE_GENAI_USE_ENTERPRISE`) ADK adds a response schema built from it. Most "the agent won't call my tool" or "it passed nonsense" bugs are therefore declaration bugs, fixed by better names, docstrings, `Literal` types and defaults rather than by instruction text.

**Worked example.** `create_ticket(summary: str, category: Literal["hardware", "software", "network", "access"], urgency: Literal["low", "normal", "high"] = "normal", tool_context: ToolContext = None) -> dict` declares `summary` and `category` as required, `category` and `urgency` as enums, `urgency` with a default, and no `tool_context`. The reporter comes from `tool_context.user_id`, which the model cannot set.

**Canonical terms.** function tool, tool context, function declaration.
