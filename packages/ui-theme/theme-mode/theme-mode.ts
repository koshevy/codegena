const themeModes = ['light', 'dark', 'system'] as const;

export type ThemeMode = (typeof themeModes)[number];

export const themeModeStorageKey = 'codegena:theme';
export const themeModeStorageKeys = {
  shared: themeModeStorageKey,
  landing: 'codegena:landing:theme',
  documentation: 'theme-codegena-documentation',
} as const;

export const darkModeQuery = '(prefers-color-scheme: dark)';

const themeModeChangeEvent = 'codegena:theme-change';
const preferenceKeys: readonly string[] = Object.values(themeModeStorageKeys);
const temporaryPreference: { mode?: ThemeMode } = {};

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
  return temporaryPreference.mode
    ?? readStoredMode(themeModeStorageKey)
    ?? readStoredMode(themeModeStorageKeys.landing)
    ?? readStoredMode(themeModeStorageKeys.documentation)
    ?? getDefaultThemeMode();
}

interface StoredThemeMode {
  key: string;
  mode: ThemeMode;
}

/**
 * Browser test runners serialize the callback separately from its arguments.
 * Keep storage operations self-contained so they also work before app startup.
 */
export function writeStoredThemeMode({ key, mode }: StoredThemeMode): void {
  globalThis.localStorage.setItem(key, mode);
}

/**
 * Clear only theme choices, including keys from older Landing and Docs builds.
 */
export function resetStoredThemeMode(keys: typeof themeModeStorageKeys): void {
  Object.values(keys).forEach((key) => globalThis.localStorage.removeItem(key));
}

/**
 * Keep the selected mode available for this page even when storage is blocked.
 */
export function writeThemeModePreference(mode: ThemeMode): void {
  try {
    writeStoredThemeMode({ key: themeModeStorageKey, mode });
    delete temporaryPreference.mode;
  }
  catch {
    temporaryPreference.mode = mode;
  }

  window.dispatchEvent(new Event(themeModeChangeEvent));
}

/**
 * Restore the browser default without saving it as an explicit choice.
 */
export function resetThemeModePreference(): void {
  try {
    resetStoredThemeMode(themeModeStorageKeys);
    delete temporaryPreference.mode;
  }
  catch {
    temporaryPreference.mode = getDefaultThemeMode();
  }

  window.dispatchEvent(new Event(themeModeChangeEvent));
}

/**
 * Follow changes in this document and in other tabs sharing the same origin.
 */
export function subscribeThemeModePreference(onChange: () => void): () => void {
  function handleStorage(event: StorageEvent): void {
    const isThemeChange = event.key === null || preferenceKeys.includes(event.key);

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
