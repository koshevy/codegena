import { useThemeMode } from '@codegena/ui-theme';
import { ThemeProvider } from '@mui/material/styles';
import { type ReactElement, type ReactNode, useMemo } from 'react';

import { type Appearance, AppearanceContext } from './appearance-context';

interface AppearanceProviderProps {
  children: ReactNode;
}

/**
 * Applies the shared theme preference to the landing page and its menus.
 */
export function AppearanceProvider({
  children,
}: AppearanceProviderProps): ReactElement {
  const {
    theme,
    themeMode,
    setThemeMode: setMode,
  } = useThemeMode();

  const appearance = useMemo<Appearance>(() => ({ mode: themeMode, setMode }), [
    themeMode,
    setMode,
  ]);

  return (
    <AppearanceContext.Provider value={appearance}>
      <ThemeProvider theme={theme}>
        {children}
      </ThemeProvider>
    </AppearanceContext.Provider>
  );
}
