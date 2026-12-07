---
id: claim/adk-mcp-toolset-transports
type: claim
status: proposed
title: "An ADK McpToolset reaches a server over stdio or streamable HTTP, and a toolset that fails to connect leaves the agent running without its tools"
scope: "google-adk 2.16.0 with the [mcp] extra (mcp 2.3.0), as documented and run on 2026-12-06 and 2026-12-07"
sources:
  - "ADK documentation, \"Model Context Protocol tools\", github.com/google/adk-docs/blob/main/docs/tools-custom/mcp-tools/index.md (retrieved 2026-12-07: the [mcp] extra; McpToolset must be defined synchronously in agent.py for deployed agents; StdioConnectionParams, StreamableHTTPConnectionParams, SseConnectionParams; tool_filter; close())"
  - "ADK documentation, \"Agent-exposed MCP server\", github.com/google/adk-docs/blob/main/docs/tools-custom/mcp-tools/agent-as-server.md (retrieved 2026-12-07: to_mcp_server(agent))"
  - "Model Context Protocol, Specification 2025-06-18, Transports, github.com/modelcontextprotocol/modelcontextprotocol/blob/main/docs/specification/2025-06-18/basic/transports.mdx (retrieved 2026-12-07: stdio and streamable HTTP; streamable HTTP replaces HTTP+SSE)"
  - "google-adk 2.16.0, src/google/adk/tools/mcp_tool/mcp_session_manager.py and mcp_toolset.py, and mcp 2.3.0 mcp/client/stdio.py (read 2026-12-07: 5 second default timeouts; sse_read_timeout 300; stdio servers inherit only HOME, LOGNAME, PATH, SHELL, TERM and USER on POSIX plus the env passed)"
  - "google-adk 2.16.0, run against a local MCP server in notebooks/adk-02-tools.ipynb part 3 (2026-12-06: tools listed over stdio and HTTP; tool_filter; the log \"will run without the tools from toolset McpToolset, which failed to load\"; the to_mcp_server tool named after the agent with one request parameter)"
touches:
  - adk/mcp-toolsets
  - objective:adk/mcp-toolsets#connect-mcp
  - objective:adk/mcp-toolsets#filter-mcp-tools
  - objective:adk/mcp-toolsets#serve-mcp
  - item:adk/mcp-toolsets#stdio-env-key
  - item:adk/mcp-toolsets#silent-tool-loss
  - item:adk/mcp-toolsets#stdio-env
  - step:adk/mcp-toolsets:http-server
tags: [adk, mcp, tools]
terms: [mcp toolset, stdio transport, streamable http, tool_filter, to_mcp_server]
related: [concept/a2a-vs-mcp, concept/google-cloud-mcp-servers]
provenance:
  origin: authoring
  by: agent:claude
  model: claude-opus-5-5
  from: "planning/adk-development/topics/2.3-mcp-toolsets.md"
reviewed: 2026-12-07
review-by: 2027-03-07
---

**Claim.** One `McpToolset` connects to one MCP server, either by starting it as a child process over stdio (`StdioConnectionParams`) or by URL over streamable HTTP (`StreamableHTTPConnectionParams`), and `tool_filter` limits which of the server's tools are declared to the model. If the toolset cannot connect (a missing command, a refused connection, a timeout after the 5 second default), ADK logs an error and runs the agent without that toolset's tools instead of failing. `to_mcp_server(agent)` serves an ADK agent as an MCP server with one tool named after the agent, described by its description, taking a `request` string.

**Limits.** A stdio server must exist wherever the agent runs and gets almost none of the parent's environment. `mcp` is not a core ADK dependency, and `mcp` 2 renamed `FastMCP` to `MCPServer`, so older server examples fail to import; the `[mcp]` extra allows `mcp>=1.24,<3`, so an environment that needs `MCPServer` should also ask for `mcp>=2`. Remote servers need their own authentication, for example headers on the connection parameters.
