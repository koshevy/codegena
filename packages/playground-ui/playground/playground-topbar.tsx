import { GraphSearch, type GraphSearchProps } from '@codegena/graph-search-ui';
import { PlaygroundPreferencesButton } from '@codegena/playground-ui/preferences';
import { CodegenaLogo } from '@codegena/ui-unified/branding';
import { GitHubInvertocatIcon } from '@codegena/ui-unified/icons';
import type { ThemeMode } from '@codegena/ui-unified/menus';
import { HeaderIconButton } from '@codegena/ui-unified/panels';
import Box from '@mui/material/Box';
import { Menu } from 'lucide-react';
import { type ReactElement, useMemo } from 'react';

import {
  type PlaygroundMobilePanel,
  PlaygroundMobilePanelSwitcher,
} from './playground-mobile-panel-switcher';
import {
  playgroundTopbarClasses,
  PlaygroundTopbarStyles,
} from './playground-topbar.styles';

interface PlaygroundTopbarProps {
  colorMode: ThemeMode;
  hideHeaderGithubIcon: boolean;
  hideHeaderThemeOptionsButton: boolean;
  mobilePanel?: PlaygroundMobilePanel;
  onChangeColorMode: (mode: ThemeMode) => void;
  onMobilePanelChange: (panel: PlaygroundMobilePanel) => void;
  onSearchSelect: GraphSearchProps['onAutocompleteSelect'];
  onSandwichButtonClick?: () => void;
}

export function PlaygroundTopbar({
  colorMode,
  hideHeaderGithubIcon,
  hideHeaderThemeOptionsButton,
  mobilePanel,
  onChangeColorMode,
  onMobilePanelChange,
  onSearchSelect,
  onSandwichButtonClick,
}: PlaygroundTopbarProps): ReactElement {
  const renderedSandwich = useMemo(() => {
    if (!onSandwichButtonClick) {
      return null;
    }

    return (
      <HeaderIconButton
        icon={<Menu aria-hidden />}
        label="Open navigation menu"
        onClick={onSandwichButtonClick}
      />
    );
  }, [onSandwichButtonClick]);

  const renderedThemeOptions = !hideHeaderThemeOptionsButton && (
    <PlaygroundPreferencesButton
      mode={colorMode}
      onChangeMode={onChangeColorMode}
    />
  );

  const renderedGithub = !hideHeaderGithubIcon && (
    <HeaderIconButton
      href="https://github.com/koshevy/codegena"
      icon={<GitHubInvertocatIcon />}
      label="View project on GitHub"
      target="_blank"
    />
  );

  const isCompact = mobilePanel !== undefined;
  const renderedPanelSwitcher = !!mobilePanel && (
    <PlaygroundMobilePanelSwitcher
      onChange={onMobilePanelChange}
      value={mobilePanel}
    />
  );
  const renderedLogo = !isCompact && <CodegenaLogo subtitle="Schema playground" />;
  const renderedSearch = (
    <GraphSearch
      compact={isCompact}
      onAutocompleteSelect={onSearchSelect}
    />
  );
  const renderedDesktopSearch = !isCompact && renderedSearch;
  const renderedMobileSearch = isCompact && renderedSearch;

  return (
    <>
      {renderedDesktopSearch}
      <PlaygroundTopbarStyles
        aria-label="Playground toolbar"
        component="header"
        data-compact={isCompact || undefined}
        role="group"
      >
        {renderedPanelSwitcher || renderedLogo}
        {renderedMobileSearch}
        <Box className={playgroundTopbarClasses.actions}>
          {renderedThemeOptions}
          {renderedGithub}
          {renderedSandwich}
        </Box>
      </PlaygroundTopbarStyles>
    </>
  );
}
