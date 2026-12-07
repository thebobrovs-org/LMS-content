---
id: claim/adk-eval-cli-behaviour
type: claim
status: proposed
title: "How adk eval and AgentEvaluator find their config, report failure and isolate cases"
scope: "ADK (Python) google-adk 2.16.0, run offline against a scripted model on 2026-12-06; CLI flags and defaults can change between releases"
sources:
  - "ADK documentation, \"Why evaluate agents\", github.com/google/adk-docs/blob/main/docs/evaluate/index.md (retrieved 2026-12-06: test files and evalsets, test_config.json, adk eval, AgentEvaluator, the dev UI's Eval tab)"
  - "google/adk-python at google-adk 2.16.0 (PyPI), src/google/adk/cli/cli_tools_click.py, src/google/adk/evaluation/agent_evaluator.py, local_eval_service.py and eval_config.py (MultiRunConfig) (read and run 2026-12-06; the three-run mean checked with the multi-run aggregator: scores 1.0, 1.0, 0.6 pass at 0.867, fail with a pass_rate 1.0 rule)"
touches:
  - adk/adk-eval
  - objective:adk/adk-eval#run-eval-ci
  - item:adk/adk-eval#eval-exit-code
  - step:adk/adk-eval:run-adk-eval
  - step:adk/adk-eval:pytest-evaluator
  - step:adk/adk-eval:ci-job
  - item:adk/adk-eval#paraphrase-rouge
tags: [adk, evaluation, ci]
terms: [adk eval, AgentEvaluator, test_config.json, num_runs, response_match_score]
related: [claim/adk-built-in-eval-criteria]
provenance:
  origin: authoring
  by: agent:claude
  model: claude-opus-5-5
  from: "planning/adk-development/topics/6.2-adk-eval.md"
reviewed: 2026-12-06
review-by: 2027-03-06
---

**Claim.** Given one evalset file and no `--config_file_path`, `adk eval` reads `test_config.json` from the evalset's folder, and falls back to `tool_trajectory_avg_score` 1.0 and `response_match_score` 0.8. It exits with status 1 when any case fails or none ran, writes each run to `<agent>/.adk/eval_history/`, and accepts `file.json:case1,case2` to select cases. `--num_runs N` runs every case N times; by default (`multi_run_config.cross_run_scoring` = `mean_over_invocations`) each criterion is judged on its mean score over all runs, so a case can pass with a failed run unless the threshold is 1.0. `"multi_run_config": {"cross_run_criteria": [{"method": "pass_rate", "threshold": 1.0}]}` in the config makes every run count; `adk eval` reads it, `AgentEvaluator` does not. `AgentEvaluator.evaluate` (pytest) defaults to `num_runs=2`, searches a folder for `*.test.json`, and raises an `AssertionError` that lists the failed criteria.

**Observed.** A criterion that raises for a case (for example a reference criterion on a scenario case) is marked `NOT_EVALUATED` and skipped when the case's verdict is formed: the verdict comes from the remaining criteria, and in `adk eval` a case with no evaluated criterion counts as failed (`AgentEvaluator` fails on any not-evaluated criterion). All cases in one run share an in-memory session service, so cases with the same `user_id` share `user:` state, also when they run in parallel; in the helpdesk this let a password reset through in a case that expected it to be blocked. ROUGE-1 (`response_match_score`) scored a correct paraphrase 0.636 and a wrong status with the reference's wording 0.889 against "Ticket T-1042 is open: VPN drops every hour."
