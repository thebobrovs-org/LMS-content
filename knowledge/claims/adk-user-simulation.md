---
id: claim/adk-user-simulation
type: claim
status: proposed
title: "ADK user simulation: scenarios, simulator defaults, and which criteria can judge a simulated case"
scope: "ADK (Python) google-adk 2.16.0 and adk-docs main on 2026-12-06. The simulator ran offline with a scripted user model; Gemini as the simulated user, the rubric judges and the Vertex-backed multi-turn criteria were checked in source and documentation only"
sources:
  - "ADK documentation, \"User simulation\", github.com/google/adk-docs/blob/main/docs/evaluate/user-sim.md (retrieved 2026-12-06: ConversationScenario fields, pre-built personas EXPERT, NOVICE and EVALUATOR, custom personas with behaviors and violation_rubrics, adk eval_set add_eval_case)"
  - "ADK documentation, \"Evaluation criteria\", github.com/google/adk-docs/blob/main/docs/evaluate/criteria.md (retrieved 2026-12-06: the table of which criteria support user simulation; multi-turn criteria require a Google Cloud project)"
  - "google/adk-python at google-adk 2.16.0 (PyPI), src/google/adk/evaluation/simulation/ and llm_as_judge.py, trajectory_evaluator.py, vertex_ai_eval_facade.py (read 2026-12-06)"
touches:
  - adk/user-simulation-and-rubrics
  - objective:adk/user-simulation-and-rubrics#write-scenario
  - item:adk/user-simulation-and-rubrics#scripted-vs-simulated
  - item:adk/user-simulation-and-rubrics#criterion-cannot-simulate
  - step:adk/user-simulation-and-rubrics:read-scores
tags: [adk, evaluation, user-simulation]
terms: [ConversationScenario, user_persona, user_simulator_config, per_turn_user_simulator_quality_v1, multi_turn_task_success_v1]
related: [claim/adk-built-in-eval-criteria]
provenance:
  origin: authoring
  by: agent:claude
  model: claude-opus-5-5
  from: "planning/adk-development/topics/6.3-user-simulation-and-rubrics.md"
reviewed: 2026-12-06
review-by: 2027-03-06
---

**Claim.** A simulated eval case carries a `conversation_scenario` (`starting_prompt`, `conversation_plan`, optional `user_persona`) instead of a `conversation`. `user_simulator_config` sets the simulator: when no model is set, 2.16.0 uses `gemini-2.5-flash` (the documentation's examples name `gemini-flash-latest`), at most 20 invocations by default (`max_allowed_invocations`), and the simulated user ends the conversation with the `</finished>` signal. The simulator and judge models resolve through ADK's model registry. One `adk eval_set add_eval_case` call gives every scenario in its file the same session input.

**Which criteria apply.** Criteria that compare against expected turns (`tool_trajectory_avg_score`, `response_match_score`, `final_response_match_v2`) raise "expected_invocations is needed by this metric." on a scenario case and are marked not evaluated. Rubric-based, hallucination, safety, multi-turn and custom code criteria take the actual conversation; `per_turn_user_simulator_quality_v1` needs a scenario. `multi_turn_task_success_v1`, `multi_turn_trajectory_quality_v1`, `multi_turn_tool_use_quality_v1` and `safety_v1` call the Vertex AI Gen AI evaluation service.

**Observed offline.** With a scripted user model registered under a custom name, three scenarios ran end to end in 2.16.0; a custom metric caught a removed guard callback in two of three cases, and the efficiency metrics showed a rise in tool calls, model calls and tokens per turn after a "double-check" instruction while every case still passed.
