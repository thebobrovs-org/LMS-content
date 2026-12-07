---
id: claim/adk-confirmation-resume-needs-shared-session
type: claim
status: proposed
title: "An ADK confirmation pause resumes only where the session is: with in-memory sessions, an approval sent to another instance gets Session not found"
scope: "google-adk 2.16.0 adk api_server, observed locally on 2026-12-07 with two server processes standing in for two instances"
sources:
  - "Observed 2026-12-07 with google-adk 2.16.0: a FunctionTool with require_confirmation=True, called through POST /run, returns an adk_request_confirmation function call and a reset_password function response holding an error ('This tool call requires confirmation, please approve or reject.') in place of the result; sending a functionResponse named adk_request_confirmation with {confirmed: true} to the same session runs the tool once. With --session_service_uri=memory:// on two servers, pausing on one and approving on the other returned HTTP 404 {\"detail\":\"Session not found: ...\"}; with one shared sqlite:// database the approval ran the tool"
  - "Google, Agent Development Kit documentation, \"Deploy to Cloud Run\", adk.dev/deploy/cloud-run/ (retrieved 2026-12-07: without service URIs the deployed container uses in-memory sessions)"
touches:
  - adk/ci-cd-and-releases
  - objective:adk/ci-cd-and-releases#smoke-test-release
  - item:adk/ci-cd-and-releases#why-pause-resume-in-smoke
  - item:adk/ci-cd-and-releases#smoke-single-instance
  - item:adk/ci-cd-and-releases#smoke-test-catches-missing-confirmation
tags: [agents, deployment, adk, human-in-the-loop, ci-cd]
terms: [action confirmation, session service, smoke test]
related: [claim/adk-action-confirmation, claim/adk-cloud-run-in-memory-sessions]
provenance:
  origin: authoring
  by: agent:claude
  from: "planning/adk-development/topics/7.4-ci-cd-and-releases.md"
reviewed: 2026-12-07
review-by: 2027-03-07
---

**Claim.** A confirmation pause is stored in the session, and the approval arrives as a separate request. With in-memory sessions on more than one instance, an approval that reaches another instance fails with `Session not found`; with a shared session store it resumes and the tool runs once.

**Claim.** While paused, the tool has not run: ADK records an error response in its place and an `adk_request_confirmation` call for the client to answer, so a smoke test can check the pause and the resume over HTTP.

**Limits.** Two local processes stood in for two Cloud Run instances.
