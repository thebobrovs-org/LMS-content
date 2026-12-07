---
id: claim/adk-workflow-tool-nodes-and-eval
type: claim
status: proposed
title: "Workflow code can run an ADK tool as a node; such a call emits no function call, so adk eval leaves it out of the tool trajectory"
scope: "ADK Python 2.16.0 dynamic workflow nodes calling ctx.run_node on a BaseTool, evaluated with adk eval, read and run on 2026-12-07"
sources:
  - "Google, adk-python 2.16.0, src/google/adk/workflow/_tool_node.py (read 2026-12-07: a node that wraps an ADK tool, runs it with the node's context and the plugin tool callbacks, maps a dict input to the tool's arguments)"
  - "Google, adk-python 2.16.0, src/google/adk/evaluation/eval_case.py (read 2026-12-07: get_all_tool_calls collects the function_call parts of the invocation's events and drops only adk_request_confirmation and the auth request call)"
  - "ADK documentation, \"Dynamic workflows\", github.com/google/adk-docs/blob/main/docs/graphs/dynamic.md (retrieved 2026-12-07: ctx.run_node runs a node or a callable that can be built into one)"
  - "ADK documentation, \"Graph workflows\", github.com/google/adk-docs/blob/main/docs/graphs/index.md (retrieved 2026-12-07: a node can be an agent, a tool or another workflow)"
  - "Run on google-adk 2.16.0 with a scripted model (2026-12-07): ctx.run_node(get_device_tool, {\"device_id\": ...}) on an OpenAPIToolset tool with an API key scheme returned the API's JSON; an App plugin's after_tool_callback fired for it; the trace showed it as an invoke_node span, not execute_tool; adk eval ran an App whose root_agent is a Workflow, and the eval cases whose runs made only such calls reported actual_tool_calls (none) and passed tool_trajectory_avg_score with an empty expected list; with the ownership check removed, the same case paused and reported actual_tool_calls adk_request_input(...), failing tool_trajectory_avg_score with 0.0"
touches:
  - adk/capstone-helpdesk-agent
  - objective:adk/capstone-helpdesk-agent#ship-end-to-end
  - item:adk/capstone-helpdesk-agent#trajectory-empty
tags: [adk, workflows, evaluation]
terms: [ctx.run_node, tool node, tool_trajectory_avg_score, adk eval]
related: [claim/adk-eval-cli-behaviour, claim/adk-workflow-node-inputs]
provenance:
  origin: authoring
  by: agent:claude
  model: claude-opus-5-5
  from: "planning/adk-development/topics/C.1-capstone-helpdesk-agent.md"
reviewed: 2026-12-07
review-by: 2027-03-07
---

**Claim.** In ADK Python 2.16.0 a dynamic workflow node can run a tool directly with `await ctx.run_node(tool, {...args})`. The call uses the tool's own auth (for example an `OpenAPIToolset` API key scheme) and runs the App's plugin tool callbacks (agent-level tool callbacks do not apply, since no agent owns it), and its trace span is `invoke_node <tool>`. The tool node emits `Event(output=...)`, not a function call and response, and `adk eval` builds the actual tool trajectory from the function calls in the run's events, so the call is left out: an eval case whose run makes only such calls scores 1.0 on `tool_trajectory_avg_score` against an empty expected list (with the default EXACT match). `adk eval` runs an `App` whose root is a `Workflow`.

**Limits.** Being emitted by workflow code is not what keeps a call out: a `RequestInput` pause emits an `adk_request_input` function call, which the trajectory does include, so a case that pauses fails against an empty expected list. `_ToolNode` is a private class; the public route is passing the tool to `ctx.run_node` or as a graph node. Checked with function and OpenAPI tools only.
