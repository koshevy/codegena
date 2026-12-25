import type { MenuProps } from '@mui/material/Menu';
import { useCallback, useRef } from 'react';

interface DismissalFocus {
  menuFocus: Element | null;
  trigger: HTMLElement;
}

export function useContextMenuDismissal(
  anchor: HTMLElement | null,
  onClose: () => void,
  shouldRestoreFocus: boolean,
): {
  dismissMenu: NonNullable<MenuProps['onClose']>;
  restoreAnchorFocus: () => void;
} {
  const dismissalFocusRef = useRef<DismissalFocus | null>(null);

  const dismissMenu = useCallback<NonNullable<MenuProps['onClose']>>((_, reason) => {
    const shouldRestoreAnchor = anchor && reason === 'escapeKeyDown'
      && shouldRestoreFocus;

    dismissalFocusRef.current = shouldRestoreAnchor
      ? { menuFocus: anchor.ownerDocument.activeElement, trigger: anchor }
      : null;
    onClose();
  }, [
    anchor,
    onClose,
    shouldRestoreFocus,
  ]);

  const restoreAnchorFocus = useCallback((): void => {
    const dismissalFocus = dismissalFocusRef.current;

    dismissalFocusRef.current = null;

    if (!dismissalFocus?.trigger.isConnected) {
      return;
    }

    const { menuFocus, trigger } = dismissalFocus;
    const { activeElement, body } = trigger.ownerDocument;
    const hasLostMenuFocus = !activeElement || activeElement === body
      || activeElement === menuFocus;

    if (hasLostMenuFocus) {
      trigger.focus({ preventScroll: true });
    }
  }, []);

  return { dismissMenu, restoreAnchorFocus };
}
