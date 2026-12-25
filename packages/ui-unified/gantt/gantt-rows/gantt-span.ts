import type { GanttItem } from './gantt-item';

export interface GanttSpan {
  readonly end: Date;
  readonly start: Date;
}

export function getItemSpan(
  { children, start, end, delayedTo }: GanttItem,
  plannedFrom: Date,
): GanttSpan | undefined {
  if (!end || (children && !start)) {
    return undefined;
  }

  return { start: start ?? plannedFrom, end: delayedTo ?? end };
}

export function mergeSpans(
  first: GanttSpan | undefined,
  second: GanttSpan | undefined,
): GanttSpan | undefined {
  if (!first || !second) {
    return first ?? second;
  }

  return {
    start: first.start < second.start ? first.start : second.start,
    end: first.end > second.end ? first.end : second.end,
  };
}
