# ADK Development: path blueprint (TLDR)

**Path id (proposed):** `adk-development` · **Status:** MAP APPROVED (2026-12-06, Shachar) · topic plans approved (2026-12-06) · full build approved (2026-12-06, Shachar: build and publish every chapter, review at the end) · all chapters, the capstone and the path published (2026-12-07); end-of-path review by Shachar pending · chapter 0 Foundations added at the PO's request (2026-12-07) and published under the standing approval
**Topic ids (proposed):** `topics/adk/<slug>`
**Persona (SME):** [`personas/agentic-ai.md`](../../personas/agentic-ai.md) · **Audience reviewer:** [`personas/audience-python-developer.md`](../../personas/audience-python-developer.md)

**Audience:** software engineers who write Python every day (functions, type
hints, `async`, pytest, virtualenvs) and want to build, test and ship agents with
Google's Agent Development Kit. They have used an LLM API or chat app but have
not built an agent framework app end to end. Google Cloud is needed only from
chapter 7 (deploy); chapters 1 to 6 run on a free Gemini API key in Colab or locally.

**Prerequisites:** Python 3.11+ and basic `async`; a Gemini API key. Recommended
(linked, not repeated): Agentic Architect lessons `what-is-an-agent`,
`the-agent-loop`, `choosing-a-model`.

**Outcome (definition of done):** the learner can take a real task from an empty
folder to a deployed, evaluated, observable ADK agent: write tools the model uses
well, keep state and memory in the right scope, put deterministic control in
callbacks, plugins and graph workflows, connect MCP and A2A, gate risky actions on
a human, prove quality with `adk eval` in CI, and deploy to Agent Runtime or Cloud
Run with traces they can read.

## Why
The Agentic Architect path teaches *which* choice to make and why, at exam depth:
its ADK lessons (3.2 to 3.8) each give ADK one 35-minute lesson. Developers who
then open an editor hit everything that path leaves out: how the Runner and event
stream really work, state prefixes and session backends, tool errors and retries,
auth for tools, callbacks vs plugins, and above all **ADK 2.0's graph workflows**
(Python GA 19 May 2026), which changed how multi-agent systems are built and left
most tutorials on the web out of date. This path is the hands-on companion: same
platform, one level down, code first.

## What
ADK 2.x in **Python**: project anatomy and runtime, models and instructions,
tools (function, built-in, OpenAPI, MCP, authenticated, long-running, skills),
sessions, state, memory and artifacts, context compaction and caching, callbacks
and plugins, sub-agents and AgentTool, graph and dynamic workflows with retries
and human input, A2A, testing and evaluation (`adk eval`, user simulation,
rubrics, conformance), deployment (Agent Runtime, Cloud Run, GKE, Agents CLI),
observability and security in code. Optional elective: live and voice agents.

**Non-goals:** not an architecture or exam course (that is `gcp-agentic-architect`,
and this path links to it for the "which and why"); not low-code agents
(Gemini Enterprise, CX Agent Studio); not a TypeScript, Go, Java or Kotlin course
(asides only where the API differs); not prompt engineering in general.

## How
- **One running project, built chapter by chapter.** The learner builds an *IT
  helpdesk agent*: it answers from a knowledge base, files and looks up tickets,
  asks a human before a password reset, triages with sub-agents, and is evaluated
  and deployed at the end. Every chapter ends with the project one step further.
- **Labs are Colab notebooks we own** (`notebooks/adk-*.ipynb`), one per chapter,
  pinned to an ADK version, runnable with a free Gemini API key, each starting from
  the previous chapter's finished state. Google codelabs are linked as optional
  extra practice, mainly for the Google Cloud steps (deploy, A2A on Agent Runtime).
- **Lessons are shorter on concept, longer on code:** each topic is a sequence of
  `<Step>`s with code, one "what goes wrong" section (the bug a developer actually
  hits), and a quiz that asks the learner to predict what code does.
- **Overlap rule:** where the Architect path already teaches the concept, the
  lesson opens with a one-paragraph recap and a link, then goes straight to code.
- **Freshness:** ADK ships a minor release about every two weeks (2.15.1 on
  25 Nov 2026). Every API fact a lesson depends on (class names, CLI flags, criteria
  names, defaults) becomes a `knowledge/` record with a source and date; notebooks
  pin `google-adk==2.x.y`; a version bump means re-running notebooks, not hunting.
- **Simulations: few.** Reuse existing agentic-ai sims where they fit; build three
  new ones only where behaviour unfolds over time (event stream, callback chain,
  workflow run).

## Topic map

> Chapters run in build order. Levels are depth: L100 run it, L200 build with it,
> L300 design and integrate, L400 operate and harden. ★ = a hands-on step in the
> chapter notebook. "Overlap" names the Architect lesson it goes deeper than.
> Each topic has a plan in `topics/<id>-<slug>.md`. **Status:** chapter 0 Foundations (0.1, 0.2) is `published` (2026-12-07; conceptual, no notebook); chapters 1 to 7 (topics 1.1 to 7.3) are `published` (chapter 1 on 2026-12-06, chapters 2 to 7 on 2026-12-07), each with its chapter notebook `notebooks/adk-0N-<name>.ipynb`; the capstone (C.1) is `published` (2026-12-07) with `notebooks/adk-08-capstone.ipynb`; the elective is `deferred`.

### Ch 0 · Foundations: what ADK is and the alternatives (L100 to L200)

Added on 2026-12-07 at the PO's request: "we are missing what ADK is and what it is not as a chapter, what are the current market alternatives etc.. we should have chapter 0 - foundation". Conceptual: no notebook (each plan says why). In `paths/adk-development.mdx` it is level 1 (the schema numbers levels from 1), so chapters 1 to 7 and the capstone are levels 2 to 9 there. The topic map and plan file names keep their original ids (0.x, 1.1 to 7.3, C.1). Everything a learner sees uses the app's numbering, where Foundations is chapter 1: the lessons, the notebooks, and the headings and text inside the plan files were all shifted up by one (plan 2.1's heading reads 3.1). The two Foundations lessons name other chapters by title, not number.

| ID | Topic (`id`) | One-line goal | Overlap | Visual / lab |
|---|---|---|---|---|
| 0.1 | `what-adk-is-and-isnt` | Say what ADK provides, place it between the model and the runtime, and name what it is not and what fills each gap. | what-is-an-agent, google-agent-platform-map | figure · **published** |
| 0.2 | `agent-framework-landscape` | Compare ADK with LangGraph, CrewAI, the OpenAI and Claude agent SDKs, Microsoft Agent Framework, LlamaIndex, Pydantic AI, Strands, Mastra and low-code tools, and choose one for a project. | low-code-or-code | figure + three-framework code · **published** |

### Ch 1 · First agent and how ADK runs it (L100)

| ID | Topic (`id`) | One-line goal | Overlap | Visual / lab |
|---|---|---|---|---|
| 1.1 | `adk-project-anatomy` | Scaffold an agent project (Python and Agent Config YAML) and run it with `adk run`, `adk web` and `adk api_server`. | — | figure ★ |
| 1.2 | `runner-and-events` | Trace one request through Runner, invocation, events and the event loop, and read it in the dev UI's event and trace views. | the-agent-loop | **new sim `adk-event-stream`** ★ |
| 1.3 | `models-and-instructions` | Template instructions from state, set generation config and structured output, and swap Gemini for another model (LiteLLM, Claude, Gemma). | choosing-a-model | figure ★ |

### Ch 2 · Tools the model can use well (L200)

| ID | Topic (`id`) | One-line goal | Overlap | Visual / lab |
|---|---|---|---|---|
| 2.1 | `function-tools` | Write function tools whose name, docstring, types and return shape the model uses correctly, and fail in a way ADK can retry. | adk-agents-and-tools | reuse sim `adk-anatomy-explorer` ★ |
| 2.2 | `built-in-and-openapi-tools` | Add Google Search grounding, code execution and an OpenAPI toolset, and work around built-in tool limitations. | — | figure ★ |
| 2.3 | `mcp-toolsets` | Connect an MCP server (stdio and streamable HTTP) with a tool filter, and expose your own tools as an MCP server. | mcp-tools-and-integrations | reuse sim `mcp-routes-explorer` ★ |
| 2.4 | `authenticated-tools` | Give a tool API-key, service-account or user OAuth credentials and handle the consent pause. | agent-auth-oauth | reuse sim `oauth-consent-pause` ★ |
| 2.5 | `skills-for-adk-agents` | Package instructions and resources as a skill the agent loads only when needed. | customizing-coding-agents | figure ★ |

### Ch 3 · State, memory and artifacts (L200)

| ID | Topic (`id`) | One-line goal | Overlap | Visual / lab |
|---|---|---|---|---|
| 3.1 | `session-state-in-code` | Read and write state from instructions, tools and `output_key`, choose the `user:`/`app:`/`temp:` scope, and pick a session backend. | sessions-state-memory | reuse sim `state-scope-explorer` ★ |
| 3.2 | `memory-services` | Add long-term memory (in-memory, then Memory Bank) and choose preload or on-demand recall. | sessions-state-memory | reuse sim `memory-timeline-flow` ★ |
| 3.3 | `artifacts` | Save, version and load files (uploads, generated reports) with an ArtifactService instead of stuffing them into state. | — | figure ★ |
| 3.4 | `context-compaction-and-caching` | Measure a turn's context, then cut it with compaction and context caching without losing what the agent needs. | context-engineering | reuse sim `context-budget-explorer` ★ |

### Ch 4 · Deterministic control: callbacks and plugins (L300)

| ID | Topic (`id`) | One-line goal | Overlap | Visual / lab |
|---|---|---|---|---|
| 4.1 | `callbacks` | Use the six agent, model and tool callbacks to check, edit or short-circuit a call, and predict which one runs when. | adk-agents-and-tools | **new sim `callback-chain`** ★ |
| 4.2 | `plugins-and-apps` | Move cross-cutting policy (logging, PII redaction, rate limits) from per-agent callbacks into an App-wide plugin. | — | figure ★ |
| 4.3 | `human-confirmation` | Pause for a human with action confirmations and long-running tools, then resume the same run. | guardrails-model-armor-hitl | reuse sim `approval-gate-explorer` ★ |

### Ch 5 · Multi-agent systems and ADK 2.0 workflows (L300 to L400)

| ID | Topic (`id`) | One-line goal | Overlap | Visual / lab |
|---|---|---|---|---|
| 5.1 | `sub-agents-and-agent-tools` | Build a coordinator with sub-agents and AgentTools, write descriptions that route well, and scope each agent's context. | adk-agents-and-tools | figure ★ |
| 5.2 | `graph-workflows` | Build a Workflow of agent, tool and function nodes with code-evaluated routes and strict state boundaries; migrate a 1.x Sequential/Parallel/Loop agent. | multi-agent-orchestration | **new sim `workflow-run`** ★ (built separately; until it lands the lesson uses a graph figure and a worked trace) |
| 5.3 | `dynamic-workflows` | Write loops, branches, retries and timeouts in plain Python, nest sub-workflows, and pause a node for human input. | multi-agent-orchestration | figure ★ |
| 5.4 | `a2a-with-adk` | Expose an ADK agent over A2A and call a remote one, and say what crosses the boundary. | a2a-and-mcp | reuse sim `a2a-vs-mcp-flow` ★ + codelab |

### Ch 6 · Test and evaluate (L300)

| ID | Topic (`id`) | One-line goal | Overlap | Visual / lab |
|---|---|---|---|---|
| 6.0 | `local-dev-loop` | Reproduce a bug in adk web, find it in the events, state and a debugger, fix it with live agent reload, and save the conversation as an eval case. | adk-eval (Eval tab) | screenshots ★ |
| 6.1 | `testing-agents` | Unit-test tools and callbacks without a model, and catch regressions with recorded conformance baselines. | — | figure ★ |
| 6.2 | `adk-eval` | Write test files and evalsets, pick trajectory and response criteria with thresholds, and run `adk eval` in CI. | agent-eval-datasets, agent-eval-criteria | reuse sim `trajectory-match-explorer` ★ |
| 6.3 | `user-simulation-and-rubrics` | Evaluate multi-turn behaviour with a simulated user and rubric criteria, and read the efficiency metrics. | agent-eval-criteria | reuse sim `eval-case-explorer` ★ |

### Ch 7 · Ship and operate (L400, needs Google Cloud)

| ID | Topic (`id`) | One-line goal | Overlap | Visual / lab |
|---|---|---|---|---|
| 7.1 | `deploying-adk-agents` | Deploy the same agent to Agent Runtime and Cloud Run with managed sessions and memory, and promote it with Agents CLI. | deploying-agents, agents-cli | figure ★ + codelab |
| 7.2 | `tracing-adk-agents` | Turn on logging, OpenTelemetry traces and metrics, and use a trace to find a slow or repeated tool call. | agent-observability-troubleshooting | reuse sim `trace-waterfall-explorer` ★ + codelab |
| 7.3 | `securing-adk-agents` | Harden the agent in code: least-privilege tools, injection-resistant routing, Model Armor and safety settings, per-agent identity. | agent-threat-model, guardrails-model-armor-hitl | reuse sim `guardrail-layers-flow` ★ |
| 7.4 | `ci-cd-and-releases` | Generate a release pipeline with Agents CLI, gate it on the evalset, smoke-test each deploy (confirmation pause and resume included), and roll out and back on Cloud Run, Agent Runtime and GKE. | agents-cli, deploying-agents | figure ★ (`adk-07-cicd`) · **published** (2026-12-07; added after the FDE-readiness review; in the path it follows 7.1) |
| 7.5 | `operating-agents-in-production` | Set SLOs and alerts from ADK's metrics, price each invocation, absorb 429s, sample conversations into evals, and run an incident drill with a rollback and a runbook. | agent-observability-troubleshooting | figure ★ (`adk-07-operate`) · **published** (2026-12-07, added after the FDE-readiness review; chapter 8 order: after 7.2) |
| 7.6 | `a2a-in-production` | Deploy an A2A pair (procurement on Cloud Run, the coordinator on Agent Runtime) with ID-token auth, a versioned card with contract tests, Agent Registry discovery, and timeouts and fallbacks for a slow or dead remote agent. | a2a-and-mcp, agent-identity-and-access | figure ★ (`adk-07-a2a-prod`) · **published** (2026-12-07; added after the FDE-readiness review) |

### Elective · Live and voice agents (L300, optional, deferred to a later release)

| ID | Topic (`id`) | One-line goal | Overlap | Visual / lab |
|---|---|---|---|---|
| E.1 | `live-streaming-agents` | Run a bidirectional streaming agent and choose speech-to-speech or a cascade architecture. | — | figure ★ |
| E.2 | `voice-agent-tools-and-guardrails` | Use tools, session resumption and guardrails in a live session without breaking turn-taking. | — | figure ★ |

### Capstone (comes last)

| ID | Topic (`id`) | One-line goal | Visual / lab |
|---|---|---|---|
| C.1 | `capstone-helpdesk-agent` | Ship the helpdesk agent end to end: a workflow with a triage agent, MCP and authenticated tools, memory, a human gate, an evalset that passes in CI, deployed with traces, plus a short design note that links each choice to its lesson. | rubric + notebook `adk-08-capstone` · **published** |

**Size:** 27 topics (2 in Foundations) plus the capstone (the 2 elective topics come later).
Hands-on lessons run longer than the Architect path's: about 40 to 50 minutes
each plus a 45 to 60 minute chapter notebook, roughly 24 hours in all.

### How it maps to `paths/adk-development.mdx`
Same `layout: chapters` as `gcp-agentic-architect.mdx`: one `levels` entry per
chapter, titled by chapter: Foundations is level 1, chapters 1 to 7 are levels 2 to 8 and the
capstone is level 9 (the schema requires each level to equal its position, so there is no level 0;
the elective joins later).

## Overlap with the Agentic Architect path

| Architect lesson | What it teaches | What this path adds |
|---|---|---|
| 3.1 the-agent-loop | the loop as a concept | ADK's Runner, invocation and event objects (1.2) |
| 3.2 adk-agents-and-tools | LlmAgent, tools, sub-agents, callbacks in one lesson | a lesson each, with tool failure and retry (2.1), callback order (4.1), routing descriptions (5.1) |
| 3.3 sessions-state-memory | history vs state vs memory | scopes, backends, Memory Bank, artifacts in code (3.1 to 3.3) |
| 3.5 mcp-tools-and-integrations | which MCP option | wiring McpToolset, filters, serving MCP (2.3) |
| 3.6 a2a-and-mcp | A2A or MCP | exposing and consuming A2A in code (5.4) |
| 3.7 multi-agent-orchestration | which pattern | building graph and dynamic workflows, migration from 1.x (5.2, 5.3) |
| 3.8 context-engineering | find the biggest component | compaction and caching configured (3.4) |
| 4.2 / 4.4 eval datasets and criteria | golden sets, matching modes | `adk eval`, CI, user simulation, rubrics, conformance (6.x) |
| 4.3 / 4.5 deploy, observability | where to run, reading a trace | deploying and instrumenting the same agent (7.1, 7.2) |
| 5.x security | threats and Google controls | the controls applied in code (2.4, 4.x, 7.3) |

New ground the Architect path does not cover: project anatomy and Agent Config,
built-in and OpenAPI tools, skills, artifacts, plugins, testing without a model,
conformance tests, live and voice agents.

## What comparable courses do (input, 2026-12-06)

- **Google ADK docs** (adk.dev): Build (agents, graph workflows, multi-agent, models) → Run (runtime, deploy, observability, evaluation, safety) → Components (tools, skills, artifacts, human input, callbacks, plugins, context, A2A, live). This path follows the same arc in build order.
- **Kaggle × Google 5-Day AI Agents Intensive** (ADK, two notebooks a day): agents and architectures → tools (incl. MCP, human approval) → sessions and memory (incl. compaction) → observability and evaluation → A2A and deployment, then an optional capstone. Closest model for the notebook-per-chapter format; it predates ADK 2.0 workflows.
- **Google Skills "Build intelligent agents with ADK"** (6 h 45 min, intermediate, with a challenge lab and skill badge) and the **DataCamp ADK track** (5 courses, ~8 h: first agent → optimize behaviour → tools → memory and state). Both stop before evaluation, deployment and workflows, which is where this path spends its second half.
- **DeepLearning.AI "Building Live Voice Agents with Google's ADK"** (~1 h 15 min): the only course on live agents, which supports keeping voice as an elective.
- **Google codelabs** to link as extra practice: ADK from basics to multi-tool agents; deploy, manage and observe an ADK agent on Cloud Run; multi-agent A2A on Agent Runtime; data-driven agent evaluation; Agents CLI from development to production.

Gap these leave, which this path fills: almost no course teaches ADK 2.0 graph
workflows, testing without a model, or evaluation in CI, and none carries one
project from first agent to a deployed, evaluated system.

## Decisions
Items 1 to 7 were signed off as recommended on 2026-12-06.

1. ✅ **Language: Python only**, with short asides where TypeScript, Go or Java differ. Python is where ADK features land first and where the audience is.
2. ✅ **Labs: our own Colab notebooks**, one per chapter, on a free Gemini API key, with codelabs as optional extras. The alternative (codelabs only, as in the Architect path) is cheaper to build but cannot carry one project through the path. Own notebooks chosen.
3. ✅ **Elective live and voice chapter: deferred.** Ship chapters 1 to 7 plus the capstone first.
4. ✅ **No exam alignment.** There is no ADK certification; the path links to the Architect path for exam prep.
5. ✅ **Running project: an IT helpdesk agent.** It needs tools, auth, a human gate, triage and data, so every chapter has something real to add. Alternatives: a trip planner or a research assistant.
6. ✅ **Audience persona:** add `personas/audience-python-developer.md` so the audience reviewer checks lessons against this reader. Added in the planning PR.
7. ✅ **Build order:** blueprint PR (this file into `planning/adk-development/path.md`), then a plan per topic, then chapter by chapter with sign-off, notebooks built with their chapter.

## Sources (read 2026-12-06)
- ADK docs, navigation and features: https://adk.dev/
- ADK 2.0 vs 1.x (release dates, breaking changes): https://adk.dev/2.0/
- Why we built ADK 2.0: https://developers.googleblog.com/en/why-we-built-adk-20/
- ADK evaluation (criteria, user simulation, conformance): https://adk.dev/evaluate/
- Skills for ADK agents: https://developers.googleblog.com/en/developers-guide-to-building-adk-agents-with-skills/
- google-adk on PyPI (2.15.1, 25 Nov 2026): https://pypi.org/project/google-adk/2.5.0/
- Kaggle 5-Day AI Agents Intensive summary: https://www.kdnuggets.com/what-i-learned-from-kaggle-googles-free-agentic-ai-course
- Google Skills ADK course: https://www.cloudskillsboost.google/course_templates/1382
- DataCamp ADK track: https://www.datacamp.com/tracks/develop-agents-with-agent-development-kit-adk
- DeepLearning.AI live voice agents with ADK: https://deeplearning.ai/short-courses/building-live-voice-agents-with-googles-adk
- Codelabs: https://codelabs.developers.google.com/multi-tools-ai-agent-adk · https://codelabs.developers.google.com/deploy-manage-observe-adk-cloud-run · https://codelabs.developers.google.com/adk-a2a-agent-runtime · https://codelabs.developers.google.com/agents-cli-agent-platform/agents-cli-agent-platform

## Open questions (resolve while writing lessons)
1. **Pinned ADK version.** Pick the `google-adk` 2.x version the notebooks pin when chapter 1 is built, and record it in `fact/adk-python-version-pin`.
2. **Colab without Google Cloud.** Steps that need Cloud (OAuth in 2.4, Memory Bank in 3.2, all of chapter 7) need a fallback or a clear "needs billing" note.
3. **Notebook naming.** `notebooks/adk-0N-<slug>.ipynb`, one per chapter; confirm the validator accepts them.
4. **API names to verify** before each lesson (flagged in its plan): `output_schema` with tools, LLM modes, deploy subcommands after the Agent Runtime rename, model stubbing for tests.
