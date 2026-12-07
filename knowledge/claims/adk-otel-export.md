---
id: claim/adk-otel-export
type: claim
status: proposed
title: "ADK 2.16.0 traces a run as invoke_workflow, invoke_agent, generate_content and execute_tool spans, and a model span stays open while its tools run"
scope: "google-adk 2.16.0 (Python) with its default telemetry schema, observed with OpenTelemetry in-memory exporters on 2026-12-06. Span names and nesting follow the OpenTelemetry GenAI conventions, which are still evolving"
sources:
  - "ADK documentation, \"Agent activity traces\", github.com/google/adk-docs/blob/main/docs/observability/traces.md (retrieved 2026-12-06: span names invoke_agent, invoke_workflow, execute_tool and generate_content; --otel_to_cloud; maybe_set_otel_providers and get_gcp_exporters)"
  - "Google, Agent Development Kit, telemetry/setup.py, telemetry/google_cloud.py and cli/api_server.py in google-adk 2.16.0 (read 2026-12-06 in the installed package: maybe_set_otel_providers does not replace a provider that is already set; --otel_to_cloud exports traces, metrics and logs through telemetry.googleapis.com)"
  - "Google Cloud, \"OTLP with Google Cloud Observability\", docs.cloud.google.com/stackdriver/docs/otlp/overview (last updated 2026-11-25: roles/telemetry.writer on the project lets an application write logs, metrics and traces; the account also needs roles/serviceusage.serviceUsageConsumer on its quota project)"
  - "Observed 2026-12-06 with google-adk 2.16.0 and in-memory exporters: a turn with one tool call produced invoke_workflow > invoke_agent > generate_content, with execute_tool starting about 1 ms after the generate_content span and ending just before it; a run stopped by max_llm_calls raised LlmCallsLimitExceededError and left ERROR status on the invoke_workflow and invoke_agent spans; metrics included gen_ai.execute_tool.duration, gen_ai.invoke_agent.tool_calls and gen_ai.invoke_agent.inference_calls"
touches:
  - adk/tracing-adk-agents
  - objective:adk/tracing-adk-agents#enable-tracing
  - objective:adk/tracing-adk-agents#read-span-tree
  - objective:adk/tracing-adk-agents#diagnose-from-trace
  - item:adk/tracing-adk-agents#trace-vs-span
  - item:adk/tracing-adk-agents#which-span-for-slow
  - item:adk/tracing-adk-agents#provider-already-set
  - item:adk/tracing-adk-agents#loop-signature
tags: [agents, observability, adk, opentelemetry]
terms: [opentelemetry, trace, span]
related: [claim/adk-telemetry-defaults]
provenance:
  origin: authoring
  by: agent:claude
  from: "planning/adk-development/topics/7.2-tracing-adk-agents.md"
reviewed: 2026-12-07
review-by: 2027-03-07
---

**Claim.** ADK 2.16.0 records one trace per invocation: an `invoke_workflow` root, an `invoke_agent` span per agent, a `generate_content <model>` span per model call and an `execute_tool <tool>` span per tool call. A model call's span stays open until the tool calls it requested have run, so its duration includes theirs; read the tool span's own bar to find a slow tool.

**Claim.** `maybe_set_otel_providers` leaves an already-registered tracer provider in place, so exporters passed to it are ignored if the service set up its own provider first. `--otel_to_cloud` exports traces, metrics and logs to Google Cloud through the Telemetry API, which needs `roles/telemetry.writer` on the service's identity, plus `roles/serviceusage.serviceUsageConsumer` on its quota project.

**Limits.** Observed locally with in-memory exporters only; export to Cloud Trace was not run. The span overlap is behaviour of this release, not a documented guarantee.
