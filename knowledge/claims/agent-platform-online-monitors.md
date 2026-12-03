---
id: claim/agent-platform-online-monitors
type: claim
status: proposed
title: "Agent Platform online monitors and agent telemetry on Agent Runtime"
scope: "Agent Observability for agents on Agent Runtime as documented on 2026-12-03 (pages last updated 2026-11-20 to 2026-12-01). Launch stage not stated on the pages"
sources:
  - "Google Cloud, Continuous evaluation with online monitors, docs.cloud.google.com/gemini-enterprise-agent-platform/optimize/evaluation/evaluate-online (retrieved 2026-12-03)"
  - "Google Cloud, Agent Platform observability overview, docs.cloud.google.com/gemini-enterprise-agent-platform/optimize/observability/overview (retrieved 2026-12-03)"
  - "Google Cloud, Set up tracing, docs.cloud.google.com/gemini-enterprise-agent-platform/scale/runtime/tracing (retrieved 2026-12-03)"
touches:
  - agentic-ai/agent-observability-troubleshooting
  - agentic-ai/deploying-agents
tags: [agents, observability, evaluation, agent-runtime]
terms: [online monitor, sampling percentage, max samples per run, GOOGLE_CLOUD_AGENT_ENGINE_ENABLE_TELEMETRY, is_agentic]
provenance:
  origin: authoring
  by: agent:claude
  from: "Deepen agent evaluation chapter (chapter 5 of the Agentic Architect path)"
reviewed: 2026-12-03
review-by: 2027-03-03
---

**Claim.** An online monitor samples a deployed agent's traces (all traces or filtered ones), scores them with predefined or custom metrics such as safety, bounded by a sampling percentage and a maximum number of samples per run, runs about every ten minutes, and writes scores to the dashboard's Evaluation tab, to each trace and to Cloud Logging and Cloud Monitoring. It needs Cloud Trace, agent name and conversation id on the spans, and captured prompt and response content. On Agent Runtime, `GOOGLE_CLOUD_AGENT_ENGINE_ENABLE_TELEMETRY=true` turns on traces, logs and metrics but not content; `OTEL_INSTRUMENTATION_GENAI_CAPTURE_MESSAGE_CONTENT=EVENT_ONLY` captures prompts, responses and user ids. Each agent's dashboard has Overview, Evaluation, Models, Tools, Usage, Logs, Traces and Topology views.

**Limits.** Read through a fetch tool that returned the page bodies as summaries, not verbatim; re-check wording before quizzing an exact UI label.
