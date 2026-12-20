const themeModes = ['light', 'dark', 'system'] as const;

export type ThemeMode = (typeof themeModes)[number];

export const themeModeStorageKey = 'codegena:theme';
export const darkModeQuery = '(prefers-color-scheme: dark)';

function getDefaultThemeMode(): ThemeMode {
  const usesTouchSafari = globalThis.CSS?.supports('-webkit-touch-callout', 'none')
    && globalThis.matchMedia('(hover: none) and (pointer: coarse)').matches;

  return usesTouchSafari ? 'system' : 'dark';
}

function readStoredMode(key: string): ThemeMode | undefined {
  let stored: string | null;

  try {
    stored = globalThis.localStorage.getItem(key);
  }
  catch {
    return getDefaultThemeMode();
  }

  return themeModes.find((mode) => mode === stored);
}

/**
 * Prefer the shared choice, then the previous Landing and Docs settings in order.
 * Browsers that block storage use the same default as a first visit.
 */
export function readThemeModePreference(): ThemeMode {
  return readStoredMode(themeModeStorageKey)
    ?? readStoredMode('codegena:landing:theme')
    ?? readStoredMode('theme-codegena-documentation')
    ?? getDefaultThemeMode();
}

export function resolveColorMode(
  mode: ThemeMode,
  isSystemDark: boolean,
): 'light' | 'dark' {
  if (mode !== 'system') {
    return mode;
  }

  return isSystemDark ? 'dark' : 'light';
}

/**
 * Set the initial colors before the browser paints the page or loads React.
 * Preserve System as the user's choice when the resolved color changes.
 */
export function applySavedTheme(): void {
  const mode = readThemeModePreference();
  const isSystemDark = window.matchMedia(darkModeQuery).matches;

  document.documentElement.dataset['theme'] = resolveColorMode(mode, isSystemDark);
  document.documentElement.dataset['themeChoice'] = mode;
}
