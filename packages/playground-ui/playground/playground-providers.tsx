import {
  SearchSuggestionsSourceProvider,
  type SearchSuggestionsSource,
} from '@codegena/graph-search-ui';
import { type Theme, useTheme } from '@mui/material/styles';
import ThemeProvider from '@mui/material/styles/ThemeProvider';
import { type ComponentType, type ReactNode, useMemo } from 'react';

interface PlaygroundProvidersProps {
  children: ReactNode;
  disableTooltips: boolean;
  notificationProvider?: ComponentType<{ children: ReactNode }>;
  searchGetVersion: () => number;
  searchSource?: SearchSuggestionsSource;
  searchSubscribe: (listener: () => void) => () => void;
  theme?: Theme;
}

export function PlaygroundProviders({
  children,
  disableTooltips,
  notificationProvider: NotificationProvider,
  searchGetVersion,
  searchSource,
  searchSubscribe,
  theme,
}: PlaygroundProvidersProps): ReactNode {
  const inheritedTheme = useTheme();
  const resolvedTheme = useMemo(() => {
    if (!disableTooltips) {
      return theme;
    }

    const activeTheme = theme ?? inheritedTheme;
    const tooltip = activeTheme.components?.MuiTooltip;

    return {
      ...activeTheme,
      components: {
        ...activeTheme.components,
        MuiTooltip: {
          ...tooltip,
          defaultProps: {
            ...tooltip?.defaultProps,
            disableFocusListener: true,
            disableHoverListener: true,
            disableTouchListener: true,
          },
        },
      },
    };
  }, [disableTooltips, inheritedTheme, theme]);

  const renderedSearchProvider = searchSource && (
    <SearchSuggestionsSourceProvider
      getVersion={searchGetVersion}
      source={searchSource}
      subscribe={searchSubscribe}
    >
      {children}
    </SearchSuggestionsSourceProvider>
  );

  const renderedContentWithSearch = renderedSearchProvider || children;

  const renderedContentWithNotifications = NotificationProvider
    ? <NotificationProvider>{renderedContentWithSearch}</NotificationProvider>
    : renderedContentWithSearch;

  if (!resolvedTheme) {
    return renderedContentWithNotifications;
  }

  return (
    <ThemeProvider theme={resolvedTheme}>
      {renderedContentWithNotifications}
    </ThemeProvider>
  );
}
