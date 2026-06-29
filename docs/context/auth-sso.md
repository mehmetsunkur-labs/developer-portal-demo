# auth-sso

## Doc Sync Metadata

- Last code review baseline: `2bea50da4542ee26dff6730f96a8100ec90081df`
- Last reviewed date: `2026-06-22`
- Code areas:
  - `packages/app/src/App.tsx`
  - `packages/backend/src/index.ts`
- Config/runtime areas:
  - `app-config.yaml`
  - `app-config.production.yaml`
- Review trigger:
  - Update this doc when the auth provider, sign-in resolver, session config, or MCP
    bearer auth changes. See also `docs/auth.md` for the full auth reference.

## Purpose

Handles user authentication via Keycloak OIDC and static bearer token auth for MCP
clients. Full reference is in `docs/auth.md`.

## Main Files

- `packages/app/src/App.tsx` — OIDC `ApiBlueprint`, `SignInPageBlueprint`
- `packages/backend/src/index.ts` — `auth-backend`, `module-oidc-provider` registration
- `app-config.yaml` — `auth.providers.oidc`, `auth.session.secret`, `backend.auth.externalAccess`

## Key Flows

### Human sign-in (OIDC)
Browser → portal sign-in page → OIDC popup → `example.com/realms/piksar` →
callback → `emailLocalPartMatchingUserEntityName` resolver → Backstage JWT issued.

### MCP client auth (bearer token)
`Authorization: Bearer $MCP_TOKEN` header → `backend.auth.externalAccess` policy →
restricted to `catalog`, `search`, and `mcp-actions` plugins.

## Existing Patterns

- The OIDC provider is wired in `App.tsx` as a custom `ApiBlueprint` using `OAuth2.create`
  with `provider: { id: 'oidc' }`. This matches the backend's `oidc` provider ID in config.
- `auth.session.secret` is sourced from `${PORTAL_BACKEND_SECRET}` — never hardcoded.
- MCP clients get a restricted `externalAccess` entry with explicit `allowedPlugins`.

## Invariants

- Keycloak OIDC is the only sign-in provider. No local auth, no GitHub OAuth.
- The resolver is `emailLocalPartMatchingUserEntityName` — requires a matching `User`
  entity in the catalog (synced by the Keycloak module).
- `auth.session.secret` must come from the `PORTAL_BACKEND_SECRET` k8s secret.
- MCP bearer token must never appear in logs or API responses.

## Relevant Decisions

None yet. See `docs/decisions/`.

## Tests

Manual only: browser OIDC flow via portal, bearer token curl against MCP endpoint.

## Common Pitfalls

- OIDC popup blocked by browser → user must allow popups for the portal domain.
- "Invalid state" OIDC error → session secret mismatch or clock skew between portal and
  Keycloak. Check `PORTAL_BACKEND_SECRET` and server clocks.
- Keycloak client `developer-portal-demo` must have redirect URI
  `https://example.com/api/auth/oidc/handler/frame` — wrong URI causes OIDC
  callback failure.
