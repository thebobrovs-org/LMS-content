---
id: claim/agents-cli-cicd-scaffold
type: claim
status: proposed
title: "Agents CLI 1.17.0 scaffolds CI/CD and multi-project Terraform for an ADK project, but no evaluation step and no production approval rule"
scope: "google-agents-cli 1.17.0 with the adk_python base template, deployment target agent_runtime and runner github_actions, run on 2026-12-07. Generated files change between releases; re-check against the pinned version"
sources:
  - "Google, Agents CLI, google-agents-cli 1.17.0 from PyPI (pypi.org/project/google-agents-cli/1.17.0/), run 2026-12-07: `agents-cli scaffold enhance --adk -n helpdesk -dir helpdesk -d agent_runtime --cicd-runner github_actions -y -s` on an existing ADK project left agent.py untouched and added Dockerfile, helpdesk/fast_api_app.py (get_fast_api_app), .github/workflows/pr_checks.yaml (unit and integration tests on pull requests), staging.yaml (agents-cli deploy to staging, a 30 s locust load test, then calls deploy-to-prod.yaml) and deploy-to-prod.yaml (agents-cli deploy in the GitHub environment `production`, whose comment says approval needs a Required reviewers rule), deployment/terraform/single-project and deployment/terraform/cicd, and tests/eval/eval_config.yaml with `thresholds` commented out; no workflow runs adk eval or agents-cli eval run; google-adk[eval] sits in the optional `eval` extra, so `uv run adk eval` fails after `uv sync --locked` until `--extra eval` is added"
  - "The same generated deployment/terraform/cicd (read 2026-12-07): google_vertex_ai_reasoning_engine for_each over staging and prod with identity_type AGENT_IDENTITY; a Workload Identity pool provider with attribute_condition on the repository; a CI/CD runner service account; GitHub variables and secrets; github_repository_environment `production` with no reviewers"
  - "agents-cli infra cicd --help and google/agents/cli/infra/cmd_cicd.py in 1.17.0 (read 2026-12-07: --dev-project applies the single-project Terraform to the dev project; --cicd-project defaults to the prod project; without --apply only terraform plan runs; requires the gh CLI)"
  - "agents-cli deploy --help and google/agents/cli/deploy/agent_runtime.py in 1.17.0 (read 2026-12-07: --secrets takes ENV=SECRET[:VERSION]; on Agent Runtime the secrets passed replace the agent's secret set, and a deploy without --secrets keeps the live ones; the deployed resource name is written to deployment_metadata.json as remote_agent_runtime_id)"
  - "Google, Agents CLI documentation, \"CI/CD\", google.github.io/agents-cli/guide/cicd/ (retrieved 2026-12-07: pull requests run unit and integration tests; staging deploys and load-tests; production waits for manual approval, which on GitHub Actions applies only after a Required reviewers rule is added; Cloud Build always requires approval; the command deploys nothing)"
touches:
  - adk/ci-cd-and-releases
  - objective:adk/ci-cd-and-releases#scaffold-cicd
  - objective:adk/ci-cd-and-releases#release-pipeline
  - item:adk/ci-cd-and-releases#scaffold-gaps
  - item:adk/ci-cd-and-releases#scaffold-has-no-eval-gate
  - item:adk/ci-cd-and-releases#production-without-approval
  - item:adk/ci-cd-and-releases#secrets-flag-replaces
tags: [agents, deployment, adk, ci-cd, agents-cli]
terms: [agents cli, workload identity federation, smoke test]
related: [claim/adk-deploy-commands]
provenance:
  origin: authoring
  by: agent:claude
  from: "planning/adk-development/topics/7.4-ci-cd-and-releases.md"
reviewed: 2026-12-07
review-by: 2027-03-07
---

**Claim.** `agents-cli scaffold enhance --cicd-runner github_actions` (1.17.0) adds three workflows to an ADK project: pull-request checks (unit and integration tests), a staging deploy with a load test, and a production deploy that runs after staging in the GitHub environment `production`. None of them runs an evaluation, and the sample eval config has no active threshold. The environment has no Required reviewers rule, so production deploys without approval until you add one.

**Claim.** The generated `deployment/terraform/cicd` creates an Agent Runtime instance per environment (staging, prod) running as its own Agent Identity, and keyless GitHub access through a Workload Identity pool limited to the repository. `agents-cli infra cicd` plans by default, applies with `--apply`, and deploys nothing.

**Claim.** On Agent Runtime, `agents-cli deploy --secrets` replaces the agent's whole secret set.

**Limits.** Generated and read locally; no Terraform was applied and no pipeline ran on GitHub.
