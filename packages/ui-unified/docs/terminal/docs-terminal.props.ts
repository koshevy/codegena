import type { ReactNode } from 'react';

export interface DocsTerminalProps {
  /**
   * Explains that the window is an illustration, not a live session.
   */
  caption?: ReactNode;
  /**
   * The command typed after the prompt.
   */
  command: string;
  /**
   * What the command printed. SGR color codes are rendered as colors.
   */
  output?: string;
  prompt?: string;
  title?: string;
}
