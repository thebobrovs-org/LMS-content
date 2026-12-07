---
id: claim/adk-artifact-versions
type: claim
status: proposed
title: "ADK artifacts are versioned binary parts stored by an artifact service, scoped to a session or, with user:, to the user"
scope: "google-adk 2.16.0 Python with InMemoryArtifactService and a scripted model; GcsArtifactService from source and documentation, retrieved 2026-12-06"
sources:
  - "ADK documentation, \"Artifacts\", github.com/google/adk-docs/blob/main/docs/artifacts/index.md (retrieved 2026-12-06: save_artifact and load_artifact, versions from 0, latest by default, session and user: namespaces, InMemoryArtifactService and GcsArtifactService)"
  - "adk-python 2.16.0, src/google/adk/plugins/save_files_as_artifacts_plugin.py (uploaded inline_data saved by display_name and replaced with an Uploaded Artifact placeholder, 20 MB limit)"
  - "adk-python 2.16.0, src/google/adk/agents/context.py (save_artifact records artifact_delta; Artifact service is not initialized error)"
touches:
  - adk/artifacts
  - objective:adk/artifacts#save-load-artifact
  - objective:adk/artifacts#choose-artifact-or-state
  - item:adk/artifacts#artifact-vs-state
  - item:adk/artifacts#artifact-versions
  - item:adk/artifacts#where-log-goes
  - item:adk/artifacts#wrong-version
  - item:adk/artifacts#user-scoped-file
tags: [adk, artifacts]
terms: [artifact, artifact service]
provenance:
  origin: authoring
  by: agent:claude
  model: claude-opus-5-5
  from: "planning/adk-development/topics/3.3-artifacts.md"
reviewed: 2026-12-06
review-by: 2027-03-06
---

**Claim.** An artifact is a named `types.Part` with binary data, kept by an artifact service rather than in session state. Each save of the same filename creates a new version numbered from 0, and a load without a version returns the latest. A filename with the `user:` prefix is shared by every session of that user. Saves are recorded on the event as `artifact_delta`.

**Observed.** In google-adk 2.16.0: with `SaveFilesAsArtifactsPlugin` on the App, an uploaded 1.8 MB log was stored as an artifact and the stored user message held only `[Uploaded Artifact: "vpn.log"]`; a tool read it with `load_artifact`; saving a report twice produced versions 0 and 1 and loading without a version returned version 1; a `user:` artifact was listed from a new session of the same user; calling `save_artifact` with no artifact service raised `ValueError: Artifact service is not initialized.`

**Limits.** A load by the plain name looks only in the session's namespace, with no fallback to the user's: a user-scoped file is saved and loaded by its `user:` name (checked in the in-memory service's source). `GcsArtifactService` (Google Cloud Storage) was checked in source and documentation only. The plugin leaves an internal state key behind in 2.16.0.
