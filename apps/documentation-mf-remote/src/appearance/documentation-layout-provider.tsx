import OriginalLayoutProvider from '@docusaurus/theme-classic/lib/theme/Layout/Provider';
import type { ReactElement, ReactNode } from 'react';

import { DocumentationMarkdownLink } from './documentation-markdown-link';
import { DocumentationTheme } from './documentation-theme';

export function DocumentationLayoutProvider({
  children,
}: { children: ReactNode }): ReactElement {
  return (
    <OriginalLayoutProvider>
      <DocumentationMarkdownLink />
      <DocumentationTheme>{children}</DocumentationTheme>
    </OriginalLayoutProvider>
  );
}
