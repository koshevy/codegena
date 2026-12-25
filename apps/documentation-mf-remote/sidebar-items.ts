import type { SidebarsConfig } from '@docusaurus/plugin-content-docs';
import { readFileSync } from 'node:fs';

export type SidebarItem = Extract<SidebarsConfig[string], unknown[]>[number];

export interface SidebarIcon {
  icon: string;
  brand?: true;
}

export function sidebarIcon(icon: string): { icon: string } {
  return { icon: `url("data:image/svg+xml,${encodeURIComponent(icon)}")` };
}

export function loadBrandAsset(fileName: string): string {
  const path = new URL(
    `./sidebar-icons/${encodeURIComponent(fileName)}`,
    import.meta.url,
  );

  return readFileSync(path, 'utf8');
}

export function brandIcon(fileName: string): SidebarIcon {
  return { ...sidebarIcon(loadBrandAsset(fileName)), brand: true };
}

export function article(
  id: string,
  icon: string | SidebarIcon,
): Extract<SidebarItem, { type: 'doc' | 'ref' }> {
  const customProps = typeof icon === 'string' ? sidebarIcon(icon) : { ...icon };

  return { type: 'doc', id, customProps };
}

/**
 * An article whose card on the docs home stands out with a moving gradient.
 */
export function highlightedArticle(
  id: string,
  icon: string,
): Extract<SidebarItem, { type: 'doc' | 'ref' }> {
  return {
    type: 'doc',
    id,
    customProps: { ...sidebarIcon(icon), highlighted: true },
  };
}

export function articleWithStatus(
  id: string,
  status: string,
  icon: SidebarIcon,
): Extract<SidebarItem, { type: 'doc' | 'ref' }> {
  return {
    type: 'doc',
    id,
    className: 'documentation-sidebar-planned',
    customProps: { ...icon, status },
  };
}
