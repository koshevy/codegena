import {
  darkModeQuery,
  readThemeModePreference,
  resolveColorMode,
  type ThemeMode,
  themeModeStorageKey,
} from '@codegena/ui-theme/theme-mode';
import type { Theme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useSyncExternalStore } from 'react';

import { CodegenaDarkTheme } from './codegena-dark-theme';
import { CodegenaLightTheme } from './codegena-light-theme';

const themeModeChangeEvent = 'codegena:theme-change';
const temporaryPreference: { mode?: ThemeMode } = {};

function subscribe(onChange: () => void): () => void {
  function handleStorage(event: StorageEvent): void {
    const isThemeChange = event.key === themeModeStorageKey || event.key === null;

    if (isThemeChange) {
      delete temporaryPreference.mode;
      onChange();
    }
  }

  window.addEventListener('storage', handleStorage);
  window.addEventListener(themeModeChangeEvent, onChange);

  return () => {
    window.removeEventListener('storage', handleStorage);
    window.removeEventListener(themeModeChangeEvent, onChange);
  };
}

function skipSubscription(): () => void {
  return () => {
    // Controlled views receive changes through props and have nothing to detach.
  };
}

function setThemeMode(mode: ThemeMode): void {
  try {
    window.localStorage.setItem(themeModeStorageKey, mode);
    delete temporaryPreference.mode;
  }
  catch {
    temporaryPreference.mode = mode;
  }

  window.dispatchEvent(new Event(themeModeChangeEvent));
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
    control ? skipSubscription : subscribe,
    () => control?.mode ?? temporaryPreference.mode ?? readThemeModePreference(),
    () => control?.mode ?? 'dark',
  );

  const isSystemDark = useMediaQuery(darkModeQuery, { noSsr: true });
  const colorMode = resolveColorMode(themeMode, isSystemDark);

  return {
    theme: colorMode === 'dark' ? CodegenaDarkTheme : CodegenaLightTheme,
    themeMode,
    setThemeMode: control?.onModeChange ?? setThemeMode,
  };
}
