import type { DevModeEnv } from '@codegena/util-dev-mode';
import type { ReactElement } from 'react';
import { RouterProvider, type RouterProviderProps } from 'react-router-dom';

import { AppProviders } from './app-providers';

interface AppProps {
  router: RouterProviderProps['router'];
  devModeEnv: DevModeEnv;
}

function reportRouteError(error: unknown): void {
  console.error('Unable to open this page.', error);
}

export function App({ router, devModeEnv }: AppProps): ReactElement {
  return (
    <AppProviders devModeEnv={devModeEnv}>
      <RouterProvider
        onError={reportRouteError}
        router={router}
      />
    </AppProviders>
  );
}

export default App;
