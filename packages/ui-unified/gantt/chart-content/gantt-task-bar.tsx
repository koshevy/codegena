import type { ITask } from '@svar-ui/react-gantt';
import { type CSSProperties, type ReactElement, useContext } from 'react';

import { GanttRowsContext } from './gantt-rows-context';
import { GanttTaskBarStyles } from './gantt-task-bar.styles';

interface GanttTaskBarProps {
  data: ITask;
}

function getPlannedPercentage({ start, end }: ITask, dueDate: Date): number {
  if (!start || !end || start >= end) {
    return 0;
  }

  const plannedTime = dueDate.getTime() - start.getTime();
  const totalTime = end.getTime() - start.getTime();

  return Math.min(100, Math.max(0, 100 * plannedTime / totalTime));
}

export function GanttTaskBar({ data }: GanttTaskBarProps): ReactElement | null {
  const { rowsById } = useContext(GanttRowsContext);
  const row = rowsById.get(String(data.id));

  if (!row) {
    return null;
  }

  const { item, kind, task } = row;
  const delayedEnd = item.delayedTo ? item.end : undefined;
  const plannedPercentage = delayedEnd ? getPlannedPercentage(task, delayedEnd) : 0;

  return (
    <GanttTaskBarStyles
      aria-label={item.name}
      data-delayed={!!delayedEnd}
      data-kind={kind}
      data-milestone={task.type === 'milestone'}
      role="img"
      style={{ '--gantt-planned-share': `${plannedPercentage}%` } as CSSProperties}
    />
  );
}
