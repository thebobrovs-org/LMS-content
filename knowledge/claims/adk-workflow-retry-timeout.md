---
id: claim/adk-workflow-retry-timeout
type: claim
status: proposed
title: "ADK workflow nodes retry with exponential backoff through RetryConfig, and a node timeout applies per attempt"
scope: "ADK Python 2.16.0 google.adk.workflow.RetryConfig and node timeout, read and run on 2026-12-06"
sources:
  - "ADK documentation, \"Retries and timeouts\", github.com/google/adk-docs/blob/main/docs/graphs/retry.md (retrieved 2026-12-06: retry_config on a node, the RetryConfig fields, timeout on a node)"
  - "Google, adk-python 2.16.0, src/google/adk/workflow/_retry_config.py and utils/_retry_utils.py (read 2026-12-06: defaults max_attempts 5, initial_delay 1.0, max_delay 60.0, backoff_factor 2.0, jitter 1.0; exceptions matched by class name across the MRO; WorkflowConfigurationError and WorkflowInvariantError never retried)"
  - "Run on google-adk 2.16.0 (2026-12-06): with max_attempts 3, initial_delay 0.5 and timeout 2, attempts started at 0.0 s, 0.5 s and 3.5 s; each failed attempt was an event with error_code naming the exception; after the last attempt run_async raised the original exception; a blocking synchronous node with timeout 1 ran its 3-second sleep to the end and the run then failed with NodeTimeoutError"
  - "Google, adk-python 2.16.0, src/google/adk/workflow/_base_node.py, the retry_config field docstring (read 2026-12-07: static graph children of a Workflow that have no retry_config of their own inherit the workflow's)"
  - "Run on google-adk 2.16.0 (2026-12-07): with RetryConfig(jitter=0.0) a node raising TypeError ran five times, at 0, 1, 3, 7 and 15 s, then run_async raised it; with RetryConfig() and a 503 every time, five attempts at 0, 0.42, 3.35, 7.84 and 21.06 s (each wait drawn between 0 and twice its base, as _get_retry_delay computes); with the lesson's policy and a 503 every time, attempts at 0, 0.5 and 1.5 s"
touches:
  - adk/dynamic-workflows
  - objective:adk/dynamic-workflows#configure-retry-timeout
  - item:adk/dynamic-workflows#retry-vs-fix
  - item:adk/dynamic-workflows#where-retries-belong
  - item:adk/dynamic-workflows#default-retry-wait
  - checkpoint:workflow-run/observe-retry-policy
tags: [adk, workflows, reliability]
terms: [RetryConfig, NodeTimeoutError, retry_config, timeout]
related: [claim/adk-2-agent-retry-reruns-model]
provenance:
  origin: authoring
  by: agent:claude
  model: claude-opus-5-5
  from: "planning/adk-development/topics/5.3-dynamic-workflows.md"
reviewed: 2026-12-06
review-by: 2027-03-06
---

**Claim.** In ADK Python 2.16.0 a node with `retry_config=RetryConfig(...)` is re-run after a failure with exponential backoff (defaults: 5 attempts, 1 s initial delay, factor 2, 60 s cap, jitter 1.0), only for the exception names listed in `exceptions` if given. A node with no `retry_config` of its own inherits the enclosing `Workflow`'s, if that sets one; otherwise it is not retried. Each failed attempt is recorded as an event with `error_code` set; when attempts run out the original exception propagates from `run_async`. A node's `timeout` is per attempt and raises `NodeTimeoutError`, which can itself be retried.

**Limits.** A timeout does not interrupt blocking synchronous code: the call runs to completion before the timeout is reported. Retrying a deterministic bug (a `TypeError`) only repeats it; list the transient exceptions instead.
