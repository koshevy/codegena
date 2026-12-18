import { useColorMode } from '@docusaurus/theme-common';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useContext, useEffect, useSyncExternalStore } from 'react';

import { DocumentationHostContext } from '../navigation';

function subscribeToDocumentColorMode(onChange: () => void): () => void {
  const observer = new MutationObserver(onChange);

  observer.observe(document.documentElement, { attributeFilter: ['data-theme'] });

  return () => observer.disconnect();
}

function readDocumentColorMode(): 'dark' | 'light' | undefined {
  const mode = document.documentElement.dataset['theme'];

  return mode === 'dark' || mode === 'light' ? mode : undefined;
}

/**
 * Use the host's explicit choice when embedded and keep Infima in that same mode.
 */
export function useDocumentationColorMode(): 'dark' | 'light' {
  const { appearance } = useContext(DocumentationHostContext);

  const {
    colorMode,
    setColorMode,
  } = useColorMode();

  const isSystemDark = useMediaQuery('(prefers-color-scheme: dark)');
  const mode = appearance?.mode;

  // Docusaurus seeds the HTML theme before the client-rendered app mounts.
  const documentColorMode = useSyncExternalStore(
    subscribeToDocumentColorMode,
    readDocumentColorMode,
    () => colorMode,
  );

  useEffect(() => {
    if (mode !== undefined) {
      setColorMode(mode === 'system' ? null : mode);
    }
  }, [
    mode,
    setColorMode,
  ]);

  if (!mode) {
    return documentColorMode ?? colorMode;
  }

  const systemMode = isSystemDark ? 'dark' : 'light';

  return mode === 'system' ? systemMode : mode;
}
