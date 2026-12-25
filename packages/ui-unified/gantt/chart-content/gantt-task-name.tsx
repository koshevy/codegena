import type { ICellProps } from '@svar-ui/react-gantt';
import { type MouseEvent, type ReactElement, useCallback, useContext } from 'react';

import { GanttRowsContext } from './gantt-rows-context';
import {
  GanttExpanderStyles,
  GanttNameCellStyles,
  GanttTaskLabelStyles,
} from './gantt-task-name.styles';

export function GanttTaskName({ api, row }: ICellProps): ReactElement | null {
  const {
    linkComponent: Link,
    rowsById,
    scrollToTarget,
  } = useContext(GanttRowsContext);

  const id = String(row['id']);
  const ganttRow = rowsById.get(id);
  const isExpanded = !!row['open'];

  const toggleGroup = useCallback((event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();

    void api.exec('open-task', { id, mode: !isExpanded });
  }, [
    api,
    id,
    isExpanded,
  ]);

  if (!ganttRow) {
    return null;
  }

  const { depth, item } = ganttRow;
  const expanderAction = isExpanded ? 'Collapse' : 'Expand';
  const expanderLabel = `${expanderAction} ${item.name}`;

  const renderedExpander = item.children && (
    <GanttExpanderStyles
      aria-expanded={isExpanded}
      aria-label={expanderLabel}
      onClick={toggleGroup}
      type="button"
    >
      {isExpanded ? '▾' : '▸'}
    </GanttExpanderStyles>
  );

  const renderedName = item.href ? <Link href={item.href}>{item.name}</Link> : item.name;

  return (
    <GanttNameCellStyles
      id={item.id}
      ref={scrollToTarget}
      style={{ paddingInlineStart: `${0.75 + depth}rem` }}
      title={item.name}
    >
      {renderedExpander}
      <GanttTaskLabelStyles>{renderedName}</GanttTaskLabelStyles>
    </GanttNameCellStyles>
  );
}
