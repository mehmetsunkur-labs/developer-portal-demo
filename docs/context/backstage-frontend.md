# backstage-frontend

## Doc Sync Metadata

- Last code review baseline: `2bea50da4542ee26dff6730f96a8100ec90081df`
- Last reviewed date: `2026-06-22`
- Code areas:
  - `packages/app/src/**`
- Tests:
  - `packages/app/src/App.test.tsx`
  - `packages/app/e2e-tests/`
- Review trigger:
  - Update this doc when frontend plugins, routes, modules, or the sign-in page change.

## Purpose

The React frontend for the Piksar Portal. Uses Backstage's new frontend system
(`createApp` + `@backstage/frontend-defaults`). Mounts the catalog plugin, OIDC
sign-in module, and custom nav module.

## Main Files

- `packages/app/src/App.tsx` — app entry, OIDC sign-in wiring, plugin assembly
- `packages/app/src/index.tsx` — React DOM mount
- `packages/app/src/setupTests.ts` — Jest setup
- `packages/app/src/modules/nav/` — custom nav module
- `packages/app/package.json` — frontend dependencies (46 packages)

## Key Flows

1. Browser loads → `createApp()` assembles plugins → renders catalog UI
2. Unauthenticated → `SignInPage` renders with Keycloak OIDC button
3. User clicks sign-in → OIDC popup → redirects to Keycloak → callback → JWT issued
4. Authenticated → catalog browsing, scaffolder wizard, TechDocs, search available

## Existing Patterns

- New frontend features use `createFrontendModule` and extension blueprints from
  `@backstage/frontend-plugin-api` — not the legacy `createPlugin` API.
- The OIDC auth provider is wired as a custom `ApiBlueprint` in `App.tsx`. Add new
  providers the same way rather than using pre-built provider factories.
- The nav is a separate module (`modules/nav/`) — keep navigation changes there.

## Invariants

- The sign-in page must use Keycloak OIDC only. No additional providers without an ADR.
- Do not use deprecated Backstage legacy frontend APIs (`createPlugin`, `createRouteRef`
  from the old core-plugin-api) — use the new frontend system blueprints.

## Relevant Decisions

None yet. See `docs/decisions/`.

## Tests

- `packages/app/src/App.test.tsx` — smoke test that `<App />` renders without crashing
- `packages/app/e2e-tests/app.test.ts` — Playwright E2E (requires running portal)

## Common Pitfalls

- `CLAUDE_PROJECT_DIR` env var is not set in browser context — hooks and scripts are
  server-side only. Do not reference `.claude/` paths from frontend code.
- Backstage's new frontend system uses `alpha` entry points for some plugins (e.g.
  `@backstage/plugin-catalog/alpha`). Match the import style of existing plugins.
