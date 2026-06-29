export interface Config {
  app: {
    /**
     * Public Keycloak base URL used by the frontend for SSO logout redirects.
     * @visibility frontend
     */
    keycloakBaseUrl?: string;
  };
}
