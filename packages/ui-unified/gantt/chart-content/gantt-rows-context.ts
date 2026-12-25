import { createContext, type ElementType } from 'react';

import type { GanttRow } from '../gantt-rows';

interface GanttRowsContextValue {
  linkComponent: ElementType;
  rowsById: ReadonlyMap<string, GanttRow>;
  scrollToTarget?: (element: HTMLElement | null) => void;
}

export const GanttRowsContext = createContext<GanttRowsContextValue>({
  linkComponent: 'a',
  rowsById: new Map(),
});
