import type { ILink, ITask } from '@svar-ui/react-gantt';
import { constructNow } from 'date-fns';
import { useMemo } from 'react';

import {
  createGanttLinks,
  createGanttRows,
  type GanttItem,
  type GanttRow,
} from './gantt-rows';
import { getGanttTimelineRange, getGanttTodayOffset } from './timeline';

interface GanttChartData {
  start: Date;
  end: Date;
  links: ILink[];
  rowsById: ReadonlyMap<string, GanttRow>;
  tasks: ITask[];
  todayOffset?: number;
}

/**
 * Prepares the chart inputs and the row lookup used by its cells.
 */
export function useGanttChartData(
  items: readonly GanttItem[],
  plannedFrom: Date,
  today?: Date,
): GanttChartData {
  return useMemo(() => {
    const currentDate = today ?? constructNow(plannedFrom);
    const rows = createGanttRows(items, { plannedFrom, today: currentDate });

    const range = getGanttTimelineRange(rows, plannedFrom);

    return {
      ...range,
      links: createGanttLinks(rows),
      rowsById: new Map(rows.map((row) => [row.item.id, row])),
      tasks: rows.map(({ task }) => task),
      todayOffset: getGanttTodayOffset(currentDate, range),
    };
  }, [
    items,
    plannedFrom,
    today,
  ]);
}
