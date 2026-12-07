---
id: claim/adk-plugin-precedence
type: claim
status: proposed
title: "ADK plugins run before agent callbacks, in list order, and the first returned value ends the chain"
scope: "ADK Python plugins registered on an App, as documented on 2026-12-06 and observed in google-adk 2.16.0"
sources:
  - "ADK documentation, \"Plugins\", github.com/google/adk-docs/blob/main/docs/plugins/index.md (retrieved 2026-12-06: sections \"Register Plugin class\" (App(plugins=...), Runner(plugins=...) deprecated, both raise ValueError) and \"Build workflows with Plugins\" (precedence over agent callbacks, list order, unique names, exceptions as RuntimeError))"
  - "google-adk 2.16.0 source, src/google/adk/plugins/plugin_manager.py (_run_callbacks: early exit on the first non-None value; RuntimeError from the plugin's exception; duplicate names raise ValueError) and apps/app.py (App fields and name validation), read 2026-12-06"
touches:
  - adk/plugins-and-apps
  - objective:adk/plugins-and-apps#predict-precedence
  - objective:adk/plugins-and-apps#write-plugin
  - item:adk/plugins-and-apps#plugin-order
  - item:adk/plugins-and-apps#plugin-returns-value
  - item:adk/plugins-and-apps#two-plugins-order
  - item:adk/plugins-and-apps#where-plugins-go
  - step:adk/plugins-and-apps:precedence-demo
  - step:adk/plugins-and-apps:register-on-app
tags: [adk, plugins, callbacks]
terms: [plugin, BasePlugin, App, precedence, on_user_message_callback]
related: [claim/adk-callback-short-circuit]
provenance:
  origin: authoring
  by: agent:claude
  model: claude-opus-5-5
  from: "planning/adk-development/topics/4.2-plugins-and-apps.md"
reviewed: 2026-12-06
review-by: 2027-03-06
---

**Claim.** For each hook point, ADK runs the App's plugins first, in the order of `App.plugins`, then the agent's own callback. The first plugin that returns a value other than `None` ends the chain: later plugins and the agent's callback are skipped and, for a before-hook, so is the step. In Python, plugins belong on `App(plugins=...)`; `Runner(plugins=...)` is deprecated.

**Observed.** In google-adk 2.16.0, a plugin `before_tool_callback` returning a dict for `reset_password` meant the agent's `before_tool_callback` did not run and the model received the plugin's dict; for a tool the plugin ignored, both ran, plugin first. Plugins share one `LlmRequest`, so a plugin listed after a redacting plugin saw the redacted text and one listed before it saw the original. A plugin `on_user_message_callback` returning a new message changed the message the session stored and stopped later plugins' `on_user_message_callback`. `Runner(plugins=...)` emitted a `DeprecationWarning`; passing `app` and `plugins` raised `ValueError`; two plugins named `logging_plugin` raised `ValueError: Plugin with name 'logging_plugin' already registered.`; an exception in a plugin reached the caller as `RuntimeError` with the original as `__cause__`. `Runner(app=app).app_name` is the App's name.

**Limits.** The plugin chain stops on any value other than `None`, but for agent and model hooks the agent's own callbacks are skipped only when the plugins' value is truthy (`base_agent.py` checks `if not callback_content`); a plugin returning a falsy non-`None` value there stops later plugins without skipping the agent's callback. Tool hooks check `is None` at both levels. Plugin hook parameters differ from agent callbacks: `tool_args` for `args`, `result` for `tool_response` in `after_tool_callback`, and agent hooks also receive `agent` (`plugins/base_plugin.py`). `on_agent_error_callback` and `on_run_error_callback` run on every plugin and only observe. `adk web` and `adk api_server` load a module-level `app` before `root_agent`, and `--extra_plugins` appends plugins by import path (a class is created with `name=<import path>`).
