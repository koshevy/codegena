import type { IColumnConfig } from '@svar-ui/react-gantt';

import { GanttTaskDate } from './gantt-task-date';
import { GanttTaskName } from './gantt-task-name';

export const ganttColumns: IColumnConfig[] = [
  {
    id: 'name',
    header: 'Name',
    width: 396,
    flexgrow: 1,
    cell: GanttTaskName,
  },
  { id: 'date', header: 'Date', width: 124, cell: GanttTaskDate },
];
