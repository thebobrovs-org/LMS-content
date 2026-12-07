---
id: claim/agent-framework-identities-2026-12
type: claim
status: proposed
title: "Identity, languages, licence and hosting of the main agent frameworks, December 2026"
scope: "LangGraph, LangChain, CrewAI, OpenAI Agents SDK, Claude Agent SDK, LlamaIndex, Pydantic AI, Strands Agents, Mastra and n8n, as their own repositories, docs and package indexes described them on 2026-12-07 (several pages through cached copies dated 2026-10-21 to 2026-12-06)"
sources:
  - "PyPI and npm metadata, retrieved 2026-12-07: langgraph 1.2.25 (MIT), langchain 1.5.2 (MIT), crewai 1.15.50, openai-agents 0.26.2 (MIT), claude-agent-sdk 0.2.190 (MIT), llama-index-core 0.14.26 (MIT), pydantic-ai 2.79.0 (MIT), strands-agents 1.69.0 (Apache-2.0), bedrock-agentcore 1.30.0 (Apache-2.0); npm @langchain/langgraph 1.7.7 (MIT), langchain 1.6.10 (MIT), @openai/agents 0.23.1 (MIT), @anthropic-ai/claude-agent-sdk 0.3.337 (licence \"SEE LICENSE IN README.md\"; its repository's LICENSE.md: \"All rights reserved. Use is subject to Anthropic's Commercial Terms of Service\"), @strands-agents/sdk 1.28.0 (Apache-2.0), @mastra/core 1.87.0 (Apache-2.0); llamaindex 0.12.1 (MIT, LlamaIndex.TS, last released 2025-12-02, no release since)"
  - "run-llama/LlamaIndexTS README, github.com/run-llama/LlamaIndexTS (retrieved 2026-12-07: \"LlamaIndex.TS (Deprecated)\"; \"This project is deprecated and no longer maintained\"); npm @llamaindex/workflow carries a deprecated notice pointing to the Python Workflows"
  - "LangChain docs, LangGraph overview and LangChain overview, docs.langchain.com/oss/python/langgraph/overview and /langchain/overview (retrieved 2026-12-07: \"low-level orchestration framework and runtime for long-running, stateful agents\"; durable execution, human-in-the-loop, memory; LangSmith Agent Server; \"LangChain's agents are built on top of LangGraph\"); run in langchain 1.5.2 on 2026-12-07: create_agent returned a CompiledStateGraph"
  - "crewAIInc/crewAI README, github.com/crewAIInc/crewAI (cached 2026-11-07: Python; Crews, Flows, agents with role, goal, backstory; CrewAI AMP; MIT; MCP/A2A support)"
  - "openai/openai-agents-python README, github.com/openai/openai-agents-python (cached 2026-10-28: agents, sandbox agents, handoffs, guardrails, sessions, tracing; provider-agnostic, Responses and Chat Completions plus 100+ other LLMs; JS/TS in openai-agents-js; MIT); openai-agents 0.26.2 run 2026-12-07: function_tool built the schema from the docstring, default model when none is given is an OpenAI model"
  - "Anthropic, Agent SDK overview and Hosting the Agent SDK, code.claude.com/docs/en/agent-sdk/overview and /hosting (retrieved 2026-12-07: Claude Code's tools, agent loop and context management as a library in Python and TypeScript; use governed by Anthropic's Commercial Terms; spawns a claude CLI subprocess; endpoints api.anthropic.com or a cloud provider such as Amazon Bedrock, Google Cloud's Agent Platform or Microsoft Foundry; Managed Agents for an Anthropic-hosted loop)"
  - "run-llama/llama_index and run-llama/workflows-py READMEs (cached 2026-11-05 and 2026-10-27: \"document processing platform for AI\"; the company's primary focus has shifted to LlamaParse, the OSS framework still available as an open toolkit; Workflows event-driven, async-first, step-based; deploy to LlamaParse, AWS Bedrock AgentCore or your own infrastructure; MIT) and developers.llamaindex.ai agent guide (FunctionAgent, ReActAgent, CodeActAgent, AgentWorkflow)"
  - "Pydantic AI overview, pydantic.dev/docs/ai/overview/ (cached 2026-12-06: typed agent loop, dependency injection via RunContext, structured output, Pydantic Graph, durable execution with Temporal, DBOS, Prefect and others, OpenTelemetry and Logfire, MCP; Pydantic Evals, including online evaluation of live traffic)"
  - "strands-agents/harness-sdk README (formerly sdk-python) and strandsagents.com/docs/user-guide/sdk/deploy/ (cached 2026-11-07, retrieved 2026-12-07: model-driven approach; Bedrock, Anthropic, OpenAI, Gemini providers; Python and TypeScript SDKs, Rust in developer preview; an evals SDK; Apache 2.0; deploy to AgentCore, Lambda, Fargate, App Runner, EKS, EC2, Docker, Kubernetes)"
  - "mastra-ai/mastra README (cached 2026-11-10: TypeScript; agents, graph workflows with .then/.branch/.parallel, memory, RAG, human-in-the-loop, evals, Studio; Apache 2.0 core with the Mastra Enterprise License for ee/ directories); Mastra Platform overview, mastra.ai/docs/mastra-platform/overview (retrieved 2026-12-07: hosted Studio and Server, deployed with mastra deploy)"
  - "n8n-io/n8n README (cached 2026-10-21: \"Fair-code platform to build and deploy AI agents and workflows\"; Sustainable Use License and n8n Enterprise License; self-hosted or cloud)"
touches:
  - adk/agent-framework-landscape
  - objective:adk/agent-framework-landscape#identify-frameworks
  - objective:adk/agent-framework-landscape#choose-framework
  - item:adk/agent-framework-landscape#core-abstractions
  - item:adk/agent-framework-landscape#when-not-adk
  - item:adk/agent-framework-landscape#claude-coding-agent
  - item:adk/agent-framework-landscape#google-cloud-team
  - item:adk/agent-framework-landscape#what-moves-easily
  - item:adk/agent-framework-landscape#shared-core
tags: [agents, frameworks, comparison]
terms: [LangGraph, LangChain, CrewAI, OpenAI Agents SDK, Claude Agent SDK, LlamaIndex, Pydantic AI, Strands Agents, Mastra, n8n]
related: [claim/runtimes-host-other-frameworks, claim/microsoft-agent-framework-succeeds-autogen-sk, claim/adk-identity-and-licence]
provenance:
  origin: authoring
  by: agent:claude
  model: claude-opus-5-5
  from: "planning/adk-development/topics/0.2-agent-framework-landscape.md"
reviewed: 2026-12-07
review-by: 2027-03-07
---

**Claim.** As of December 2026: LangGraph (MIT, Python and JavaScript) is a low-level graph orchestration framework with durable execution, hosted by LangSmith Deployment or yourself, and LangChain's `create_agent` is built on it. CrewAI (MIT, Python) organises role-playing agents into crews and Flows, with CrewAI AMP as its managed offering. The OpenAI Agents SDK (MIT, Python and TypeScript) is a lightweight agents-and-handoffs loop that calls itself provider-agnostic. The Claude Agent SDK (Python and TypeScript; the Python package is MIT and the TypeScript package proprietary, and all use is under Anthropic's Commercial Terms) embeds Claude Code's harness, runs Claude models only, and is self-hosted as a subprocess. LlamaIndex (MIT, Python; its TypeScript port LlamaIndex.TS is deprecated) offers agents and event-driven Workflows next to its document platform, LlamaParse, which is now the company's primary focus. Pydantic AI (MIT, Python) is a typed agent loop with durable-execution integrations. Strands Agents (Apache 2.0, Python and TypeScript, Rust in preview) is AWS's model-driven framework, deployable to AgentCore, Lambda, Fargate and others. Mastra (Apache 2.0 core, TypeScript) is a TypeScript agent and workflow stack, hosted yourself or on Mastra Platform. n8n is a fair-code, not open-source, low-code platform.

**Limits.** Versions, feature lists and hosting offers change monthly; review every 90 days. Several pages were read through cached copies up to six weeks old, and CrewAI's licence comes from its README (its PyPI metadata names none). No popularity figures are claimed.
