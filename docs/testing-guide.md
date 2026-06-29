# Testing Guide

## Doc Sync Metadata

- Last code review baseline: `2bea50da4542ee26dff6730f96a8100ec90081df`
- Last reviewed date: `2026-06-22`
- Code areas:
  - `packages/**`
  - `templates/**`
- Tests:
  - `packages/app/src/App.test.tsx`
  - `packages/app/e2e-tests/app.test.ts`
- Review trigger:
  - Update this doc when test commands, test layers, or verification routes change.

## Commands

```bash
# Run all unit tests across workspaces
yarn test

# Run all unit tests with coverage
yarn test:all

# Run E2E tests (requires running portal)
yarn test:e2e

# Per-package unit tests
yarn workspace app test
yarn workspace backend test

# Type check
yarn tsc

# Lint
yarn lint:all
```

## Rules

- Use existing test style first (Jest + `@testing-library/react` for frontend; Jest for backend).
- Add regression tests for bug fixes.
- Scaffolder template changes: test manually via the portal UI; E2E test via Playwright if
  a template is critical-path.
- Auth and MCP endpoint changes: verify manually after deploy (no unit test coverage for
  live OIDC flow or live MCP calls).
- Record any test that could not be run (e.g. live Keycloak OIDC, live ArgoCD sync).

## Feature Area To Tests

| Area | Primary Tests |
| --- | --- |
| Frontend app renders | `packages/app/src/App.test.tsx` |
| E2E portal smoke | `packages/app/e2e-tests/app.test.ts` |
| Backend plugin wiring | manual: check startup logs after deploy |
| Catalog sync | manual: `kubectl logs -n developer-portal-demo -l app=developer-portal-demo \| grep KeycloakOrg` |
| Auth sign-in | manual: browser OIDC flow via portal |
| MCP endpoint | manual: `curl -H "Authorization: Bearer $MCP_TOKEN" https://example.com/api/mcp-actions/v1/piksar-ai/tools` |
| Scaffolder templates | manual: run template from portal UI |
