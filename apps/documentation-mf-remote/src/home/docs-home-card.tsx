import Link from '@docusaurus/core/lib/client/exports/Link';
import type { PropSidebarItem } from '@docusaurus/plugin-content-docs';
import {
  findFirstSidebarItemLink,
  useDocById,
} from '@docusaurus/plugin-content-docs/client';
import type { CSSProperties, ReactElement } from 'react';

import {
  isPlannedStatus,
  isRoadmapStatus,
  RoadmapStatus,
} from '../roadmap-status';
import { docsHomeClasses, DocsHomeCardStyles } from './docs-home.styles';

export interface DocsHomeCardProps {
  item: Extract<PropSidebarItem, { type: 'category' | 'link' }>;
}

const shownChildLabels = 3;

function describeCategory(
  item: Extract<PropSidebarItem, { type: 'category' }>,
): string {
  const labels = item.items.flatMap((child) => {
    const status = child.customProps?.['status'];
    const isHidden = child.type === 'html' || isPlannedStatus(status);

    return isHidden ? [] : [child.label];
  });

  const shown = labels.slice(0, shownChildLabels).join(', ');
  const restCount = labels.length - shownChildLabels;

  return restCount > 0 ? `${shown} and ${restCount} more` : shown;
}

/**
 * A sidebar entry as a card: its icon, its label and a short description.
 */
export function DocsHomeCard({ item }: DocsHomeCardProps): ReactElement | null {
  const docId = item.type === 'link' ? item.docId : undefined;
  const doc = useDocById(docId);
  const href = item.type === 'link' ? item.href : findFirstSidebarItemLink(item);

  if (!href) {
    return null;
  }

  const {
    brand,
    description: customDescription,
    highlighted,
    icon,
    status,
  } = item.customProps ?? {};

  const fallbackDescription = item.type === 'category'
    ? describeCategory(item)
    : doc?.description;
  const description = typeof customDescription === 'string'
    ? customDescription
    : fallbackDescription;

  const iconStyle = typeof icon === 'string'
    ? { '--docs-home-icon': icon } as CSSProperties
    : undefined;

  const renderedIcon = iconStyle && (
    <span
      aria-hidden
      className={docsHomeClasses.icon}
      data-brand-icon={brand === true ? true : undefined}
      style={iconStyle}
    />
  );

  const renderedDescription = description && (
    <span
      className={docsHomeClasses.description}
    >
      {description}
    </span>
  );

  const renderedStatus = isRoadmapStatus(status) && (
    <RoadmapStatus status={status} />
  );

  return (
    <DocsHomeCardStyles
      className="pagination-nav__link"
      component={Link}
      data-highlighted={highlighted === true ? true : undefined}
      to={href}
      variant="outlined"
    >
      {renderedIcon}
      <span className={docsHomeClasses.text}>
        <span
          className={docsHomeClasses.label}
        >
          {item.label}
        </span>
        {renderedStatus}
        {renderedDescription}
      </span>
    </DocsHomeCardStyles>
  );
}
