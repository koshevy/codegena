import type { ITask } from '@svar-ui/react-gantt';
import { addMonths } from 'date-fns';

import type { GanttItem } from './gantt-item';
import type { GanttSpan } from './gantt-span';

type GanttRowKind = 'group' | 'overdue' | 'planned' | 'undated' | 'open-ended';

export interface GanttRow {
  readonly dateLabel: string;
  readonly depth: number;
  readonly item: GanttItem;
  readonly kind: GanttRowKind;
  readonly task: ITask;
}

export interface GanttRowsOptions {
  readonly plannedFrom: Date;
  readonly today: Date;
}

const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

const openEndedMonths = 2;

function getTaskDates(
  item: GanttItem,
  span: GanttSpan | undefined,
  plannedFrom: Date,
): GanttSpan {
  if (span) {
    const start = span.start < span.end ? span.start : span.end;

    return { start, end: span.end };
  }

  return item.start
    ? { start: item.start, end: addMonths(item.start, openEndedMonths) }
    : { start: plannedFrom, end: plannedFrom };
}

export function mapGanttItemToRow(
  item: GanttItem,
  span: GanttSpan | undefined,
  { plannedFrom, today }: GanttRowsOptions,
  depth: number,
  parent?: string,
): GanttRow {
  const { start, end } = getTaskDates(item, span, plannedFrom);
  const isGroup = !!item.children;
  const dueDate = span && (item.end ?? span.end);
  const isOverdue = !!dueDate && (!isGroup || !!item.delayedTo) && dueDate < today;

  let kind: GanttRowKind = isOverdue ? 'overdue' : 'planned';

  if (!span) {
    kind = item.start ? 'open-ended' : 'undated';
  }
  else if (isGroup) {
    kind = 'group';
  }

  const date = dueDate ? dateFormat.format(dueDate) : item.note ?? '';

  return {
    dateLabel: isOverdue ? `${date}, overdue` : date,
    depth,
    item,
    kind,
    task: {
      end,
      id: item.id,
      open: true,
      parent,
      start,
      text: item.name,
      type: start >= end ? 'milestone' : 'task',
    },
  };
}
