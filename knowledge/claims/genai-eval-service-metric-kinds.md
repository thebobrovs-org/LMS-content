---
id: claim/genai-eval-service-metric-kinds
type: claim
status: proposed
title: "The Gen AI evaluation service's metric kinds and its two SDK interfaces"
scope: "Gen AI evaluation service in Gemini Enterprise Agent Platform as documented and shipped in the Agent Platform SDK on 2026-12-03. Metric names carry versions and can change; re-check before quizzing a name"
sources:
  - "Google Cloud, Gen AI evaluation service overview, docs.cloud.google.com/gemini-enterprise-agent-platform/models/evaluation-overview (retrieved 2026-12-03, page description: test-driven evaluation and adaptive rubrics)"
  - "Google Cloud, Define your evaluation metrics, docs.cloud.google.com/gemini-enterprise-agent-platform/models/determine-eval (retrieved 2026-12-03, page description: rubric-based, computation-based and custom function metrics)"
  - "Google, python-aiplatform, vertexai/_genai/_evals_metric_loaders.py and evals.py, github.com/googleapis/python-aiplatform (retrieved 2026-12-03: types.RubricMetric names; client.evals.run_inference and evaluate; run_inference sources and agent types)"
touches:
  - agentic-ai/agent-eval-criteria
  - agentic-ai/agent-eval-datasets
tags: [agents, evaluation, gen-ai-evaluation-service]
terms: [adaptive rubrics, static rubrics, computation-based metrics, custom function metric, GenAI client, EvalTask, TOOL_USE_QUALITY]
related: [claim/adk-built-in-eval-criteria]
provenance:
  origin: authoring
  by: agent:claude
  from: "Deepen agent evaluation chapter (chapter 5 of the Agentic Architect path)"
reviewed: 2026-12-03
review-by: 2027-03-03
---

**Claim.** The Gen AI evaluation service offers adaptive rubrics (pass/fail tests generated for each prompt, the recommended kind), static rubrics (one fixed rubric scored numerically for every prompt), computation-based metrics against ground truth (such as `exact_match`, `bleu`, `rouge_1` and tool-call checks) and custom function metrics. The GenAI client in the Agent Platform SDK (`vertexai.Client(...).evals`: `run_inference`, then `evaluate`) is the recommended interface and the only one with adaptive rubrics; the older `vertexai.evaluation.EvalTask` module is generally available but kept for backward compatibility. Managed agent metrics include `FINAL_RESPONSE_QUALITY`, `TOOL_USE_QUALITY` (reference-free judgement of tool calls), `HALLUCINATION` and `SAFETY`.

**Limits.** The docs pages' bodies could not be read on 2026-12-03 (only their descriptions and navigation); the adaptive and static rubric definitions follow the path's study blueprint (retrieved 2026-11-15) and the SDK source. Parts of the GenAI client are Preview.
