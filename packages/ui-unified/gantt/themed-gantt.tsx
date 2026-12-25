import '@codegena/ui-unified/assets/gantt.css';
import { GlobalStyles } from '@mui/material';
import type { IApi } from '@svar-ui/react-gantt';
import {
  type CSSProperties,
  lazy,
  type ReactElement,
  Suspense,
  useMemo,
  useRef,
  useState,
} from 'react';

import {
  ganttColumns,
  GanttRowsContext,
  GanttTaskBar,
  GanttTooltip,
  useGanttRowAnchor,
} from './chart-content';
import type { ThemedGanttProps } from './themed-gantt.props';
import { ganttOverscrollStyles, ThemedGanttStyles } from './themed-gantt.styles';
import {
  ganttMonthWidth,
  ganttRowHeight,
  ganttScaleHeight,
  ganttScales,
  useThemedDateScrollbar,
} from './timeline';
import { useGanttChartData } from './use-gantt-chart-data';

const Gantt = lazy(async () => {
  const { Gantt: SvarGantt } = await import('@svar-ui/react-gantt');

  return { default: SvarGantt };
});

const Tooltip = lazy(async () => {
  const { Tooltip: SvarTooltip } = await import('@svar-ui/react-gantt');

  return { default: SvarTooltip };
});

/**
 * Shows an expandable, read-only roadmap in the shared theme.
 */
export function ThemedGantt({
  ariaLabel,
  items,
  linkComponent = 'a',
  plannedFrom,
  today,
}: ThemedGanttProps): ReactElement {
  const containerRef = useRef<HTMLDivElement>(null);
  const scrollToTarget = useGanttRowAnchor();

  const [
    api,
    setApi,
  ] = useState<IApi | null>(null);

  useThemedDateScrollbar(containerRef, api !== null);

  const {
    start,
    end,
    links,
    rowsById,
    tasks,
    todayOffset,
  } = useGanttChartData(items, plannedFrom, today);

  const markerStyle = todayOffset === undefined
    ? undefined
    : { '--gantt-today-offset': `${todayOffset}px` } as CSSProperties;

  const rowContext = useMemo(() => ({
    linkComponent,
    rowsById,
    scrollToTarget,
  }), [
    linkComponent,
    rowsById,
    scrollToTarget,
  ]);

  const renderedChart = (
    <Suspense fallback={null}>
      <Tooltip
        {...(api && { api })}
        content={GanttTooltip}
      >
        <Gantt
          autoScale={false}
          cellHeight={ganttRowHeight}
          cellWidth={ganttMonthWidth}
          columns={ganttColumns}
          end={end}
          init={setApi}
          links={links}
          readonly
          scaleHeight={ganttScaleHeight}
          scales={ganttScales}
          start={start}
          tasks={tasks}
          taskTemplate={GanttTaskBar}
        />
      </Tooltip>
    </Suspense>
  );

  return (
    <GanttRowsContext.Provider value={rowContext}>
      <GlobalStyles styles={ganttOverscrollStyles} />
      <ThemedGanttStyles
        aria-label={ariaLabel}
        data-themed-gantt
        ref={containerRef}
        role="figure"
        style={markerStyle}
      >
        {renderedChart}
      </ThemedGanttStyles>
    </GanttRowsContext.Provider>
  );
}
