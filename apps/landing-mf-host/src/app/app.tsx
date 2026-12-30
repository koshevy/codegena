import type { AnalyticsConfig } from '@codegena/ui-analytics';
import type { DevModeEnv } from '@codegena/util-dev-mode';
import type { ReactElement } from 'react';
import { RouterProvider, type RouterProviderProps } from 'react-router-dom';

import { AppProviders } from './app-providers';

interface AppProps {
  analyticsConfig?: AnalyticsConfig;
  router: RouterProviderProps['router'];
  devModeEnv: DevModeEnv;
}

function reportRouteError(error: unknown): void {
  console.error('Unable to open this page.', error);
}

export function App({
  analyticsConfig,
  router,
  devModeEnv,
}: AppProps): ReactElement {
  return (
    <AppProviders
      analyticsConfig={analyticsConfig}
      devModeEnv={devModeEnv}
    >
      <RouterProvider
        onError={reportRouteError}
        router={router}
      />
    </AppProviders>
  );
}

export default App;
