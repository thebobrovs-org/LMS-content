---
id: claim/gemini-consumption-options
type: claim
status: proposed
title: "Gemini on Google Cloud is consumed as Standard, Priority or Flex PayGo or as Provisioned Throughput, and 429s come from bursts on the shared pool"
scope: "Gemini models on Gemini Enterprise Agent Platform (formerly Vertex AI), as documented on 2026-12-04 and in a March 2026 Google Cloud blog post"
sources:
  - "Google Cloud, \"Throughput quota\", https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/resources/throughput-quota (last updated 2026-12-04: Standard PayGo is the default; Priority PayGo and Flex PayGo vary in cost and performance; Provisioned Throughput is a fixed-cost subscription reserving throughput for models in a chosen location; no launch-stage label on these options)"
  - "Google Cloud Blog, \"Reduce 429 errors on Vertex AI\", https://cloud.google.com/blog/products/ai-machine-learning/reduce-429-errors-on-vertex-ai (2026-03-12: Standard PayGo usage tiers with a baseline throughput and best-effort bursts; exponential backoff with jitter; the global endpoint; Provisioned Throughput as the option isolated from the shared PayGo pool)"
touches:
  - adk/operating-agents-in-production
  - objective:adk/operating-agents-in-production#control-cost-and-quota
  - item:adk/operating-agents-in-production#steady-contention
  - step:adk/operating-agents-in-production:absorb-429s
tags: [models, quotas, google-cloud]
terms: [provisioned throughput]
related: [claim/adk-model-retry-and-fallback, concept/model-serving-options]
provenance:
  origin: authoring
  by: agent:claude
  from: "planning/adk-development/topics/7.5-operating-agents-in-production.md"
reviewed: 2026-12-07
review-by: 2027-03-07
---

**Claim.** Standard PayGo is the default way to consume Gemini on Google Cloud: pay per use from a shared pool, with a baseline throughput set by the organisation's usage tier and bursts above it served on a best-effort basis, so a sharp burst can be answered with 429. Priority PayGo and Flex PayGo are pay-as-you-go variants that differ in cost and performance. Provisioned Throughput is a fixed-cost subscription that reserves throughput for a model in a location and isolates that traffic from contention on the shared pool. Google recommends exponential backoff with jitter and the global endpoint against 429s.

**Limits.** The detailed pages for Provisioned Throughput, Standard and Priority PayGo and error 429 could not be read in full (their text was truncated by the fetch tool); the claim rests on the throughput quota page and the blog post. Rates, tiers and the details of each option change; check the pages before quoting numbers.
