---
id: claim/adk-conformance-testing
type: claim
status: proposed
title: "ADK conformance tests record a baseline and replay against it"
scope: "ADK (Python) conformance testing as documented in adk-docs main on 2026-12-03; live mode is marked work in progress"
sources:
  - "Google, ADK documentation, Why evaluate agents, sections Evaluate with conformance testing and Run conformance tests, github.com/google/adk-docs/blob/main/docs/evaluate/index.md (retrieved 2026-12-03, re-read 2026-12-06)"
  - "google/adk-python at google-adk 2.16.0 (PyPI), src/google/adk/cli/conformance/ and src/google/adk/cli/plugins/replay_plugin.py (read and run 2026-12-06: the client's fixed http://127.0.0.1:8000 base URL; replay needs the ReplayPlugin loaded in adk web; recorded tool responses are returned while the tool still runs; LLM requests, events and the final session are compared)"
touches:
  - agentic-ai/agent-eval-datasets
  - adk/testing-agents
  - objective:adk/testing-agents#conformance-test
  - step:adk/testing-agents:conformance
  - item:adk/testing-agents#conformance-baseline
  - item:adk/testing-agents#upgrade-regression
tags: [agents, evaluation, adk, ci]
terms: [adk conformance, spec.yaml, RecordingsPlugin, replay mode]
provenance:
  origin: authoring
  by: agent:claude
  from: "Deepen agent evaluation chapter (chapter 5 of the Agentic Architect path)"
reviewed: 2026-12-06
review-by: 2027-03-06
---

**Claim.** A conformance test lives in `tests/<category>/<case>/` with a `spec.yaml` (agent and user messages). The baseline (`generated-recordings.yaml`, `generated-session.yaml`) is not written by hand: start `adk web` with the RecordingsPlugin and run `adk conformance record <path> none` (or `sse`). `adk conformance test` then replays the case (replay is the default mode) and fails when the agent's model requests, responses or tool calls deviate from the recording, which suits a CI gate.

**Observed (google-adk 2.16.0, 2026-12-06).** Replay also needs `adk web` started with `--extra_plugins=google.adk.cli.plugins.replay_plugin.ReplayPlugin`, which the documentation does not mention; the option can be given twice to load both plugins. The conformance client always calls `http://127.0.0.1:8000`. The streaming-mode argument of `adk conformance record` is required. Live mode is not implemented; replay is the default. In replay, the agent's tools still run but return the recorded responses; editing one instruction line fails with `ReplayVerificationError: LLM request mismatch in turn 0 for agent 'helpdesk' (index 0)`, and renaming a state key fails with an event mismatch showing the `state_delta` difference, then a session mismatch. `adk conformance test` exits nonzero on failure. Unrelated to the plugins, the first interactive `adk` command prompts for telemetry consent and waits; `adk telemetry disable` avoids the hang in notebooks.
