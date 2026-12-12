import type { ReactElement, ReactNode } from 'react';

import { overlayClasses } from './overlay-paper.styles';
import { swipeOverlayClasses, SwipeOverlayStyles } from './swipe-overlay.styles';
import { useMenuSwipe } from './use-menu-swipe';

interface SwipeOverlayProps {
  children: ReactNode;
  onClose: () => void;
  onOpen: () => void;
  onStart: () => void;
  open: boolean;
}

export function SwipeOverlay({
  children,
  onClose,
  onOpen,
  onStart,
  open,
}: SwipeOverlayProps): ReactElement {
  const swipeRef = useMenuSwipe(open, onOpen, onClose, onStart);

  const renderedContent = (
    <section
      aria-label="Navigation overlay"
      className={overlayClasses.content}
    >
      {children}
    </section>
  );

  return (
    <SwipeOverlayStyles
      data-open={open || undefined}
      ref={swipeRef}
    >
      <div className={swipeOverlayClasses.clip}>
        <div
          className={swipeOverlayClasses.paper}
          data-lenis-prevent
          inert={!open}
        >
          {renderedContent}
        </div>
      </div>
    </SwipeOverlayStyles>
  );
}
