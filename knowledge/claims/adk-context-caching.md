---
id: claim/adk-context-caching
type: claim
status: proposed
title: "ADK context caching caches an identical request prefix for Gemini and needs a stable instruction"
scope: "google-adk 2.16.0 Python and the Gemini API documentation retrieved 2026-12-06; cache hits not observed (needs a Gemini API key or Google Cloud and a prefix above the model minimum)"
sources:
  - "ADK documentation, \"Context caching with Gemini\", github.com/google/adk-docs/blob/main/docs/context/caching.md (retrieved 2026-12-06: ContextCacheConfig on the App, experimental, min_tokens, ttl_seconds, cache_intervals, static_instruction)"
  - "adk-python 2.16.0, src/google/adk/models/gemini_context_cache_manager.py (fingerprint of system instruction, tools and leading contents; first request only fingerprinted; minimum 2,048 tokens for Gemini 2.5 and 4,096 for Gemini 3; warning for models without explicit caching)"
  - "Gemini API documentation, \"Context caching\", ai.google.dev/gemini-api/docs/caching (retrieved 2026-12-06: implicit caching on by default for Gemini 2.5 and newer, discounted rate for cached input)"
touches:
  - adk/context-compaction-and-caching
  - objective:adk/context-compaction-and-caching#configure-caching
  - item:adk/context-compaction-and-caching#cache-prefix
  - item:adk/context-compaction-and-caching#big-stable-instruction
  - item:adk/context-compaction-and-caching#timestamp-first
tags: [adk, context, caching, gemini]
terms: [context caching, static_instruction]
provenance:
  origin: authoring
  by: agent:claude
  model: claude-opus-5-5
  from: "planning/adk-development/topics/3.4-context-compaction-and-caching.md"
reviewed: 2026-12-06
review-by: 2027-03-06
---

**Claim.** `ContextCacheConfig` on the App lets ADK create explicit Gemini caches for the part of a request that repeats: system instruction, tools and leading contents. The first request only records a fingerprint; a cache is created when the same prefix comes back, if it reaches `min_tokens` and the model minimum. A templated or time-varying instruction breaks the prefix; with `static_instruction` set, ADK sends that fixed text as the system instruction and moves the templated instruction into the contents.

**Observed.** In google-adk 2.16.0 with a scripted model: with `static_instruction` the system instruction held the fixed rules and the templated instruction appeared as request content after the history. No cache was created offline (`cached_content_token_count` was None), as expected without Gemini.

**Limits.** Cache hits and savings were not measured. The minimum sizes and the Gemini 4 implicit-only behaviour come from source and the Gemini API documentation.
