---
id: claim/runtimes-host-other-frameworks
type: claim
status: proposed
title: "Agent Runtime and Bedrock AgentCore are framework-neutral: Agent Runtime hosts LangGraph and others, AgentCore hosts ADK"
scope: "Google Cloud Agent Runtime and Amazon Bedrock AgentCore documentation as retrieved on 2026-12-07"
sources:
  - "Google Cloud, Agent Runtime overview, docs.cloud.google.com/gemini-enterprise-agent-platform/build/runtime (last updated 2026-12-04, retrieved 2026-12-07 from a cached copy of 2026-12-05: \"fully-managed, opinionated runtime\"; support levels: full integration for Agent Development Kit (ADK); Agent Platform SDK integration (managed per-framework templates) for LangChain, LangGraph, AG2 and LlamaIndex; custom template for CrewAI and custom frameworks; any language and framework that can be containerized and follows the runtime contract)"
  - "AWS, \"What is Amazon Bedrock AgentCore?\", docs.aws.amazon.com/bedrock-agentcore/latest/devguide/what-is-bedrock-agentcore.html (retrieved 2026-12-07 from a cached copy of 2026-12-06: \"an agentic platform for building, deploying, and operating highly effective agents securely at scale using any framework and foundation model\"; services Runtime, Memory, Gateway, Identity, Observability, Code Interpreter, Browser, Policy, Evaluations; Runtime lists Google ADK and OpenAI Agents SDK besides CrewAI, LangGraph, LlamaIndex and Strands Agents)"
touches:
  - adk/what-adk-is-and-isnt
  - adk/agent-framework-landscape
  - objective:adk/agent-framework-landscape#separate-framework-runtime
  - item:adk/agent-framework-landscape#runtime-is-separate
  - item:adk/agent-framework-landscape#langgraph-on-gcp
  - item:adk/agent-framework-landscape#aws-shop
tags: [agents, runtimes, frameworks, google-cloud, aws]
terms: [agent runtime, Bedrock AgentCore, framework, runtime contract]
related: [claim/agent-runtime-formerly-agent-engine, claim/adk-identity-and-licence]
provenance:
  origin: authoring
  by: agent:claude
  model: claude-opus-5-5
  from: "planning/adk-development/topics/0.2-agent-framework-landscape.md"
reviewed: 2026-12-07
review-by: 2027-03-07
---

**Claim.** The framework and the managed runtime are separate choices. Google Cloud's Agent Runtime gives ADK full integration, deploys LangChain, LangGraph, AG2 and LlamaIndex agents through Agent Platform SDK templates, and runs CrewAI or any other framework through a custom template or a container that follows its runtime contract. Amazon Bedrock AgentCore says it works with any framework and model, and its Runtime lists Google ADK and the OpenAI Agents SDK alongside Strands, LangGraph, CrewAI and LlamaIndex.

**Limits.** "Supported" means different depths: only ADK gets Agent Runtime's full integration (for example `adk deploy` wiring in Agent Platform Sessions and Memory Bank). Both pages were read through cached copies made one to two days before retrieval. Review every 90 days.
