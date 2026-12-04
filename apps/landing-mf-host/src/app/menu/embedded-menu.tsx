import useMediaQuery from '@mui/material/useMediaQuery';
import { ArrowLeft } from 'lucide-react';
import { type ReactElement, type ReactNode, useId, useMemo } from 'react';

import { EmbeddedMenuDialog, EmbeddedMenuModal } from './embedded-menu.styles';
import { menuItems } from './menu-items';
import { Overlay } from './overlay';
import type { OverlayNavigationItem } from './overlay-navigation';
import { Toggle } from './toggle';
import { safariPlaygroundPortrait } from '../safari-insets';

interface EmbeddedMenuProps {
  choices: ReactNode;
  onClose: () => void;
  onReturn: () => void;
  open: boolean;
}

const embeddedLinks = menuItems
  .filter(({ href }) => href !== '/playground')
  .map((item) => item.href.startsWith('#') ? { ...item, href: `/${item.href}` } : item);

export function EmbeddedMenu({
  choices,
  onClose,
  onReturn,
  open,
}: EmbeddedMenuProps): ReactElement {
  const navigationId = useId();
  const isCompact = useMediaQuery('(max-width: 700px) and (pointer: coarse)');
  const extendsIntoSafariChrome = useMediaQuery(safariPlaygroundPortrait)
    && globalThis.CSS?.supports('-webkit-touch-callout', 'none') === true;

  const items = useMemo<OverlayNavigationItem[]>(() => [
    { href: '#', icon: ArrowLeft, label: 'Return to landing', onSelect: onReturn },
    ...(isCompact ? [] : embeddedLinks),
  ], [
    isCompact,
    onReturn,
  ]);

  return (
    <EmbeddedMenuModal
      data-playground-menu-open
      disableScrollLock={extendsIntoSafariChrome}
      hideBackdrop
      onClose={onClose}
      open={open}
    >
      <EmbeddedMenuDialog
        aria-label="Playground navigation"
        aria-modal="true"
        data-lenis-prevent
        role="dialog"
        tabIndex={-1}
      >
        <Toggle
          isOpen
          navigationId={navigationId}
          onClick={onClose}
        />
        <Overlay
          choices={choices}
          items={items}
          navigationId={navigationId}
          onClose={onClose}
          open={open}
          showAction={!isCompact}
        />
      </EmbeddedMenuDialog>
    </EmbeddedMenuModal>
  );
}
