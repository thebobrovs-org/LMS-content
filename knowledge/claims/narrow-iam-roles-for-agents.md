---
id: claim/narrow-iam-roles-for-agents
type: claim
status: proposed
title: "secretAccessor, discoveryengine.viewer and geminidataanalytics.dataAgentUser are the narrow roles to read a secret, search a data store and chat with a data agent"
scope: "Google Cloud IAM predefined roles, as documented on 2026-12-08"
sources:
  - "Google Cloud, Secret Manager, \"Access control with IAM\", https://docs.cloud.google.com/secret-manager/docs/access-control (retrieved 2026-12-08: roles/secretmanager.secretAccessor allows accessing the payload of secrets, lowest-level resource a secret)"
  - "Google Cloud, \"Access control with IAM\" (Agent Search), https://docs.cloud.google.com/generative-ai-app-builder/docs/access-control (retrieved 2026-12-08: roles/discoveryengine.viewer includes discoveryengine.servingConfigs.search)"
  - "Google Cloud, \"Conversational Analytics API access control with IAM\", https://docs.cloud.google.com/gemini/docs/conversational-analytics-api/access-control (retrieved 2026-12-08: roles/geminidataanalytics.dataAgentUser grants permission to chat with agents shared with the principal; dataAgentViewer cannot chat)"
touches:
  - agentic-ai/agent-identity-and-access
  - item:agentic-ai/agent-identity-and-access#narrow-roles
  - agentic-ai/agent-auth-oauth
tags: [iam, least-privilege]
terms: [secretAccessor, discoveryengine.viewer, dataAgentUser]
provenance:
  origin: authoring
  by: agent:claude
  model: claude-opus-5-5
  from: "exam coverage review of the GCP Agentic Architect path"
reviewed: 2026-12-08
review-by: 2027-03-08
---

**Claim.** To read one secret, grant `roles/secretmanager.secretAccessor` on that secret; to search an Agent Search data store, `roles/discoveryengine.viewer`, which holds `discoveryengine.servingConfigs.search`; to chat with a Conversational Analytics data agent, `roles/geminidataanalytics.dataAgentUser`.

**Limits.** Access to the data behind a data agent is checked separately with the user's credentials. Resource-level grants on data stores are inferred from their IAM policy methods.
