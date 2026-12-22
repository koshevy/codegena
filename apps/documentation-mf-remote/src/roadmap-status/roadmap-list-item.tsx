import type { GanttItem } from '@codegena/ui-unified/gantt';
import Link from '@docusaurus/core/lib/client/exports/Link';
import ListItem from '@docusaurus/theme-classic/lib/theme/MDXComponents/Li';
import type { ReactElement, ReactNode } from 'react';

interface RoadmapListItemProps {
  children?: ReactNode;
  item: GanttItem;
}

const dateFormat = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium' });

/**
 * Docusaurus registers the list item's fragment ID during the static build.
 */
export function RoadmapListItem({ children, item }: RoadmapListItemProps): ReactElement {
  const due = item.delayedTo ?? item.end;
  const detail = item.note ?? (due && dateFormat.format(due));
  const suffix = detail ? ` (${detail})` : '';

  const renderedName = item.href ? <Link to={item.href}>{item.name}</Link> : item.name;

  return (
    <ListItem id={item.id}>
      <span>{renderedName}</span>
      {suffix}
      {children}
    </ListItem>
  );
}
