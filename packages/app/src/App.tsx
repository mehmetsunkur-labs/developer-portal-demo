import { createApp } from '@backstage/frontend-defaults';
import {
  createFrontendModule,
  ApiBlueprint,
  createApiFactory,
} from '@backstage/frontend-plugin-api';
import { SignInPageBlueprint } from '@backstage/plugin-app-react';
import { SignInPage } from '@backstage/core-components';
import {
  createApiRef,
  discoveryApiRef,
  oauthRequestApiRef,
  ProfileInfoApi,
  BackstageIdentityApi,
  SessionApi,
} from '@backstage/core-plugin-api';
import { OAuth2 } from '@backstage/core-app-api';
import VpnKeyIcon from '@material-ui/icons/VpnKey';
import catalogPlugin from '@backstage/plugin-catalog/alpha';
import { navModule } from './modules/nav';
import React from 'react';

const oidcAuthApiRef = createApiRef<
  ProfileInfoApi & BackstageIdentityApi & SessionApi
>({ id: 'auth.oidc' });

const oidcSignInModule = createFrontendModule({
  pluginId: 'app',
  extensions: [
    ApiBlueprint.make({
      name: 'oidc',
      params: defineParams =>
        defineParams(
          createApiFactory({
            api: oidcAuthApiRef,
            deps: {
              discoveryApi: discoveryApiRef,
              oauthRequestApi: oauthRequestApiRef,
            },
            factory: ({ discoveryApi, oauthRequestApi }) =>
              OAuth2.create({
                discoveryApi,
                oauthRequestApi,
                provider: {
                  id: 'oidc',
                  title: 'Keycloak',
                  icon: VpnKeyIcon,
                },
                environment: 'production',
                defaultScopes: ['openid', 'email', 'profile'],
              }),
          }),
        ),
    }),
    SignInPageBlueprint.make({
      params: {
        loader: async () => props =>
          React.createElement(SignInPage, {
            ...props,
            providers: [
              {
                id: 'oidc',
                title: 'Keycloak',
                message: 'Sign in with Keycloak',
                apiRef: oidcAuthApiRef,
              },
            ],
          }),
      },
    }),
  ],
});

export default createApp({
  features: [catalogPlugin, navModule, oidcSignInModule],
});
