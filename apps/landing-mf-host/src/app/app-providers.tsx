import { type AnalyticsConfig, AnalyticsProvider } from '@codegena/ui-analytics';
import { type DevModeEnv, DevModeEnvContext } from '@codegena/util-dev-mode';
import CssBaseline from '@mui/material/CssBaseline';
import GlobalStyles from '@mui/material/GlobalStyles';
import type { CSSObject, Theme } from '@mui/material/styles';
import type { ReactElement, ReactNode } from 'react';

import { AppearanceProvider } from './appearance';

interface AppProvidersProps {
  analyticsConfig?: AnalyticsConfig;
  children: ReactNode;
  devModeEnv: DevModeEnv;
}

function getPortraitNoticeTheme({ palette }: Theme): CSSObject {
  const isDark = palette.mode === 'dark';

  return {
    '.PortraitNotice': {
      '--portrait-canvas': palette.background.default,
      '--portrait-paper': palette.background.paper,
      '--portrait-ink': palette.text.primary,
      '--portrait-border': palette.divider,
      '--portrait-teal': palette.info.dark,
      '--portrait-blue': isDark ? palette.primary.dark : palette.primary.main,
      '--portrait-violet': palette.secondary.dark,
      '--portrait-contour-opacity': isDark ? 0.22 : 0.3,
    },
  };
}

export function AppProviders({
  analyticsConfig,
  children,
  devModeEnv,
}: AppProvidersProps): ReactElement {
  return (
    <AppearanceProvider>
      <DevModeEnvContext.Provider value={devModeEnv}>
        <CssBaseline />
        <GlobalStyles styles={getPortraitNoticeTheme} />
        <AnalyticsProvider config={analyticsConfig}>
          {children}
        </AnalyticsProvider>
      </DevModeEnvContext.Provider>
    </AppearanceProvider>
  );
}
