import type { ICellProps } from '@svar-ui/react-gantt';
import { type ReactElement, useContext } from 'react';

import { GanttRowsContext } from './gantt-rows-context';
import { GanttDateCellStyles } from './gantt-task-date.styles';

export function GanttTaskDate({ row }: ICellProps): ReactElement | null {
  const { rowsById } = useContext(GanttRowsContext);
  const ganttRow = rowsById.get(String(row['id']));

  if (!ganttRow) {
    return null;
  }

  return (
    <GanttDateCellStyles
      data-kind={ganttRow.kind}
      title={ganttRow.dateLabel}
    >
      {ganttRow.dateLabel}
    </GanttDateCellStyles>
  );
}
