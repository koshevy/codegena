import type { ElementType } from 'react';

import type { GanttItem } from './gantt-rows';

export interface ThemedGanttProps {
  ariaLabel: string;
  items: readonly GanttItem[];

  /**
   * Renders linked task names. Defaults to a standard anchor.
   */
  linkComponent?: ElementType;

  /**
   * Where the bar of a deadline without a start begins.
   */
  plannedFrom: Date;

  /**
   * Items that ended before it are overdue. Defaults to the current date.
   */
  today?: Date;
}
