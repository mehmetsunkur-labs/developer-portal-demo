# Context Map

Start with `docs/taxonomy.md` to classify the task and choose which context notes, ADRs,
and tests apply.

| Area | Card | Purpose | Tests |
| --- | --- | --- | --- |
| `backstage-frontend` | `docs/context/backstage-frontend.md` | React UI — catalog, scaffolder, TechDocs, search | `yarn workspace app test` |
| `backstage-backend` | `docs/context/backstage-backend.md` | Node.js backend — plugin wiring and startup | `yarn workspace backend test` |
| `catalog` | `docs/context/catalog.md` | Entity discovery, GitHub and Keycloak sync, catalog-info | `yarn test` |
| `scaffolder` | `docs/context/scaffolder.md` | Self-service templates for workspaces and human onboarding | manual / E2E |
| `auth-sso` | `docs/context/auth-sso.md` | Keycloak OIDC sign-in, session management, MCP bearer auth | manual |
| `mcp-endpoint` | `docs/context/mcp-endpoint.md` | Read-only MCP actions endpoint for AI agents | manual / integration |
| `k8s-deploy` | `docs/context/k8s-deploy.md` | Kubernetes manifests, Dockerfile, Jenkins CI/CD | manual / rollout check |
