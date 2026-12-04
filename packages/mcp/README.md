# @noctilux/mcp

MCP server adapter for Noctilux. It exposes the Core Experience API to MCP-compatible hosts without duplicating validation, normalization or convention-resolution logic.

## Install

Install the Core package and the MCP adapter in the same project:

```sh
npm install noctilux @noctilux/mcp
```

Run the stdio server:

```sh
noctilux-mcp
```

The package requires Node.js 20 or later.

## MCP tools

| Tool | Purpose |
|---|---|
| `validate_experience` | Validate an Experience Artifact and optional project conventions. |
| `normalize_experience` | Validate and return the deterministic normalized artifact. |
| `resolve_visual_conventions` | Resolve per-surface visual values and report their provenance. |

All tools use the canonical schemas and Core functions from `noctilux`. Validation failures are returned as MCP tool errors with stable error codes and JSON Pointer paths.

## Host configuration

A generic stdio host configuration can launch the installed package executable:

```json
{
  "mcpServers": {
    "noctilux": {
      "command": "noctilux-mcp",
      "args": []
    }
  }
}
```

Use the executable path appropriate to the host environment if it does not inherit the project's npm binary path.

## Boundaries

The initial adapter exposes read-only tools over stdio. It does not execute experience actions, access application data, write files, run business workflows, expose an unauthenticated HTTP endpoint or invoke an AI provider. The consuming application remains responsible for its own data and operations.
