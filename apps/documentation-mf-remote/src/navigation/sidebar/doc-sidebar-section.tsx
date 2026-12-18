import type {
  PropSidebarItemCategory,
} from '@docusaurus/plugin-content-docs';
import DocSidebarItems from '@docusaurus/theme-classic/lib/theme/DocSidebarItems';
import type { ComponentProps, ReactElement } from 'react';

type DocSidebarItemsProps = ComponentProps<typeof DocSidebarItems>;

export type DocSidebarSectionProps = Pick<
  DocSidebarItemsProps,
  'activePath' | 'level' | 'onItemClick'
> & { item: PropSidebarItemCategory };

/**
 * Always-open sidebar section with a plain text label. Docusaurus renders
 * the label of such a category as an anchor even when it has no destination.
 */
export function DocSidebarSection({
  activePath,
  item,
  level,
  onItemClick,
}: DocSidebarSectionProps): ReactElement {
  return (
    <li
      className={[
        'theme-doc-sidebar-item-category',
        `theme-doc-sidebar-item-category-level-${level}`,
        'menu__list-item',
        item.className,
      ].filter(Boolean).join(' ')}
    >
      <div
        className="menu__list-item-collapsible"
      >
        <span className="menu__link">{item.label}</span>
      </div>
      <ul className="menu__list">
        <DocSidebarItems
          activePath={activePath}
          items={item.items}
          level={level + 1}
          onItemClick={onItemClick}
        />
      </ul>
    </li>
  );
}
