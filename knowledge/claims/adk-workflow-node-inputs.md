---
id: claim/adk-workflow-node-inputs
type: claim
status: proposed
title: "In an ADK workflow a node receives only its predecessor's output, and agent nodes are cloned as single-turn agents that see no history"
scope: "ADK Python 2.16.0 Workflow, read and run on 2026-12-06"
sources:
  - "Google, adk-python 2.16.0, src/google/adk/workflow/utils/_workflow_graph_utils.py (read 2026-12-06: build_node clones each LlmAgent, defaults it to mode single_turn and include_contents='none' unless set)"
  - "ADK documentation, \"Build graph routes for agent workflows\", github.com/google/adk-docs/blob/main/docs/graphs/routes.md (retrieved 2026-12-06: agent nodes default to single_turn; a chat agent only directly after START; output, message and state on events)"
  - "ADK documentation, \"Data handling\", github.com/google/adk-docs/blob/main/docs/graphs/data-handling.md (retrieved 2026-12-06: node_input, typed inputs)"
  - "Run on google-adk 2.16.0 with a scripted model (2026-12-06): a reply agent saw one message, the previous node's output; a router that returned Event(route=...) without output passed None and the next typed node failed validation; a before_model_callback set on the agent after building the Workflow never ran; a node_input annotated with a pydantic model was built from the previous node's dict"
touches:
  - adk/graph-workflows
  - objective:adk/graph-workflows#pass-data
  - item:adk/graph-workflows#what-node-receives
  - item:adk/graph-workflows#router-must-pass-output
tags: [adk, workflows]
terms: [node_input, Event, output, single_turn, include_contents]
related: [concept/adk-graph-workflow]
provenance:
  origin: authoring
  by: agent:claude
  model: claude-opus-5-5
  from: "planning/adk-development/topics/5.2-graph-workflows.md"
reviewed: 2026-12-06
review-by: 2027-03-06
---

**Claim.** In ADK Python 2.16.0 each node gets the previous node's output as `node_input`, coerced to its annotation (a pydantic model is built from a dict). A router must set `output` on the event it returns, or the next node receives `None`. When the `Workflow` is built, each agent node is cloned, set to `single_turn` and given `include_contents="none"`, so it sees only its input, not the conversation; changing the original agent object afterwards has no effect on the graph.

**Limits.** An agent node can opt back into history by setting `include_contents` explicitly, and a `chat`-mode agent is allowed only directly after `START`.
