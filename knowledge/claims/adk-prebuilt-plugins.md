---
id: claim/adk-prebuilt-plugins
type: claim
status: proposed
title: "Prebuilt plugins that ship with google-adk 2.16.0"
scope: "Plugin classes in the google-adk 2.16.0 Python package and the ADK plugins page as read on 2026-12-06"
sources:
  - "ADK documentation, \"Plugins\", github.com/google/adk-docs/blob/main/docs/plugins/index.md (retrieved 2026-12-06: section \"Prebuilt Plugins\")"
  - "google-adk 2.16.0 source, src/google/adk/plugins/__init__.py (__all__), plugins/logging_plugin.py, plugins/debug_logging_plugin.py (output_path default adk_debug.yaml), plugins/reflect_retry_tool_plugin.py, plugins/context_filter_plugin.py, plugins/global_instruction_plugin.py, plugins/save_files_as_artifacts_plugin.py, integrations/model_armor/_plugin.py, read 2026-12-06"
touches:
  - adk/plugins-and-apps
  - objective:adk/plugins-and-apps#plugin-or-callback
  - step:adk/plugins-and-apps:prebuilt-logging
  - step:adk/plugins-and-apps:cli-plugins
tags: [adk, plugins]
terms: [LoggingPlugin, DebugLoggingPlugin, ReflectAndRetryToolPlugin, ContextFilterPlugin, GlobalInstructionPlugin, SaveFilesAsArtifactsPlugin, ModelArmorPlugin, BigQueryAgentAnalyticsPlugin]
related: [claim/adk-plugin-precedence]
provenance:
  origin: authoring
  by: agent:claude
  model: claude-opus-5-5
  from: "planning/adk-development/topics/4.2-plugins-and-apps.md"
reviewed: 2026-12-06
review-by: 2027-03-06
---

**Claim.** google-adk 2.16.0 ships these plugins, importable from `google.adk.plugins` unless noted: `LoggingPlugin` (also `google.adk.plugins.logging_plugin`), `DebugLoggingPlugin` (writes `adk_debug.yaml` by default), `ReflectAndRetryToolPlugin` (gives the model a tool's error to correct its call, up to `max_retries`), `ReflectAndRetryModelPlugin`, `ContextFilterPlugin`, `GlobalInstructionPlugin`, `SaveFilesAsArtifactsPlugin`, `AutoTracingPlugin`, `ToolCallIntegrityPlugin`, `BigQueryAgentAnalyticsPlugin`, and `ModelArmorPlugin` with `ModelArmorConfig` from `google.adk.integrations.model_armor`.

**Observed.** `LoggingPlugin` printed user message, invocation, agent, model request and response, tool and event entries for a one-tool turn, including the user's message text verbatim in its `USER MESSAGE RECEIVED` entry; its model request entry listed the system instruction and tools.

**Limits.** `ModelArmorPlugin` and `BigQueryAgentAnalyticsPlugin` need a Google Cloud project and were checked in source only. The list changes between releases; re-check on a version bump.
