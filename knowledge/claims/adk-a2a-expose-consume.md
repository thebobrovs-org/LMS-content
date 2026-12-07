---
id: claim/adk-a2a-expose-consume
type: claim
status: proposed
title: "ADK exposes an agent over A2A with to_a2a and calls a remote one with RemoteA2aAgent, and only messages cross the boundary"
scope: "ADK Python 2.16.0 with the a2a extra (a2a-sdk 1.4.0), read and run locally on 2026-12-06"
sources:
  - "ADK documentation, \"A2A quickstart (exposing)\", github.com/google/adk-docs/blob/main/docs/a2a/quickstart-exposing.md (retrieved 2026-12-06: to_a2a(root_agent, port=...) served with uvicorn; the card at /.well-known/agent-card.json)"
  - "ADK documentation, \"A2A quickstart (consuming)\", github.com/google/adk-docs/blob/main/docs/a2a/quickstart-consuming.md (retrieved 2026-12-06: RemoteA2aAgent(name, description, agent_card=URL) as a sub-agent)"
  - "Google, adk-python 2.16.0, src/google/adk/a2a/utils/agent_to_a2a.py and src/google/adk/a2a/agent/_remote_a2a_agent.py (read 2026-12-06: the generated card with one skill per agent and per tool; security_schemes recorded on the card but not enforced; auth_scheme, auth_credential and a2a_request_meta_provider on the client)"
  - "Run locally on google-adk[a2a] 2.16.0 (2026-12-06): a coordinator transferred to a RemoteA2aAgent served by to_a2a on another port; the remote model saw one message and an empty session state; integer tool arguments came back as floats; task states went submitted, working, completed; a card fetched from 127.0.0.1 that advertised localhost failed with 'Agent card RPC URL must have the same origin as the location the card was fetched from'"
  - "Google, adk-python 2.16.0, src/google/adk/a2a/agent/_remote_a2a_agent.py and a2a/utils/agent_to_a2a.py (read 2026-12-07: 'Agent card RPC URL must use https, or http on a loopback host'; to_a2a's protocol parameter, default http, builds the card's RPC URL)"
touches:
  - adk/a2a-with-adk
  - objective:adk/a2a-with-adk#expose-a2a
  - objective:adk/a2a-with-adk#consume-a2a
  - objective:adk/a2a-with-adk#a2a-boundary
  - item:adk/a2a-with-adk#what-crosses
  - item:adk/a2a-with-adk#missing-user-state
  - item:adk/a2a-with-adk#same-origin
tags: [adk, a2a, multi-agent]
terms: [to_a2a, RemoteA2aAgent, agent card, A2A]
related: [concept/a2a-vs-mcp, claim/a2a-agent-card-discovery]
provenance:
  origin: authoring
  by: agent:claude
  model: claude-opus-5-5
  from: "planning/adk-development/topics/5.4-a2a-with-adk.md"
reviewed: 2026-12-06
review-by: 2027-03-06
---

**Claim.** In ADK Python 2.16.0 (`google-adk[a2a]`), `to_a2a(agent, host=..., port=...)` returns an ASGI app that serves the agent over A2A and publishes a generated agent card at `/.well-known/agent-card.json`. `RemoteA2aAgent(name=..., agent_card=<card URL>)` can then be a sub-agent of a local coordinator. Only messages cross: the remote agent runs on its own session and never sees the caller's state, tools or history.

**Limits.** Security schemes passed to `to_a2a` describe auth on the card but are not enforced by the server; authentication has to be added in front of it. The card's RPC URL must have the same origin as the URL the card was fetched from, and must use https unless the host is a loopback address, so a deployed card needs `to_a2a(..., protocol="https")` with the public host and port.
