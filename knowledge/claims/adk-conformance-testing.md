---
id: claim/adk-conformance-testing
type: claim
status: proposed
title: "ADK conformance tests record a baseline and replay against it"
scope: "ADK (Python) conformance testing as documented in adk-docs main on 2026-12-03; live mode is marked work in progress"
sources:
  - "Google, ADK documentation, Why evaluate agents, sections Evaluate with conformance testing and Run conformance tests, github.com/google/adk-docs/blob/main/docs/evaluate/index.md (retrieved 2026-12-03)"
touches:
  - agentic-ai/agent-eval-datasets
tags: [agents, evaluation, adk, ci]
terms: [adk conformance, spec.yaml, RecordingsPlugin, replay mode]
provenance:
  origin: authoring
  by: agent:claude
  from: "Deepen agent evaluation chapter (chapter 5 of the Agentic Architect path)"
reviewed: 2026-12-03
review-by: 2027-03-03
---

**Claim.** A conformance test lives in `tests/<category>/<case>/` with a `spec.yaml` (agent and user messages). The baseline (`generated-recordings.yaml`, `generated-session.yaml`) is not written by hand: start `adk web` with the RecordingsPlugin and run `adk conformance record <path> none` (or `sse`). `adk conformance test` then replays the case (replay is the default mode) and fails when the agent's model requests, responses or tool calls deviate from the recording, which suits a CI gate.
