import {
  addMonths,
  differenceInCalendarMonths,
  getDaysInMonth,
  startOfMonth,
} from 'date-fns';

import { ganttMonthWidth } from './gantt-timeline.config';
import type { GanttRow } from '../gantt-rows';

interface GanttRange {
  end: Date;
  start: Date;
}

function extendTimelineRange(
  range: Partial<GanttRange>,
  { end, start }: GanttRow['task'],
): Partial<GanttRange> {
  return {
    start: start && (!range.start || start < range.start) ? start : range.start,
    end: end && (!range.end || end > range.end) ? end : range.end,
  };
}

export function getGanttTimelineRange(
  rows: readonly GanttRow[],
  plannedFrom: Date,
): GanttRange {
  const range = rows.reduce<Partial<GanttRange>>(
    (current, { task }) => extendTimelineRange(current, task),
    {},
  );

  return {
    start: addMonths(startOfMonth(range.start ?? plannedFrom), -1),
    end: addMonths(startOfMonth(range.end ?? plannedFrom), 2),
  };
}

export function getGanttTodayOffset(
  currentDate: Date,
  { start, end }: GanttRange,
): number | undefined {
  const isWithinTimeline = currentDate >= start && currentDate < end;

  if (!isWithinTimeline) {
    return undefined;
  }

  const monthIndex = differenceInCalendarMonths(currentDate, start);
  const dayOffset = (currentDate.getDate() - 1) / getDaysInMonth(currentDate);

  return (monthIndex + dayOffset) * ganttMonthWidth;
}
