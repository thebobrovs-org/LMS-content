---
id: claim/genai-eval-trajectory-metrics
type: claim
status: proposed
title: "Trajectory metrics in the Gen AI evaluation service"
scope: "Gen AI evaluation service agent evaluation as documented on 2026-11-15 and in the Agent Platform SDK source on 2026-12-03"
sources:
  - "Google Cloud, Evaluate Gen AI agents, docs.cloud.google.com/gemini-enterprise-agent-platform/models/evaluation-agents (retrieved 2026-11-15 for the study blueprint: exact, in-order and any-order match; precision as the share of predicted calls in the reference; recall as the share of reference calls in the prediction; single tool use; latency and failure added when the service runs the agent)"
  - "Google, python-aiplatform, vertexai/evaluation (constants), github.com/googleapis/python-aiplatform (retrieved 2026-12-03: trajectory_exact_match, trajectory_in_order_match, trajectory_any_order_match, trajectory_precision, trajectory_recall, trajectory_single_tool_use; reference_trajectory and predicted_trajectory columns)"
touches:
  - agentic-ai/agent-eval-criteria
tags: [agents, evaluation, trajectory]
terms: [trajectory_precision, trajectory_recall, trajectory_single_tool_use, reference_trajectory, predicted_trajectory]
related: [claim/genai-eval-service-metric-kinds]
provenance:
  origin: authoring
  by: agent:claude
  from: "Deepen agent evaluation chapter (chapter 5 of the Agentic Architect path)"
reviewed: 2026-12-03
review-by: 2027-03-03
---

**Claim.** With a `reference_trajectory` and a `predicted_trajectory`, the service computes six trajectory metrics: exact, in-order and any-order match (1 or 0), precision (the share of predicted calls found in the reference), recall (the share of reference calls found in the prediction) and single tool use (whether one named tool was called). When the service runs the agent itself it also reports `latency` and `failure`.

**Limits.** How duplicates and argument mismatches count toward precision and recall is not spelled out in the sources read; the lesson's worked examples avoid both.
