---
id: claim/antigravity-subagent-workspace-modes
type: claim
status: proposed
title: "Antigravity subagents can inherit the parent's workspace, get their own Git worktree (branch) or share directory storage"
scope: "Antigravity custom subagents, as documented on 2026-12-08"
sources:
  - "Antigravity documentation, \"Custom subagents\", https://antigravity.google/docs/subagents (retrieved 2026-12-08: workspace inherit, branch (an isolated Git worktree, automatically cleaned up) or share; a parent can invoke several subagents concurrently; parents keep access to subagents' worktrees)"
touches:
  - agentic-ai/customizing-coding-agents
  - item:agentic-ai/customizing-coding-agents#parallel-subagent-worktrees
tags: [antigravity, subagents]
terms: [worktree, branch]
provenance:
  origin: authoring
  by: agent:claude
  model: claude-opus-5-5
  from: "exam coverage review of the GCP Agentic Architect path"
reviewed: 2026-12-08
review-by: 2027-03-08
---

**Claim.** A subagent's workspace is `inherit` (the parent's), `branch` (its own Git worktree, removed afterwards) or `share`. Several subagents can run concurrently; `branch` keeps their edits apart, and the parent can still read every worktree.

**Limits.** As documented on the retrieval date.
