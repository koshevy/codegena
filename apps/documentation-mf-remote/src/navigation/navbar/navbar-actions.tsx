import { useThemeMode } from '@codegena/ui-theme';
import { GitHubLink } from '@codegena/ui-unified/branding';
import { ThemeModeSwitcher } from '@codegena/ui-unified/menus';
import { type ReactElement, useContext } from 'react';

import { NavbarActionsStyles } from './navbar-actions.styles';
import { DocumentationHostContext } from '../documentation-host-context';

export function NavbarActions(): ReactElement {
  const { appearance } = useContext(DocumentationHostContext);

  const {
    themeMode,
    setThemeMode,
  } = useThemeMode(appearance);

  return (
    <NavbarActionsStyles>
      <ThemeModeSwitcher
        mode={themeMode}
        onChange={setThemeMode}
      />
      <GitHubLink
        href="https://github.com/koshevy/codegena"
      />
    </NavbarActionsStyles>
  );
}
