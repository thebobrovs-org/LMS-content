---
id: concept/adk-graph-workflow
type: concept
status: proposed
title: "An ADK 2.0 Workflow is a graph of nodes where code chooses the path and agents do the steps that need judgement"
scope: "ADK Python 2.16.0 google.adk.Workflow, as documented and run on 2026-12-06"
sources:
  - "ADK documentation, \"Graph-based agent workflows\", github.com/google/adk-docs/blob/main/docs/graphs/index.md (retrieved 2026-12-06: Workflow(name, edges=[('START', ...)]), functions as nodes, a router returning Event(route=...), the routing dict)"
  - "ADK documentation, \"Build graph routes for agent workflows\", github.com/google/adk-docs/blob/main/docs/graphs/routes.md (retrieved 2026-12-06: sequences, branches, JoinNode fan-in, nested workflows, one terminal output, routed back-edges)"
  - "Google, adk-python 2.16.0, src/google/adk/workflow/_graph.py and _join_node.py (read 2026-12-06: tuple fan-out, routing maps, DEFAULT_ROUTE, the join's output keyed by predecessor name)"
  - "Run on google-adk 2.16.0 with a scripted model (2026-12-06): a three-way triage graph with a code router, a one-second parallel lookup joined by JoinNode, an unconditional cycle refused at build time, two terminal outputs raising WorkflowConfigurationError, an unmatched route with no DEFAULT_ROUTE ending the branch with only a logged warning"
  - "Google, adk-python 2.16.0, src/google/adk/workflow/_graph.py, get_next_pending_nodes (read 2026-12-07: edges with no route tag always trigger; default-route nodes are added only when no specific route matched; the unmatched-route warning)"
  - "Run on google-adk 2.16.0 (2026-12-07): the triage graph with function stand-ins; with no DEFAULT_ROUTE edge an unmatched route logged the warning and ran nothing; with an extra unlabelled edge from the router to a function returning None, that function ran on every ticket, the unmatched route then ended with no warning, and no second terminal output was reported"
touches:
  - adk/graph-workflows
  - objective:adk/graph-workflows#build-workflow
  - objective:adk/graph-workflows#route-in-code
  - item:adk/graph-workflows#node-edge-route
  - item:adk/graph-workflows#what-moves-to-code
  - item:adk/graph-workflows#fixed-branches
  - item:adk/graph-workflows#unmatched-route
  - item:adk/graph-workflows#unlabelled-edge-hides-unmatched
  - checkpoint:workflow-run/observe-unmatched-route
tags: [adk, workflows]
terms: [Workflow, node, edge, route, JoinNode, DEFAULT_ROUTE]
related: [claim/adk-template-workflows-deprecated, claim/adk-workflow-node-inputs]
provenance:
  origin: authoring
  by: agent:claude
  model: claude-opus-5-5
  from: "planning/adk-development/topics/5.2-graph-workflows.md"
reviewed: 2026-12-06
review-by: 2027-03-06
---

**Concept.** A `Workflow` is declared as edges between nodes, starting at `START`. A node is a function, an agent or another workflow. A function that returns `Event(route="x", output=...)` picks the next branch through a dict of route names to nodes: edges labelled with the emitted route run, unlabelled edges always run, and a `DEFAULT_ROUTE` edge runs only when no label matches. A tuple of nodes fans out in parallel and a `JoinNode` waits for all of them, outputting a dict keyed by predecessor name.

**Worked example.** Help desk triage: `classify` (an agent with an `output_schema`) feeds `route_ticket` (a function), which sends `access` to one reply agent, fans `hardware` out to an asset lookup and a warranty check, and sends everything else to a general reply. The path is fixed in code and testable without a model.

**Limits.** A workflow may produce at most one terminal output. A route with no matching edge and no default ends the branch without an exception; ADK only logs a warning ("... none were matched by the emitted route(s) ... The branch will end."). A `JoinNode`'s dict lists predecessors in completion order, so read it by key.
