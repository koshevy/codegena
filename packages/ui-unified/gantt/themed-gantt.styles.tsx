import { alpha, styled } from '@mui/material/styles';

import { ganttMonthWidth, ganttRowHeight } from './timeline';
import { ThemedScrollAreaStyles } from '../scrolling';

/**
 * Keeps horizontal swipes over the roadmap from navigating browser history.
 */
export const ganttOverscrollStyles = {
  ':root:has([data-themed-gantt]:hover)': { overscrollBehaviorX: 'none' },
} as const;

// language=postcss
export const ThemedGanttStyles = styled(ThemedScrollAreaStyles)(({ theme }) => `
  & {
    --wx-background: ${theme.palette.background.paper};
    --wx-background-hover: ${alpha(theme.palette.text.primary, 0.06)};
    --wx-border: 1px solid ${theme.palette.divider};
    --wx-color-font: ${theme.palette.text.primary};
    --wx-color-font-alt: ${theme.palette.text.secondary};
    --wx-color-primary: ${theme.palette.primary.main};
    --wx-font-family: ${theme.typography.fontFamily};
    --wx-font-size: 0.875rem;
    --wx-gantt-bar-border-radius: 6px;
    --wx-gantt-border: var(--wx-border);
    --wx-gantt-border-color: ${theme.palette.divider};
    --wx-gantt-link-color: ${theme.palette.text.secondary};
    --wx-gantt-link-color-hovered: ${theme.palette.text.primary};
    --wx-gantt-milestone-color: transparent;
    --wx-gantt-task-color: transparent;
    --wx-gantt-task-border: 0;
    --wx-grid-body-font: 0.875rem var(--wx-font-family);
    --wx-grid-body-font-color: ${theme.palette.text.primary};
    --wx-grid-cell-padding-x: 0;
    --wx-grid-header-font: 600 0.875rem var(--wx-font-family);
    --wx-grid-header-font-color: ${theme.palette.text.secondary};
    --wx-grid-header-text-transform: none;
    --wx-timescale-border: var(--wx-border);
    --wx-stripe: ${alpha(theme.palette.text.primary, 0.03)};

    border: var(--wx-border);
    border-radius: ${theme.shape.borderRadius}px;
    font-size: 0.875rem;
    height: auto;
    overflow: auto hidden;
  }

  /* SVAR sizes its row viewport from this element. Use the full content height
   * so that the document owns vertical scrolling, even with collapsed groups. */
  & .wx-gantt {
    height: auto;
    min-width: 42rem;
    overflow: visible;
  }

  & .wx-stuck {
    position: relative;
  }

  & .wx-table-container .wx-header,
  & .wx-table-container .wx-row {
    background-color: ${theme.palette.background.default};
  }

  & .wx-table-container .wx-header .wx-cell {
    --wx-grid-cell-padding-x: 0.75rem;

    background-color: ${theme.palette.background.default};
    border-inline-end: 0;
  }

  & .wx-table-container .wx-header .wx-col-date {
    --wx-grid-cell-padding-x: 0;
  }

  & .wx-table-container .wx-row:nth-of-type(even) {
    background-image: linear-gradient(var(--wx-stripe), var(--wx-stripe));
  }

  & .wx-table-container .wx-row:has(:target) {
    background: ${alpha(theme.palette.primary.main, 0.12)};
  }

  & .wx-area {
    background:
      repeating-linear-gradient(
        to right,
        transparent 0 ${ganttMonthWidth - 1}px,
        ${theme.palette.divider} ${ganttMonthWidth - 1}px ${ganttMonthWidth}px
      ),
      repeating-linear-gradient(
        to bottom,
        transparent 0 ${ganttRowHeight - 1}px,
        ${theme.palette.divider} ${ganttRowHeight - 1}px ${ganttRowHeight}px
      ),
      repeating-linear-gradient(
        to bottom,
        transparent 0 ${ganttRowHeight}px,
        var(--wx-stripe) ${ganttRowHeight}px ${ganttRowHeight * 2}px
      );
  }

  /* The vendor canvas grid snapshots the color only when mounted. */
  & .wx-area > [style*='data:image/png'] {
    opacity: 0;
  }

  & .wx-scale .wx-row:first-of-type .wx-cell {
    font-size: 0.75rem;
    justify-content: flex-start;
    padding-inline-start: 0.5rem;
  }

  & .wx-scale .wx-cell {
    color: ${theme.palette.text.secondary};
  }

  & .wx-area::after {
    background: ${theme.palette.error.main};
    content: '';
    inset-block: 0;
    inset-inline-start: var(--gantt-today-offset, -2px);
    pointer-events: none;
    position: absolute;
    width: 2px;
  }

  & .wx-bar:has([data-kind='undated']) {
    visibility: hidden;
  }
`);
