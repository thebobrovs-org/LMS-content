---
id: concept/adk-skills
type: concept
status: proposed
title: "An ADK skill is a procedure the agent loads on demand through SkillToolset, and it stays in the conversation once loaded"
scope: "ADK Python SkillToolset in google-adk 2.16.0, as documented on 2026-12-07 and measured with a scripted model; sizes are characters, not tokens"
sources:
  - "ADK documentation, \"Skills for ADK agents\", github.com/google/adk-docs/blob/main/docs/skills/index.md (retrieved 2026-12-07: SkillToolset and load_skill_from_dir; L1 metadata, L2 instructions, L3 resources; references/, assets/, scripts/; name at most 64 characters in kebab-case, matching the folder; description at most 1024 characters; the Agent Skills specification)"
  - "google-adk 2.16.0, src/google/adk/tools/skill_toolset.py (read 2026-12-07: SkillDiscoveryMode.LAZY by default with list_skills; EAGER injects the catalog into the instruction; load_skill and load_skill_resource; run_skill_script only with a code executor or environment (on the toolset, or a code executor on the agent) and a skill that has scripts; skills stay active for the session by default); src/google/adk/skills/_utils.py: load_skill_from_dir reads every file under references/, assets/ and scripts/ into memory"
  - "google-adk 2.16.0, run with a scripted model in notebooks/adk-02-tools.ipynb part 5 (2026-12-06: request sizes 3849 characters with a 3657-character runbook in the instruction and 2903 with it as a skill; 2894, 7114 and 7632 across the three calls of a question that loads the skill and one resource; the _adk_activated_skill_<agent> state key)"
touches:
  - adk/skills-for-adk-agents
  - objective:adk/skills-for-adk-agents#package-skill
  - objective:adk/skills-for-adk-agents#choose-skill
  - item:adk/skills-for-adk-agents#three-page-procedure
  - item:adk/skills-for-adk-agents#skill-stays
  - step:adk/skills-for-adk-agents:remeasure
tags: [adk, skills, context]
terms: [skill, progressive disclosure, SkillToolset, SKILL.md, load_skill]
related: [concept/skill-progressive-disclosure, concept/context-budget]
provenance:
  origin: authoring
  by: agent:claude
  model: claude-opus-5-5
  from: "planning/adk-development/topics/2.5-skills-for-adk-agents.md"
reviewed: 2026-12-07
review-by: 2027-03-07
---

**Concept.** An ADK skill is a folder with a `SKILL.md` (frontmatter `name` and `description`, then the procedure) and optional `references/`, `assets/` and `scripts/`. `SkillToolset` discloses it in levels: the model sees names and descriptions (through `list_skills`, or in the instruction in eager mode), calls `load_skill` for the body, and `load_skill_resource` for a file the body points to. The body arrives as a function response, so it joins the conversation history and is sent with every later call in that session. A skill therefore saves context on conversations that never load it, and costs a fixed amount (the toolset's instruction and tool declarations, about 2,700 characters in 2.16.0) on every call.

**Worked example.** A 3,657-character VPN runbook in the instruction made a printer question's first request 3,849 characters; as a skill, 2,903. A VPN question with the skill took three calls of 2,894, 7,114 and 7,632 characters, because the loaded runbook and a reference file stayed in the history. The skill is the better home when most conversations don't need the procedure.

**Canonical terms.** skill, progressive disclosure, SkillToolset.
