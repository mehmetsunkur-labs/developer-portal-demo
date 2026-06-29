# mcp-endpoint

## Doc Sync Metadata

- Last code review baseline: `2bea50da4542ee26dff6730f96a8100ec90081df`
- Last reviewed date: `2026-06-22`
- Code areas:
  - `packages/backend/src/index.ts`
- Config/runtime areas:
  - `app-config.yaml`
- Review trigger:
  - Update this doc when the MCP plugin version changes, new tools are exposed, or the
    auth policy for MCP clients changes.

## Purpose

Exposes a read-only MCP (Model Context Protocol) actions endpoint at
`/api/mcp-actions/v1/piksar-ai` for AI agents (Claude, Codex) to query the catalog and
search. Consumed primarily by `agentic-factory-demo` via the `pikf` CLI.

## Main Files

- `packages/backend/src/index.ts` — `backend.add(import('@backstage/plugin-mcp-actions-backend'))`
- `app-config.yaml` — `backend.auth.externalAccess` (MCP bearer token policy)

## Key Flows

1. AI agent sends `Authorization: Bearer $MCP_TOKEN` to `/api/mcp-actions/v1/piksar-ai`
2. Backend validates token against `externalAccess` config
3. `mcp-actions-backend` routes the request to registered tool handlers
4. Response is returned as MCP tool output (catalog entities, search results)

## Existing Patterns

- The endpoint URL is `${PIKSAR_MCP_URL}` in `agentic-factory-demo` (defaults to
  `https://example.com/api/mcp-actions/v1/piksar-ai`).
- MCP clients authenticate with a static bearer token referenced as `MCP_TOKEN` env var
  in `agentic-factory-demo` and `cloud-platform-demo`.
- The `allowedPlugins` list in `externalAccess` restricts MCP clients to `catalog`,
  `search`, and `mcp-actions` — no other backend APIs are accessible.

## Invariants

- The MCP endpoint is read-only. Do not expose write operations, scaffolder actions, or
  admin endpoints through MCP.
- `MCP_TOKEN` must not appear in response bodies or logs.
- Access is restricted to `catalog`, `search`, and `mcp-actions` plugins via
  `allowedPlugins`. Do not expand this list without a security review.

## Relevant Decisions

None yet. See `docs/decisions/`.

## Tests

Manual: `curl -H "Authorization: Bearer $MCP_TOKEN" https://example.com/api/mcp-actions/v1/piksar-ai/tools`

## Common Pitfalls

- `agentic-factory-demo` defaults to the dev portal URL. If testing against a local instance,
  set `PIKSAR_MCP_URL` override in the factory's `.env`.
- MCP clients that send the wrong token get a 401; the error message does not reveal
  valid token hints — check k8s secret and factory `.env` consistency.
