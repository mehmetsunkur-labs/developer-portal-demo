# Architecture

## Components

```
developer-portal-demo
├── packages/app        — React frontend (Backstage new frontend system)
├── packages/backend    — Node.js backend (Backstage new backend system)
├── k8s/                — Kubernetes manifests (deployed via ArgoCD)
├── templates/          — Scaffolder templates
└── docs/               — TechDocs source (this directory)
```

## Backend plugins

| Plugin | Purpose |
|---|---|
| `@backstage/plugin-catalog-backend` | Entity catalog |
| `@backstage/plugin-auth-backend` | Authentication |
| `@backstage/plugin-auth-backend-module-oidc-provider` | Keycloak OIDC sign-in |
| `@backstage-community/plugin-catalog-backend-module-keycloak` | Sync users/groups from Keycloak |
| `@backstage/plugin-catalog-backend-module-github` | Discover repos and org from GitHub |
| `@backstage/plugin-techdocs-backend` | TechDocs generation and serving |
| `@backstage/plugin-scaffolder-backend` | Template execution |
| `@backstage/plugin-permission-backend` | Permission framework |
| `@backstage/plugin-mcp-actions-backend` | MCP tool endpoint for AI agents |

## Data flow

```
Keycloak (example.com)
  ↓ OIDC auth + user/group sync (every 30 min, first run 15s after startup)
Backstage catalog
  ↑ GitHub org discovery (piksar-ai group, every 30 min)
  ↑ catalog-info.yaml files (from developer-portal-demo, cloud-platform-demo)

Browser → OIDC popup → /api/auth/oidc/start → Keycloak → /api/auth/oidc/handler/frame
```

## Persistence

All databases are SQLite files on a 1 Gi PVC (`developer-portal-demo-data`, mounted at `/data`):

| File | Contents |
|---|---|
| `catalog.sqlite` | Entity catalog |
| `auth.sqlite` | Auth sessions and tokens |
| `search.sqlite` | Search index |
| others | Plugin-specific state |
