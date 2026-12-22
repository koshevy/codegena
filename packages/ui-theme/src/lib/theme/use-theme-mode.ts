import {
  darkModeQuery,
  readThemeModePreference,
  resolveColorMode,
  subscribeThemeModePreference,
  type ThemeMode,
  writeThemeModePreference,
} from '@codegena/ui-theme/theme-mode';
import type { Theme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useSyncExternalStore } from 'react';

import { CodegenaDarkTheme } from './codegena-dark-theme';
import { CodegenaLightTheme } from './codegena-light-theme';

function skipSubscription(): () => void {
  return () => {
    // Controlled views receive changes through props and have nothing to detach.
  };
}

export interface ThemeModeControl {
  mode: ThemeMode;
  onModeChange: (mode: ThemeMode) => void;
}

/**
 * Use the embedding host's controls when supplied. Standalone views share the
 * stored choice and follow system changes while System is selected.
 */
export function useThemeMode(control?: ThemeModeControl): {
  theme: Theme;
  themeMode: ThemeMode;
  setThemeMode: (mode: ThemeMode) => void;
} {
  const themeMode = useSyncExternalStore(
    control ? skipSubscription : subscribeThemeModePreference,
    () => control?.mode ?? readThemeModePreference(),
    () => control?.mode ?? 'dark',
  );

  const isSystemDark = useMediaQuery(darkModeQuery, { noSsr: true });
  const colorMode = resolveColorMode(themeMode, isSystemDark);

  return {
    theme: colorMode === 'dark' ? CodegenaDarkTheme : CodegenaLightTheme,
    themeMode,
    setThemeMode: control?.onModeChange ?? writeThemeModePreference,
  };
}
