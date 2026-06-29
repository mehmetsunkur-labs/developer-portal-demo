# scaffolder

## Doc Sync Metadata

- Last code review baseline: `2bea50da4542ee26dff6730f96a8100ec90081df`
- Last reviewed date: `2026-06-22`
- Code areas:
  - `templates/`
- Review trigger:
  - Update this doc when scaffolder templates are added, removed, or their steps/outputs
    change in a way that affects agent or human workflows.

## Purpose

Self-service automation via Backstage scaffolder templates. Provides portal-driven
workflows for creating agent workspaces and onboarding human identities.

## Main Files

- `templates/agent-workspace/template.yaml` — template for creating agent runtime workspaces
- `templates/agent-workspace/content/sunkur-cloud/` — generated k8s, identity, and agent files
- `templates/onboard-human/template.yaml` — template for human identity onboarding
- `templates/onboard-human/content/sunkur-cloud/identity/humans/` — generated identity YAML

## Key Flows

### Agent workspace creation
Portal UI → scaffolder form → `agent-workspace` template executes → generates k8s
manifests, identity bindings, and agent YAML → commits to `cloud-platform-demo` →
ArgoCD picks up and deploys the workspace.

### Human onboarding
Portal UI → scaffolder form → `onboard-human` template executes → generates
`identity/humans/<name>.yaml` → commits to `cloud-platform-demo` → operator
reconciles LDAP/Keycloak/Gitea accounts.

## Existing Patterns

- Templates use `cookiecutter`-style `content/` directories with templated file paths and
  content using `${{ values.* }}` syntax.
- Actions use `github:repo:push` (via `scaffolder-backend-module-github`) to commit
  generated files directly to the target repo.
- Templates are registered in the catalog via `catalog-info.yaml` in `developer-portal-demo`
  (auto-discovered by GitHub module).

## Invariants

- Scaffolder templates commit to `cloud-platform-demo` — not to `developer-portal-demo` or
  `agentic-factory-demo`. Do not change the target repo without an ADR.
- Template output files follow the conventions in `cloud-platform-demo` (identity YAML
  schema, k8s manifest structure). Validate against the operator's expected format.

## Relevant Decisions

None yet. See `docs/decisions/`.

## Tests

Manual: run templates from the portal UI with test inputs and verify the committed files
in `cloud-platform-demo`. No automated unit tests for template execution.

## Common Pitfalls

- `${{ values.* }}` is Nunjucks syntax used by the Backstage scaffolder — not standard
  Jinja2 or Handlebars. Use the Backstage scaffolder docs as reference.
- `github:repo:push` requires `GITHUB_TOKEN` with `repo` write scope. Read-only tokens
  cause the scaffolder step to fail silently.
- Template metadata in `template.yaml` must match the catalog entity schema or the
  Backstage scaffolder will reject the template at registration time.
