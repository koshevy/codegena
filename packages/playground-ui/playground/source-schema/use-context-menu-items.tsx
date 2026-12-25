import type { ContextMenuItem } from '@codegena/ui-unified/menus';
import { PanelLeftClose } from 'lucide-react';
import { useMemo } from 'react';

export function useContextMenuItems(onHide?: () => void): ContextMenuItem[] | undefined {
  return useMemo(() => {
    if (!onHide) {
      return;
    }

    return [{
      icon: <PanelLeftClose aria-hidden />,
      id: 'hide-source',
      label: 'Hide source column',
      onSelect: onHide,
    }];
  }, [onHide]);
}
