import type { SidebarsConfig } from '@docusaurus/plugin-content-docs';

export type SidebarItem = Extract<SidebarsConfig[string], unknown[]>[number];

export interface SidebarIcon {
  icon: string;
  brand?: true;
}

export function sidebarIcon(icon: string): { icon: string } {
  return { icon: `url("data:image/svg+xml,${encodeURIComponent(icon)}")` };
}

export function article(
  id: string,
  icon: string | SidebarIcon,
): Extract<SidebarItem, { type: 'doc' | 'ref' }> {
  const customProps = typeof icon === 'string' ? sidebarIcon(icon) : { ...icon };

  return { type: 'doc', id, customProps };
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
