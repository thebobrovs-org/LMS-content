---
id: claim/claude-code-mcp-scopes
type: claim
status: proposed
title: "Claude Code stores MCP servers in .mcp.json for project scope and in ~/.claude.json for local and user scope"
scope: "Claude Code MCP installation scopes, as documented on 2026-12-08"
sources:
  - "Claude Code documentation, \"Connect Claude Code to tools via MCP\", https://code.claude.com/docs/en/mcp (retrieved 2026-12-08: local scope default, ~/.claude.json under the project path; project scope .mcp.json at the project root, shared via version control; user scope ~/.claude.json, all projects)"
  - "Claude Code documentation, \"Extend Claude with skills\", https://code.claude.com/docs/en/skills (retrieved 2026-12-08: personal skills ~/.claude/skills/, project skills .claude/skills/)"
touches:
  - agentic-ai/configuring-coding-agents
  - item:agentic-ai/configuring-coding-agents#claude-mcp-scopes
tags: [claude-code, mcp]
terms: [mcpServers, .mcp.json]
provenance:
  origin: authoring
  by: agent:claude
  model: claude-opus-5-5
  from: "exam coverage review of the GCP Agentic Architect path"
reviewed: 2026-12-08
review-by: 2027-03-08
---

**Claim.** Claude Code has three MCP scopes: local (the default, stored in `~/.claude.json` under the project's path), project (`.mcp.json` at the project root, committed for the team) and user (`~/.claude.json`, all projects). Personal skills live in `~/.claude/skills/`, project skills in `.claude/skills/`.

**Limits.** As documented on the retrieval date.
