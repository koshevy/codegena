import { useThemeMode } from '@codegena/ui-theme';
import { WindowScrollbar } from '@codegena/ui-unified/scrolling';
import CssBaseline from '@mui/material/CssBaseline';
import { ThemeProvider } from '@mui/material/styles';
import { type ReactElement, type ReactNode, useContext } from 'react';

import { DocumentationThemeStyles } from './documentation-theme.styles';
import { useDocumentationColorMode } from './use-documentation-color-mode';
import { useIsDocumentationHeaderScrolled } from './use-documentation-header-scrolled';
import { documentationRootClassName } from '../../documentation-root-class.mjs';
import { DocumentationHostContext, useArticleAnchorNavigation } from '../navigation';

export function DocumentationTheme({ children }: { children: ReactNode }): ReactElement {
  const { appearance } = useContext(DocumentationHostContext);

  const {
    theme,
    themeMode,
  } = useThemeMode(appearance);

  const handleAnchorClick = useArticleAnchorNavigation();
  const isHeaderScrolled = useIsDocumentationHeaderScrolled();

  useDocumentationColorMode(themeMode);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <WindowScrollbar />
      <DocumentationThemeStyles
        className={documentationRootClassName}
        data-header-scrolled={isHeaderScrolled}
        onClick={handleAnchorClick}
      >
        {children}
      </DocumentationThemeStyles>
    </ThemeProvider>
  );
}
