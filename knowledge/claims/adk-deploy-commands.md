---
id: claim/adk-deploy-commands
type: claim
status: proposed
title: "adk deploy in ADK 2.16.0: what agent_engine and cloud_run wire in by default, and which extras the deployed image needs"
scope: "google-adk 2.16.0 (Python), checked against its CLI help and source on 2026-12-06. Flags, defaults and the generated Dockerfile change between releases; re-check against the pinned version"
sources:
  - "Google, Agent Development Kit, cli/cli_deploy.py and cli/_dockerfile_template.py in google-adk 2.16.0 (read 2026-12-06 in the installed package, github.com/google/adk-python/tree/main/src/google/adk/cli: cloud_run forces memory:// session and artifact URIs when none are passed; agent_engine sets agentengine://<resource> for sessions and memory and leaves artifacts unset; agent_engine forwards .env values other than GOOGLE_CLOUD_PROJECT and GOOGLE_CLOUD_SERVICE_ACCOUNT as runtime environment variables (it pops those two; GOOGLE_CLOUD_LOCATION is read with get and stays in, cli_deploy.py l.1967-2007); the Dockerfile starts from python:3.11-slim, installs google-adk[a2a] (plus gcp and otel-gcp with --otel_to_cloud) and then the agent folder's requirements.txt; --update-env-vars is managed by ADK)"
  - "adk deploy --help, adk deploy agent_engine --help and adk deploy cloud_run --help from google-adk 2.16.0 (run 2026-12-06: subcommands agent_engine, cloud_run, gke and docker; --service_account overrides GOOGLE_CLOUD_SERVICE_ACCOUNT and falls back to the default service agent; --trace_to_cloud is deprecated in favour of --otel_to_cloud)"
  - "ADK documentation, \"Deploy to Cloud Run\", github.com/google/adk-docs/blob/main/docs/deploy/cloud-run.md (retrieved 2026-12-06: gcloud flags pass through after --; requirements.txt in the agent folder)"
  - "Observed 2026-12-06 with google-adk 2.16.0: adk api_server with an agentengine:// session URI and no gcp extra fails at startup asking for google-cloud-agentplatform (pip install google-adk[gcp]); with memory:// a session is gone after a server restart, with sqlite:// it survives; adk eval exits 1 when any case fails"
touches:
  - adk/deploying-adk-agents
  - objective:adk/deploying-adk-agents#deploy-agent-runtime
  - objective:adk/deploying-adk-agents#deploy-cloud-run
  - objective:adk/deploying-adk-agents#production-checklist
  - item:adk/deploying-adk-agents#what-cloud-run-gets
  - item:adk/deploying-adk-agents#env-file-on-agent-runtime
  - item:adk/deploying-adk-agents#agentengine-needs-gcp-extra
  - item:adk/deploying-adk-agents#eval-gate-exit-code
tags: [agents, deployment, adk, cloud-run, agent-runtime]
terms: [adk deploy, agent runtime]
related: [claim/adk-cloud-run-in-memory-sessions, claim/agent-runtime-services-and-name]
provenance:
  origin: authoring
  by: agent:claude
  from: "planning/adk-development/topics/7.1-deploying-adk-agents.md"
reviewed: 2026-12-07
review-by: 2027-03-07
---

**Claim.** In ADK 2.16.0, `adk deploy cloud_run` uses in-memory sessions and artifacts unless you pass service URIs, and `adk deploy agent_engine` wires sessions and memory to the Agent Runtime instance (`agentengine://`) but leaves artifacts unset. `agent_engine` copies the agent folder's `.env` into the deployment as runtime environment variables (all but `GOOGLE_CLOUD_PROJECT` and `GOOGLE_CLOUD_SERVICE_ACCOUNT`; `GOOGLE_CLOUD_LOCATION` is forwarded too), so a key in `.env` ships with the agent.

**Claim.** The Cloud Run image installs `google-adk[a2a]` and then the agent folder's `requirements.txt`. Anything beyond that (the `gcp` extra for `agentengine://` sessions and Cloud Storage, the `db` extra plus a driver for Postgres or MySQL, the `mcp` extra) must be in `requirements.txt`, or the service fails when it starts.

**Limits.** These are defaults of one release, read from its source and help and checked by running locally; no deployment to Google Cloud was made. Re-check on every ADK upgrade.
