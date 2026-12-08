---
id: claim/gemini-batch-inference
type: claim
status: proposed
title: "Gemini batch inference runs large asynchronous jobs from Cloud Storage or BigQuery at a 50% discount with a 24-hour turnaround target"
scope: "Gemini batch inference on the Gemini platform, as documented on 2026-12-08"
sources:
  - "Google Cloud, \"Batch inference with Gemini\", https://docs.cloud.google.com/vertex-ai/generative-ai/docs/multimodal/batch-prediction-gemini (retrieved 2026-12-08: 50% discounted rate compared to real-time inference; input from BigQuery or Cloud Storage; 24 hours turnaround time; suited to classification and sentiment analysis; not supported for tuned Gemini 3 and later models)"
touches:
  - agentic-ai/choosing-a-model
  - item:agentic-ai/choosing-a-model#batch-inference-fit
tags: [models, cost]
terms: [batch inference]
provenance:
  origin: authoring
  by: agent:claude
  model: claude-opus-5-5
  from: "exam coverage review of the GCP Agentic Architect path"
reviewed: 2026-12-08
review-by: 2027-03-08
---

**Claim.** Batch inference processes a file of requests asynchronously at half the real-time price, with a 24-hour turnaround target, for work no one waits on.

**Limits.** Prices, discounts and supported models change; tuned Gemini 3 and later models are excluded as of the retrieval date.
