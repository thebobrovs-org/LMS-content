---
id: claim/cloud-run-traffic-rollouts
type: claim
status: proposed
title: "Cloud Run releases without traffic, canaries through tags and rolls back by moving traffic; adk deploy cloud_run passes the flags through"
scope: "Cloud Run as documented on 2026-12-05, and google-adk 2.16.0's adk deploy cloud_run, run on 2026-12-07"
sources:
  - "Google Cloud, \"Rollbacks, gradual rollouts, and traffic migration\", docs.cloud.google.com/run/docs/rollouts-rollbacks-traffic-migration (last updated 2026-12-05, retrieved 2026-12-07: gcloud run deploy --no-traffic --tag TAG; tag URL https://TAG---SERVICE-HASH.a.run.app; gcloud run services update-traffic --to-tags TAG=PERCENT, --to-revisions REVISION=PERCENT, --to-latest; rollback with --to-revisions REVISION=100; splits carry forward to later deployments until all traffic goes to the latest revision; rollbacks reroute immediately without health checks; deleting a revision at 0% removes its tag; no launch-stage label on the page)"
  - "Observed 2026-12-07 with google-adk 2.16.0 and a stand-in gcloud: adk deploy cloud_run ... helpdesk -- --no-traffic --tag=candidate --labels=release=3f9c2e1 ran gcloud run deploy with --labels created-by=adk,release=3f9c2e1 --no-traffic --tag=candidate; cli/deployers/_cloud_run_deployer.py merges user --labels with created-by=adk and rejects only --source, --project, --port, --verbosity, --update-env-vars and --region"
touches:
  - adk/ci-cd-and-releases
  - objective:adk/ci-cd-and-releases#roll-out-back
  - item:adk/ci-cd-and-releases#split-carries-forward
  - item:adk/ci-cd-and-releases#rollback-per-runtime
tags: [agents, deployment, cloud-run, ci-cd]
terms: [revision, canary release]
related: [claim/adk-deploy-commands, claim/adk-cloud-run-in-memory-sessions]
provenance:
  origin: authoring
  by: agent:claude
  from: "planning/adk-development/topics/7.4-ci-cd-and-releases.md"
reviewed: 2026-12-07
review-by: 2027-03-07
---

**Claim.** On Cloud Run, `--no-traffic --tag=candidate` releases a revision with no traffic and its own URL; `update-traffic --to-tags candidate=10` canaries it, `--to-latest` promotes it, and `--to-revisions GOOD=100` rolls back by moving traffic. An explicit split persists across later deployments until `--to-latest`, and a rollback re-runs no health checks.

**Claim.** `adk deploy cloud_run` passes these gcloud flags through after `--`, and merges a user `--labels` value with its own `created-by=adk`.

**Limits.** The gcloud command was captured with a stand-in gcloud; nothing was deployed to Cloud Run.
