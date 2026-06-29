# catalog

## Doc Sync Metadata

- Last code review baseline: `2bea50da4542ee26dff6730f96a8100ec90081df`
- Last reviewed date: `2026-06-22`
- Code areas:
  - `catalog-info.yaml`
  - `examples/`
- Config/runtime areas:
  - `app-config.yaml`
- Review trigger:
  - Update this doc when catalog discovery sources, sync schedules, entity types, or
    catalog-info structure change.

## Purpose

Manages entity discovery and the software catalog. Entities are ingested from three sources:
GitHub org discovery, Keycloak user/group sync, and explicit `catalog-info.yaml` files.

## Main Files

- `app-config.yaml` — catalog providers config (GitHub, Keycloak, locations)
- `catalog-info.yaml` — self-description of developer-portal-demo as a Backstage component
- `examples/entities.yaml` — example entities (not production data)
- `examples/org.yaml` — example org entities

## Key Flows

### GitHub Org Discovery
`plugin-catalog-backend-module-github` scans the `piksar-ai` GitHub org every 30 min,
ingesting `catalog-info.yaml` files from each discovered repo.

### Keycloak User/Group Sync
`plugin-catalog-backend-module-keycloak` syncs users and groups from
`example.com/realms/piksar` every 30 min (first run 15s after startup).
Users become `User` entities; groups become `Group` entities.

### Explicit Locations
Static `catalog-info.yaml` locations registered in `app-config.yaml` for entities that
aren't auto-discovered (e.g. developer-portal-demo itself).

## Existing Patterns

- All entities use standard Backstage kinds: `Component`, `System`, `API`, `User`,
  `Group`, `Location`, `Template`.
- `catalog-info.yaml` files follow Backstage schema — validate with the portal's catalog
  import UI before relying on them in code.
- Sync is read-only: providers pull from GitHub and Keycloak; no write-back occurs.

## Invariants

- Entity discovery is read-only. No catalog provider writes back to GitHub or Keycloak.
- The Keycloak sync requires matching `User` entities in the catalog for OIDC login to
  work. Do not disable or delay the Keycloak sync without updating `docs/auth.md`.

## Relevant Decisions

None yet. See `docs/decisions/`.

## Tests

- Catalog entity state: manual check via portal UI or startup logs.
- Sync health: `kubectl logs -n developer-portal-demo -l app=developer-portal-demo | grep -E 'KeycloakOrg|GithubDiscovery'`

## Common Pitfalls

- "Unable to resolve user identity" on login usually means Keycloak sync hasn't run yet
  (window after pod startup). Wait 15–30 seconds.
- GitHub org discovery requires a valid `GITHUB_TOKEN` with `read:org` and `repo` scopes.
- Keycloak sync requires service account roles `view-users`, `query-users`, `query-groups`
  on the `realm-management` client — missing roles cause silent sync failures.
