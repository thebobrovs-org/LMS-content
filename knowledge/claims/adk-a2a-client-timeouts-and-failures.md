---
id: claim/adk-a2a-client-timeouts-and-failures
type: claim
status: proposed
title: "RemoteA2aAgent reports failures as error events, its timeout applies only to the client ADK creates, and a timed-out request can still complete remotely"
scope: "google-adk 2.16.0 (Python) with a2a-sdk 1.4.0 and httpx 0.29.0, read in the installed package and run locally on 2026-12-07"
sources:
  - "Google, adk-python 2.16.0, src/google/adk/a2a/agent/_remote_a2a_agent.py (read 2026-12-07 in the installed package: DEFAULT_TIMEOUT = 600.0; the timeout is set only on the httpx.AsyncClient ADK creates when none is passed through httpx_client or a2a_client_factory; card resolution failures yield an Event with error_message 'Failed to initialize remote A2A agent: ...', credential failures 'Failed to authenticate remote A2A agent: ...', and errors during the message exchange 'A2A request failed: ...'; a2a_request_meta_provider attaches request metadata)"
  - "Google, adk-python 2.16.0, src/google/adk/a2a/converters/request_converter.py (read 2026-12-07: request metadata reaches the remote agent as RunConfig.custom_metadata['a2a_metadata']; the A2A context id becomes the session id)"
  - "Run locally on google-adk[a2a] 2.16.0 (2026-12-07): with a caller-supplied httpx.AsyncClient() and timeout=2 on RemoteA2aAgent, a remote tool that took 8 s failed with 'A2A request failed: Client Request timed out' after 5.1 s (httpx's default); with httpx.Timeout(2.0) on the client, after 2.0 s; the remote server placed the order about 6 s after the caller gave up; an after_agent_callback saw the error event in session.events and replaced the empty turn with a reply; a retry carrying the same request id in metadata returned the existing order"
touches:
  - adk/a2a-in-production
  - objective:adk/a2a-in-production#handle-remote-failure
  - item:adk/a2a-in-production#timeout-means-unknown
  - item:adk/a2a-in-production#own-client-timeout
  - item:adk/a2a-in-production#retry-after-timeout
  - item:adk/a2a-in-production#which-failure-sent
tags: [adk, a2a, reliability]
terms: [RemoteA2aAgent, remote agent, A2A]
related: [claim/adk-a2a-expose-consume]
provenance:
  origin: authoring
  by: agent:claude
  model: claude-opus-5-5
  from: "planning/adk-development/topics/7.6-a2a-in-production.md"
reviewed: 2026-12-07
review-by: 2027-03-07
---

**Claim.** In ADK Python 2.16.0, `RemoteA2aAgent` never raises on a failed remote call: it yields an event with `error_message`, whose prefix says whether anything was sent ("Failed to initialize remote A2A agent" or "Failed to authenticate remote A2A agent": no; "A2A request failed": possibly). Its `timeout` (default 600 s) configures only the HTTP client ADK creates; a client passed in through `a2a_client_factory` or `httpx_client` keeps its own timeout, which is five seconds for a default `httpx.AsyncClient`. A timed-out request is not cancelled on the remote side and can still complete there.

**Limits.** Observed with a local server and httpx's read timeout, which bounds the wait for each chunk of the stream rather than the whole reply. The behaviour of a deployed Cloud Run service on client disconnect was not tested; the lesson treats any non-"not sent" failure as an unknown outcome, which holds either way.
