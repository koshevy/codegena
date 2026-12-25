import type { ThemeMode } from '@codegena/ui-theme';
import useIsBrowser from '@docusaurus/core/lib/client/exports/useIsBrowser';
import { type ColorMode, useColorMode } from '@docusaurus/theme-common';
import { useEffect } from 'react';

/**
 * Keep Docusaurus's built-in controls in sync without writing a second preference.
 */
export function useDocumentationColorMode(themeMode: ThemeMode): void {
  const {
    colorModeChoice,
    setColorMode,
  } = useColorMode();

  const isBrowser = useIsBrowser();

  useEffect(() => {
    if (!isBrowser) {
      return;
    }

    const choice = themeMode === 'system' ? null : themeMode;

    const isThemeApplied = colorModeChoice === choice
      && document.documentElement.dataset['themeChoice'] === themeMode;

    if (isThemeApplied) {
      return;
    }

    // Docusaurus implements the persistence option but omits it from its types.
    const applyColorMode: (
      mode: ColorMode | null,
      options: { persist: false },
    ) => void = setColorMode;

    applyColorMode(choice, { persist: false });
  }, [
    colorModeChoice,
    isBrowser,
    setColorMode,
    themeMode,
  ]);
}
