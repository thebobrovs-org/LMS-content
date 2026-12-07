---
id: claim/adk-metrics-for-slos
type: claim
status: proposed
title: "ADK 2.16.0's gen_ai.invoke_agent.duration gives an agent's success and latency SLIs, and reaches Cloud Monitoring as a prometheus.googleapis.com histogram"
scope: "google-adk 2.16.0 (Python) metrics, exported with --otel_to_cloud through the Telemetry API to Cloud Monitoring and queried with PromQL, as of 2026-12-07"
sources:
  - "Google, Agent Development Kit documentation, \"Agent activity metrics\", https://adk.dev/observability/metrics/ (retrieved 2026-12-07: gen_ai.invoke_agent.duration with gen_ai.agent.name and error.type; gen_ai.invoke_agent.tool_calls; adk.experimental.invoke_agent.input_tokens and output_tokens behind ADK_EXPERIMENTAL_TELEMETRY or TelemetryConfig(adk_experimental_telemetry_opt_in=True))"
  - "Google, Agent Development Kit, telemetry/_metrics.py and telemetry/google_cloud.py in google-adk 2.16.0 (read 2026-12-07 in the installed package: gen_ai.invoke_agent.duration has explicit bucket bounds 0.1, 0.2, 0.4, 0.8, 1.6, 3.2, 6.4 ... 409.6 s; outside Agent Runtime, metrics go to https://telemetry.googleapis.com/v1/metrics through an OTLP exporter on a periodic reader)"
  - "Google Cloud, \"v1.metrics overview\" (Telemetry API), https://docs.cloud.google.com/stackdriver/docs/reference/telemetry/v1.metrics (last updated 2026-11-06: OTLP metrics become prometheus.googleapis.com/{metric_name}/{suffix}, periods kept, /histogram for cumulative histograms)"
  - "Google Cloud, \"OTLP metrics overview\", https://docs.cloud.google.com/stackdriver/docs/otlp-metrics/overview (last updated 2026-11-25: names and label keys with periods are quoted inside braces in PromQL)"
  - "Google Cloud, \"Create PromQL-based alerting policies (API)\", https://docs.cloud.google.com/monitoring/promql/create-promql-alerts (last updated 2026-12-04: conditionPrometheusQueryLanguage with query, duration and evaluationInterval)"
  - "Observed 2026-12-07 with google-adk 2.16.0 and an in-memory metric reader: twenty turns gave twenty gen_ai.invoke_agent.duration data points; a tool that returned an error dict left no error.type; the experimental token histograms recorded one data point per invocation"
touches:
  - adk/operating-agents-in-production
  - objective:adk/operating-agents-in-production#define-slos
  - objective:adk/operating-agents-in-production#control-cost-and-quota
  - item:adk/operating-agents-in-production#latency-threshold-bucket
  - item:adk/operating-agents-in-production#burn-rate-window
  - item:adk/operating-agents-in-production#slo-vs-sli
  - item:adk/operating-agents-in-production#cost-per-invocation
  - step:adk/operating-agents-in-production:measure-slis
  - step:adk/operating-agents-in-production:alert-policies
  - step:adk/operating-agents-in-production:cost-per-invocation
tags: [agents, observability, adk, slo]
terms: [slo, error budget, opentelemetry]
related: [claim/adk-otel-export, claim/adk-telemetry-defaults]
provenance:
  origin: authoring
  by: agent:claude
  from: "planning/adk-development/topics/7.5-operating-agents-in-production.md"
reviewed: 2026-12-07
review-by: 2027-03-07
---

**Claim.** In ADK 2.16.0, `gen_ai.invoke_agent.duration` records one data point per agent invocation, with `error.type` when the invocation raised, and explicit bucket bounds in seconds that double from 0.1 (1.6, 3.2, 6.4 ...). The share of turns that succeeded and the share that finished at or under a bound are exact counts from it; a threshold between bounds can only be interpolated.

**Claim.** Exported with `--otel_to_cloud`, ADK's metrics reach Cloud Monitoring through the Telemetry API as `prometheus.googleapis.com/<metric name>/histogram` with the periods kept, and PromQL queries them with the name quoted inside the braces, for example `{"gen_ai.invoke_agent.duration_bucket", "gen_ai.agent.name"="helpdesk", le="3.2"}`.

**Limits.** The export and the alert policies were not run (no Google Cloud project); the PromQL form of the `_bucket` and `_count` series follows the PromQL documentation's general rule for distribution metrics. The `adk.experimental.*` metrics can change between releases.
