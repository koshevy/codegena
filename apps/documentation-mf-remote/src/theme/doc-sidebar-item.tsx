import OriginalDocSidebarItem from '@docusaurus/theme-classic/lib/theme/DocSidebarItem';
import type { ComponentProps, KeyboardEvent, ReactElement } from 'react';

import { DocSidebarSection } from './doc-sidebar-section';

function handleCategorySpace(event: KeyboardEvent<HTMLAnchorElement>): void {
  if (event.key !== ' ') {
    return;
  }

  event.preventDefault();

  if (!event.repeat) {
    event.currentTarget.click();
  }
}

export default function DocSidebarItem(
  props: ComponentProps<typeof OriginalDocSidebarItem>,
): ReactElement {
  const { item } = props;

  if (item.type === 'category' && !item.collapsible && !item.href) {
    const { activePath, level, onItemClick } = props;

    return (
      <DocSidebarSection
        activePath={activePath}
        item={item}
        level={level}
        onItemClick={onItemClick}
      />
    );
  }

  const { brand, icon, status } = item.customProps ?? {};
  const isDisclosure = item.type === 'category' && item.collapsible && !item.href;
  const disclosureProps = isDisclosure ? { onKeyDown: handleCategorySpace } : {};
  const itemProps = { ...props, ...disclosureProps };

  if (typeof icon !== 'string') {
    return <OriginalDocSidebarItem {...itemProps} />;
  }

  const statusLabel = typeof status === 'string' ? status : undefined;
  const accessibleLabel = statusLabel && item.type === 'link'
    ? `${item.label}, ${statusLabel}`
    : undefined;

  const iconProps = {
    ...itemProps,
    'aria-label': accessibleLabel,
    'style': { '--documentation-sidebar-icon': icon },
    'data-brand-icon': brand === true ? true : undefined,
    'data-roadmap-status': statusLabel,
  };

  return <OriginalDocSidebarItem {...iconProps} />;
}
