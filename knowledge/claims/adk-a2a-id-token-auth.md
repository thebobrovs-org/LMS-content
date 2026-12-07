---
id: claim/adk-a2a-id-token-auth
type: claim
status: proposed
title: "A private Cloud Run A2A service needs an ID token for its URL, and in ADK 2.16.0 the dependable way to send one is an httpx.Auth on the client given to RemoteA2aAgent"
scope: "Cloud Run as documented on 2026-12-05 and 2026-11-30; google-adk 2.16.0 with a2a-sdk 1.4.0 and google-auth 2.63.3, run locally against a stand-in for Cloud Run's IAM check on 2026-12-07. Fetching ID tokens from inside an Agent Runtime deployment was not verified"
sources:
  - "Google Cloud, \"Authenticating service-to-service\", docs.cloud.google.com/run/docs/authenticating/service-to-service (last updated 2026-12-05: roles/run.invoker on the receiving service; google.oauth2.id_token.fetch_id_token with the service URL as audience; custom domains not accepted as audiences; tokens expire after about an hour; client libraries do not accept user credentials)"
  - "Google Cloud, \"Authenticate your AI agents\", docs.cloud.google.com/run/docs/ai/authenticate-agents (last updated 2026-11-30, Preview: agent-to-agent calls use ID tokens checked by roles/run.invoker; bound tokens are accepted only over mTLS and return 401 on a non-mTLS URL; fetch_id_token(..., bind_id_token=False) for a non-mTLS URL)"
  - "Google, adk-python 2.16.0, src/google/adk/a2a/agent/_remote_a2a_agent.py and src/google/adk/auth/credential_manager.py (read 2026-12-07: the card fetch and message send share one httpx client; a2a_client_factory with ClientConfig(httpx_client=...) supplies it; a SERVICE_ACCOUNT credential under an HTTP bearer scheme is not a client-credentials flow, so CredentialManager returns no credential and RemoteA2aAgent emits an auth request)"
  - "Run locally (2026-12-07): without credentials the card fetch got 401 and RemoteA2aAgent yielded 'Failed to initialize remote A2A agent'; an httpx.Auth that called fetch_id_token(Request(), audience, bind_id_token=False) once put the bearer token on the card fetch and the POST; auth_scheme=HTTPBearer with ServiceAccount(use_default_credential=True, use_id_token=True, audience=...) paused the run with an adk_request_credential call instead of fetching a token"
touches:
  - adk/a2a-in-production
  - objective:adk/a2a-in-production#authenticate-a2a
  - item:adk/a2a-in-production#what-guards-the-service
  - item:adk/a2a-in-production#private-service-401
tags: [adk, a2a, security, cloud-run]
terms: [ID token, RemoteA2aAgent, A2A]
related: [claim/adk-a2a-expose-consume]
provenance:
  origin: authoring
  by: agent:claude
  model: claude-opus-5-5
  from: "planning/adk-development/topics/7.6-a2a-in-production.md"
reviewed: 2026-12-07
review-by: 2027-03-07
---

**Claim.** A Cloud Run service deployed with `--no-allow-unauthenticated` admits a request only with a Google-signed ID token whose audience is the service URL, from an identity holding `roles/run.invoker` on it. In ADK 2.16.0, `RemoteA2aAgent` sends that token when it is given an `httpx.AsyncClient` (through `a2a_client_factory`) whose `auth` adds it; a service-account credential with `use_id_token` passed as `auth_credential` is not exchanged on this path and pauses the run with an `adk_request_credential` call.

**Limits.** Cloud Run's check was played locally by middleware; no Cloud Run service was called. Google's Agent Runtime pages do not document fetching ID tokens from inside a deployed agent, so the lesson tells learners to verify it in staging. Agent Identity credentials are certificate-bound by default.
