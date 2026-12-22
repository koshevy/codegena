import type { GanttItem } from '@codegena/ui-unified/gantt';
import type { ReactElement } from 'react';

import { RoadmapListItem } from './roadmap-list-item';

interface RoadmapListProps {
  items: readonly GanttItem[];
}

/**
 * Mirror the chart hierarchy when the browser cannot mount the interactive rows.
 */
export function RoadmapList({ items }: RoadmapListProps): ReactElement {
  const renderedItems = items.map((item) => {
    const renderedChildren = item.children && <RoadmapList items={item.children} />;

    return (
      <RoadmapListItem
        item={item}
        key={item.id}
      >
        {renderedChildren}
      </RoadmapListItem>
    );
  });

  return <ul>{renderedItems}</ul>;
}
