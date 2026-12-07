---
id: claim/adk-tool-auth-schemes
type: claim
status: proposed
title: "ADK tools authenticate with an auth scheme plus a credential, and user OAuth pauses the run with adk_request_credential until the client returns the consent"
scope: "google-adk 2.16.0 as documented on 2026-12-07 and run against a local test OAuth provider on 2026-12-06; Google OAuth endpoints and Secret Manager not run"
sources:
  - "ADK documentation, \"Authenticating with tools\", github.com/google/adk-docs/blob/main/docs/tools-custom/authentication.md (retrieved 2026-12-07: AuthScheme and AuthCredential; token_to_scheme_credential; service account helpers; adk_request_credential; appending a registered redirect_uri; returning auth_response_uri; Runner(credential_service=...) with InMemoryCredentialService and SessionStateCredentialService, experimental; the warning about tokens in session state; AuthenticatedFunctionTool, experimental)"
  - "ADK documentation, \"Secret Manager\", github.com/google/adk-docs/blob/main/docs/integrations/secret-manager.md (retrieved 2026-12-07: SecretManagerClient.get_secret with a version resource name)"
  - "google-adk 2.16.0, src/google/adk/tools/authenticated_function_tool.py, src/google/adk/cli/fast_api.py, src/google/adk/integrations/secret_manager/secret_client.py and the package METADATA (read 2026-12-07: the credential parameter hidden from the declaration; response_for_auth_required; the API server's in-memory credential service; google-cloud-secret-manager declared in the gcp, all and test extras)"
  - "google-adk 2.16.0, run with a scripted model and a local test OAuth provider in notebooks/adk-02-tools.ipynb part 4 (2026-12-06: a 401 without the API key; the adk_request_credential event with authUri, state and no client secret; the resumed tool result; no second consent in a new session with a credential service)"
touches:
  - adk/authenticated-tools
  - objective:adk/authenticated-tools#configure-tool-auth
  - objective:adk/authenticated-tools#handle-consent-pause
  - item:adk/authenticated-tools#request-credential
  - item:adk/authenticated-tools#resume-message
  - item:adk/authenticated-tools#asked-every-time
  - step:adk/authenticated-tools:request-event
tags: [adk, tools, oauth, security]
terms: [auth scheme, credential request, adk_request_credential, credential service, AuthenticatedFunctionTool]
related: [concept/adk-auth-flow, concept/oauth-2lo-vs-3lo]
provenance:
  origin: authoring
  by: agent:claude
  model: claude-opus-5-5
  from: "planning/adk-development/topics/2.4-authenticated-tools.md"
reviewed: 2026-12-07
review-by: 2027-03-07
---

**Claim.** In ADK 2.16.0 a tool's authentication is an auth scheme (API key, OAuth 2.0, service account) plus a credential, passed to an `OpenAPIToolset` or held in an `AuthConfig` on an `AuthenticatedFunctionTool`. For an OAuth authorization-code scheme with no stored token, ADK does not run the function: it emits a long-running `adk_request_credential` function call carrying the auth config (with a ready `authUri` and `state`, and without the client secret), returns the tool's `response_for_auth_required`, and ends the run. The client sends the user to the `authUri` with its registered `redirect_uri`, then answers with a function response of the same name and id whose auth config holds `auth_response_uri` and `redirect_uri`; ADK exchanges the code at the token URL and reruns the tool. A `Runner` with a credential service keeps the token for the user across sessions; without one, consent is asked again.

**Limits.** `AuthenticatedFunctionTool` and the credential services are marked experimental. Real Google OAuth, service accounts and Secret Manager need a Google Cloud project and were checked against the docs and source only.
