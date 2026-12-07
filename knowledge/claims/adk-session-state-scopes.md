---
id: claim/adk-session-state-scopes
type: claim
status: proposed
title: "ADK session state keys are scoped by prefix and persist only through events and a persistent session service"
scope: "google-adk 2.16.0 Python, documentation retrieved 2026-12-06, observed with in-memory, SQLite and CLI-default session services"
sources:
  - "ADK documentation, \"State\", github.com/google/adk-docs/blob/main/docs/sessions/state.md (retrieved 2026-12-06: the prefixes and their scopes, {key?} templating, output_key, the warning against editing a fetched session)"
  - "ADK documentation, \"Session\", github.com/google/adk-docs/blob/main/docs/sessions/session/index.md (retrieved 2026-12-06: InMemorySessionService, DatabaseSessionService with the db extra, VertexAiSessionService)"
  - "ADK documentation, \"Rewind sessions for agents\", github.com/google/adk-docs/blob/main/docs/sessions/session/rewind.md (retrieved 2026-12-06: app and user state are not restored)"
  - "adk-python 2.16.0, src/google/adk/sessions/base_session_service.py (append_event: temp: keys applied to the running session and trimmed from the stored delta)"
touches:
  - adk/session-state-in-code
  - objective:adk/session-state-in-code#read-write-state
  - objective:adk/session-state-in-code#choose-state-scope
  - objective:adk/session-state-in-code#pick-session-service
  - item:adk/session-state-in-code#prefix-scopes
  - item:adk/session-state-in-code#services-by-stage
  - item:adk/session-state-in-code#feature-flag-scope
  - item:adk/session-state-in-code#gone-after-restart
  - item:adk/session-state-in-code#direct-edit-lost
  - item:adk/session-state-in-code#temp-next-turn
tags: [adk, state, sessions]
terms: [session state, session service, output_key]
provenance:
  origin: authoring
  by: agent:claude
  model: claude-opus-5-5
  from: "planning/adk-development/topics/3.1-session-state-in-code.md"
reviewed: 2026-12-06
review-by: 2027-03-06
---

**Claim.** A state key with no prefix belongs to one session, `user:` to every session of the same app and user, `app:` to every session of the app, and `temp:` to the current invocation only. Changes persist only when they arrive as an event's `state_delta` (through a tool or callback context, `output_key`, or `run_async(state_delta=...)`) and only as long as the session service keeps them: `InMemorySessionService` loses everything on restart, `DatabaseSessionService` (the `db` extra) and `VertexAiSessionService` (Google Cloud) do not.

**Observed.** In google-adk 2.16.0: a `user:` key written in one session appears in a new session for the same user and not for another user; a `temp:` key is visible later in the same invocation and absent afterwards; an `output_key` with the `temp:` prefix is not saved; editing a fetched session's `state` directly is lost; `DatabaseSessionService` with `sqlite+aiosqlite` kept state across two processes and needs the `db` extra (else an ImportError naming `google-adk[db]`); `adk run` without a URI writes `<agent>/.adk/session.db`; `rewind_async` restored session keys but left `user:` keys unchanged.

**Limits.** Keys set only through `create_session(state=...)` are not restored by a rewind (they read back as None). `VertexAiSessionService` was checked in source and documentation only; it needs a Google Cloud project with Agent Runtime.
