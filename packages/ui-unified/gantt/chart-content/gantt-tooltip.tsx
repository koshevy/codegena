import type { Tooltip } from '@svar-ui/react-gantt';
import { type ComponentProps, type ReactElement, useContext } from 'react';

import { GanttRowsContext } from './gantt-rows-context';
import { GanttTooltipStyles } from './gantt-tooltip.styles';

type TooltipContent = NonNullable<ComponentProps<typeof Tooltip>['content']>;
type GanttTooltipProps = ComponentProps<TooltipContent>;

export function GanttTooltip({ data }: GanttTooltipProps): ReactElement | null {
  const { rowsById } = useContext(GanttRowsContext);
  const row = 'task' in data && rowsById.get(String(data.task.id));

  if (!row) {
    return null;
  }

  return (
    <GanttTooltipStyles>
      <strong>{row.item.name}</strong>
      <span>{row.dateLabel}</span>
    </GanttTooltipStyles>
  );
}
