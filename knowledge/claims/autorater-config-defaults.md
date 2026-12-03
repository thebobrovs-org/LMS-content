---
id: claim/autorater-config-defaults
type: claim
status: proposed
title: "Autorater configuration: sampling count and pairwise flipping"
scope: "Agent Platform API v1 AutoraterConfig as published in the SDK on 2026-12-03"
sources:
  - "Google, Agent Platform API v1, AutoraterConfig, google/cloud/aiplatform_v1/types/evaluation_service.py in github.com/googleapis/python-aiplatform (retrieved 2026-12-03: sampling_count default 4, minimum 1, maximum 32; flip_enabled default true, swaps candidate and baseline for half of the samples in pairwise metrics to reduce bias; autorater_model may be a publisher model or a tuned autorater endpoint)"
touches:
  - agentic-ai/agent-eval-criteria
tags: [agents, evaluation, autorater]
terms: [autorater, sampling_count, flip_enabled, position bias]
provenance:
  origin: authoring
  by: agent:claude
  from: "Deepen agent evaluation chapter (chapter 5 of the Agentic Architect path)"
reviewed: 2026-12-03
review-by: 2027-03-03
---

**Claim.** The evaluation service's autorater configuration samples the judge 4 times per instance by default (1 to 32 allowed), flips candidate and baseline for half of the samples in pairwise metrics by default to reduce position bias, and can use a publisher model or a tuned judge on your own endpoint.

**Limits.** These are API defaults; a managed metric may set its own.
