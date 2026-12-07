---
id: claim/adk-builtin-tool-limitations
type: claim
status: proposed
title: "ADK sends built-in and function tools together; Gemini models before 3 reject the mix, and bypass_multi_tools_limit keeps search grounding"
scope: "google-adk 2.16.0 with Gemini models through the Gemini API, as documented and run on 2026-12-06; the model-side rule is a Gemini API behaviour that changes by model version"
sources:
  - "ADK documentation, \"Limitations for ADK tools\", github.com/google/adk-docs/blob/main/docs/tools/limitations.md (retrieved 2026-12-06: code execution and Google Search used alone in an agent; AgentTool workaround; bypass_multi_tools_limit=True on a constructed GoogleSearchTool or VertexAiSearchTool)"
  - "Gemini API documentation, \"Combine built-in tools and function calling\", ai.google.dev/gemini-api/docs/tool-combination (retrieved 2026-12-06: supported for Gemini 3 and Gemini 4 models, in preview)"
  - "google-adk 2.16.0, src/google/adk/tools/google_search_tool.py, src/google/adk/agents/llm_agent.py, src/google/adk/utils/model_name_utils.py (read 2026-12-06: ValueError for model names not starting with gemini-; the google_search_agent substitution only when the flag is set and the agent has other tools; propagate_grounding_metadata; the 400 error comment for Gemini before 3; aliases such as gemini-flash-latest carry no version)"
  - "google-adk 2.16.0, run with a recording model in notebooks/adk-02-tools.ipynb part 2 (2026-12-06: the request tools for each arrangement; grounding metadata reaching the parent's final response only with the bypass flag)"
touches:
  - adk/built-in-and-openapi-tools
  - objective:adk/built-in-and-openapi-tools#work-around-limits
  - objective:adk/built-in-and-openapi-tools#add-builtin-tools
  - item:adk/built-in-and-openapi-tools#which-limit
  - item:adk/built-in-and-openapi-tools#bypass-flag
  - step:adk/built-in-and-openapi-tools:mix-limit
tags: [adk, tools, google-search, grounding]
terms: [built-in tool, google_search, bypass_multi_tools_limit, grounding metadata]
provenance:
  origin: authoring
  by: agent:claude
  model: claude-opus-5-5
  from: "planning/adk-development/topics/2.2-built-in-and-openapi-tools.md"
reviewed: 2026-12-06
review-by: 2027-03-06
---

**Claim.** ADK 2.16.0 adds `google_search` to a request next to function declarations without complaint; whether the call succeeds is the model's decision. Gemini models before version 3 reject the mix with `400 INVALID_ARGUMENT`, and Gemini 3 and 4 accept it as a preview feature. Two workarounds keep the parent's request free of built-in tools: an `AgentTool` around a search-only agent, which by default drops the inner agent's grounding metadata (`AgentTool(agent=..., propagate_grounding_metadata=True)` copies it onto the parent's response), and `GoogleSearchTool(bypass_multi_tools_limit=True)`, which ADK replaces with a `google_search_agent` function tool and whose grounding metadata it copies onto the parent's final response.

**Limits.** Built-in search and code execution need a model name starting with `gemini-`; ADK raises `ValueError` otherwise. `BuiltInCodeExecutor` has no bypass flag. The model-side rule may change with new model versions, so check the Gemini API page before relying on a mix.
