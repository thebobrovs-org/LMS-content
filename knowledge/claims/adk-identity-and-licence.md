---
id: claim/adk-identity-and-licence
type: claim
status: proposed
title: "ADK is an Apache 2.0, code-first agent framework in five languages that you run in your own process, model-agnostic and deployment-agnostic"
scope: "ADK as documented and packaged on 2026-12-07 (google-adk 2.16.0 for Python; the docs at adk-docs commit 1fb25c4, 2026-12-04)"
sources:
  - "google-adk 2.16.0 package metadata and README, pypi.org/project/google-adk/2.16.0/ (read from the installed package 2026-12-07: \"An open-source, code-first Python framework for building, evaluating, and deploying sophisticated AI agents\"; \"While optimized for Gemini, ADK is model-agnostic, deployment-agnostic, and compatible with other frameworks\"; classifier License :: OSI Approved :: Apache Software License; Requires-Python >=3.11; anthropic and litellm only in the extensions extra)"
  - "google-adk 2.16.0, adk --help and adk deploy --help (run 2026-12-07: commands api_server, conformance, create, deploy, eval, eval_set, generate_agent_card, migrate, optimize, run, telemetry, test, web; deploy targets agent_engine, cloud_run, docker, gke)"
  - "ADK documentation, home page and FAQ, github.com/google/adk-docs/blob/main/docs/index.md and docs/_includes/homepage/ (retrieved 2026-12-07: available in Python, TypeScript, Go, Java and Kotlin; \"deploy anywhere\": your own infrastructure or one-command deployment to Agent Runtime, Cloud Run or GKE)"
  - "ADK documentation, \"AI Models for ADK agents\" and \"Use Anthropic Claude models with ADK\", github.com/google/adk-docs/blob/main/docs/agents/models/index.md and anthropic.md (retrieved 2026-12-07: model strings for Gemini, Claude and Agent Platform models; connectors such as LiteLlm, Apigee, Ollama, vLLM, LiteRT-LM; Claude through the Anthropic API or Google Cloud with tools, sessions and callbacks unchanged; for Python an AnthropicLlm instance for the Anthropic API and a Claude instance for Google Cloud)"
  - "google-adk 2.16.0 source, google/adk/models/anthropic_llm.py (read 2026-12-07: class AnthropicLlm \"Integration with Claude models via the Anthropic API\"; class Claude(AnthropicLlm) \"Integration with Claude models served from Vertex AI\")"
  - "ADK documentation, \"Use the Visual Builder\", github.com/google/adk-docs/blob/main/docs/visual-builder/index.md (retrieved 2026-12-07: deprecated with the ADK Python v2.15.0 release)"
  - "google/adk-python README, github.com/google/adk-python (cached copy of 2026-10-28, retrieved 2026-12-07: Apache 2.0; links to adk-java, adk-kotlin, adk-go, adk-js; roughly bi-weekly releases)"
touches:
  - adk/what-adk-is-and-isnt
  - objective:adk/what-adk-is-and-isnt#define-adk
  - objective:adk/what-adk-is-and-isnt#name-non-goals
  - item:adk/what-adk-is-and-isnt#adk-in-one-line
  - item:adk/what-adk-is-and-isnt#deploy-targets
  - item:adk/what-adk-is-and-isnt#claude-requirement
  - item:adk/what-adk-is-and-isnt#who-hosts
  - item:adk/what-adk-is-and-isnt#no-developers
  - step:adk/what-adk-is-and-isnt:install-and-inspect
  - step:adk/what-adk-is-and-isnt:list-commands
  - step:adk/what-adk-is-and-isnt:list-deploy-targets
tags: [adk, frameworks, licensing]
terms: [ADK, agent framework, model-agnostic, Apache 2.0, adk deploy]
related: [claim/adk-2-ga-dates, claim/adk-builtin-tool-limitations, claim/runtimes-host-other-frameworks]
provenance:
  origin: authoring
  by: agent:claude
  model: claude-opus-5-5
  from: "planning/adk-development/topics/0.1-what-adk-is-and-isnt.md"
reviewed: 2026-12-07
review-by: 2027-03-07
---

**Claim.** ADK is an open-source, code-first agent framework published under Apache 2.0, in Python, TypeScript, Go, Java and Kotlin. It is a library you run in your own process: the model is a parameter (Gemini by name, Claude through ADK's Claude classes, `AnthropicLlm` on the Anthropic API or `Claude` on Google Cloud, others through LiteLLM and similar connectors), and `adk deploy` targets Agent Runtime (`agent_engine`, its former name), Cloud Run, GKE, or a plain Docker image. Its CLI runs, serves, evaluates and packages agents locally; it hosts nothing.

**Limits.** Some built-in tools (Google Search grounding, built-in code execution) need a `gemini-` model (see [claim/adk-builtin-tool-limitations](adk-builtin-tool-limitations.md)). The Python core install has no Anthropic or LiteLLM client; the `extensions` extra adds them. The Visual Builder in `adk web` is deprecated as of 2.15.0, and Agent Config YAML is experimental, so ADK is not a low-code tool. Feature coverage differs by language; Python gets most features first, and graph workflows are generally available in Python, TypeScript and Go and experimental in Kotlin (docs/graphs/index.md, tagged Kotlin v1.5.0) and Java (docs/graphs/retry.md, tagged Java v1.14.0; the Java API reference has a com.google.adk.workflow package), as of adk-docs 1fb25c4.
