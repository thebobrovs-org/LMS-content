---
id: claim/adk-agent-modes
type: claim
status: proposed
title: "An ADK 2.0 Python agent's mode decides whether it takes over the conversation, runs a task or answers once as a tool"
scope: "ADK Python 2.16.0 LlmAgent used as a sub-agent, as documented and run on 2026-12-06"
sources:
  - "ADK documentation, \"Build collaborative agent teams\", github.com/google/adk-docs/blob/main/docs/workflows/collaboration.md, section \"Mode configuration and behaviors\" (retrieved 2026-12-06: chat is the default and returns by transfer; task may ask clarifying questions and returns through finish_task; single_turn never talks to the user and returns at once)"
  - "Google, adk-python 2.16.0, src/google/adk/flows/llm_flows/extensions/_agent_transfer.py (read 2026-12-06: transfer targets are sub-agents, the parent and peers unless disallowed; task and single-turn agents are excluded from transfer and offered as tools)"
  - "Google, adk-python 2.16.0, src/google/adk/agents/llm_agent.py (read 2026-12-06: the mode field, disallow_transfer_to_parent and disallow_transfer_to_peers)"
  - "Google, adk-python 2.16.0, src/google/adk/agents/_agent_router.py, is_transferable_across_agent_tree (read 2026-12-07: an agent with disallow_transfer_to_parent set is not resumed on the next turn, so the turn starts at the root)"
  - "Run on google-adk 2.16.0 with a scripted model (2026-12-06): a transfer is sticky across turns; a single_turn sub-agent appears to the parent as a tool named after the agent and its events stream with its own node path; an agent with both disallow flags gets no transfer tool and the parent answers the next turn, and disallow_transfer_to_parent alone also returns the next turn to the parent; adding an agent to a second parent raises 'already has a parent agent'"
touches:
  - adk/sub-agents-and-agent-tools
  - objective:adk/sub-agents-and-agent-tools#build-coordinator
  - objective:adk/sub-agents-and-agent-tools#transfer-or-tool
  - item:adk/sub-agents-and-agent-tools#three-modes
  - item:adk/sub-agents-and-agent-tools#sticky-transfer
  - item:adk/sub-agents-and-agent-tools#one-parent
tags: [adk, multi-agent]
terms: [sub_agents, transfer_to_agent, chat, task, single_turn, finish_task]
related: [concept/subagent-vs-agenttool]
provenance:
  origin: authoring
  by: agent:claude
  model: claude-opus-5-5
  from: "planning/adk-development/topics/5.1-sub-agents-and-agent-tools.md"
reviewed: 2026-12-06
review-by: 2027-03-06
---

**Claim.** In ADK Python 2.16.0 a sub-agent's `mode` sets how it collaborates. `chat` (the default) takes over the conversation through `transfer_to_agent` and keeps it: the next user message goes to whichever agent answered last. `task` can ask the user clarifying questions and hands back with `finish_task`. `single_turn` never talks to the user: the parent sees it as a tool named after the agent, and its result returns at once. An agent can have only one parent. `disallow_transfer_to_parent` alone returns control to the parent on the next turn; adding `disallow_transfer_to_peers` (on an agent with no sub-agents of its own) also leaves it with no transfer targets, so it gets no transfer tool at all.

**Limits.** Modes are documented for Python and Go only. Sticky transfer was observed with the default session handling; a custom agent or a different Runner setup can change who answers next.
