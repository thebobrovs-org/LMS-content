---
id: claim/adk-agent-registry-client
type: claim
status: proposed
title: "Agent Registry is GA, ADK's AgentRegistry client (Preview) builds a RemoteA2aAgent from a registered card, and in 2.16.0 importing it needs the mcp extra too"
scope: "Agent Registry as documented between 2026-12-01 and 2026-12-07; ADK documentation retrieved 2026-12-07; google-adk 2.16.0 read and run on 2026-12-07 with a stand-in for the registry's network lookup (no Google Cloud project)"
sources:
  - "Google Cloud, \"Agent Registry release notes\", docs.cloud.google.com/agent-registry/release-notes (retrieved 2026-12-07: Preview on 2026-04-22; generally available on 2026-06-18; A2A protocol 1.0 cards with supportedInterfaces supported)"
  - "Google Cloud, \"Use automatic registration for agents\", docs.cloud.google.com/agent-registry/automatic-registration (last updated 2026-12-01: Agent Runtime agents registered automatically; Cloud Run with --functional-type=agent and --identity-type=agent-identity; the card read from /.well-known/agent-card.json; gcloud agent-registry agents list with --filter)"
  - "Google Cloud, \"Use manual registration\", docs.cloud.google.com/agent-registry/manual-registration (last updated 2026-12-04: gcloud agent-registry services create AGENT_NAME --agent-spec-type=a2a-agent-card --agent-spec-content=agent-card.json)"
  - "ADK documentation, \"Google Cloud Agent Registry\", adk.dev/integrations/agent-registry/ (retrieved 2026-12-07: Preview; AgentRegistry(project_id, location); get_remote_a2a_agent; install the a2a and agent-identity extras; calls to a remote A2A agent are not authenticated for you, pass an httpx.AsyncClient as httpx_client)"
  - "Google Cloud, \"Use Agent Identity with Agent Runtime\", docs.cloud.google.com/gemini-enterprise-agent-platform/scale/runtime/agent-identity (last updated 2026-12-07: a parent agent looking up a remote subagent in Agent Registry needs roles/agentregistry.viewer)"
  - "Google, adk-python 2.16.0, src/google/adk/integrations/agent_registry/agent_registry.py (read 2026-12-07: get_remote_a2a_agent parses card.content when card.type is A2A_AGENT_CARD and returns RemoteA2aAgent(agent_card=<AgentCard>, httpx_client=...); the module imports google.adk.tools.mcp_tool at import time). Run 2026-12-07: importing AgentRegistry with only the a2a and agent-identity extras raised ModuleNotFoundError: No module named 'mcp'; with the mcp extra, a subclass that answered get_agent_info with a local card produced a working RemoteA2aAgent that sent no card fetch"
touches:
  - adk/a2a-in-production
  - objective:adk/a2a-in-production#discover-with-registry
  - item:adk/a2a-in-production#registry-gives-card
  - item:adk/a2a-in-production#registry-roles
tags: [adk, a2a, agent-registry, google-cloud]
terms: [Agent Registry, RemoteA2aAgent, agent card]
related: [claim/a2a-agent-card-discovery]
provenance:
  origin: authoring
  by: agent:claude
  model: claude-opus-5-5
  from: "planning/adk-development/topics/7.6-a2a-in-production.md"
reviewed: 2026-12-07
review-by: 2027-03-07
---

**Claim.** Agent Registry, Google Cloud's catalog of agents, MCP servers and endpoints, is generally available (since 2026-06-18). ADK's `AgentRegistry.get_remote_a2a_agent(name, httpx_client=...)`, labelled Preview in the ADK docs, reads a registered agent's card from the registry and returns a `RemoteA2aAgent` built from it; authentication of the A2A calls is left to the client you pass. In google-adk 2.16.0 importing the client needs the `mcp` extra as well as the `a2a` and `agent-identity` extras the ADK page lists.

**Limits.** No registry was called: the lookup was replaced by a subclass returning the documented entry shape, so the real API's response fields beyond `card.content` were not observed. The launch stage of Cloud Run's agent registration flags (Preview) comes from the Cloud Run agent features page.
