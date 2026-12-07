import type { ContextMenuItem } from '@codegena/ui-unified/menus';
import { PanelRightClose } from 'lucide-react';
import { useMemo } from 'react';

export function useContextMenuItems(onHide?: () => void): ContextMenuItem[] | undefined {
  return useMemo(() => {
    if (!onHide) {
      return;
    }

    return [{
      icon: <PanelRightClose aria-hidden />,
      id: 'hide-details',
      label: 'Hide details column',
      onSelect: onHide,
    }];
  }, [onHide]);
}
