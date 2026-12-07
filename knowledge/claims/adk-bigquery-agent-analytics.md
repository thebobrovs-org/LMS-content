---
id: claim/adk-bigquery-agent-analytics
type: claim
status: proposed
title: "The BigQuery Agent Analytics plugin logs every agent event to BigQuery, content included by default"
scope: "google-adk 2.16.0 (Python) BigQueryAgentAnalyticsPlugin with the bigquery-analytics extra, as documented and in source on 2026-12-07"
sources:
  - "Google, Agent Development Kit documentation, \"BigQuery Agent Analytics plugin for ADK\", https://adk.dev/integrations/bigquery-agent-analytics/ (retrieved 2026-12-07: pip install google-adk[bigquery-analytics]; event types with LLM_REQUEST carrying the prompt and TOOL_STARTING the arguments; BigQueryLoggerConfig options content_formatter, event_denylist, payload_column_denylist, custom_tags, create_views, create_eval_views; roles/bigquery.jobUser and roles/bigquery.dataEditor; the Storage Write API is a paid service)"
  - "Google, Agent Development Kit, plugins/bigquery_agent_analytics_plugin.py in google-adk 2.16.0 (read 2026-12-07: constructor project_id, dataset_id, table_id, config, location; content_formatter fails closed and must return None, str, dict or list; view columns usage_prompt_tokens and usage_completion_tokens in v_llm_response; create_eval_views builds v_eval_session and v_eval_turn with eval_ready)"
  - "Observed 2026-12-07: the plugin constructs offline with a BigQueryLoggerConfig and reports table agent_events and view prefix v; no rows were written (no Google Cloud project)"
touches:
  - adk/operating-agents-in-production
  - objective:adk/operating-agents-in-production#close-the-loop
  - item:adk/operating-agents-in-production#bq-plugin-content
  - step:adk/operating-agents-in-production:analytics-bigquery
  - step:adk/operating-agents-in-production:sample-conversations
tags: [agents, adk, observability, bigquery, privacy]
related: [claim/adk-telemetry-defaults]
provenance:
  origin: authoring
  by: agent:claude
  from: "planning/adk-development/topics/7.5-operating-agents-in-production.md"
reviewed: 2026-12-07
review-by: 2027-03-07
---

**Claim.** Added to an `App`, `BigQueryAgentAnalyticsPlugin` writes one row per agent event (user message, LLM request and response, tool start, completion and error, and more) to an `agent_events` table through the BigQuery Storage Write API, and by default creates per-event views such as `v_llm_response` and `v_tool_error`. By default the rows carry content: prompts, tool arguments and tool results. `content_formatter`, `event_denylist` and `payload_column_denylist` reduce what is written; `create_eval_views=True` adds `v_eval_session` and `v_eval_turn` for evaluation.

**Limits.** Not run against BigQuery. The plugin's documentation page names no launch stage; it ships in ADK Python since v1.21.0.
