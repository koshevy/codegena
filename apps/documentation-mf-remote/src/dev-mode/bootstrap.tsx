import { AnalyticsProvider } from '@codegena/ui-analytics';
import { DevModeEnvContext } from '@codegena/util-dev-mode';
import { type ReactElement, type ReactNode, useContext } from 'react';

import { analyticsConfig, devModeEnv } from '../environment';
import { DocumentationHostContext } from '../navigation';

/**
 * Docusaurus mounts this root in standalone and federated pages.
 * Embedded documentation retains the host's execution flags.
 */
export default function DocumentationRoot({
  children,
}: { children: ReactNode }): ReactElement {
  const hostDevModeEnv = useContext(DevModeEnvContext);
  const { navigation } = useContext(DocumentationHostContext);
  const value = navigation ? hostDevModeEnv : devModeEnv;

  const renderedContent = navigation
    ? children
    : <AnalyticsProvider config={analyticsConfig}>{children}</AnalyticsProvider>;

  return (
    <DevModeEnvContext.Provider value={value}>
      {renderedContent}
    </DevModeEnvContext.Provider>
  );
}
