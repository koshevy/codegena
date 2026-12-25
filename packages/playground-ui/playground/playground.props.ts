import type { GraphPayload } from '@codegena/graph-core';
import type { GeneratedView } from '@codegena/playground-ui/preferences';
import type { ThemeMode } from '@codegena/ui-unified/menus';
import type { ComponentProps, ComponentType, ReactNode } from 'react';

export interface PlaygroundProps {
  defaultGeneratedView?: GeneratedView;
  defaultSourceOpen?: boolean;
  /**
   * Initial appearance when no saved preference exists.
   */
  defaultThemeMode?: ThemeMode;
  graph: GraphPayload;
  hideHeaderGithubIcon?: boolean;
  /**
   * Hides the header theme options when the host supplies its own control.
   */
  hideHeaderThemeOptionsButton?: boolean;
  /**
   * Sets the wordmark destination and link behavior for an embedded Playground.
   */
  homeLink?: Pick<ComponentProps<'a'>, 'href' | 'onClick'>;
  /**
   * Mounts a notification transport inside the active Playground theme.
   */
  notificationProvider?: ComponentType<{ children: ReactNode }>;
  /**
   * Shows the host's navigation button when supplied.
   */
  onSandwichButtonClick?: () => void;
  persistenceKey?: string | null;
  /**
   * Filename of the source document, used to choose its editor language.
   */
  sourceFileId?: string;
  sourceSchemaText: string;
}
