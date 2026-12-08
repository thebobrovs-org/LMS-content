---
id: claim/antigravity-skill-locations
type: claim
status: proposed
title: "Antigravity loads workspace skills from .agents/skills and global skills from ~/.gemini/config/skills, and the CLI also from ~/.gemini/antigravity-cli/skills"
scope: "Antigravity app, CLI and IDE skill discovery, as documented on 2026-12-08"
sources:
  - "Antigravity documentation, \"Agent skills\", https://antigravity.google/docs/skills (retrieved 2026-12-08: workspace <workspace-root>/.agents/skills/; global ~/.gemini/config/skills/ shared by app and CLI; the CLI also loads ~/.gemini/antigravity-cli/skills/ and ~/.gemini/skills/; description required, name defaults to the folder name)"
touches:
  - agentic-ai/configuring-coding-agents
  - objective:agentic-ai/configuring-coding-agents#author-skill
  - item:agentic-ai/configuring-coding-agents#skill-locations
tags: [antigravity, skills]
terms: [SKILL.md, .agents/skills]
provenance:
  origin: authoring
  by: agent:claude
  model: claude-opus-5-5
  from: "exam coverage review of the GCP Agentic Architect path"
reviewed: 2026-12-08
review-by: 2027-03-08
---

**Claim.** Antigravity discovers a skill only in a recognised folder: `.agents/skills/<skill>/` for one workspace, `~/.gemini/config/skills/<skill>/` for every workspace (app and CLI). The CLI also reads `~/.gemini/antigravity-cli/skills/` and `~/.gemini/skills/`, which the app does not.

**Limits.** Paths change between releases; the IDE also supports a legacy `~/.gemini/antigravity/skills/`.
