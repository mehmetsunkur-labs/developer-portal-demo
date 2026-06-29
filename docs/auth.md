# Auth & SSO

## Sign-in flow

The portal uses Keycloak OIDC via the `oidc` Backstage auth provider.

1. Browser loads portal → frontend calls `/api/auth/oidc/refresh?optional`
2. If no session: shows sign-in page with **Sign in with Keycloak** button
3. Click opens an OIDC popup → redirects to `example.com/realms/piksar`
4. After Keycloak login, callback hits `/api/auth/oidc/handler/frame`
5. Backend resolves catalog user via `emailLocalPartMatchingUserEntityName`:
   - extracts local part of email (e.g. `msunkur` from `msunkur@example.com`)
   - looks up `User/default/{localPart}` in catalog
6. Issues a Backstage JWT; frontend stores it and uses it for all API calls

## Sign-in resolver

`emailLocalPartMatchingUserEntityName` — requires that:

- The OIDC token provides an `email` claim (configured via `openid email profile` scopes)
- A `User` entity exists in the catalog with `metadata.name` matching the email local part
- User entities are synced from Keycloak by `@backstage-community/plugin-catalog-backend-module-keycloak`

## Keycloak client

Client ID: `developer-portal-demo` (in the `piksar` realm)

Required service account roles on `realm-management`:
- `view-users`
- `query-users`
- `query-groups`

Redirect URI: `https://example.com/api/auth/oidc/handler/frame`

## Session secret

`auth.session.secret` (sourced from `PORTAL_BACKEND_SECRET` k8s secret) is required for Passport.js OAuth state storage during the sign-in handshake.

## MCP clients

Non-interactive clients authenticate with a static bearer token (`MCP_TOKEN`) via `backend.auth.externalAccess`. Access is restricted to the `catalog`, `search`, and `mcp-actions` plugins.
