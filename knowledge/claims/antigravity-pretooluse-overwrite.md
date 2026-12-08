---
id: claim/antigravity-pretooluse-overwrite
type: claim
status: proposed
title: "An Antigravity PreToolUse hook can return overwrite to change a tool call's arguments before it runs"
scope: "Antigravity hooks.json PreToolUse output, as documented on 2026-12-08"
sources:
  - "Antigravity documentation, \"Hooks\", https://antigravity.google/docs/hooks (retrieved 2026-12-08: decision allow, auto_approve, deny, ask, force_ask, deny_unless_prior_grant; overwrite: replacement arguments merged (shallow top-level merge) into toolCall.args before execution, with a notice naming the changed keys prepended to the tool result)"
touches:
  - agentic-ai/customizing-coding-agents
  - item:agentic-ai/customizing-coding-agents#pretooluse-overwrite
tags: [antigravity, hooks]
terms: [PreToolUse, overwrite]
provenance:
  origin: authoring
  by: agent:claude
  model: claude-opus-5-5
  from: "exam coverage review of the GCP Agentic Architect path"
reviewed: 2026-12-08
review-by: 2027-03-08
---

**Claim.** Besides its required `decision`, a `PreToolUse` hook's output may carry `overwrite`, replacement arguments shallow-merged into the call's arguments before it runs; the tool result then starts with a notice naming the changed keys.

**Limits.** A merge is shallow and top-level only; a hook that must stop the call still returns `deny`.
