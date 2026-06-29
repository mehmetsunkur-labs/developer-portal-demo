# backstage-backend

## Doc Sync Metadata

- Last code review baseline: `2bea50da4542ee26dff6730f96a8100ec90081df`
- Last reviewed date: `2026-06-22`
- Code areas:
  - `packages/backend/src/index.ts`
- Tests:
  - `packages/app/src/App.test.tsx`
- Config/runtime areas:
  - `app-config.yaml`
  - `app-config.production.yaml`
- Review trigger:
  - Update this doc when plugins are added/removed, config structure changes, or startup
    behavior changes.

## Purpose

The Node.js backend for the Piksar Portal. Uses Backstage's new backend system
(`createBackend()`). All plugins are registered as `backend.add(import(...))` calls —
no manual wiring needed.

## Main Files

- `packages/backend/src/index.ts` — plugin registry and `backend.start()`
- `packages/backend/package.json` — backend dependencies (28 packages)
- `app-config.yaml` — primary config (auth, catalog, integrations, backend URL)
- `app-config.production.yaml` — production overrides (database paths, URLs)

## Key Flows

1. `backend.start()` → loads all registered plugins → serves on configured port
2. Catalog sync triggers on startup (15s delay) and every 30 min thereafter
3. Auth callbacks handled by `plugin-auth-backend` + `plugin-auth-backend-module-oidc-provider`
4. MCP actions served at `/api/mcp-actions/v1/piksar-ai` by `plugin-mcp-actions-backend`

## Registered Plugins (by subsystem)

| Category | Plugins |
|---|---|
| Core | app-backend, proxy-backend |
| Scaffolder | scaffolder-backend, module-github, module-notifications |
| TechDocs | techdocs-backend |
| Auth | auth-backend, module-oidc-provider |
| Catalog | catalog-backend, module-scaffolder-entity-model, module-github, module-logs, module-keycloak |
| Permissions | permission-backend, module-allow-all-policy |
| Search | search-backend, module-catalog, module-techdocs |
| Notifications | notifications-backend, signals-backend |
| MCP | mcp-actions-backend |

## Existing Patterns

- New plugins are registered with a single `backend.add(import('...'))` line. No manual
  wiring or provider injection needed with the new backend system.
- Config is read at runtime from `app-config.yaml` (dev) and
  `app-config.production.yaml` (prod). Config keys follow Backstage conventions.
- Secrets are injected via environment variables referenced in config:
  `${KEYCLOAK_CLIENT_SECRET}`, `${GITHUB_TOKEN}`, etc.

## Invariants

- All secrets must come from environment variables sourced from the
  `developer-portal-demo-secrets` k8s secret. Never hardcode credentials in config files.
- The permission policy is `allow-all` for MVP. Do not change without an ADR.

## Relevant Decisions

None yet. See `docs/decisions/`.

## Tests

- No dedicated backend unit tests yet. Behavior is verified via startup logs and manual
  integration checks after deploy.

## Common Pitfalls

- `app-config.yaml` is the dev config; `app-config.production.yaml` only overrides what
  differs in prod. Don't duplicate settings between the two files unnecessarily.
- The Keycloak catalog module (`plugin-catalog-backend-module-keycloak`) requires service
  account roles `view-users`, `query-users`, and `query-groups` on the realm-management
  client. Missing roles cause silent sync failures.
