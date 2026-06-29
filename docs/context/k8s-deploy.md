# k8s-deploy

## Doc Sync Metadata

- Last code review baseline: `2bea50da4542ee26dff6730f96a8100ec90081df`
- Last reviewed date: `2026-06-22`
- Code areas:
  - `k8s/**`
  - `Dockerfile`
  - `Jenkinsfile`
- Review trigger:
  - Update this doc when the deployment manifest, image build process, CI pipeline,
    PVC config, or ingress config changes.

## Purpose

Owns the Kubernetes manifests, container image build, and CI/CD pipeline for the
Piksar Portal on the dev cluster. Deployment is fully automated via Jenkins + ArgoCD.

## Main Files

- `k8s/deployment.yaml` — Deployment with image tag (auto-updated by Jenkins)
- `k8s/service.yaml` — ClusterIP service
- `k8s/ingress.yaml` — Ingress for `example.com`
- `k8s/namespace.yaml` — `developer-portal-demo` namespace
- `k8s/pvc.yaml` — 1 Gi PVC for SQLite databases (`/data` mount)
- `Dockerfile` — multi-stage build: `yarn build:backend` → production image
- `Jenkinsfile` — CI pipeline: build image → push → commit image tag → ArgoCD syncs

## Key Flows

### CI/CD pipeline
1. Push to `main` on GitHub
2. Jenkins runs: `docker build`, `docker push` to `internal.example.com`
3. Jenkins commits updated `image:` tag in `k8s/deployment.yaml` with `[skip ci]`
4. ArgoCD detects the manifest change and rolls out the new pod

### Deployment verification
```bash
export KUBECONFIG=/workspace/example
kubectl rollout status deployment/developer-portal-demo -n developer-portal-demo
kubectl logs -n developer-portal-demo -l app=developer-portal-demo -f
```

## Existing Patterns

- The image tag in `k8s/deployment.yaml` is the only file Jenkins commits. Do not
  manually edit the image tag — it will be overwritten on the next build.
- Secrets are mounted from the `developer-portal-demo-secrets` k8s secret as environment
  variables. See `docs/operations.md` for the full secret key list.
- The PVC (`developer-portal-demo-data`) is single-instance (RWO). Scaling beyond 1 replica
  requires migrating to an external database first.

## Invariants

- Deployment is Jenkins → image commit → ArgoCD only. Do not apply k8s manifests
  directly with `kubectl apply` — let ArgoCD manage the sync.
- All secrets come from the `developer-portal-demo-secrets` k8s secret. Never hardcode
  credentials in manifests.
- The PVC is RWO (ReadWriteOnce). Replica count must stay at 1 until external DB is
  introduced.

## Relevant Decisions

None yet. See `docs/decisions/`.

## Tests

Manual: `kubectl rollout status deployment/developer-portal-demo -n developer-portal-demo` and portal
URL smoke check after each deploy.

## Common Pitfalls

- Do not use the ambient `kubectl` context — always set `KUBECONFIG` explicitly to the
  cloud-platform-demo kubeconfig.
- `[skip ci]` in the Jenkins image-tag commit prevents an infinite build loop. If the
  Jenkinsfile is changed to strip `[skip ci]`, every image tag commit triggers a new
  build.
- The Dockerfile uses a multi-stage build; the final image does NOT include
  `node_modules` from the build stage. Ensure all runtime deps are in the
  `dependencies` (not `devDependencies`) of the relevant packages.
