import OriginalSidebar from '@docusaurus/theme-classic/lib/theme/DocSidebar/Desktop';
import type { ComponentProps, ReactElement } from 'react';

import { useStickySidebarOffset } from './use-sticky-sidebar-offset';

export default function DesktopSidebar(
  props: ComponentProps<typeof OriginalSidebar>,
): ReactElement {
  const sidebarRef = useStickySidebarOffset();

  return (
    <div ref={sidebarRef}>
      <OriginalSidebar {...props} />
    </div>
  );
}
