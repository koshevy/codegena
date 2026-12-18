import type { ILink } from '@svar-ui/react-gantt';

import type { GanttRow } from './gantt-row';

export function createGanttLinks(rows: readonly GanttRow[]): ILink[] {
  return rows.flatMap(({ item }) => (
    item.dependsOn?.map((source): ILink => ({
      id: `${source}:${item.id}`,
      source,
      target: item.id,
      type: 'e2s',
    })) ?? []
  ));
}
