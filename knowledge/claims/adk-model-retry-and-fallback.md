---
id: claim/adk-model-retry-and-fallback
type: claim
status: proposed
title: "ADK's Gemini model does not retry a 429 unless retry_options is set; FallbackModel moves to the next model on 429 and 5xx"
scope: "google-adk 2.16.0 (Python) with google-genai 2.34.0, Gemini model class; observed against a local stand-in for the Gemini API on 2026-12-07"
sources:
  - "Google, Agent Development Kit documentation, \"Gemini models\", Error code 429 RESOURCE_EXHAUSTED, https://adk.dev/agents/models/google-gemini/ (retrieved 2026-12-07: request more quota or enable client-side retries, on the model with retry_options or in generate_content_config http_options)"
  - "Google, Agent Development Kit, models/google_llm.py and models/_fallback_model.py in google-adk 2.16.0 (read 2026-12-07: a 429 ClientError is re-raised as _ResourceExhaustedError; FallbackModel is @experimental, DEFAULT_STATUS_CODES 429, 500, 502, 503, 504, each model tried once, no fallback after the first response)"
  - "Google, Gen AI SDK for Python, _api_client.py in google-genai 2.34.0 (read 2026-12-07: retry_args(None) stops after one attempt; with HttpRetryOptions the defaults are 5 attempts, 1.0 s initial delay, 60 s maximum, exp_base 2, jitter 1, retrying 408, 429, 500, 502, 503, 504)"
  - "Observed 2026-12-07: with no retry_options, one 429 from the stand-in failed the turn with _ResourceExhaustedError after one request; with HttpRetryOptions(attempts=4, initial_delay=0.5, max_delay=8) two 429s were absorbed in three requests; FallbackModel logged 'Model gemini-flash-latest failed with status 429; falling back to the next model.' and the backup answered"
touches:
  - adk/operating-agents-in-production
  - objective:adk/operating-agents-in-production#control-cost-and-quota
  - item:adk/operating-agents-in-production#retry-on-429
  - item:adk/operating-agents-in-production#retry-vs-fallback
  - step:adk/operating-agents-in-production:absorb-429s
tags: [agents, adk, reliability, quotas]
terms: [exponential backoff]
related: [claim/gemini-consumption-options]
provenance:
  origin: authoring
  by: agent:claude
  from: "planning/adk-development/topics/7.5-operating-agents-in-production.md"
reviewed: 2026-12-07
review-by: 2027-03-07
---

**Claim.** In google-adk 2.16.0 the `Gemini` model sends one request when `retry_options` is unset, and a 429 fails the turn as `_ResourceExhaustedError`. Setting `retry_options=types.HttpRetryOptions(...)` on the model (or `http_options.retry_options` in `generate_content_config`) makes the client retry 408, 429, 500, 502, 503 and 504 with exponential backoff and jitter.

**Claim.** `FallbackModel(models=[...])`, experimental in 2.16.0, tries each listed model once, moving on only for 429, 500, 502, 503 or 504 and only before the first response has been yielded; retrying one model belongs in that model's own `retry_options`.

**Limits.** Observed against a local HTTP stand-in that returns Gemini API error and response JSON, not against Google's service. The genai defaults belong to google-genai 2.34.0 and can change with it.
