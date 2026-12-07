---
id: claim/microsoft-agent-framework-succeeds-autogen-sk
type: claim
status: proposed
title: "Microsoft Agent Framework 1.0 (April 2026) succeeds Semantic Kernel and AutoGen, and AutoGen is archived"
scope: "Microsoft's agent frameworks as their repositories and announcement described them, retrieved 2026-12-07"
sources:
  - "Microsoft, \"Microsoft Agent Framework version 1.0\", devblogs.microsoft.com/agent-framework/microsoft-agent-framework-version-1-0/ (3 April 2026, cached 2026-12-06: 1.0 for .NET and Python, stable APIs and long-term support; combines Semantic Kernel's foundations with AutoGen's orchestration; MCP; A2A 1.0 support coming; Foundry Hosted Agent integration in preview; migration guides from both)"
  - "microsoft/agent-framework README, github.com/microsoft/agent-framework (cached 2026-10-29: Python and .NET, Go in a separate repository; MIT; agents and graph-based workflows; \"Foundry Hosted Agents (new)\" without a preview label); microsoft/agent-framework-go README (Go SDK in public preview); PyPI agent-framework 1.26.0, Development Status 5 - Production/Stable, MIT (retrieved 2026-12-07)"
  - "microsoft/autogen README, github.com/microsoft/autogen (cached 2026-11-10: \"This project has been archived and is no longer actively maintained by Microsoft\"; no bug fixes, security fixes, new features or support; \"Microsoft Agent Framework (MAF) is the enterprise-ready successor to AutoGen\")"
  - "microsoft/semantic-kernel README, github.com/microsoft/semantic-kernel (cached 2026-11-12: \"Semantic Kernel is now Microsoft Agent Framework!\"; \"the enterprise-ready successor to Semantic Kernel\"); semantic-kernel 1.47.0 released 2026-11-05, so the project still ships"
  - "Microsoft Foundry blog, \"What's new in Microsoft Foundry, July–August 2026\", devblogs.microsoft.com/foundry/whats-new-in-microsoft-foundry-july-august-2026/ (retrieved 2026-12-07 from a stored copy of 2026-12-06: \"Hosted Agents in Foundry are generally available (GA)\"; \"We announced general availability for Hosted Agents on July 9\")"
touches:
  - adk/agent-framework-landscape
  - objective:adk/agent-framework-landscape#identify-frameworks
  - item:adk/agent-framework-landscape#autogen-successor
  - item:adk/agent-framework-landscape#autogen-new-project
tags: [agents, frameworks, microsoft]
terms: [Microsoft Agent Framework, AutoGen, Semantic Kernel]
related: [claim/agent-framework-identities-2026-12]
provenance:
  origin: authoring
  by: agent:claude
  model: claude-opus-5-5
  from: "planning/adk-development/topics/0.2-agent-framework-landscape.md"
reviewed: 2026-12-07
review-by: 2027-03-07
---

**Claim.** Microsoft Agent Framework (MIT; Python and .NET, with a Go SDK in public preview) reached version 1.0 on 3 April 2026 and combines Semantic Kernel's enterprise foundations with AutoGen's orchestration patterns. The AutoGen repository is archived with no further fixes or support, and both the AutoGen and Semantic Kernel READMEs name Agent Framework their enterprise-ready successor.

**Limits.** The announcement gives no end-of-support date for Semantic Kernel. Some Agent Framework features (DevUI, Foundry hosted agents) were still in preview at 1.0; Foundry hosted agents became generally available on 9 July 2026. Semantic Kernel is not archived: it still ships releases while naming Agent Framework its successor. The AutoGen notice carries no date.
