---
id: claim/multimodal-embeddings-shared-space
type: claim
status: proposed
title: "Google's multimodal embedding models put text, image and video embeddings in one semantic space"
scope: "gemini-embedding-2 and multimodalembedding@001 on the Gemini platform, as documented on 2026-12-08"
sources:
  - "Google Cloud, \"Get multimodal embeddings\", https://docs.cloud.google.com/vertex-ai/generative-ai/docs/embeddings/get-multimodal-embeddings (retrieved 2026-12-08: models gemini-embedding-2 and multimodalembedding@001; image and text embedding vectors are in the same semantic space with the same dimensionality, usable interchangeably to search images by text or video by image; video embeddings returned per segment with startOffsetSec and endOffsetSec)"
  - "Google Cloud, \"Vector Search overview\", https://docs.cloud.google.com/gemini-enterprise-agent-platform/build/vector-search/overview (retrieved 2026-12-08: built on the ScaNN algorithm)"
touches:
  - agentic-ai/rag-pipelines
  - item:agentic-ai/rag-pipelines#multimodal-embeddings-video
tags: [embeddings, retrieval]
terms: [multimodal embeddings, Vector Search]
provenance:
  origin: authoring
  by: agent:claude
  model: claude-opus-5-5
  from: "exam coverage review of the GCP Agentic Architect path"
reviewed: 2026-12-08
review-by: 2027-03-08
---

**Claim.** Text, image and video embeddings from the multimodal models share one vector space, so a text query can retrieve images or video segments by nearest-neighbour search in Vector Search.

**Limits.** Limits per request (frames, tokens) differ by model.
