---
id: claim/agent-runtime-revisions-traffic
type: claim
status: proposed
title: "Agent Runtime keeps revisions and splits traffic between them (Preview, v1beta1): always-latest by default, manual splits for canaries and rollback"
scope: "Agent Runtime on Gemini Enterprise Agent Platform, as documented on 2026-12-01 (Preview). Preview features change; re-check before relying on details"
sources:
  - "Google Cloud, \"Manage revisions and traffic\", docs.cloud.google.com/gemini-enterprise-agent-platform/scale/runtime/manage-revisions-and-traffic (last updated 2026-12-01, retrieved 2026-12-07: Preview, v1beta1 API only; a revision is an immutable snapshot created on create and on updating a versioned field (package or source, env, secretEnv, scaling and resource limits, identityType, classMethods, agentFramework and others); states ACTIVE and ARCHIVED, archived not restorable; traffic_config with trafficSplitAlwaysLatest (default, new revisions get traffic automatically) or trafficSplitManual targets of runtimeRevisionName (full resource name) and integer percent summing to 100, set by PATCH ...?update_mask=traffic_config; only queries to the root resource are split; queries to runtimeRevisions/REVISION_ID:query bypass the split and need reasoningEngineRuntimeRevisions.query; garbage collection during updates deletes the oldest ACTIVE revisions with 0% traffic, max_revisions default 100 for new agents; 950 revisions per agent)"
  - "Google Cloud, \"Manage deployed agents\", docs.cloud.google.com/gemini-enterprise-agent-platform/scale/runtime/manage-deployed-agents (last updated 2026-11-20: updating versioned fields creates a new revision; trafficSplitManual can send all traffic to a known-good revision)"
  - "google-adk 2.16.0 cli_deploy.py and google-agents-cli 1.17.0 deploy/ (read 2026-12-07: neither adk deploy agent_engine nor agents-cli deploy sets traffic_config)"
touches:
  - adk/ci-cd-and-releases
  - objective:adk/ci-cd-and-releases#roll-out-back
  - item:adk/ci-cd-and-releases#rollback-per-runtime
  - item:adk/ci-cd-and-releases#agent-runtime-rollback
tags: [agents, deployment, agent-runtime, ci-cd]
terms: [revision, canary release, agent runtime]
related: [claim/agent-runtime-services-and-name]
provenance:
  origin: authoring
  by: agent:claude
  from: "planning/adk-development/topics/7.4-ci-cd-and-releases.md"
reviewed: 2026-12-07
review-by: 2027-01-07
---

**Claim.** An Agent Runtime agent keeps revisions: each update of a versioned field creates an immutable one. By default all traffic follows the newest revision; a `trafficSplitManual` in `trafficConfig` (v1beta1, Preview) pins integer percentages to named active revisions, which is how you canary a revision and roll back to a known-good one without rebuilding.

**Claim.** A query to a specific revision bypasses the split. Garbage collection removes the oldest active revisions that receive no traffic (100 kept by default for new agents), and archived revisions cannot be restored.

**Limits.** Read from the documentation only; no Agent Runtime agent was deployed. The page does not say in so many words that a new revision receives 0% under a manual split; it says new revisions get traffic automatically in always-latest mode and treats revisions outside the targets as receiving 0%.
