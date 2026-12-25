import type { GanttItem } from './gantt-item';
import { type GanttRow, type GanttRowsOptions, mapGanttItemToRow } from './gantt-row';
import { type GanttSpan, getItemSpan, mergeSpans } from './gantt-span';

interface GanttSubtree {
  readonly rows: GanttRow[];
  readonly span?: GanttSpan;
}

function mapGanttSubtree(
  item: GanttItem,
  options: GanttRowsOptions,
  depth: number,
  parent?: string,
): GanttSubtree {
  const children = item.children?.length
    ? collectGanttSubtrees(item.children, options, depth + 1, item.id)
    : undefined;

  const span = mergeSpans(getItemSpan(item, options.plannedFrom), children?.span);
  const row = mapGanttItemToRow(item, span, options, depth, parent);

  return {
    rows: [row, ...(children?.rows ?? [])],
    span,
  };
}

function collectGanttSubtrees(
  items: readonly GanttItem[],
  options: GanttRowsOptions,
  depth: number,
  parent?: string,
): GanttSubtree {
  const subtrees = items.map((item) => mapGanttSubtree(item, options, depth, parent));

  return {
    rows: subtrees.flatMap(({ rows }) => rows),
    span: subtrees.reduce<GanttSpan | undefined>(
      (span, subtree) => mergeSpans(span, subtree.span),
      undefined,
    ),
  };
}

/**
 * Collects group ranges from their children and returns rows in display order.
 */
export function createGanttRows(
  items: readonly GanttItem[],
  options: GanttRowsOptions,
): GanttRow[] {
  return items.flatMap((item) => mapGanttSubtree(item, options, 0).rows);
}
