---
id: claim/gemini-security-controls
type: claim
status: proposed
title: "Generally available Gemini models support CMEK, data residency at rest and VPC Service Controls, and can be reached through Private Service Connect"
scope: "Security controls for Gemini platform models, as documented on 2026-12-08"
sources:
  - "Google Cloud, \"Security controls for models in the Gemini platform\", https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/security-controls (retrieved 2026-12-08: data residency at rest, CMEK, VPC-SC and Access Transparency listed per model and feature; not supported for preview models)"
  - "Google Cloud, \"Use Private Service Connect to access Agent Platform from on-premises\", https://docs.cloud.google.com/gemini-enterprise-agent-platform/machine-learning/general/vertex-psc-gen-ai (private access to generative AI through a Private Service Connect endpoint)"
touches:
  - agentic-ai/choosing-a-model
  - item:agentic-ai/choosing-a-model#managed-compliance-controls
tags: [models, security, compliance]
terms: [CMEK, Private Service Connect]
provenance:
  origin: authoring
  by: agent:claude
  model: claude-opus-5-5
  from: "exam coverage review of the GCP Agentic Architect path"
reviewed: 2026-12-08
review-by: 2027-03-08
---

**Claim.** Managed Gemini can meet strict data-protection requirements with CMEK, residency at rest, VPC Service Controls and private access over Private Service Connect, without self-hosting a model.

**Limits.** Check the table for the exact model and feature; preview models carry none of these controls.
