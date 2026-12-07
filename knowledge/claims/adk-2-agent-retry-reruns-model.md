---
id: claim/adk-2-agent-retry-reruns-model
type: claim
status: proposed
title: "In ADK 2, an LLM agent's RetryConfig reruns the whole agent node, model call included"
scope: "google-adk 2.16.0 (ADK Python 2.x workflow runtime) as run on 2026-12-06"
sources:
  - "ADK documentation, \"Retry\", github.com/google/adk-docs/blob/main/docs/graphs/retry.md (retrieved 2026-12-06: RetryConfig on a node, max_attempts, delays, backoff, jitter and the exceptions list)"
  - "google-adk 2.16.0, src/google/adk/workflow/_retry_config.py and _node_runner.py and src/google/adk/agents/llm_agent.py (read 2026-12-06: defaults max_attempts 5, initial_delay 1.0, max_delay 60, backoff_factor 2, jitter 1; exceptions given by class or name, exceptions=None retries every exception except WorkflowConfigurationError and WorkflowInvariantError, and an agent with no retry_config is not retried; without a policy an error event is yielded and the exception leaves run_async)"
  - "google-adk 2.16.0, run with a scripted model in notebooks/adk-02-tools.ipynb part 1 (2026-12-06: a tool failing twice then succeeding under RetryConfig(max_attempts=3) gave four model calls and the log \"Dropping function calls with no matching function response\")"
touches:
  - adk/function-tools
  - objective:adk/function-tools#handle-tool-errors
  - item:adk/function-tools#retry-reruns-model
  - item:adk/function-tools#return-or-raise
  - step:adk/function-tools:raise-and-retry
tags: [adk, tools, retries, errors]
terms: [retryconfig, retry_config, transient error]
related: [claim/adk-workflow-retry-timeout]
provenance:
  origin: authoring
  by: agent:claude
  model: claude-opus-5-5
  from: "planning/adk-development/topics/2.1-function-tools.md"
reviewed: 2026-12-06
review-by: 2027-03-06
---

**Claim.** Every `LlmAgent` in ADK 2 is a workflow node and accepts `retry_config=RetryConfig(...)` (from `google.adk.workflow`). When a tool raises an exception the policy names, ADK reruns the agent node from the start: the model is called again and requests the tool again, rather than ADK re-invoking only the tool. A tool that fails twice and then succeeds under `max_attempts=3` costs four model calls in that turn.

**Limits.** Retry only transient errors (timeouts, unavailable services), and make tools that change data safe to call twice. Errors the model can act on (not found, not allowed) should be returned as a status in the result, not raised. Without a retry policy, the exception ends the run after an error event whose `error_code` is the exception's class name.
