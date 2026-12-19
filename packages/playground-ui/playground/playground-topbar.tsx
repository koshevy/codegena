import { GraphSearch, type GraphSearchProps } from '@codegena/graph-search-ui';
import { PlaygroundPreferencesButton } from '@codegena/playground-ui/preferences';
import { CodegenaWordmark } from '@codegena/ui-unified/branding';
import { GitHubInvertocatIcon } from '@codegena/ui-unified/icons';
import type { ThemeMode } from '@codegena/ui-unified/menus';
import { HeaderIconButton } from '@codegena/ui-unified/panels';
import Box from '@mui/material/Box';
import { Menu } from 'lucide-react';
import { type ComponentProps, type ReactElement, useMemo } from 'react';

import {
  type PlaygroundMobilePanel,
  PlaygroundMobilePanelSwitcher,
} from './playground-mobile-panel-switcher';
import {
  playgroundTopbarClasses,
  PlaygroundTopbarStyles,
} from './playground-topbar.styles';
import type { SourceSchemaType } from './source-schema';

interface PlaygroundTopbarProps {
  colorMode: ThemeMode;
  hideHeaderGithubIcon: boolean;
  hideHeaderThemeOptionsButton: boolean;
  homeLink?: Pick<ComponentProps<'a'>, 'href' | 'onClick'>;
  mobilePanel?: PlaygroundMobilePanel;
  onChangeColorMode: (mode: ThemeMode) => void;
  onMobilePanelChange: (panel: PlaygroundMobilePanel) => void;
  onSearchSelect: GraphSearchProps['onAutocompleteSelect'];
  onSandwichButtonClick?: () => void;
  sourceType: SourceSchemaType;
}

export function PlaygroundTopbar({
  colorMode,
  hideHeaderGithubIcon,
  hideHeaderThemeOptionsButton,
  homeLink,
  mobilePanel,
  onChangeColorMode,
  onMobilePanelChange,
  onSearchSelect,
  onSandwichButtonClick,
  sourceType,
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

  const renderedPanelSwitcher = isCompact && (
    <PlaygroundMobilePanelSwitcher
      onChange={onMobilePanelChange}
      sourceType={sourceType}
      value={mobilePanel}
    />
  );

  const renderedLogo = !isCompact && (
    <a
      aria-label="Codegena home"
      href="https://codegena.dev/"
      {...homeLink}
    >
      <CodegenaWordmark isAnimated={false} />
    </a>
  );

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
        <Box
          className={playgroundTopbarClasses.actions}
        >
          {renderedThemeOptions}
          {renderedGithub}
          {renderedSandwich}
        </Box>
      </PlaygroundTopbarStyles>
    </>
  );
}
